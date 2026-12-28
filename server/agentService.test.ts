// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAgentService } from './agentService.ts';

const { create, sendMessage } = vi.hoisted(() => ({ create: vi.fn(), sendMessage: vi.fn() }));
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    chats = { create };
  },
}));

beforeEach(() => {
  create.mockReset().mockReturnValue({ sendMessage });
  sendMessage.mockReset().mockResolvedValue({ text: 'Answer' });
});

describe('createAgentService', () => {
  it('grounds answers with search and reuses the chat within a session', async () => {
    const agent = createAgentService('key', 'some-model');
    expect(await agent.handleChat('One', 'a')).toBe('Answer');
    await agent.handleChat('Two', 'a');
    await agent.handleChat('Three', 'b');

    expect(create).toHaveBeenCalledTimes(2);
    expect(create.mock.calls[0]![0]).toMatchObject({
      model: 'some-model',
      config: { tools: [{ googleSearch: {} }] },
    });
  });

  it('treats an empty answer as a failure', async () => {
    sendMessage.mockResolvedValue({ text: undefined });
    await expect(createAgentService('key', 'm').handleChat('Hi', 'a')).rejects.toThrow('no text');
  });
});
