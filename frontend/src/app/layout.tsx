import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { ToastProvider } from '@/components/providers/toast-provider';

const inter = localFont({
  src: './fonts/Inter-latin.woff2',
  variable: '--font-inter',
  weight: '300 600',
  display: 'swap',
});

const playfair = localFont({
  src: [
    {
      path: './fonts/PlayfairDisplay-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
    {
      path: './fonts/PlayfairDisplay-italic-latin.woff2',
      weight: '400 700',
      style: 'italic',
    },
  ],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Georgina Atelier | Vestidos y accesorios',
    template: '%s | Georgina Atelier',
  },
  description:
    'Boutique de vestidos y accesorios femeninos. Encuentra tu look ideal y pide por WhatsApp.',
  icons: {
    icon: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#FFF7F9',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${playfair.variable}`}
    >
      <body className="min-h-screen antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
