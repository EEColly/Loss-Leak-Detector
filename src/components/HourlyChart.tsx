'use client';

import { HourlyStats } from '@/lib/types';

export default function HourlyChart({ hourly }: { hourly: HourlyStats[] }) {
  if (hourly.length === 0) return (
    <div className="card-border rounded-2xl p-6 text-center">
      <p className="text-text-muted text-sm">No hourly data available.</p>
    </div>
  );

  const maxAbs = Math.max(...hourly.map(h => Math.abs(h.totalPnl)), 1);

  return (
    <div className="card-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-accent-amber">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h2 className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">Performance by Hour</h2>
      </div>
      <div className="p-6">
        <div className="flex items-end gap-2 h-32">
          {hourly.map(h => {
            const isPos = h.totalPnl >= 0;
            const barH = (Math.abs(h.totalPnl) / maxAbs) * 100;
            return (
              <div key={h.hour} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="relative w-full flex flex-col justify-end" style={{ height: '100px' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:flex bg-bg-elevated border border-border rounded-lg px-2 py-1 whitespace-nowrap z-10">
                    <span className={`text-xs font-mono ${isPos ? 'text-accent-green' : 'text-accent-red'}`}>{isPos ? '+' : ''}{h.totalPnl.toFixed(0)}</span>
                  </div>
                  <div className="w-full rounded-t-md transition-all duration-700" style={{ height: `${Math.max(barH, 4)}%`, backgroundColor: isPos ? '#00E5A0' : '#FF3B5C', opacity: 0.8 }} />
                </div>
                <span className="text-text-muted text-xs font-mono">{h.label}</span>
                <span className={`text-xs font-mono font-semibold ${isPos ? 'text-accent-green' : 'text-accent-red'}`}>{isPos ? '+' : ''}{h.totalPnl.toFixed(0)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
