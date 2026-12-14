import type { NewOrder, Order, OrderChanges } from '../types';
import { API_BASE_URL, ApiError, jsonBody, requestJson, staffHeaders } from './http';

export { ApiError } from './http';
export type { FieldErrors } from './http';

// Lab 09: Express ห่อข้อมูลไว้ใน { data } จึงอ่าน body.data
export async function getOrders(signal?: AbortSignal): Promise<Order[]> {
  const body = await requestJson<{ data: Order[] }>('/api/orders', { signal });
  return body.data;
}

export async function createOrder(input: NewOrder): Promise<Order> {
  const body = await requestJson<{ data: Order }>('/api/orders', jsonBody('POST', input));
  return body.data;
}

export async function updateOrder(id: string, changes: OrderChanges): Promise<Order> {
  const body = await requestJson<{ data: Order }>(`/api/orders/${id}`, jsonBody('PATCH', changes));
  return body.data;
}

// DELETE ตอบ 204 ไม่มี body จึงไม่ parse JSON และคืน void
export async function deleteOrder(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}`, { method: 'DELETE', headers: staffHeaders() });
  if (!response.ok) throw new ApiError(response.status, null, `HTTP ${response.status}`);
}
