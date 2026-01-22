import React from 'react';
import { PenTool } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-zinc-950/80 border-b border-zinc-800">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center text-zinc-950 shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            <PenTool size={18} className="fill-current" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-white">
            NEON<span className="text-cyan-400">:</span>INK
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
          <span>AI STUDIO v2.0</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
        </div>
      </div>
    </header>
  );
};