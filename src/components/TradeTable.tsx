'use client';

import { useState } from 'react';
import { Trade } from '@/lib/types';

export default function TradeTable({ trades }: { trades: Trade[] }) {
  const [sortKey, setSortKey] = useState<keyof Trade>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState('');
  const PER_PAGE = 15;

  const handleSort = (key: keyof Trade) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(0);
  };

  const filtered = trades.filter(t => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return t.symbol.toLowerCase().includes(q) || t.strategy.toLowerCase().includes(q) || t.side.toLowerCase().includes(q) || t.date.includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    const mul = sortDir === 'asc' ? 1 : -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mul;
    return String(av).localeCompare(String(bv)) * mul;
  });

  const paginated = sorted.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const totalPages = Math.ceil(sorted.length / PER_PAGE);

  const cols: { key: keyof Trade; label: string; align?: string }[] = [
    { key: 'date', label: 'Date' }, { key: 'symbol', label: 'Symbol' }, { key: 'side', label: 'Side' },
    { key: 'qty', label: 'Qty', align: 'right' }, { key: 'entry', label: 'Entry', align: 'right' },
    { key: 'exit', label: 'Exit', align: 'right' }, { key: 'strategy', label: 'Strategy' },
    { key: 'pnl', label: 'P&L', align: 'right' },
  ];

  return (
    <div className="card-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">Trade History</h2>
          <span className="font-mono text-xs text-text-muted bg-bg-elevated px-2 py-1 rounded border border-border">{filtered.length} trades</span>
        </div>
        <input type="text" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }} placeholder="Filter by symbol, strategy..."
          className="bg-bg-elevated border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-blue/50 font-mono w-56 transition-colors" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-secondary">
              {cols.map(col => (
                <th key={String(col.key)} onClick={() => handleSort(col.key)}
                  className={`px-4 py-3 font-mono text-xs text-text-muted uppercase tracking-widest cursor-pointer hover:text-text-primary transition-colors select-none ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                  {col.label} {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : <span className="opacity-30">↕</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paginated.map(trade => (
              <tr key={trade.id} className="hover:bg-bg-elevated/50 transition-colors">
                <td className="px-4 py-3 font-mono text-text-secondary text-xs">{trade.date}</td>
                <td className="px-4 py-3"><span className="font-mono font-medium text-text-primary">{trade.symbol}</span></td>
                <td className="px-4 py-3">
                  <span className={`font-mono text-xs px-2 py-0.5 rounded font-medium ${trade.side === 'BUY' ? 'bg-accent-green/10 text-accent-green border border-accent-green/20' : 'bg-accent-red/10 text-accent-red border border-accent-red/20'}`}>{trade.side}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-text-secondary">{trade.qty}</td>
                <td className="px-4 py-3 text-right font-mono text-text-secondary">{trade.entry.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono text-text-secondary">{trade.exit.toLocaleString()}</td>
                <td className="px-4 py-3"><span className="text-xs text-text-muted bg-bg-elevated px-2 py-0.5 rounded border border-border">{trade.strategy}</span></td>
                <td className={`px-4 py-3 text-right font-mono font-semibold ${trade.pnl > 0 ? 'text-accent-green' : trade.pnl < 0 ? 'text-accent-red' : 'text-text-muted'}`}>
                  {trade.pnl > 0 ? '+' : ''}{trade.pnl.toFixed(0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="px-6 py-3 border-t border-border flex items-center justify-between">
          <span className="text-text-muted text-xs font-mono">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
              className="px-3 py-1.5 text-xs font-mono rounded-lg border border-border text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all">← Prev</button>
            <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page === totalPages - 1}
              className="px-3 py-1.5 text-xs font-mono rounded-lg border border-border text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all">Next →</button>
          </div>
        </div>
      )}
    </div>
  );
}
