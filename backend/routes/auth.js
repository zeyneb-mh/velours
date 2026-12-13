import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register { name, email, password } → inscription client
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    if (password.length < 6) return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Un compte existe déjà avec cet e-mail.' });
    const user = await User.create({ name, email, password, role: 'client' });
    res.status(201).json({ token: signToken(user), user: user.toPublic() });
  } catch (e) { next(e); }
});

// POST /api/auth/login { email, password } → connexion client ou admin
router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.checkPassword(req.body.password || '')))
      return res.status(401).json({ message: 'E-mail ou mot de passe incorrect.' });
    res.json({ token: signToken(user), user: user.toPublic() });
  } catch (e) { next(e); }
});

// GET /api/auth/me → profil de l'utilisateur connecté
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Compte introuvable.' });
    res.json(user.toPublic());
  } catch (e) { next(e); }
});

// PUT /api/auth/me → mise à jour du profil (nom, téléphone, adresse)
router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, phone, address, city } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, phone, address, city }, { new: true });
    res.json(user.toPublic());
  } catch (e) { next(e); }
});

export default router;
