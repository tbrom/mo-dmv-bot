import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

export default function MessageBubble({ message, onOptionSelect }) {
  const isBot = message.sender === 'bot';
  const [displayedText, setDisplayedText] = useState('');
  
  // Only apply typewriter pacing if it's a new bot response and not loading
  const shouldType = isBot && !message.isLoading && !message.options?.length;

  useEffect(() => {
    if (!shouldType) {
      if (message.text) setDisplayedText(message.text);
      return;
    }
    
    let i = 0;
    const speed = 10; // Paced typing speed in milliseconds
    const interval = setInterval(() => {
      setDisplayedText(message.text.substring(0, i));
      i++;
      if (i > message.text.length) {
        clearInterval(interval);
      }
    }, speed);
    
    return () => clearInterval(interval);
  }, [message.text, shouldType]);

  if (message.isLoading) {
    return (
      <div className="message-bubble message-bot">
        <div className="typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    );
  }

  return (
    <div className={`message-bubble ${isBot ? 'message-bot' : 'message-user'}`}>
      <div className={isBot ? 'markdown-content' : ''}>
        <ReactMarkdown>{displayedText}</ReactMarkdown>
      </div>
      {message.options && message.options.length > 0 && (
        <div className="options-container">
          {message.options.map((option, idx) => (
            <button 
              key={idx} 
              className="option-btn"
              onClick={() => onOptionSelect(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
