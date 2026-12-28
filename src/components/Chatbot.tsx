import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { Bot, Send } from 'lucide-react';
import type { ChatState } from '../chat/chatReducer';
import MessageBubble from './MessageBubble';

interface Props extends ChatState {
  ask: (question: string) => void;
  retry: () => void;
}

export default function Chatbot({ messages, status, ask, retry }: Props) {
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const waiting = status.kind === 'waiting';

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, status]);

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!draft.trim() || waiting) return;
    ask(draft);
    setDraft('');
  }

  return (
    <main className="glass-panel chatbot-container">
      <div className="chat-header">
        <div className="chat-header-icon">
          <Bot size={24} aria-hidden />
        </div>
        <h2>Show-Me Assistant</h2>
      </div>

      <div className="chat-messages" role="log" aria-label="Conversation" aria-busy={waiting}>
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {waiting && (
          <div className="message-bot">
            <span className="visually-hidden">Looking that up</span>
            <div className="typing-dots" aria-hidden>
              <span /><span /><span />
            </div>
          </div>
        )}

        {status.kind === 'failed' && (
          <div className="chat-error" role="alert">
            <p>{status.reason} Your question is saved.</p>
            <button type="button" className="option-btn" onClick={retry}>
              Try again
            </button>
          </div>
        )}
        <div ref={end} />
      </div>

      <form className="chat-input-area" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="question">
          Your question
        </label>
        <input
          id="question"
          className="chat-input"
          placeholder="Ask about Real IDs, registration and more"
          autoComplete="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="send-btn" aria-label="Send" disabled={waiting || !draft.trim()}>
          <Send size={18} aria-hidden />
        </button>
      </form>
    </main>
  );
}
