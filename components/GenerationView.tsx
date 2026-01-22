import React from 'react';
import { Episode } from '../types';
import { ComicPanel } from './ComicPanel';
import { Download, Share2, Save, ArrowLeft } from 'lucide-react';
import html2canvas from 'html2canvas';

interface Props {
  episode: Episode;
  onRegeneratePanel: (idx: number) => void;
  onBack: () => void;
  onSave: () => void;
}

export const GenerationView: React.FC<Props> = ({ episode, onRegeneratePanel, onBack, onSave }) => {
  const [showOverlay, setShowOverlay] = React.useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [saving, setSaving] = React.useState(false);

  const downloadFullStrip = async () => {
    if (!containerRef.current) return;
    setSaving(true);
    try {
        const canvas = await html2canvas(containerRef.current, {
            useCORS: true,
            scale: 2, // Retina quality
            backgroundColor: '#09090b', // zinc-950
            ignoreElements: (element) => {
                return element.classList.contains('no-export');
            }
        });
        const link = document.createElement('a');
        link.download = `${episode.title.replace(/\s+/g, '_')}_NEONINK.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.9);
        link.click();
    } catch (e) {
        console.error("Export failed", e);
        alert("Could not export image. Try simpler export.");
    } finally {
        setSaving(false);
    }
  };

  const progress = Math.round((episode.panels.filter(p => p.status === 'completed').length / episode.panels.length) * 100);
  const panelsToRender = episode.panels; 

  return (
    <div className="max-w-xl mx-auto pb-20">
      {/* Sub-header */}
      <div className="flex items-center justify-between py-4 px-4 sticky top-16 bg-zinc-950/90 z-40 backdrop-blur border-b border-zinc-800">
         <button onClick={onBack} className="text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft size={20} />
         </button>
         <div className="text-center">
             <h2 className="font-display font-bold text-white text-sm truncate max-w-[200px]">{episode.title}</h2>
             <p className="text-[10px] text-zinc-500 font-mono">{progress}% SYNCED</p>
         </div>
         <div className="flex gap-2">
            <button onClick={onSave} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white"><Save size={18}/></button>
            <button onClick={downloadFullStrip} disabled={saving} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
                {saving ? <div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent animate-spin rounded-full"/> : <Download size={18}/>}
            </button>
         </div>
      </div>

      {/* Controls */}
      <div className="px-4 py-4 flex justify-center">
         <div className="flex bg-zinc-900 p-1 rounded-full text-xs font-medium border border-zinc-800">
            <button 
                onClick={() => setShowOverlay(true)}
                className={`px-4 py-1.5 rounded-full transition-all ${showOverlay ? 'bg-zinc-800 shadow text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                Final Render
            </button>
            <button 
                onClick={() => setShowOverlay(false)}
                className={`px-4 py-1.5 rounded-full transition-all ${!showOverlay ? 'bg-zinc-800 shadow text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                Raw Art
            </button>
         </div>
      </div>

      {/* The Strip */}
      <div ref={containerRef} className="bg-zinc-950 px-4 py-8 space-y-4 min-h-screen">
         {panelsToRender.map((panel, idx) => (
             <ComicPanel 
                key={idx} 
                panel={panel} 
                onRegenerate={() => onRegeneratePanel(idx)}
                showOverlay={showOverlay}
             />
         ))}
         
         {/* Footer in export */}
         <div className="text-center pt-8 pb-4">
             <p className="font-display text-zinc-800 text-2xl tracking-widest font-black">NEON:INK</p>
             <p className="text-[10px] text-zinc-700 font-mono mt-2">GENERATED_BY_AI_STUDIO</p>
         </div>
      </div>
    </div>
  );
};