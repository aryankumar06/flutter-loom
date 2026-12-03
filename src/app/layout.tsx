import type { Metadata } from 'next';
import { DM_Mono, DM_Sans, Outfit } from 'next/font/google';
import { siteConfig } from '@/lib/config/site';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import '@/index.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['200', '400', '500', '600', '700'],
  variable: '--font-outfit',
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
        url: '/r/files/inbox-screen/1.0.0/preview.png',
        width: 1280,
        height: 800,
        alt: 'Flutter Loom UI component registry preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: ['/r/files/inbox-screen/1.0.0/preview.png'],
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
