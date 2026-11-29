'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://proyecto-fullstack-inventario.onrender.com/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const { token } = useStore();

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data));
  }, [token]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Historial de Mis Pedidos</h1>
        <Link href="/" className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold">
          ← Seguir Comprando
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center text-slate-500">
          Aún no has realizado ningún pedido.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-5 rounded-lg shadow border-l-4 border-blue-600">
              <div className="flex justify-between items-center border-b pb-3 mb-3">
                <div>
                  <span className="text-xs text-slate-400">ID: {order._id}</span>
                  <p className="font-bold text-lg">Total Pagado: S/ {order.total}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-100 text-amber-800">
                  {order.status}
                </span>
              </div>
              <ul className="text-sm text-slate-600 space-y-1">
                {order.items.map((item: any, idx: number) => (
                  <li key={idx}>• {item.quantity}x {item.name} (S/ {item.price} c/u)</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
