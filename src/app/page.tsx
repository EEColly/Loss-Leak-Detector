'use client';

import { useState } from 'react';
import { AnalysisResult } from '@/lib/types';
import UploadZone from '@/components/UploadZone';
import StatCards from '@/components/StatCards';
import CoachSections from '@/components/CoachSections';
import DisciplineCard from '@/components/DisciplineCard';
import TradeTable from '@/components/TradeTable';
import EquityCurve from '@/components/EquityCurve';
import StrategyBreakdown from '@/components/StrategyBreakdown';
import HourlyChart from '@/components/HourlyChart';
import ParseSummaryBanner from '@/components/ParseSummaryBanner';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/analyze', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        return;
      }

      setResult(data);
    } catch (err) {
      setError('Failed to connect to the server.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-bg-primary">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-30 pointer-events-none" />

      {/* Header */}
      <header className="relative border-b border-border bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-red/15 border border-accent-red/30 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-accent-red">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <span className="font-display font-bold text-text-primary text-sm tracking-wide">
                Loss Leak Detector
              </span>
              <span className="ml-2 text-xs font-mono text-text-muted bg-bg-elevated px-1.5 py-0.5 rounded border border-border">
                Trading Performance Coach
              </span>
            </div>
          </div>

          {result && (
            <button
              onClick={() => { setResult(null); setError(null); }}
              className="text-xs font-mono text-text-muted hover:text-text-primary border border-border hover:border-border-bright px-3 py-1.5 rounded-lg transition-all"
            >
              ← New Upload
            </button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="relative max-w-7xl mx-auto px-6 py-10">

        {/* ── UPLOAD STATE ── */}
        {!result && (
          <div className="fade-up max-w-2xl mx-auto flex flex-col gap-8">
            <div className="text-center">
              <h1 className="font-display text-4xl md:text-5xl font-extrabold text-text-primary leading-tight mb-4">
                Your personal{' '}
                <span className="text-accent-red">trading coach.</span>
              </h1>
              <p className="text-text-secondary text-lg leading-relaxed">
                Upload your trade history and get an instant performance report —
                what's hurting you, what's working, and exactly what to do next.
              </p>
            </div>

            <UploadZone onUpload={handleUpload} isLoading={isLoading} />

            {error && (
              <div className="bg-accent-red/5 border border-accent-red/30 rounded-xl p-4 flex items-start gap-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-accent-red mt-0.5 flex-shrink-0">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                  <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <p className="text-accent-red text-sm font-mono">{error}</p>
              </div>
            )}

            {/* Supported brokers */}
            <div className="flex flex-col gap-3">
              <p className="text-text-muted text-xs font-mono uppercase tracking-widest text-center">
                Supported brokers
              </p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {[
                  { name: 'Tradovate', color: '#4D9FFF' },
                  { name: 'NinjaTrader', color: '#FFB800' },
                  { name: 'Rithmic', color: '#9D7FFF' },
                  { name: 'TradeStation', color: '#00E5A0' },
                  { name: 'TopstepX', color: '#FF7A3C' },
                  { name: 'Generic CSV', color: '#8888AA' },
                ].map(b => (
                  <span
                    key={b.name}
                    className="text-xs font-mono px-3 py-1.5 rounded-lg border"
                    style={{ color: b.color, borderColor: b.color + '40', backgroundColor: b.color + '10' }}
                  >
                    {b.name}
                  </span>
                ))}
              </div>
            </div>

            {/* What you get */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: '🩸', label: "What's Hurting You" },
                { icon: '⚡', label: "What You're Doing Well" },
                { icon: '🎯', label: 'Action Plan' },
                { icon: '⭐', label: 'Discipline Score' },
              ].map(item => (
                <div key={item.label} className="card-border rounded-xl p-4 text-center">
                  <p className="text-2xl mb-2">{item.icon}</p>
                  <p className="text-text-secondary text-xs leading-tight">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-bg-secondary border border-border rounded-xl p-5">
              <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-3">Generic CSV format</p>
              <pre className="text-text-secondary text-xs font-mono leading-relaxed overflow-x-auto">
{`Date,Symbol,Side,Qty,Entry,Exit,PnL,Strategy
2026-03-10,NQ,BUY,1,17850,17880,300,Breakout
2026-03-10,NQ,SELL,1,17900,17870,-300,Reversal`}
              </pre>
            </div>
          </div>
        )}

        {/* ── DASHBOARD STATE ── */}
        {result && (
          <div className="flex flex-col gap-8">

            {/* Hero summary bar */}
            <div className="fade-up bg-bg-secondary border border-border rounded-2xl px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">Performance Report</p>
                <p className="font-display text-text-primary font-bold text-lg">
                  {result.stats.totalTrades} trades analyzed
                  <span className="text-text-muted font-normal text-sm ml-2">
                    · {result.report.hurting.length} leak{result.report.hurting.length !== 1 ? 's' : ''} found
                    · {result.report.doing_well.length} strength{result.report.doing_well.length !== 1 ? 's' : ''} identified
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-text-muted text-xs font-mono">Discipline</p>
                <p className="font-display font-black text-2xl" style={{
                  color: result.report.discipline.score >= 70 ? '#00E5A0' :
                         result.report.discipline.score >= 50 ? '#FFB800' : '#FF3B5C'
                }}>
                  {result.report.discipline.score}
                  <span className="text-sm font-normal text-text-muted">/100</span>
                </p>
              </div>
            </div>

            {/* Parse Summary Banner */}
            <section className="fade-up">
              <SectionLabel text="Data Validation" />
              <ParseSummaryBanner
                summary={result.parseSummary}
                tradeCount={result.stats.totalTrades}
              />
            </section>

            {/* KPI Stats */}
            <section className="fade-up animate-delay-100">
              <SectionLabel text="Performance Overview" />
              <StatCards stats={result.stats} />
            </section>

            {/* Discipline Score */}
            <section className="fade-up animate-delay-200">
              <SectionLabel text="Discipline Score" />
              <DisciplineCard discipline={result.report.discipline} />
            </section>

            {/* Coach Sections */}
            <section className="fade-up animate-delay-300">
              <SectionLabel text="Performance Coaching" />
              <CoachSections report={result.report} />
            </section>

            {/* Charts row */}
            <section className="fade-up animate-delay-400">
              <SectionLabel text="Performance Analytics" />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <EquityCurve trades={result.trades} />
                </div>
                <HourlyChart hourly={result.report.hourly} />
              </div>
            </section>

            {/* Strategy breakdown */}
            <section className="fade-up animate-delay-500">
              <SectionLabel text="Strategy Breakdown" />
              <StrategyBreakdown strategies={result.report.strategies} />
            </section>

            {/* Trade table */}
            <section className="fade-up">
              <SectionLabel text="Trade History" />
              <TradeTable trades={result.trades} />
            </section>

            {/* Parse errors detail */}
            {result.parseErrors && result.parseErrors.length > 0 && (
              <div className="bg-accent-amber/5 border border-accent-amber/20 rounded-xl p-4">
                <p className="text-accent-amber text-xs font-mono mb-2 uppercase tracking-widest">
                  Parse details ({result.parseErrors.length} issues)
                </p>
                {result.parseErrors.slice(0, 5).map((e: string, i: number) => (
                  <p key={i} className="text-text-muted text-xs font-mono">• {e}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <p className="text-text-muted text-xs font-mono uppercase tracking-[0.2em] mb-3 pl-1">{text}</p>
  );
}
