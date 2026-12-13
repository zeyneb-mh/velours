import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import productRoutes from './routes/products.js';
import promoRoutes from './routes/promos.js';
import orderRoutes from './routes/orders.js';
import authRoutes from './routes/auth.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || '*' }));
app.use(express.json({ limit: '15mb' })); // les photos importées depuis l'administration arrivent en base64

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/products', productRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);

// gestion des erreurs
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.name === 'ValidationError' || err.code === 11000 ? 400 : 500;
  res.status(status).json({ message: status === 400 ? 'Données invalides ou déjà existantes.' : 'Erreur serveur.' });
});

const PORT = process.env.PORT || 5050;

export async function start() {
  await connectDB();
  return app.listen(PORT, () => console.log(`API VELOURS prête sur http://localhost:${PORT}`));
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  start().catch((e) => { console.error('Démarrage impossible :', e.message); process.exit(1); });
}

export default app;
