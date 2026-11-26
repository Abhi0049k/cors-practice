import {
  createPreflightedNote,
  executeCorsRequest,
  fetchCredentialedSecret,
  fetchSimpleMessage,
  normalizeBaseUrl,
} from '../src/services/cors-api';

describe('cors-api service', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes trailing slashes from API base URLs', () => {
    // Arrange & Act
    const normalized = normalizeBaseUrl('https://api.onrender.com/// ');

    // Assert
    expect(normalized).toBe('https://api.onrender.com');
  });

  it('returns parsed JSON data on a successful simple GET request', async () => {
    // Arrange
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json; charset=utf-8' },
      json: async () => ({ message: 'CORS allowed!' }),
    }) as unknown as typeof fetch;

    // Act
    const result = await fetchSimpleMessage('http://localhost:4000/');

    // Assert
    expect(result.ok).toBe(true);
    expect(result.status).toBe(200);
    expect(result.likelyCorsError).toBe(false);
    expect(result.endpoint).toBe('http://localhost:4000/api/v1/message');
    expect(result.data).toEqual({ message: 'CORS allowed!' });
  });

  it('marks TypeError fetch failures as likely CORS errors', async () => {
    // Arrange
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    // Act
    const result = await executeCorsRequest('https://blocked.onrender.com', '/api/v1/message');

    // Assert
    expect(result.ok).toBe(false);
    expect(result.status).toBeNull();
    expect(result.likelyCorsError).toBe(true);
    expect(result.errorMessage).toBe('Failed to fetch');
  });

  it('sends JSON content-type and X-Demo-Client header for preflighted POST', async () => {
    // Arrange
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: { get: () => 'application/json' },
      json: async () => ({ totalNotes: 2 }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    // Act
    const result = await createPreflightedNote('http://localhost:4000', 'Demo note');

    // Assert
    expect(result.ok).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/api/v1/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Demo-Client': 'cors-lab-ui',
      },
      body: JSON.stringify({ text: 'Demo note' }),
    });
  });

  it('includes credentials on the credentialed secret endpoint', async () => {
    // Arrange
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ type: 'credentialed-request' }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    // Act
    await fetchCredentialedSecret('http://localhost:4000');

    // Assert
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/api/v1/secret', {
      method: 'GET',
      credentials: 'include',
    });
  });
});
