'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

const API_URL = 'https://proyecto-fullstack-inventario.onrender.com/api';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { loginUser } = useStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    const body = isRegister ? { name, email, password, role: 'cliente' } : { email, password };

    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.message || 'Ocurrió un error');
      return;
    }

    if (isRegister) {
      alert('¡Cuenta creada con éxito! Ahora inicia sesión.');
      setIsRegister(false);
    } else {
      loginUser(data.user, data.token);
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Banner Izquierdo */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-14">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-xl shadow-lg">
            N
          </div>
          <span className="text-2xl font-bold tracking-tight">
            NEXUS <span className="text-blue-400">STORE</span>
          </span>
        </div>

        <div>
          <span className="bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full">
            PORTAL OFICIAL DE CLIENTES
          </span>
          <h1 className="text-4xl font-bold mt-5 leading-tight">
            Tecnología empresarial y equipamiento al instante.
          </h1>
          <p className="text-slate-300 mt-4 text-base max-w-md leading-relaxed">
            Consulta disponibilidad en tiempo real, arma tu orden de compra y haz seguimiento de tus pedidos desde cualquier lugar.
          </p>
        </div>

        <p className="text-xs text-slate-400">
          © 2026 Nexus Store • Plataforma Conectada a MongoDB Atlas
        </p>
      </div>

      {/* Formulario Derecho */}
      <div className="flex items-center justify-center p-6 bg-slate-50">
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-lg border border-slate-100 w-full max-w-md">
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
            <span className="font-bold text-lg">NEXUS STORE</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            {isRegister ? 'Crear Cuenta Nueva' : 'Iniciar Sesión'}
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            {isRegister ? 'Regístrate para realizar pedidos en línea' : 'Accede a tu cuenta para gestionar tus compras'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-semibold text-slate-700">Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Carlos Mendoza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-700">Correo Electrónico</label>
              <input
                type="email"
                required
                placeholder="cliente@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Contraseña</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition"
            >
              {isRegister ? 'Registrarme Ahora' : 'Ingresar a la Tienda →'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            {isRegister ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button onClick={() => setIsRegister(!isRegister)} className="text-blue-600 font-semibold hover:underline">
              {isRegister ? 'Inicia sesión' : 'Regístrate gratis'}
            </button>
          </p>

          <div className="text-center mt-4 pt-4 border-t border-slate-100">
            <Link href="/" className="text-xs font-medium text-slate-500 hover:text-blue-600">
              ← Volver al catálogo de productos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
