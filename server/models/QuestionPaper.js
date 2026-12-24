import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: {
    type: [String],
    validate: [(arr) => arr.length >= 2, 'At least 2 options required'],
  },
  correctOptionIndex: { type: Number, required: true, min: 0 },
  marks: { type: Number, default: 4 },
  explanation: { type: String, default: '' },
});

const questionPaperSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    testSeries: { type: mongoose.Schema.Types.ObjectId, ref: 'TestSeries', required: true },
    subject: { type: String, default: 'STEAM Assessment' },
    durationMinutes: { type: Number, default: 30 },
    passingPercentage: { type: Number, default: 40 },
    instructions: {
      type: String,
      default: 'Read each question carefully. Select the best option. Auto-submits when the timer ends.',
    },
    questions: [questionSchema],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('QuestionPaper', questionPaperSchema);
