'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://proyecto-fullstack-inventario.onrender.com/api';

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
    <div>
      {/* Navbar */}
      <nav className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow">
        <Link href="/" className="text-xl font-bold text-blue-400">TechStore Clientes</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-slate-300">Hola, <strong>{user.name}</strong></span>
              <Link href="/orders" className="bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded text-sm">
                Mis Pedidos
              </Link>
              <button onClick={logoutUser} className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded text-sm">
                Salir
              </button>
            </>
          ) : (
            <Link href="/login" className="bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded text-sm font-semibold">
              Iniciar Sesión / Registrarse
            </Link>
          )}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Catálogo y Filtros (3 columnas) */}
        <div className="lg:col-span-3">
          <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Buscar producto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 flex-1"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-slate-300 rounded px-3 py-2"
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
              <div key={p._id} className="bg-white rounded-lg shadow overflow-hidden flex flex-col justify-between">
                <img src={p.imageUrl} alt={p.name} className="w-full h-44 object-cover bg-slate-200" />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase text-blue-600">{p.category}</span>
                    <h3 className="font-bold text-lg mt-1">{p.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">{p.description}</p>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xl font-bold text-slate-900">${p.price}</span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.stock > 0 ? `Stock: ${p.stock}` : 'Agotado'}
                      </span>
                    </div>
                    <button
                      disabled={p.stock === 0}
                      onClick={() => addToCart(p)}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-2 rounded transition"
                    >
                      {p.stock > 0 ? 'Agregar al Carrito' : 'Sin Stock'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carrito Lateral (1 columna) */}
        <div className="bg-white p-5 rounded-lg shadow h-fit sticky top-6">
          <h2 className="text-lg font-bold border-b pb-3 mb-4">Carrito de Compras ({cart.length})</h2>
          {cart.length === 0 ? (
            <p className="text-sm text-slate-500">Tu carrito está vacío.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.product._id} className="flex justify-between items-center text-sm border-b pb-2">
                  <div>
                    <p className="font-semibold">{item.product.name}</p>
                    <p className="text-slate-500">{item.quantity} x ${item.product.price}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.product._id)} className="text-red-600 font-bold">X</button>
                </div>
              ))}
              <div className="pt-3 flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>${totalAmount}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loadingOrder}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded mt-3"
              >
                {loadingOrder ? 'Procesando...' : 'Confirmar Compra'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
