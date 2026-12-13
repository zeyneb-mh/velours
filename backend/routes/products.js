import { Router } from 'express';
import Product from '../models/Product.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/products?category=femme&q=jean&sort=price-asc&promo=1&new=1
router.get('/', async (req, res, next) => {
  try {
    const { category, q, sort, promo } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (q) filter.name = { $regex: q, $options: 'i' };
    if (promo) filter.oldPrice = { $ne: null };
    if (req.query.new) filter.isNew = true;
    const sorts = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, new: { createdAt: -1 } };
    const products = await Product.find(filter).sort(sorts[sort] || { _id: 1 });
    res.json(products);
  } catch (e) { next(e); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const p = await Product.findOne({ slug: req.params.slug });
    if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
    res.json(p);
  } catch (e) { next(e); }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); }
});

router.put('/:slug', requireAdmin, async (req, res, next) => {
  try {
    const p = await Product.findOneAndUpdate({ slug: req.params.slug }, req.body, { new: true, runValidators: true });
    if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
    res.json(p);
  } catch (e) { next(e); }
});

router.delete('/:slug', requireAdmin, async (req, res, next) => {
  try { await Product.deleteOne({ slug: req.params.slug }); res.status(204).end(); } catch (e) { next(e); }
});

export default router;
