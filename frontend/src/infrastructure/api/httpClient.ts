export interface HttpClientConfig {
  baseUrl: string;
  getToken?: () => string | null;
}

export interface HttpClient {
  post<T>(path: string, body?: unknown): Promise<T>;
}

/**
 * Creates a lightweight fetch-based HTTP client that attaches Bearer JWT tokens.
 */
export function createHttpClient(config: HttpClientConfig): HttpClient {
  return {
    async post<T>(path: string, body?: unknown): Promise<T> {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const token = config.getToken?.();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${config.baseUrl}${path}`, {
        method: 'POST',
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      return (await response.json()) as T;
    },
  };
}
