import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { askAssistant, ChatError } from './chatApi';
import { chatReducer, initialChatState } from './chatReducer';

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const [sessionId] = useState(() => crypto.randomUUID());
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const send = useCallback(
    async (question: string) => {
      const controller = new AbortController();
      request.current = controller;
      try {
        const text = await askAssistant(question, sessionId, controller.signal);
        dispatch({ type: 'answered', id: crypto.randomUUID(), text });
      } catch (error) {
        if (controller.signal.aborted) return;
        const reason = error instanceof ChatError ? error.message : 'Something went wrong.';
        dispatch({ type: 'failed', reason });
      }
    },
    [sessionId],
  );

  const { status } = state;

  const ask = useCallback(
    (input: string) => {
      const question = input.trim();
      if (!question || status.kind === 'waiting') return;
      dispatch({ type: 'asked', id: crypto.randomUUID(), question });
      void send(question);
    },
    [send, status.kind],
  );

  const retry = useCallback(() => {
    if (status.kind !== 'failed') return;
    dispatch({ type: 'retried' });
    void send(status.question);
  }, [send, status]);

  return { ...state, ask, retry };
}
