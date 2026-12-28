import mongoose from 'mongoose';

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['ATL Labs', 'Workshops', 'Student Projects', 'Competitions', 'Campus'],
      default: 'ATL Labs',
    },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    url: { type: String, required: true },
    caption: { type: String, default: '' },
    center: { type: String, default: 'Noida' },
  },
  { timestamps: true }
);

export default mongoose.model('GalleryItem', galleryItemSchema);
