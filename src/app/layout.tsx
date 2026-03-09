import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration'
import CookieConsent from '@/components/CookieConsent'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://suivie-dep.vercel.app'
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Budget Maroc - Suivi des dépenses personnelles',
    template: '%s | Budget Maroc',
  },
  description: 'Gérez votre budget au Maroc. Suivi des dépenses, export PDF/CSV pour dossier banque, location, bourse ou visa. Application gratuite et sécurisée.',
  keywords: [
    'budget maroc',
    'suivi dépenses maroc',
    'gestion budget personnel',
    'export pdf csv maroc',
    'dossier banque maroc',
    'application budget gratuite',
    'finances personnelles maroc',
    'suivi dépenses',
  ],
  manifest: '/manifest.json',
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  alternates: {
    canonical: siteUrl,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Budget Maroc',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    title: 'Budget Maroc 🇲🇦 — Suivi des dépenses + Export PDF/CSV',
    description:
      'Gérez vos finances personnelles au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa. 100% sécurisé.',
    siteName: 'Budget Maroc',
    locale: 'fr_MA',
    images: [{ url: '/icons/icon-512.png', width: 512, height: 512, alt: 'Budget Maroc' }],
  },
  twitter: {
    card: 'summary',
    title: 'Budget Maroc 🇲🇦 — Suivi des dépenses + Export PDF/CSV',
    description:
      'Gérez vos finances personnelles au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa.',
    images: ['/icons/icon-512.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#059669',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const adsensePublisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Budget Maroc',
    url: siteUrl,
    description: 'Application de suivi des dépenses personnelles pour le Maroc. Export PDF/CSV pour dossiers officiels.',
  }

  return (
    <html lang="fr">
      <head>
        {/* JSON-LD structured data for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Set Google consent defaults to denied before any ad scripts load.
            Google's CMP (option 2) will call gtag('consent','update',...) itself
            once the user makes a choice. */}
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              analytics_storage: 'denied',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 2000
            });
          `}
        </Script>
      </head>
      <body className="font-sans antialiased bg-white">
        <ServiceWorkerRegistration />
        <CookieConsent />
        {adsensePublisherId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsensePublisherId}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}
        {children}
      </body>
    </html>
  )
}
