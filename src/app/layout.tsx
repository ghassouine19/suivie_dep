import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration'
import CookieConsent from '@/components/CookieConsent'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://suivie-dep.vercel.app'),
  title: 'Budget Maroc - Suivi des dépenses',
  description: 'Gérez votre budget au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa.',
  manifest: '/manifest.json',
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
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
    title: 'Budget Maroc 🇲🇦 — Suivi des dépenses + Export PDF/CSV',
    description:
      'Gérez vos finances personnelles au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa. 100% sécurisé.',
    siteName: 'Budget Maroc',
    images: [{ url: '/icons/icon-512.png', width: 512, height: 512, alt: 'Budget Maroc' }],
  },
  twitter: {
    card: 'summary',
    title: 'Budget Maroc 🇲🇦 — Suivi des dépenses + Export PDF/CSV',
    description:
      'Gérez vos finances personnelles au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa.',
    images: ['/icons/icon-512.png'],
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

  return (
    <html lang="fr">
      <head>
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
      <body className="font-sans antialiased">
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
