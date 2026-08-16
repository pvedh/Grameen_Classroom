import Assessment from '../models/Assessment.js';
import Activity from '../models/Activity.js';
import { searchOpenResources } from './openResourceSearch.js';
import { recommendForProfile } from './aiRecommendation.js';

const sequences = {
  mathematics: ['Foundations & Algebra', 'Quadratic Equations', 'Probability & Statistics', 'Timed Exam Practice'],
  science: ['Core Concepts', 'Mechanics & Laws', 'Matter, Energy & Electricity', 'Exam Practice'],
  'computer science': ['Programming Foundations', 'Data Structures & Algorithms', 'Databases & Networking', 'Projects & Interview Practice'],
  physics: ['Fundamentals & Units', 'Mechanics', 'Electricity & Waves', 'Numerical Practice'],
  chemistry: ['Atomic Structure', 'Chemical Reactions', 'Equilibrium & Organic Basics', 'Exam Practice'],
  english: ['Grammar Foundations', 'Reading & Vocabulary', 'Writing & Comprehension', 'Timed Practice']
};

function normalize(s='') { return String(s).toLowerCase().trim(); }
function goalMode(goal='') {
  const g=normalize(goal);
  if (/(board|exam|marks|school|ssc|cbse|final)/.test(g)) return 'exam';
  if (/(coding|program|developer|dsa|interview)/.test(g)) return 'coding';
  if (/(competitive|jee|neet|entrance)/.test(g)) return 'competitive';
  return 'general';
}
function generic(subject) { return [`${subject} Foundations`, `${subject} Core Concepts`, `${subject} Problem Solving`, `${subject} Revision & Practice`]; }

export async function buildRoadmap(profile) {
  const [assessments, activities] = await Promise.all([
    Assessment.find({student:profile._id}).sort({attemptedAt:-1}).limit(40).lean(),
    Activity.find({user:profile._id}).populate('resource','title subject').sort({createdAt:-1}).limit(30).lean()
  ]);
  const weak = assessments.filter(a=>a.totalMarks && a.score/a.totalMarks < .6).map(a=>a.subject).filter(Boolean);
  const subjects = (profile.subjects||[]).length ? profile.subjects : ['General Learning'];
  const mode=goalMode(profile.learningGoal);
  const milestones=[];
  for (const subject of subjects.slice(0,4)) {
    const key=normalize(subject); const topics=sequences[key] || generic(subject);
    topics.forEach((topic,i)=>milestones.push({id:`${key}-${i}`,subject,topic,phase:i+1,priority:weak.some(w=>normalize(w)===key)?'High':i===0?'High':'Medium',estimatedHours:i===0?2:3}));
  }
  const prioritized=milestones.sort((a,b)=>(b.priority==='High')-(a.priority==='High') || a.phase-b.phase).slice(0,6);
  const enriched=await Promise.all(prioritized.map(async m=>{
    const query=`${m.subject} ${m.topic} ${profile.grade||''} ${profile.learningGoal||''}`;
    let resources=[]; try { resources=(await searchOpenResources(query,{sources:['ncert','open-library','open-textbook','wikipedia','gutenberg','internet-archive','openstax','mit-ocw','youtube'],limit:4})).resources; } catch {}
    const ranked=await recommendForProfile({profile,resources,query});
    return {...m,resources:ranked.slice(0,3).map(r=>({title:r.title,url:r.url,source:r.source,type:r.type,thumbnail:r.thumbnail,downloadUrl:r.downloadUrl,url:r.url,aiScore:r.aiScore}))};
  }));
  return {
    goal:profile.learningGoal || 'Build a consistent learning habit', mode, generatedAt:new Date().toISOString(),
    summary: mode==='exam' ? 'A focused exam roadmap: learn → practice → revise → test.' : mode==='coding' ? 'A build-first roadmap: foundations → DSA → projects → interview practice.' : 'A personalized path that starts with foundations and adapts around your weaker areas.',
    totalHours:enriched.reduce((s,m)=>s+m.estimatedHours,0), weakSubjects:[...new Set(weak)], recentActivity:activities.length,
    milestones:enriched
  };
}
