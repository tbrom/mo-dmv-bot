import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createAgentService } from './agentService.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

// Pure architecture: Instantiate service once globally, passing config from the root execution level.
const agentService = createAgentService(process.env.GEMINI_API_KEY);

app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    const responseText = await agentService.handleChat(message, sessionId);
    
    res.json({ text: responseText, sender: 'bot' });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: 'Failed to process chat message.' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
