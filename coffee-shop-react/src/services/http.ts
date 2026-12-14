// ค่าว่าง = เรียก path เดียวกับหน้าเว็บ แล้วให้ Vite proxy ส่งต่อไปยัง API server (ดู vite.config.ts)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export type FieldErrors = Record<string, string[]>;

// PIN พนักงานเก็บใน sessionStorage: ปิดแท็บแล้วหายเอง ไม่ค้างในเครื่องร้าน
const PIN_KEY = 'poom-cafe-staff-pin';
export const getStaffPin = () => sessionStorage.getItem(PIN_KEY) ?? '';
export function setStaffPin(pin: string) {
  if (pin) sessionStorage.setItem(PIN_KEY, pin);
  else sessionStorage.removeItem(PIN_KEY);
}
export function staffHeaders(): Record<string, string> {
  const pin = getStaffPin();
  return pin ? { 'X-Staff-Pin': pin } : {};
}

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
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...staffHeaders(), ...(options.headers as Record<string, string> | undefined) },
  });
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

// ตรวจ PIN กับ API: ถูก → true, ผิด → false
export async function checkStaffPin(pin: string): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/api/staff/check`, { headers: { 'X-Staff-Pin': pin } });
  return response.status === 204;
}
