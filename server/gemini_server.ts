import { GoogleGenAI, Type, Schema } from "@google/genai";

// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateScript = async (prompt: string) => {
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

    const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: schema
        }
    });

    return res.text ? JSON.parse(res.text) : null;
};

export const generatePanel = async (prompt: string, refImage?: string) => {
    const contents: any = { parts: [{ text: prompt }] };
    
    if (refImage) {
        contents.parts.unshift({
            inlineData: {
                mimeType: 'image/jpeg', // Assuming jpeg for simplicity
                data: refImage.split(',')[1] // Strip header if present
            }
        });
    }

    const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: contents
    });

    const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    return part?.inlineData?.data;
};