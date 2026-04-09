import Papa from 'papaparse';
import { Trade } from './types';

// ─── BROKER DETECTION ─────────────────────────────────────────────────────────
// Each broker has a unique set of column names in their CSV export.
// We detect the broker by checking which signature columns are present.

export type BrokerName =
  | 'Tradovate'
  | 'NinjaTrader'
  | 'Rithmic'
  | 'TopstepX'
  | 'TradeStation'
  | 'Generic';

interface BrokerProfile {
  name: BrokerName;
  // Columns that must ALL be present to confirm this broker
  signature: string[];
  // Column mappings: our field name → broker's column name(s)
  columns: {
    date: string[];
    symbol: string[];
    side: string[];
    qty: string[];
    entry: string[];
    exit: string[];
    pnl: string[];
    time: string[];
    strategy: string[];
  };
}

const BROKER_PROFILES: BrokerProfile[] = [
  {
    name: 'Tradovate',
    signature: ['Avg Buy Price', 'Avg Sell Price', 'Contract'],
    columns: {
      date:     ['Buy Time', 'Sell Time', 'Entry Time'],
      symbol:   ['Contract'],
      side:     ['Buy/Sell', 'Side'],
      qty:      ['Qty', 'Quantity'],
      entry:    ['Avg Buy Price', 'Entry Price'],
      exit:     ['Avg Sell Price', 'Exit Price'],
      pnl:      ['P&L', 'Realized P&L', 'PnL'],
      time:     ['Buy Time', 'Entry Time'],
      strategy: ['Strategy', 'Notes'],
    },
  },
  {
    name: 'NinjaTrader',
    signature: ['Entry time', 'Exit time', 'Market pos.'],
    columns: {
      date:     ['Entry time', 'Entry Time'],
      symbol:   ['Instrument', 'Symbol'],
      side:     ['Market pos.', 'Side', 'Direction'],
      qty:      ['Qty', 'Quantity'],
      entry:    ['Entry price', 'Entry Price'],
      exit:     ['Exit price', 'Exit Price'],
      pnl:      ['Profit', 'P&L', 'Net Profit', 'PnL'],
      time:     ['Entry time', 'Entry Time'],
      strategy: ['Strategy', 'Setup'],
    },
  },
  {
    name: 'Rithmic',
    signature: ['Entry Date', 'Entry Price', 'B/S'],
    columns: {
      date:     ['Entry Date', 'Date'],
      symbol:   ['Symbol', 'Instrument'],
      side:     ['B/S', 'Side', 'Buy/Sell'],
      qty:      ['Qty', 'Quantity', 'Size'],
      entry:    ['Entry Price', 'Entry'],
      exit:     ['Exit Price', 'Exit'],
      pnl:      ['Realized PnL', 'P&L', 'PnL', 'Net P&L'],
      time:     ['Entry Time', 'Time'],
      strategy: ['Strategy', 'Tag', 'Notes'],
    },
  },
  {
    name: 'TradeStation',
    signature: ['Entry Price', 'Exit Price', 'Position'],
    columns: {
      date:     ['Entry Date', 'Date'],
      symbol:   ['Symbol'],
      side:     ['Position', 'Side', 'Type'],
      qty:      ['Shares/Contracts', 'Qty', 'Quantity'],
      entry:    ['Entry Price'],
      exit:     ['Exit Price'],
      pnl:      ['Profit/Loss', 'P&L', 'Net Profit'],
      time:     ['Entry Time', 'Time'],
      strategy: ['Strategy'],
    },
  },
  {
    name: 'TopstepX',
    signature: ['Open Price', 'Close Price', 'Realized P&L'],
    columns: {
      date:     ['Open Date', 'Date', 'Trade Date'],
      symbol:   ['Contract', 'Symbol'],
      side:     ['Direction', 'Side', 'Buy/Sell'],
      qty:      ['Size', 'Qty', 'Quantity'],
      entry:    ['Open Price', 'Entry Price', 'Entry'],
      exit:     ['Close Price', 'Exit Price', 'Exit'],
      pnl:      ['Realized P&L', 'P&L', 'PnL'],
      time:     ['Open Time', 'Time'],
      strategy: ['Strategy', 'Notes'],
    },
  },
];

// Generic fallback — tries all common column names
const GENERIC_PROFILE: BrokerProfile = {
  name: 'Generic',
  signature: [],
  columns: {
    date:     ['Date', 'date', 'DATE', 'TradeDate', 'trade_date', 'Close Date', 'Entry Date'],
    symbol:   ['Symbol', 'symbol', 'SYMBOL', 'Ticker', 'ticker', 'Instrument', 'Contract'],
    side:     ['Side', 'side', 'SIDE', 'Direction', 'direction', 'Action', 'action',
               'Buy/Sell', 'B/S', 'Market pos.', 'Position', 'Type'],
    qty:      ['Qty', 'qty', 'QTY', 'Quantity', 'quantity', 'Size', 'size',
               'Contracts', 'Shares/Contracts'],
    entry:    ['Entry', 'entry', 'ENTRY', 'EntryPrice', 'entry_price',
               'Entry Price', 'Avg Buy Price', 'Open Price', 'AvgEntryPrice'],
    exit:     ['Exit', 'exit', 'EXIT', 'ExitPrice', 'exit_price',
               'Exit Price', 'Avg Sell Price', 'Close Price', 'AvgExitPrice'],
    pnl:      ['PnL', 'pnl', 'PNL', 'P&L', 'Profit', 'profit',
               'Net Profit', 'Realized P&L', 'Realized PnL', 'Net P&L',
               'Profit/Loss', 'NetPnL'],
    time:     ['Time', 'time', 'EntryTime', 'Entry Time', 'Buy Time', 'Open Time'],
    strategy: ['Strategy', 'strategy', 'STRATEGY', 'Setup', 'setup',
               'Tag', 'Notes', 'Type'],
  },
};

// ─── DETECT BROKER FROM CSV HEADERS ───────────────────────────────────────────
function detectBroker(headers: string[]): BrokerProfile {
  const headerSet = new Set(headers.map(h => h.trim()));

  for (const profile of BROKER_PROFILES) {
    // Check if ALL signature columns are present
    const matched = profile.signature.every(col => headerSet.has(col));
    if (matched) return profile;
  }

  return GENERIC_PROFILE;
}

// ─── GET VALUE FROM ROW USING COLUMN PRIORITY LIST ────────────────────────────
function getField(row: Record<string, string | undefined>, candidates: string[]): string {
  for (const col of candidates) {
    const val = row[col] ?? row[col.toLowerCase()] ?? row[col.toUpperCase()];
    if (val !== undefined && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

// ─── NORMALIZE SIDE VALUE ─────────────────────────────────────────────────────
function normalizeSide(raw: string): 'BUY' | 'SELL' {
  const upper = raw.toUpperCase().trim();
  if (['BUY', 'LONG', 'B', 'BOT', 'BOUGHT'].includes(upper)) return 'BUY';
  return 'SELL';
}

// ─── NORMALIZE DATE ────────────────────────────────────────────────────────────
function normalizeDate(raw: string): string {
  // Handle "3/10/2026 9:45:00 AM" → "2026-03-10"
  // Handle "2026-03-10" → "2026-03-10"
  // Handle "03/10/2026" → "2026-03-10"
  const s = raw.trim();

  // Already ISO format
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);

  // MM/DD/YYYY or MM/DD/YYYY HH:MM:SS
  const mmddyyyy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (mmddyyyy) {
    const [, m, d, y] = mmddyyyy;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // DD/MM/YYYY
  const ddmmyyyy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (ddmmyyyy) {
    const [, d, m, y] = ddmmyyyy;
    const year = y.length === 2 ? `20${y}` : y;
    return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  return s.split(' ')[0]; // fallback: take first part
}

// ─── NORMALIZE TIME ───────────────────────────────────────────────────────────
function normalizeTime(raw: string): string | undefined {
  // Extract HH:MM from strings like "3/10/2026 9:45:00 AM"
  const match = raw.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?/i);
  if (!match) return undefined;

  let hour = parseInt(match[1]);
  const minute = match[2];
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === 'PM' && hour !== 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;

  return `${hour.toString().padStart(2, '0')}:${minute}`;
}

// ─── PARSE A SINGLE ROW ───────────────────────────────────────────────────────
function normalizeRow(
  row: Record<string, string | undefined>,
  profile: BrokerProfile,
  index: number
): Trade | null {
  try {
    const cols = profile.columns;

    const rawDate = getField(row, cols.date);
    const rawSymbol = getField(row, cols.symbol);
    const rawSide = getField(row, cols.side);
    const rawQty = getField(row, cols.qty);
    const rawEntry = getField(row, cols.entry);
    const rawExit = getField(row, cols.exit);
    const rawPnl = getField(row, cols.pnl);
    const rawTime = getField(row, cols.time);
    const rawStrategy = getField(row, cols.strategy);

    if (!rawDate || !rawEntry || !rawExit || !rawPnl) return null;

    const date = normalizeDate(rawDate);
    const qty = parseFloat(rawQty) || 1;
    const entry = parseFloat(rawEntry.replace(/[$,]/g, ''));
    const exit = parseFloat(rawExit.replace(/[$,]/g, ''));
    // Remove $ and commas from PnL (e.g. "$1,234.56" or "($300.00)")
    const pnlClean = rawPnl.replace(/[$,]/g, '').replace(/\((.+)\)/, '-$1');
    const pnl = parseFloat(pnlClean);

    if (isNaN(entry) || isNaN(exit) || isNaN(pnl)) return null;

    // Try to get time from the date field if it contains a timestamp
    const timeFromDate = rawDate.includes(':') ? normalizeTime(rawDate) : undefined;
    const timeFromField = rawTime && rawTime !== rawDate ? normalizeTime(rawTime) : undefined;
    const time = timeFromField ?? timeFromDate;

    return {
      id: `trade-${index}-${Date.now()}`,
      date,
      symbol: rawSymbol || 'UNKNOWN',
      side: normalizeSide(rawSide),
      qty,
      entry,
      exit,
      pnl,
      strategy: rawStrategy || 'Unknown',
      ...(time ? { time } : {}),
    };
  } catch {
    return null;
  }
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
export interface ParseResult {
  trades: Trade[];
  errors: string[];
  broker: BrokerName;
  totalRows: number;
  parsedRows: number;
  skippedRows: number;
  hasTimestamps: boolean;
  sampleDates: string[]; // first 3 dates for validation UI
}

export function parseCSV(csvText: string): ParseResult {
  const errors: string[] = [];

  const result = Papa.parse<Record<string, string | undefined>>(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0) {
    result.errors.slice(0, 3).forEach(e => errors.push(e.message));
  }

  const headers = result.meta.fields ?? [];
  const profile = detectBroker(headers);
  const trades: Trade[] = [];

  result.data.forEach((row, i) => {
    const trade = normalizeRow(row, profile, i);
    if (trade) {
      trades.push(trade);
    } else {
      if (i < 50) { // only report first 50 errors to avoid noise
        errors.push(`Row ${i + 2}: Could not parse — check column names`);
      }
    }
  });

  const hasTimestamps = trades.some(t => !!t.time);
  const sampleDates = trades.slice(0, 3).map(t => t.date);

  return {
    trades,
    errors,
    broker: profile.name,
    totalRows: result.data.length,
    parsedRows: trades.length,
    skippedRows: result.data.length - trades.length,
    hasTimestamps,
    sampleDates,
  };
}
