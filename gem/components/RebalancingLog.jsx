// Dziennik transakcji. Na telefonie każda pozycja to dwa wiersze (bez przewijania w bok),
// od 768 px tabela. Pokazuje po 40 pozycji, dalej przycisk „Pokaż kolejne”.

const LOG_PAGE = 40;

function RebalancingLog({ log = [] }) {
  const [filter, setFilter] = React.useState('ALL');
  const [limit, setLimit] = React.useState(LOG_PAGE);

  const filtered = (filter === 'ALL' ? log : log.filter(r => r.kind === filter))
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const shown = filtered.slice(0, limit);

  function fmtDate(iso){
    const d = new Date(iso);
    return d.toLocaleDateString('pl-PL', { day:'2-digit', month:'short', year:'numeric' });
  }

  const badgeCls = (k) => ({
    'KUP': 'badge badge-buy',
    'SPRZEDAJ': 'badge badge-sell',
    'ZAPŁAĆ': 'badge badge-pay',
    'TRZYMAJ': 'badge badge-hold',
  }[k] || 'badge badge-hold');

  const roc = r => (
    <span className={`mono text-[13px] tnum ${r.roc >= 0 ? 'text-[var(--ink)]' : 'text-[var(--bad)]'}`}>
      {r.roc >= 0 ? '+' : ''}{r.roc.toFixed(1).replace('.', ',')}%
    </span>
  );
  const tax = r => r.tax > 0
    ? <span className="mono text-[13px] tnum text-cost whitespace-nowrap">{Math.round(r.tax).toLocaleString('pl-PL')} zł</span>
    : <span className="mono text-[13px] text-[var(--ink-faint)]">—</span>;

  return (
    <div className="flex flex-col">
      <div className="px-4 sm:px-5 py-3 border-b hairline flex flex-wrap items-center justify-between gap-x-3 gap-y-2 lg:sticky top-0 bg-[var(--bg-1)] z-10">
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL','KUP','SPRZEDAJ','TRZYMAJ','ZAPŁAĆ'].map(f => (
            <button key={f} type="button" aria-pressed={filter === f}
              onClick={() => { setFilter(f); setLimit(LOG_PAGE); }}
              className={`chip min-h-[36px] ${filter === f ? 'on' : ''}`}
            >{f === 'ALL' ? 'wszystkie' : f.toLowerCase()}</button>
          ))}
        </div>
        <div className="mono text-[13px] text-[var(--ink-mute)]">
          {filtered.length} z {log.length}
        </div>
      </div>

      {/* nagłówek tabeli: tylko od 768 px */}
      <div className="hidden md:grid grid-cols-[96px_92px_64px_minmax(0,1fr)_72px_88px] gap-3 px-5 py-2 text-[13px] mono text-[var(--ink-mute)] border-b hairline">
        <div>data</div>
        <div>akcja</div>
        <div>aktywo</div>
        <div>momentum</div>
        <div className="text-right">ROC</div>
        <div className="text-right">podatek</div>
      </div>

      <div>
        {shown.map((r, i) => (
          <div key={i} className="border-b border-dashed hairline">
            {/* telefon */}
            <div className="md:hidden px-4 py-3 grid gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="mono text-[13px] text-[var(--ink-dim)] tnum">{fmtDate(r.date)}</span>
                <span className={badgeCls(r.kind)}>{r.kind}</span>
                <span className="mono text-[13px] text-[var(--ink)] font-semibold">{r.asset}</span>
                <span className="ml-auto">{r.kind === 'ZAPŁAĆ' ? tax(r) : roc(r)}</span>
              </div>
              {r.note && <div className="text-[13px] text-[var(--ink-mute)] leading-snug">{r.note}</div>}
            </div>
            {/* komputer */}
            <div className="hidden md:grid grid-cols-[96px_92px_64px_minmax(0,1fr)_72px_88px] gap-3 px-5 py-3">
              <div className="mono text-[13px] text-[var(--ink-dim)] tnum">{fmtDate(r.date)}</div>
              <div><span className={badgeCls(r.kind)}>{r.kind}</span></div>
              <div className="mono text-[13px] text-[var(--ink)] font-semibold">{r.asset}</div>
              <div className="text-[13px] text-[var(--ink-mute)] leading-snug truncate" title={r.note}>
                {r.note || <span className="text-[var(--ink-faint)]">—</span>}
              </div>
              <div className="text-right">{r.kind === 'ZAPŁAĆ' ? <span className="text-[var(--ink-faint)] mono text-[13px]">—</span> : roc(r)}</div>
              <div className="text-right">{tax(r)}</div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length > limit && (
        <div className="px-4 sm:px-5 py-4">
          <button type="button" className="k-btn k-btn-ghost w-full sm:w-auto min-h-[44px]" onClick={() => setLimit(limit + LOG_PAGE)}>
            Pokaż kolejne {Math.min(LOG_PAGE, filtered.length - limit)} z {filtered.length - limit}
          </button>
        </div>
      )}
    </div>
  );
}

window.RebalancingLog = RebalancingLog;
