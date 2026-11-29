'use client';
import { useEffect, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { formatSoles, type Product } from '@/lib/api';

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f5f9"/>' +
      '<path d="M120 210l60-70 45 45 30-30 45 55z" fill="#cbd5e1"/><circle cx="155" cy="105" r="22" fill="#cbd5e1"/></svg>'
  );

export default function ProductCard({ product }: { product: Product }) {
  const { cart, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const inCart = cart.find((i) => i.product._id === product._id)?.quantity ?? 0;
  const soldOut = product.stock <= 0;
  const maxed = !soldOut && inCart >= product.stock;
  const low = !soldOut && product.stock <= 5;

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1200);
    return () => clearTimeout(t);
  }, [justAdded]);

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
  };

  let label = 'Agregar al carrito';
  if (soldOut) label = 'Agotado';
  else if (maxed) label = 'Máximo en tu carrito';
  else if (justAdded) label = '✓ Agregado';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl || PLACEHOLDER}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.dataset.fallback) return;
            e.currentTarget.dataset.fallback = '1';
            e.currentTarget.src = PLACEHOLDER;
          }}
          className={`size-full object-cover transition duration-300 group-hover:scale-[1.03] ${soldOut ? 'opacity-60 grayscale' : ''}`}
        />
        {product.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-blue-700 shadow-sm ring-1 ring-slate-200">
            {product.category}
          </span>
        )}
        {inCart > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {inCart} en carrito
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug text-slate-900">{product.name}</h3>
        {product.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{product.description}</p>}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-end justify-between gap-2">
            <span className="text-xl font-extrabold tabular-nums text-slate-900">{formatSoles(product.price)}</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                soldOut
                  ? 'bg-red-50 text-red-700'
                  : low
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {soldOut ? 'Agotado' : low ? `Quedan ${product.stock}` : `${product.stock} disponibles`}
            </span>
          </div>
          <button
            type="button"
            disabled={soldOut || maxed}
            onClick={handleAdd}
            className={`w-full rounded-xl py-2.5 text-sm font-bold transition ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500'
            } disabled:cursor-not-allowed`}
          >
            {label}
          </button>
        </div>
      </div>
    </article>
  );
}
