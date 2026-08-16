import crypto from 'node:crypto';
import { pipeline } from '@huggingface/transformers';
import Activity from '../models/Activity.js';
import Assessment from '../models/Assessment.js';

const MODEL = process.env.AI_EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2';
const MAX_CACHE = Number(process.env.AI_EMBEDDING_CACHE_SIZE || 1000);
let extractorPromise;
const embeddingCache = new Map();

function cacheGet(key) { const value=embeddingCache.get(key); if(value){embeddingCache.delete(key);embeddingCache.set(key,value);} return value; }
function cacheSet(key,value){ embeddingCache.set(key,value); while(embeddingCache.size>MAX_CACHE) embeddingCache.delete(embeddingCache.keys().next().value); }
async function getExtractor(){ if(!extractorPromise){ extractorPromise=pipeline('feature-extraction',MODEL,{dtype:'q8'}).catch(err=>{extractorPromise=null;throw err;}); } return extractorPromise; }
function textHash(text){return crypto.createHash('sha1').update(text).digest('hex');}
async function embed(text){ const clean=String(text||'').trim().replace(/\s+/g,' ').slice(0,2500); if(!clean)return null; const key=`${MODEL}:${textHash(clean)}`; const cached=cacheGet(key); if(cached)return cached; const extractor=await getExtractor(); const output=await extractor(clean,{pooling:'mean',normalize:true}); const vector=Array.from(output.data); cacheSet(key,vector); return vector; }
function cosine(a,b){if(!a||!b||a.length!==b.length)return 0;let dot=0,aa=0,bb=0;for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];}return aa&&bb?dot/Math.sqrt(aa*bb):0;}
function norm(v){return String(v||'').toLowerCase().trim();}
function tokens(text){return new Set(norm(text).split(/[^a-z0-9+#]+/).filter(x=>x.length>2));}
function profileText(profile,activities,assessments,query=''){
  const weak=assessments.filter(a=>a.totalMarks&&a.score/a.totalMarks<.6).map(a=>a.subject).filter(Boolean);
  const strong=assessments.filter(a=>a.totalMarks&&a.score/a.totalMarks>=.8).map(a=>a.subject).filter(Boolean);
  const recent=activities.map(a=>a.resource?.title).filter(Boolean).slice(0,10);
  return [`Grade ${profile.grade||'unspecified'}`,`Subjects ${(profile.subjects||[]).join(', ')||'general'}`,`Goal ${profile.learningGoal||'general learning'}`,`Language ${profile.preferredLanguage||'English'}`,`Pace ${profile.learningPace||'medium'}`,`Weekly target ${profile.weeklyStudyGoal||0} hours`,`Weak subjects ${weak.join(', ')||'none'}`,`Strong subjects ${strong.join(', ')||'none'}`,`Recently viewed ${recent.join(', ')||'none'}`,query?`Current request ${query}`:'none'].join('. ');
}
function resourceText(r){return [r.title,r.description,r.subject,r.grade,r.language,r.difficulty,r.type,r.source,...(r.tags||[])].filter(Boolean).join('. ');}
function rTokensToString(text){return norm(text);}
function heuristic(resource,profile,query,assessments){
  const reasons=[]; let score=0;
  const subjectMatch=(profile.subjects||[]).some(s=>norm(s)===norm(resource.subject));
  const gradeMatch=profile.grade&&resource.grade&&norm(profile.grade)===norm(resource.grade);
  const languageMatch=profile.preferredLanguage&&resource.language&&norm(profile.preferredLanguage)===norm(resource.language);
  const qTokens=tokens(query); const rTokens=tokens(resourceText(resource)); let overlap=0; qTokens.forEach(t=>{if(rTokens.has(t))overlap++;});
  const goalTokens=tokens(profile.learningGoal); let goalOverlap=0; goalTokens.forEach(t=>{if(rTokens.has(t))goalOverlap++;});
  const weakSubjects=new Set(assessments.filter(a=>a.totalMarks&&a.score/a.totalMarks<.6).map(a=>norm(a.subject)));
  const weak=weakSubjects.has(norm(resource.subject));
  const pace=profile.learningPace==='slow' && ['beginner','notes','textbook'].includes(norm(resource.difficulty)||norm(resource.type)) || profile.learningPace==='fast' && ['advanced','hard'].includes(norm(resource.difficulty));
  const source=norm(resource.source);
  const type=norm(resource.type);
  const goal=norm(profile.learningGoal);
  const goalExam=/(board|exam|marks|revision|test|ssc|cbse|final)/.test(goal);
  const goalCoding=/(coding|program|developer|dsa|interview|software)/.test(goal);
  if(subjectMatch){score+=22;reasons.push('matches your subject');}
  if(gradeMatch){score+=12;reasons.push('fits your class');}
  else if(!resource.grade)score+=6;
  if(languageMatch){score+=8;reasons.push('matches your language');}
  else if(!resource.language)score+=3;
  if(qTokens.size) score+=Math.min(18,overlap*5);
  if(goalTokens.size) score+=Math.min(15,goalOverlap*5);
  if(weak){score+=18;reasons.push('targets a weaker area');}
  if(pace)score+=6;
  if(resource.published)score+=3;
  if(source==='ncert'){score+=12;reasons.push('official NCERT textbook');}
  if(source==='youtube' && goalExam)score+=5;
  if(source==='openstax' && /science|math|physics|chemistry|biology/.test(norm(resource.subject)))score+=4;
  if(type==='video'){score+=5;reasons.push('useful visual learning format');}
  if(['textbook','notes','pdf'].includes(type)){score+=5;reasons.push('good for reading and revision');}
  if(goalCoding && /computer science|programming|algorithm|coding|dsa/.test(rTokensToString(resourceText(resource)))){score+=8;reasons.push('aligned with your career goal');}
  if(goalExam && (source==='ncert' || type==='worksheet' || type==='textbook'))score+=6;
  return {score:Math.min(100,score),reasons};
}

export async function recommendForProfile({profile,resources,query=''}){
  const [activities,assessments]=await Promise.all([
    Activity.find({user:profile._id}).populate('resource','title subject').sort({createdAt:-1}).limit(30).lean(),
    Assessment.find({student:profile._id}).sort({attemptedAt:-1}).limit(30).lean()
  ]);
  const context=profileText(profile,activities,assessments,query);
  const seen=new Set(); const unique=resources.filter(r=>{const k=`${r.source||'internal'}:${r.externalId||r._id||r.url||r.title}`;if(seen.has(k))return false;seen.add(k);return true;});
  try{
    const profileVector=await embed(context);
    const candidates=await Promise.all(unique.map(async resource=>{
      const semanticRaw=cosine(profileVector,await embed(resourceText(resource)));
      const semanticScore=Math.max(0,Math.min(100,((semanticRaw+1)/2)*100));
      const h=heuristic(resource,profile,query,assessments);
      const finalScore=Math.round((semanticScore*.48+h.score*.52)*100)/100;
      return {...resource,aiScore:finalScore,semanticScore:Math.round(semanticScore*10)/10,recommendationReason:(h.reasons.length?h.reasons.slice(0,3).join(' • '):'strong semantic match to your learning profile')};
    }));
    return candidates.sort((a,b)=>b.aiScore-a.aiScore);
  }catch(error){
    console.warn('AI recommender unavailable; using profile scoring:',error.message);
    return unique.map(resource=>{const h=heuristic(resource,profile,query,assessments);return {...resource,aiScore:h.score,semanticScore:null,recommendationReason:h.reasons.slice(0,3).join(' • ')||'recommended from your learning profile'};}).sort((a,b)=>b.aiScore-a.aiScore);
  }
}
export async function getAIStatus(){return {enabled:true,model:MODEL,engine:'Hugging Face Transformers.js',task:'semantic embeddings + profile ranking',localInference:true};}
