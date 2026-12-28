# Show-Me Assistant

An unofficial Missouri DMV assistant. It checks [dor.mo.gov](https://dor.mo.gov) through Google Search grounding before it answers, so rules and county exceptions don't go stale.

React 19 · TypeScript · Express 5 · Gemini · Vitest

## How it works

- **The conversation is a small state machine.** [`chatReducer.ts`](src/chat/chatReducer.ts) allows exactly one state at a time: idle, waiting or failed. A second question can't start while one is in flight, and a late answer can't land in the wrong state.
- **A failure keeps the question.** The network dropping, a timeout, a server error and an unreadable answer each show a plain message and a "Try again" button. Retrying doesn't repeat the question in the conversation.
- **The browser never sees internal errors.** [`app.ts`](server/app.ts) validates input, logs the cause on the server and returns a generic message.
- **It works without a mouse or a screen.** Controls have labels, the conversation is a live region, and answers are read once instead of character by character. Motion is off when the system asks for that.

## Run it

You need Node 22 or later and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm install
cp server/.env.example server/.env   # then add your key

npm run server   # API on http://localhost:3000
npm run dev      # app on http://localhost:5173, in a second terminal
```

## Check it

```bash
npm run lint
npm run typecheck
npm test         # no API key or network needed
npm run build
```

CI runs all four on every pull request.

## Limits

- Conversations are kept in server memory, so a restart clears them.
- There is no rate limiting. Add it before putting this on a public URL.
- Answers come from a language model. Confirm anything important with the Department of Revenue.
