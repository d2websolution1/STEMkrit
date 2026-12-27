import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    center: { type: String, default: 'Noida' },
    courseTaken: { type: String, default: 'STEAM Program' },
    rating: { type: Number, default: 5 },
    quote: { type: String, required: true },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Testimonial', testimonialSchema);
