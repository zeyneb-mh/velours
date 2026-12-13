import mongoose from 'mongoose';

const promoSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percent', 'fixed', 'shipping'], required: true },
    value: { type: Number, default: 0 },
    minTotal: { type: Number, default: 0 }, // montant minimum du panier
    active: { type: Boolean, default: true },
    label: String,
  },
  { timestamps: true }
);

export default mongoose.model('Promo', promoSchema);
