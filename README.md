# Fazil AI — Personal Portfolio Assistant

Fazil AI is a web-based assistant that answers questions about Mohamed Fazil's education, skills, projects and development journey.

## Requirements
- Node.js 20 or newer
- A Gemini API key

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`.
3. Add your Gemini API key to `.env`.
4. Start the app: `npm start`
5. Open `http://localhost:3000`.

## API
- `GET /api/health` — server health check.
- `POST /api/chat` — accepts `{ "message": "..." }` and returns `{ "success": true, "reply": "..." }`.

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. Import that repository into Vercel.
3. Add `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables (Production, Preview and Development as needed).
4. Optionally add `GEMINI_MODEL` (defaults to `gemini-3.8-flash`).
5. Deploy. Do not upload `.env` or `node_modules`.

The Gemini key is only read by the server and is never sent to the browser.
