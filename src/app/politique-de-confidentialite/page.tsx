import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Politique de confidentialité — Budget Maroc',
  description:
    'Politique de confidentialité de Budget Maroc : comment nous collectons, utilisons et protégeons vos données personnelles et financières.',
}

export default function PolitiqueConfidentialitePage() {
  const lastUpdated = '9 mars 2026'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🇲🇦</span>
            <span className="font-bold text-xl text-emerald-700">Budget Maroc</span>
          </Link>
          <div className="flex items-center gap-3">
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
      <section className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span>🔒</span> Confidentialité
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Politique de confidentialité</h1>
        <p className="text-gray-500 text-sm">Dernière mise à jour : {lastUpdated}</p>
      </section>

      {/* Content */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 prose prose-gray max-w-none">

          <h2 className="text-xl font-bold text-gray-900 mt-0 mb-3">1. Introduction</h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            Bienvenue sur Budget Maroc. Nous attachons une grande importance à la protection de vos données
            personnelles. La présente politique de confidentialité explique comment nous collectons, utilisons,
            stockons et protégeons vos informations lorsque vous utilisez notre application de gestion budgétaire.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">2. Données collectées</h2>
          <p className="text-gray-600 leading-relaxed mb-3">Nous collectons uniquement les données strictement nécessaires au fonctionnement de l&apos;application :</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li><strong>Données d&apos;identification :</strong> adresse e-mail et mot de passe (hashé) utilisés pour créer votre compte.</li>
            <li><strong>Données financières :</strong> transactions (montant, date, catégorie, description), budgets, catégories, transactions récurrentes et objectifs d&apos;épargne que vous saisissez vous-même.</li>
            <li><strong>Données d&apos;utilisation :</strong> logs techniques anonymes pour détecter les erreurs et améliorer les performances (sans identification personnelle).</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mb-6">
            Nous ne collectons <strong>pas</strong> de données de localisation, d&apos;accès aux contacts, de numéros
            de téléphone ni d&apos;informations bancaires sensibles (numéros de carte, IBAN, etc.).
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">3. Utilisation des données</h2>
          <p className="text-gray-600 leading-relaxed mb-3">Vos données sont utilisées exclusivement pour :</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Vous fournir les services de Budget Maroc (tableau de bord, exports, budgets, import SMS).</li>
            <li>Sécuriser votre accès à votre compte personnel.</li>
            <li>Améliorer les fonctionnalités de l&apos;application.</li>
            <li>Répondre à vos demandes de support.</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mb-6">
            Nous n&apos;utilisons <strong>jamais</strong> vos données financières à des fins publicitaires ciblées,
            d&apos;analyse de marché ou de revente à des tiers.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">4. Stockage et sécurité</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Vos données sont hébergées sur <strong>Supabase</strong>, une plateforme cloud conforme au RGPD,
            dont les serveurs sont situés dans l&apos;Union Européenne.
          </p>
          <p className="text-gray-600 leading-relaxed mb-4">
            Nous appliquons la politique de <strong>Row Level Security (RLS)</strong> de Supabase, ce qui signifie
            que chaque utilisateur ne peut voir et modifier que ses propres données — il est techniquement
            impossible pour un autre utilisateur ou même un administrateur de base de données d&apos;accéder
            à vos informations.
          </p>
          <p className="text-gray-600 leading-relaxed mb-6">
            Toutes les communications entre votre navigateur et nos serveurs sont chiffrées via <strong>HTTPS/TLS</strong>.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">5. Partage des données</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Nous ne vendons, ne louons et ne partageons pas vos données personnelles avec des tiers, sauf dans
            les cas suivants :
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li><strong>Prestataires techniques :</strong> Supabase (hébergement et base de données), Vercel (déploiement de l&apos;application). Ces prestataires n&apos;utilisent vos données qu&apos;en notre nom et conformément à nos instructions.</li>
            <li><strong>Obligations légales :</strong> si la loi marocaine ou une décision de justice l&apos;exige.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-3">6. Publicité Google AdSense</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Budget Maroc affiche des publicités Google AdSense pour financer le développement de l&apos;application.
            Google peut utiliser des cookies pour diffuser des annonces pertinentes selon votre navigation générale
            sur internet.
          </p>
          <p className="text-gray-600 leading-relaxed mb-6">
            Conformément au <strong>Règlement sur le consentement des utilisateurs de l&apos;UE</strong>, nous avons
            désactivé par défaut le stockage publicitaire et le ciblage personnalisé. Vous pouvez consulter la
            politique de confidentialité de Google à l&apos;adresse{' '}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
              policies.google.com/privacy
            </a>.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">7. Vos droits</h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            Conformément au RGPD et à la <strong>loi marocaine n° 09-08 relative à la protection des personnes physiques
            à l&apos;égard du traitement des données à caractère personnel</strong>, vous disposez des droits suivants :
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li><strong>Droit d&apos;accès :</strong> vous pouvez demander une copie de toutes les données que nous détenons sur vous.</li>
            <li><strong>Droit de rectification :</strong> vous pouvez corriger vos données directement depuis l&apos;application.</li>
            <li><strong>Droit à l&apos;effacement :</strong> vous pouvez demander la suppression complète de votre compte et de toutes vos données.</li>
            <li><strong>Droit à la portabilité :</strong> vous pouvez exporter vos données en CSV à tout moment depuis la section « Exports ».</li>
            <li><strong>Droit d&apos;opposition :</strong> vous pouvez vous opposer à certains traitements en nous contactant.</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mb-6">
            Pour exercer ces droits, contactez-nous à{' '}
            <a href="mailto:ghassouine19abdou@gmail.com" className="text-emerald-600 hover:underline">ghassouine19abdou@gmail.com</a>.
            Nous répondons dans un délai maximum de 30 jours.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">8. Cookies</h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            Budget Maroc utilise des cookies techniques indispensables au fonctionnement de l&apos;authentification
            (session utilisateur). Nous utilisons également des cookies de Google AdSense pour la diffusion
            d&apos;annonces. Vous pouvez désactiver les cookies dans les paramètres de votre navigateur,
            mais certaines fonctionnalités de l&apos;application pourraient ne plus fonctionner correctement.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">9. Modifications de cette politique</h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            Nous pouvons mettre à jour cette politique de confidentialité à tout moment. En cas de modification
            substantielle, nous vous informerons par e-mail ou par une notification dans l&apos;application.
            La date de « Dernière mise à jour » en haut de cette page indique la version en vigueur.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-3">10. Contact</h2>
          <p className="text-gray-600 leading-relaxed">
            Pour toute question relative à cette politique de confidentialité ou au traitement de vos données,
            contactez-nous à :{' '}
            <a href="mailto:ghassouine19abdou@gmail.com" className="text-emerald-600 hover:underline">
              ghassouine19abdou@gmail.com
            </a>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3">
          <Link href="/" className="hover:text-emerald-700 hover:underline">Accueil</Link>
          <Link href="/a-propos" className="hover:text-emerald-700 hover:underline">À propos</Link>
          <Link href="/aide" className="hover:text-emerald-700 hover:underline">Aide & FAQ</Link>
          <Link href="/politique-de-confidentialite" className="hover:text-emerald-700 hover:underline">Politique de confidentialité</Link>
          <a href="mailto:ghassouine19abdou@gmail.com" className="hover:text-emerald-700 hover:underline">Contact</a>
        </div>
        <p>© {new Date().getFullYear()} Budget Maroc. Tous droits réservés.</p>
        <p className="mt-1 text-xs text-gray-400">Développé par Ghassouine Abderrahmane</p>
      </footer>
    </div>
  )
}
