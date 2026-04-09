'use client';

import { DisciplineScore } from '@/lib/types';

export default function DisciplineCard({ discipline }: { discipline: DisciplineScore }) {
  const { score, grade, summary, deductions } = discipline;
  const gradeColor = { A: '#00E5A0', B: '#4D9FFF', C: '#FFB800', D: '#FF7A3C', F: '#FF3B5C' }[grade];
  const circumference = 2 * Math.PI * 42;
  const strokeDash = (score / 100) * circumference;

  return (
    <div className="card-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-accent-blue">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">Discipline Score</h2>
      </div>
      <div className="p-6 flex flex-col md:flex-row gap-6 items-center">
        <div className="relative flex-shrink-0 mb-4 md:mb-0">
          <svg width="130" height="130" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#1E1E35" strokeWidth="8"/>
            <circle cx="50" cy="50" r="42" fill="none" stroke={gradeColor} strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              strokeDashoffset={circumference * 0.25}
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dasharray 1s ease', filter: `drop-shadow(0 0 8px ${gradeColor}50)` }}
            />
            <text x="50" y="46" textAnchor="middle" fill={gradeColor} fontSize="22" fontWeight="bold" fontFamily="sans-serif">{score}</text>
            <text x="50" y="60" textAnchor="middle" fill="#8888AA" fontSize="9" fontFamily="sans-serif">out of 100</text>
          </svg>
          <div className="absolute top-1 right-0 w-8 h-8 rounded-full flex items-center justify-center font-display font-black text-sm border-2"
            style={{ color: gradeColor, borderColor: gradeColor, background: gradeColor + '20' }}>
            {grade}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-text-primary text-sm font-medium mb-3 leading-relaxed">{summary}</p>
          {deductions.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {deductions.map((d, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-text-secondary text-xs">{d.reason}</span>
                  <span className="text-accent-red text-xs font-mono ml-3 flex-shrink-0">-{d.points}pts</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
              <span className="text-accent-green text-xs">No major discipline issues detected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
