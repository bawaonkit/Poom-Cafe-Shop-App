// ค่าว่าง = เรียก path เดียวกับหน้าเว็บ แล้วให้ Vite proxy ส่งต่อไปยัง API server (ดู vite.config.ts)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown, message: string) {
    super(message);
    this.status = status;
    this.body = body;
  }

  get fieldErrors(): FieldErrors {
    if (typeof this.body === 'object' && this.body && 'errors' in this.body) {
      return (this.body as { errors: FieldErrors }).errors;
    }
    return {};
  }

  get requestId(): string | undefined {
    if (typeof this.body === 'object' && this.body && 'requestId' in this.body) {
      return String(this.body.requestId);
    }
    return undefined;
  }
}

export async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const text = await response.text();
  const isJson = response.headers.get('content-type')?.includes('json');
  const body: unknown = text && isJson ? JSON.parse(text) : text || null;

  if (!response.ok) {
    const message =
      typeof body === 'object' && body && 'title' in body
        ? String(body.title)
        : `HTTP ${response.status}`;
    throw new ApiError(response.status, body, message);
  }

  return body as T;
}

export function jsonBody(method: string, data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}
