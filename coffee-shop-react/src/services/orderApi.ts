import type { NewOrder, Order, OrderChanges } from '../types';

// ค่าว่าง = เรียก path เดียวกับหน้าเว็บ แล้วให้ Vite proxy ส่งต่อไปยัง API server (ดู vite.config.ts)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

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
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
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

export const getOrders = (signal?: AbortSignal) =>
  requestJson<Order[]>('/api/orders', { signal });

export const createOrder = (input: NewOrder) =>
  requestJson<Order>('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

export const updateOrder = (id: string, changes: OrderChanges) =>
  requestJson<Order>(`/api/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });

// DELETE ตอบ 204 ไม่มี body จึงไม่ parse JSON และคืน void
export async function deleteOrder(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new ApiError(response.status, null, `HTTP ${response.status}`);
}
