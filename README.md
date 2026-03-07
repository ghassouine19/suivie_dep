# Budget Maroc 🇲🇦

> **Suivi des dépenses + Export PDF/CSV pour dossier banque / location / bourse / visa**

Budget Maroc est une application web moderne de gestion financière personnelle, pensée pour le Maroc. Elle permet de suivre ses dépenses et revenus, d'organiser par catégories marocaines, de définir des budgets mensuels, et d'exporter des rapports financiers au format PDF ou CSV.

## Fonctionnalités

- 🔐 **Authentification** — Inscription/connexion sécurisée via Supabase Auth
- 💸 **Transactions** — CRUD complet (dépenses/revenus) en MAD
- 🏷️ **Catégories** — Catégories pré-remplies (Crédit, Recharge, Café, Transport, Scolarité…) + gestion personnalisée
- 📊 **Tableau de bord** — Graphiques mensuels/hebdomadaires, top catégories, solde
- 🎯 **Budgets** — Limites mensuelles globales ou par catégorie avec indicateurs de progression
- 📄 **Exports** — CSV (Excel-compatible) + PDF "Résumé du mois" pour dossiers officiels
- 📱 **Import SMS** — Analysez vos SMS bancaires par copier-coller pour créer des transactions

## Stack technique

- **Next.js 14** (App Router)
- **Tailwind CSS**
- **Supabase** (base de données PostgreSQL + authentification)
- **Recharts** (graphiques interactifs)
- **jsPDF + jspdf-autotable** (génération PDF)

## Installation locale

### Prérequis
- Node.js 18+
- Un projet Supabase (https://supabase.com)

### 1. Cloner le projet

```bash
git clone <repo-url>
cd suivie_dep
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

```bash
cp .env.example .env.local
```

Ouvrez `.env.local` et renseignez vos clés Supabase :

```env
NEXT_PUBLIC_SUPABASE_URL=https://<votre-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

> **Où trouver ces valeurs ?**
> 1. Connectez-vous sur [supabase.com](https://supabase.com) et ouvrez votre projet.
> 2. Dans le menu gauche, allez dans **Project Settings** → **API**.
> 3. Copiez la **Project URL** → c'est votre `NEXT_PUBLIC_SUPABASE_URL`.
> 4. Copiez la clé **anon public** (sous *Project API keys*) → c'est votre `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### 4. Configurer Supabase

1. **Créez un projet** sur [supabase.com](https://supabase.com) (gratuit, pas de carte bancaire requise).
2. Dans l'éditeur SQL de Supabase (**SQL Editor** → **New query**), copiez-collez et exécutez le contenu du fichier `supabase/migrations/001_initial.sql`.  
   Cela crée les tables `categories`, `transactions` et `budgets` avec les politiques RLS.
3. Activez l'authentification par email : **Authentication** → **Providers** → **Email** → activez *Enable Email provider*.

### 5. Lancer le serveur de développement

```bash
npm run dev
```

Accédez à [http://localhost:3000](http://localhost:3000)

## Déploiement sur Vercel

1. Poussez le code sur GitHub
2. Importez le projet sur [vercel.com](https://vercel.com)
3. Ajoutez les variables d'environnement :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Déployez !

## Structure du projet

```
src/
├── app/
│   ├── (auth)/           # Pages login/register
│   ├── (app)/            # Pages authentifiées
│   │   ├── dashboard/    # Tableau de bord
│   │   ├── transactions/ # Gestion des transactions
│   │   ├── categories/   # Gestion des catégories
│   │   ├── budgets/      # Gestion des budgets
│   │   ├── exports/      # Export CSV/PDF
│   │   └── sms-import/   # Import SMS
│   ├── layout.tsx
│   └── page.tsx          # Landing page
├── components/
│   └── AppNav.tsx        # Navigation principale
├── lib/
│   └── supabase/         # Client Supabase
├── types/
│   └── index.ts          # Types TypeScript + catégories par défaut
└── middleware.ts          # Protection des routes
supabase/
└── migrations/
    └── 001_initial.sql   # Schéma DB + politiques RLS
```

## Schéma de base de données

- **categories** — Catégories par utilisateur (nom, icône, couleur)
- **transactions** — Transactions (montant, type, catégorie, date, note)
- **budgets** — Limites mensuelles (global ou par catégorie)

Toutes les tables sont protégées par des politiques **Row Level Security (RLS)** pour garantir que chaque utilisateur n'accède qu'à ses propres données.

## Variables d'environnement

| Variable | Où la trouver | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → **Project URL** | URL de votre projet Supabase (ex : `https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → **anon public** | Clé anonyme publique Supabase |

> Ces deux variables doivent être définies dans `.env.local` (voir section *Installation locale*).  
> Sans elles, l'application affiche un avertissement sur les pages de connexion/inscription.


## Licence

MIT
