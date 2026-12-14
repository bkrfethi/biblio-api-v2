# 📚 Biblio API v2 — Catégories, Emprunts & Bonus

API REST complète développée avec **Node.js**, **Express**, **Drizzle ORM** et **SQLite**. Elle intègre la validation des données (**Zod**), l'authentification **JWT**, la gestion des rôles (`lecteur` / `admin`), des règles métier isolées, une suite de tests automatisés, une documentation **Swagger** et une interface **React**.

---

## 📑 Sommaire

1. [Installation et lancement](#-1-installation-et-lancement)
2. [Technologies utilisées](#️-2-technologies-utilisées)
3. [Conception de la base de données](#️-3-conception-de-la-base-de-données)
4. [Catalogue des endpoints](#-4-catalogue-des-endpoints)
5. [Fonctionnalités bonus](#-5-fonctionnalités-bonus)
6. [Tests automatisés](#-6-tests-automatisés)
7. [Tests avec Postman](#-7-tests-avec-postman)
8. [Architecture du projet](#-8-architecture-du-projet)
9. [Comptes de test](#-9-comptes-de-test)
10. [Livrables](#-10-livrables)

---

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

Puis définir la variable `JWT_SECRET` dans le fichier `.env`.

### Initialisation de la base de données

```bash
npm run db:push   # Génère les tables SQLite depuis src/db/schema.js
npm run seed      # Initialise la base (3 auteurs, 3 catégories, 4 livres, 2 utilisateurs, 1 emprunt)
```

### Démarrer le serveur

```bash
npm run dev       # Démarre le serveur en mode watch
```

L'API est disponible à l'adresse : **http://localhost:3000**

### Commandes utiles

| Commande | Description |
|---|---|
| `npm test` | Réinitialise automatiquement la base de données (`pretest`) et exécute l'ensemble des tests automatisés (unitaires et API) |
| `npm run db:studio` | Ouvre Drizzle Studio dans le navigateur pour explorer visuellement les tables et les données |

---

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

---

## 🗄️ 3. Conception de la base de données

Le schéma relationnel complet (tables, types, clés primaires **PK**, clés étrangères **FK** et cardinalités) est disponible dans :

📄 `docs/schema.pdf` (ou `docs/schema.png`)

### 1.1 Relations principales

| Relation | Type | Explication |
|---|---|---|
| Catégories → Livres | 1 → n | Une catégorie contient plusieurs livres ; un livre appartient à une seule catégorie |
| Auteurs → Livres | 1 → n | Un auteur peut écrire plusieurs livres |
| Utilisateurs → Emprunts | 1 → n | Un utilisateur peut effectuer plusieurs emprunts |
| Livres → Emprunts | 1 → n | Un livre peut apparaître dans plusieurs emprunts successifs |

### 1.2 Dans quelle table met-on la clé étrangère vers les catégories ? Pourquoi pas l'inverse ?

On place la clé étrangère `categorie_id` dans la table **`livres`**.

La relation entre `categories` et `livres` est de type **1 → n** : une catégorie regroupe plusieurs livres, mais un livre n'appartient qu'à une seule catégorie.

Placer `livre_id` dans `categories` limiterait chaque catégorie à un seul livre, ou obligerait à dupliquer le nom de la catégorie (ce qui violerait sa contrainte d'unicité `UNIQUE`).

### 1.3 Pourquoi les emprunts sont-ils une table à part, et pas une simple colonne « emprunté_par » dans la table livres ?

Une simple colonne dans `livres` **écraserait** l'information à chaque retour ou nouvel emprunt.

Créer une table dédiée `emprunts` permet de :

- conserver l'**historique complet** des emprunts (en cours et rendus) ;
- enregistrer les dates (`date_emprunt`, `date_retour_prevue`, `date_retour`) ;
- détecter les **retards** (`date_retour IS NULL` et date prévue dépassée) ;
- générer des **statistiques** (livres les plus empruntés, etc.).

### 1.4 Quelle est la relation entre utilisateurs et livres à travers la table emprunts ? Comment l'appelle-t-on ?

Il s'agit d'une relation **plusieurs-à-plusieurs (n ↔ n)** :

- un utilisateur peut emprunter plusieurs livres ;
- un livre peut être emprunté par plusieurs utilisateurs (successivement).

La table `emprunts` joue le rôle de **table d'association** (ou table de jonction) : elle contient les clés étrangères `utilisateur_id` et `livre_id`, ainsi que des attributs propres à la relation (dates d'emprunt et de retour).

### Règles métier

- Chaque livre appartient à une catégorie.
- Le nom d'une catégorie est unique.
- Un livre ne peut pas être emprunté par plusieurs personnes simultanément.
- La durée d'un emprunt est de **14 jours**.
- Un lecteur ne peut pas avoir plus de **3 emprunts en cours**.
- Seul le propriétaire de l'emprunt ou un administrateur peut restituer un livre.

---

## 🔌 4. Catalogue des endpoints

### Authentification

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/inscription` | Public | Créer un compte lecteur |
| POST | `/api/auth/connexion` | Public | Se connecter et obtenir un JWT |

### Auteurs

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/api/auteurs` | Public | Lister les auteurs |
| GET | `/api/auteurs/:id` | Public | Consulter un auteur |
| POST | `/api/auteurs` | Admin | Ajouter un auteur |

### Catégories

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | Lister les catégories avec leurs livres |
| POST | `/api/categories` | Admin | Créer une catégorie |

### Livres

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/api/livres` | Public | Lister les livres |
| GET | `/api/livres?recherche=...` | Public | Rechercher des livres |
| GET | `/api/livres?categorie=2` | Public | Filtrer par catégorie |
| GET | `/api/livres/:id` | Public | Consulter un livre |
| POST | `/api/livres` | Connecté | Ajouter un livre |
| PUT | `/api/livres/:id` | Connecté | Modifier un livre |
| DELETE | `/api/livres/:id` | Admin | Supprimer un livre |

### Emprunts

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/emprunts` | Connecté | Emprunter un livre |
| GET | `/api/emprunts/moi` | Connecté | Consulter ses emprunts |
| PATCH | `/api/emprunts/:id/retour` | Connecté | Restituer un livre |
| GET | `/api/emprunts` | Admin | Consulter tous les emprunts |
| GET | `/api/emprunts?enRetard=true` | Admin | Consulter les emprunts en retard |

---

## ⭐ 5. Fonctionnalités bonus

### 5.1 Statistiques des emprunts

**Endpoint :** `GET /api/stats/top-livres`

Affiche les trois livres les plus empruntés grâce aux fonctions d'agrégation `count()` et `groupBy()` de Drizzle ORM.

### 5.2 Documentation Swagger / OpenAPI

Documentation interactive des endpoints : **http://localhost:3000/api-docs**

Elle permet de consulter les routes et de tester les requêtes avec l'authentification JWT.

### 5.3 Interface React

Une interface utilisateur permettant de :

- se connecter ;
- consulter ses emprunts en cours et terminés ;
- restituer un livre avec le bouton « Rendre ».

Adresse : **http://localhost:3000/mes-emprunts**

---

## 🧪 6. Tests automatisés

Le projet utilise `node:test` et `supertest`.

### Tests unitaires

📁 `tests/emprunts.unit.test.js`

- Calcul de la date de retour prévue.
- Gestion des changements de mois et d'année.
- Détection des emprunts en retard.
- Limite de trois emprunts en cours.

### Tests API

📁 `tests/emprunts.api.test.js`

- Consultation des catégories.
- Permissions administrateur et lecteur.
- Authentification JWT.
- Emprunt d'un livre.
- Erreurs 401, 403, 404 et 409.
- Restitution d'un livre.

### Exécuter les tests

```bash
npm test
```

La suite complète inclut également les tests de base dans `tests/api.test.js`.

---

## 📮 7. Tests avec Postman

Les fichiers sont disponibles dans le dossier `docs/` :

| Fichier | Description |
|---|---|
| `biblio-v2.postman_collection.json` | Collection de requêtes API |
| `biblio-local.postman_environment.json` | Environnement local (`baseUrl`, `token`, `empruntId`) |
| `postman-runner.png` | Capture du Collection Runner |

### Exécution

1. Démarrer le serveur.
2. Importer la collection et l'environnement dans Postman.
3. Sélectionner l'environnement **Biblio local**.
4. Exécuter la collection avec le **Collection Runner**.
5. Vérifier les résultats des assertions.

---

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
├── drizzle.config.js
├── package.json
├── package-lock.json
└── README.md
```

---

## 👤 9. Comptes de test

Générés automatiquement par le script `seed.js` :

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@biblio.fr` | `admin123` |
| Lecteur | `lecteur@biblio.fr` | `lecteur123` |

---

## 📦 10. Livrables

Le dépôt GitHub contient :

- ✅ Code source complet de l'API
- ✅ README avec instructions d'installation et catalogue des endpoints
- ✅ Schéma relationnel de la base de données
- ✅ Réponses aux questions de conception (1.2 à 1.4)
- ✅ Collection Postman exportée
- ✅ Environnement Postman
- ✅ Capture du Collection Runner
- ✅ Tests unitaires et tests API

---

**Projet : Biblio API v2** — API & Webservices (ADDA75) — Projet réalisé en binôme ou trinôme.