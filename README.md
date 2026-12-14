# 📚 Biblio API v2 — Catégories, Emprunts & Bonus

API REST complète développée avec **Node.js**, **Express**, **Drizzle ORM** et **SQLite**, intégrant la validation des données (**Zod**), l'authentification **JWT**, la gestion des rôles (`lecteur` / `admin`), des règles métier isolées, une suite de tests automatisés, une documentation **Swagger** et une interface **React**.

---

## 🚀 Démarrer le projet

### 1. Installation et lancement

```bash
npm install
copy .env.example .env      # Sous Linux/Mac : cp .env.example .env (pensez à définir JWT_SECRET)
npm run db:push             # Génère les tables SQLite depuis src/db/schema.js
npm run seed                # Initialise la base (3 auteurs, 3 catégories, 4 livres, 2 utilisateurs, 1 emprunt)
npm run dev                 # Démarre le serveur en mode watch → http://localhost:3000
```

### 2. Commandes utiles

- `npm test` : Réinitialise automatiquement la base de données (pretest) et exécute l'ensemble des tests automatisés (unitaires et API).
- `npm run db:studio` : Ouvre Drizzle Studio dans le navigateur pour explorer visuellement les tables et les données.

### 3. Comptes de test (générés par le seed)

- Administrateur : `admin@biblio.fr` / `admin123`
- Lecteur : `lecteur@biblio.fr` / `lecteur123`

## 🗄️ Conception de la base de données (Questions 1.1 à 1.4)

Le schéma relationnel complet (tables, types, clés primaires PK, clés étrangères FK et cardinalités 1 → n) est disponible dans `docs/schema.pdf` (ou `docs/schema.png`).

### 1.2 Dans quelle table met-on la clé étrangère vers les catégories ? Pourquoi pas l'inverse ?

On place la clé étrangère `categorie_id` dans la table `livres`. La relation entre `categories` et `livres` est de type 1 → n : une catégorie regroupe plusieurs livres, mais un livre n'appartient qu'à une seule catégorie. Placer `livre_id` dans `categories` limiterait chaque catégorie à un seul livre ou obligerait à dupliquer le nom de la catégorie (violant sa contrainte d'unicité UNIQUE).

### 1.3 Pourquoi les emprunts sont-ils une table à part, et pas une simple colonne « emprunté_par » dans la table livres ?

Une simple colonne dans `livres` écraserait l'information à chaque retour ou nouvel emprunt. Créer une table dédiée `emprunts` permet de conserver l'historique complet des emprunts (en cours et rendus), d'enregistrer les dates (`date_emprunt`, `date_retour_prevue`, `date_retour`), de détecter les retards (`date_retour IS NULL` et `date prévue dépassée`) et de générer des statistiques.

### 1.4 Quelle est la relation entre utilisateurs et livres à travers la table emprunts ? Comment appelle-t-on ce type de relation ?

À travers la table `emprunts`, la relation entre utilisateurs et livres est de type plusieurs-à-plusieurs (n → n / Many-to-Many) : un utilisateur peut emprunter plusieurs livres et un même livre peut être emprunté par plusieurs utilisateurs successivement. La table `emprunts` est une table de jonction (ou table associative) porteuse d'attributs propres.

## 📂 Architecture du projet

```plaintext
biblio-api-demo/
├── docs/                                       # Livrables documentation et tests manuels
│   ├── schema.pdf                              # Schéma relationnel complet + réponses 1.2 à 1.4
│   ├── biblio-v2.postman_collection.json       # Collection Postman exportée (16 requêtes avec assertions)
│   ├── biblio-local.postman_environment.json   # Environnement Postman (baseUrl, token, empruntId)
│   └── postman-runner.png                      # Capture d'écran du Collection Runner tout au vert
├── public/
│   └── index.html                              # Interface frontend React « Mes emprunts » (Bonus)
├── src/
│   ├── db/
│   │   ├── schema.js                           # Définition des tables et relations Drizzle ORM
│   │   ├── index.js                            # Connexion à la base SQLite
│   │   └── seed.js                             # Jeu de données initial
│   ├── middlewares/
│   │   ├── auth.js                             # Vérification JWT et contrôle des rôles (admin / lecteur)
│   │   ├── erreurs.js                          # Gestion centralisée des erreurs HTTP
│   │   └── validation.js                       # Validation des entrées avec Zod
│   ├── routes/
│   │   ├── auth.js                             # Inscription et connexion
│   │   ├── auteurs.js                          # Gestion des auteurs
│   │   ├── livres.js                           # CRUD livres + recherche + filtre par catégorie
│   │   ├── categories.js                       # Gestion des catégories
│   │   ├── emprunts.js                         # Emprunt, restitution, historique et suivi des retards
│   │   └── stats.js                            # Statistiques du top 3 des livres empruntés (Bonus)
│   ├── utils/
│   │   └── emprunts.js                         # Fonctions métier pures (dateRetourPrevue, estEnRetard, peutEmprunter)
│   ├── swagger.js                              # Spécification OpenAPI 3.0 (Bonus)
│   ├── app.js                                  # Configuration Express, sécurité (Helmet, CORS) et montage des routes
│   └── server.js                               # Point d'entrée HTTP
└── tests/
    ├── api.test.js                             # Tests API de base (auteurs, livres, auth)
    ├── emprunts.unit.test.js                   # Tests unitaires purs des fonctions métier
    └── emprunts.api.test.js                    # Tests d'intégration API (catégories, emprunts, codes d'erreur)
```

## 🔌 Catalogue des endpoints

### Authentification & Utilisateurs

| Méthode | Route | Accès | Description | Codes HTTP |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/inscription` | Public | Créer un compte lecteur | 201, 400, 409 |
| POST | `/api/auth/connexion` | Public | Authentification et génération du token JWT | 200, 400, 401 |

### Auteurs, Catégories & Livres

| Méthode | Route | Accès | Description | Codes HTTP |
| --- | --- | --- | --- | --- |
| GET | `/api/auteurs` · `/api/auteurs/:id` | Public | Lister les auteurs ou consulter un auteur | 200, 404 |
| POST | `/api/auteurs` | Admin | Créer un nouvel auteur | 201, 400, 401, 403 |
| GET | `/api/categories` | Public | Lister toutes les catégories avec leurs livres | 200 |
| POST | `/api/categories` | Admin | Créer une catégorie (nom unique, min. 2 caractères) | 201, 400, 401, 403, 409 |
| GET | `/api/livres?recherche=&categorie=&page=&limite=` | Public | Lister les livres avec recherche, filtre par catégorie et pagination | 200 |
| GET | `/api/livres/:id` | Public | Consulter le détail d'un livre | 200, 404 |
| POST · PUT | `/api/livres` · `/api/livres/:id` | Connecté | Ajouter ou modifier un livre | 201/200, 400, 401, 404 |
| DELETE | `/api/livres/:id` | Admin | Supprimer un livre | 200, 401, 403, 404 |

### Gestion des Emprunts

| Méthode | Route | Accès | Description | Codes HTTP |
| --- | --- | --- | --- | --- |
| POST | `/api/emprunts` | Connecté | Emprunter un livre (`{ livreId }`). Retour prévu à J+14, max. 3 emprunts en cours | 201, 400, 401, 404, 409 |
| GET | `/api/emprunts/moi` | Connecté | Consulter l'historique de ses propres emprunts (en cours et rendus) | 200, 401 |
| PATCH | `/api/emprunts/:id/retour` | Connecté | Restituer un livre emprunté (propriétaire de l'emprunt ou admin) | 200, 401, 403, 404, 409 |
| GET | `/api/emprunts?enRetard=true` | Admin | Lister tous les emprunts (ou filtrer uniquement ceux en retard) | 200, 401, 403 |

## ⭐ Fonctionnalités Bonus (+3 points)

- **Statistiques des emprunts** (`GET /api/stats/top-livres`) : Retourne le classement des 3 livres les plus empruntés en utilisant les fonctions d'agrégation `count()` et `groupBy()` de Drizzle ORM.
- **Documentation interactive Swagger / OpenAPI** (`http://localhost:3000/api-docs`) : Interface Swagger UI documentant les endpoints de catégories, d'emprunts et de statistiques avec prise en charge de l'authentification JWT (Authorize).
- **Application Frontend React** (`http://localhost:3000/mes-emprunts`) : Interface utilisateur permettant à un lecteur de se connecter, visualiser ses emprunts en cours ou passés, et restituer un livre en un clic via le bouton « Rendre ».

## 🧪 Tests automatisés et Postman

### Tests automatisés (`npm test`)

La suite de tests utilise le module natif `node:test` et `supertest` :

- `tests/emprunts.unit.test.js` : Teste isolément la logique métier (`dateRetourPrevue` avec changement de mois/année, `estEnRetard` avec date injectée, et `peutEmprunter`).
- `tests/emprunts.api.test.js` & `tests/api.test.js` : Valide les endpoints HTTP, la sécurité JWT, les permissions par rôle (401 / 403), la validation Zod (400) et les règles métier (404 / 409).

### Collection Postman (`docs/`)

1. Exécuter `npm run seed` puis `npm run dev`.
2. Importer `docs/biblio-v2.postman_collection.json` et `docs/biblio-local.postman_environment.json` dans Postman.
3. Sélectionner l'environnement « Biblio local » et lancer le Collection Runner : l'ensemble des requêtes (Catégories, Emprunts et Cas d'erreur) passe au vert automatiquement grâce à la sauvegarde dynamique du token JWT.
#   b i b l i o - a p i - v 2  
 