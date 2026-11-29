'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://onrender.com';

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loadingOrder, setLoadingOrder] = useState(false);
  const { user, token, cart, addToCart, removeFromCart, clearCart, totalAmount, logoutUser } = useStore();
  const router = useRouter();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      const res = await fetch(`${API_URL}/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error cargando productos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleCheckout = async () => {
    if (!token) { router.push('/login'); return; }
    if (cart.length === 0) return;
    setLoadingOrder(true);
    try {
      const items = cart.map((c) => ({ productId: c.product._id, quantity: c.quantity }));
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        alert('¡Pedido registrado con éxito!');
        clearCart();
        fetchProducts();
        router.push('/orders');
      }
    } finally { setLoadingOrder(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-lg">N</div>
            <div>
              <span className="text-xl font-bold block leading-none">NEXUS <span className="text-blue-400">STORE</span></span>
              <span className="text-[11px] text-slate-400">Catálogo & Pedidos en Línea</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:inline text-sm text-slate-300">Hola, <strong className="text-white">{user.name}</strong></span>
                <Link href="/orders" className="bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg text-sm">📦 Mis Pedidos</Link>
                <button onClick={logoutUser} className="bg-red-600 hover:bg-red-700 px-3.5 py-2 rounded-lg text-sm">Salir</button>
              </>
            ) : (
              <Link href="/login" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">Iniciar Sesión / Registrarse</Link>
            )}
          </div>
        </div>
      </nav>

      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase text-blue-400">Stock Sincronizado en Vivo</span>
          <h1 className="text-3xl font-extrabold mt-1">Equipamiento Tecnológico Profesional</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {/* Barra con Botón Buscar explícito */}
          <form onSubmit={handleSearchSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Buscar laptop, monitor, mouse..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-2.5 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm bg-white"
            >
              <option value="">Todas las categorías</option>
              <option value="Laptops">Laptops</option>
              <option value="Periféricos">Periféricos</option>
              <option value="Monitores">Monitores</option>
              <option value="Audio">Audio</option>
            </select>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg text-sm">
              🔍 Buscar
            </button>
          </form>

          {loading ? (
            <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
              Cargando catálogo desde MongoDB Atlas...
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
              No se encontraron productos con ese filtro.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {products.map((p) => (
                <div key={p._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-48 object-cover bg-slate-100" />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">{p.category}</span>
                      <h3 className="font-bold text-slate-900 text-base mt-2">{p.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{p.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xl font-extrabold text-slate-900">S/ {p.price}</span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${p.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                          {p.stock > 0 ? `${p.stock} disp.` : 'Agotado'}
                        </span>
                      </div>
                      <button disabled={p.stock === 0} onClick={() => addToCart(p)} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-2 rounded-lg text-sm">
                        {p.stock > 0 ? '+ Agregar al Carrito' : 'Sin Stock'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit sticky top-24">
          <h2 className="text-base font-bold border-b pb-3 mb-4">🛒 Orden de Compra ({cart.length})</h2>
          {cart.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Tu carrito está vacío.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.product._id} className="flex justify-between items-center text-sm bg-slate-50 p-2.5 rounded-lg">
                  <div>
                    <p className="font-semibold">{item.product.name}</p>
                    <p className="text-xs text-slate-500">{item.quantity} x S/ {item.product.price}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.product._id)} className="text-red-500 font-bold">✕</button>
                </div>
              ))}
              <div className="pt-3 border-t flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>S/ {totalAmount}</span>
              </div>
              <button onClick={handleCheckout} disabled={loadingOrder} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg mt-2">
                {loadingOrder ? 'Procesando...' : 'Confirmar Compra →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
