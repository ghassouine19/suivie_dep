import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'À propos — Budget Maroc',
  description:
    'Découvrez Budget Maroc, l\'application de gestion de budget et suivi des dépenses conçue pour les Marocains. Notre mission, notre histoire et nos valeurs.',
}

const features = [
  {
    icon: '📊',
    title: 'Tableau de bord intelligent',
    desc: 'Visualisez vos dépenses par semaine, mois ou année grâce à des graphiques clairs et interactifs. Identifiez vos habitudes de consommation et repérez instantanément les postes de dépenses à optimiser.',
  },
  {
    icon: '📄',
    title: 'Export PDF & CSV professionnel',
    desc: 'Générez en un clic un relevé mensuel soigné au format PDF ou CSV. Idéal pour constituer votre dossier bancaire, une demande de location, de bourse d\'études ou de visa.',
  },
  {
    icon: '💰',
    title: 'Budgets par catégorie',
    desc: 'Définissez des plafonds de dépenses pour chaque poste (alimentation, transport, loyer…) et suivez votre progression en temps réel. Restez maître de votre budget chaque mois.',
  },
  {
    icon: '📱',
    title: 'Import SMS bancaire',
    desc: 'Collez les SMS reçus de votre banque marocaine et laissez l\'application créer automatiquement vos transactions. Compatible avec les principales banques : Attijariwafa, Banque Populaire, CIH, BMCE et plus.',
  },
  {
    icon: '🏷️',
    title: 'Catégories adaptées au Maroc',
    desc: 'Des catégories pensées pour les habitudes de consommation marocaines : Souk, Café, Hammam, Carburant, Scolarité, Recharge mobile, Crédit immobilier et bien d\'autres.',
  },
  {
    icon: '🔒',
    title: 'Confidentialité totale',
    desc: 'Vos données vous appartiennent. Nous utilisons Supabase avec Row Level Security pour garantir que personne — pas même notre équipe — ne peut accéder à vos informations financières.',
  },
]

const values = [
  { icon: '🇲🇦', title: 'Fait pour le Maroc', desc: 'Chaque fonctionnalité est pensée pour les besoins réels des Marocains, des devises aux banques locales en passant par les usages quotidiens.' },
  { icon: '🆓', title: 'Gratuit et accessible', desc: 'Nous croyons que la gestion financière responsable doit être accessible à tous, sans abonnement obligatoire ni frais cachés.' },
  { icon: '🔐', title: 'Respect de la vie privée', desc: 'Vos données financières sont parmi les plus sensibles qui soient. Nous les protégeons avec les meilleures pratiques de sécurité du marché.' },
  { icon: '🚀', title: 'Innovation continue', desc: 'Nous améliorons Budget Maroc en permanence en écoutant notre communauté d\'utilisateurs et en intégrant leurs retours.' },
]

export default function AboutPage() {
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
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span>🇲🇦</span> Notre histoire
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          À propos de Budget Maroc
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
          Budget Maroc est né d&apos;un constat simple : il n&apos;existait pas d&apos;outil de gestion financière
          personnelle vraiment adapté aux besoins et aux habitudes des Marocains. Nous avons décidé d&apos;en créer un.
        </p>
      </section>

      {/* Mission */}
      <section className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Notre mission</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Aider chaque Marocain à prendre le contrôle de ses finances personnelles, à comprendre ses dépenses
                et à atteindre ses objectifs financiers — qu&apos;il s&apos;agisse d&apos;économiser pour un projet,
                de constituer un dossier bancaire ou de simplement mieux gérer son budget mensuel.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                Nous croyons que la transparence financière est un droit, pas un luxe. C&apos;est pourquoi
                Budget Maroc est et restera gratuit dans sa version de base.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Des milliers de Marocains utilisent déjà notre application pour suivre leurs dépenses,
                exporter leurs relevés et atteindre leurs objectifs financiers au quotidien.
              </p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <span className="text-3xl">🎯</span>
                  <div>
                    <h3 className="font-bold text-gray-900">Notre vision</h3>
                    <p className="text-gray-600 text-sm mt-1">Devenir la référence de la gestion financière personnelle au Maroc.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="text-3xl">💡</span>
                  <div>
                    <h3 className="font-bold text-gray-900">Notre approche</h3>
                    <p className="text-gray-600 text-sm mt-1">Simplicité d&apos;utilisation, données sécurisées, fonctionnalités pensées pour le contexte marocain.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="text-3xl">🤝</span>
                  <div>
                    <h3 className="font-bold text-gray-900">Notre engagement</h3>
                    <p className="text-gray-600 text-sm mt-1">Écouter notre communauté et améliorer l&apos;application en continu.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Ce que nous offrons</h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              Des outils concrets pour gérer votre argent intelligemment, disponibles gratuitement.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Nos valeurs</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((v) => (
              <div key={v.title} className="flex gap-4 p-6 rounded-xl border border-gray-100 hover:border-emerald-200 transition-colors">
                <span className="text-3xl flex-shrink-0">{v.icon}</span>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{v.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Prêt à prendre le contrôle de vos finances ?</h2>
          <p className="text-gray-600 mb-8">
            Rejoignez la communauté Budget Maroc et commencez à gérer votre argent intelligemment dès aujourd&apos;hui.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="px-8 py-4 bg-emerald-600 text-white rounded-xl text-lg font-semibold hover:bg-emerald-700 shadow-lg"
            >
              Créer mon compte gratuit
            </Link>
            <Link
              href="/aide"
              className="px-8 py-4 bg-white text-emerald-700 rounded-xl text-lg font-semibold border-2 border-emerald-600 hover:bg-emerald-50"
            >
              Voir l&apos;aide
            </Link>
          </div>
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
