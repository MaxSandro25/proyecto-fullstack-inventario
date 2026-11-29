import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';

export const metadata: Metadata = {
  title: 'NEXUS STORE | Catálogo y pedidos en línea',
  description: 'Tienda de tecnología con stock en tiempo real, carrito de compras y seguimiento de pedidos.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-700 antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
