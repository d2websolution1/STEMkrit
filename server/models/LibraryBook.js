import mongoose from 'mongoose';

const libraryBookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, default: '' },
    category: { type: String, default: 'Robotics & AI' },
    center: { type: String, default: 'Noida' },
    totalCopies: { type: Number, default: 10 },
    availableCopies: { type: Number, default: 10 },
    issuedRecords: [
      {
        borrowerName: { type: String, required: true },
        borrowerEmail: { type: String, default: '' },
        issuedAt: { type: Date, default: Date.now },
        returned: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('LibraryBook', libraryBookSchema);
