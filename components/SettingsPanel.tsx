import React from 'react';
import { Settings, Sliders } from 'lucide-react';
import { AppSettings } from '../types';

interface Props {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
}

export const SettingsPanel: React.FC<Props> = ({ settings, onChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const toggle = (key: keyof AppSettings) => {
    onChange({ ...settings, [key]: !settings[key as any] });
  };

  return (
    <div className="border border-zinc-800 rounded-lg bg-zinc-900 overflow-hidden mb-6">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-zinc-900 hover:bg-zinc-800/50 transition-colors"
      >
        <div className="flex items-center gap-2 text-zinc-400">
          <Settings size={16} />
          <span className="font-mono text-xs">SYS_CONFIG</span>
        </div>
        <Sliders size={14} className={`transform transition-transform text-zinc-500 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200 border-t border-zinc-800">
          {/* Mode */}
          <div className="flex justify-between items-center">
            <span className="text-sm text-zinc-400">Resolution</span>
            <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              {(['draft', 'final'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => onChange({...settings, mode: m})}
                  className={`px-3 py-1 text-xs capitalize rounded-md transition-all font-medium ${
                    settings.mode === m ? 'bg-zinc-800 shadow-sm text-white' : 'text-zinc-600 hover:text-zinc-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Panel Count */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-zinc-500">
              <span>Sequence Length</span>
              <span>{settings.panelCount} panels</span>
            </div>
            <input 
              type="range" min={4} max={12} step={1}
              value={settings.panelCount}
              onChange={(e) => onChange({...settings, panelCount: parseInt(e.target.value)})}
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
             <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer hover:text-zinc-200">
               <input type="checkbox" checked={settings.cinematicLighting} onChange={() => toggle('cinematicLighting')} className="accent-cyan-500 bg-zinc-800 border-zinc-600" />
               Volumetric Light
             </label>
             <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer hover:text-zinc-200">
               <input type="checkbox" checked={settings.strictFace} onChange={() => toggle('strictFace')} className="accent-cyan-500 bg-zinc-800 border-zinc-600" />
               Lock Identity
             </label>
             <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer hover:text-zinc-200">
               <input type="checkbox" checked={settings.consistencyCheck} onChange={() => toggle('consistencyCheck')} className="accent-cyan-500 bg-zinc-800 border-zinc-600" />
               Deep Scan (HQ)
             </label>
          </div>
        </div>
      )}
    </div>
  );
};