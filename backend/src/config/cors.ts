import { CorsOptions } from 'cors';
import { log } from '../utils/logger';

export const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:5173'];

/**
 * Normalizes a single origin string by trimming whitespace and stripping trailing slashes.
 *
 * @param origin - Raw origin URL string.
 * @returns Normalized origin string.
 */
export function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

/**
 * Parses the comma-separated ALLOWED_ORIGINS environment variable into an array of origins.
 * Falls back to localhost only when the variable is unset or empty.
 *
 * @param rawOrigins - Value of process.env.ALLOWED_ORIGINS.
 * @returns Array of normalized allowed origin URLs.
 */
export function parseAllowedOrigins(rawOrigins?: string): string[] {
  if (!rawOrigins || rawOrigins.trim() === '') {
    return [...DEFAULT_ALLOWED_ORIGINS];
  }

  const parsed = rawOrigins
    .split(',')
    .map(normalizeOrigin)
    .filter((entry) => entry.length > 0);

  return parsed.length > 0 ? parsed : [...DEFAULT_ALLOWED_ORIGINS];
}

/**
 * Builds Express CORS middleware options using an explicit origin allowlist.
 *
 * @param allowedOrigins - Normalized list of permitted browser origins.
 * @returns Configured CorsOptions object.
 */
export function createCorsOptions(allowedOrigins: string[]): CorsOptions {
  const normalizedList = allowedOrigins.map(normalizeOrigin);

  return {
    origin: (requestOrigin, callback) => {
      // Non-browser clients (curl, Postman, Render health checks) omit the Origin header.
      if (!requestOrigin) {
        callback(null, true);
        return;
      }

      const normalizedRequestOrigin = normalizeOrigin(requestOrigin);
      if (normalizedList.includes(normalizedRequestOrigin)) {
        callback(null, true);
        return;
      }

      log('warn', 'CORS blocked request from disallowed origin', {
        requestOrigin: normalizedRequestOrigin,
        allowedOrigins: normalizedList,
      });

      // Returning false omits Access-Control-Allow-Origin so the browser enforces CORS cleanly.
      callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Demo-Client'],
    credentials: true,
    optionsSuccessStatus: 204,
  };
}
