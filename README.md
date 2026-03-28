# MyWallet

**Application web de gestion financière personnelle** : consulter vos comptes, suivre les transactions, effectuer des virements entre comptes, et gérer votre profil — le tout avec une interface moderne (thème clair/sombre) et une API sécurisée.

> **En bref :** SPA **React + TypeScript + Vite + shadcn/ui**, API **Node.js (Express)**, données **MySQL** uniquement. Authentification **JWT**, mots de passe **bcrypt**.

**Dépôt :** [github.com/AyoubElKharraf/MyWallet](https://github.com/AyoubElKharraf/MyWallet)

---

## Fonctionnalités

| Côté utilisateur | Détail |
|------------------|--------|
| **Authentification** | Inscription, connexion, session JWT (stockage navigateur) |
| **Tableau de bord** | Soldes par compte, solde total, graphique d’évolution, activité récente |
| **Comptes** | Liste des comptes (types : courant, épargne, investissement) |
| **Virements** | Transfert entre vos propres comptes avec validation des soldes |
| **Historique** | Liste des transactions, recherche texte, **filtre par période** (dates) |
| **Profil** | Modification du nom, de l’email, du mot de passe |
| **Aide** | Page FAQ (accordéon) |
| **UX** | Thème clair / sombre / système, squelettes de chargement, états vides |

---

## Stack technique

| Couche | Technologies |
|--------|----------------|
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui (Radix), React Router 6, TanStack Query, Recharts |
| **Backend** | Node.js, Express, `mysql2`, bcrypt, jsonwebtoken |
| **Base de données** | MySQL 8+ (schéma SQL versionné dans `backend/database/schema.sql`) |

---

## Structure du projet

```
MyWallet/
├── src/                    # Application React
│   ├── pages/              # Login, Register, Dashboard, Accounts, Transfer, Transactions, Profile, Help
│   ├── components/         # Layout, thème, UI shadcn
│   ├── context/            # Auth (JWT)
│   └── lib/                # Client API, types
├── public/                 # Favicons, assets statiques
├── backend/
│   ├── src/                # Serveur Express, routes API
│   ├── database/           # schema.sql
│   └── scripts/            # migrate.js, seed.js
├── package.json
└── README.md
```

---

## Prérequis

- **Node.js** 18+
- **MySQL** 8.x (ou compatible) avec un utilisateur pouvant créer une base

---

## Installation rapide

### 1. Cloner le dépôt

```bash
git clone https://github.com/AyoubElKharraf/MyWallet.git
cd MyWallet
```

### 2. Backend (API + base de données)

```bash
cd backend
copy .env.example .env
```

Éditez `backend/.env` : `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`, **`JWT_SECRET`** (obligatoire en production : chaîne longue et aléatoire).

```bash
npm install
npm run db:migrate
npm run db:seed
```

- **`db:migrate`** : crée la base si besoin et applique le schéma.
- **`db:seed`** : utilisateur de démo (ignoré si l’email existe déjà).

**Compte démo (après seed)**  
- Email : `alex@example.com`  
- Mot de passe : `password`

Démarrer l’API :

```bash
npm run dev
```

API : `http://localhost:3001` — santé : `GET /health`

### 3. Frontend

À la racine du projet :

```bash
cd ..
npm install
npm run dev
```

Ouvrez l’URL affichée (souvent `http://localhost:8080`). En développement, Vite **proxy** les requêtes `/api` vers `http://127.0.0.1:3001`.

### 4. Build production (frontend)

```bash
npm run build
```

Pour héberger le frontend et l’API sur des domaines différents, définissez **`VITE_API_URL`** (voir `.env.example` à la racine) pour pointer vers l’URL publique de l’API.

---

## API REST (résumé)

| Méthode | Chemin | Auth | Description |
|---------|--------|------|-------------|
| `POST` | `/api/auth/register` | Non | Inscription |
| `POST` | `/api/auth/login` | Non | Connexion → JWT |
| `GET` | `/api/auth/me` | Bearer | Profil |
| `PATCH` | `/api/auth/profile` | Bearer | Nom / email (nouveau JWT si email modifié) |
| `PATCH` | `/api/auth/password` | Bearer | Changement de mot de passe |
| `GET` | `/api/accounts` | Bearer | Comptes |
| `GET` | `/api/transactions` | Bearer | Liste ; optionnel `?from=YYYY-MM-DD&to=YYYY-MM-DD` |
| `GET` | `/api/dashboard` | Bearer | Vue d’ensemble + graphique |
| `POST` | `/api/transfers` | Bearer | Virement interne (`fromAccountId`, `toAccountId`, `amount`, `description` optionnel) |

---

## Scripts utiles

| Commande | Emplacement | Description |
|----------|-------------|-------------|
| `npm run dev` | racine | Frontend Vite |
| `npm run build` | racine | Build production |
| `npm run lint` | racine | ESLint |
| `npm test` | racine | Vitest |
| `npm run dev` | `backend/` | API avec rechargement |
| `npm run db:migrate` | `backend/` | Appliquer le schéma MySQL |
| `npm run db:seed` | `backend/` | Données de démo |

---

## Sécurité (production)

- Ne jamais exposer `JWT_SECRET` ni les mots de passe MySQL (fichiers `.env` non versionnés).
- Servir l’API en **HTTPS** et restreindre **CORS** aux origines du frontend.
- Utiliser des mots de passe forts pour les comptes applicatifs et base de données.

---

## Licence

Projet personnel / démo — usage libre pour apprentissage et portfolio.

---

## Auteur

**Ayoub El Kharraf** — [GitHub @AyoubElKharraf](https://github.com/AyoubElKharraf)
