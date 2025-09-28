import mongoose from '../mongo.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  role: { type: String, default: 'customer' },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
