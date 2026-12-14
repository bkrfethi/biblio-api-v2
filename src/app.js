import path from 'path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swagger.js';

import auteursRouter from './routes/auteurs.js';
import authRouter from './routes/auth.js';
import livresRouter from './routes/livres.js';
import categoriesRouter from './routes/categories.js';
import empruntsRouter from './routes/emprunts.js';
import statsRouter from './routes/stats.js';
import { routeInconnue, gestionErreurs } from './middlewares/erreurs.js';

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Routes principales
app.use('/api/auth', authRouter);
app.use('/api/auteurs', auteursRouter);
app.use('/api/livres', livresRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/emprunts', empruntsRouter);

// Routes Bonus
app.use('/api/stats', statsRouter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/mes-emprunts', (req, res) => {
  res.sendFile(path.resolve('public/index.html'));
});

app.use(routeInconnue);
app.use(gestionErreurs);

export default app;