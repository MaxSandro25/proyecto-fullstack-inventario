'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import { apiFetch, toList, type Product } from '@/lib/api';

const CATEGORIES = ['Laptops', 'Periféricos', 'Monitores', 'Audio'];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');

  // Lo que el usuario escribe / elige
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  // Lo que realmente se envió a la API (se actualiza con "Buscar")
  const [applied, setApplied] = useState({ search: '', category: '' });

  useEffect(() => {
    const ctrl = new AbortController();
    const slowTimer = setTimeout(() => setSlow(true), 4000);

    const params = new URLSearchParams();
    if (applied.search.trim()) params.set('search', applied.search.trim());
    if (applied.category) params.set('category', applied.category);
    const qs = params.toString();

    setLoading(true);
    setError('');

    apiFetch<unknown>(`/products${qs ? `?${qs}` : ''}`, { signal: ctrl.signal })
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setProducts(toList<Product>(data, 'products'));
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setProducts([]);
        setError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo.');
      })
      .finally(() => {
        clearTimeout(slowTimer);
        if (ctrl.signal.aborted) return;
        setSlow(false);
        setLoading(false);
      });

    return () => {
      clearTimeout(slowTimer);
      ctrl.abort();
    };
  }, [applied]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setApplied({ search, category });
  };

  const handleCategory = (value: string) => {
    setCategory(value);
    setApplied({ search, category: value });
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setApplied({ search: '', category: '' });
  };

  const hasFilters = Boolean(applied.search.trim() || applied.category);
  const available = products.filter((p) => p.stock > 0).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Portada */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(100deg, transparent 20%, #000 100%)',
            WebkitMaskImage: 'linear-gradient(100deg, transparent 20%, #000 100%)',
          }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 sm:py-12">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Equipamiento tecnológico para tu trabajo, con el stock al día.
          </h1>
          <p className="max-w-xl text-base text-slate-300">
            Laptops, monitores, periféricos y audio. Los precios están en soles y la disponibilidad se consulta en vivo.
          </p>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <span className={`size-2 rounded-full ${loading ? 'animate-pulse bg-amber-400' : error ? 'bg-red-400' : 'bg-emerald-400'}`} />
            {loading
              ? 'Consultando inventario...'
              : error
                ? 'Sin conexión con el inventario'
                : `${available} ${available === 1 ? 'producto disponible' : 'productos disponibles'} ahora`}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Buscador + filtro + botón Buscar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar laptop, monitor, mouse..."
            aria-label="Buscar productos"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/15"
          />
          <select
            value={category}
            onChange={(e) => handleCategory(e.target.value)}
            aria-label="Filtrar por categoría"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/15"
          >
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            🔍 Buscar
          </button>
        </form>

        {hasFilters && !loading && !error && (
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span>
              {products.length} {products.length === 1 ? 'resultado' : 'resultados'}
              {applied.search.trim() && (
                <>
                  {' '}para <strong className="text-slate-900">“{applied.search.trim()}”</strong>
                </>
              )}
              {applied.category && (
                <>
                  {' '}en <strong className="text-slate-900">{applied.category}</strong>
                </>
              )}
            </span>
            <button type="button" onClick={clearFilters} className="font-semibold text-blue-600 hover:underline">
              Limpiar filtros
            </button>
          </div>
        )}

        {loading ? (
          <div>
            {slow && (
              <div role="status" className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                El servidor está despertando. La primera carga puede tardar hasta un minuto; el catálogo aparecerá solo.
              </div>
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                    <div className="h-10 animate-pulse rounded-xl bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-extrabold text-slate-900">No pudimos cargar el catálogo</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => setApplied((a) => ({ ...a }))}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-extrabold text-slate-900">No encontramos productos</p>
            <p className="mt-1 text-sm text-slate-500">
              {hasFilters ? 'Prueba con otro nombre o cambia la categoría.' : 'El catálogo aún no tiene productos.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Ver todo el catálogo
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © 2026 NEXUS STORE · Precios en soles (S/)
      </footer>
    </div>
  );
}
