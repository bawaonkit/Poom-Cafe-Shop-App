import type { Drink, NewDrink } from '../types';
import { jsonBody, requestJson } from './http';

type Pagination = { limit: number; offset: number; total: number };

export async function getMenu(signal?: AbortSignal): Promise<Drink[]> {
  const body = await requestJson<{ data: Drink[]; pagination: Pagination }>('/api/menu?limit=100', {
    signal,
  });
  return body.data;
}

export async function createMenuItem(input: NewDrink): Promise<Drink> {
  const body = await requestJson<{ data: Drink }>('/api/menu', jsonBody('POST', input));
  return body.data;
}
