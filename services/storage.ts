import { Episode } from "../types";
import { DBService } from "./db";

const MEMORIES_KEY = 'relive_memories';
const DRAFT_ID_KEY = 'relive_current_draft_id';

export const StorageService = {
  // --- Memories (Completed Episodes) ---
  // Stored in LocalStorage (Metadata only + Thumbnail)
  
  saveEpisode: (episode: Episode) => {
    try {
        // Strip full images, keep only first panel as thumbnail
        const summary = {
            ...episode,
            panels: episode.panels.map(p => ({
                ...p,
                imageUrl: p.panelNumber === 1 ? p.imageUrl : undefined 
            }))
        };
        
        const memoriesStr = localStorage.getItem(MEMORIES_KEY);
        const memories: Episode[] = memoriesStr ? JSON.parse(memoriesStr) : [];
        const existingIdx = memories.findIndex(m => m.id === episode.id);
        
        if (existingIdx >= 0) {
            memories[existingIdx] = summary;
        } else {
            memories.unshift(summary);
        }
        
        localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
    } catch (e) {
        console.error("Storage limit reached for memories", e);
        alert("Storage full. Please delete old memories to save new ones.");
    }
  },

  getMemories: (): Episode[] => {
    const s = localStorage.getItem(MEMORIES_KEY);
    return s ? JSON.parse(s) : [];
  },

  deleteMemory: (id: string) => {
    const s = localStorage.getItem(MEMORIES_KEY);
    if (!s) return;
    const memories: Episode[] = JSON.parse(s);
    const filtered = memories.filter(m => m.id !== id);
    localStorage.setItem(MEMORIES_KEY, JSON.stringify(filtered));
  },

  // --- Drafts (Active Generation) ---
  // Stored in IndexedDB (Full Data) with ID pointer in LocalStorage

  saveDraft: async (episode: Episode) => {
    try {
      // 1. Save heavy data to IDB
      await DBService.saveDraft(episode);
      // 2. Save pointer to LS
      localStorage.setItem(DRAFT_ID_KEY, episode.id);
    } catch (e) {
      console.error("Failed to save draft to DB", e);
    }
  },

  getDraft: async (): Promise<Episode | null> => {
    const id = localStorage.getItem(DRAFT_ID_KEY);
    if (!id) return null;
    
    try {
      const draft = await DBService.getDraft(id);
      return draft || null;
    } catch (e) {
      console.error("Failed to load draft from DB", e);
      return null;
    }
  },

  clearDraft: async () => {
    const id = localStorage.getItem(DRAFT_ID_KEY);
    if (id) {
      await DBService.deleteDraft(id);
      localStorage.removeItem(DRAFT_ID_KEY);
    }
  }
};