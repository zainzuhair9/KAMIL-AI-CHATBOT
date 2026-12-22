# Kamil AI Chatbot

Philosophical AI chatbot by Zain — Stoic, Islamic, Existential and Debate and Poetry modes, real-time chat with Socket.IO, conversation memory (last 8 messages), typing indicator, and an multi-AI fallback chain (OpenAI-compatible, Groq, Gemini, OpenRouter — tried in order; set AI_ENSEMBLE=1 to query all configured AIs in parallel and synthesise the best answer; offline reflection if none configured). Without an API key it runs in offline reflection mode, so it works out of the box.

## Run it
```bash
# terminal 1
cd server && npm install && npm run dev   # http://localhost:5000
# terminal 2
cd client && npm install && npm run dev   # http://localhost:5173
```
## Full AI replies (optional)
Copy `server/.env.example` to `server/.env` and set `AI_API_KEY` (any OpenAI-compatible provider; set `AI_BASE_URL` / `AI_MODEL` as needed). Never commit `.env`.

## API
- `GET /health` — status + whether AI is configured
- `POST /api/chat` `{ "text": "...", "mode": "stoic", "history": [] }`
- Socket.IO: emit `sendMessage`, listen for `receiveMessage` / `typing`

## Test
```bash
cd server && npm test
cd client && npm run build
```
CI runs both on every push.

## Self-improvement (human-approved)
`POST /api/self-improve/propose` with `{ "feedback": ["too long", "more poetry"] }` returns proposed prompt/code changes. Kamil never applies or deploys changes itself — Zain reviews and merges.
