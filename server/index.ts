import dotenv from 'dotenv';
import { createAgentService } from './agentService.ts';
import { createApp } from './app.ts';

dotenv.config({ path: new URL('.env', import.meta.url).pathname });

const { GEMINI_API_KEY, GEMINI_MODEL = 'gemini-2.5-flash', PORT = '3000' } = process.env;

if (!GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY is missing. Copy server/.env.example to server/.env and add it.');
  process.exit(1);
}

createApp(createAgentService(GEMINI_API_KEY, GEMINI_MODEL)).listen(Number(PORT), () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
