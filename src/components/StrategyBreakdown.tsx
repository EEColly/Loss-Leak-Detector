'use client';

import { StrategyStats } from '@/lib/types';

export default function StrategyBreakdown({ strategies }: { strategies: StrategyStats[] }) {
  const maxAbs = Math.max(...strategies.map(s => Math.abs(s.totalPnl)), 1);
  return (
    <div className="card-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">Strategy Breakdown</h2>
        <span className="text-text-muted text-xs font-mono">{strategies.length} setup{strategies.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        {strategies.map(s => {
          const isPos = s.totalPnl >= 0;
          const barWidth = (Math.abs(s.totalPnl) / maxAbs) * 100;
          return (
            <div key={s.name} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-text-primary font-medium">{s.name}</span>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-mono text-xs text-text-muted">{s.trades} trades</span>
                  <span className="font-mono text-xs text-text-muted">{s.winRate.toFixed(0)}% WR</span>
                  <span className={`font-mono text-xs font-semibold w-16 text-right ${isPos ? 'text-accent-green' : 'text-accent-red'}`}>{isPos ? '+' : ''}{s.totalPnl.toFixed(0)}</span>
                </div>
              </div>
              <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${isPos ? 'bg-accent-green' : 'bg-accent-red'}`} style={{ width: `${barWidth}%`, opacity: 0.75 }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
