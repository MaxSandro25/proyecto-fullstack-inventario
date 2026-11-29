'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { LogoMark } from '@/components/Logo';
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
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex items-center gap-2.5">
            <LogoMark size={34} />
            <span className="text-xl font-extrabold text-slate-900">
              NEXUS <span className="text-blue-600">STORE</span>
            </span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {isRegister ? 'Registro de Cliente' : 'Iniciar Sesión'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {isRegister ? 'Completa tus datos para crear una cuenta.' : 'Ingresa tu correo y contraseña para continuar.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <label className="block text-sm font-semibold text-slate-700">
              Nombre completo
              <input
                type="text"
                required
                autoComplete="name"
                placeholder="Ej: Carlos Mendoza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
            </label>
          )}
          <label className="block text-sm font-semibold text-slate-700">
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
          <label className="block text-sm font-semibold text-slate-700">
            Contraseña
            <input
              type="password"
              required
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </label>

          {notice && (
            <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              {notice}
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <span className="size-4 animate-spin rounded-full border-2 border-white border-r-transparent" />}
            {loading ? 'Procesando...' : isRegister ? 'Crear cuenta' : 'Ingresar'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          {isRegister ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <button type="button" onClick={switchMode} className="font-bold text-blue-600 hover:underline">
            {isRegister ? 'Inicia sesión' : 'Regístrate gratis'}
          </button>
        </p>

        <div className="mt-4 border-t border-slate-100 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-slate-500 transition hover:text-blue-600">
            ← Volver al catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
