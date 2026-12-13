import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "npm run build"          → site classique (dist/) qui parle à l'API Express
// "npm run build:artifact" → un seul fichier HTML (dist-artifact/) avec la base de données intégrée de Claude
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  // en développement, /api est redirigé vers le serveur Express (pas de problème de CORS ni de port)
  server: { proxy: { '/api': 'http://localhost:5050' } },
  build: { outDir: mode === 'artifact' ? 'dist-artifact' : 'dist' },
}));
