import React from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Space_Grotesk, Work_Sans } from 'next/font/google';

const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import PublicChrome from '@/components/common/PublicChrome';
import ScrollRevealHook from '@/components/common/ScrollRevealHook';
import OrganizationSchema from '@/components/seo/OrganizationSchema';
import WebSiteSchema from '@/components/seo/WebSiteSchema';
import '../styles/index.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#1D9689',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://aplictsolutions.com'),
  title: {
    default: 'Aplict Solutions | Transform Technical Debt Into Competitive Advantage',
    template: '%s | Aplict Solutions',
  },
  description:
    'Custom software development agency specializing in AI, Analytics & BI, Application Development, and Automation. Open source technologies for Performance Optimization, Digital Transformation, and Legacy Modernization.',
  keywords: [
    'Custom Software Development',
    'Artificial Intelligence',
    'Analytics & Business Intelligence',
    'Application Development',
    'Automation',
    'Legacy Modernization',
    'Digital Transformation',
    'Performance Optimization',
    'Open Source Technologies',
  ],
  authors: [{ name: 'Aplict Solutions' }],
  creator: 'Aplict Solutions',
  publisher: 'Aplict Solutions',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    types: {
      'application/rss+xml': [
        {
          url: '/rss.xml',
          title: 'The Blueprint — Aplict Solutions RSS Feed'
        }
      ]
    }
  },
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon' }
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://aplictsolutions.com',
    siteName: 'Aplict Solutions',
    title: 'Aplict Solutions | Transform Technical Debt Into Competitive Advantage',
    description: 'Custom software development with AI, Analytics & BI, Application Development, and Automation. Open source technologies for business transformation.',
    images: [
      {
        url: 'https://aplictsolutions.com/logo.png',
        width: 1200,
        height: 630,
        alt: 'Aplict Solutions - Custom Software Development',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aplict Solutions | Transform Technical Debt Into Competitive Advantage',
    description: 'Custom software development with AI, Analytics & BI, Application Development, and Automation. Open source technologies for business transformation.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your verification codes here when available
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${workSans.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-8N79TT4KE8"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-8N79TT4KE8');
          `}
        </Script>
        <OrganizationSchema />
        <WebSiteSchema />
        <PublicChrome><Header /></PublicChrome>
        {children}
        <PublicChrome><Footer /></PublicChrome>
        <ScrollRevealHook />

        {/* <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Faplictsol9676back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.16" /> */}
        {/* <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.2" /> */}
      </body>
    </html>
  );
}
