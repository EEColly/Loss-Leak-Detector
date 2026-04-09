import { Trade, Insight, DashboardStats, StrategyStats, HourlyStats, CoachReport, DisciplineScore } from './types';
import { getMorningAfternoonSplit } from './analytics';

export function generateCoachReport(
  trades: Trade[],
  stats: DashboardStats,
  strategies: StrategyStats[],
  hourly: HourlyStats[],
  discipline: DisciplineScore
): CoachReport {
  const hurting: Insight[] = [];
  const doing_well: Insight[] = [];
  const action_plan: string[] = [];

  if (trades.length < 2) {
    return { hurting, doing_well, action_plan, discipline, strategies, hourly };
  }

  // Risk imbalance
  if (stats.avgWin > 0 && stats.avgLoss < 0) {
    const ratio = Math.abs(stats.avgLoss) / stats.avgWin;
    if (ratio > 1.2) {
      hurting.push({
        id: 'risk-imbalance', severity: 'critical', category: 'risk',
        title: 'Risk Imbalance',
        description: `Your losses are larger than your wins. Avg loss $${Math.abs(stats.avgLoss).toFixed(0)} vs avg win $${stats.avgWin.toFixed(0)}.`,
        fix: 'Reduce stop size or increase profit targets to improve risk/reward.',
        metric: `Loss/Win ratio: ${ratio.toFixed(2)}x`,
      });
      action_plan.push('Reduce position size or tighten stops until avg loss < avg win.');
    } else if (ratio < 0.8) {
      doing_well.push({
        id: 'great-rr', severity: 'positive', category: 'risk',
        title: 'Strong Risk/Reward',
        description: `Your avg win ($${stats.avgWin.toFixed(0)}) is larger than your avg loss ($${Math.abs(stats.avgLoss).toFixed(0)}). This is your edge — protect it.`,
        metric: `R:R ratio: 1:${(stats.avgWin / Math.abs(stats.avgLoss)).toFixed(2)}`,
      });
    }
  }

  // Overtrading
  if (stats.avgTradesPerDay > 5) {
    hurting.push({
      id: 'overtrading', severity: 'critical', category: 'behavior',
      title: 'Overtrading',
      description: `You average ${stats.avgTradesPerDay.toFixed(1)} trades per day. More trades does not mean more profit.`,
      fix: 'Stop trading after 3 trades or after 2 consecutive losses.',
      metric: `Avg ${stats.avgTradesPerDay.toFixed(1)} trades/day`,
    });
    action_plan.push('Set a hard limit of 3 trades per day. Walk away after hitting it.');
  } else if (stats.avgTradesPerDay > 3) {
    const byDay: Record<string, Trade[]> = {};
    trades.forEach(t => { if (!byDay[t.date]) byDay[t.date] = []; byDay[t.date].push(t); });
    const multiDays = Object.values(byDay).filter(ts => ts.length >= 3);
    if (multiDays.length >= 2) {
      const earlyPnl: number[] = [], latePnl: number[] = [];
      multiDays.forEach(day => {
        day.slice(0, 2).forEach(t => earlyPnl.push(t.pnl));
        day.slice(2).forEach(t => latePnl.push(t.pnl));
      });
      const earlyAvg = earlyPnl.reduce((a, b) => a + b, 0) / earlyPnl.length;
      const lateAvg = latePnl.reduce((a, b) => a + b, 0) / latePnl.length;
      if (lateAvg < earlyAvg - 20) {
        hurting.push({
          id: 'overtrading-late', severity: 'warning', category: 'behavior',
          title: 'Performance Drops After Trade 3',
          description: `Your results decline after the first 2 trades of the day. Trades 3+ average $${lateAvg.toFixed(0)} vs $${earlyAvg.toFixed(0)} early.`,
          fix: 'Stop trading after 2 winning trades or after 3 total trades.',
          metric: `Early avg: $${earlyAvg.toFixed(0)} | Late avg: $${lateAvg.toFixed(0)}`,
        });
        action_plan.push('Stop after your first 2 trades each day — your results drop sharply after that.');
      }
    }
  }

  // Loss streak
  if (stats.maxLossStreak >= 3) {
    hurting.push({
      id: 'loss-streak', severity: 'critical', category: 'behavior',
      title: 'Loss Streak Damage',
      description: `Your longest losing streak was ${stats.maxLossStreak} consecutive losses. Streaks compound emotional decision-making.`,
      fix: 'Pause trading after 2 consecutive losses. Come back the next day.',
      metric: `Max loss streak: ${stats.maxLossStreak} trades`,
    });
    action_plan.push('Implement a 2-loss rule: if you lose twice in a row, stop trading for the day.');
  } else if (stats.maxWinStreak >= 3) {
    doing_well.push({
      id: 'win-streak', severity: 'positive', category: 'behavior',
      title: `Win Streak of ${stats.maxWinStreak}`,
      description: `You had a winning streak of ${stats.maxWinStreak} trades. This shows you can string together quality setups.`,
      metric: `Max win streak: ${stats.maxWinStreak} trades`,
    });
  }

  // Time-based leak
  const { morningPnl, afternoonPnl, morningAvg, afternoonAvg } = getMorningAfternoonSplit(hourly);
  if (hourly.length > 1) {
    if (afternoonAvg < morningAvg - 15) {
      hurting.push({
        id: 'afternoon-leak', severity: 'warning', category: 'timing',
        title: 'Afternoon Performance Leak',
        description: `You perform worse in the afternoon. Morning avg $${morningAvg.toFixed(0)}/trade vs afternoon avg $${afternoonAvg.toFixed(0)}/trade.`,
        fix: 'Focus trading between 9:30 AM and 11:30 AM. Avoid the afternoon session.',
        metric: `Morning: $${morningPnl.toFixed(0)} | Afternoon: $${afternoonPnl.toFixed(0)}`,
      });
      action_plan.push('Trade the morning session only (9:30–11:30 AM). Log off by noon.');
    } else if (morningAvg > 0) {
      doing_well.push({
        id: 'morning-edge', severity: 'positive', category: 'timing',
        title: 'Strong Morning Edge',
        description: `Your morning trades average $${morningAvg.toFixed(0)}/trade. The open session is clearly your best time.`,
        metric: `Morning avg: $${morningAvg.toFixed(0)}/trade`,
      });
    }
  }

  // Strategy insights
  const multiStrats = strategies.filter(s => s.trades >= 2);
  if (multiStrats.length > 1) {
    const best = multiStrats[0];
    const worst = multiStrats[multiStrats.length - 1];
    doing_well.push({
      id: 'best-strategy', severity: 'positive', category: 'strategy',
      title: `Best Setup: ${best.name}`,
      description: `Your ${best.name} strategy averages $${best.avgPnl.toFixed(0)}/trade with a ${best.winRate.toFixed(0)}% win rate across ${best.trades} trades.`,
      fix: 'Focus more of your capital and attention on this setup.',
      metric: `Avg: $${best.avgPnl.toFixed(0)} | WR: ${best.winRate.toFixed(0)}%`,
    });
    action_plan.push(`Double down on ${best.name} setups — it's your strongest edge.`);
    if (worst.avgPnl < 0) {
      hurting.push({
        id: 'worst-strategy', severity: 'warning', category: 'strategy',
        title: `Bleeding Setup: ${worst.name}`,
        description: `Your ${worst.name} strategy is averaging $${worst.avgPnl.toFixed(0)}/trade. It's actively costing you money.`,
        fix: 'Pause this setup and review what conditions cause these losses.',
        metric: `Avg: $${worst.avgPnl.toFixed(0)} | WR: ${worst.winRate.toFixed(0)}%`,
      });
      action_plan.push(`Stop trading ${worst.name} until you identify why it's underperforming.`);
    }
  }

  // Win rate
  if (stats.winRate >= 60) {
    doing_well.push({
      id: 'high-winrate', severity: 'positive', category: 'behavior',
      title: `${stats.winRate.toFixed(0)}% Win Rate`,
      description: `You're winning more than you're losing. Make sure your winners are big enough to justify the losses.`,
      metric: `${stats.winCount}W / ${stats.lossCount}L`,
    });
  } else if (stats.winRate < 40) {
    hurting.push({
      id: 'low-winrate', severity: 'warning', category: 'behavior',
      title: 'Low Win Rate',
      description: `At ${stats.winRate.toFixed(1)}% you need exceptional R:R to stay profitable. Be more selective with entries.`,
      fix: "Focus on only A+ setups. If the setup isn't perfect, skip it.",
      metric: `Win rate: ${stats.winRate.toFixed(1)}%`,
    });
    action_plan.push('Be more selective — only take setups that score 8/10 or higher on your criteria.');
  }

  // Best hour
  if (hourly.length > 0) {
    const bestHour = hourly.reduce((a, b) => b.avgPnl > a.avgPnl ? b : a);
    if (bestHour.avgPnl > 0 && bestHour.trades >= 2) {
      doing_well.push({
        id: 'best-hour', severity: 'positive', category: 'timing',
        title: `Best Hour: ${bestHour.label}`,
        description: `Your ${bestHour.label} trades average $${bestHour.avgPnl.toFixed(0)}/trade with a ${bestHour.winRate.toFixed(0)}% win rate.`,
        metric: `${bestHour.label}: $${bestHour.totalPnl.toFixed(0)} total`,
      });
    }
  }

  const order = { critical: 0, warning: 1, info: 2, positive: 3 };
  hurting.sort((a, b) => order[a.severity] - order[b.severity]);

  return { hurting, doing_well, action_plan, discipline, strategies, hourly };
}
