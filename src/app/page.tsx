import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🇲🇦</span>
            <span className="font-bold text-xl text-emerald-700">Budget Maroc</span>
          </div>
          <div className="flex gap-3">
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

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        <p>© 2024 Budget Maroc. Tous droits réservés.</p>
      </footer>
    </div>
  )
}
