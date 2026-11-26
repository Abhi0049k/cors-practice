# CORS Practice Frontend

React + Vite + TypeScript interactive lab for demonstrating CORS during live sessions.

## Local Setup

```bash
yarn install
cp .env.example .env
yarn dev
```

Runs on `http://localhost:5173` and defaults to calling `VITE_API_URL` (`http://localhost:4000`).

## Testing Different Origins Live

- **Same-machine different port**: Run `yarn dev --port 5174` so the browser origin becomes `http://localhost:5174` (which is NOT in `ALLOWED_ORIGINS=http://localhost:5173`) to trigger a live CORS block immediately!
- **Pointing at Render**: Paste your deployed Render URL (e.g. `https://your-app.onrender.com`) directly into the **Target Backend URL** box in the UI — no rebuild needed.
