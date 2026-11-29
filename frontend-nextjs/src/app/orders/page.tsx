'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import { useStore } from '@/context/StoreContext';
import { apiFetch, formatDate, formatSoles, normalizeStatus, toList, type Order, type OrderStatus } from '@/lib/api';

type Filter = 'todos' | OrderStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'pendiente', label: 'Pendiente' },
  { key: 'completado', label: 'Completado' },
  { key: 'cancelado', label: 'Cancelado' },
];

export default function OrdersPage() {
  const { token, ready } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('todos');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!ready || !token) return;
    const ctrl = new AbortController();
    setLoading(true);
    setError('');

    apiFetch<unknown>('/orders', { token, signal: ctrl.signal })
      .then((data) => {
        if (ctrl.signal.aborted) return;
        const list = toList<Order>(data, 'orders');
        list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        setOrders(list);
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'No se pudieron cargar tus pedidos.');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort();
  }, [ready, token, reloadKey]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { todos: orders.length, pendiente: 0, completado: 0, cancelado: 0 };
    orders.forEach((o) => {
      c[normalizeStatus(o.status)] += 1;
    });
    return c;
  }, [orders]);

  const visible = filter === 'todos' ? orders : orders.filter((o) => normalizeStatus(o.status) === filter);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Mis pedidos</h1>
            <p className="text-sm text-slate-500">Historial de compras y estado de cada orden.</p>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            ← Volver al catálogo
          </Link>
        </div>

        {!ready ? (
          <OrdersSkeleton />
        ) : !token ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-extrabold text-slate-900">Inicia sesión para ver tus pedidos</p>
            <p className="mt-1 text-sm text-slate-500">Tu historial se guarda en tu cuenta.</p>
            <Link
              href="/login"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Iniciar sesión
            </Link>
          </div>
        ) : loading ? (
          <OrdersSkeleton />
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-extrabold text-slate-900">No pudimos cargar tus pedidos</p>
            <p className="mt-1 text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-extrabold text-slate-900">Aún no has realizado pedidos</p>
            <p className="mt-1 text-sm text-slate-500">Cuando confirmes una compra, aparecerá aquí.</p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Explorar productos
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    filter === f.key
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f.label} <span className="opacity-70">{counts[f.key]}</span>
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No tienes pedidos con este estado.
              </div>
            ) : (
              <ul className="space-y-4">
                {visible.map((order) => (
                  <li key={order._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">Orden #{order._id.slice(0, 8).toUpperCase()}</p>
                        {order.createdAt && <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>}
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <ul className="divide-y divide-slate-100 px-5">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-3 py-3 text-sm">
                          <span className="text-slate-700">
                            <strong className="font-bold text-slate-900">{item.quantity}×</strong> {item.name}
                          </span>
                          {item.price !== undefined && (
                            <span className="shrink-0 tabular-nums text-slate-500">
                              {formatSoles(item.price)} c/u
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between bg-slate-50 px-5 py-3.5">
                      <span className="text-sm font-semibold text-slate-600">Total</span>
                      <span className="text-lg font-extrabold tabular-nums text-slate-900">{formatSoles(order.total)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-3 w-2/3 animate-pulse rounded bg-slate-100" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
