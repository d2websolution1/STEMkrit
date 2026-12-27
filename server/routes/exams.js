import express from 'express';
import TestSeries from '../models/TestSeries.js';
import QuestionPaper from '../models/QuestionPaper.js';
import ExamAttempt from '../models/ExamAttempt.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

// Rich built-in STEAM Question Bank for instant Auto-Generation
const QUESTION_BANK = {
  'Web Development': [
    {
      questionText: 'Which hook is used to manage local component state in functional React components?',
      options: ['useEffect', 'useState', 'useContext', 'useRef'],
      correctOptionIndex: 1,
      explanation: 'useState returns the current state value and a setter function to update it.',
    },
    {
      questionText: 'Which HTML5 semantic tag represents the primary navigation links of a page?',
      options: ['<section>', '<nav>', '<aside>', '<article>'],
      correctOptionIndex: 1,
      explanation: 'The <nav> element defines a block of major navigation links.',
    },
    {
      questionText: 'In CSS Flexbox, which property aligns items along the main axis?',
      options: ['align-items', 'justify-content', 'flex-wrap', 'place-self'],
      correctOptionIndex: 1,
      explanation: 'justify-content controls alignment along the main axis of a flex container.',
    },
    {
      questionText: 'Which HTTP method is idempotent and typically used to replace/update an existing resource?',
      options: ['POST', 'PUT', 'CONNECT', 'TRACE'],
      correctOptionIndex: 1,
      explanation: 'PUT replaces or updates a target resource and is idempotent.',
    },
    {
      questionText: 'What does REST stand for in Web API architecture?',
      options: [
        'Representational State Transfer',
        'Remote Execution Standard Tool',
        'Relational Event Streaming Transport',
        'Rapid Endpoint Service Technology',
      ],
      correctOptionIndex: 0,
      explanation: 'REST stands for Representational State Transfer.',
    },
    {
      questionText: 'Which status code means the client must authenticate to get the requested response?',
      options: ['200 OK', '201 Created', '401 Unauthorized', '404 Not Found'],
      correctOptionIndex: 2,
      explanation: '401 Unauthorized indicates missing or invalid authentication credentials.',
    },
    {
      questionText: 'In React Router v6, which hook is used to navigate programmatically?',
      options: ['useHistory', 'useNavigate', 'useRedirect', 'useRouter'],
      correctOptionIndex: 1,
      explanation: 'React Router v6 replaced useHistory with useNavigate.',
    },
    {
      questionText: 'Which Express.js middleware parses incoming JSON request payloads?',
      options: ['express.static()', 'express.json()', 'express.urlencoded()', 'express.raw()'],
      correctOptionIndex: 1,
      explanation: 'express.json() parses incoming requests with JSON payloads into req.body.',
    },
    {
      questionText: 'Which MongoDB operator increments the value of a numeric field?',
      options: ['$add', '$inc', '$push', '$plus'],
      correctOptionIndex: 1,
      explanation: '$inc increments a field by a specified value.',
    },
    {
      questionText: 'What is the primary purpose of JWT (JSON Web Token) in MERN apps?',
      options: ['Styling UI components', 'Stateless user authentication', 'Image compression', 'Database indexing'],
      correctOptionIndex: 1,
      explanation: 'JWT securely transmits signed claims between client and server for stateless auth.',
    },
  ],
  'Data Science': [
    {
      questionText: 'Which Python library is primarily used for DataFrame manipulation and analysis?',
      options: ['Flask', 'Pandas', 'PyGame', 'Pillow'],
      correctOptionIndex: 1,
      explanation: 'Pandas provides Series and DataFrame structures ideal for tabular data analysis.',
    },
    {
      questionText: 'Which NumPy function creates an array of evenly spaced values within a given interval?',
      options: ['np.linspace()', 'np.split()', 'np.random()', 'np.dot()'],
      correctOptionIndex: 0,
      explanation: 'np.linspace() generates evenly spaced numbers over a specified interval.',
    },
    {
      questionText: 'Which chart type is best for visualizing the distribution of a continuous variable?',
      options: ['Pie Chart', 'Histogram', 'Scatter Matrix', 'Radar Chart'],
      correctOptionIndex: 1,
      explanation: 'Histograms group continuous values into bins to show frequency distribution.',
    },
    {
      questionText: 'What does EDA stand for in Data Science?',
      options: [
        'Encrypted Data Access',
        'Exploratory Data Analysis',
        'Automated Data Architecture',
        'Elastic Database API',
      ],
      correctOptionIndex: 1,
      explanation: 'EDA stands for Exploratory Data Analysis — inspecting patterns, outliers, and summaries.',
    },
    {
      questionText: 'Which Python keyword is used to handle exceptions without crashing the program?',
      options: ['catch', 'try / except', 'error / skip', 'rescue'],
      correctOptionIndex: 1,
      explanation: 'Python uses try and except blocks to catch and handle runtime exceptions.',
    },
    {
      questionText: 'Which Pandas method displays the first 5 rows of a DataFrame?',
      options: ['df.top()', 'df.head()', 'df.first()', 'df.peek()'],
      correctOptionIndex: 1,
      explanation: 'df.head() returns the first 5 rows by default.',
    },
    {
      questionText: 'Which measure of central tendency is least affected by extreme outliers?',
      options: ['Mean', 'Median', 'Range', 'Variance'],
      correctOptionIndex: 1,
      explanation: 'The median depends on the middle position, so outliers do not skew it strongly.',
    },
    {
      questionText: 'Which Python data structure stores immutable ordered elements?',
      options: ['List', 'Dictionary', 'Tuple', 'Set'],
      correctOptionIndex: 2,
      explanation: 'Tuples are ordered and immutable collections in Python.',
    },
  ],
  'Robotics & IoT': [
    {
      questionText: 'What is the operating voltage of a standard Arduino Uno R3 digital I/O pin?',
      options: ['3.3V', '5V', '12V', '24V'],
      correctOptionIndex: 1,
      explanation: 'Arduino Uno R3 operates at 5V logic level on its ATmega328P pins.',
    },
    {
      questionText: 'Which module allows an Arduino to control high-current DC motors safely?',
      options: ['L298N Motor Driver', 'LDR Sensor', 'Piezo Buzzer', 'BMP180'],
      correctOptionIndex: 0,
      explanation: 'The L298N H-bridge motor driver supplies higher current and direction control.',
    },
    {
      questionText: 'Which communication protocol is widely used for lightweight IoT telemetry?',
      options: ['FTP', 'MQTT', 'SMTP', 'POP3'],
      correctOptionIndex: 1,
      explanation: 'MQTT is a lightweight publish-subscribe messaging protocol built for IoT.',
    },
    {
      questionText: 'Which pin type on Arduino is used to generate PWM signals for speed or brightness control?',
      options: ['GND pins', 'Digital pins marked with ~', 'AREF pin', 'RESET pin'],
      correctOptionIndex: 1,
      explanation: 'Pins marked with ~ support analogWrite() PWM output on Arduino.',
    },
    {
      questionText: 'What does PWM stand for in electronics and robotics?',
      options: [
        'Power Wave Module',
        'Pulse Width Modulation',
        'Parallel Wire Multiplexing',
        'Programmable Watt Meter',
      ],
      correctOptionIndex: 1,
      explanation: 'PWM stands for Pulse Width Modulation, varying duty cycle to control average power.',
    },
    {
      questionText: 'Which microcontroller includes both Wi-Fi and Bluetooth on a single low-cost chip?',
      options: ['ATtiny85', 'ESP32', 'ATmega328P', 'PIC16F84'],
      correctOptionIndex: 1,
      explanation: 'ESP32 integrates dual-mode Wi-Fi and Bluetooth directly on chip.',
    },
    {
      questionText: 'What is the main advantage of an ultrasonic sensor (HC-SR04) over an IR sensor?',
      options: [
        'Works better in bright sunlight and measures exact distance',
        'Requires zero power',
        'Detects colors automatically',
        'Connects directly to 220V AC',
      ],
      correctOptionIndex: 0,
      explanation: 'HC-SR04 uses sound waves so sunlight does not interfere with distance measurement.',
    },
    {
      questionText: 'In a line-follower robot, which sensor typically distinguishes a black line from a white surface?',
      options: ['IR Sensor Array', 'Ultrasonic Sensor', 'DHT22', 'GPS Module'],
      correctOptionIndex: 0,
      explanation: 'IR sensors detect differences in infrared reflectivity between black and white surfaces.',
    },
  ],
  'AI & Machine Learning': [
    {
      questionText: 'Which type of Machine Learning trains a model using labeled input-output pairs?',
      options: ['Unsupervised Learning', 'Supervised Learning', 'Clustering Only', 'Dimensionality Reduction'],
      correctOptionIndex: 1,
      explanation: 'Supervised learning uses labeled datasets to learn input-to-output mappings.',
    },
    {
      questionText: 'Which phenomenon occurs when a model memorizes training data and performs poorly on unseen data?',
      options: ['Underfitting', 'Overfitting', 'Normalization', 'Tokenization'],
      correctOptionIndex: 1,
      explanation: 'Overfitting happens when a model learns noise rather than generalizable patterns.',
    },
    {
      questionText: 'Which activation function outputs 0 for negative values and x for positive values?',
      options: ['Sigmoid', 'ReLU', 'Softmax', 'Tanh'],
      correctOptionIndex: 1,
      explanation: 'ReLU(x) = max(0, x) is the most common activation in modern deep networks.',
    },
    {
      questionText: 'Which Python library is widely used for classical ML algorithms like Random Forest and SVM?',
      options: ['scikit-learn', 'Requests', 'BeautifulSoup', 'SQLAlchemy'],
      correctOptionIndex: 0,
      explanation: 'scikit-learn provides simple, efficient tools for classical machine learning.',
    },
    {
      questionText: 'Which algorithm is commonly used for grouping unlabeled customer data into clusters?',
      options: ['K-Means Clustering', 'Linear Regression', 'Logistic Regression', 'Naive Bayes'],
      correctOptionIndex: 0,
      explanation: 'K-Means is an unsupervised clustering algorithm.',
    },
    {
      questionText: 'What does NLP stand for in Artificial Intelligence?',
      options: [
        'Neural Logic Processor',
        'Natural Language Processing',
        'Network Layer Protocol',
        'Numeric Linear Programming',
      ],
      correctOptionIndex: 1,
      explanation: 'NLP stands for Natural Language Processing — enabling machines to understand human language.',
    },
    {
      questionText: 'Which metric measures the proportion of correctly predicted positive cases among all predicted positives?',
      options: ['Precision', 'Epoch', 'Loss Rate', 'Bias'],
      correctOptionIndex: 0,
      explanation: 'Precision = TP / (TP + FP).',
    },
    {
      questionText: 'In deep learning, what is one complete pass over the entire training dataset called?',
      options: ['Layer', 'Epoch', 'Neuron', 'Tensor'],
      correctOptionIndex: 1,
      explanation: 'An epoch is one full pass through all training samples.',
    },
  ],
  'Digital Marketing': [
    {
      questionText: 'What does SEO stand for in Digital Marketing?',
      options: [
        'Social Engagement Optimization',
        'Search Engine Optimization',
        'Sales Email Outreach',
        'Site Error Operations',
      ],
      correctOptionIndex: 1,
      explanation: 'SEO stands for Search Engine Optimization.',
    },
    {
      questionText: 'Which metric calculates the percentage of people who click an ad after seeing it?',
      options: ['CTR (Click-Through Rate)', 'CPC', 'Bounce Rate', 'ROI'],
      correctOptionIndex: 0,
      explanation: 'CTR = (Clicks / Impressions) × 100.',
    },
    {
      questionText: 'Which pricing model charges advertisers only when someone clicks their ad?',
      options: ['CPM', 'PPC (Pay-Per-Click)', 'CPA', 'Fixed Retainer'],
      correctOptionIndex: 1,
      explanation: 'PPC charges only per user click on the advertisement.',
    },
    {
      questionText: 'Which Google tool tracks website traffic, user journeys, and conversions?',
      options: ['Google Analytics (GA4)', 'Google Keep', 'Google Fonts', 'Google Classroom'],
      correctOptionIndex: 0,
      explanation: 'Google Analytics 4 measures web/app traffic, events, and conversions.',
    },
    {
      questionText: 'What is A/B testing primarily used for?',
      options: [
        'Comparing two versions of a page or ad to see which performs better',
        'Backing up SQL databases',
        'Encrypting SSL certificates',
        'Removing unused CSS',
      ],
      correctOptionIndex: 0,
      explanation: 'A/B testing splits traffic between variants to identify higher conversion.',
    },
    {
      questionText: 'Which element directly influences search result click-throughs and tells Google a page topic?',
      options: ['Meta Title Tag', 'Footer Copyright', 'Favicon Size', 'Console Log'],
      correctOptionIndex: 0,
      explanation: 'The HTML <title> tag is the primary clickable headline in search results.',
    },
  ],
};

function getQuestionsFromBank(topic, count) {
  let pool = QUESTION_BANK[topic];
  if (!pool) {
    // Combine all topics for General / All STEAM
    pool = Object.values(QUESTION_BANK).flat();
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// --- TEST SERIES ---
router.get('/series', async (req, res) => {
  try {
    const { category, publishedOnly } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (publishedOnly === 'true') filter.isPublished = true;

    const [seriesList, papers] = await Promise.all([
      TestSeries.find(filter).sort({ createdAt: -1 }).lean(),
      QuestionPaper.find().select('testSeries durationMinutes questions isPublished').lean(),
    ]);

    const enriched = seriesList.map((s) => {
      const seriesPapers = papers.filter((p) => p.testSeries.toString() === s._id.toString());
      const publishedPapers = seriesPapers.filter((p) => p.isPublished);
      const totalQuestions = seriesPapers.reduce((sum, p) => sum + (p.questions?.length || 0), 0);
      return {
        ...s,
        papersCount: seriesPapers.length,
        publishedPapersCount: publishedPapers.length,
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
    if (!req.body.title?.trim()) return res.status(400).json({ message: 'Test series title is required.' });
    const series = await TestSeries.create({
      ...req.body,
      title: req.body.title.trim(),
      isPublished: req.body.isPublished !== undefined ? Boolean(req.body.isPublished) : true,
    });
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
    const { seriesId, includeAnswers, publishedOnly } = req.query;
    const filter = {};
    if (seriesId) filter.testSeries = seriesId;
    if (publishedOnly === 'true') filter.isPublished = true;

    const papers = await QuestionPaper.find(filter)
      .populate('testSeries', 'title category isPublished')
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = papers
      .filter((p) => (publishedOnly === 'true' ? p.testSeries?.isPublished !== false : true))
      .map((p) => {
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
      .populate('testSeries', 'title category isPublished')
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
    if (!req.body.title?.trim()) return res.status(400).json({ message: 'Question paper title is required.' });
    if (!req.body.testSeries) return res.status(400).json({ message: 'Please select a Test Series first.' });
    const paper = await QuestionPaper.create({
      ...req.body,
      title: req.body.title.trim(),
      isPublished: req.body.isPublished !== undefined ? Boolean(req.body.isPublished) : true,
    });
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

// Add Manual Question
router.post('/papers/:id/questions', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });
    if (!req.body.questionText?.trim()) return res.status(400).json({ message: 'Question text is required.' });
    paper.questions.push(req.body);
    await paper.save();
    emitDataUpdate(req, 'exams');
    res.status(201).json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Edit Single Question
router.put('/papers/:id/questions/:questionId', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });
    const q = paper.questions.id(req.params.questionId);
    if (!q) return res.status(404).json({ message: 'Question not found' });
    Object.assign(q, req.body);
    await paper.save();
    emitDataUpdate(req, 'exams');
    res.json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete Single Question
router.delete('/papers/:id/questions/:questionId', protect, adminOnly, async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });
    paper.questions.pull({ _id: req.params.questionId });
    await paper.save();
    emitDataUpdate(req, 'exams');
    res.json(paper);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Auto-Generate Questions from Built-in Question Bank
router.post('/papers/:id/auto-generate', protect, adminOnly, async (req, res) => {
  try {
    const { topic = 'All STEAM', count = 5, marksPerQuestion = 4 } = req.body;
    const paper = await QuestionPaper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Question paper not found' });

    const existingTexts = new Set(paper.questions.map((q) => q.questionText.trim().toLowerCase()));
    const candidates = getQuestionsFromBank(topic, 50).filter(
      (q) => !existingTexts.has(q.questionText.trim().toLowerCase())
    );
    const selected = candidates.slice(0, Math.max(1, Number(count) || 5));

    if (selected.length === 0) {
      return res.status(400).json({
        message: 'All questions from this topic are already added to this paper. Try another topic or add questions manually!',
      });
    }

    for (const q of selected) {
      paper.questions.push({
        ...q,
        marks: Number(marksPerQuestion) || 4,
      });
    }
    await paper.save();
    emitDataUpdate(req, 'exams');
    res.status(201).json({ paper, addedCount: selected.length });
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
