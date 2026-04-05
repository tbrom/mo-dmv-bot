import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import MessageBubble from './MessageBubble';

describe('MessageBubble Component', () => {
  it('renders a plain user message instantly', () => {
    const message = { id: 1, text: 'Hello bot', sender: 'user' };
    render(<MessageBubble message={message} onOptionSelect={vi.fn()} />);
    
    expect(screen.getByText('Hello bot')).toBeInTheDocument();
  });

  it('renders the bouncing typing indicator when loading', () => {
    const message = { id: 2, isLoading: true, sender: 'bot' };
    const { container } = render(<MessageBubble message={message} onOptionSelect={vi.fn()} />);
    
    expect(container.querySelector('.typing-dots')).toBeInTheDocument();
  });

  it('paces bot messages using the typewriter effect', () => {
    vi.useFakeTimers();
    
    const message = { id: 3, text: 'Slow message', sender: 'bot' };
    render(<MessageBubble message={message} onOptionSelect={vi.fn()} />);
    
    // Not typed out yet at 0ms
    expect(screen.queryByText('Slow message')).not.toBeInTheDocument();
    
    // Fast forward the typewriter effect (10ms per char)
    act(() => {
      vi.runAllTimers();
    });
    
    // Complete string should be printed
    expect(screen.getByText('Slow message')).toBeInTheDocument();
    
    vi.useRealTimers();
  });

  it('renders options array as buttons and fires callbacks', () => {
    const handleSelect = vi.fn();
    const message = { 
      id: 4, 
      text: 'Pick one:', 
      sender: 'bot',
      options: [{ label: 'Option A', value: 'A' }, { label: 'Option B', value: 'B' }]
    };
    
    render(<MessageBubble message={message} onOptionSelect={handleSelect} />);
    
    const btnA = screen.getByText('Option A');
    expect(btnA).toBeInTheDocument();
    
    btnA.click();
    expect(handleSelect).toHaveBeenCalledWith({ label: 'Option A', value: 'A' });
  });
});
