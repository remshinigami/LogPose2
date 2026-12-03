import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { AppProvider } from './providers';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LogPose - One Piece Community Platform',
  description: 'A One Piece themed community platform with Index, Forum, and Profiles',
  keywords: ['One Piece', 'community', 'forum', 'torrents', 'anime', 'manga'],
  authors: [{ name: 'LogPose' }],
  openGraph: {
    title: 'LogPose',
    description: 'One Piece Community Platform',
    type: 'website',
    locale: 'en_US',
    siteName: 'LogPose',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LogPose',
    description: 'One Piece Community Platform',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#F8F9FA',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <AppProvider>
          <Navbar locale="en" user={null} onLanguageChange={() => {}} />
          <main className="flex-1 pt-16">
            {children}
          </main>
          <Footer locale="en" />
        </AppProvider>
      </body>
    </html>
  );
}