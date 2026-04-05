import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createAgentService } from './agentService.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

vi.mock('@google/generative-ai', () => {
  const mockSendMessage = vi.fn().mockResolvedValue({
    response: {
      text: () => "Mocked bot response",
      candidates: [{ groundingMetadata: true }]
    }
  });

  const mockStartChat = vi.fn().mockReturnValue({
    sendMessage: mockSendMessage
  });

  const mockGetGenerativeModel = vi.fn().mockReturnValue({
    startChat: mockStartChat
  });

  class GoogleGenerativeAI {
    constructor() {}
    getGenerativeModel = mockGetGenerativeModel;
  }

  return { GoogleGenerativeAI };
});

describe('Agent Service Factory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes the generative model and returns frozen object purely', () => {
    const service = createAgentService('fake_api_key');
    expect(service).toHaveProperty('handleChat');
    expect(Object.isFrozen(service)).toBe(true);
  });

  it('handles chat messages via internally scoped Map state purely', async () => {
    const service = createAgentService('fake_api_key');
    const response = await service.handleChat('Hello!', 'test_session');
    
    expect(response).toBe('Mocked bot response');
  });
});
