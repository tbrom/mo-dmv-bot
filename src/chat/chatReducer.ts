export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

/**
 * The conversation is always in exactly one of these states. `failed` keeps the
 * question, so it can be retried without retyping it or repeating it on screen.
 */
export type ChatStatus =
  | { kind: 'idle' }
  | { kind: 'waiting'; question: string }
  | { kind: 'failed'; question: string; reason: string };

export interface ChatState {
  messages: Message[];
  status: ChatStatus;
}

export type ChatAction =
  | { type: 'asked'; id: string; question: string }
  | { type: 'retried' }
  | { type: 'answered'; id: string; text: string }
  | { type: 'failed'; reason: string };

export const initialChatState: ChatState = {
  messages: [
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hello! I'm a Missouri DMV assistant. I look up answers on dor.mo.gov as you ask. How can I help?",
    },
  ],
  status: { kind: 'idle' },
};

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  const { messages, status } = state;

  switch (action.type) {
    case 'asked':
      if (status.kind === 'waiting') return state;
      return {
        messages: [...messages, { id: action.id, sender: 'user', text: action.question }],
        status: { kind: 'waiting', question: action.question },
      };
    case 'retried':
      if (status.kind !== 'failed') return state;
      return { messages, status: { kind: 'waiting', question: status.question } };
    case 'answered':
      if (status.kind !== 'waiting') return state;
      return {
        messages: [...messages, { id: action.id, sender: 'bot', text: action.text }],
        status: { kind: 'idle' },
      };
    case 'failed':
      if (status.kind !== 'waiting') return state;
      return {
        messages,
        status: { kind: 'failed', question: status.question, reason: action.reason },
      };
  }
}
