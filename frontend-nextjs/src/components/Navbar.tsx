'use client';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { LogoMark, Wordmark } from '@/components/Logo';
import CartDrawer from '@/components/CartDrawer';

export default function Navbar() {
  const { user, logoutUser, cartCount, openCart } = useStore();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-400">
            <LogoMark size={36} />
            <div>
              <Wordmark className="block text-lg" />
              <span className="hidden text-[11px] font-medium text-slate-400 sm:block">Tecnología con stock en vivo</span>
            </div>
          </Link>

          <nav className="flex items-center gap-2" aria-label="Principal">
            {user ? (
              <>
                <span className="mr-1 hidden text-sm text-slate-300 md:inline">
                  Hola, <strong className="font-bold text-white">{user.name}</strong>
                </span>
                <Link
                  href="/orders"
                  className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                >
                  Mis pedidos
                </Link>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white sm:block"
                >
                  Salir
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Ingresar
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir carrito, ${cartCount} artículos`}
              className="relative flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="min-w-5 rounded-full bg-white px-1.5 text-center text-xs font-extrabold text-blue-700">
                  {cartCount}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
