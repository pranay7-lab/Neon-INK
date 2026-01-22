import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateScript, generatePanel } from './gemini_server';

dotenv.config();

const app = express();
app.use(cors());
// Fix: Explicitly cast middleware to RequestHandler to resolve TypeScript overload mismatch
app.use(express.json({ limit: '50mb' }) as express.RequestHandler); // High limit for images

const PORT = 3001;

// Health check for frontend to detect server mode
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', mode: 'secure' });
});

app.post('/api/script', async (req, res) => {
    try {
        const { prompt } = req.body;
        // API Key is handled in generateScript function via process.env
        
        const script = await generateScript(prompt);
        res.json(script);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: (e as Error).message });
    }
});

app.post('/api/panel', async (req, res) => {
    try {
        const { prompt, referenceImage } = req.body;
        // API Key is handled in generatePanel function via process.env

        const image = await generatePanel(prompt, referenceImage);
        res.json({ image });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: (e as Error).message });
    }
});

app.listen(PORT, () => {
    console.log(`RE:LIVE Secure Server running on port ${PORT}`);
});