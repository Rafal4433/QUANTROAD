// Equity curve + drawdown — pure SVG, no Recharts.
// Rysowany w prawdziwej szerokości kontenera (bez skalowania viewBox), więc napisy mają
// zawsze 12 px, także na telefonie. Odczyt: najechanie myszą albo dotknięcie i przesunięcie palcem.

function EquityCurveChart({ data, density = 'comfortable', showBench = true, showDrawdown = true, benchLabel = 'Benchmark' }) {
  if (!data || data.length === 0) return null;
  const wrapRef = React.useRef(null);
  const [W, setW] = React.useState(900);
  const [hover, setHover] = React.useState(null);

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver((es) => setW(Math.max(280, Math.round(es[0].contentRect.width))));
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const narrow = W < 560;
  const padL = narrow ? 40 : 64, padR = narrow ? 10 : 24, padT = 14, padB = 24;
  const ddH = showDrawdown ? (narrow ? 96 : 120) : 0;
  const ddGap = showDrawdown ? 30 : 0;
  const equityH = density === 'compact'
    ? (narrow ? 200 : 240)
    : (narrow ? 280 : 360);
  const H = padT + equityH + padB + ddGap + ddH + (showDrawdown ? 8 : 0);

  function niceCeil(v, step){ return Math.ceil(v / step) * step; }
  function niceFloor(v, step){ return Math.floor(v / step) * step; }

  // krok osi Y tak, żeby wyszło około `target` linii
  function niceStep(range, target) {
    const raw = range / target;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / pow;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * pow;
  }

  function fmtPLN(v) {
    if (v >= 1_000_000_000) return `${+(v / 1_000_000_000).toFixed(1)}B`.replace('.', ',');
    if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}M`.replace('.', ',');
    if (v >=     1_000) return `${Math.round(v / 1_000)}k`;
    return String(Math.round(v));
  }
  const fmtShort = v => v >= 1_000_000
    ? `${(v / 1_000_000).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mln`
    : `${Math.round(v / 1_000).toLocaleString('pl-PL')} tys.`;

  const hasInvested = data[0]?.invested != null;
  const hasGross = data[0]?.gross != null;
  const rawMax = Math.max(...data.map(d => Math.max(d.gem, showBench ? d.msci : 0, hasInvested ? d.invested : 0, hasGross ? d.gross : 0)));
  const rawMin = Math.min(...data.map(d => Math.min(d.gem, showBench ? d.msci : d.gem, hasInvested ? d.invested : d.gem)));
  const yStep = niceStep(rawMax - Math.min(0, rawMin), narrow || density === 'compact' ? 4 : 6);
  const yMax = niceCeil(rawMax * 1.02, yStep);
  const yMin = Math.max(0, niceFloor(rawMin * 0.96, yStep));

  const rawDdMin = Math.min(...data.map(d => Math.min(d.gemDd, showBench ? d.msciDd : 0)));
  const ddStep = Math.abs(rawDdMin) > 30 ? (narrow ? 20 : 10) : (narrow ? 10 : 5);
  const ddMin = Math.min(-ddStep, niceFloor(rawDdMin - ddStep * 0.2, ddStep));

  const xRange = Math.max(1, data.length - 1);
  const startVal = data[0].gem;

  const xAt = i => padL + (i / xRange) * (W - padL - padR);
  const yAt = v => padT + (1 - (v - yMin) / (yMax - yMin)) * equityH;
  const ddTop = padT + equityH + padB + ddGap;
  const ddYAt = v => ddTop + (1 - (v - ddMin) / (0 - ddMin)) * ddH;

  const line = (fn) => data.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${fn(d).toFixed(1)}`).join(' ');
  const gemPath      = line(d => yAt(d.gem));
  const benchPath    = line(d => yAt(d.msci));
  const investedPath = hasInvested ? line(d => yAt(d.invested)) : null;
  const costArea = hasGross
    ? line(d => yAt(d.gross)) + ' ' + data.slice().reverse().map((d, j) => `L${xAt(data.length - 1 - j).toFixed(1)},${yAt(d.gem).toFixed(1)}`).join(' ') + ' Z'
    : null;

  const gemDdPath   = line(d => ddYAt(d.gemDd));
  const benchDdPath = line(d => ddYAt(d.msciDd));
  const ddBaseline  = ddYAt(0);
  const benchDdArea = `${benchDdPath} L${xAt(data.length - 1)},${ddBaseline} L${padL},${ddBaseline} Z`;

  const ddTickVals = [];
  for (let v = -ddStep; v > ddMin; v -= ddStep) ddTickVals.push(v);

  // co ile lat podpis, żeby podpisy (ok. 34 px) się nie zbijały
  const years = data.length / 12;
  const pxPerYear = (W - padL - padR) / Math.max(1, years);
  const yearEvery = [1, 2, 4, 5, 10].find(n => n * pxPerYear >= 44) || 10;
  const yearTicks = [];
  data.forEach((d, i) => {
    if (d.date.getMonth() === 0 && d.date.getFullYear() % yearEvery === 0) yearTicks.push({ i, year: d.date.getFullYear() });
  });

  const yTickVals = [];
  for (let v = yMin; v <= yMax + 1e-6; v += yStep) yTickVals.push(v);

  // odczyt: mysz albo palec (Pointer Events). touch-action: pan-y zostawia przewijanie strony w pionie.
  function pick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const i = Math.round(((x - padL) / (W - padL - padR)) * xRange);
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  }

  const d = hover != null ? data[hover] : data[data.length - 1];
  const base = hasInvested ? d.invested : startVal;
  const pct = v => { const p = (v / base - 1) * 100; return `${p >= 0 ? '+' : ''}${p.toLocaleString('pl-PL', { maximumFractionDigits: 0 })}%`; };

  return (
    <div>
      <header className="flex items-baseline justify-between gap-3 flex-wrap px-5 pt-4 pb-1">
        <div className="k-meta">{data[0]?.label} – {data[data.length - 1]?.label}</div>
        <div className="flex items-center gap-x-4 gap-y-1 text-[13px] flex-wrap text-[var(--ink-dim)]">
          <span className="flex items-center gap-1.5"><span className="w-4 border-t-[2.5px] border-[var(--ink)]"></span>GEM po kosztach</span>
          {hasGross && <span className="flex items-center gap-1.5"><span className="w-4 h-2 bg-[var(--cost)]"></span>koszty i podatek</span>}
          {showBench && <span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-[var(--blue)]"></span>{benchLabel}</span>}
          {hasInvested && <span className="flex items-center gap-1.5"><span className="w-4 border-t border-dashed border-[var(--ink-faint)]"></span>wpłacone</span>}
        </div>
      </header>

      {/* odczyt wybranego miesiąca: stały pasek zamiast dymka, nie zasłania wykresu na telefonie */}
      <div className="px-4 sm:px-5 pt-2 pb-1 grid grid-cols-2 sm:flex sm:flex-wrap items-baseline gap-x-4 gap-y-0.5 text-[13px] mono tnum min-h-[66px] sm:min-h-[44px] content-start" aria-live="polite">
        {hover == null ? (
          <span className="col-span-2 text-[var(--ink-mute)] font-sans">{narrow ? 'Dotknij wykresu i przesuń palcem, by sprawdzić miesiąc.' : 'Najedź na wykres, by sprawdzić miesiąc.'}</span>
        ) : (
          <>
            <span className="text-[var(--ink-mute)]">{d.label}</span>
            <span className="text-[var(--ink)] whitespace-nowrap">GEM {fmtShort(d.gem)}{!narrow && <span className="text-[var(--ink-mute)]"> {pct(d.gem)}</span>}</span>
            {hasGross && <span className="text-cost whitespace-nowrap">bez kosztów {fmtShort(d.gross)}</span>}
            {showBench && <span className="text-[var(--blue)] whitespace-nowrap">{benchLabel} {fmtShort(d.msci)}</span>}
            {hasInvested && !(narrow && showDrawdown) && <span className="text-[var(--ink-mute)] whitespace-nowrap">wpłacone {fmtShort(d.invested)}</span>}
            {showDrawdown && <span className="text-[var(--ink-mute)] whitespace-nowrap">{narrow ? 'obs.' : 'obsunięcie GEM'} {d.gemDd.toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%</span>}
          </>
        )}
      </div>

      <div ref={wrapRef} className="relative px-0 sm:px-2 select-none">
        <svg width={W} height={H} style={{ display: 'block', touchAction: 'pan-y' }}
             onPointerMove={pick} onPointerDown={pick} onPointerLeave={e => { if (e.pointerType === 'mouse') setHover(null); }}
             role="img" aria-label={`Wykres wartości portfela GEM${showBench ? ` i ${benchLabel}` : ''} w złotych`}>
          {yTickVals.map(v => (
            <g key={v}>
              <line x1={padL} x2={W - padR} y1={yAt(v)} y2={yAt(v)} stroke="var(--line)" strokeDasharray="2 4" />
              <text x={padL - 6} y={yAt(v) + 4} fill="var(--ink-mute)" fontSize="12" textAnchor="end" className="mono">{fmtPLN(v)}</text>
            </g>
          ))}

          {yearTicks.map(({ i, year }) => (
            <g key={year}>
              <line x1={xAt(i)} x2={xAt(i)} y1={padT} y2={padT + equityH} stroke="var(--line)" strokeDasharray="1 6" opacity=".6"/>
              <text x={xAt(i)} y={padT + equityH + 17} fill="var(--ink-mute)" fontSize="12" textAnchor="middle" className="mono">{year}</text>
            </g>
          ))}

          {investedPath && <path d={investedPath} stroke="var(--ink-faint)" strokeWidth="1.2" fill="none" strokeDasharray="4 3" opacity=".7" />}
          {costArea && <path d={costArea} fill="var(--cost)" fillOpacity="0.8" />}
          {showBench && <path d={benchPath} stroke="var(--blue)" strokeWidth="1.8" fill="none" />}
          <path d={gemPath} stroke="var(--ink)" strokeWidth="2.4" fill="none" strokeLinejoin="round" />

          {showDrawdown && (
            <>
              <text x={padL} y={ddTop - 10} fill="var(--ink-mute)" fontSize="12" className="mono">Obsunięcie kapitału</text>
              {!narrow && <text x={W - padR} y={ddTop - 10} textAnchor="end" fill="var(--ink-faint)" fontSize="12" className="mono">niżej = gorzej</text>}
              {ddTickVals.map(v => (
                <g key={v}>
                  <line x1={padL} x2={W - padR} y1={ddYAt(v)} y2={ddYAt(v)} stroke="var(--line)" strokeDasharray="2 4" opacity=".7"/>
                  <text x={padL - 6} y={ddYAt(v) + 4} fill="var(--ink-mute)" fontSize="12" textAnchor="end" className="mono">{v}%</text>
                </g>
              ))}
              <line x1={padL} x2={W - padR} y1={ddBaseline} y2={ddBaseline} stroke="var(--line-2)" />
              <text x={padL - 6} y={ddBaseline + 4} fill="var(--ink-dim)" fontSize="12" textAnchor="end" className="mono">0%</text>
              {showBench && <path d={benchDdArea} fill="var(--blue)" fillOpacity="0.2" />}
              {showBench && <path d={benchDdPath} stroke="var(--blue)" strokeWidth="1.2" fill="none" />}
              <path d={gemDdPath} stroke="var(--ink)" strokeWidth="1.6" fill="none" />
              {hover != null && <line x1={xAt(hover)} x2={xAt(hover)} y1={ddTop} y2={ddTop + ddH} stroke="var(--ink-faint)" pointerEvents="none"/>}
            </>
          )}

          {hover != null && (
            <g pointerEvents="none">
              <line x1={xAt(hover)} x2={xAt(hover)} y1={padT} y2={padT + equityH} stroke="var(--ink-faint)" />
              <circle cx={xAt(hover)} cy={yAt(data[hover].gem)} r="4" fill="var(--ink)" stroke="var(--bg)" strokeWidth="1.5"/>
              {showBench && <circle cx={xAt(hover)} cy={yAt(data[hover].msci)} r="4" fill="var(--blue)" stroke="var(--bg)" strokeWidth="1.5"/>}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

window.EquityCurveChart = EquityCurveChart;
