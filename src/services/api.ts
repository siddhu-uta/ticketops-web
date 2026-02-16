import { getConfig } from './config.service';

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

const ERROR_MESSAGES: Record<number, string> = {
  400: 'Invalid request',
  401: 'Unauthorized – check API key',
  403: 'Forbidden',
  404: 'Resource not found',
  500: 'Server error',
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const config = getConfig();
  const url = `${config.API_BASE_URL}${path}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (config.API_KEY) {
    headers['X-API-KEY'] = config.API_KEY;
  }

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const msg = ERROR_MESSAGES[res.status] || `HTTP ${res.status}`;
    throw new ApiError(msg, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export { ApiError };
