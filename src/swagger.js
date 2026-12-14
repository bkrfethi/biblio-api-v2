export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Biblio API v2',
    version: '2.0.0',
    description: 'API de gestion de bibliothèque (livres, catégories, emprunts et statistiques)',
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/api/categories': {
      get: {
        summary: 'Lister les catégories avec leurs livres',
        responses: { 200: { description: 'Liste des catégories' } },
      },
      post: {
        summary: 'Créer une catégorie (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', properties: { nom: { type: 'string', example: 'Science-Fiction' } } } } },
        },
        responses: { 201: { description: 'Catégorie créée' }, 400: { description: 'Données invalides' }, 403: { description: 'Accès interdit' }, 409: { description: 'Nom déjà pris' } },
      },
    },
    '/api/emprunts': {
      get: {
        summary: 'Lister tous les emprunts (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'enRetard', in: 'query', schema: { type: 'boolean' }, description: 'Filtrer uniquement les emprunts en retard' }],
        responses: { 200: { description: 'Liste des emprunts' }, 403: { description: 'Accès interdit' } },
      },
      post: {
        summary: 'Emprunter un livre (Connecté)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', properties: { livreId: { type: 'integer', example: 2 } } } } },
        },
        responses: { 201: { description: 'Emprunt créé' }, 404: { description: 'Livre inconnu' }, 409: { description: 'Déjà emprunté ou limite de 3 atteinte' } },
      },
    },
    '/api/emprunts/moi': {
      get: {
        summary: 'Mes emprunts en cours et rendus (Connecté)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Liste des emprunts de l’utilisateur' } },
      },
    },
    '/api/emprunts/{id}/retour': {
      patch: {
        summary: 'Rendre un livre emprunté (Propriétaire ou Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Livre rendu' }, 403: { description: 'Non autorisé' }, 404: { description: 'Introuvable' }, 409: { description: 'Déjà rendu' } },
      },
    },
    '/api/stats/top-livres': {
      get: {
        summary: 'Top 3 des livres les plus empruntés',
        responses: { 200: { description: 'Top 3 des livres' } },
      },
    },
  },
};