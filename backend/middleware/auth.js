import jwt from 'jsonwebtoken';

export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

function readToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try { return jwt.verify(header.slice(7), process.env.JWT_SECRET); } catch { return null; }
}

/** Ajoute req.user si un jeton valide est présent, sans bloquer sinon. */
export function optionalAuth(req, _res, next) {
  req.user = readToken(req);
  next();
}

/** Bloque si l'utilisateur n'est pas connecté. */
export function requireAuth(req, res, next) {
  req.user = readToken(req);
  if (!req.user) return res.status(401).json({ message: 'Veuillez vous connecter.' });
  next();
}

/** Bloque si l'utilisateur n'est pas administrateur. */
export function requireAdmin(req, res, next) {
  req.user = readToken(req);
  if (!req.user) return res.status(401).json({ message: 'Connexion administrateur requise.' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Accès réservé aux administrateurs.' });
  next();
}
