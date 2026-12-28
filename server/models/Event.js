import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    center: { type: String, default: 'Noida' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Workshop', 'Competition', 'Bootcamp', 'Seminar', 'Hackathon'], default: 'Workshop' },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    timeLabel: { type: String, default: '10:00 AM - 1:00 PM' },
    center: { type: String, default: 'Noida' },
    price: { type: Number, default: 0 },
    seats: { type: Number, default: 50 },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
    },
    status: { type: String, enum: ['upcoming', 'completed'], default: 'upcoming' },
    registrations: [registrationSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
