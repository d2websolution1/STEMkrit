import express from 'express';
import TestSeries from '../models/TestSeries.js';
import QuestionPaper from '../models/QuestionPaper.js';
import ExamAttempt from '../models/ExamAttempt.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

// --- TEST SERIES ---
router.get('/series', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    const [seriesList, papers] = await Promise.all([
      TestSeries.find(filter).sort({ createdAt: -1 }).lean(),
      QuestionPaper.find().select('testSeries durationMinutes questions').lean(),
    ]);

    const enriched = seriesList.map((s) => {
      const seriesPapers = papers.filter((p) => p.testSeries.toString() === s._id.toString());
      const totalQuestions = seriesPapers.reduce((sum, p) => sum + (p.questions?.length || 0), 0);
      return {
        ...s,
        papersCount: seriesPapers.length,
        totalQuestions,
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/series', protect, adminOnly, async (req, res) => {
  try {
    const series = await TestSeries.create(req.body);
    emitDataUpdate(req, 'exams');
    res.status(201).json(series);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/series/:id', protect, adminOnly, async (req, res) => {
  try {
    const series = await TestSeries.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!series) return res.status(404).json({ message: 'Test series not found' });
    emitDataUpdate(req, 'exams');
    res.json(series);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/series/:id', protect, adminOnly, async (req, res) => {
  try {
    await QuestionPaper.deleteMany({ testSeries: req.params.id });
    await TestSeries.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'exams');
    res.json({ message: 'Test series and its question papers deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- QUESTION PAPERS ---
router.get('/papers', async (req, res) => {
  try {
    const { seriesId, includeAnswers } = req.query;
    const filter = {};
    if (seriesId) filter.testSeries = seriesId;
    const papers = await QuestionPaper.find(filter)
      .populate('testSeries', 'title category')
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = papers.map((p) => {
      const totalMarks = (p.questions || []).reduce((s, q) => s + (q.marks || 4), 0);
      return {
        ...p,
        totalMarks,
        questionsCount: p.questions?.length || 0,
        questions:
          includeAnswers === 'true'
            ? p.questions
            : (p.questions || []).map(({ correctOptionIndex, explanation, ...rest }) => rest),
      };
    });

    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/papers/:id', protect, async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id)
      .populate('testSeries', 'title category')
      .lean();
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });

    const totalMarks = (paper.questions || []).reduce((s, q) => s + (q.marks || 4), 0);
    const isAdmin = req.user.role === 'admin';

    res.json({
      ...paper,
      totalMarks,
      questions: isAdmin
        ? paper.questions
        : (paper.questions || []).map(({ correctOptionIndex, explanation, ...rest }) => rest),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/papers', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.create(req.body);
    emitDataUpdate(req, 'exams');
    res.status(201).json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/papers/:id', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });
    emitDataUpdate(req, 'exams');
    res.json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/papers/:id/questions', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });
    paper.questions.push(req.body);
    await paper.save();
    emitDataUpdate(req, 'exams');
    res.status(201).json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/papers/:id', protect, adminOnly, async (req, res) => {
  try {
    await QuestionPaper.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'exams');
    res.json({ message: 'Question paper deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- EXAMINATION SUBMISSION & RESULTS ---
router.post('/papers/:id/submit', protect, async (req, res) => {
  try {
    const { answers = [], timeTakenSeconds = 0 } = req.body;
    const paper = await QuestionPaper.findById(req.params.id).populate('testSeries', 'title');
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });

    let score = 0;
    let totalMarks = 0;

    const gradedAnswers = paper.questions.map((q, idx) => {
      const qMarks = q.marks || 4;
      totalMarks += qMarks;
      const selected = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = selected === q.correctOptionIndex;
      const marksAwarded = isCorrect ? qMarks : 0;
      score += marksAwarded;
      return {
        questionIndex: idx,
        selectedOptionIndex: selected,
        isCorrect,
        marksAwarded,
      };
    });

    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const passed = percentage >= (paper.passingPercentage || 40);

    const attempt = await ExamAttempt.create({
      student: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      questionPaper: paper._id,
      paperTitle: paper.title,
      testSeriesTitle: paper.testSeries?.title || 'STEMkrit Test Series',
      answers: gradedAnswers,
      score,
      totalMarks,
      percentage,
      passed,
      timeTakenSeconds,
    });

    emitDataUpdate(req, 'exams');
    emitDataUpdate(req, 'exam-attempts');

    const review = paper.questions.map((q, idx) => ({
      questionText: q.questionText,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      selectedOptionIndex: gradedAnswers[idx].selectedOptionIndex,
      isCorrect: gradedAnswers[idx].isCorrect,
      marks: q.marks || 4,
      explanation: q.explanation || '',
    }));

    res.status(201).json({ attempt, review });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/attempts/my', protect, async (req, res) => {
  try {
    const attempts = await ExamAttempt.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/attempts', protect, adminOnly, async (req, res) => {
  try {
    const attempts = await ExamAttempt.find().sort({ createdAt: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
