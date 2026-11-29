'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://onrender.com';

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loadingOrder, setLoadingOrder] = useState(false);
  const { user, token, cart, addToCart, removeFromCart, clearCart, totalAmount, logoutUser } = useStore();
  const router = useRouter();

  const fetchProducts = async () => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    const res = await fetch(`${API_URL}/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category]);

  const handleCheckout = async () => {
    if (!token) {
      alert('Debes iniciar sesión como cliente para finalizar tu compra.');
      router.push('/login');
      return;
    }
    if (cart.length === 0) return;

    setLoadingOrder(true);
    try {
      const items = cart.map((c) => ({ productId: c.product._id, quantity: c.quantity }));
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.message || 'Error al procesar compra');
      } else {
        alert('¡Pedido registrado con éxito! El inventario se ha actualizado.');
        clearCart();
        fetchProducts();
        router.push('/orders');
      }
    } finally {
      setLoadingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-lg shadow">
              N
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight block leading-none">
                NEXUS <span className="text-blue-400">STORE</span>
              </span>
              <span className="text-[11px] text-slate-400">Catálogo & Pedidos en Línea</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:inline text-sm text-slate-300">
                  Hola, <strong className="text-white">{user.name}</strong>
                </span>
                <Link href="/orders" className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3.5 py-2 rounded-lg text-sm font-medium transition">
                  📦 Mis Pedidos
                </Link>
                <button onClick={logoutUser} className="bg-red-500/20 text-red-300 hover:bg-red-600 hover:text-white px-3.5 py-2 rounded-lg text-sm font-medium transition">
                  Salir
                </button>
              </>
            ) : (
              <Link href="/login" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold shadow transition">
                Iniciar Sesión / Registrarse
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Stock Sincronizado en Vivo</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">Equipamiento Tecnológico Profesional</h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Explora nuestro inventario disponible, filtra por categoría y realiza tus órdenes de compra con descuento automático de stock.
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="🔍 Buscar laptop, monitor, mouse..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-2.5 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas las categorías</option>
              <option value="Laptops">Laptops</option>
              <option value="Periféricos">Periféricos</option>
              <option value="Monitores">Monitores</option>
              <option value="Audio">Audio</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {products.map((p) => (
              <div key={p._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition">
                <div className="overflow-hidden bg-slate-100 h-48">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-300" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                        {p.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{p.sku}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mt-2">{p.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{p.description}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-2xl font-extrabold text-slate-900">S/ {p.price}</span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {p.stock > 0 ? `${p.stock} disp.` : 'Agotado'}
                      </span>
                    </div>
                    <button
                      disabled={p.stock === 0}
                      onClick={() => addToCart(p)}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-lg text-sm transition"
                    >
                      {p.stock > 0 ? '+ Agregar al Carrito' : 'Sin Stock'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit sticky top-24">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h2 className="text-base font-bold text-slate-900">🛒 Orden de Compra</h2>
            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full">{cart.length}</span>
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-slate-400">Tu carrito está vacío.</p>
              <p className="text-xs text-slate-400 mt-1">Selecciona productos del catálogo para comenzar.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.product._id} className="flex justify-between items-center text-sm bg-slate-50 p-2.5 rounded-lg">
                  <div>
                    <p className="font-semibold text-slate-800">{item.product.name}</p>
                    <p className="text-xs text-slate-500">{item.quantity} x S/ {item.product.price}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.product._id)} className="text-red-500 hover:text-red-700 font-bold px-2">
                    ✕
                  </button>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-200 flex justify-between items-center font-bold text-lg text-slate-900">
                <span>Total:</span>
                <span>S/ {totalAmount}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loadingOrder}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg mt-2 shadow-sm transition"
              >
                {loadingOrder ? 'Procesando Orden...' : 'Confirmar Compra →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
