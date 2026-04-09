import { Trade, DashboardStats } from './types';

export function calcStats(trades: Trade[]): DashboardStats {
  if (trades.length === 0) {
    return {
      totalPnl: 0, totalTrades: 0, winRate: 0,
      avgWin: 0, avgLoss: 0, winCount: 0, lossCount: 0,
      bestDay: null, worstDay: null, avgTradesPerDay: 0,
      maxLossStreak: 0, maxWinStreak: 0,
    };
  }

  const winners = trades.filter(t => t.pnl > 0);
  const losers = trades.filter(t => t.pnl < 0);
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);

  const byDay: Record<string, number[]> = {};
  trades.forEach(t => {
    if (!byDay[t.date]) byDay[t.date] = [];
    byDay[t.date].push(t.pnl);
  });

  const days = Object.entries(byDay);
  const dayPnls = days.map(([date, pnls]) => ({
    date,
    pnl: pnls.reduce((a, b) => a + b, 0),
  }));

  const bestDay = dayPnls.length > 0 ? dayPnls.reduce((a, b) => b.pnl > a.pnl ? b : a) : null;
  const worstDay = dayPnls.length > 0 ? dayPnls.reduce((a, b) => b.pnl < a.pnl ? b : a) : null;
  const avgTradesPerDay = trades.length / Math.max(days.length, 1);

  let maxLossStreak = 0, maxWinStreak = 0, curLoss = 0, curWin = 0;
  trades.forEach(t => {
    if (t.pnl < 0) { curLoss++; curWin = 0; maxLossStreak = Math.max(maxLossStreak, curLoss); }
    else if (t.pnl > 0) { curWin++; curLoss = 0; maxWinStreak = Math.max(maxWinStreak, curWin); }
    else { curLoss = 0; curWin = 0; }
  });

  return {
    totalPnl,
    totalTrades: trades.length,
    winRate: (winners.length / trades.length) * 100,
    avgWin: winners.length > 0 ? winners.reduce((s, t) => s + t.pnl, 0) / winners.length : 0,
    avgLoss: losers.length > 0 ? losers.reduce((s, t) => s + t.pnl, 0) / losers.length : 0,
    winCount: winners.length,
    lossCount: losers.length,
    bestDay: bestDay ? { date: bestDay.date, pnl: bestDay.pnl } : null,
    worstDay: worstDay ? { date: worstDay.date, pnl: worstDay.pnl } : null,
    avgTradesPerDay,
    maxLossStreak,
    maxWinStreak,
  };
}
