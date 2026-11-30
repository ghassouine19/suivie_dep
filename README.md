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

Budget Maroc est une **Progressive Web App (PWA)** — elle s'installe comme une vraie application sur votre téléphone.

### Installation directe (sans App Store)

#### Android (Chrome)

1. Ouvrez le site dans **Chrome**
2. Appuyez sur le bouton **"📲 Installer l'app"** dans le menu du haut  
   *(ou allez dans Menu ⋮ → "Ajouter à l'écran d'accueil")*
3. Confirmez → l'icône Budget Maroc apparaît sur votre écran d'accueil

#### iPhone / iPad (Safari)

1. Ouvrez le site dans **Safari**
2. Appuyez sur l'icône **Partager** ⬆️ en bas de l'écran
3. Sélectionnez **"Sur l'écran d'accueil"** et confirmez

L'application fonctionne ensuite en mode plein écran, comme une app native.

---

## 🤖 Publier sur le Google Play Store (TWA)

Budget Maroc peut être publié sur le **Google Play Store** gratuitement grâce à la technologie **Trusted Web Activity (TWA)** — une technologie officielle de Google qui convertit une PWA en vraie application Android.

### Prérequis

- [ ] Application déployée en **HTTPS** (Vercel, Render, Railway, etc.)
- [ ] Compte **Google Play Developer** ($25 frais uniques) — [console.play.google.com](https://play.google.com/console)
- [ ] **Node.js 18+** et **Java JDK 11+** installés
- [ ] **Android Studio** (optionnel, pour tester sur émulateur)

### Étape 1 — Configurer `twa-manifest.json`

Ouvrez `twa-manifest.json` à la racine du projet et remplacez toutes les occurrences de `VOTRE_DOMAINE.com` par votre vrai domaine (ex: `budgetmaroc.ma`) :

```json
{
  "packageId": "ma.budgetmaroc.app",
  "host": "budgetmaroc.ma",
  "iconUrl": "https://budgetmaroc.ma/icons/icon-512.png",
  ...
}
```

### Étape 2 — Installer Bubblewrap CLI

```bash
npm install -g @bubblewrap/cli
```

### Étape 3 — Initialiser le projet Android

```bash
bubblewrap init --manifest https://budgetmaroc.ma/manifest.json
```

> Bubblewrap lit votre `manifest.json` et génère automatiquement un projet Android dans le dossier `android/`.

### Étape 4 — Créer une clé de signature

```bash
keytool -genkey -v \
  -keystore android.keystore \
  -alias budgetmaroc \
  -keyalg RSA -keysize 2048 \
  -validity 10000
```

> ⚠️ **Conservez ce fichier `android.keystore` en sécurité.** Il est dans `.gitignore` pour ne jamais être publié sur GitHub. Sans cette clé, vous ne pouvez pas mettre à jour l'app sur le Play Store.

### Étape 5 — Construire l'APK / AAB

```bash
bubblewrap build
```

Le fichier `app-release-signed.aab` (Android App Bundle) sera généré dans `android/app/build/outputs/bundle/release/`.

### Étape 6 — Récupérer le SHA-256 fingerprint

```bash
keytool -list -v \
  -keystore android.keystore \
  -alias budgetmaroc
```

Copiez la valeur **SHA256** affichée (format `AA:BB:CC:...`).

### Étape 7 — Mettre à jour `assetlinks.json`

Ouvrez `public/.well-known/assetlinks.json` et remplacez le placeholder par votre fingerprint SHA-256 :

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "ma.budgetmaroc.app",
      "sha256_cert_fingerprints": [
        "AA:BB:CC:DD:EE:FF:..."
      ]
    }
  }
]
```

Redéployez votre application. Vérifiez que le fichier est accessible :  
`https://budgetmaroc.ma/.well-known/assetlinks.json`

### Étape 8 — Vérifier avec Bubblewrap

```bash
bubblewrap validate
```

### Étape 9 — Soumettre sur Google Play

1. Allez sur [play.google.com/console](https://play.google.com/console)
2. Créez une nouvelle application
3. Remplissez : titre, description, captures d'écran, icône
4. Dans **Versions > Production** → téléversez le fichier `.aab`
5. Complétez les questionnaires (politique de confidentialité, public cible…)
6. Soumettez pour révision → délai habituel : **2 à 7 jours**

### Ressources utiles

- [Documentation officielle TWA (Google)](https://developer.chrome.com/docs/android/trusted-web-activity)
- [Bubblewrap CLI](https://github.com/GoogleChromeLabs/bubblewrap)
- [PWA Builder](https://www.pwabuilder.com/) — alternative graphique à Bubblewrap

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

---

## 📢 Configuration Google AdSense (publicités)

Budget Maroc supporte les bannières publicitaires Google AdSense. Voici le guide complet, étape par étape.

### Étape 1 — Créer un compte AdSense (gratuit)

Rendez-vous sur [adsense.google.com](https://adsense.google.com) et créez un compte gratuit avec votre email Google.

> ✅ AdSense est **entièrement gratuit** — contrairement au Play Store (25$), il ne coûte rien pour s'inscrire.

---

### Étape 2 — Trouver votre Publisher ID

Après inscription, votre **Publisher ID** se trouve à plusieurs endroits :

**Méthode A — Dans le code de vérification** (affiché au moment de valider le site) :
```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>
```
→ Copiez la valeur `ca-pub-XXXXXXXXXXXXXXXX` (le `client=` dans l'URL).

**Méthode B — Dans les paramètres du compte** :
1. Cliquez sur l'icône ⚙️ **Paramètres** (en bas à gauche)
2. → **Informations du compte**
3. Copiez le **Code de l'éditeur** (format `ca-pub-XXXXXXXXXXXXXXXX`)

---

### Étape 3 — Valider la propriété de votre site

Pour que Google vérifie que vous êtes propriétaire de `suivie-dep.vercel.app`, utilisez la méthode **"Extrait ads.txt"** (la plus simple) :

1. Dans AdSense → **Sites** → cliquez sur votre site
2. Sélectionnez l'onglet **"Extrait ads.txt"**
3. **Définissez d'abord votre Publisher ID** dans les variables d'environnement Vercel (voir Étape 4 ci-dessous)
4. Redéployez → le fichier `https://suivie-dep.vercel.app/ads.txt` sera généré automatiquement
5. Revenez dans AdSense et cliquez **"Valider"**

> 💡 Le fichier `/ads.txt` est généré automatiquement par l'application à partir de votre `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`. Vous n'avez rien à modifier dans le code.

---

### Étape 4 — Configurer les variables d'environnement sur Vercel

1. Allez sur [vercel.com](https://vercel.com) → votre projet `suivie_dep`
2. Cliquez sur **Settings** → **Environment Variables**
3. Ajoutez ces variables (cliquez **Add** pour chaque) :

| Variable | Valeur | Quand disponible |
|---|---|---|
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | `ca-pub-XXXXXXXXXXXXXXXX` | **Maintenant** (visible dans votre dashboard AdSense) |
| `NEXT_PUBLIC_AD_SLOT_TOP` | ex: `1234567890` | **Après approbation** (voir Étape 6) |
| `NEXT_PUBLIC_AD_SLOT_LANDING` | ex: `0987654321` | **Après approbation** (voir Étape 6) |

4. Cliquez **Save** puis **Redeploy** (onglet **Deployments** → ⋯ → **Redeploy**)

> ⚠️ Ajoutez `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` maintenant pour la validation du site. Les `AD_SLOT_*` peuvent être ajoutés plus tard après approbation.

---

### Étape 5 — Attendre l'approbation

Google examine votre site et l'approuve généralement en **1 à 14 jours**. Vous recevrez un email de confirmation.

Pendant ce temps, les emplacements publicitaires affichent un placeholder gris dans votre app.

---

### Étape 6 — Créer les blocs publicitaires et récupérer les Slot IDs

**C'est cette étape qui vous donne les `NEXT_PUBLIC_AD_SLOT_*`.**

Après approbation :

1. Dans AdSense → menu de gauche → **Annonces** → **Par bloc d'annonces**
2. Cliquez **Nouveau bloc d'annonces** → **Annonces display**
3. Donnez un nom (ex: `Banner Top App`) → Format : **Horizontal (728×90)** → Cliquez **Créer**
4. AdSense génère un code comme :
   ```html
   <ins class="adsbygoogle"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="1234567890"
        ...>
   ```
5. Copiez la valeur de `data-ad-slot` (ex: `1234567890`) → c'est votre **Slot ID**

Répétez pour créer un second bloc (ex: `Banner Landing Page`) et notez son Slot ID.

Puis retournez dans Vercel → **Environment Variables** et ajoutez :
- `NEXT_PUBLIC_AD_SLOT_TOP` = Slot ID du premier bloc
- `NEXT_PUBLIC_AD_SLOT_LANDING` = Slot ID du second bloc

Redéployez → les vraies publicités apparaissent ! 🎉

---

### Récapitulatif visuel

```
Maintenant :
  ✅ NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = ca-pub-XXXXXXXXXXXXXXXX
  ⏳ NEXT_PUBLIC_AD_SLOT_TOP          = (après approbation)
  ⏳ NEXT_PUBLIC_AD_SLOT_LANDING      = (après approbation)

Après approbation AdSense :
  ✅ NEXT_PUBLIC_AD_SLOT_TOP          = 1234567890
  ✅ NEXT_PUBLIC_AD_SLOT_LANDING      = 0987654321
```

---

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
NEXT_PUBLIC_SUPABASE_URL=https://<votre-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

> **Où trouver ces valeurs ?**
> 1. Connectez-vous sur [supabase.com](https://supabase.com) et ouvrez votre projet.
> 2. Dans le menu gauche, allez dans **Project Settings** → **API**.
> 3. Copiez la **Project URL** → c'est votre `NEXT_PUBLIC_SUPABASE_URL`.
> 4. Copiez la clé **anon public** (sous *Project API keys*) → c'est votre `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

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
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | Publisher ID Google AdSense (ex: `ca-pub-XXXXXXXXXXXXXXXX`) — voir [guide AdSense](#-configuration-google-adsense-publicités) | ⚡ Optionnel |
| `NEXT_PUBLIC_AD_SLOT_TOP` | Slot ID du bloc pub dans l'app (disponible après approbation AdSense) | ⚡ Optionnel |
| `NEXT_PUBLIC_AD_SLOT_LANDING` | Slot ID du bloc pub sur la landing page (disponible après approbation AdSense) | ⚡ Optionnel |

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
   - `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` (si vous avez un compte AdSense)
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

## Variables d'environnement

| Variable | Où la trouver | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → **Project URL** | URL de votre projet Supabase (ex : `https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → **anon public** | Clé anonyme publique Supabase |

> Ces deux variables doivent être définies dans `.env.local` (voir section *Installation locale*).  
> Sans elles, l'application affiche un avertissement sur les pages de connexion/inscription.
## Licence

MIT

