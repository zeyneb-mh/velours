import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  { productId: String, name: String, type: String, color: Object, size: String, qty: Number, price: Number },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = commande sans compte
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
    },
    items: [itemSchema],
    subtotal: Number,
    discount: Number,
    shipping: Number,
    total: Number,
    promoCode: { type: String, default: null },
    payment: { type: String, enum: ['livraison', 'carte'], default: 'livraison' },
    status: { type: String, enum: ['nouvelle', 'expédiée', 'livrée', 'annulée'], default: 'nouvelle' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
