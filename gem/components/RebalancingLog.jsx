// Ostatnie transakcje: pięć najnowszych pozycji, pełna historia w pliku CSV.

const LOG_SHOWN = 5;

function RebalancingLog({ log = [], onExport }) {
  const [filter, setFilter] = React.useState('ALL');

  const filtered = (filter === 'ALL' ? log : log.filter(r => r.kind === filter))
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const shown = filtered.slice(0, LOG_SHOWN);

  const fmtDate = iso => new Date(iso).toLocaleDateString('pl-PL', { month: 'short', year: 'numeric' });
  const badgeCls = k => ({ 'KUP': 'badge badge-buy', 'SPRZEDAJ': 'badge badge-sell', 'ZAPŁAĆ': 'badge badge-pay' }[k] || 'badge badge-hold');
  const FILTERS = [['ALL', 'wszystkie'], ['KUP', 'kup'], ['SPRZEDAJ', 'sprzedaj'], ['ZAPŁAĆ', 'podatek']];

  return (
    <div>
      <div className="px-4 sm:px-5 py-3 border-b hairline">
        <div className="seg w-full sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none [&>button]:px-1 sm:[&>button]:px-3 [&>button]:min-h-[40px]" role="group" aria-label="Rodzaj transakcji">
          {FILTERS.map(([f, label]) => (
            <button key={f} type="button" aria-pressed={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{label}</button>
          ))}
        </div>
      </div>

      {shown.map((r, i) => (
        <div key={i} className="px-4 sm:px-5 py-3 border-b border-dashed hairline flex items-center gap-2">
          <span className="mono text-[13px] text-[var(--ink-dim)] tnum w-[76px] shrink-0">{fmtDate(r.date)}</span>
          <span className={badgeCls(r.kind)}>{r.kind === 'ZAPŁAĆ' ? 'PODATEK' : r.kind}</span>
          <span className="text-[14px] text-[var(--ink)] font-semibold truncate">{r.kind === 'ZAPŁAĆ' ? 'Belka' : r.asset}</span>
          <span className="ml-auto mono text-[13px] tnum whitespace-nowrap">
            {r.kind === 'ZAPŁAĆ'
              ? <span className="text-cost">{Math.round(r.tax).toLocaleString('pl-PL')} zł</span>
              : <span className={r.roc >= 0 ? 'text-[var(--ink)]' : 'text-[var(--bad)]'}>{r.roc >= 0 ? '+' : ''}{r.roc.toFixed(1).replace('.', ',')}%</span>}
          </span>
        </div>
      ))}
      {shown.length === 0 && <div className="px-4 sm:px-5 py-4 text-[14px] text-[var(--ink-mute)]">Brak takich transakcji.</div>}

      <div className="px-4 sm:px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13px] text-[var(--ink-mute)]">
          {filtered.length > LOG_SHOWN ? `Pokazane ${LOG_SHOWN} z ${filtered.length}. Pełna historia w pliku CSV.` : 'Pełna historia w pliku CSV.'}
        </span>
        {onExport && <button type="button" onClick={onExport} className="k-btn k-btn-ghost min-h-[44px]">Pobierz CSV</button>}
      </div>
    </div>
  );
}

window.RebalancingLog = RebalancingLog;
