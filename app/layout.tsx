import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ece5de' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1410' },
  ],
};

export const metadata: Metadata = {
  title: 'MindCheck',
  description: 'Daily mental wellness check-ins, mood tracking, and mindfulness games.',
  applicationName: 'MindCheck',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'MindCheck',
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    title: 'MindCheck',
    description: 'Daily mental wellness check-ins, mood tracking, and mindfulness games.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MindCheck',
    description: 'Daily mental wellness check-ins, mood tracking, and mindfulness games.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#ece5de] text-[#8d654c] dark:bg-[#1a1410] dark:text-[#ece5de] min-h-screen antialiased"
      >
        {children}
      </body>
    </html>
  );
}
