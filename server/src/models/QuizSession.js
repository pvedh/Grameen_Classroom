import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionId: { type: String, required: true },
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  aiRelevance: { type: Number, default: 0 }
}, { _id: false });

const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  questions: { type: [questionSchema], required: true },
  subject: { type: String, default: 'Mixed' },
  startedAt: { type: Date, default: Date.now },
  submittedAt: Date,
  answers: { type: [Number], default: [] },
  score: { type: Number, min: 0, default: 0 },
  totalMarks: { type: Number, min: 1, default: 1 },
  percentage: { type: Number, min: 0, max: 100, default: 0 },
  aiScore: { type: Number, min: 0, max: 100, default: 0 },
  masteryLevel: { type: String, default: 'Developing' },
  strongTopics: { type: [String], default: [] },
  weakTopics: { type: [String], default: [] },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('QuizSession', schema);
