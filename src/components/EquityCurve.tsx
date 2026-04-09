'use client';

import { Trade } from '@/lib/types';
import { useMemo } from 'react';

export default function EquityCurve({ trades }: { trades: Trade[] }) {
  const { points, minY, maxY, totalPnl } = useMemo(() => {
    let running = 0;
    const values = [0, ...trades.map(t => { running += t.pnl; return running; })];
    return { points: values, minY: Math.min(...values), maxY: Math.max(...values), totalPnl: values[values.length - 1] };
  }, [trades]);

  const W = 600, H = 120, PAD = 8;
  const range = maxY - minY || 1;
  const toX = (i: number) => PAD + (i / (points.length - 1)) * (W - PAD * 2);
  const toY = (v: number) => PAD + (1 - (v - minY) / range) * (H - PAD * 2);
  const pathD = points.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(v)}`).join(' ');
  const fillD = pathD + ` L ${toX(points.length - 1)} ${H} L ${toX(0)} ${H} Z`;
  const zeroY = toY(0);
  const isPositive = totalPnl >= 0;
  const lineColor = isPositive ? '#00E5A0' : '#FF3B5C';

  return (
    <div className="card-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">Equity Curve</h2>
        <span className={`font-mono text-xs font-semibold ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>{isPositive ? '+' : ''}{totalPnl.toFixed(0)}</span>
      </div>
      <div className="p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: '120px' }}>
          <defs>
            <linearGradient id="curve-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.15" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {zeroY >= PAD && zeroY <= H - PAD && <line x1={PAD} y1={zeroY} x2={W - PAD} y2={zeroY} stroke="#2A2A50" strokeWidth="1" strokeDasharray="4 4" />}
          <path d={fillD} fill="url(#curve-fill)" />
          <path d={pathD} fill="none" stroke={lineColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={toX(points.length - 1)} cy={toY(points[points.length - 1])} r="3" fill={lineColor} />
        </svg>
        <div className="flex justify-between mt-1">
          <span className="text-text-muted text-xs font-mono">Trade 1</span>
          <span className="text-text-muted text-xs font-mono">Trade {trades.length}</span>
        </div>
      </div>
    </div>
  );
}
