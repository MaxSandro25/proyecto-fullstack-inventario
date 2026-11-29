import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';

export const metadata: Metadata = {
  title: 'TechStore | Portal de Ventas y Pedidos',
  description: 'Plataforma de clientes conectada a MongoDB y Node.js',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-50 text-slate-800">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
