import React from 'react';
import { GeneratedPanel } from '../types';
import { RefreshCw, AlertCircle } from 'lucide-react';

interface Props {
  panel: GeneratedPanel;
  onRegenerate: () => void;
  showOverlay: boolean;
}

export const ComicPanel: React.FC<Props> = ({ panel, onRegenerate, showOverlay }) => {
  return (
    <div className="relative w-full aspect-[2/3] bg-zinc-900 overflow-hidden webtoon-panel group border border-zinc-800 shadow-2xl">
      {/* Content State */}
      {panel.status === 'failed' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-red-950/20">
            <div className="text-red-500 mb-2"><AlertCircle size={24} /></div>
            <p className="text-xs font-mono text-red-400 mb-3">GEN_FAILURE</p>
            <button 
                onClick={onRegenerate}
                className="px-3 py-1 bg-zinc-800 border border-zinc-700 rounded-sm text-[10px] text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
            >
                RETRY_PACKET
            </button>
        </div>
      ) : panel.imageUrl ? (
        <img 
            src={panel.imageUrl} 
            alt={panel.visualDetails} 
            className="w-full h-full object-cover" 
            loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          {panel.status === 'generating' ? (
            <div className="animate-pulse space-y-3">
               <div className="w-8 h-8 rounded-full border-2 border-zinc-800 border-t-cyan-500 animate-spin mx-auto"/>
               <p className="text-xs font-mono text-cyan-500">RENDERING_PANEL_{panel.panelNumber}...</p>
            </div>
          ) : (
             <p className="text-xs text-zinc-700 font-mono">WAITING_FOR_QUEUE...</p>
          )}
        </div>
      )}

      {/* Overlays (Dialogue/Narration) */}
      {showOverlay && panel.imageUrl && (
        <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
           {/* Narration (Top) */}
           {panel.narration && (
             <div className="bg-black/80 backdrop-blur-sm border-l-2 border-cyan-500 p-3 text-[10px] md:text-xs font-serif text-zinc-200 self-start max-w-[85%] mb-4 shadow-lg">
               {panel.narration}
             </div>
           )}
           
           {/* Dialogue (Bottom/Mid) */}
           <div className="space-y-2 self-end w-full flex flex-col items-end">
             {panel.dialogue.map((d, i) => (
               <div key={i} className={`bg-zinc-900/95 rounded-lg rounded-tr-none shadow-xl border border-zinc-800 px-3 py-2 max-w-[85%] ${d.speaker === 'Unknown' ? 'italic text-zinc-500' : ''}`}>
                 <span className="block text-[8px] font-bold text-cyan-600 uppercase mb-0.5 tracking-wider">{d.speaker}</span>
                 <p className="text-[10px] md:text-xs font-medium text-zinc-100 leading-tight">{d.text}</p>
               </div>
             ))}
           </div>
        </div>
      )}

      {/* Hover Controls (Regen) - Only show if completed */}
      {panel.status === 'completed' && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
            onClick={onRegenerate}
            className="bg-black/50 backdrop-blur hover:bg-black/80 p-1.5 rounded-full shadow border border-zinc-700 text-zinc-400 hover:text-white"
            title="Regenerate this panel"
            >
            <RefreshCw size={14} />
            </button>
        </div>
      )}
      
      {/* Panel Number Badge */}
      <div className="absolute top-2 left-2 w-5 h-5 bg-cyan-600/90 backdrop-blur text-white text-[9px] flex items-center justify-center font-bold font-mono shadow-lg shadow-cyan-500/20">
        {panel.panelNumber}
      </div>
    </div>
  );
};