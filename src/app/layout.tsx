import type { Metadata, Viewport } from 'next';
import { CeroPlatformProvider } from '@/context/CeroPlatformContext';
import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cero Grados — El Ranking Más Chimba De Granizados En El Valle De Aburrá',
  description:
    'Votos reales con foto instantánea para encontrar los mejores granizados dulces y michelados de Medellín y el Valle de Aburrá.',
  icons: {
    icon: [
      { url: '/cero-grados-icon.ico', type: 'image/x-icon', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-64x64.png', type: 'image/png', sizes: '64x64' },
    ],
    shortcut: [{ url: '/cero-grados-icon.ico', type: 'image/x-icon' }],
    apple: [
      {
        url: '/apple-touch-icon-v2.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#050507',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-[#050507] text-[#F5F5F7] antialiased min-h-screen">
        <CeroPlatformProvider>{children}</CeroPlatformProvider>
      </body>
    </html>
  );
}
