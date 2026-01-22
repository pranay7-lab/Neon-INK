const SERVER_URL = 'http://localhost:3001/api';

export const checkServerHealth = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${SERVER_URL}/health`);
    return res.ok;
  } catch (e) {
    return false;
  }
};

export const generateScriptProxy = async (prompt: string, apiKey?: string) => {
  if (apiKey) {
    throw new Error("Client mode not supported for this proxy call without direct integration");
  }
  const res = await fetch(`${SERVER_URL}/script`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  });
  if (!res.ok) throw new Error("Server script generation failed");
  return await res.json();
};

export const generateImageProxy = async (prompt: string, referenceImage?: string, apiKey?: string) => {
  const res = await fetch(`${SERVER_URL}/panel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, referenceImage })
  });
  if (!res.ok) throw new Error("Server image generation failed");
  const data = await res.json();
  return data.image; // Base64
};