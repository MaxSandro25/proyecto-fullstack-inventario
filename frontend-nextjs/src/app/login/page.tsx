'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { LogoMark, Wordmark } from '@/components/Logo';
import { apiFetch, type User } from '@/lib/api';

interface AuthResponse {
  token: string;
  user: User;
}

const inputCls =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/15';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useStore();
  const router = useRouter();

  const switchMode = () => {
    setIsRegister((v) => !v);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (isRegister) {
        await apiFetch('/auth/register', {
          method: 'POST',
          body: { name, email, password, role: 'cliente' },
        });
        setIsRegister(false);
        setPassword('');
        setNotice('Cuenta creada con éxito. Ahora inicia sesión con tu correo y contraseña.');
      } else {
        const data = await apiFetch<AuthResponse>('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        loginUser(data.user, data.token);
        router.push('/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-2">
      {/* Panel de marca */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-14 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(135deg, transparent 10%, #000 90%)',
            WebkitMaskImage: 'linear-gradient(135deg, transparent 10%, #000 90%)',
          }}
        />
        <div className="relative flex items-center gap-3">
          <LogoMark size={42} />
          <Wordmark className="text-2xl" />
        </div>

        <div className="relative">
          <h1 className="max-w-lg text-4xl font-extrabold leading-tight tracking-tight">
            Compra tecnología con el stock siempre actualizado.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
            Arma tu carrito, confirma tu pedido en soles y sigue su estado desde tu cuenta.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-slate-200">
            {['Disponibilidad de cada producto en tiempo real', 'Carrito lateral que te acompaña en toda la tienda', 'Historial de pedidos con su estado'].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">© 2026 NEXUS STORE</p>
      </aside>

      {/* Formulario */}
      <main className="flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5 sm:p-9">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <LogoMark size={34} />
            <span className="text-lg font-extrabold text-slate-900">NEXUS STORE</span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}
          </h2>
          <p className="mb-6 mt-1 text-sm text-slate-500">
            {isRegister ? 'Regístrate para hacer pedidos en línea.' : 'Accede para confirmar compras y ver tus pedidos.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <label className="block text-sm font-bold text-slate-700">
                Nombre completo
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Carlos Mendoza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
              </label>
            )}
            <label className="block text-sm font-bold text-slate-700">
              Correo electrónico
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="cliente@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Contraseña
              <input
                type="password"
                required
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </label>

            {notice && (
              <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                {notice}
              </div>
            )}
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {loading && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
                Conectando con el servidor. La primera consulta puede tardar hasta un minuto.
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <span className="size-4 animate-spin rounded-full border-2 border-white border-r-transparent" />}
              {loading ? 'Procesando...' : isRegister ? 'Crear cuenta' : 'Ingresar a la tienda'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {isRegister ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button type="button" onClick={switchMode} className="font-bold text-blue-600 hover:underline">
              {isRegister ? 'Inicia sesión' : 'Regístrate gratis'}
            </button>
          </p>

          <div className="mt-4 border-t border-slate-100 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-slate-500 transition hover:text-blue-600">
              ← Volver al catálogo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
