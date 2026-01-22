import React from 'react';
import { Episode } from '../types';
import { Trash2, ArrowRight } from 'lucide-react';
import { StorageService } from '../services/storage';

interface Props {
  onLoad: (ep: Episode) => void;
  onBack: () => void;
}

export const MemoriesView: React.FC<Props> = ({ onLoad, onBack }) => {
  const [memories, setMemories] = React.useState<Episode[]>([]);

  React.useEffect(() => {
    setMemories(StorageService.getMemories());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(confirm("Purge this archive entry?")) {
        StorageService.deleteMemory(id);
        setMemories(prev => prev.filter(m => m.id !== id));
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display font-bold text-2xl text-white">Archives</h1>
        <button onClick={onBack} className="text-sm font-mono underline text-zinc-500 hover:text-white transition-colors">
            Return to Studio
        </button>
      </div>

      {memories.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900 rounded-xl border border-zinc-800 border-dashed">
            <p className="text-zinc-500 font-mono">No sequences recorded.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map(mem => (
                <div 
                    key={mem.id} 
                    onClick={() => onLoad(mem)}
                    className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 shadow-lg hover:shadow-cyan-900/20 hover:border-zinc-600 transition-all cursor-pointer group"
                >
                    <div className="aspect-video bg-zinc-950 relative overflow-hidden">
                        {mem.panels[0]?.imageUrl ? (
                            <img src={mem.panels[0].imageUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-700 font-mono text-xs">NO_DATA</div>
                        )}
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    </div>
                    <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-display font-semibold text-zinc-200 line-clamp-1 group-hover:text-white transition-colors">{mem.title}</h3>
                            <span className="text-[10px] px-2 py-0.5 bg-zinc-950 rounded border border-zinc-800 text-zinc-500 uppercase tracking-wide">{mem.style}</span>
                        </div>
                        <p className="text-xs text-zinc-500 line-clamp-2 mb-4 font-sans">{mem.storyPrompt}</p>
                        <div className="flex justify-between items-center pt-2 border-t border-zinc-800">
                            <span className="text-[10px] text-zinc-600 font-mono">{new Date(mem.timestamp).toLocaleDateString()}</span>
                            <button onClick={(e) => handleDelete(e, mem.id)} className="text-zinc-600 hover:text-red-500 transition-colors">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};