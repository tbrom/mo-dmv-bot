import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createAgentService } from './agentService.js';

// Setup Mock Factory simulating the new Dependency Injection pipeline
vi.mock('./agentService.js', () => ({
  createAgentService: vi.fn().mockReturnValue({
    handleChat: vi.fn().mockResolvedValue('Hello from the injected mock!')
  })
}));

const setupApp = () => {
  const app = express();
  app.use(express.json());
  
  // Inject mock service
  const agentService = createAgentService('dummy');
  
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, sessionId } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }
      const responseText = await agentService.handleChat(message, sessionId);
      res.json({ text: responseText, sender: 'bot' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to process chat message.' });
    }
  });
  
  return app;
};

describe('Express API /api/chat Integration', () => {
  it('returns 400 bad request if attempting to chat without a message', async () => {
    const app = setupApp();
    const res = await request(app).post('/api/chat').send({ sessionId: 'sess_123' });
    
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Message is required');
  });

  it('returns 200 and routes valid queries into the injected handleChat service factory instance', async () => {
    const app = setupApp();
    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello?', sessionId: 'sess_123' });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.text).toBe('Hello from the injected mock!');
  });
});
