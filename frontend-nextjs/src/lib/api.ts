/** Cliente HTTP y utilidades compartidas. Todos los datos vienen de la API real en Render. */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://proyecto-fullstack-inventario.onrender.com/api'
).replace(/\/+$/, '');

export interface Product {
  _id: string;
  sku?: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  imageUrl?: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price?: number;
}

export interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt?: string;
}

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role?: string;
}

export type OrderStatus = 'pendiente' | 'completado' | 'cancelado';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
  /** Render (plan gratuito) puede tardar ~50 s en despertar. */
  timeoutMs?: number;
}

export async function apiFetch<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal, timeoutMs = 90000 } = opts;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener('abort', onAbort);

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });

    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      const message = (data as { message?: string } | null)?.message;
      throw new ApiError(res.status, message || `Error ${res.status} al consultar el servidor.`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (signal?.aborted) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(0, 'El servidor tardó demasiado en responder. Inténtalo de nuevo.');
    }
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/** Acepta `[...]` o `{ clave: [...] }`. */
export function toList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  const inner = (data as Record<string, unknown> | null)?.[key];
  return Array.isArray(inner) ? (inner as T[]) : [];
}

/** Formato único de moneda: S/ 1,234.50 (determinista, igual en servidor y cliente). */
export function formatSoles(value: number | string | null | undefined): string {
  const n = Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  const [int, dec] = safe.toFixed(2).split('.');
  return `S/ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
}

export function normalizeStatus(status?: string): OrderStatus {
  const s = String(status || '').toLowerCase();
  if (s === 'completado') return 'completado';
  if (s === 'cancelado') return 'cancelado';
  return 'pendiente';
}

export function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
