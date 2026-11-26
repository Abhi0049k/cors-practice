import cors from 'cors';
import express, { Express, NextFunction, Request, Response } from 'express';
import { createCorsOptions, parseAllowedOrigins } from './config/cors';
import { createDemoRouter } from './routes/demo-routes';
import { log } from './utils/logger';

/**
 * Creates and configures the Express application instance.
 *
 * @param customAllowedOrigins - Optional explicit origins (defaults to ALLOWED_ORIGINS env var).
 * @returns Configured Express app.
 */
export function createApp(customAllowedOrigins?: string[]): Express {
  const app = express();
  const allowedOrigins = customAllowedOrigins ?? parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
  const corsOptions = createCorsOptions(allowedOrigins);

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));
  app.use(express.json({ limit: '16kb' }));

  app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      service: 'cors-practice-backend',
      version: '1.0.0',
      docs: '/api/v1/health',
    });
  });

  app.use('/api/v1', createDemoRouter(allowedOrigins));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found.' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    log('error', 'Unhandled server error', {
      errorName: err.name,
      errorMessage: err.message,
    });
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
