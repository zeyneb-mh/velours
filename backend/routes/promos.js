import { Router } from 'express';
import Promo from '../models/Promo.js';
import { requireAdmin } from '../middleware/auth.js';
import { checkPromo } from '../utils/pricing.js';

const router = Router();

// POST /api/promos/check { code, subtotal } → vérifie un code côté serveur
router.post('/check', async (req, res, next) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const promo = await Promo.findOne({ code });
    const result = checkPromo(promo, Number(req.body.subtotal) || 0);
    res.status(result.ok ? 200 : 400).json({ ...result, promo: result.ok ? promo : null });
  } catch (e) { next(e); }
});

router.get('/', requireAdmin, async (_req, res, next) => {
  try { res.json(await Promo.find().sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await Promo.create(req.body)); } catch (e) { next(e); }
});

router.put('/:code', requireAdmin, async (req, res, next) => {
  try {
    res.json(await Promo.findOneAndUpdate({ code: req.params.code.toUpperCase() }, req.body, { new: true }));
  } catch (e) { next(e); }
});

router.delete('/:code', requireAdmin, async (req, res, next) => {
  try { await Promo.deleteOne({ code: req.params.code.toUpperCase() }); res.status(204).end(); } catch (e) { next(e); }
});

export default router;
