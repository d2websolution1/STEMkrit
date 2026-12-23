import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    type: { type: String, enum: ['contact', 'registration', 'support', 'newsletter'], default: 'contact' },
    center: { type: String, default: 'Noida' },
    subject: { type: String, default: 'General Enquiry' },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
