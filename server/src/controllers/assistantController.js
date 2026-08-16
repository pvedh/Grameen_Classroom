import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import Activity from '../models/Activity.js';
import { asyncHandler, fail, ok } from '../utils/api.js';
import { recommendForProfile } from '../services/aiRecommendation.js';
import { searchOpenResources } from '../services/openResourceSearch.js';

export const ask = asyncHandler(async(req,res)=>{
  const question=String(req.body?.question||'').trim();
  if(!question) throw fail('Ask a learning question first',400);
  if(question.length>500) throw fail('Question is too long',400);
  const profile=await User.findById(req.auth.sub).lean();
  const assessments=await Assessment.find({student:req.auth.sub}).sort({attemptedAt:-1}).limit(20).lean();
  const weak=[...new Set(assessments.filter(a=>a.totalMarks&&a.score/a.totalMarks<.6).map(a=>a.subject).filter(Boolean))];
  const q=`${question} ${profile.grade||''} ${(profile.subjects||[]).join(' ')} ${profile.learningGoal||''}`;
  const {resources=[]}=await searchOpenResources(q,{sources:['ncert','open-textbook','open-library','youtube','openstax','mit-ocw'],limit:4});
  const ranked=await recommendForProfile({profile,resources,query:question});
  const answer = weak.length
    ? `Let's work on ${question}. Your recent learning data suggests ${weak.join(' and ')} may need extra practice, so start with the simpler resources below before moving to advanced material.`
    : `Let's work on ${question}. I matched the learning material to your Class ${profile.grade||'profile'}, subjects, goal and preferred learning pace.`;
  return ok(res,{answer,focus:weak,resources:ranked.slice(0,4),nextSteps:['Read or watch the top resource','Complete a short quiz','Review weak topics and continue your roadmap']});
});
