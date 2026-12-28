import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const fetchMock = vi.fn<typeof fetch>();
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

async function ask(question: string) {
  await userEvent.type(screen.getByLabelText('Your question'), `${question}{Enter}`);
}

describe('App', () => {
  it('sends a question and shows the answer', async () => {
    fetchMock.mockResolvedValue(answer({ text: 'Bring proof of identity.' }));
    render(<App />);
    await ask('  Real ID?  ');

    expect(await screen.findByText('Bring proof of identity.')).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string)).toMatchObject({
      message: 'Real ID?',
      sessionId: expect.any(String),
    });
  });

  it('blocks a second question while the first is in flight', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    render(<App />);
    await ask('First');
    await ask('Second');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByLabelText('Your question')).toHaveValue('Second');
  });

  it.each([
    ['the network fails', () => Promise.reject(new TypeError('Failed to fetch')), /couldn't reach/],
    ['the API errors', () => Promise.resolve(answer({}, 502)), /unavailable/],
    ['the answer is malformed', () => Promise.resolve(answer({ nope: 1 })), /could not read/],
  ])('offers a retry when %s', async (_, response, message) => {
    fetchMock.mockImplementationOnce(response).mockResolvedValueOnce(answer({ text: 'Second time lucky.' }));
    render(<App />);
    await ask('Real ID?');

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Second time lucky.')).toBeInTheDocument();
    expect(screen.getAllByText('Real ID?')).toHaveLength(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('asks a suggested question from the sidebar', async () => {
    fetchMock.mockResolvedValue(answer({ text: 'Start with the title.' }));
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Register a vehicle' }));

    expect(await screen.findByText('Start with the title.')).toBeInTheDocument();
    expect(screen.getByText('How do I register a vehicle?')).toBeInTheDocument();
  });
});
