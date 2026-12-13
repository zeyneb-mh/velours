// Données de départ : 24 produits, 4 codes promo et un compte administrateur.
//   npm run seed  → vide la base puis la remplit à nouveau
import 'dotenv/config';
import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import Product from './models/Product.js';
import Promo from './models/Promo.js';
import User from './models/User.js';

const read = (f) => JSON.parse(readFileSync(new URL('./data/' + f, import.meta.url)));

export async function seed() {
  const products = read('products.json');
  const promos = read('promos.json');
  await Product.deleteMany({});
  await Promo.deleteMany({});
  await Product.insertMany(products.map(({ id, ...p }) => ({ slug: id, ...p })));
  await Promo.insertMany(promos);
  const email = (process.env.ADMIN_EMAIL || 'admin@velours.tn').toLowerCase();
  await User.deleteOne({ email });
  await User.create({ name: 'Administrateur', email, password: process.env.ADMIN_PASSWORD || 'admin123', role: 'admin' });
  console.log(`${products.length} produits, ${promos.length} codes promo et le compte admin ${email} ajoutés.`);
}

// Augmenter ce numéro remplace le catalogue (produits) au prochain démarrage.
const CATALOG_VERSION = 22;
const Meta = mongoose.models.Meta || mongoose.model('Meta', new mongoose.Schema({ key: String, value: Number }));

export async function seedIfEmpty() {
  if ((await Product.countDocuments()) === 0) {
    await seed();
    return Meta.updateOne({ key: 'catalog' }, { value: CATALOG_VERSION }, { upsert: true });
  }
  const meta = await Meta.findOne({ key: 'catalog' });
  if (!meta || meta.value < CATALOG_VERSION) {
    const products = read('products.json');
    await Product.deleteMany({});
    await Product.insertMany(products.map(({ id, ...p }) => ({ slug: id, ...p })));
    await Meta.updateOne({ key: 'catalog' }, { value: CATALOG_VERSION }, { upsert: true });
    console.log(`Nouveau catalogue chargé : ${products.length} produits.`);
    return;
  }
  // base déjà remplie : on ajoute seulement les produits qui n'existent pas encore
  const existing = new Set((await Product.find({}, 'slug')).map((p) => p.slug));
  const missing = read('products.json').filter((p) => !existing.has(p.id));
  if (missing.length) {
    await Product.insertMany(missing.map(({ id, ...p }) => ({ slug: id, ...p })));
    console.log(`${missing.length} nouveaux produits ajoutés.`);
  }
}

// lancé directement avec "npm run seed"
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const { connectDB } = await import('./db.js');
  await connectDB();
  await seed();
  await mongoose.disconnect();
  process.exit(0);
}
