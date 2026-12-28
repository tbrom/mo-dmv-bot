import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Message } from '../chat/chatReducer';

const MS_PER_CHARACTER = 10;

export default function MessageBubble({ message }: { message: Message }) {
  const paced = message.sender === 'bot' && message.id !== 'welcome';
  const visible = useTypewriter(message.text, paced);

  if (message.sender === 'user') {
    return <div className="message-user">{message.text}</div>;
  }

  return (
    <div className="message-bot">
      {/* Screen readers get the whole answer once, not one character at a time. */}
      {visible !== message.text && <span className="visually-hidden">{message.text}</span>}
      <div className="markdown-content" aria-hidden={visible !== message.text}>
        <ReactMarkdown>{visible}</ReactMarkdown>
      </div>
    </div>
  );
}

function useTypewriter(text: string, enabled: boolean): string {
  const [animate] = useState(
    () => enabled && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [length, setLength] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const started = performance.now();
    const timer = setInterval(() => {
      const next = Math.floor((performance.now() - started) / MS_PER_CHARACTER);
      setLength(next);
      if (next >= text.length) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [animate, text]);

  return animate ? text.slice(0, length) : text;
}
