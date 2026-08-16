import Activity from '../models/Activity.js';
import Assessment from '../models/Assessment.js';
import Resource from '../models/Resource.js';
import User from '../models/User.js';
import { asyncHandler, fail, ok } from '../utils/api.js';

const POINTS = { login: 5, view: 10, download: 15, complete: 20, quiz_attempt: 25 };
const dayKey = d => new Date(d).toISOString().slice(0,10);

function buildGamification(activities, assessments) {
  // Quiz XP is awarded by the quiz activity only, avoiding double-counting the assessment document.
  const points = activities.reduce((s,a)=>s+(POINTS[a.action]||0),0);
  const level = Math.max(1, Math.floor(points/100)+1);
  const currentBase = (level-1)*100;
  const levelProgress = Math.min(100, Math.round(((points-currentBase)/100)*100));
  const days = new Set(activities.map(a=>dayKey(a.createdAt)));
  let streak=0, cursor=new Date(); cursor.setHours(0,0,0,0);
  while(days.has(dayKey(cursor))){streak++; cursor.setDate(cursor.getDate()-1);}
  const views=activities.filter(a=>a.action==='view').length;
  const downloads=activities.filter(a=>a.action==='download').length;
  const completions=activities.filter(a=>a.action==='complete').length;
  const badges=[];
  if(views>=1) badges.push({id:'first-resource',icon:'🔎',name:'First Explorer',desc:'Viewed your first resource'});
  if(views>=10) badges.push({id:'curious-mind',icon:'🧭',name:'Curious Mind',desc:'Viewed 10 resources'});
  if(downloads>=3) badges.push({id:'resource-collector',icon:'📚',name:'Resource Collector',desc:'Downloaded 3 resources'});
  if(assessments.length>=1) badges.push({id:'quiz-starter',icon:'🧠',name:'Quiz Starter',desc:'Completed your first quiz'});
  if(assessments.length>=5) badges.push({id:'quiz-champion',icon:'🏆',name:'Quiz Champion',desc:'Completed 5 quizzes'});
  if(completions>=3) badges.push({id:'finisher',icon:'✅',name:'Finisher',desc:'Completed 3 learning activities'});
  if(streak>=3) badges.push({id:'streak-3',icon:'🔥',name:'3-Day Streak',desc:'Learned 3 days in a row'});
  return {points,level,levelProgress,nextLevelPoints:level*100,streak,badges};
}

function buildMissions(summary, user, activities, assessments) {
  const weeklyTarget = Math.max(1,(user?.weeklyStudyGoal||5)*60);
  const weeklyMinutes = summary.weeklyMinutes;
  const weeklyViews = activities.filter(a=>a.action==='view' && new Date(a.createdAt)>=new Date(Date.now()-7*86400000)).length;
  const weeklyQuizzes = assessments.filter(a=>new Date(a.attemptedAt||a.createdAt)>=new Date(Date.now()-7*86400000)).length;
  return [
    {id:'study',icon:'⏱️',title:`Study ${Math.min(60,Math.max(15,Math.round(weeklyTarget/10)))} minutes`,progress:weeklyMinutes,target:Math.min(60,Math.max(15,Math.round(weeklyTarget/10))),unit:'min',xp:20,done:weeklyMinutes>=Math.min(60,Math.max(15,Math.round(weeklyTarget/10)))},
    {id:'explore',icon:'🔎',title:'Explore 3 resources',progress:weeklyViews,target:3,unit:'resources',xp:20,done:weeklyViews>=3},
    {id:'quiz',icon:'🧠',title:'Complete 1 AI quiz',progress:weeklyQuizzes,target:1,unit:'quiz',xp:30,done:weeklyQuizzes>=1}
  ];
}

function buildSubjectProgress(activities, assessments) {
  const map=new Map(); const ensure=s=>{const key=s||'General'; if(!map.has(key))map.set(key,{subject:key,views:0,minutes:0,quizzes:0,scoreSum:0,scoreCount:0}); return map.get(key)};
  activities.forEach(a=>{const s=ensure(a.metadata?.subject); if(a.action==='view')s.views++; s.minutes+=Math.round((a.duration||0)/60); if(a.action==='quiz_attempt')s.quizzes++;});
  assessments.forEach(a=>{const s=ensure(a.subject); s.quizzes++; s.scoreSum+=a.totalMarks?(a.score/a.totalMarks)*100:0; s.scoreCount++;});
  return [...map.values()].map(s=>({...s,averageScore:s.scoreCount?Math.round(s.scoreSum/s.scoreCount):0,activityScore:Math.min(100,Math.round(s.views*12+s.minutes*1.5+s.quizzes*15+s.averageScore*.35))})).sort((a,b)=>b.activityScore-a.activityScore);
}

export const student=asyncHandler(async(req,res)=>{
  const [activities,assessments,user,resourceCount]=await Promise.all([
    Activity.find({user:req.auth.sub}).sort({createdAt:-1}).limit(500).lean(),
    Assessment.find({student:req.auth.sub}).sort({attemptedAt:-1}).limit(100).lean(),
    User.findById(req.auth.sub).lean(), Resource.countDocuments({published:true})
  ]);
  const total=assessments.reduce((s,a)=>s+a.totalMarks,0),score=assessments.reduce((s,a)=>s+a.score,0);
  const views=activities.filter(a=>a.action==='view').length;
  const minutes=Math.round(activities.reduce((s,a)=>s+(a.duration||0),0)/60);
  const gamification=buildGamification(activities,assessments);
  const weekStart=new Date(Date.now()-7*86400000);
  const weeklyMinutes=activities.filter(a=>new Date(a.createdAt)>=weekStart).reduce((s,a)=>s+Math.round((a.duration||0)/60),0);
  const weeklyTarget=Math.max(1,(user?.weeklyStudyGoal||5)*60);
  const recentActivities=activities.slice(0,12);
  const lastViewed=activities.find(a=>a.action==='view'&&a.metadata?.title);
  return ok(res,{summary:{activities:activities.length,views,assessments:assessments.length,averagePercentage:total?Math.round(score/total*10000)/100:0,totalStudyMinutes:minutes,weeklyMinutes,weeklyTargetMinutes:weeklyTarget,resourcesAvailable:resourceCount},recentActivities,recentAssessments:assessments.slice(0,10),subjectProgress:buildSubjectProgress(activities,assessments),gamification,missions:buildMissions({weeklyMinutes},user,activities,assessments),continueLearning:lastViewed?{title:lastViewed.metadata.title,subject:lastViewed.metadata.subject||'',source:lastViewed.metadata.source||'',type:lastViewed.metadata.type||'resource',url:lastViewed.metadata.url||''}:null,completionRate:activities.length?Math.round(activities.filter(a=>a.action==='complete').length/Math.max(views,1)*100):0});
});

export const track=asyncHandler(async(req,res)=>{
  const {action,duration=0,metadata={}}=req.body||{};
  if(!Object.keys(POINTS).includes(action)) throw fail('Invalid activity action',400);
  let safeDuration=Math.min(4*60*60,Math.max(0,Number(duration)||0));
  // When a learner marks an external resource complete, derive study duration
  // from the most recent view of the same resource instead of storing zero.
  if(action==='complete' && !safeDuration && metadata?.url){
    const lastView=await Activity.findOne({user:req.auth.sub,action:'view','metadata.url':metadata.url}).sort({createdAt:-1}).lean();
    if(lastView){ safeDuration=Math.min(4*60*60,Math.max(30,Math.round((Date.now()-new Date(lastView.createdAt).getTime())/1000))); }
  }
  await Activity.create({user:req.auth.sub,action,duration:safeDuration,metadata});
  return ok(res,{message:'Activity recorded',xp:POINTS[action]||0,duration:safeDuration});
});
export const admin=asyncHandler(async(req,res)=>{const [users,resources,activities,assessments]=await Promise.all([User.countDocuments(),Resource.countDocuments(),Activity.countDocuments(),Assessment.countDocuments()]);return ok(res,{users,resources,activities,assessments});});
