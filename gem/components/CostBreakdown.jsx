// Cost breakdown — 2 columns GEM vs benchmark with side-by-side rows.

function fmtPLN(n){ return Math.round(n).toLocaleString('pl-PL'); }

function Row({ label, gem, bench, kind = 'cost', highlight }) {
  const isPos = kind === 'value';
  const better = kind === 'value' ? gem > bench : gem < bench;
  const diff = gem - bench;

  return (
    <div className={`grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_76px] items-center gap-2 sm:gap-3 px-4 sm:px-5 py-3 ${highlight ? 'bg-[var(--bg-2)]/60' : ''}`}>
      <div className="text-[13px] text-[var(--ink-dim)]">{label}</div>
      <div className={`mono text-[13px] tnum text-right ${highlight ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink)]'}`}>
        {typeof gem === 'number' ? (kind==='pct' ? `${gem.toFixed(1).replace('.', ',')}%` : fmtPLN(gem)) : gem}
      </div>
      <div className={`mono text-[13px] tnum text-right text-[var(--ink-mute)]`}>
        {typeof bench === 'number' ? (kind==='pct' ? `${bench.toFixed(1).replace('.', ',')}%` : fmtPLN(bench)) : bench}
      </div>
      <div className={`hidden sm:block mono text-[13px] tnum text-right ${better ? 'text-[var(--accent)]' : 'text-[var(--bad)]'}`}>
        {kind==='pct'
          ? `${diff>=0?'+':''}${diff.toFixed(1).replace('.', ',')} pp`
          : `${diff>=0?'+':'−'}${Math.abs(diff).toLocaleString('pl-PL')}`}
      </div>
    </div>
  );
}

function CostBreakdown({ costs, benchLabel = 'Benchmark', ikeActive = false }) {
  const c = costs || { gem: { brokerFees: 0, taxesPaid: 0, gross: 0, finalTax: 0, net: 0, grossReturn: 0, netReturn: 0 }, bench: { brokerFees: 0, taxesPaid: 0, gross: 0, finalTax: 0, net: 0, grossReturn: 0, netReturn: 0 } };

  return (
    <div className="flex flex-col h-full">
      {/* head */}
      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_76px] gap-2 sm:gap-3 px-4 sm:px-5 py-3 border-b hairline lg:sticky top-0 bg-[var(--bg-1)] z-10">
        <div className="text-[13px] mono text-[var(--ink-mute)]">w zł</div>
        <div className="text-[13px] mono text-right">
          <span className="text-[var(--ink)]">GEM</span>
        </div>
        <div className="text-[13px] mono text-[var(--ink-faint)] text-right">
          <span className="text-[var(--blue)]">{benchLabel}</span>
        </div>
        <div className="hidden sm:block text-[13px] mono text-[var(--ink-mute)] text-right">różnica</div>
      </div>

      {/* rows */}
      <div className="dotted-row">
        <Row label="Opłaty brokera" gem={c.gem.brokerFees} bench={c.bench.brokerFees} kind="cost" />
        <Row label="Zapłacony podatek (Belka)" gem={c.gem.taxesPaid} bench={c.bench.taxesPaid} kind="cost" />

        <div className="px-4 sm:px-5 pt-4 pb-2 text-[13px] mono text-[var(--ink-mute)]">na koniec okresu</div>

        <Row label="Wartość brutto portfela" gem={c.gem.gross} bench={c.bench.gross} kind="value" />
        <Row label="Podatek likwidacyjny" gem={c.gem.finalTax} bench={c.bench.finalTax} kind="cost" />
        <Row label="Wartość netto" gem={c.gem.net} bench={c.bench.net} kind="value" highlight />

        <div className="px-4 sm:px-5 pt-4 pb-2 text-[13px] mono text-[var(--ink-mute)]">stopy zwrotu</div>

        <Row label="Zwrot brutto" gem={c.gem.grossReturn} bench={c.bench.grossReturn} kind="pct" />
        <Row label="Zwrot netto" gem={c.gem.netReturn} bench={c.bench.netReturn} kind="pct" highlight />
      </div>

      {/* footer note — tylko gdy IKE włączone */}
      {ikeActive && (
        <div className="px-4 sm:px-5 py-3 border-t hairline text-[13px] text-[var(--ink-dim)] flex items-center gap-2">
          <Ic.Shield width="11" height="11" className="text-[var(--ink-mute)]"/>
          Na IKE podatek Belki nie jest naliczany. Limity wpłat nie są modelowane.
        </div>
      )}
    </div>
  );
}

window.CostBreakdown = CostBreakdown;
