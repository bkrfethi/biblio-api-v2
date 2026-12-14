import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateRetourPrevue, estEnRetard, peutEmprunter } from '../src/utils/emprunts.js';

test('dateRetourPrevue ajoute 14 jours dans le même mois', () => {
  assert.equal(dateRetourPrevue('2026-12-01'), '2026-12-15');
});

test('dateRetourPrevue gère le changement de mois et d\'année', () => {
  assert.equal(dateRetourPrevue('2026-12-25'), '2027-01-08');
});

test('estEnRetard retourne false si le livre est déjà rendu', () => {
  const emprunt = { dateRetourPrevue: '2026-12-01', dateRetour: '2026-12-10' };
  assert.equal(estEnRetard(emprunt, new Date('2026-12-20')), false);
});

test('estEnRetard retourne true si en cours et date prévue dépassée', () => {
  const emprunt = { dateRetourPrevue: '2026-12-15', dateRetour: null };
  assert.equal(estEnRetard(emprunt, new Date('2026-12-20')), true);
});

test('estEnRetard retourne false si en cours et dans les temps', () => {
  const emprunt = { dateRetourPrevue: '2026-12-25', dateRetour: null };
  assert.equal(estEnRetard(emprunt, new Date('2026-12-20')), false);
});

test('peutEmprunter respecte la limite de 3 emprunts', () => {
  assert.equal(peutEmprunter(2), true);
  assert.equal(peutEmprunter(3), false);
});