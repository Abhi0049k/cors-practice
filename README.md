# CORS Practice — Live Session Teaching Kit

Two standalone TypeScript projects (`backend/` and `frontend/`) built to demonstrate **Cross-Origin Resource Sharing (CORS)** in a live classroom setting — from local development to deploying on **Render** and fixing CORS with environment variables.

## Project Structure

- `backend/` — Express + TypeScript API server with environment-driven CORS allowlisting (`ALLOWED_ORIGINS`)
- `frontend/` — React + Vite + TypeScript interactive CORS Lab UI

## Quick Start (Local)

### 1. Start the Backend (`http://localhost:4000`)

```bash
cd backend
yarn install
cp .env.example .env
yarn dev
```

### 2. Start the Frontend (`http://localhost:5173`)

```bash
cd frontend
yarn install
cp .env.example .env
yarn dev
```

Open `http://localhost:5173` in your browser.

---

## Live Session Teaching Flow

1. **Explain Same-Origin Policy & Working Local CORS**
   - Frontend runs on `http://localhost:5173`, backend runs on `http://localhost:4000` (different ports = different origins).
   - Because `backend/.env` has `ALLOWED_ORIGINS=http://localhost:5173`, all 3 cards (**Simple GET**, **Preflighted POST**, **Credentialed GET**) succeed.
   - Open **DevTools → Network** and point out `Access-Control-Allow-Origin: http://localhost:5173` and the automatic `OPTIONS` preflight on `POST /api/v1/notes`.
2. **Trigger a Local CORS Failure (Optional quick demo)**
   - Run `yarn dev --port 5174` in `frontend/` and open `http://localhost:5174`.
   - Requests now fail with a CORS error in DevTools Console because `5174` is not in `ALLOWED_ORIGINS`.
   - Show that `curl http://localhost:4000/api/v1/message` still works — proving **CORS is enforced by browsers, not servers**.
3. **Push Backend to Render (Without Updating CORS)**
   - Deploy `backend/` to Render (`Build: yarn install && yarn build`, `Start: yarn start`).
   - Do **not** add your deployed frontend URL (or leave `ALLOWED_ORIGINS` at its default `http://localhost:5173`).
   - Show students: requests from any non-localhost frontend (or another port) are blocked by the browser.
4. **Fix CORS the Best-Practice Way (Environment Variables)**
   - In the Render Dashboard → **Environment**, set:
     ```text
     ALLOWED_ORIGINS=http://localhost:5173,https://your-frontend-site.com
     ```
   - Never hardcode URLs in source code and never use `*` when `credentials: true` is enabled.
   - Wait for Render to redeploy, retry in the React UI, and watch all requests succeed!
