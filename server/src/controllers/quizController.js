import User from '../models/User.js';
import QuizSession from '../models/QuizSession.js';
import { createAdaptiveQuiz, submitAdaptiveQuiz } from '../services/aiQuiz.js';
import { asyncHandler, fail, ok } from '../utils/api.js';

export const start = asyncHandler(async (req,res)=>{
  const profile = await User.findById(req.auth.sub).lean();
  if (!profile) throw fail('Student profile not found',404);
  const count = Number(req.body?.count || 5);
  const subject = String(req.body?.subject || 'mixed').trim();
  return ok(res,{quiz:await createAdaptiveQuiz(profile,count,subject)},201);
});

export const submit = asyncHandler(async (req,res)=>{
  const { quizId, answers } = req.body || {};
  if (!quizId || !Array.isArray(answers)) throw fail('quizId and answers are required',400);
  const session = await QuizSession.findOne({_id:quizId,student:req.auth.sub});
  if (!session) throw fail('Quiz not found',404);
  if (session.completed) throw fail('Quiz already submitted',409);
  if (answers.length !== session.questions.length) throw fail('Please answer every question',400);
  if (answers.some(a => !Number.isInteger(Number(a)) || Number(a)<0 || Number(a)>3)) throw fail('Invalid answer',400);
  return ok(res,{result:await submitAdaptiveQuiz(session,answers)});
});

export const history = asyncHandler(async (req,res)=>{
  const quizzes = await QuizSession.find({student:req.auth.sub,completed:true}).select('-questions.correctIndex').sort({submittedAt:-1}).limit(20).lean();
  return ok(res,{quizzes});
});
