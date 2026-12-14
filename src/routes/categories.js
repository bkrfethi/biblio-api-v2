import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { categories } from '../db/schema.js';
import { validate } from '../middlewares/validate.js';
import { authentifier, autoriser } from '../middlewares/auth.js';

const router = Router();
const CategorieSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
});

// GET /api/categories (public)
router.get('/', (req, res) => {
  const liste = db.query.categories.findMany({
    with: { livres: true },
  }).sync();
  res.json(liste);
});

// POST /api/categories (admin)
router.post('/', authentifier, autoriser('admin'), validate(CategorieSchema), (req, res) => {
  const [categorie] = db.insert(categories).values(req.body).returning().all();
  res.status(201).json(categorie);
});

export default router;