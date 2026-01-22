import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AppSettings, Character, PanelConfig, ScriptResponse } from "../types";
import { generateCacheKey } from "./hash";
import { CacheService } from "./cache";
import { generateScriptProxy, generateImageProxy } from "./api";
import { requestQueue } from "./throttle";

const DEBUG = true;

// --- Prompts ---

const SCRIPT_SYSTEM_PROMPT = `You are an expert webtoon director. 
Create a sequential visual script.
Focus on emotional beats, "showing not telling", and clear panel composition.
Strictly follow the JSON schema.`;

const constructImagePrompt = (
  panel: PanelConfig,
  style: string,
  chars: Character[],
  settings: AppSettings
) => {
  const charDescriptions = chars.map(c => 
    `${c.name}: ${c.description || "Distinctive appearance"}`
  ).join('\n');

  const lighting = settings.cinematicLighting ? "Cinematic, dramatic lighting, volumetric fog, rim light" : "Flat, clean webtoon lighting";
  const strictFace = settings.strictFace ? "Maintain consistent facial features strictly." : "";
  const mood = "Atmospheric, detailed background.";

  return `
    Art Style: ${style}. ${lighting}.
    ${mood}
    
    Panel Visual: ${panel.visualDetails}
    
    CHARACTERS:
    ${charDescriptions}
    
    INSTRUCTIONS:
    - ${strictFace}
    - Composition: Webtoon standard.
    - NO TEXT BUBBLES inside the image.
    - High fidelity, 2:3 vertical aspect ratio.
  `.trim();
};

// --- Helper ---

const cleanJson = (text: string): string => {
  if (!text) return "";
  let cleaned = text.trim();
  // Remove markdown code blocks ```json ... ```
  cleaned = cleaned.replace(/^```json/i, '').replace(/^```/i, '');
  cleaned = cleaned.replace(/```$/i, '');
  return cleaned.trim();
};

const safeParseJson = <T>(text: string): T => {
    try {
        const cleaned = cleanJson(text);
        return JSON.parse(cleaned);
    } catch (e) {
        if (DEBUG) console.error("JSON Parse Failed. Raw:", text.substring(0, 500));
        throw new Error("Failed to parse AI response. The model returned malformed data.");
    }
};

// --- Service ---

export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private settings: AppSettings;

  constructor(settings: AppSettings) {
    this.settings = settings;
    if (!settings.useServer) {
      // Compliance fix: Use process.env.API_KEY directly as required by guidelines.
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    requestQueue.setConcurrency(settings.concurrency);
  }

  async generateScript(
    storyPrompt: string,
    characters: Character[]
  ): Promise<ScriptResponse> {
    if (DEBUG) console.log("Generating Script for:", storyPrompt);
    const charNames = characters.map(c => c.name).join(", ");
    const prompt = `
      Story Concept: ${storyPrompt}
      Characters available: ${charNames}
      
      Generate a ${this.settings.panelCount}-panel webtoon script.
      The story must be complete within these panels.
    `;

    // MODE: Server
    if (this.settings.useServer) {
      return await generateScriptProxy(prompt);
    }

    // MODE: Client
    if (!this.ai) throw new Error("Missing API Key.");

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        panels: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              panelNumber: { type: Type.INTEGER },
              description: { type: Type.STRING },
              visualDetails: { type: Type.STRING },
              charactersPresent: { type: Type.ARRAY, items: { type: Type.STRING } },
              dialogue: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    text: { type: Type.STRING },
                  }
                }
              },
              narration: { type: Type.STRING },
            },
            required: ["panelNumber", "visualDetails", "dialogue"]
          }
        }
      },
      required: ["title", "panels"]
    };

    const res = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SCRIPT_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: schema
      }
    });

    if (!res.text) throw new Error("No script generated");
    
    const data = safeParseJson<ScriptResponse>(res.text);
    if (DEBUG) console.log("Script Generated:", data.title);
    return data;
  }

  async generatePanelImage(
    panel: PanelConfig,
    style: string,
    characters: Character[],
    seedBase: number
  ): Promise<string> {
    if (DEBUG) console.log(`Starting Panel ${panel.panelNumber}`);
    const prompt = constructImagePrompt(panel, style, characters, this.settings);
    
    // Check Cache
    const cacheKey = generateCacheKey(style, panel.visualDetails, characters.length.toString(), seedBase);
    const cached = await CacheService.get(cacheKey);
    if (cached) {
      if (DEBUG) console.log("Cache Hit:", panel.panelNumber);
      return cached;
    }

    // Queue Request
    return requestQueue.add(async () => {
      let base64Image = "";

      if (this.settings.useServer) {
        const refChar = characters.find(c => panel.charactersPresent.includes(c.name) && c.image);
        base64Image = await generateImageProxy(prompt, refChar?.image || undefined);
        if (base64Image && !base64Image.startsWith('data:')) {
            base64Image = `data:image/jpeg;base64,${base64Image}`;
        }
      } else {
        if (!this.ai) throw new Error("No API Key");
        
        const contents: any = { parts: [{ text: prompt }] };
        const refChar = characters.find(c => panel.charactersPresent.includes(c.name) && c.image);
        if (refChar && refChar.image) {
           const matches = refChar.image.match(/^data:(.+);base64,(.+)$/);
           if (matches) {
             contents.parts.unshift({
               inlineData: {
                 mimeType: matches[1],
                 data: matches[2]
               }
             });
           }
        }

        const res = await this.ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: contents,
        });

        const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (!part || !part.inlineData?.data) {
             throw new Error("No image data returned from Gemini");
        }
        base64Image = `data:${part.inlineData.mimeType || 'image/jpeg'};base64,${part.inlineData.data}`;
      }

      if (base64Image) {
        await CacheService.set(cacheKey, base64Image);
      }
      
      if (DEBUG) console.log(`Finished Panel ${panel.panelNumber}`);
      return base64Image;
    });
  }
}