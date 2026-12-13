import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false }, // jamais renvoyé par défaut
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
    phone: String,
    address: String,
    city: String,
  },
  { timestamps: true }
);

// le mot de passe est haché avec bcrypt avant chaque enregistrement
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toPublic = function () {
  const { _id, name, email, role, phone, address, city } = this;
  return { id: _id, name, email, role, phone, address, city };
};

export default mongoose.model('User', userSchema);
