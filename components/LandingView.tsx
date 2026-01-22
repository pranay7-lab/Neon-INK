import React from 'react';
import { ArtStyle, Character, AppSettings } from '../types';
import { CharacterInput } from './CharacterInput';
import { SettingsPanel } from './SettingsPanel';
import { Sparkles, History, Zap } from 'lucide-react';

interface Props {
  prompt: string;
  setPrompt: (s: string) => void;
  style: ArtStyle;
  setStyle: (s: ArtStyle) => void;
  characters: Character[];
  setCharacters: (c: Character[]) => void;
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  onGenerate: () => void;
  onViewMemories: () => void;
  isGenerating: boolean;
}

const STYLES: ArtStyle[] = ['Webtoon', 'Cinematic', 'Anime', 'Noir', 'Watercolor'];

export const LandingView: React.FC<Props> = ({
  prompt, setPrompt, style, setStyle, characters, setCharacters, 
  settings, setSettings, onGenerate, onViewMemories, isGenerating
}) => {
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      
      {/* Hero */}
      <div className="text-center space-y-2 py-8">
        <h1 className="font-display font-bold text-4xl text-white tracking-tight">Architect Your Story</h1>
        <p className="font-sans text-zinc-400">Transform ideas into sequential art in seconds.</p>
      </div>

      {/* Main Input */}
      <div className="space-y-6">
        <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 font-mono">Core Concept</label>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A cyberpunk courier discovers a glitch in reality..."
                className="w-full h-32 p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none resize-none shadow-sm transition-all"
            />
        </div>

        <CharacterInput characters={characters} onChange={setCharacters} />

        <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 font-mono">Aesthetics</label>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {STYLES.map(s => (
                    <button
                        key={s}
                        onClick={() => setStyle(s)}
                        className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                            style === s 
                            ? 'bg-cyan-600 text-white border-cyan-500 shadow-[0_0_15px_rgba(8,145,178,0.4)]' 
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-zinc-200'
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>

        <SettingsPanel settings={settings} onChange={setSettings} />
        
        {/* Action Bar */}
        <div className="flex items-center gap-4 pt-4">
            <button 
                onClick={onViewMemories}
                className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
                title="Archives"
            >
                <History size={20} />
            </button>
            <button
                onClick={onGenerate}
                disabled={!prompt.trim() || isGenerating}
                className={`flex-1 py-3.5 rounded-full font-display font-bold text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 ${
                    !prompt.trim() || isGenerating
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-800'
                    : 'bg-white text-black hover:bg-cyan-50 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                }`}
            >
                {isGenerating ? (
                    <>Processing...</>
                ) : (
                    <><Zap size={16} className="fill-current" /> Initialize Gen</>
                )}
            </button>
        </div>
      </div>
    </div>
  );
};