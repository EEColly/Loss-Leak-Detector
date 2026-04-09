'use client';

import { DashboardStats } from '@/lib/types';

interface StatCardsProps { stats: DashboardStats; }

function fmt(n: number, prefix = '$') {
  const abs = Math.abs(n);
  const formatted = abs >= 1000 ? `${prefix}${(abs / 1000).toFixed(1)}k` : `${prefix}${abs.toFixed(0)}`;
  return n < 0 ? `-${formatted}` : formatted;
}

function StatCard({ label, value, sub, positive, delay = '0ms' }: {
  label: string; value: string; sub?: string; positive?: boolean | null; delay?: string;
}) {
  const isPos = positive === true;
  const isNeg = positive === false;
  return (
    <div className="fade-up card-border rounded-2xl p-5 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-0.5" style={{ animationDelay: delay }}>
      <p className="text-text-muted text-xs font-mono uppercase tracking-widest">{label}</p>
      <p className={`font-display text-2xl font-bold leading-none ${isPos ? 'text-accent-green' : isNeg ? 'text-accent-red' : 'text-text-primary'}`}>
        {value}
      </p>
      {sub && <p className="text-text-muted text-xs font-mono">{sub}</p>}
    </div>
  );
}

export default function StatCards({ stats }: StatCardsProps) {
  const isProfit = stats.totalPnl >= 0;
  const tradesPerDayOk = stats.avgTradesPerDay <= 3;
  const streakOk = stats.maxLossStreak < 3;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
      <StatCard label="Total P&L" value={fmt(stats.totalPnl)} sub={isProfit ? 'Net profitable' : 'Net loss'} positive={isProfit} delay="0ms" />
      <StatCard label="Total Trades" value={String(stats.totalTrades)} sub={`${stats.winCount}W / ${stats.lossCount}L`} delay="60ms" />
      <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} sub="of all trades" positive={stats.winRate >= 50} delay="120ms" />
      <StatCard label="Avg Win" value={fmt(stats.avgWin)} sub="per winner" positive={true} delay="180ms" />
      <StatCard label="Avg Loss" value={fmt(stats.avgLoss)} sub="per loser" positive={false} delay="240ms" />
      <StatCard label="Trades / Day" value={stats.avgTradesPerDay.toFixed(1)} sub={tradesPerDayOk ? 'Healthy' : 'Too many'} positive={tradesPerDayOk} delay="300ms" />
      <StatCard label="Max Loss Streak" value={String(stats.maxLossStreak)} sub={streakOk ? 'Under control' : 'Dangerous'} positive={streakOk} delay="360ms" />
    </div>
  );
}
