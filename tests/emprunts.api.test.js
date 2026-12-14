import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

test('GET /api/categories renvoie 200 et la liste avec livres', async () => {
  const rep = await request(app).get('/api/categories');
  assert.equal(rep.status, 200);
  assert.ok(Array.isArray(rep.body));
  assert.ok(rep.body.length >= 3);
});

test('POST /api/categories en lecteur renvoie 403', async () => {
  const { body } = await request(app).post('/api/auth/connexion').send({ email: 'lecteur@biblio.fr', motDePasse: 'lecteur123' });
  const rep = await request(app).post('/api/categories').set('Authorization', `Bearer ${body.token}`).send({ nom: 'Manga' });
  assert.equal(rep.status, 403);
});

test('POST /api/categories en admin renvoie 201', async () => {
  const { body } = await request(app).post('/api/auth/connexion').send({ email: 'admin@biblio.fr', motDePasse: 'admin123' });
  const rep = await request(app).post('/api/categories').set('Authorization', `Bearer ${body.token}`).send({ nom: 'Science-Fiction' });
  assert.equal(rep.status, 201);
});

test('POST /api/emprunts sans token → 401 ; livre inconnu → 404', async () => {
  const rep401 = await request(app).post('/api/emprunts').send({ livreId: 2 });
  assert.equal(rep401.status, 401);

  const { body } = await request(app).post('/api/auth/connexion').send({ email: 'lecteur@biblio.fr', motDePasse: 'lecteur123' });
  const rep404 = await request(app).post('/api/emprunts').set('Authorization', `Bearer ${body.token}`).send({ livreId: 999 });
  assert.equal(rep404.status, 404);
});

test('Cycle complet : emprunter libre (201) → ré-emprunter (409) → rendre (200) → re-rendre (409)', async () => {
  const { body } = await request(app).post('/api/auth/connexion').send({ email: 'lecteur@biblio.fr', motDePasse: 'lecteur123' });
  const authHeader = `Bearer ${body.token}`;

  // Livre 2 est libre dans le seed
  const emp1 = await request(app).post('/api/emprunts').set('Authorization', authHeader).send({ livreId: 2 });
  assert.equal(emp1.status, 201);
  const empruntId = emp1.body.id;

  // 2e emprunt du même livre -> 409
  const emp2 = await request(app).post('/api/emprunts').set('Authorization', authHeader).send({ livreId: 2 });
  assert.equal(emp2.status, 409);

  // Rendre le livre -> 200
  const ret1 = await request(app).patch(`/api/emprunts/${empruntId}/retour`).set('Authorization', authHeader);
  assert.equal(ret1.status, 200);
  assert.ok(ret1.body.dateRetour);

  // Rendre une 2e fois -> 409
  const ret2 = await request(app).patch(`/api/emprunts/${empruntId}/retour`).set('Authorization', authHeader);
  assert.equal(ret2.status, 409);
});