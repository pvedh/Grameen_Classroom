import PDFDocument from 'pdfkit';
import Activity from '../models/Activity.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import User from '../models/User.js';
import { asyncHandler, ok } from '../utils/api.js';

function percent(score, total) { return total ? Math.round((score / total) * 10000) / 100 : 0; }
function gradeFromPercentage(p) { if (p >= 90) return 'A+'; if (p >= 80) return 'A'; if (p >= 70) return 'B+'; if (p >= 60) return 'B'; if (p >= 50) return 'C'; return 'Needs Improvement'; }
function points(activities) { const map={login:5,view:10,download:15,complete:20,quiz_attempt:25}; return activities.reduce((s,a)=>s+(map[a.action]||0),0); }

async function collectReportData(userId) {
  const [user, acts, tests] = await Promise.all([
    User.findById(userId).lean(),
    Activity.find({user:userId}).sort({createdAt:-1}).limit(500).lean(),
    Assessment.find({student:userId}).sort({attemptedAt:-1}).limit(100).lean()
  ]);
  const total=tests.reduce((s,x)=>s+x.totalMarks,0), score=tests.reduce((s,x)=>s+x.score,0), avg=percent(score,total);
  const minutes=Math.round(acts.reduce((s,a)=>s+(a.duration||0),0)/60);
  const views=acts.filter(a=>a.action==='view').length, downloads=acts.filter(a=>a.action==='download').length, completed=acts.filter(a=>a.action==='complete').length;
  const subjectMap=new Map();
  const ensure=(subject)=>{const key=subject||'General';if(!subjectMap.has(key))subjectMap.set(key,{subject:key,views:0,minutes:0,quizzes:0,scoreSum:0,scoreCount:0});return subjectMap.get(key)};
  acts.forEach(a=>{const s=ensure(a.metadata?.subject);if(a.action==='view')s.views++;s.minutes+=Math.round((a.duration||0)/60);if(a.action==='quiz_attempt')s.quizzes++;});
  tests.forEach(a=>{const s=ensure(a.subject);s.quizzes++;s.scoreSum+=(a.totalMarks?(a.score/a.totalMarks)*100:0);s.scoreCount++;});
  const subjects=[...subjectMap.values()].map(s=>({...s,average:s.scoreCount?Math.round(s.scoreSum/s.scoreCount):null})).sort((a,b)=>(b.average||0)-(a.average||0));
  const level=Math.max(1,Math.floor(points(acts)/100)+1);
  const weak=[...new Set(tests.filter(a=>a.totalMarks && a.score/a.totalMarks<.6).map(a=>a.subject).filter(Boolean))];
  return {user,acts,tests,total,score,avg,minutes,views,downloads,completed,subjects,level,xp:points(acts),weak};
}

export const generate=asyncHandler(async(req,res)=>{
  const d=await collectReportData(req.auth.sub);
  const strengths=d.avg>=75?['Consistent assessment performance']:['Active participation in learning activities'];
  const weakAreas=d.weak.length?d.weak:(d.avg<60?['Assessment performance needs improvement']:['Keep strengthening consistency']);
  const recommendations=d.avg<60?['Review foundational notes and attempt practice questions regularly']:['Continue the roadmap and move gradually to higher-difficulty resources'];
  const report=await Report.create({student:req.auth.sub,summary:`Overall assessment performance is ${Math.round(d.avg)}% across ${d.tests.length} attempt(s).`,strengths,weakAreas,recommendations,usageInsights:[`Recorded ${d.acts.length} learning activities.`,`${d.views} resources viewed and ${d.minutes} minutes of study activity recorded.`],generatedBy:'rule-based'});
  return ok(res,{report},201);
});

export const mine=asyncHandler(async(req,res)=>ok(res,{reports:await Report.find({student:req.auth.sub}).sort({createdAt:-1}).limit(20)}));

export const downloadCard=asyncHandler(async(req,res)=>{
  const d=await collectReportData(req.auth.sub);
  if(!d.user) return res.status(404).json({success:false,message:'Student not found'});
  const doc=new PDFDocument({size:'A4',margin:48,info:{Title:'Grameen Classroom Student Report Card',Author:'Grameen Classroom'}});
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition',`attachment; filename="grameen-report-card-${String(d.user.name||'student').replace(/[^a-z0-9]+/gi,'-').toLowerCase()}.pdf"`);
  doc.pipe(res);

  doc.fontSize(24).fillColor('#17324d').text('GRAMEEN CLASSROOM', {align:'center'});
  doc.fontSize(17).fillColor('#222').text('Student Learning Report Card', {align:'center'});
  doc.moveDown(.35).fontSize(9).fillColor('#666').text(`Generated on ${new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}`, {align:'center'});
  doc.moveDown(1);

  doc.roundedRect(48,130,499,82,10).fillAndStroke('#f2f6fa','#d8e2eb');
  doc.fillColor('#17324d').fontSize(16).text(d.user.name||'Student',66,148);
  doc.fillColor('#555').fontSize(10).text(`${d.user.email}  •  ${d.user.grade||'Grade not set'}`,66,172);
  doc.text(`Goal: ${d.user.learningGoal||'Learning & continuous improvement'}`,66,190);

  doc.fillColor('#17324d').fontSize(13).text('Overall Performance',48,238);
  const cards=[['Average Score',`${d.avg}%`],['Level',`${d.level}`],['XP',`${d.xp}`],['Quizzes',`${d.tests.length}`],['Resources Viewed',`${d.views}`],['Study Time',`${d.minutes} min`]];
  let x=48,y=260;
  cards.forEach((c,i)=>{x=48+(i%3)*170;y=260+Math.floor(i/3)*62;doc.roundedRect(x,y,154,50,7).fillAndStroke('#f7f9fb','#dfe6ec');doc.fillColor('#777').fontSize(8).text(c[0],x+10,y+9);doc.fillColor('#17324d').fontSize(15).text(c[1],x+10,y+24);});

  y=394; doc.fillColor('#17324d').fontSize(13).text('Subject Progress',48,y); y+=22;
  if(!d.subjects.length){doc.fillColor('#666').fontSize(10).text('No subject activity recorded yet.',48,y);y+=22;}
  d.subjects.slice(0,8).forEach(s=>{doc.fillColor('#333').fontSize(10).text(s.subject,48,y);doc.fillColor('#666').text(`${s.views} resources • ${s.minutes} min • ${s.quizzes} quizzes${s.average!==null?` • ${s.average}% avg`:''}`,190,y);y+=18;});

  y+=12; doc.fillColor('#17324d').fontSize(13).text('Learning Highlights',48,y); y+=22;
  const highlights=[];
  if(d.avg>=75) highlights.push(`Strong assessment performance with an overall average of ${Math.round(d.avg)}%.`);
  else if(d.tests.length) highlights.push(`Overall assessment average is ${Math.round(d.avg)}%; more practice can strengthen mastery.`);
  if(d.views) highlights.push(`Explored ${d.views} learning resources.`);
  if(d.completed) highlights.push(`Completed ${d.completed} learning activities.`);
  if(d.downloads) highlights.push(`Downloaded ${d.downloads} learning resources.`);
  if(d.weak.length) highlights.push(`Topics/subjects needing attention: ${d.weak.join(', ')}.`);
  if(!highlights.length) highlights.push('Start exploring resources and complete an AI quiz to build your learning profile.');
  doc.fillColor('#444').fontSize(10); highlights.forEach(h=>{doc.text(`• ${h}`,48,y,{width:500});y+=16;});

  y+=10; doc.fillColor('#17324d').fontSize(13).text('Next Steps',48,y);y+=20;
  const next=d.weak.length?`Focus on ${d.weak.join(', ')} using your AI roadmap, then retake an adaptive quiz.`:'Continue your AI roadmap, complete resources, and take regular quizzes to improve your mastery score.';
  doc.fillColor('#444').fontSize(10).text(next,48,y,{width:500,lineGap:3});

  doc.fontSize(8).fillColor('#888').text('Grameen Classroom • AI-powered personalized learning',48,770,{align:'center',width:499});
  doc.end();
});
