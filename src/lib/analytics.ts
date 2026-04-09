import { Trade, StrategyStats, HourlyStats } from './types';

export function calcStrategyStats(trades: Trade[]): StrategyStats[] {
  const map: Record<string, Trade[]> = {};
  trades.forEach(t => {
    if (!map[t.strategy]) map[t.strategy] = [];
    map[t.strategy].push(t);
  });

  return Object.entries(map).map(([name, ts]) => {
    const wins = ts.filter(t => t.pnl > 0);
    const totalPnl = ts.reduce((s, t) => s + t.pnl, 0);
    return {
      name,
      trades: ts.length,
      totalPnl,
      avgPnl: totalPnl / ts.length,
      winRate: (wins.length / ts.length) * 100,
      wins: wins.length,
      losses: ts.filter(t => t.pnl < 0).length,
    };
  }).sort((a, b) => b.totalPnl - a.totalPnl);
}

function getTradeHour(trade: Trade, indexInDay: number): number {
  if (trade.time) {
    const parts = trade.time.split(':');
    const h = parseInt(parts[0]);
    if (!isNaN(h) && h >= 0 && h <= 23) return h;
  }
  const tradingHours = [9, 10, 11, 12, 13, 14, 15];
  return tradingHours[Math.min(indexInDay, tradingHours.length - 1)];
}

export function calcHourlyStats(trades: Trade[]): HourlyStats[] {
  const byDay: Record<string, Trade[]> = {};
  trades.forEach(t => {
    if (!byDay[t.date]) byDay[t.date] = [];
    byDay[t.date].push(t);
  });

  const hourMap: Record<number, number[]> = {};
  Object.values(byDay).forEach(dayTrades => {
    dayTrades.forEach((t, idx) => {
      const hour = getTradeHour(t, idx);
      if (!hourMap[hour]) hourMap[hour] = [];
      hourMap[hour].push(t.pnl);
    });
  });

  const labels: Record<number, string> = {
    9: '9AM', 10: '10AM', 11: '11AM', 12: '12PM',
    13: '1PM', 14: '2PM', 15: '3PM', 16: '4PM',
  };

  return Object.entries(hourMap).map(([hour, pnls]) => {
    const h = parseInt(hour);
    const wins = pnls.filter(p => p > 0);
    return {
      hour: h,
      label: labels[h] || `${h}:00`,
      trades: pnls.length,
      totalPnl: pnls.reduce((a, b) => a + b, 0),
      avgPnl: pnls.reduce((a, b) => a + b, 0) / pnls.length,
      winRate: (wins.length / pnls.length) * 100,
    };
  }).sort((a, b) => a.hour - b.hour);
}

export function getMorningAfternoonSplit(hourly: HourlyStats[]) {
  const morning = hourly.filter(h => h.hour < 12);
  const afternoon = hourly.filter(h => h.hour >= 12);
  const morningPnl = morning.reduce((s, h) => s + h.totalPnl, 0);
  const afternoonPnl = afternoon.reduce((s, h) => s + h.totalPnl, 0);
  const morningTrades = morning.reduce((s, h) => s + h.trades, 0);
  const afternoonTrades = afternoon.reduce((s, h) => s + h.trades, 0);
  return {
    morningPnl,
    afternoonPnl,
    morningAvg: morningTrades > 0 ? morningPnl / morningTrades : 0,
    afternoonAvg: afternoonTrades > 0 ? afternoonPnl / afternoonTrades : 0,
  };
}
