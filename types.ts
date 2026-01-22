export type AspectRatio = '2:3' | '1:1' | '16:9';
export type ArtStyle = 'Webtoon' | 'Cinematic' | 'Watercolor' | 'Noir' | 'Anime';

export interface Character {
  id: string;
  name: string;
  description: string;
  image: string | null; // Base64
}

export interface PanelConfig {
  panelNumber: number;
  description: string;
  visualDetails: string;
  charactersPresent: string[]; // Names
  dialogue: Array<{ speaker: string; text: string }>;
  narration: string;
}

export interface GeneratedPanel extends PanelConfig {
  imageUrl?: string; // Base64
  status: 'pending' | 'generating' | 'completed' | 'failed';
  consistencyScore?: number; // 0-100
  consistencyNotes?: string;
}

export interface Episode {
  id: string;
  title: string;
  timestamp: number;
  style: ArtStyle;
  characters: Character[];
  storyPrompt: string;
  panels: GeneratedPanel[];
  status: 'draft' | 'scripting' | 'generating' | 'completed';
}

export interface AppSettings {
  panelCount: number;
  mode: 'draft' | 'final';
  concurrency: number;
  consistencyCheck: boolean;
  strictFace: boolean;
  cinematicLighting: boolean;
  useServer: boolean;
}

export interface ServerConfig {
  endpoint: string;
}

// Gemini Types for interactions
export interface ScriptResponse {
  title: string;
  panels: PanelConfig[];
}