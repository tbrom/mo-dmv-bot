import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot } from 'lucide-react';
import MessageBubble from './MessageBubble';
import { generateResponse, getInitialMessage } from '../services/chatLogic';

export default function Chatbot() {
  const [messages, setMessages] = useState(() => [getInitialMessage()]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const sessionIdRef = useRef(`sess_${Math.random().toString(36).substring(2, 15)}`);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (text) => {
    if (!text.trim()) return;

    const userMessage = { id: Date.now(), text, sender: 'user' };
    
    setMessages((prev) => {
      // Clear options from the previous bot message
      const newMessages = prev.map(msg => ({ ...msg, options: [] }));
      return [...newMessages, userMessage];
    });
    setInputValue('');

    // Add loading indicator
    setMessages((prev) => [...prev, { id: 'loading', isLoading: true, sender: 'bot' }]);

    // Fetch from LLM backend
    generateResponse(text, sessionIdRef.current).then((botResponse) => {
      setMessages((prev) => prev.filter(m => m.id !== 'loading').concat(botResponse));
    });
  };

  const handleOptionSelect = (option) => {
    handleSend(option.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend(inputValue);
    }
  };

  return (
    <div className="glass-panel chatbot-container">
      <div className="chat-header">
         <div className="chat-header-icon">
           <Bot size={24} />
         </div>
         <div className="chat-header-info">
           <h2>Show-Me Assistant</h2>
           <p>● Online</p>
         </div>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg) => (
          <MessageBubble 
            key={msg.id} 
            message={msg} 
            onOptionSelect={handleOptionSelect}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input 
          type="text" 
          className="chat-input" 
          placeholder="Ask about Real IDs, registration, etc..." 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          className="send-btn" 
          onClick={() => handleSend(inputValue)}
          disabled={!inputValue.trim()}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
