import React from 'react';

interface OriginBannerProps {
  frontendOrigin: string;
  apiBaseUrl: string;
  defaultApiUrl: string;
  onApiBaseUrlChange: (value: string) => void;
}

/**
 * Displays the current browser origin and lets the instructor switch the target backend URL live.
 *
 * @param props - Component props containing origin and API URL controls.
 * @returns Rendered OriginBanner element.
 */
export const OriginBanner: React.FC<OriginBannerProps> = ({
  frontendOrigin,
  apiBaseUrl,
  defaultApiUrl,
  onApiBaseUrlChange,
}) => {
  return (
    <section className="origin-banner">
      <div className="origin-row">
        <span className="badge badge-blue">Browser Origin (Frontend)</span>
        <code className="origin-value">{frontendOrigin}</code>
      </div>

      <div className="origin-input-group">
        <label htmlFor="api-base-url" className="badge badge-purple">
          Target Backend URL
        </label>
        <div className="input-with-button">
          <input
            id="api-base-url"
            type="url"
            value={apiBaseUrl}
            onChange={(event) => onApiBaseUrlChange(event.target.value)}
            placeholder="http://localhost:4000 or https://your-app.onrender.com"
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onApiBaseUrlChange(defaultApiUrl)}
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
};
