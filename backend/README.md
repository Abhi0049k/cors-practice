# CORS Practice Backend

Express + TypeScript API server demonstrating environment-driven CORS allowlisting.

## Local Setup

```bash
yarn install
cp .env.example .env
yarn dev
```

The server starts on `http://localhost:4000` by default and allows `http://localhost:5173`.

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `4000` | Port to listen on (Render injects this automatically) |
| `ALLOWED_ORIGINS` | No | `http://localhost:5173` | Comma-separated list of allowed frontend origins (no trailing slashes) |

## Deploying to Render

1. Create a new **Web Service** pointing to the `backend` root directory.
2. **Build Command**: `yarn install && yarn build`
3. **Start Command**: `yarn start`
4. **Demo Step 1 (Show CORS failure)**: Leave `ALLOWED_ORIGINS` unset (or set to `http://localhost:5173`). Requests from a deployed frontend or another port will be blocked by the browser.
5. **Demo Step 2 (Fix with Best Practices)**: Set `ALLOWED_ORIGINS` in Render's Environment tab to:
   ```text
   http://localhost:5173,https://your-deployed-frontend.com
   ```
   Render automatically redeploys and CORS immediately works.

## Endpoints

- `GET /api/v1/health` — Health check
- `GET /api/v1/message` — Simple GET request (no preflight)
- `GET /api/v1/notes` — List notes
- `POST /api/v1/notes` — Preflighted POST (`application/json` + `X-Demo-Client` header)
- `GET /api/v1/secret` — Credentialed GET (`credentials: 'include'`)
- `GET /api/v1/cors-info` — Inspect origin header & env configuration status
