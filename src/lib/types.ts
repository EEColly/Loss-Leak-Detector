import { BrokerName } from './parseCSV';

export type { BrokerName };

export interface Trade {
  id: string;
  date: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  qty: number;
  entry: number;
  exit: number;
  pnl: number;
  strategy: string;
  time?: string;
}

export interface DashboardStats {
  totalPnl: number;
  totalTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  winCount: number;
  lossCount: number;
  bestDay: { date: string; pnl: number } | null;
  worstDay: { date: string; pnl: number } | null;
  avgTradesPerDay: number;
  maxLossStreak: number;
  maxWinStreak: number;
}

export interface Insight {
  id: string;
  severity: 'critical' | 'warning' | 'info' | 'positive';
  category: 'risk' | 'timing' | 'strategy' | 'behavior';
  title: string;
  description: string;
  fix?: string;
  metric?: string;
}

export interface DisciplineScore {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  summary: string;
  deductions: { reason: string; points: number }[];
}

export interface StrategyStats {
  name: string;
  trades: number;
  totalPnl: number;
  avgPnl: number;
  winRate: number;
  wins: number;
  losses: number;
}

export interface HourlyStats {
  hour: number;
  label: string;
  trades: number;
  totalPnl: number;
  avgPnl: number;
  winRate: number;
}

export interface CoachReport {
  hurting: Insight[];
  doing_well: Insight[];
  action_plan: string[];
  discipline: DisciplineScore;
  strategies: StrategyStats[];
  hourly: HourlyStats[];
}

export interface ParseSummary {
  broker: BrokerName;
  totalRows: number;
  parsedRows: number;
  skippedRows: number;
  hasTimestamps: boolean;
  sampleDates: string[];
}

export interface AnalysisResult {
  trades: Trade[];
  stats: DashboardStats;
  insights: Insight[];
  report: CoachReport;
  parseErrors: string[];
  parseSummary: ParseSummary;
}
