'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://onrender.com';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const { token, user, logoutUser } = useStore();

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setOrders(data));
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-slate-900 text-white px-6 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-lg">N</div>
            <span className="text-xl font-bold">NEXUS <span className="text-blue-400">STORE</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">← Volver al Catálogo</Link>
            {user && <button onClick={logoutUser} className="bg-red-600 px-3.5 py-2 rounded-lg text-sm">Salir</button>}
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Historial de Mis Pedidos</h1>
        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center text-slate-500">
            Aún no has realizado ningún pedido.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-blue-600">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-3">
                  <div>
                    <span className="text-xs font-mono text-slate-400">ORDEN #{order._id.slice(0, 8).toUpperCase()}</span>
                    <p className="font-extrabold text-xl text-slate-900 mt-0.5">Total Pagado: S/ {order.total}</p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase bg-amber-100 text-amber-800">
                    {order.status}
                  </span>
                </div>
                <ul className="text-sm text-slate-600 space-y-1.5">
                  {order.items.map((item: any, idx: number) => (
                    <li key={idx}>• <strong>{item.quantity}x</strong> {item.name} (S/ {item.price} c/u)</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
