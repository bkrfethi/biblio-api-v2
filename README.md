
# 📚 Biblio API v2 — Catégories, Emprunts & Bonus

API REST développée avec **Node.js**, **Express**, **Drizzle ORM** et **SQLite**. Ce projet fait évoluer l'API Biblio de la séance précédente en ajoutant la gestion des catégories, des emprunts, des règles métier, des tests automatisés et plusieurs fonctionnalités bonus.

## 🚀 1. Installation et lancement

### Prérequis
- Node.js
- npm
- Postman (pour tester les endpoints)

### Installation

```bash
npm install
```

Créer le fichier `.env` à partir du fichier d'exemple :

**Windows PowerShell :**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS :**
```bash
cp .env.example .env
```

Configurer ensuite la variable `JWT_SECRET` dans `.env`.

### Initialisation de la base de données

```bash
npm run db:push
npm run seed
```

### Démarrer le serveur

```bash
npm run dev
```

L'API est disponible à l'adresse :

`http://localhost:3000`

## 🛠️ 2. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution |
| Express.js | Développement de l'API REST |
| SQLite | Base de données |
| Drizzle ORM | Gestion des tables et requêtes SQL |
| Zod | Validation des données |
| JWT | Authentification |
| Supertest | Tests des endpoints API |
| Node.js Test Runner | Tests unitaires |
| Postman | Tests manuels et automatisés |
| Swagger / OpenAPI | Documentation interactive |
| React | Interface utilisateur bonus |

## 🗄️ 3. Conception de la base de données

Le schéma relationnel complet est disponible dans :

`docs/schema.pdf`

Il présente les tables, les colonnes, les types, les clés primaires, les clés étrangères et les relations.

### Relations principales

- **Catégories → Livres :** relation un-à-plusieurs (1:N). Une catégorie peut contenir plusieurs livres, mais chaque livre appartient à une seule catégorie.
- **Auteurs → Livres :** relation un-à-plusieurs (1:N).
- **Utilisateurs → Emprunts :** un utilisateur peut effectuer plusieurs emprunts.
- **Livres → Emprunts :** un livre peut apparaître dans plusieurs emprunts successifs.

La table `emprunts` permet de conserver l'historique des emprunts grâce aux dates d'emprunt, de retour prévu et de retour réel.

### Règles métier

- Chaque livre appartient à une catégorie.
- Le nom d'une catégorie est unique.
- Un livre ne peut pas être emprunté par plusieurs personnes simultanément.
- La durée d'un emprunt est de 14 jours.
- Un lecteur ne peut pas avoir plus de 3 emprunts en cours.
- Seul le propriétaire de l'emprunt ou un administrateur peut restituer un livre.

## 🔌 4. Catalogue des endpoints

### Authentification

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/inscription` | Public | Créer un compte lecteur |
| POST | `/api/auth/connexion` | Public | Se connecter et obtenir un JWT |

### Auteurs, catégories et livres

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/api/auteurs` | Public | Lister les auteurs |
| GET | `/api/auteurs/:id` | Public | Consulter un auteur |
| POST | `/api/auteurs` | Admin | Ajouter un auteur |
| GET | `/api/categories` | Public | Lister les catégories avec leurs livres |
| POST | `/api/categories` | Admin | Créer une catégorie |
| GET | `/api/livres` | Public | Lister les livres |
| GET | `/api/livres?recherche=...` | Public | Rechercher des livres |
| GET | `/api/livres?categorie=2` | Public | Filtrer par catégorie |
| GET | `/api/livres/:id` | Public | Consulter un livre |
| POST | `/api/livres` | Connecté | Ajouter un livre |
| PUT | `/api/livres/:id` | Connecté | Modifier un livre |
| DELETE | `/api/livres/:id` | Admin | Supprimer un livre |

### Gestion des emprunts

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/emprunts` | Connecté | Emprunter un livre |
| GET | `/api/emprunts/moi` | Connecté | Consulter ses emprunts |
| PATCH | `/api/emprunts/:id/retour` | Connecté | Restituer un livre |
| GET | `/api/emprunts` | Admin | Consulter tous les emprunts |
| GET | `/api/emprunts?enRetard=true` | Admin | Consulter les emprunts en retard |

## ⭐ 5. Fonctionnalités bonus

### 5.1 Statistiques des emprunts

Endpoint :

`GET /api/stats/top-livres`

Affiche les trois livres les plus empruntés grâce aux fonctions d'agrégation `count()` et `groupBy()` de Drizzle ORM.

### 5.2 Documentation Swagger / OpenAPI

Documentation interactive des endpoints de l'API.

`http://localhost:3000/api-docs`

Elle permet de consulter les routes et de tester les requêtes avec l'authentification JWT.

### 5.3 Interface React

Une interface utilisateur permettant de :
- Se connecter.
- Consulter ses emprunts en cours et terminés.
- Restituer un livre avec le bouton « Rendre ».

Adresse :

`http://localhost:3000/mes-emprunts`

## 🧪 6. Tests automatisés

Le projet utilise `node:test` et `supertest`.

### Tests unitaires

Fichier : `tests/emprunts.unit.test.js`

Ils vérifient notamment :
- Le calcul de la date de retour prévue.
- La gestion des changements de mois et d'année.
- La détection des emprunts en retard.
- La limite de trois emprunts en cours.

### Tests API

Fichier : `tests/emprunts.api.test.js`

Ils vérifient notamment :
- La consultation des catégories.
- Les permissions administrateur et lecteur.
- L'authentification JWT.
- L'emprunt d'un livre.
- Les erreurs 401, 403, 404 et 409.
- La restitution d'un livre.

### Exécuter les tests

```bash
npm test
```

La suite complète comprend également les tests de base dans `tests/api.test.js`.

## 📮 7. Tests avec Postman

Les fichiers Postman sont disponibles dans le dossier `docs/` :

- `biblio-v2.postman_collection.json` : collection de requêtes API.
- `biblio-local.postman_environment.json` : environnement local avec les variables `baseUrl`, `token` et `empruntId`.
- `postman-runner.png` : capture du Collection Runner.

### Exécution

1. Démarrer le serveur.
2. Importer la collection et l'environnement dans Postman.
3. Sélectionner l'environnement « Biblio local ».
4. Exécuter la collection avec Collection Runner.
5. Vérifier les résultats des assertions.

## 📂 8. Architecture du projet

```text
biblio-api-v2/
│
├── docs/
│   ├── schema.pdf
│   ├── biblio-v2.postman_collection.json
│   ├── biblio-local.postman_environment.json
│   └── postman-runner.png
│
├── public/
│   └── index.html
│
├── src/
│   ├── db/
│   │   ├── schema.js
│   │   ├── index.js
│   │   └── seed.js
│   │
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── erreurs.js
│   │   └── validation.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── auteurs.js
│   │   ├── livres.js
│   │   ├── categories.js
│   │   ├── emprunts.js
│   │   └── stats.js
│   │
│   ├── utils/
│   │   └── emprunts.js
│   │
│   ├── swagger.js
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── api.test.js
│   ├── emprunts.unit.test.js
│   └── emprunts.api.test.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 👤 9. Comptes de test

Les comptes sont créés automatiquement par le script `seed.js`.

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@biblio.fr | admin123 |
| Lecteur | lecteur@biblio.fr | lecteur123 |

## 📦 10. Livrables

Le dépôt GitHub contient les éléments suivants :

- Code source complet de l'API.
- README avec instructions d'installation et catalogue des endpoints.
- Schéma relationnel de la base de données.
- Réponses aux questions de conception (1.2 à 1.4).
- Collection Postman exportée.
- Environnement Postman.
- Capture du Collection Runner.
- Tests unitaires et tests API.

---

**Projet : Biblio API v2**

API & Webservices (ADDA75) — Projet réalisé en binôme ou trinôme.
