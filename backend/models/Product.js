import mongoose from 'mongoose';

// chaque couleur a sa photo principale (image) et des photos en plus (images : autres poses)
const colorSchema = new mongoose.Schema({ name: String, hex: String, image: String, images: [String], original: Boolean }, { _id: false });

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ['homme', 'femme', 'enfant'], required: true },
    type: { type: String, required: true }, // tshirt, jeans, dress… (sert à l'illustration)
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null }, // prix barré si le produit est soldé
    colors: [colorSchema],
    sizes: [String],
    isNew: { type: Boolean, default: false },
    stock: { type: Number, default: 0, min: 0 },
    description: String,
    image: String, // photo de l'article seul
    images: [String], // autres photos de l'article seul
    worn: [String], // photos portées par une personne
    recolor: { type: Boolean, default: false }, // recolorer la photo pour chaque couleur
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

export default mongoose.model('Product', productSchema);
