import request from 'supertest';
import { createApp } from '../src/app';
import { DEFAULT_ALLOWED_ORIGINS, normalizeOrigin, parseAllowedOrigins } from '../src/config/cors';

describe('CORS configuration helpers', () => {
  it('normalizes whitespace and trailing slashes from origins', () => {
    // Arrange
    const raw = '  https://example.com/// ';

    // Act
    const result = normalizeOrigin(raw);

    // Assert
    expect(result).toBe('https://example.com');
  });

  it('falls back to localhost-only default when ALLOWED_ORIGINS is empty', () => {
    // Arrange & Act
    const fromUndefined = parseAllowedOrigins(undefined);
    const fromEmpty = parseAllowedOrigins('   ');

    // Assert
    expect(fromUndefined).toEqual(DEFAULT_ALLOWED_ORIGINS);
    expect(fromEmpty).toEqual(DEFAULT_ALLOWED_ORIGINS);
  });

  it('parses comma-separated origins from environment variable', () => {
    // Arrange
    const raw = 'http://localhost:5173, https://my-site.vercel.app/ , https://demo.netlify.app';

    // Act
    const origins = parseAllowedOrigins(raw);

    // Assert
    expect(origins).toEqual([
      'http://localhost:5173',
      'https://my-site.vercel.app',
      'https://demo.netlify.app',
    ]);
  });
});

describe('Express CORS behavior', () => {
  const app = createApp(['http://localhost:5173', 'https://allowed-app.example.com']);

  it('returns Access-Control-Allow-Origin for an allowed origin', async () => {
    // Arrange & Act
    const response = await request(app)
      .get('/api/v1/message')
      .set('Origin', 'http://localhost:5173');

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

  it('omits Access-Control-Allow-Origin for a disallowed origin', async () => {
    // Arrange & Act
    const response = await request(app)
      .get('/api/v1/message')
      .set('Origin', 'https://evil-site.example.com');

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('handles OPTIONS preflight requests for allowed origins with custom headers', async () => {
    // Arrange & Act
    const response = await request(app)
      .options('/api/v1/notes')
      .set('Origin', 'https://allowed-app.example.com')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type,x-demo-client');

    // Assert
    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe('https://allowed-app.example.com');
  });

  it('creates a note via POST /api/v1/notes and validates empty text', async () => {
    // Arrange & Act
    const created = await request(app)
      .post('/api/v1/notes')
      .set('Origin', 'http://localhost:5173')
      .set('X-Demo-Client', 'jest-test')
      .send({ text: 'Preflight passed!' });

    const invalid = await request(app)
      .post('/api/v1/notes')
      .set('Origin', 'http://localhost:5173')
      .send({ text: '   ' });

    // Assert
    expect(created.status).toBe(201);
    expect(created.body.note.text).toBe('Preflight passed!');
    expect(created.body.note.clientHeader).toBe('jest-test');
    expect(invalid.status).toBe(400);
  });
});
