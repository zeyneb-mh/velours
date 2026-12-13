// Connexion à MongoDB.
// - Si MONGODB_URI est renseigné (.env) : on se connecte à cette base (locale ou MongoDB Atlas).
// - Sinon (développement) : on lance une base MongoDB intégrée, gardée dans le dossier .mongo-data,
//   et on la remplit automatiquement la première fois. Aucune installation de MongoDB n'est nécessaire.
import mongoose from 'mongoose';
import { mkdirSync } from 'fs';
import { seedIfEmpty } from './seed.js';

export async function connectDB() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = new URL('./.mongo-data', import.meta.url).pathname;
    mkdirSync(dbPath, { recursive: true });
    // si la base d'un lancement précédent est encore en train de s'arrêter, on réessaie quelques fois
    for (let i = 1; ; i++) {
      try {
        const server = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger', port: 27018 } });
        uri = server.getUri('velours');
        console.log('Base MongoDB intégrée démarrée (données dans backend/.mongo-data)');
        break;
      } catch (e) {
        const busy = /already in use|DBPathInUse|lock file/.test(String(e.message));
        if (!busy || i >= 15) throw e;
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  await mongoose.connect(uri);
  await seedIfEmpty();
}
