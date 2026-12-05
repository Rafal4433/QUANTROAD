// Sidebar: konfiguracja strategii GEM — 3 kroki.
// Używa wewnętrznych ID silnika (usa, nq, exus, ...) zamiast tickerów ETF.

const RISKY = [
  { id: 'usa',  ticker: 'VTSMX', sub: 'US Total Mkt' },
  { id: 'nq',   ticker: 'QQQ',   sub: 'Nasdaq 100' },
  { id: 'exus', ticker: 'VGTSX', sub: 'Intl ex-US' },
  { id: 'em',   ticker: 'VEIEX', sub: 'Emerging Mkts' },
  { id: 'epol', ticker: 'EPOL',  sub: 'Polska MSCI' },
  { id: 'brk',  ticker: 'BRK.B', sub: 'Berkshire' },
  { id: 'gld',  ticker: 'GLD',   sub: 'Złoto' },
  { id: 'btc',  ticker: 'BTC',   sub: 'Bitcoin' },
];

const SAFE = [
  { id: 'dynamic', ticker: 'DYN',   sub: 'Dynamiczny' },
  { id: 'shy',     ticker: 'SHY',   sub: 'T-bill 1–3Y' },
  { id: 'bonds',   ticker: 'VBMFX', sub: 'Bonds Total' },
  { id: 'tlt',     ticker: 'TLT',   sub: 'T-bond 20Y+' },
];

function Section({ step, title, hint, children }) {
  return (
    <section className="px-4 sm:px-5 py-5 border-b hairline">
      <header className="flex items-center gap-2 mb-4">
        {step && <span className="step-num active">{step}</span>}
        <h3 className="text-[14px] font-semibold tracking-[-0.01em]">{title}</h3>
        {hint && <span className="ml-auto text-[13px] mono text-[var(--ink-faint)]">{hint}</span>}
      </header>
      {children}
    </section>
  );
}

function Chip({ on, onClick, ticker, sub }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
            className={`chip focus-ring w-full min-h-[44px] !flex-col !items-start !gap-0 text-left ${on ? 'on' : ''}`}>
      <span className="mono text-[13px] font-semibold leading-tight">{ticker}</span>
      <span className="text-[13px] text-[var(--ink-mute)] leading-tight">{sub}</span>
    </button>
  );
}

function Slider({ label, value, min, max, step = 1, suffix = '', onChange, hint }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-[14px] text-[var(--ink-dim)]">{label}</span>
        <span className="mono text-[14px] tnum text-[var(--ink)]">{String(value).replace('.', ',')}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
             onChange={e => onChange(+e.target.value)} className="w-full focus-ring" />
      {hint && <div className="text-[13px] text-[var(--ink-faint)] mono mt-1.5">{hint}</div>}
    </label>
  );
}

function NumInput({ label, value, onChange, suffix = 'PLN' }) {
  return (
    <label className="block">
      <div className="text-[13px] text-[var(--ink-dim)] mb-1.5">{label}</div>
      <div className="flex items-center gap-1 bg-[var(--bg-2)] border hairline rounded-sm px-3 py-2 focus-within:border-[var(--line-2)]">
        <input
          type="text" inputMode="numeric"
          value={value.toLocaleString('pl-PL')}
          onChange={e => onChange(+e.target.value.replace(/\D/g, '') || 0)}
          className="bg-transparent outline-none flex-1 mono text-[13px] tnum text-[var(--ink)]"
        />
        <span className="mono text-[13px] text-[var(--ink-mute)]">{suffix}</span>
      </div>
    </label>
  );
}

function Toggle({ on, onChange, label, desc }) {
  return (
    <button type="button" onClick={() => onChange(!on)} aria-pressed={on} aria-label={label || undefined} className="w-full min-h-[44px] flex items-center gap-3 text-left focus-ring rounded-sm py-1">
      <span className={`toggle ${on ? 'on' : ''} mt-0.5 shrink-0`}></span>
      <span className="flex-1">
        <span className="block text-[13px] text-[var(--ink)]">{label}</span>
        {desc && <span className="block text-[13px] text-[var(--ink-mute)] mt-0.5 leading-relaxed">{desc}</span>}
      </span>
    </button>
  );
}

function SimulatorControls({ params, setParams, historicalData = [], advanced = false }) {
  const p = params;
  const upd = (k, v) => setParams({ ...p, [k]: v });
  const firstDataYear = parseInt(historicalData[0]?.date, 10) || 1998;
  const lastDataYear = parseInt(historicalData[historicalData.length - 1]?.date, 10) || new Date().getFullYear();

  const toggleRisk = id => {
    const next = p.riskAssets.includes(id)
      ? p.riskAssets.filter(x => x !== id)
      : [...p.riskAssets, id];
    if (next.length === 0) return; // przynajmniej 1 aktyw
    upd('riskAssets', next);
  };

  return (
    <div className="simulator-controls flex flex-col">
      {/* header */}
      {!advanced && <div className="px-5 pt-5 pb-4 border-b hairline">
        <div className="flex items-center gap-2 text-[13px] mono text-[var(--ink-faint)] mb-2">
          <span>panel</span>
          <span className="h-px bg-[var(--line)] flex-1"></span>
          <span>3 kroki</span>
        </div>
        <h2 className="text-[16px] font-medium tracking-[-0.01em]">Konfiguracja strategii</h2>
        <p className="text-[13px] text-[var(--ink-mute)] mt-1 leading-relaxed">
          Ustaw wszechświat aktywów, sygnał trendu i ekonomię. Wynik przelicza się na bieżąco.
        </p>
      </div>}

      <div>

        {/* Krok 1 — Wszechświat aktywów */}
        <Section step={advanced ? null : "1"} title="Wszechświat aktywów" hint="zaznacz dowolne">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[14px] text-[var(--ink-dim)]">Aktywa ryzykowne</span>
                <span className="mono text-[13px] text-[var(--accent)]">{p.riskAssets.length}/{RISKY.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {RISKY.map(a => (
                  <Chip key={a.id} ticker={a.ticker} sub={a.sub}
                        on={p.riskAssets.includes(a.id)} onClick={() => toggleRisk(a.id)} />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[14px] text-[var(--ink-dim)]">Bezpieczna przystań</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SAFE.map(a => (
                  <Chip key={a.id} ticker={a.ticker} sub={a.sub}
                        on={p.safeAsset === a.id} onClick={() => upd('safeAsset', a.id)} />
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Zakres analizy */}
        <div className="px-4 sm:px-5 py-4 border-b hairline">
          <div className="text-[14px] font-semibold mb-3">Zakres lat</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-1.5 border border-[var(--line-2)] rounded-sm px-3 min-h-[48px] focus-within:border-[var(--ink)]">
              <span className="mono text-[14px] text-[var(--ink-mute)]">od</span>
              <input
                type="number" inputMode="numeric" min={firstDataYear} max={lastDataYear}
                value={parseInt(p.startDate) || 2000}
                onChange={e => {
                  const y = Math.max(firstDataYear, Math.min(lastDataYear, +e.target.value || 2000));
                  upd('startDate', `${y}-01-01`);
                }}
                className="bg-transparent outline-none w-full mono text-[16px] tnum text-[var(--ink)] py-2"
              />
            </div>
            <span className="mono text-[13px] text-[var(--ink-faint)]">—</span>
            <div className="flex-1 flex items-center gap-1.5 border border-[var(--line-2)] rounded-sm px-3 min-h-[48px] focus-within:border-[var(--ink)]">
              <span className="mono text-[14px] text-[var(--ink-mute)]">do</span>
              <input
                type="number" inputMode="numeric" min={firstDataYear} max={lastDataYear}
                value={p.endDate ? parseInt(p.endDate) : lastDataYear}
                onChange={e => {
                  const y = Math.max(firstDataYear, Math.min(lastDataYear, +e.target.value || lastDataYear));
                  upd('endDate', y === lastDataYear ? '' : `${y}-12-31`);
                }}
                className="bg-transparent outline-none w-full mono text-[16px] tnum text-[var(--ink)] py-2"
              />
            </div>
          </div>
        </div>

        {/* Krok 2 — Trend i benchmark */}
        <Section step={advanced ? null : "2"} title="Trend i punkt odniesienia" hint="sygnał">
          <div className="space-y-4">
            <div>
              <div className="text-[14px] text-[var(--ink-dim)] mb-2">Benchmark</div>
              <div className="seg w-full [&>button]:min-h-[44px]">
                <button className={`flex-1 ${p.benchmark === 'MSCI' ? 'on' : ''}`} onClick={() => upd('benchmark', 'MSCI')}>MSCI World</button>
                <button className={`flex-1 ${p.benchmark === 'SP500' ? 'on' : ''}`} onClick={() => upd('benchmark', 'SP500')}>S&P 500</button>
              </div>
            </div>

            <button type="button" onClick={() => upd('ensembleMomentum', !p.ensembleMomentum)} aria-pressed={p.ensembleMomentum}
                    className="w-full min-h-[48px] border hairline rounded-sm px-3 py-2 flex items-center justify-between gap-3 text-left focus-ring">
              <span className="min-w-0">
                <span className="block text-[14px] text-[var(--ink)]">Średnia z 3, 6 i 12 miesięcy</span>
                <span className="block text-[13px] text-[var(--ink-mute)]">
                  {p.ensembleMomentum ? 'Włączona: sygnał to średnia z trzech okresów.' : `Wyłączona. Liczy się okno ${p.lookback} mies.`}
                </span>
              </span>
              <span className={`toggle ${p.ensembleMomentum ? 'on' : ''}`}></span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              <Slider label="Okno ROC" value={p.lookback} min={1} max={36} suffix=" mies."
                      onChange={v => upd('lookback', v)} />
              <Slider label="Bufor histerezy" value={p.whipsawBuffer} min={0} max={10} step={0.5} suffix="%"
                      onChange={v => upd('whipsawBuffer', v)} />
            </div>
          </div>
        </Section>

        {/* Krok 3 — Ekonomia portfela */}
        <Section step={advanced ? null : "3"} title={advanced ? "Waluta i dźwignia" : "Ekonomia portfela"} hint="koszty">
          <div className="space-y-4">
            {!advanced && <div className="grid grid-cols-2 gap-3">
              <NumInput label="Kapitał startowy" value={p.initialCapital} onChange={v => upd('initialCapital', v)} />
              <NumInput label="Miesięczne DCA"   value={p.monthlyDCA}     onChange={v => upd('monthlyDCA', v)} />
            </div>}

            <div className="space-y-5 pt-1">
              <Slider label="Dźwignia marginowa" value={p.leverage} min={1} max={3} step={0.1} suffix="×"
                      onChange={v => upd('leverage', v)}
                      hint={p.leverage > 1 ? `Zwiększa ekspozycję ${p.leverage.toFixed(1)}× — ryzyko rośnie proporcjonalnie` : null} />
              {!advanced && <Slider label="Opłata brokera" value={p.brokerFee} min={0} max={1} step={0.05} suffix="%"
                      onChange={v => upd('brokerFee', v)} />}
              <Slider label="Spread FX" value={p.fxSpread} min={0} max={0.5} step={0.02} suffix="%"
                      onChange={v => upd('fxSpread', v)} />
            </div>

            {!advanced && <div className="bg-[var(--bg-2)] border hairline rounded-sm p-3 space-y-3">
              <Toggle
                on={p.ikeActive}
                onChange={v => upd('ikeActive', v)}
                label="Konto IKE"
                desc="Wyłącza podatek Belki. Limity wpłat nie są modelowane, a IKZE nie jest liczone."
              />
            </div>}
          </div>
        </Section>
      </div>
    </div>
  );
}

window.SimulatorControls = SimulatorControls;
