import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration'

export const metadata: Metadata = {
  title: 'Budget Maroc - Suivi des dépenses',
  description: 'Gérez votre budget au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa.',
  manifest: '/manifest.json',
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
      <body className="font-sans antialiased">
        <ServiceWorkerRegistration />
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
