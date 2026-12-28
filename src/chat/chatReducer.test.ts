import { describe, expect, it } from 'vitest';
import { chatReducer, initialChatState, type ChatState } from './chatReducer';

const waiting = chatReducer(initialChatState, { type: 'asked', id: 'q1', question: 'Real ID?' });
const failed = chatReducer(waiting, { type: 'failed', reason: 'Offline.' });

describe('chatReducer', () => {
  it('ignores a second question while one is in flight', () => {
    expect(chatReducer(waiting, { type: 'asked', id: 'q2', question: 'Again?' })).toBe(waiting);
  });

  it('keeps the question when a request fails', () => {
    expect(failed.status).toEqual({ kind: 'failed', question: 'Real ID?', reason: 'Offline.' });
    expect(failed.messages).toBe(waiting.messages);
  });

  it('retries without adding the question to the conversation twice', () => {
    const retried = chatReducer(failed, { type: 'retried' });
    expect(retried.status).toEqual({ kind: 'waiting', question: 'Real ID?' });
    expect(retried.messages).toHaveLength(2);
  });

  it.each<[string, ChatState]>([['idle', initialChatState], ['failed', failed]])(
    'drops a late answer when %s',
    (_, state) => {
      expect(chatReducer(state, { type: 'answered', id: 'a1', text: 'Late' })).toBe(state);
    },
  );
});
