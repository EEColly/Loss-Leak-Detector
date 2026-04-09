'use client';

import { useRef, useState, DragEvent } from 'react';

interface UploadZoneProps {
  onUpload: (file: File) => void;
  isLoading: boolean;
}

export default function UploadZone({ onUpload, isLoading }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) { alert('Please upload a .csv file'); return; }
    onUpload(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !isLoading && inputRef.current?.click()}
      className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-12 flex flex-col items-center justify-center gap-5
        ${isDragging ? 'border-accent-blue bg-accent-blue/5 scale-[1.01]' : 'border-border-bright bg-bg-secondary hover:border-accent-blue/50 hover:bg-bg-elevated'}
        ${isLoading ? 'pointer-events-none opacity-70' : ''}`}
    >
      <div className="absolute inset-0 rounded-2xl bg-grid-pattern bg-grid opacity-40" />
      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      {isLoading ? (
        <div className="relative flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-2 border-accent-blue/30 border-t-accent-blue animate-spin" />
          <p className="font-display text-text-secondary text-sm tracking-widest uppercase">Analyzing trades...</p>
        </div>
      ) : (
        <div className="relative flex flex-col items-center gap-4 text-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${isDragging ? 'bg-accent-blue/20' : 'bg-bg-elevated group-hover:bg-accent-blue/10'}`}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className={`transition-colors ${isDragging ? 'text-accent-blue' : 'text-text-muted group-hover:text-accent-blue'}`}>
              <path d="M12 4L12 14M12 4L8 8M12 4L16 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 16V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <p className="font-display text-text-primary text-lg font-semibold mb-1">
              {isDragging ? 'Drop your CSV here' : 'Upload Trade History'}
            </p>
            <p className="text-text-secondary text-sm">Drag & drop or click to select a <span className="text-accent-blue font-mono text-xs">.csv</span> file</p>
          </div>
        </div>
      )}
    </div>
  );
}
