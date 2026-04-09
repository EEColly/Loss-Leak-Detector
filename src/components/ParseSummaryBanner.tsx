'use client';

import { ParseSummary } from '@/lib/types';

interface ParseSummaryBannerProps {
  summary: ParseSummary;
  tradeCount: number;
}

const brokerColors: Record<string, string> = {
  Tradovate:    '#4D9FFF',
  NinjaTrader:  '#FFB800',
  Rithmic:      '#9D7FFF',
  TradeStation: '#00E5A0',
  TopstepX:     '#FF7A3C',
  Generic:      '#8888AA',
};

const brokerLogos: Record<string, string> = {
  Tradovate:    'TV',
  NinjaTrader:  'NT',
  Rithmic:      'RI',
  TradeStation: 'TS',
  TopstepX:     'TX',
  Generic:      '?',
};

export default function ParseSummaryBanner({ summary, tradeCount }: ParseSummaryBannerProps) {
  const { broker, totalRows, parsedRows, skippedRows, hasTimestamps, sampleDates } = summary;
  const color = brokerColors[broker] ?? '#8888AA';
  const logo = brokerLogos[broker] ?? '?';
  const parseRate = totalRows > 0 ? Math.round((parsedRows / totalRows) * 100) : 0;
  const isLowTradeCount = tradeCount < 20;
  const hasSkipped = skippedRows > 0;

  return (
    <div className="rounded-2xl border border-border overflow-hidden" style={{ backgroundColor: '#0F0F1A' }}>

      {/* Top bar — broker detected */}
      <div className="px-5 py-3 flex items-center justify-between gap-4 border-b border-border flex-wrap"
        style={{ backgroundColor: color + '10', borderBottomColor: color + '30' }}>
        <div className="flex items-center gap-3">
          {/* Broker badge */}
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-mono font-black text-xs border-2 flex-shrink-0"
            style={{ color, borderColor: color, backgroundColor: color + '20' }}
          >
            {logo}
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color }}>
              {broker === 'Generic' ? 'Format detected' : 'Broker detected'}
            </p>
            <p className="font-display font-bold text-text-primary text-sm">
              {broker === 'Generic' ? 'Standard CSV Format' : broker}
            </p>
          </div>
        </div>

        {/* Parse stats */}
        <div className="flex items-center gap-4">
          <Stat label="Rows found" value={String(totalRows)} />
          <Stat label="Parsed" value={String(parsedRows)} color="#00E5A0" />
          {hasSkipped && <Stat label="Skipped" value={String(skippedRows)} color="#FFB800" />}
          <Stat label="Timestamps" value={hasTimestamps ? 'Yes ✓' : 'No'} color={hasTimestamps ? '#00E5A0' : '#8888AA'} />
        </div>
      </div>

      {/* Sample dates */}
      {sampleDates.length > 0 && (
        <div className="px-5 py-3 flex items-center gap-4 border-b border-border flex-wrap">
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest flex-shrink-0">
            Sample dates
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {sampleDates.map((d, i) => (
              <span key={i} className="text-xs font-mono text-text-secondary bg-bg-elevated px-2 py-1 rounded-lg border border-border">
                {d}
              </span>
            ))}
            <span className="text-text-muted text-xs font-mono">← do these look right?</span>
          </div>
        </div>
      )}

      {/* Warnings */}
      {(isLowTradeCount || hasSkipped || !hasTimestamps || broker === 'Generic') && (
        <div className="px-5 py-3 flex flex-col gap-2">
          {isLowTradeCount && (
            <Warning
              icon="⚠️"
              color="#FFB800"
              message={`Only ${tradeCount} trades found. Upload at least 20–30 trades for reliable insights — patterns need enough data to be statistically meaningful.`}
            />
          )}
          {!hasTimestamps && (
            <Warning
              icon="🕐"
              color="#4D9FFF"
              message="No timestamps detected in your CSV. Time-of-day analysis (AM vs PM performance) will be estimated. Add a Time column for accurate session analysis."
            />
          )}
          {hasSkipped && (
            <Warning
              icon="⚠️"
              color="#FFB800"
              message={`${skippedRows} row${skippedRows > 1 ? 's were' : ' was'} skipped — missing required fields (Date, Entry, Exit, or PnL). These trades are excluded from the analysis.`}
            />
          )}
          {broker === 'Generic' && (
            <Warning
              icon="ℹ️"
              color="#8888AA"
              message="We couldn't identify your broker from the column names. Using generic column detection. If results look wrong, check that your CSV has Date, Symbol, Side, Entry, Exit, and PnL columns."
            />
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-center">
      <p className="text-text-muted text-xs font-mono">{label}</p>
      <p className="font-display font-bold text-sm" style={{ color: color ?? '#F0F0FF' }}>{value}</p>
    </div>
  );
}

function Warning({ icon, color, message }: { icon: string; color: string; message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg px-3 py-2 border"
      style={{ backgroundColor: color + '10', borderColor: color + '30' }}>
      <span className="text-sm flex-shrink-0">{icon}</span>
      <p className="text-xs leading-relaxed" style={{ color: color === '#8888AA' ? '#8888AA' : '#C0C0D0' }}>
        {message}
      </p>
    </div>
  );
}
