import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Aide & FAQ — Budget Maroc',
  description:
    'Toutes les réponses à vos questions sur Budget Maroc : comment gérer votre budget, exporter vos relevés, importer vos SMS bancaires et bien plus.',
}

const faqs = [
  {
    question: 'Qu\'est-ce que Budget Maroc ?',
    answer:
      'Budget Maroc est une application web gratuite de gestion des finances personnelles, conçue spécialement pour les Marocains. Elle vous permet de suivre vos dépenses et revenus, de fixer des budgets par catégorie, d\'exporter vos relevés en PDF ou CSV (pour un dossier banque, location ou visa) et même d\'importer automatiquement vos transactions depuis vos SMS bancaires.',
  },
  {
    question: 'Comment créer mon compte ?',
    answer:
      'Cliquez sur « Créer mon compte gratuit » depuis la page d\'accueil. Saisissez votre adresse e-mail et un mot de passe sécurisé. Vous recevrez un lien de confirmation par e-mail. Une fois confirmé, vous accédez directement à votre tableau de bord.',
  },
  {
    question: 'Comment ajouter une transaction ?',
    answer:
      'Dans le menu « Transactions », cliquez sur le bouton « + Nouvelle transaction ». Renseignez le montant (en MAD), la catégorie (Alimentation, Transport, Logement…), la date et une description optionnelle. Vous pouvez aussi ajouter des transactions en masse en collant vos SMS bancaires dans la section « Import SMS ».',
  },
  {
    question: 'Comment fonctionne l\'import SMS bancaire ?',
    answer:
      'Copiez le texte de vos SMS reçus de votre banque (CIH, Attijariwafa, BMCE, Banque Populaire, etc.) et collez-les dans la zone de texte de la page « Import SMS ». L\'application analyse automatiquement les montants, dates et descriptions, puis crée les transactions correspondantes dans votre compte en quelques secondes.',
  },
  {
    question: 'Comment exporter mes données en PDF ou CSV ?',
    answer:
      'Allez dans la section « Exports ». Sélectionnez la période souhaitée (mois, trimestre…) et le format (PDF ou CSV). Le PDF génère un résumé mensuel soigné, idéal pour un dossier banque, une demande de location ou un dossier visa. Le CSV permet d\'importer vos données dans Excel ou Google Sheets pour une analyse approfondie.',
  },
  {
    question: 'Mes données sont-elles sécurisées ?',
    answer:
      'Oui. Toutes vos données sont stockées sur Supabase, une plateforme cloud sécurisée et conforme au RGPD. La fonctionnalité « Row Level Security » garantit que seul vous pouvez accéder à vos propres données — même les administrateurs de la base de données ne peuvent pas voir vos informations personnelles. Les connexions sont chiffrées en HTTPS.',
  },
  {
    question: 'Qu\'est-ce qu\'un budget par catégorie ?',
    answer:
      'Un budget par catégorie vous permet de fixer une limite de dépenses mensuelle pour chaque poste (ex : 1 500 MAD pour l\'alimentation, 800 MAD pour le transport). Le tableau de bord affiche en temps réel votre progression et vous alerte quand vous approchez ou dépassez votre plafond, pour que vous gardiez le contrôle de vos finances.',
  },
  {
    question: 'L\'application est-elle disponible sur mobile ?',
    answer:
      'Budget Maroc est une Progressive Web App (PWA) : elle fonctionne directement dans votre navigateur mobile et peut être installée sur votre écran d\'accueil comme une vraie application. Sur Android, ouvrez le site dans Chrome et appuyez sur « Ajouter à l\'écran d\'accueil ». Sur iPhone, ouvrez Safari, appuyez sur l\'icône Partager, puis « Sur l\'écran d\'accueil ».',
  },
  {
    question: 'Quelles banques marocaines sont supportées pour l\'import SMS ?',
    answer:
      'L\'import SMS fonctionne avec les SMS de la majorité des banques marocaines : Attijariwafa Bank, Banque Populaire, BMCE Bank (Bank of Africa), CIH Bank, Société Générale Maroc, BMCI, Crédit Agricole du Maroc, et bien d\'autres. Si le format de votre banque n\'est pas reconnu, contactez-nous pour qu\'on l\'ajoute.',
  },
  {
    question: 'L\'application est-elle vraiment gratuite ?',
    answer:
      'Oui, l\'ensemble des fonctionnalités (transactions illimitées, exports, import SMS, budgets, graphiques) est entièrement gratuit. Un plan Pro est en préparation pour les utilisateurs souhaitant un hébergement géré, une sauvegarde automatique et un support prioritaire par WhatsApp.',
  },
  {
    question: 'Comment contacter le support ?',
    answer:
      'Pour toute question ou problème, envoyez-nous un e-mail à ghassouine19abdou@gmail.com. Nous répondons généralement dans les 24 à 48 heures. Pour les abonnés Pro (à venir), le support sera disponible directement par WhatsApp.',
  },
  {
    question: 'Comment supprimer mon compte ?',
    answer:
      'Pour supprimer votre compte et toutes vos données, envoyez une demande à ghassouine19abdou@gmail.com avec votre adresse e-mail. Conformément au RGPD, nous traiterons votre demande dans un délai de 30 jours et supprimerons définitivement toutes vos données de nos serveurs.',
  },
]

export default function AidePage() {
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
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span>❓</span> Centre d&apos;aide
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Questions fréquentes</h1>
        <p className="text-lg text-gray-600">
          Tout ce que vous devez savoir pour bien démarrer avec Budget Maroc et gérer vos finances au quotidien.
        </p>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-3 text-lg">{faq.question}</h2>
              <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>

        {/* Still need help? */}
        <div className="mt-12 bg-emerald-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-3">Vous n&apos;avez pas trouvé votre réponse ?</h2>
          <p className="text-emerald-100 mb-6">
            Notre équipe est là pour vous aider. Envoyez-nous un message et nous vous répondrons rapidement.
          </p>
          <a
            href="mailto:ghassouine19abdou@gmail.com"
            className="inline-block bg-white text-emerald-700 font-semibold px-6 py-3 rounded-xl hover:bg-emerald-50 transition-colors"
          >
            Contacter le support
          </a>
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



