import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Chatbot from './Chatbot';
import * as chatLogic from '../services/chatLogic';

// Mock the chatLogic external dependencies
vi.mock('../services/chatLogic', () => ({
  generateResponse: vi.fn(),
  getInitialMessage: vi.fn(() => ({ id: 0, text: 'Initial message', sender: 'bot', options: [{label: 'A'}] }))
}));

describe('Chatbot Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders initial message and input box', () => {
    render(<Chatbot />);
    expect(screen.getByPlaceholderText(/Ask about Real IDs/i)).toBeInTheDocument();
    expect(screen.getByText('Initial message')).toBeInTheDocument();
  });

  it('handles user input and triggers generateResponse', async () => {
    const mockGenerateResponse = vi.spyOn(chatLogic, 'generateResponse').mockResolvedValue({
      id: 'res_1', text: 'Bot response', sender: 'bot'
    });
    
    render(<Chatbot />);
    
    // Type in input
    const input = screen.getByPlaceholderText(/Ask about Real IDs/i);
    const sendButton = screen.getAllByRole('button').find(b => b.classList.contains('send-btn'));
    
    // Using userEvent to simulate real UI interaction
    await userEvent.type(input, 'Test query');
    
    // Fire click wrapped in act since state updates
    await act(async () => {
      sendButton.click();
    });
    
    expect(mockGenerateResponse).toHaveBeenCalledWith('Test query', expect.any(String));
  });
});
