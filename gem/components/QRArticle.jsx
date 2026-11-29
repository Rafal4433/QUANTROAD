// Wspólne elementy wpisów: układ, akapity, liczby, wykres liniowy i backtesty z zamrożonych danych.
// Wpisy liczą wyniki silnikiem na danych ucinanych do stałego miesiąca (`until`),
// żeby liczby w tekście nie zmieniały się co miesiąc po aktualizacji danych.

const ASSET_PL = {
  usa: 'akcje USA (VTSMX)', exus: 'akcje spoza USA (VGTSX)', nq: 'Nasdaq 100 (QQQ)',
  em: 'rynki wschodzące (VEIEX)', gld: 'złoto (GLD)', tlt: 'obligacje długoterminowe USA (TLT)',
  shy: 'obligacje krótkoterminowe USA (SHY)', bonds: 'obligacje USA (VBMFX)', cash: 'gotówka',
  epol: 'akcje polskie (EPOL)', brk: 'Berkshire Hathaway', btc: 'bitcoin',
};

// Nazwy z dziennika silnika (NAMES w gemEngine.js) na polskie.
const ENGINE_NAME_PL = {
  'USA Eq': ASSET_PL.usa, 'Ex-US Eq': ASSET_PL.exus, 'Nasdaq': ASSET_PL.nq, 'Emerging Mkt': ASSET_PL.em,
  'Gold': ASSET_PL.gld, 'TLT (Long Bond)': ASSET_PL.tlt, 'SHY (Short Bond)': ASSET_PL.shy,
  'Bonds (Agg)': ASSET_PL.bonds, 'Cash': ASSET_PL.cash, 'Poland (EPOL)': ASSET_PL.epol,
  'Berkshire Hathaway': ASSET_PL.brk, 'Bitcoin': ASSET_PL.btc,
};

const fmtZl = v => {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mln zł`;
  if (Math.abs(v) >= 10_000) return `${Math.round(v / 1_000).toLocaleString('pl-PL')} tys. zł`;
  return `${Math.round(v).toLocaleString('pl-PL')} zł`;
};
const fmtPct = (v, d = 1) => `${v.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
const fmtX = v => `x${v.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
const fmtMonth = key => { const [y, m] = key.split('-'); return `${m}.${y}`; };
const fmtPubDate = iso => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

const lowestBetween = (labels, series, from, to) =>
  labels.reduce((low, l, i) => (l >= from && l <= to ? Math.min(low, series[i]) : low), 0);

// defs: { nazwa: { ...parametry, until?: 'YYYY-MM' } }. Domyślnie GEM_DEFAULT_PARAMS.
function useFrozenBacktests(defs, until) {
  const [state, setState] = React.useState({ res: null, failed: false });
  React.useEffect(() => {
    window.loadGemData().then(all => {
      const res = {};
      for (const [key, { until: own, ...params }] of Object.entries(defs)) {
        const end = own || until;
        res[key] = window.runBacktest({ ...window.GEM_DEFAULT_PARAMS, ...params, historicalData: all.filter(d => d.date <= end) });
      }
      setState({ res, failed: false });
    }).catch(() => setState({ res: null, failed: true }));
  }, []);
  return state;
}

/* ── Typografia wpisu ──────────────────────────────────────── */
function AP({ children, className = '' }) {
  return <p className={`mt-5 text-[16.5px] leading-[1.7] text-[var(--ink-dim)] max-w-[66ch] ${className}`}>{children}</p>;
}
function AH2({ id, children }) {
  return <h2 id={id} className="display-font text-[23px] leading-tight mt-14 max-w-[30ch]">{children}</h2>;
}
function AList({ ordered, children }) {
  const Tag = ordered ? 'ol' : 'ul';
  return <Tag className={`mt-5 max-w-[66ch] pl-6 space-y-2 text-[16.5px] leading-[1.65] text-[var(--ink-dim)] ${ordered ? 'list-decimal' : 'list-disc'}`}>{children}</Tag>;
}
function ANote({ children }) {
  return <div className="mt-6 border-l-2 border-[var(--ink)] pl-4 py-1 text-[15px] leading-relaxed text-[var(--ink-dim)] max-w-[64ch]">{children}</div>;
}

// Rząd dużych liczb. items: [{ label, value, cost? }]
function AStats({ items }) {
  return (
    <div className="mt-8 grid gap-px bg-[var(--line)] border hairline" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))` }}>
      {items.map(it => (
        <div key={it.label} className="bg-[var(--bg)] p-4">
          <div className="text-[13.5px] text-[var(--ink-mute)] leading-snug">{it.label}</div>
          <div className={`mono text-[19px] sm:text-[22px] mt-1.5 ${it.cost ? 'text-cost' : ''}`}>{it.value}</div>
        </div>
      ))}
    </div>
  );
}

// Założenia pod wynikiem. rows: [[etykieta, wartość]]
function AFacts({ rows }) {
  return (
    <dl className="mt-6 bg-[var(--bg-2)] p-5 grid gap-x-6 gap-y-2 text-[14px] leading-relaxed sm:grid-cols-[150px_1fr]">
      {rows.map(([k, v]) => (
        <React.Fragment key={k}>
          <dt className="text-[var(--ink-mute)]">{k}</dt>
          <dd className="text-[var(--ink-dim)] mb-2 sm:mb-0">{v}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}

function ATable({ head, rows, caption, textCols = 1 }) {
  const num = j => j >= textCols;
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-[14.5px] border-collapse">
        {caption && <caption className="text-left text-[13.5px] text-[var(--ink-mute)] mb-2">{caption}</caption>}
        <thead>
          <tr className="border-b border-[var(--ink)]">
            {head.map((h, i) => <th key={i} className={`py-2 pr-4 font-semibold ${num(i) ? 'text-right' : 'text-left'}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b hairline">
              {r.map((c, j) => <td key={j} className={`py-2 pr-4 align-top ${num(j) ? 'text-right mono whitespace-nowrap' : ''}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Wykres liniowy (SVG, szerokość z kontenera) ───────────── */
function useWidth(ref, fallback = 680) {
  const [w, setW] = React.useState(fallback);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const measure = () => setW(Math.max(280, ref.current.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return w;
}

function niceTicks(min, max, count = 4) {
  const span = max - min || 1;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0);
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}

// series: [{ name, values, color, dash? }]; band: { upper, lower } (pole kosztu); marker: { at, label }
function ALineChart({ labels, series, band, marker, yFormat = v => v, height = 260, caption, legend = true }) {
  const ref = React.useRef(null);
  const W = useWidth(ref);
  const H = height, padL = 64, padR = 12, padT = 12, padB = 30;
  const all = series.flatMap(s => s.values);
  let lo = Math.min(...all), hi = Math.max(...all);
  if (lo > 0 && lo / (hi || 1) < 0.35) lo = 0;
  const ticks = niceTicks(lo, hi);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  const x = i => padL + (i / Math.max(1, labels.length - 1)) * (W - padL - padR);
  const fmtY = v => (v === 0 ? '0' : yFormat(v));
  const y = v => padT + (1 - (v - lo) / (hi - lo || 1)) * (H - padT - padB);
  const path = vals => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const years = labels.map((l, i) => [l, i]).filter(([l]) => l.endsWith('-01'));
  const every = Math.ceil(years.length / Math.max(2, Math.floor((W - padL) / 70)));
  const yearTicks = years.filter((_, k) => k % every === 0);
  const mi = marker ? labels.indexOf(marker.at) : -1;

  return (
    <figure className="mt-8">
      {legend && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-[var(--ink-dim)] mb-2">
          {series.map(s => (
            <span key={s.name} className="inline-flex items-center gap-2">
              <svg width="22" height="8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash || ''}/></svg>
              {s.name}
            </span>
          ))}
          {band && (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-[14px] h-[10px]" style={{ background: 'var(--cost)', opacity: .55 }}></span>{band.name}
            </span>
          )}
        </div>
      )}
      <div ref={ref} className="w-full">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption || series.map(s => s.name).join(', ')} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
          {ticks.map(t => (
            <g key={t}>
              <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="1"/>
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="13" fill="var(--ink-mute)" fontFamily="var(--f-mono)">{fmtY(t)}</text>
            </g>
          ))}
          {yearTicks.map(([l, i]) => (
            <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize="13" fill="var(--ink-mute)" fontFamily="var(--f-mono)">{l.slice(0, 4)}</text>
          ))}
          {band && (
            <path d={`${path(band.upper)}${band.lower.map((v, i) => [i, v]).reverse().map(([i, v]) => `L${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')}Z`}
                  fill="var(--cost)" opacity=".45"/>
          )}
          {mi >= 0 && (
            <g>
              <line x1={x(mi)} x2={x(mi)} y1={padT} y2={H - padB} stroke="var(--ink-mute)" strokeDasharray="3 3"/>
              <text x={x(mi) + 6} y={padT + 14} fontSize="13" fill="var(--ink-dim)">{marker.label}</text>
            </g>
          )}
          {series.map(s => (
            <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash || ''} strokeLinejoin="round"/>
          ))}
        </svg>
      </div>
      {caption && <figcaption className="mt-2 text-[13.5px] text-[var(--ink-mute)] leading-relaxed max-w-[66ch]">{caption}</figcaption>}
    </figure>
  );
}

/* ── Układ wpisu ───────────────────────────────────────────── */
function QRArticle({ meta, children }) {
  return (
    <>
      <QRTopNav active="home"/>
      <main className="k-wrap">
        <article className="pt-6">
          <div className="k-meta flex flex-wrap gap-x-4">
            <span>{meta.cat}</span><span>{fmtPubDate(meta.date)}</span><span>{meta.readMin} min czytania</span>
          </div>
          <h1 className="k-h1 mt-3 max-w-[22ch]">{meta.title}</h1>
          <p className="mt-5 text-[18px] leading-[1.55] text-[var(--ink-dim)] max-w-[58ch]">{meta.lede}</p>
          {children}
          <div className="mt-16 k-rule pt-5 grid gap-3 sm:grid-cols-2">
            <a href="gem.html" className="block bg-[var(--bg-2)] p-5 group">
              <span className="display-font text-[18px] group-hover:underline decoration-2 underline-offset-4">Symulator GEM</span>
              <span className="block mt-1.5 text-[14.5px] text-[var(--ink-dim)]">Zmień aktywa, kwoty, prowizję i IKE, a wynik policzy się od nowa.</span>
            </a>
            <a href="kalkulator-belki.html" className="block bg-[var(--bg-2)] p-5 group">
              <span className="display-font text-[18px] group-hover:underline decoration-2 underline-offset-4">Kalkulator podatku Belki</span>
              <span className="block mt-1.5 text-[14.5px] text-[var(--ink-dim)]">Ile zabierze podatek przy Twoich wpłatach i ile zostawi IKE.</span>
            </a>
          </div>
          <p className="mt-8 text-[13.5px] text-[var(--ink-mute)] leading-relaxed max-w-[66ch]">
            Materiał edukacyjny, nie porada inwestycyjna ani rekomendacja. Wyniki historyczne nie gwarantują przyszłych.
            Liczby pochodzą z silnika symulatora Kwantyki i danych miesięcznych z Yahoo Finance w USD.
          </p>
          <a href="artykuly.html" className="inline-block mt-6 k-link text-[14.5px]">Wszystkie wpisy</a>
        </article>
      </main>
      <QRFooter/>
    </>
  );
}

function ALoading({ failed }) {
  return failed
    ? <AP>Nie udało się wczytać danych do wyliczeń. Odśwież stronę.</AP>
    : <AP><span data-loading>Liczę wyniki w silniku symulatora…</span></AP>;
}

Object.assign(window, {
  ASSET_PL, ENGINE_NAME_PL, fmtZl, fmtPct, fmtX, fmtMonth, fmtPubDate, lowestBetween,
  useFrozenBacktests, AP, AH2, AList, ANote, AStats, AFacts, ATable, ALineChart, QRArticle, ALoading,
});
