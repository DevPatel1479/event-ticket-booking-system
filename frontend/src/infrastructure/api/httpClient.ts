export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface HttpClientConfig {
  baseUrl: string;
  getToken?: () => string | null;
}

export interface HttpClient {
  post<T>(path: string, body?: unknown): Promise<T>;
}

interface BackendErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const payload = (await response.json()) as BackendErrorPayload;
    if (payload?.error?.message) {
      return new ApiError(
        response.status,
        payload.error.code || 'API_ERROR',
        payload.error.message,
        payload.error.details
      );
    }
  } catch {
    // Non-JSON error body fallback handled below
  }
  return new ApiError(
    response.status,
    'HTTP_ERROR',
    response.statusText || `Request failed with status ${response.status}`
  );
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

      if (!response.ok) {
        throw await parseErrorResponse(response);
      }

      return (await response.json()) as T;
    },
  };
}
