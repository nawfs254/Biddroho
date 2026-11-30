import type { Metadata } from 'next';
import Script from 'next/script';
import { Bebas_Neue, Plus_Jakarta_Sans, Syne } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AudioPlayerBar from '@/components/AudioPlayerBar';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas-neue',
  display: 'swap',
});

const syne = Syne({
  weight: ['600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.biddroho.com'),
  title: {
    default: 'BIDDROHO | Best Emerging Heavy Rock Band of Bangladesh',
    template: '%s | BIDDROHO Official'
  },
  description: 'BIDDROHO is one of the premier heavy rock bands of Bangladesh. Founded in Dhaka in 2011, crafting anthemic Bengali rock, blistering riffs, and raw street rebellion. Stream official discography, concert tour dates, and booking.',
  keywords: [
    'best bands of bangladesh',
    'emerging bands of bangladesh',
    'top rock bands in bangladesh',
    'bangladeshi rock band',
    'heavy rock bangladesh',
    'bengali rock music',
    'bangla metal bands',
    'rock band dhaka',
    'BIDDROHO',
    'Biddroho Band',
    'Chhinno Prohor',
    'best bangladeshi rock bands 2026',
    'underground rock band bangladesh',
    'Srijon Tawsif Hossain',
    'Sayed Alvi Haque',
    'Mahir Sakib',
    'Zhasid Hasan Aurko',
    'Nawfs Ul Ahsun Arnob',
    'Yasin Ridoy',
    'Tanim Reza',
    'Mahi Karim Adifaah'
  ],
  authors: [{ name: 'BIDDROHO' }],
  creator: 'BIDDROHO',
  publisher: 'BIDDROHO Music',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.biddroho.com',
    siteName: 'BIDDROHO Official',
    title: 'BIDDROHO | Best Emerging Heavy Rock Band of Bangladesh',
    description: 'Unapologetic energy. Heavy guitars. Raw street rebellion. The official digital sanctuary of BIDDROHO — forged in Dhaka since 2011.',
    images: [
      {
        url: '/assets/hero_live.jpg',
        width: 1200,
        height: 630,
        alt: 'BIDDROHO Live in Concert'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BIDDROHO | Emerging Heavy Rock Band of Bangladesh',
    description: 'Official digital home of heavy rock band BIDDROHO.',
    images: ['/assets/hero_live.jpg']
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
    google: 'googleba93fe0fc7989131',
  },
  icons: {
    icon: [
      { url: '/assets/logo.png', type: 'image/png' },
      { url: '/icon.png', type: 'image/png' }
    ],
    shortcut: '/assets/logo.png',
    apple: '/assets/logo.png'
  }
};

import AppShell from '@/components/AppShell';
import UnavailablePage from '@/components/UnavailablePage';
import { isDatabaseConnected } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  name: 'BIDDROHO',
  alternateName: ['Biddroho Band', 'BIDDROHO Official', 'The Architects of Rebellion'],
  url: 'https://www.biddroho.com',
  logo: 'https://www.biddroho.com/assets/logo.png',
  image: 'https://www.biddroho.com/assets/hero_live.jpg',
  description:
    'One of the premier emerging heavy rock bands of Bangladesh. Founded in Dhaka in 2011, BIDDROHO creates raw, unapologetic Bengali heavy rock and metal with blistering guitar riffs and powerful stage performances.',
  foundingDate: '2011',
  foundingLocation: {
    '@type': 'City',
    name: 'Dhaka',
    addressCountry: 'Bangladesh',
  },
  genre: [
    'Heavy Rock',
    'Bangladeshi Rock',
    'Bengali Rock',
    'Alternative Metal',
    'Hard Rock',
  ],
  sameAs: [
    'https://www.facebook.com/biddroho',
    'https://www.youtube.com/@biddroho',
    'https://www.instagram.com/biddroho',
  ],
  member: [
    { '@type': 'Person', name: 'Srijon Tawsif Hossain', jobTitle: 'Lead Vocals & Founder' },
    { '@type': 'Person', name: 'Sayed Alvi Haque', jobTitle: 'Lead Guitars' },
    { '@type': 'Person', name: 'Mahir Sakib', jobTitle: 'Guitars' },
    { '@type': 'Person', name: 'Zhasid Hasan Aurko', jobTitle: 'Bass Guitars' },
    { '@type': 'Person', name: 'Nawfs Ul Ahsun Arnob', jobTitle: 'Keyboards & Synthesizers' },
    { '@type': 'Person', name: 'Yasin Ridoy', jobTitle: 'Drums' },
    { '@type': 'Person', name: 'Tanim Reza', jobTitle: 'Lyricist' },
    { '@type': 'Person', name: 'Mahi Karim Adifaah', jobTitle: 'Band Manager & PR Head' },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isConnected = await isDatabaseConnected();
  const gaId = process.env.NEXT_PUBLIC_GA_ID || 'GTM-5CS63SZ5';
  const isGtm = gaId.startsWith('GTM-');

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {gaId && (
          <>
            <Script
              src={
                isGtm
                  ? `https://www.googletagmanager.com/gtm.js?id=${gaId}`
                  : `https://www.googletagmanager.com/gtag/js?id=${gaId}`
              }
              strategy="afterInteractive"
            />
            <Script id="google-tag" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        )}
      </head>
      <body className={`${bebasNeue.variable} ${syne.variable} ${plusJakartaSans.variable}`} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {isConnected ? (
          <AppShell>{children}</AppShell>
        ) : (
          <UnavailablePage />
        )}
      </body>
    </html>
  );
}
