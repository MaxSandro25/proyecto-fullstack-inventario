'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { ApiError, apiFetch, formatSoles } from '@/lib/api';

export default function CartDrawer() {
  const { cart, cartOpen, closeCart, removeFromCart, updateQuantity, clearCart, totalAmount, token } = useStore();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, closeCart]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (!token) {
      closeCart();
      router.push('/login');
      return;
    }
    setPlacing(true);
    setError('');
    try {
      const items = cart.map((c) => ({ productId: c.product._id, quantity: c.quantity }));
      await apiFetch('/orders', { method: 'POST', token, body: { items } });
      clearCart();
      closeCart();
      router.push('/orders');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Tu sesión expiró. Inicia sesión de nuevo para confirmar la compra.');
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo registrar el pedido.');
      }
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 ${cartOpen ? '' : 'pointer-events-none'}`} aria-hidden={!cartOpen}>
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity duration-300 ${cartOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ${
          cartOpen ? 'visible translate-x-0' : 'invisible translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Tu carrito</h2>
            <p className="text-xs text-slate-500">
              {cart.length === 0 ? 'Aún no agregas productos' : `${cart.length} producto${cart.length > 1 ? 's' : ''} distintos`}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <p className="font-bold text-slate-900">Tu carrito está vacío</p>
                <p className="mt-1 text-sm text-slate-500">Agrega productos del catálogo para armar tu pedido.</p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Ver catálogo
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map(({ product, quantity }) => (
                <li key={product._id} className="flex gap-3 rounded-xl border border-slate-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.imageUrl || ''}
                    alt=""
                    className="size-16 shrink-0 rounded-lg border border-slate-100 bg-slate-100 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{formatSoles(product.price)} c/u</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity - 1)}
                          aria-label="Quitar una unidad"
                          className="grid size-7 place-items-center text-slate-600 transition hover:bg-slate-100"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-slate-900">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          aria-label="Agregar una unidad"
                          className="grid size-7 place-items-center text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-extrabold tabular-nums text-slate-900">
                        {formatSoles(Number(product.price) * quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product._id)}
                    aria-label={`Quitar ${product.name}`}
                    className="self-start rounded-md p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            {error && (
              <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            {!token && (
              <p className="mb-3 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-800">
                Inicia sesión para confirmar tu compra. Tu carrito se conserva.
              </p>
            )}
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-600">Total</span>
              <span className="text-2xl font-extrabold tabular-nums text-slate-900">{formatSoles(totalAmount)}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={placing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {placing && <span className="size-4 animate-spin rounded-full border-2 border-white border-r-transparent" />}
              {placing ? 'Registrando pedido...' : token ? 'Confirmar compra' : 'Iniciar sesión para comprar'}
            </button>
            <button
              type="button"
              onClick={clearCart}
              disabled={placing}
              className="mt-2 w-full rounded-lg py-2 text-xs font-semibold text-slate-500 transition hover:text-red-600"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
