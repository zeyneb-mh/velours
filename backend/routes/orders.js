import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Promo from '../models/Promo.js';
import { requireAdmin, requireAuth, optionalAuth } from '../middleware/auth.js';
import { computeTotals } from '../utils/pricing.js';

const router = Router();

// POST /api/orders : le serveur recalcule tout à partir des prix en base
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { customer, items = [], promoCode, payment } = req.body;
    if (!items.length) return res.status(400).json({ message: 'Le panier est vide.' });

    const lines = [];
    for (const it of items) {
      const p = await Product.findOne({ slug: it.productId });
      if (!p) return res.status(400).json({ message: `Produit introuvable : ${it.productId}` });
      if (p.stock < it.qty) return res.status(400).json({ message: `Stock insuffisant pour ${p.name}.` });
      lines.push({ productId: p.slug, name: p.name, type: p.type, color: it.color, size: it.size, qty: it.qty, price: p.price });
    }

    const promo = promoCode ? await Promo.findOne({ code: String(promoCode).toUpperCase() }) : null;
    const totals = computeTotals(lines, promo);
    const number = 'VL-' + Date.now().toString(36).toUpperCase().slice(-6);

    const order = await Order.create({
      number, customer, items: lines, payment, user: req.user?.id || null,
      promoCode: totals.promoValid ? promo.code : null,
      subtotal: totals.subtotal, discount: totals.discount, shipping: totals.shipping, total: totals.total,
    });

    // mise à jour du stock
    for (const l of lines) await Product.updateOne({ slug: l.productId }, { $inc: { stock: -l.qty } });

    res.status(201).json(order);
  } catch (e) { next(e); }
});

// GET /api/orders/mine → historique du client connecté
router.get('/mine', requireAuth, async (req, res, next) => {
  try { res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.get('/', requireAdmin, async (_req, res, next) => {
  try { res.json(await Order.find().sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.patch('/:number', requireAdmin, async (req, res, next) => {
  try {
    res.json(await Order.findOneAndUpdate({ number: req.params.number }, { status: req.body.status }, { new: true }));
  } catch (e) { next(e); }
});

export default router;
