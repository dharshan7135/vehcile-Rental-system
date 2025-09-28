import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  total_amount: { type: Number, required: true },
  days: { type: Number, required: true },
  status: { type: String, default: 'pending' },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('Booking', BookingSchema);
