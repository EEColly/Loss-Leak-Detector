'use client';

import { Insight, CoachReport } from '@/lib/types';

const severityConfig = {
  critical: { color: '#FF3B5C', bg: 'bg-accent-red/5' },
  warning:  { color: '#FFB800', bg: 'bg-accent-amber/5' },
  info:     { color: '#4D9FFF', bg: 'bg-accent-blue/5' },
  positive: { color: '#00E5A0', bg: 'bg-accent-green/5' },
};

function InsightCard({ insight }: { insight: Insight }) {
  const cfg = severityConfig[insight.severity];
  return (
    <div className={`rounded-xl border border-border border-l-4 ${cfg.bg} p-4 transition-all hover:brightness-110`} style={{ borderLeftColor: cfg.color }}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-display text-sm font-bold text-text-primary leading-tight">{insight.title}</h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded-md flex-shrink-0 uppercase tracking-wide" style={{ color: cfg.color, backgroundColor: cfg.color + '20' }}>{insight.category}</span>
      </div>
      <p className="text-text-secondary text-sm leading-relaxed">{insight.description}</p>
      {insight.fix && (
        <div className="flex items-start gap-2 mt-3 pt-3 border-t border-border">
          <span className="text-xs flex-shrink-0 mt-0.5">💡</span>
          <p className="text-text-secondary text-xs leading-relaxed italic">{insight.fix}</p>
        </div>
      )}
      {insight.metric && (
        <p className="mt-2 text-xs font-mono px-2 py-1 rounded-md inline-block" style={{ color: cfg.color, backgroundColor: cfg.color + '15' }}>{insight.metric}</p>
      )}
    </div>
  );
}

function SectionHeader({ icon, title, count, color }: { icon: string; title: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base border flex-shrink-0" style={{ backgroundColor: color + '15', borderColor: color + '30' }}>{icon}</div>
      <div>
        <h2 className="font-display text-base font-bold text-text-primary">{title}</h2>
        <p className="text-text-muted text-xs font-mono">{count} finding{count !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}

export default function CoachSections({ report }: { report: CoachReport }) {
  const { hurting, doing_well, action_plan } = report;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="card-border rounded-2xl p-6">
        <SectionHeader icon="🩸" title="What's Hurting You" count={hurting.length} color="#FF3B5C" />
        {hurting.length === 0 ? <div className="text-center py-8"><p className="text-3xl mb-2">🎯</p><p className="text-text-muted text-sm">No major leaks detected.</p></div>
          : <div className="flex flex-col gap-3">{hurting.map(i => <InsightCard key={i.id} insight={i} />)}</div>}
      </div>
      <div className="card-border rounded-2xl p-6">
        <SectionHeader icon="⚡" title="What You're Doing Well" count={doing_well.length} color="#00E5A0" />
        {doing_well.length === 0 ? <div className="text-center py-8"><p className="text-3xl mb-2">📊</p><p className="text-text-muted text-sm">Upload more trades to see strengths.</p></div>
          : <div className="flex flex-col gap-3">{doing_well.map(i => <InsightCard key={i.id} insight={i} />)}</div>}
      </div>
      <div className="card-border rounded-2xl p-6">
        <SectionHeader icon="🎯" title="What To Do Next" count={action_plan.length} color="#4D9FFF" />
        {action_plan.length === 0 ? <div className="text-center py-8"><p className="text-3xl mb-2">✅</p><p className="text-text-muted text-sm">No immediate actions needed.</p></div>
          : <div className="flex flex-col gap-3">{action_plan.map((action, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl p-4 border border-accent-blue/20" style={{ backgroundColor: '#4D9FFF10' }}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border border-accent-blue/30" style={{ backgroundColor: '#4D9FFF20' }}>
                <span className="text-accent-blue text-xs font-bold font-mono">{i + 1}</span>
              </div>
              <p className="text-text-secondary text-sm leading-relaxed">{action}</p>
            </div>
          ))}</div>}
      </div>
    </div>
  );
}
