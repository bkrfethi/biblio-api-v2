import bcrypt from 'bcryptjs';
import { sql } from 'drizzle-orm';
import { db } from './index.js';
import { auteurs, categories, livres, utilisateurs, emprunts } from './schema.js';
import { formaterDate, dateRetourPrevue } from '../utils/emprunts.js';

// Nettoyage dans l'ordre inverse des clés étrangères
db.delete(emprunts).run();
db.delete(livres).run();
db.delete(auteurs).run();
db.delete(categories).run();
db.delete(utilisateurs).run();
db.run(sql`DELETE FROM sqlite_sequence`);

const [hugo, camus, sx] = db.insert(auteurs).values([
  { nom: 'Hugo', pays: 'France' },
  { nom: 'Camus', pays: 'France' },
  { nom: 'Saint-Exupéry', pays: 'France' },
]).returning().all();

const [roman, jeunesse, philo] = db.insert(categories).values([
  { nom: 'Roman' },
  { nom: 'Jeunesse' },
  { nom: 'Philosophie' },
]).returning().all();

const [miserables, notreDame, etranger, petitPrince] = db.insert(livres).values([
  { titre: 'Les Misérables', annee: 1862, auteurId: hugo.id, categorieId: roman.id },
  { titre: 'Notre-Dame de Paris', annee: 1831, auteurId: hugo.id, categorieId: roman.id },
  { titre: "L'Étranger", annee: 1942, auteurId: camus.id, categorieId: philo.id },
  { titre: 'Le Petit Prince', annee: 1943, auteurId: sx.id, categorieId: jeunesse.id },
]).returning().all();

const [admin, lecteur] = db.insert(utilisateurs).values([
  { email: 'admin@biblio.fr', motDePasse: bcrypt.hashSync('admin123', 10), role: 'admin' },
  { email: 'lecteur@biblio.fr', motDePasse: bcrypt.hashSync('lecteur123', 10), role: 'lecteur' },
]).returning().all();

const aujourdhui = formaterDate();
db.insert(emprunts).values([
  {
    livreId: miserables.id,
    utilisateurId: lecteur.id,
    dateEmprunt: aujourdhui,
    dateRetourPrevue: dateRetourPrevue(aujourdhui),
    dateRetour: null,
  },
]).run();

console.log('✅ Base remplie : 3 auteurs, 3 catégories, 4 livres, 2 utilisateurs, 1 emprunt');