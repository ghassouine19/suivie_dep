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
- 📲 **Application mobile (PWA)** — Installez l'app sur Android/iPhone sans passer par un App Store

---

## 📲 Application mobile

Budget Maroc est une **Progressive Web App (PWA)** — elle s'installe comme une vraie application sur votre téléphone, sans passer par Google Play ou l'App Store.

### Android (Chrome)

1. Ouvrez le site dans **Chrome**
2. Appuyez sur le bouton **"📲 Installer l'app"** dans le menu du haut  
   *(ou allez dans Menu ⋮ → "Ajouter à l'écran d'accueil")*
3. Confirmez → l'icône Budget Maroc apparaît sur votre écran d'accueil

### iPhone / iPad (Safari)

1. Ouvrez le site dans **Safari**
2. Appuyez sur l'icône **Partager** ⬆️ en bas de l'écran
3. Sélectionnez **"Sur l'écran d'accueil"** et confirmez

L'application fonctionne ensuite en mode plein écran, comme une app native.

---

## 💰 Monétisation et partage

### Partager l'application

Partagez le lien de votre instance déployée sur :
- **WhatsApp / Telegram** : envoyez l'URL à vos contacts
- **LinkedIn / Facebook** : le lien génère automatiquement un aperçu (Open Graph)
- **QR Code** : générez un QR code depuis n'importe quel service en ligne

### Modèle de revenus suggéré

| Approche | Description | Outils |
|---|---|---|
| **SaaS hébergé** | Proposez une version hébergée avec abonnement mensuel (ex: 39 MAD/mois) | Stripe, Paymee, CMI |
| **Dons / Support** | Acceptez des dons de la communauté | Ko-fi, Buy Me a Coffee |
| **Freelance** | Personnalisez l'app pour des clients (entreprises, associations) | — |
| **Open source sponsoring** | Recevez des sponsors via GitHub Sponsors | GitHub Sponsors |

### Intégrer un paiement (Stripe)

```bash
npm install stripe @stripe/stripe-js
```

Ajoutez dans `.env.local` :
```env
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

Consultez la [documentation Stripe](https://stripe.com/docs/billing/quickstart) pour créer des abonnements.

## Stack technique

- **Next.js 15** (App Router, rendu serveur)
- **TypeScript** + **Tailwind CSS**
- **Supabase** (PostgreSQL + authentification)
- **Recharts** (graphiques interactifs)
- **jsPDF + jspdf-autotable** (génération PDF)

---

## Installation locale

### Prérequis

- **Node.js 18+** ([télécharger](https://nodejs.org))
- **Un projet Supabase** ([créer gratuitement](https://supabase.com))

### 1. Cloner le projet

```bash
git clone https://github.com/ghassouine19/suivie_dep.git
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

Remplissez `.env.local` avec vos clés Supabase :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 4. Configurer Supabase

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Dans l'éditeur SQL de Supabase, exécutez les migrations dans l'ordre :
   ```
   supabase/migrations/001_initial.sql
   supabase/migrations/002_add_payee.sql
   supabase/migrations/003_add_income_config.sql
   ```
3. Activez l'authentification par email dans **Authentication > Providers**

### 5. Lancer le serveur de développement

```bash
npm run dev
```

Accédez à [http://localhost:3000](http://localhost:3000)

---

## Comment publier / déployer

> ⚠️ Cette application utilise le rendu serveur Next.js (SSR) et ne peut **pas** être déployée sur GitHub Pages. Utilisez l'une des options ci-dessous.

### Variables d'environnement requises

| Variable | Description | Obligatoire |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de votre projet Supabase | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme publique Supabase | ✅ |

> **CI (GitHub Actions)** : Pour que le workflow de build fonctionne, ajoutez ces mêmes variables comme **secrets du dépôt** dans **Settings > Secrets and variables > Actions**.

---

### Option 1 — Vercel (recommandé)

Vercel est la plateforme officielle pour les apps Next.js. Déploiement en quelques clics, CDN mondial, HTTPS automatique.

1. Poussez le code sur GitHub
2. Connectez-vous sur [vercel.com](https://vercel.com) et cliquez sur **Add New Project**
3. Importez votre dépôt `suivie_dep`
4. Dans **Environment Variables**, ajoutez :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Cliquez sur **Deploy**

Chaque `git push` sur `main` redéploie automatiquement l'application.

---

### Option 2 — Render

1. Créez un compte sur [render.com](https://render.com)
2. Cliquez sur **New > Web Service** et connectez votre dépôt GitHub
3. Configurez le service :
   | Champ | Valeur |
   |---|---|
   | **Environment** | Node |
   | **Build Command** | `npm ci && npm run build` |
   | **Start Command** | `npm start` |
   | **Node Version** | 20 |
4. Dans **Environment Variables**, ajoutez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Cliquez sur **Create Web Service**

---

### Option 3 — Railway

1. Créez un compte sur [railway.app](https://railway.app)
2. Cliquez sur **New Project > Deploy from GitHub Repo**
3. Sélectionnez votre dépôt `suivie_dep`
4. Dans les paramètres du service, ajoutez les variables d'environnement :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Railway détecte automatiquement Next.js et exécute `npm run build` puis `npm start`

---

### Option 4 — Docker

Un `Dockerfile` multi-stage est fourni dans le projet pour déployer sur n'importe quelle plateforme supportant les conteneurs (Fly.io, VPS, etc.).

#### Construire et lancer localement

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci... \
  -t budget-maroc .

docker run -p 3000:3000 budget-maroc
```

Accédez à [http://localhost:3000](http://localhost:3000)

#### Déployer sur Fly.io

```bash
# Installer Fly CLI : https://fly.io/docs/hands-on/install-flyctl/
fly auth login
fly launch --name budget-maroc --no-deploy

# Configurer les secrets
fly secrets set NEXT_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co
fly secrets set NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

fly deploy
```

---

## Build de production (manuel)

```bash
npm run build   # Génère le bundle optimisé dans .next/
npm start       # Démarre le serveur de production sur le port 3000
```

---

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
    ├── 001_initial.sql   # Schéma DB + politiques RLS
    ├── 002_add_payee.sql
    └── 003_add_income_config.sql
```

## Schéma de base de données

- **categories** — Catégories par utilisateur (nom, icône, couleur)
- **transactions** — Transactions (montant, type, catégorie, date, note, bénéficiaire)
- **budgets** — Limites mensuelles (global ou par catégorie)
- **income_config** — Configuration des revenus mensuels

Toutes les tables sont protégées par des politiques **Row Level Security (RLS)** pour garantir que chaque utilisateur n'accède qu'à ses propres données.

## Licence

MIT
