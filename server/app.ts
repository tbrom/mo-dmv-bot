import express, { type Express } from 'express';
import type { AgentService } from './agentService.ts';

const MAX_MESSAGE_LENGTH = 2_000;

export function createApp(agent: AgentService): Express {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/chat', async (req, res) => {
    const { message, sessionId } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof message !== 'string' || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({ error: `Send a message of 1 to ${MAX_MESSAGE_LENGTH} characters.` });
      return;
    }
    if (typeof sessionId !== 'string' || !sessionId) {
      res.status(400).json({ error: 'A sessionId is required.' });
      return;
    }

    try {
      res.json({ text: await agent.handleChat(message, sessionId) });
    } catch (error) {
      console.error('Chat request failed', error);
      res.status(502).json({ error: 'The assistant is unavailable right now.' });
    }
  });

  return app;
}
