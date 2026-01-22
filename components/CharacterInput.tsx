import React from 'react';
import { Plus, X, Upload } from 'lucide-react';
import { Character } from '../types';

interface Props {
  characters: Character[];
  onChange: (chars: Character[]) => void;
}

export const CharacterInput: React.FC<Props> = ({ characters, onChange }) => {
  const addCharacter = () => {
    if (characters.length >= 3) return;
    onChange([...characters, {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      image: null
    }]);
  };

  const updateChar = (id: string, field: keyof Character, value: any) => {
    onChange(characters.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const removeChar = (id: string) => {
    onChange(characters.filter(c => c.id !== id));
  };

  const handleImageUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => updateChar(id, 'image', reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">Cast ({characters.length}/3)</label>
        {characters.length < 3 && (
          <button onClick={addCharacter} className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline flex items-center gap-1 font-mono">
            <Plus size={12} /> ADD_ENTITY
          </button>
        )}
      </div>

      <div className="grid gap-4">
        {characters.map((char, index) => (
          <div key={char.id} className="flex gap-4 p-3 border border-zinc-800 rounded-lg bg-zinc-900 relative group">
            <button 
                onClick={() => removeChar(char.id)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-zinc-800 hover:bg-red-900/50 text-zinc-400 hover:text-red-500 rounded-full flex items-center justify-center border border-zinc-700 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <X size={12} />
            </button>
            
            <div className="shrink-0">
               <label className="w-16 h-16 rounded-md bg-zinc-950 border border-zinc-800 border-dashed flex items-center justify-center cursor-pointer overflow-hidden hover:border-zinc-600 transition-colors">
                  {char.image ? (
                    <img src={char.image} alt="char" className="w-full h-full object-cover" />
                  ) : (
                    <Upload size={16} className="text-zinc-600" />
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(char.id, e)} />
               </label>
            </div>
            
            <div className="flex-1 space-y-2">
                <input 
                    type="text" 
                    placeholder="Entity Name"
                    value={char.name}
                    onChange={(e) => updateChar(char.id, 'name', e.target.value)}
                    className="w-full text-sm font-sans font-semibold bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none"
                />
                <textarea 
                    placeholder="Visual traits..."
                    value={char.description}
                    onChange={(e) => updateChar(char.id, 'description', e.target.value)}
                    className="w-full text-xs text-zinc-400 bg-transparent resize-none focus:outline-none placeholder-zinc-700 h-10"
                />
            </div>
          </div>
        ))}
        {characters.length === 0 && (
            <div className="text-center p-4 border border-dashed border-zinc-800 rounded-lg text-xs text-zinc-600 font-mono">
                No characters defined. Standard archetypes will be used.
            </div>
        )}
      </div>
    </div>
  );
};