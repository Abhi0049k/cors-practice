import crypto from 'crypto';
import { Request, Response, Router } from 'express';

export interface NoteItem {
  id: string;
  text: string;
  clientHeader: string;
  createdAt: string;
}

const MAX_NOTES = 20;

/**
 * Creates the v1 API router with endpoints tailored to demonstrating CORS concepts.
 *
 * @param allowedOrigins - Active list of allowed origins for diagnostics.
 * @returns Configured Express Router.
 */
export function createDemoRouter(allowedOrigins: string[]): Router {
  const router = Router();
  const notes: NoteItem[] = [
    {
      id: crypto.randomUUID(),
      text: 'Welcome to the CORS Live Demo!',
      clientHeader: 'seed',
      createdAt: new Date().toISOString(),
    },
  ];

  router.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/cors-info', (req: Request, res: Response) => {
    res.status(200).json({
      requestOrigin: req.headers.origin ?? null,
      allowedOriginCount: allowedOrigins.length,
      usesEnvironmentVariable: Boolean(process.env.ALLOWED_ORIGINS),
      tip: 'Update ALLOWED_ORIGINS in your environment to permit additional frontend origins.',
    });
  });

  // Simple GET request: no custom headers, so the browser skips the OPTIONS preflight.
  router.get('/message', (req: Request, res: Response) => {
    res.status(200).json({
      type: 'simple-request',
      message: 'CORS allowed! Your browser received Access-Control-Allow-Origin for this origin.',
      receivedOrigin: req.headers.origin ?? 'none (non-browser client)',
      serverTime: new Date().toISOString(),
    });
  });

  // Returns stored notes.
  router.get('/notes', (_req: Request, res: Response) => {
    res.status(200).json({ notes });
  });

  // Preflighted POST: application/json + X-Demo-Client triggers a browser OPTIONS preflight.
  router.post('/notes', (req: Request, res: Response) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ error: 'Field "text" is required and must be a non-empty string.' });
      return;
    }

    if (rawText.length > 200) {
      res.status(400).json({ error: 'Field "text" must be 200 characters or fewer.' });
      return;
    }

    const clientHeader =
      typeof req.headers['x-demo-client'] === 'string'
        ? req.headers['x-demo-client']
        : 'not-provided';

    const note: NoteItem = {
      id: crypto.randomUUID(),
      text: rawText,
      clientHeader,
      createdAt: new Date().toISOString(),
    };

    notes.unshift(note);
    if (notes.length > MAX_NOTES) {
      notes.pop();
    }

    res.status(201).json({
      type: 'preflighted-request',
      note,
      totalNotes: notes.length,
    });
  });

  // Credentialed GET: requires explicit Access-Control-Allow-Origin (wildcard '*' is forbidden).
  router.get('/secret', (req: Request, res: Response) => {
    res.status(200).json({
      type: 'credentialed-request',
      message: 'Credentialed CORS request succeeded!',
      whyItMatters:
        'Browsers reject Access-Control-Allow-Origin: * when credentials: "include" is used.',
      receivedOrigin: req.headers.origin ?? 'none',
    });
  });

  return router;
}
