export interface ApiResult {
  ok: boolean;
  endpoint: string;
  method: string;
  status: number | null;
  durationMs: number;
  data?: unknown;
  errorMessage?: string;
  likelyCorsError: boolean;
}

/**
 * Removes trailing slashes and whitespace from an API base URL.
 *
 * @param baseUrl - Raw API base URL string.
 * @returns Normalized base URL.
 */
export function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '');
}

/**
 * Executes a fetch request and normalizes both successful responses and browser CORS blocks.
 *
 * @param baseUrl - Backend base URL.
 * @param path - API path beginning with a leading slash.
 * @param options - Standard RequestInit options.
 * @returns Structured ApiResult suitable for display in the UI.
 */
export async function executeCorsRequest(
  baseUrl: string,
  path: string,
  options: RequestInit = {},
): Promise<ApiResult> {
  const endpoint = `${normalizeBaseUrl(baseUrl)}${path}`;
  const method = options.method ?? 'GET';
  const startedAt = Date.now();

  try {
    const response = await fetch(endpoint, options);
    const durationMs = Date.now() - startedAt;
    const contentType = response.headers.get('content-type') ?? '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    return {
      ok: response.ok,
      endpoint,
      method,
      status: response.status,
      durationMs,
      data,
      errorMessage: response.ok ? undefined : `Server responded with HTTP ${response.status}`,
      likelyCorsError: false,
    };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    const message = error instanceof Error ? error.message : 'Network request failed';
    return {
      ok: false,
      endpoint,
      method,
      status: null,
      durationMs,
      errorMessage: message,
      likelyCorsError: true,
    };
  }
}

/**
 * Sends a Simple GET request that does not trigger a browser OPTIONS preflight.
 *
 * @param baseUrl - Backend base URL.
 * @returns Structured ApiResult.
 */
export function fetchSimpleMessage(baseUrl: string): Promise<ApiResult> {
  return executeCorsRequest(baseUrl, '/api/v1/message', { method: 'GET' });
}

/**
 * Sends a Preflighted POST request with JSON body and a custom header (X-Demo-Client).
 *
 * @param baseUrl - Backend base URL.
 * @param text - Note text to store on the server.
 * @returns Structured ApiResult.
 */
export function createPreflightedNote(baseUrl: string, text: string): Promise<ApiResult> {
  return executeCorsRequest(baseUrl, '/api/v1/notes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Demo-Client': 'cors-lab-ui',
    },
    body: JSON.stringify({ text }),
  });
}

/**
 * Sends a Credentialed GET request (credentials: 'include') to demonstrate why '*' is rejected.
 *
 * @param baseUrl - Backend base URL.
 * @returns Structured ApiResult.
 */
export function fetchCredentialedSecret(baseUrl: string): Promise<ApiResult> {
  return executeCorsRequest(baseUrl, '/api/v1/secret', {
    method: 'GET',
    credentials: 'include',
  });
}
