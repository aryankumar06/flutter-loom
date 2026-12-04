import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { siteConfig } from '@/lib/config/site';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import '@/index.css';

const dmSans = localFont({
  src: [
    {
      path: '../fonts/dm-sans-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
});

const dmMono = localFont({
  src: [
    {
      path: '../fonts/dm-mono-400-latin.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../fonts/dm-mono-500-latin.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-dm-mono',
  display: 'swap',
});

const outfit = localFont({
  src: [
    {
      path: '../fonts/outfit-latin.woff2',
      weight: '200 700',
      style: 'normal',
    },
  ],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    'Flutter',
    'Flutter UI',
    'Flutter components',
    'Dart registry',
    'Flutter Loom',
    'flutter_loom_cli',
    'Material 3 widgets',
  ],
  authors: [{ name: siteConfig.creator, url: 'https://github.com/aryankumar06' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: 'website',
    images: [
      {
        url: '/og-hero.jpg',
        width: 1024,
        height: 640,
        alt: 'Flutter Loom — Open-source Flutter component registry hero preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: ['/og-hero.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmMono.variable} ${outfit.variable}`}>
      <body>
        <ThemeProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
