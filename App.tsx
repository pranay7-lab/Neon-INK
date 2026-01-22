import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { GenerationView } from './components/GenerationView';
import { MemoriesView } from './components/MemoriesView';
import { AppSettings, ArtStyle, Character, Episode } from './types';
import { GeminiService } from './services/gemini';
import { StorageService } from './services/storage';
import { checkServerHealth } from './services/api';
import { CacheService } from './services/cache';

const DEFAULT_SETTINGS: AppSettings = {
  panelCount: 6,
  mode: 'draft',
  concurrency: 2,
  consistencyCheck: false,
  strictFace: true,
  cinematicLighting: false,
  useServer: false
};

const App: React.FC = () => {
  // State
  const [view, setView] = useState<'landing' | 'generating' | 'memories'>('landing');
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<ArtStyle>('Webtoon');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  
  // Refs for processing
  const geminiRef = useRef<GeminiService | null>(null);
  const isRunningRef = useRef(false);

  // Init
  useEffect(() => {
    const init = async () => {
        const hasServer = await checkServerHealth();
        setSettings(s => ({ ...s, useServer: hasServer }));

        // Load Draft asynchronously
        const draft = await StorageService.getDraft();
        if (draft && draft.status !== 'completed') {
            const resume = confirm("Found an unfinished episode. Resume?");
            if (resume) {
                setCurrentEpisode(draft);
                setView('generating');
            } else {
                await StorageService.clearDraft();
            }
        }
    };
    init();
  }, []);

  // Auto-save Effect: Whenever currentEpisode changes, persist it to DB.
  useEffect(() => {
    if (currentEpisode && currentEpisode.status !== 'completed') {
        const save = async () => {
            await StorageService.saveDraft(currentEpisode);
        };
        save();
    }
  }, [currentEpisode]);

  // Initialize Service when settings change
  useEffect(() => {
    geminiRef.current = new GeminiService(settings);
  }, [settings]);

  // --- Logic ---

  const startGeneration = async () => {
    if (!prompt) return;
    if (!geminiRef.current) {
        alert("Service not initialized. Please refresh.");
        return;
    }

    const newEpisode: Episode = {
      id: crypto.randomUUID(),
      title: "Untitled Episode",
      timestamp: Date.now(),
      style,
      characters,
      storyPrompt: prompt,
      panels: [],
      status: 'scripting'
    };

    setCurrentEpisode(newEpisode);
    setView('generating');
    isRunningRef.current = true;

    try {
        const script = await geminiRef.current.generateScript(prompt, characters);
        
        const scriptedEpisode: Episode = {
            ...newEpisode,
            title: script.title,
            status: 'generating',
            panels: script.panels.map(p => ({
                ...p,
                status: 'pending'
            }))
        };
        
        setCurrentEpisode(scriptedEpisode);
        // Auto-save effect will handle storage

        // 2. Start Parallel Generation
        await processPanelQueue(scriptedEpisode);

    } catch (e) {
        console.error("Script Generation Error:", e);
        alert("Could not create story script. Please try a different prompt.");
        setView('landing');
    } finally {
        isRunningRef.current = false;
    }
  };

  const processPanelQueue = async (episode: Episode) => {
    const seedBase = Date.now();
    
    // We map over tasks but catch errors internally so one failure doesn't kill Promise.all
    const tasks = episode.panels.map(async (panel, idx) => {
        // Set generating
        setCurrentEpisode(prev => {
            if(!prev) return null;
            const next = { ...prev };
            if(next.panels[idx]) next.panels[idx].status = 'generating';
            return next;
        });

        try {
            if (!geminiRef.current) throw new Error("Service lost");
            
            const base64 = await geminiRef.current.generatePanelImage(
                panel, episode.style, episode.characters, seedBase + idx
            );

            // Set Success
            setCurrentEpisode(prev => {
                if(!prev) return null;
                const next = { ...prev };
                if (next.panels[idx]) {
                    next.panels[idx].imageUrl = base64;
                    next.panels[idx].status = 'completed';
                }
                return next;
            });

        } catch (e) {
            console.error(`Panel ${idx + 1} failed:`, e);
            // Set Failed
            setCurrentEpisode(prev => {
                if(!prev) return null;
                const next = { ...prev };
                if (next.panels[idx]) {
                    next.panels[idx].status = 'failed';
                }
                return next;
            });
        }
    });

    await Promise.all(tasks);
    
    // Finalize
    setCurrentEpisode(prev => {
        if(!prev) return null;
        const next = { ...prev, status: 'completed' as const };
        StorageService.saveEpisode(next); // Save to memories (LS)
        StorageService.clearDraft(); // Clear active draft from DB
        return next;
    });
  };

  const regeneratePanel = async (idx: number) => {
    if (!currentEpisode || !geminiRef.current) return;
    
    // Reset status
    setCurrentEpisode(prev => {
        if(!prev) return null;
        const next = { ...prev };
        next.panels[idx].status = 'generating';
        next.panels[idx].imageUrl = undefined;
        return next;
    });

    try {
        const newSeed = Date.now();
        const base64 = await geminiRef.current.generatePanelImage(
            currentEpisode.panels[idx], 
            currentEpisode.style, 
            currentEpisode.characters, 
            newSeed
        );

        setCurrentEpisode(prev => {
            if(!prev) return null;
            const next = { ...prev };
            next.panels[idx].imageUrl = base64;
            next.panels[idx].status = 'completed';
            return next;
        });
    } catch (e) {
        console.error("Regen failed:", e);
        setCurrentEpisode(prev => {
            if(!prev) return null;
            const next = { ...prev };
            next.panels[idx].status = 'failed';
            return next;
        });
        alert("Regeneration failed. Try again.");
    }
  };

  const handleLoadMemory = (ep: Episode) => {
     // Hydrate logic
     const HydrateAndLoad = async () => {
        const fullPanels = await Promise.all(ep.panels.map(async (p) => {
            if (p.imageUrl) return p; 
            return p;
        }));
        setCurrentEpisode({...ep, panels: fullPanels});
        setView('generating');
     };
     HydrateAndLoad();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-cyan-900 selection:text-white">
      <Header />
      
      <main className="pt-6">
        {view === 'landing' && (
            <LandingView 
                prompt={prompt} setPrompt={setPrompt}
                style={style} setStyle={setStyle}
                characters={characters} setCharacters={setCharacters}
                settings={settings} setSettings={setSettings}
                onGenerate={startGeneration}
                onViewMemories={() => setView('memories')}
                isGenerating={isRunningRef.current}
            />
        )}

        {view === 'generating' && currentEpisode && (
            <GenerationView 
                episode={currentEpisode}
                onRegeneratePanel={regeneratePanel}
                onBack={() => setView('landing')}
                onSave={() => {
                    StorageService.saveEpisode(currentEpisode);
                    alert("Saved to Memories");
                }}
            />
        )}

        {view === 'memories' && (
            <MemoriesView 
                onLoad={handleLoadMemory} 
                onBack={() => setView('landing')}
            />
        )}
      </main>
    </div>
  );
};

export default App;