import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: [
        'Robotics Kits',
        'Microcontrollers & IoT',
        'Drones & Aeromodelling',
        '3D Printing & Prototyping',
        'AI & Coding Books',
        'Science & STEM Kits',
        'Sensors & Modules',
        'Lab Equipment',
      ],
      required: true,
    },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: 0 },
    stock: { type: Number, default: 25 },
    rating: { type: Number, default: 4.7 },
    image: { type: String, default: '' },
    description: { type: String, required: true },
    badge: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
