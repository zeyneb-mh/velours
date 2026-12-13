# VELOURS — Boutique de mode en ligne

Projet e-commerce complet : vêtements femme, homme et enfant, photos réelles, menus par catégorie, panier, favoris, codes promo, comptes clients (inscription et connexion), commandes et espace administrateur protégé.

- **Front-end** : React 18 + React Router + Vite (dossier `frontend/`)
- **Back-end** : Node.js + Express, API REST (dossier `backend/`)
- **Base de données** : MongoDB avec Mongoose (collections `products`, `promos`, `orders`)

## Fonctionnalités

| Côté client | Côté administrateur (`/admin`) |
|---|---|
| Catalogue par catégorie (Femme, Homme, Enfant), Nouveautés, Soldes | Tableau de bord : chiffre d'affaires, nombre de commandes, panier moyen, meilleures ventes, stock faible |
| Recherche, filtres (type, taille, couleur, prix) et tri | Liste des commandes et changement de statut (nouvelle, expédiée, livrée, annulée) |
| Fiche produit : choix de la couleur et de la taille, quantité, produits similaires | Ajout, modification et suppression de produits |
| Panier latéral, barre « livraison offerte dès 200 DT » | Création et gestion des codes promo |
| Favoris | Ajout de la photo d'un produit par son adresse |
| Commande avec validation du formulaire et code promo | Accès réservé au rôle `admin` |
| Page de confirmation avec récapitulatif | |
| Inscription, connexion, page « Mon compte » (profil et historique des commandes) | |
| Menu déroulant par catégorie (Vêtements, Vestes et manteaux, Chaussures et accessoires) | |

### Règles de calcul (`utils/pricing.js`, identique côté front et back)

- Livraison : 7 DT, offerte dès 200 DT de sous-total
- Codes promo : pourcentage (`percent`), montant fixe (`fixed`) ou livraison offerte (`shipping`), avec un minimum d'achat
- Le serveur **recalcule** le total à partir des prix en base : un client ne peut pas modifier le prix depuis son navigateur
- Le stock est décrémenté à chaque commande

Codes de départ : `BIENVENUE10` (−10 %), `ISCAE20` (−20 % dès 150 DT), `MOINS15` (−15 DT dès 100 DT), `LIVRAISON` (livraison offerte).

## Structure

```
velours/
├── backend/
│   ├── server.js            point d'entrée Express
│   ├── seed.js              remplit la base (npm run seed)
│   ├── data/                produits et codes promo de départ (JSON)
│   ├── db.js                connexion MongoDB (base intégrée si MONGODB_URI est vide)
│   ├── models/              Product, Promo, Order, User (schémas Mongoose)
│   ├── routes/              products, promos, orders, auth
│   ├── middleware/auth.js   jetons JWT, rôles client et admin
│   └── utils/pricing.js     calcul des totaux et vérification des codes
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx, App.jsx, styles.css
        ├── api/              http.js (API Express) · artifact.js (version lien Claude)
        ├── context/          ShopContext (catalogue, panier, favoris, promo) · AuthContext (compte connecté)
        ├── components/       Header (menu par catégorie), Footer, ProductCard, ProductImage, CartDrawer, ClothArt
        ├── pages/            Home, Catalog, Product, Checkout, Confirmation, Favorites, AuthPage, Account, Admin
        └── utils/            format.js, pricing.js
```

## API REST

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/api/products?category=&q=&sort=&promo=&new=` | public | Liste filtrée des produits |
| GET | `/api/products/:slug` | public | Un produit |
| POST / PUT / DELETE | `/api/products[/:slug]` | admin | Gérer les produits |
| POST | `/api/promos/check` | public | Vérifier un code promo |
| GET / POST / PUT / DELETE | `/api/promos[/:code]` | admin | Gérer les codes |
| POST | `/api/orders` | public | Passer une commande |
| GET | `/api/orders` | admin | Liste des commandes |
| PATCH | `/api/orders/:number` | admin | Changer le statut |
| POST | `/api/auth/register` | public | Créer un compte client |
| POST | `/api/auth/login` | public | Se connecter (client ou admin) → jeton JWT valable 7 jours |
| GET / PUT | `/api/auth/me` | connecté | Lire ou modifier son profil |
| GET | `/api/orders/mine` | connecté | Historique de ses commandes |

## Sécurité

- Mots de passe hachés avec **bcrypt** (jamais stockés en clair, jamais renvoyés par l'API)
- Authentification par **jeton JWT** envoyé dans l'en-tête `Authorization: Bearer …`
- Deux rôles : `client` (par défaut à l'inscription) et `admin` (créé par le script de départ)
- Les routes de gestion (produits, codes promo, liste des commandes) refusent tout utilisateur qui n'est pas `admin` (erreurs 401 et 403)

## Lancer le projet sur ton ordinateur

Prérequis : [Node.js](https://nodejs.org) 20 ou plus. **MongoDB n'a pas besoin d'être installé** : si `MONGODB_URI` est vide dans `backend/.env`, le serveur lance une base MongoDB intégrée (les données sont gardées dans `backend/.mongo-data`) et la remplit au premier démarrage.

```bash
# Terminal 1 — API
cd backend
npm install
npm run dev                 # http://localhost:5050

# Terminal 2 — site
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Compte administrateur de départ : **admin@velours.tn** / **admin123** (modifiable dans `backend/.env`, puis `npm run seed`).

## Mettre en ligne gratuitement

1. **Base de données — MongoDB Atlas** : crée un cluster gratuit (M0), un utilisateur, autorise l'accès réseau `0.0.0.0/0`, puis copie la chaîne de connexion.
2. **Back-end — Render** ([render.com](https://render.com)) : pousse le projet sur GitHub, crée un « Web Service » avec *Root Directory* `backend`, *Build* `npm install`, *Start* `npm start`, et ajoute les variables `MONGODB_URI` (obligatoire en ligne), `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL` (l'adresse Vercel de l'étape 3). La base est remplie automatiquement au premier démarrage.
3. **Front-end — Vercel** ([vercel.com](https://vercel.com)) : importe le dépôt GitHub, *Root Directory* `frontend`, *Framework* Vite, et ajoute `VITE_API_URL` = l'adresse Render (ex. `https://velours-api.onrender.com`). Le fichier `vercel.json` gère les routes React.

Le lien Vercel obtenu est le lien à rendre.

> Sur l'offre gratuite de Render, le serveur s'endort après 15 minutes sans visite : la première ouverture peut prendre 30 à 50 secondes.

## Version « lien Claude »

`npm run build:artifact` (dans `frontend/`) compile le même code React en un seul fichier HTML qui utilise la base de données intégrée de Claude au lieu de l'API Express (fichier `src/api/artifact.js`). C'est cette version qui est publiée sur claude.ai.

## Photos

Les photos viennent d'[Unsplash](https://unsplash.com) (licence Unsplash : utilisation gratuite, y compris commerciale). Si une photo ne se charge pas, une illustration dessinée la remplace automatiquement.

## Pistes d'amélioration

Paiement en ligne (par exemple Konnect ou Flouci), avis clients, envoi de photos depuis l'administration (Cloudinary), e-mails de confirmation, mot de passe oublié.
