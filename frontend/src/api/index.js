import http from './http.js';
import demo from './demo.js';

// Choisit la source de données selon la cible de compilation :
// - site complet : API Express + MongoDB (http.js)
// - lien en ligne (page Claude) : back-end simulé dans le navigateur (demo.js)
export default import.meta.env.VITE_TARGET === 'artifact' ? demo : http;
