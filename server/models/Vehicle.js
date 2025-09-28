import mongoose from '../mongo.js';

const vehicleSchema = new mongoose.Schema({
  make: String,
  model: String,
  year: Number,
  type: String,
  fuel_type: String,
  transmission: String,
  seats: Number,
  price_per_day: Number,
  image_url: String,
  features: [String],
  available: { type: Boolean, default: true }
}, { timestamps: true });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);
export default Vehicle;
