import React from 'react';
import { ApiResult } from '../services/cors-api';

interface ResponsePanelProps {
  result: ApiResult | null;
  isLoading: boolean;
}

/**
 * Displays the latest request outcome, response payload, and CORS troubleshooting guidance.
 *
 * @param props - Latest ApiResult and loading indicator.
 * @returns Rendered ResponsePanel element.
 */
export const ResponsePanel: React.FC<ResponsePanelProps> = ({ result, isLoading }) => {
  if (isLoading) {
    return (
      <section className="response-panel">
        <h2>Response Inspector</h2>
        <p className="muted">Sending cross-origin request...</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="response-panel">
        <h2>Response Inspector</h2>
        <p className="muted">
          Click any test above and watch the Network tab in DevTools to inspect CORS headers.
        </p>
      </section>
    );
  }

  return (
    <section className={`response-panel ${result.ok ? 'status-ok' : 'status-error'}`}>
      <div className="response-header">
        <h2>Response Inspector</h2>
        <span className={`pill ${result.ok ? 'pill-success' : 'pill-danger'}`}>
          {result.ok ? `HTTP ${result.status}` : result.status ? `HTTP ${result.status}` : 'BLOCKED'}
        </span>
      </div>

      <div className="response-meta">
        <span>
          <strong>{result.method}</strong> {result.endpoint}
        </span>
        <span>{result.durationMs} ms</span>
      </div>

      {result.likelyCorsError && (
        <div className="cors-callout">
          <strong>Blocked by Browser (Likely CORS or Unreachable Server)</strong>
          <p>
            JavaScript only receives a generic <code>{result.errorMessage}</code> because browsers
            intentionally hide blocked cross-origin responses from scripts. Open{' '}
            <strong>DevTools → Console &amp; Network</strong> to see the exact{' '}
            <code>Access-Control-Allow-Origin</code> mismatch, then add this frontend origin to{' '}
            <code>ALLOWED_ORIGINS</code> on the backend.
          </p>
        </div>
      )}

      {result.data !== undefined && (
        <pre className="json-output">{JSON.stringify(result.data, null, 2)}</pre>
      )}
    </section>
  );
};
