import { Trade, DashboardStats, DisciplineScore, HourlyStats } from './types';
import { getMorningAfternoonSplit } from './analytics';

export function calcDisciplineScore(
  stats: DashboardStats,
  trades: Trade[],
  hourly: HourlyStats[]
): DisciplineScore {
  let score = 100;
  const deductions: { reason: string; points: number }[] = [];

  if (stats.avgLoss !== 0 && stats.avgWin !== 0 && Math.abs(stats.avgLoss) > stats.avgWin) {
    score -= 20;
    deductions.push({ reason: 'Losses larger than wins', points: 20 });
  }

  if (stats.maxLossStreak >= 3) {
    score -= 15;
    deductions.push({ reason: `Loss streak of ${stats.maxLossStreak} trades`, points: 15 });
  }

  if (stats.avgTradesPerDay > 5) {
    score -= 15;
    deductions.push({ reason: `Overtrading (avg ${stats.avgTradesPerDay.toFixed(1)} trades/day)`, points: 15 });
  } else if (stats.avgTradesPerDay > 3) {
    score -= 7;
    deductions.push({ reason: `High trade frequency (avg ${stats.avgTradesPerDay.toFixed(1)} trades/day)`, points: 7 });
  }

  const { morningAvg, afternoonAvg } = getMorningAfternoonSplit(hourly);
  if (afternoonAvg < morningAvg - 20 && hourly.length > 0) {
    score -= 10;
    deductions.push({ reason: 'Afternoon performance worse than morning', points: 10 });
  }

  if (stats.winRate < 40) {
    score -= 10;
    deductions.push({ reason: `Low win rate (${stats.winRate.toFixed(1)}%)`, points: 10 });
  }

  const qtys = trades.map(t => t.qty);
  if (qtys.length > 1) {
    const avgQty = qtys.reduce((a, b) => a + b, 0) / qtys.length;
    const variance = qtys.reduce((s, q) => s + Math.pow(q - avgQty, 2), 0) / qtys.length;
    const stdDev = Math.sqrt(variance);
    if (stdDev / avgQty > 0.3) {
      score -= 10;
      deductions.push({ reason: 'Inconsistent position sizing', points: 10 });
    }
  }

  score = Math.max(0, score);

  const grade: DisciplineScore['grade'] =
    score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : score >= 40 ? 'D' : 'F';

  const mainIssues = deductions.slice(0, 2).map(d => d.reason.toLowerCase());
  const summary = deductions.length === 0
    ? 'Excellent discipline. Keep it up.'
    : `Main issue${mainIssues.length > 1 ? 's' : ''}: ${mainIssues.join(' and ')}.`;

  return { score, grade, summary, deductions };
}
