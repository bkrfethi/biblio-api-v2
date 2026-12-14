import { Router } from 'express';
import { z } from 'zod';
import { eq, and, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { emprunts, livres } from '../db/schema.js';
import { validate } from '../middlewares/validate.js';
import { authentifier, autoriser } from '../middlewares/auth.js';
import { formaterDate, dateRetourPrevue, estEnRetard, peutEmprunter } from '../utils/emprunts.js';

const router = Router();
const EmpruntSchema = z.object({
  livreId: z.number().int().positive(),
});

// POST /api/emprunts (connecté)
router.post('/', authentifier, validate(EmpruntSchema), (req, res) => {
  const { livreId } = req.body;
  const utilisateurId = req.utilisateur.id;

  const livre = db.select().from(livres).where(eq(livres.id, livreId)).get();
  if (!livre) return res.status(404).json({ erreur: 'Livre introuvable' });

  const dejaEmprunte = db.select().from(emprunts)
    .where(and(eq(emprunts.livreId, livreId), isNull(emprunts.dateRetour)))
    .get();
  if (dejaEmprunte) return res.status(409).json({ erreur: 'Livre déjà emprunté' });

  const empruntsUtilisateur = db.select().from(emprunts)
    .where(and(eq(emprunts.utilisateurId, utilisateurId), isNull(emprunts.dateRetour)))
    .all();
  if (!peutEmprunter(empruntsUtilisateur.length)) {
    return res.status(409).json({ erreur: 'Limite de 3 emprunts en cours atteinte' });
  }

  // 4. Création de l'emprunt
  const dateEmprunt = formaterDate();
  const [nouvelEmprunt] = db.insert(emprunts).values({
    livreId,
    utilisateurId,
    dateEmprunt,
    dateRetourPrevue: dateRetourPrevue(dateEmprunt),
    dateRetour: null,
  }).returning().all();

  res.status(201).json(nouvelEmprunt);
});

// GET /api/emprunts/moi (connecté) — DOIT être avant /:id
router.get('/moi', authentifier, (req, res) => {
  const mesEmprunts = db.query.emprunts.findMany({
    where: eq(emprunts.utilisateurId, req.utilisateur.id),
    with: { livre: true },
  }).sync();
  res.json(mesEmprunts);
});

// PATCH /api/emprunts/:id/retour (connecté : propriétaire ou admin)
router.patch('/:id/retour', authentifier, (req, res) => {
  const id = Number(req.params.id);
  const emprunt = db.select().from(emprunts).where(eq(emprunts.id, id)).get();

  if (!emprunt) return res.status(404).json({ erreur: 'Emprunt introuvable' });
  if (emprunt.utilisateurId !== req.utilisateur.id && req.utilisateur.role !== 'admin') {
    return res.status(403).json({ erreur: 'Accès interdit à cet emprunt' });
  }
  if (emprunt.dateRetour) {
    return res.status(409).json({ erreur: 'Ce livre a déjà été rendu' });
  }

  const [empruntMisAJour] = db.update(emprunts)
    .set({ dateRetour: formaterDate() })
    .where(eq(emprunts.id, id))
    .returning()
    .all();

  res.json(empruntMisAJour);
});

// GET /api/emprunts?enRetard=true (admin)
router.get('/', authentifier, autoriser('admin'), (req, res) => {
  let liste = db.query.emprunts.findMany({
    with: { livre: true, utilisateur: { columns: { id: true, email: true, role: true } } },
  }).sync();

  if (req.query.enRetard === 'true') {
    liste = liste.filter((e) => estEnRetard(e));
  }

  res.json(liste);
});

export default router;