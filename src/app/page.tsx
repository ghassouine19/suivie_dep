import Link from 'next/link'
import type { Metadata } from 'next'
import InstallPwaButton from '@/components/InstallPwaButton'
import AdBanner from '@/components/AdBanner'

import Script from "next/script";

export const metadata: Metadata = {
  title: 'Budget Maroc - Suivi des dépenses + Export PDF/CSV',
  description:
    'Gérez vos finances personnelles au Maroc. Suivi des dépenses, export PDF/CSV pour dossier banque, location, bourse ou visa. Application gratuite, sécurisée et disponible sur mobile.',
  alternates: {
    canonical: 'https://suivie-dep.vercel.app',
  },
}

export default function LandingPage() {
  const adSlotLanding = process.env.NEXT_PUBLIC_AD_SLOT_LANDING ?? ''
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🇲🇦</span>
            <span className="font-bold text-xl text-emerald-700">Budget Maroc</span>
          </div>
          <div className="flex items-center gap-3">
            <InstallPwaButton />
            <Link href="/login" className="px-4 py-2 text-emerald-700 hover:text-emerald-900 font-medium">
              Connexion
            </Link>
            <Link href="/register" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">
              Commencer
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span>🇲🇦</span> Conçu pour le Maroc
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Budget Maroc
          <span className="block text-emerald-600 mt-2">Suivi + Export PDF/CSV</span>
        </h1>
        <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto">
          Gérez vos finances personnelles avec un outil adapté au Maroc.
          Exportez vos relevés pour votre <strong>dossier banque, location, bourse ou visa</strong>.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <Link href="/register" className="px-8 py-4 bg-emerald-600 text-white rounded-xl text-lg font-semibold hover:bg-emerald-700 shadow-lg">
            Créer mon compte gratuit
          </Link>
          <Link href="/login" className="px-8 py-4 bg-white text-emerald-700 rounded-xl text-lg font-semibold border-2 border-emerald-600 hover:bg-emerald-50">
            Se connecter
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left mt-16">
          {[
            { icon: '📊', title: 'Tableau de bord', desc: 'Vue mensuelle et hebdomadaire de vos dépenses avec graphiques interactifs.' },
            { icon: '📄', title: 'Export PDF/CSV', desc: 'Générez un "Résumé du mois" au format PDF ou CSV pour vos dossiers officiels.' },
            { icon: '💰', title: 'Budgets', desc: 'Définissez des limites par catégorie et suivez votre progression en temps réel.' },
            { icon: '📱', title: 'Import SMS', desc: 'Collez vos SMS bancaires pour créer automatiquement vos transactions.' },
            { icon: '🏷️', title: 'Catégories Maroc', desc: 'Crédit, Recharge, Café, Transport, Scolarité et bien plus encore.' },
            { icon: '🔒', title: 'Sécurisé', desc: 'Vos données sont privées et sécurisées avec Supabase Row Level Security.' },
          ].map((feature) => (
            <div key={feature.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mobile App Section */}
      <section className="bg-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <span>📱</span> Application Mobile
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Installez Budget Maroc sur votre téléphone
          </h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Budget Maroc fonctionne comme une vraie application mobile — disponible directement
            depuis votre navigateur ou bientôt sur le Play Store.
          </p>

          {/* Play Store badge */}
          <div className="inline-flex items-center gap-3 bg-black text-white px-5 py-3 rounded-xl mb-10 opacity-60 cursor-not-allowed select-none" title="Bientôt disponible">
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
              <path d="M3.18 23.76a2 2 0 0 0 2.08-.22l11.65-6.73-2.52-2.52-11.21 9.47zm-1.18-20.7v17.88c0 .51.15.97.42 1.34L13.41 12 2.42 1.72A2 2 0 0 0 2 3.06zM20.5 10.4l-2.8-1.62-2.83 2.83 2.83 2.83 2.82-1.63a2 2 0 0 0 0-3.41zM5.26.46a2 2 0 0 0-2.08-.22L14.4 9.71l2.52-2.52L5.26.46z"/>
            </svg>
            <div className="text-left">
              <div className="text-xs leading-none mb-0.5">Bientôt disponible sur</div>
              <div className="text-base font-semibold leading-none">Google Play</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            {/* Android */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl p-6 border border-emerald-200">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">🤖</span>
                <h3 className="text-xl font-bold text-gray-900">Android (Chrome)</h3>
              </div>
              <ol className="space-y-3 text-gray-700">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                  <span>Ouvrez le site dans <strong>Chrome</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                  <span>Appuyez sur le bouton <strong>&ldquo;📲 Installer l&apos;app&rdquo;</strong> dans le menu en haut</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                  <span>Confirmez l&apos;installation → l&apos;icône apparaît sur votre écran d&apos;accueil</span>
                </li>
              </ol>
            </div>
            {/* iOS */}
            <div className="bg-gradient-to-br from-blue-50 to-sky-100 rounded-2xl p-6 border border-blue-200">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">🍎</span>
                <h3 className="text-xl font-bold text-gray-900">iPhone / iPad (Safari)</h3>
              </div>
              <ol className="space-y-3 text-gray-700">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                  <span>Ouvrez le site dans <strong>Safari</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                  <span>Appuyez sur l&apos;icône <strong>Partager</strong> <span className="inline-block">⬆️</span> en bas</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                  <span>Sélectionnez <strong>&ldquo;Sur l&apos;écran d&apos;accueil&rdquo;</strong> et confirmez</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Ad Banner between installation and pricing sections */}
      <section className="max-w-4xl mx-auto px-4 py-4">
        {/*<AdBanner
          //adSlot={adSlotLanding}
          //adFormat="horizontal"
          //fullWidthResponsive
          //className="w-full"
        /> */}
        <div id="container-2b31b04b751c2c443a542fffe3c0e259"></div>

        <Script
            src="https://pl28923175.effectivegatecpm.com/2b31b04b751c2c443a542fffe3c0e259/invoke.js"
            strategy="afterInteractive"
        />
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <span>💎</span> Tarifs
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple et transparent</h2>
          <p className="text-gray-600 mb-12">Commencez gratuitement. Passez en Pro pour plus de fonctionnalités.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-left">
              <div className="mb-6">
                <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Gratuit</span>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-4xl font-bold text-gray-900">0</span>
                  <span className="text-gray-500">MAD / mois</span>
                </div>
                <p className="text-gray-600 mt-2 text-sm">Pour gérer vos finances personnelles</p>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Transactions illimitées',
                  'Catégories personnalisées',
                  'Tableau de bord + graphiques',
                  'Export CSV et PDF',
                  'Import SMS bancaires',
                  'Budgets mensuels',
                  'Application mobile (PWA)',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                    <span className="text-emerald-500 font-bold">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="block w-full text-center py-3 px-6 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
              >
                Commencer gratuitement
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-emerald-600 rounded-2xl p-8 shadow-lg text-left relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                Bientôt disponible
              </div>
              <div className="mb-6">
                <span className="text-sm font-semibold text-emerald-200 uppercase tracking-wide">Pro</span>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-4xl font-bold text-white">39</span>
                  <span className="text-emerald-200">MAD / mois</span>
                </div>
                <p className="text-emerald-100 mt-2 text-sm">Pour les particuliers et petits commerçants</p>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Tout le plan Gratuit',
                  'Hébergement géré (aucune config)',
                  'Sauvegarde automatique quotidienne',
                  'Support prioritaire par WhatsApp',
                  'Rapports avancés multi-mois',
                  'Partage familial (jusqu\'à 3 membres)',
                  'Mises à jour en avant-première',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-white">
                    <span className="text-yellow-300 font-bold">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:ghassouine19abdou@gmail.com?subject=Intéressé par le Plan Pro"
                className="block w-full text-center py-3 px-6 bg-white text-emerald-700 rounded-xl font-semibold hover:bg-emerald-50 transition-colors"
              >
                Être notifié au lancement
              </a>
            </div>
          </div>

          {/* Support note */}
          <p className="mt-10 text-gray-600 text-sm">
            Vous aimez Budget Maroc ?{' '}
            <a
              href="https://buymeacoffee.com/ghassouine19"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 font-semibold hover:underline"
            >
              ☕ Soutenez le développement
            </a>{' '}
            — même 10 MAD aide beaucoup !
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3">
          <Link href="/a-propos" className="hover:text-emerald-700 hover:underline">À propos</Link>
          <Link href="/aide" className="hover:text-emerald-700 hover:underline">Aide & FAQ</Link>
          <Link href="/politique-de-confidentialite" className="hover:text-emerald-700 hover:underline">Politique de confidentialité</Link>
          <a href="mailto:ghassouine19abdou@gmail.com" className="hover:text-emerald-700 hover:underline">Contact</a>
          <a href="https://buymeacoffee.com/ghassouine19" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-700 hover:underline">☕ Support</a>
        </div>
        <p>© {new Date().getFullYear()} Budget Maroc. Tous droits réservés.</p>
        <p className="mt-1 text-xs text-gray-400">Développé par Ghassouine Abderrahmane</p>
      </footer>

      {/* JSON-LD structured data for the app */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Budget Maroc',
            url: 'https://suivie-dep.vercel.app',
            description:
              'Application de suivi des dépenses personnelles pour le Maroc. Export PDF/CSV pour dossiers banque, location, bourse ou visa.',
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Web, Android, iOS',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'MAD',
            },
            author: {
              '@type': 'Person',
              name: 'Ghassouine Abderrahmane',
            },
            inLanguage: 'fr',
          }),
        }}
      />

    </div>
  )
}
