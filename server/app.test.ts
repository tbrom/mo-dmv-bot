// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.ts';

const handleChat = vi.fn();
const app = createApp({ handleChat });

beforeEach(() => {
  handleChat.mockReset();
});

describe('POST /api/chat', () => {
  it('returns the agent answer', async () => {
    handleChat.mockResolvedValue('Hello');
    const res = await request(app).post('/api/chat').send({ message: 'Hi', sessionId: 's1' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ text: 'Hello' });
    expect(handleChat).toHaveBeenCalledWith('Hi', 's1');
  });

  it.each([
    ['no message', { sessionId: 's1' }],
    ['a blank message', { message: '  ', sessionId: 's1' }],
    ['a message that is too long', { message: 'a'.repeat(2_001), sessionId: 's1' }],
    ['a message that is not text', { message: { a: 1 }, sessionId: 's1' }],
    ['no session', { message: 'Hi' }],
  ])('rejects %s', async (_, body) => {
    const res = await request(app).post('/api/chat').send(body);
    expect(res.status).toBe(400);
    expect(handleChat).not.toHaveBeenCalled();
  });

  it('hides internal errors from the browser', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    handleChat.mockRejectedValue(new Error('quota exceeded for key abc'));
    const res = await request(app).post('/api/chat').send({ message: 'Hi', sessionId: 's1' });
    expect(res.status).toBe(502);
    expect(JSON.stringify(res.body)).not.toContain('abc');
  });
});
