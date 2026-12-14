import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

export const auteurs = sqliteTable('auteurs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull().unique(),
  pays: text('pays'),
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull().unique(),
});

export const livres = sqliteTable('livres', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titre: text('titre').notNull(),
  annee: integer('annee'),
  auteurId: integer('auteur_id').notNull().references(() => auteurs.id, { onDelete: 'cascade' }),
  categorieId: integer('categorie_id').notNull().references(() => categories.id, { onDelete: 'restrict' }),
});

export const utilisateurs = sqliteTable('utilisateurs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  motDePasse: text('mot_de_passe').notNull(),
  role: text('role', { enum: ['lecteur', 'admin'] }).notNull().default('lecteur'),
});

export const emprunts = sqliteTable('emprunts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  livreId: integer('livre_id').notNull().references(() => livres.id, { onDelete: 'cascade' }),
  utilisateurId: integer('utilisateur_id').notNull().references(() => utilisateurs.id, { onDelete: 'cascade' }),
  dateEmprunt: text('date_emprunt').notNull(),
  dateRetourPrevue: text('date_retour_prevue').notNull(),
  dateRetour: text('date_retour'), 
});

// --- RELATIONS ---
export const auteursRelations = relations(auteurs, ({ many }) => ({
  livres: many(livres),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  livres: many(livres),
}));

export const livresRelations = relations(livres, ({ one, many }) => ({
  auteur: one(auteurs, { fields: [livres.auteurId], references: [auteurs.id] }),
  categorie: one(categories, { fields: [livres.categorieId], references: [categories.id] }),
  emprunts: many(emprunts),
}));

export const utilisateursRelations = relations(utilisateurs, ({ many }) => ({
  emprunts: many(emprunts),
}));

export const empruntsRelations = relations(emprunts, ({ one }) => ({
  livre: one(livres, { fields: [emprunts.livreId], references: [livres.id] }),
  utilisateur: one(utilisateurs, { fields: [emprunts.utilisateurId], references: [utilisateurs.id] }),
}));