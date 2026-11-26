import React, { useState } from 'react';
import { OriginBanner } from './components/OriginBanner';
import { ResponsePanel } from './components/ResponsePanel';
import {
  ApiResult,
  createPreflightedNote,
  fetchCredentialedSecret,
  fetchSimpleMessage,
} from './services/cors-api';

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * Main interactive CORS Live Lab application component.
 *
 * @returns Rendered App element.
 */
export const App: React.FC = () => {
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(DEFAULT_API_URL);
  const [noteText, setNoteText] = useState<string>('Hello from React frontend!');
  const [result, setResult] = useState<ApiResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const frontendOrigin = typeof window !== 'undefined' ? window.location.origin : 'unknown';

  const runRequest = async (action: () => Promise<ApiResult>): Promise<void> => {
    setIsLoading(true);
    const nextResult = await action();
    setResult(nextResult);
    setIsLoading(false);
  };

  return (
    <main className="container">
      <header className="page-header">
        <h1>CORS Live Session Lab</h1>
        <p className="subtitle">
          Trigger simple, preflighted, and credentialed cross-origin requests to see how browsers
          enforce the Same-Origin Policy and how <code>ALLOWED_ORIGINS</code> controls access.
        </p>
      </header>

      <OriginBanner
        frontendOrigin={frontendOrigin}
        apiBaseUrl={apiBaseUrl}
        defaultApiUrl={DEFAULT_API_URL}
        onApiBaseUrlChange={setApiBaseUrl}
      />

      <section className="cards-grid">
        <article className="card">
          <span className="step-tag">1. Simple Request</span>
          <h3>GET /api/v1/message</h3>
          <p>
            Standard <code>GET</code> with no custom headers. Browser sends it directly without an{' '}
            <code>OPTIONS</code> preflight and checks <code>Access-Control-Allow-Origin</code>.
          </p>
          <button
            type="button"
            className="btn-primary"
            disabled={isLoading}
            onClick={() => void runRequest(() => fetchSimpleMessage(apiBaseUrl))}
          >
            Send Simple GET
          </button>
        </article>

        <article className="card">
          <span className="step-tag">2. Preflighted Request</span>
          <h3>POST /api/v1/notes</h3>
          <p>
            Sends <code>Content-Type: application/json</code> and custom header{' '}
            <code>X-Demo-Client</code>. Watch DevTools for the automatic <code>OPTIONS</code>{' '}
            preflight before <code>POST</code>.
          </p>
          <input
            type="text"
            className="note-input"
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            placeholder="Enter a note..."
            maxLength={200}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={isLoading || noteText.trim() === ''}
            onClick={() => void runRequest(() => createPreflightedNote(apiBaseUrl, noteText))}
          >
            Send Preflighted POST
          </button>
        </article>

        <article className="card">
          <span className="step-tag">3. Credentialed Request</span>
          <h3>GET /api/v1/secret</h3>
          <p>
            Uses <code>credentials: &apos;include&apos;</code>. Demonstrates why wildcard{' '}
            <code>*</code> is forbidden and why explicit env-configured origins are best practice.
          </p>
          <button
            type="button"
            className="btn-primary"
            disabled={isLoading}
            onClick={() => void runRequest(() => fetchCredentialedSecret(apiBaseUrl))}
          >
            Send Credentialed GET
          </button>
        </article>
      </section>

      <ResponsePanel result={result} isLoading={isLoading} />
    </main>
  );
};

export default App;
