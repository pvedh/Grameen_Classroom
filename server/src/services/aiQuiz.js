import QuizSession from '../models/QuizSession.js';
import Assessment from '../models/Assessment.js';
import { recommendForProfile } from './aiRecommendation.js';

const QUESTION_BANK = [
  { id:'m1',subject:'Mathematics',topic:'Quadratic Equations',difficulty:'easy',question:'What is the value of x in x² - 5x + 6 = 0?',options:['2 or 3','-2 or -3','1 or 6','-1 or -6'],answer:0 },
  { id:'m2',subject:'Mathematics',topic:'Quadratic Equations',difficulty:'medium',question:'Which is the discriminant of 2x² + 3x - 2 = 0?',options:['25','9','-7','7'],answer:0 },
  { id:'m3',subject:'Mathematics',topic:'Probability',difficulty:'easy',question:'A fair die is rolled once. What is the probability of getting an even number?',options:['1/6','1/3','1/2','2/3'],answer:2 },
  { id:'m4',subject:'Mathematics',topic:'Probability',difficulty:'medium',question:'A bag has 3 red and 2 blue balls. One ball is chosen at random. What is the probability it is blue?',options:['2/3','2/5','3/5','1/2'],answer:1 },
  { id:'m5',subject:'Mathematics',topic:'Algebra',difficulty:'hard',question:'If 3x + 2y = 16 and x - y = 2, what is x?',options:['3','4','5','6'],answer:1 },
  { id:'m6',subject:'Mathematics',topic:'Arithmetic',difficulty:'easy',question:'What is 15% of 200?',options:['15','20','30','35'],answer:2 },
  { id:'s1',subject:'Science',topic:'Photosynthesis',difficulty:'easy',question:'Which pigment primarily absorbs light for photosynthesis?',options:['Hemoglobin','Chlorophyll','Melanin','Keratin'],answer:1 },
  { id:'s2',subject:'Science',topic:'Photosynthesis',difficulty:'medium',question:'Which gas is released as a by-product of photosynthesis?',options:['Carbon dioxide','Nitrogen','Oxygen','Hydrogen'],answer:2 },
  { id:'s3',subject:'Science',topic:'Newton Laws',difficulty:'easy',question:'Newton’s first law is commonly called the law of what?',options:['Gravitation','Inertia','Acceleration','Action'],answer:1 },
  { id:'s4',subject:'Science',topic:'Newton Laws',difficulty:'medium',question:'If the net force on a body is doubled while its mass stays constant, its acceleration becomes:',options:['Half','Unchanged','Double','Four times'],answer:2 },
  { id:'s5',subject:'Science',topic:'Electricity',difficulty:'medium',question:'What is the SI unit of electrical resistance?',options:['Volt','Ampere','Ohm','Watt'],answer:2 },
  { id:'s6',subject:'Science',topic:'Matter',difficulty:'easy',question:'Which state of matter has a fixed volume but no fixed shape?',options:['Solid','Liquid','Gas','Plasma only'],answer:1 },
  { id:'c1',subject:'Computer Science',topic:'C++',difficulty:'easy',question:'Which data structure follows the LIFO principle?',options:['Queue','Stack','Linked list','Graph'],answer:1 },
  { id:'c2',subject:'Computer Science',topic:'C++',difficulty:'medium',question:'Which keyword is used to define a constant variable in C++?',options:['constant','const','final','static'],answer:1 },
  { id:'c3',subject:'Computer Science',topic:'Algorithms',difficulty:'medium',question:'What is the average time complexity of binary search on a sorted array?',options:['O(1)','O(log n)','O(n)','O(n log n)'],answer:1 },
  { id:'c4',subject:'Computer Science',topic:'Algorithms',difficulty:'hard',question:'Which traversal of a binary search tree produces keys in sorted order?',options:['Preorder','Postorder','Inorder','Level order'],answer:2 },
  { id:'c5',subject:'Computer Science',topic:'Databases',difficulty:'easy',question:'Which SQL command is used to retrieve rows from a table?',options:['GET','FETCH','SELECT','READ'],answer:2 },
  { id:'c6',subject:'Computer Science',topic:'Networking',difficulty:'medium',question:'Which protocol is commonly used to securely transfer web pages?',options:['HTTP','FTP','HTTPS','SMTP'],answer:2 },
  { id:'e1',subject:'English',topic:'Grammar',difficulty:'easy',question:'Choose the correct sentence.',options:['She go to school.','She goes to school.','She going school.','She gone to school.'],answer:1 },
  { id:'e2',subject:'English',topic:'Vocabulary',difficulty:'medium',question:'Which word is closest in meaning to “brief”?',options:['Lengthy','Concise','Distant','Difficult'],answer:1 },
  { id:'e3',subject:'English',topic:'Reading',difficulty:'medium',question:'What is the main purpose of a conclusion in an essay?',options:['Introduce a new topic','Repeat every sentence','Summarize and close the argument','Add unrelated examples'],answer:2 },
  { id:'h1',subject:'Social Science',topic:'History',difficulty:'easy',question:'The Non-Cooperation Movement in India was associated with which leader?',options:['Mahatma Gandhi','Subhas Chandra Bose','Bhagat Singh','Dadabhai Naoroji'],answer:0 },
  { id:'h2',subject:'Social Science',topic:'Civics',difficulty:'medium',question:'Which institution is primarily responsible for interpreting the Constitution in India?',options:['Election Commission','Supreme Court','Finance Commission','NITI Aayog'],answer:1 },
  { id:'h3',subject:'Social Science',topic:'Economics',difficulty:'medium',question:'Which sector includes activities such as farming and fishing?',options:['Primary sector','Secondary sector','Tertiary sector','Quaternary sector'],answer:0 },
  { id:'p1',subject:'Physics',topic:'Motion',difficulty:'easy',question:'What is the SI unit of speed?',options:['Newton','Joule','Metre per second','Pascal'],answer:2 },
  { id:'p2',subject:'Physics',topic:'Electricity',difficulty:'medium',question:'Ohm’s law is commonly written as:',options:['V = IR','P = VI','F = ma','Q = It'],answer:0 },
  { id:'p3',subject:'Physics',topic:'Waves',difficulty:'hard',question:'Which quantity describes the number of complete oscillations per second?',options:['Wavelength','Amplitude','Frequency','Period'],answer:2 },
  { id:'ch1',subject:'Chemistry',topic:'Chemical Reactions',difficulty:'easy',question:'Which gas is commonly required for combustion?',options:['Nitrogen','Oxygen','Hydrogen','Carbon dioxide'],answer:1 },
  { id:'ch2',subject:'Chemistry',topic:'Atoms',difficulty:'medium',question:'The atomic number of an element equals the number of:',options:['Neutrons','Protons','Shells','Isotopes'],answer:1 },
  { id:'ch3',subject:'Chemistry',topic:'Acids and Bases',difficulty:'medium',question:'A solution with pH 2 is:',options:['Strongly acidic','Neutral','Weakly basic','Strongly basic'],answer:0 },
  { id:'b1',subject:'Biology',topic:'Life Processes',difficulty:'easy',question:'Which organelle is known as the powerhouse of the cell?',options:['Nucleus','Ribosome','Mitochondrion','Golgi body'],answer:2 },
  { id:'b2',subject:'Biology',topic:'Heredity',difficulty:'medium',question:'The basic unit of heredity is the:',options:['Tissue','Gene','Organ','Enzyme'],answer:1 },
  { id:'b3',subject:'Biology',topic:'Ecology',difficulty:'medium',question:'Which level includes all living organisms and their physical environment?',options:['Population','Community','Ecosystem','Species'],answer:2 }
];

const weights = { easy: 1, medium: 1.25, hard: 1.5 };

function normalize(s='') { return String(s).toLowerCase().trim(); }
function subjectMatches(a,b){ const x=normalize(a), y=normalize(b); if(x===y)return true; if((x==='math'||x==='maths')&&y==='mathematics')return true; if((y==='math'||y==='maths')&&x==='mathematics')return true; if((x==='cs'||x==='computer')&&y==='computer science')return true; if((y==='cs'||y==='computer')&&x==='computer science')return true; return false; }

async function rankQuestions(profile, history, count=5, selectedSubject='mixed') {
  const weak = new Set(history.filter(a => a.totalMarks && a.score / a.totalMarks < 0.6).map(a => normalize(a.subject)));
  const strong = new Set(history.filter(a => a.totalMarks && a.score / a.totalMarks >= 0.8).map(a => normalize(a.subject)));
  const subjects = (profile.subjects || []).map(normalize);
  const profileText = `${profile.grade || ''} ${(profile.subjects || []).join(' ')} ${profile.learningGoal || ''} ${profile.preferredLanguage || ''} ${profile.learningPace || ''}`;

  const filteredBank = selectedSubject && normalize(selectedSubject) !== 'mixed'
    ? QUESTION_BANK.filter(q => subjectMatches(q.subject, selectedSubject))
    : QUESTION_BANK;
  if (!filteredBank.length) throw new Error(`No quiz questions available for ${selectedSubject}`);

  let ranked;
  try {
    const resources = filteredBank.map(q => ({ _id:q.id, title:q.question, description:q.topic, subject:q.subject, grade:profile.grade, language:profile.preferredLanguage, difficulty:q.difficulty, tags:[q.topic] }));
    const ai = await recommendForProfile({ profile, resources, query: profileText });
    const scoreMap = new Map(ai.map(x => [String(x._id), Number(x.aiScore) || 0]));
    ranked = filteredBank.map(q => {
      let score = scoreMap.get(q.id) || 0;
      if (subjects.includes(normalize(q.subject))) score += 12;
      if (weak.has(normalize(q.subject))) score += 18;
      if (strong.has(normalize(q.subject))) score -= 4;
      return { q, score };
    }).sort((a,b) => b.score-a.score);
  } catch {
    ranked = filteredBank.map(q => ({ q, score: subjects.includes(normalize(q.subject)) ? 80 : 40 }));
  }

  const chosen=[];
  const seenTopics=new Set();
  for (const item of ranked) {
    if (chosen.length >= count) break;
    if (seenTopics.has(item.q.topic) && chosen.length < count - 1) continue;
    chosen.push(item);
    seenTopics.add(item.q.topic);
  }
  for (const item of ranked) if (chosen.length < count && !chosen.some(x=>x.q.id===item.q.id)) chosen.push(item);
  return chosen.slice(0,count).map(x => ({...x.q, aiRelevance: Math.round(Math.min(100,x.score))}));
}

export async function createAdaptiveQuiz(profile, count=5, selectedSubject='mixed') {
  const history = await Assessment.find({ student: profile._id }).sort({ attemptedAt:-1 }).limit(30).lean();
  const questions = await rankQuestions(profile, history, Math.min(10, Math.max(3, count)), selectedSubject);
  const subjectCounts = {};
  questions.forEach(q => { subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1; });
  const subject = Object.entries(subjectCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'Mixed';
  const session = await QuizSession.create({
    student: profile._id,
    subject,
    questions: questions.map(q => ({ questionId:q.id, question:q.question, options:q.options, correctIndex:q.answer, subject:q.subject, topic:q.topic, difficulty:q.difficulty, aiRelevance:q.aiRelevance })),
    totalMarks: questions.length
  });
  return { quizId: session._id, subject: selectedSubject && normalize(selectedSubject) !== 'mixed' ? selectedSubject : subject, questions: session.questions.map(q => ({ questionId:q.questionId, question:q.question, options:q.options, subject:q.subject, topic:q.topic, difficulty:q.difficulty })) };
}

export async function submitAdaptiveQuiz(session, answers) {
  let correct=0, weightedCorrect=0, weightedTotal=0;
  const topicStats={};
  session.questions.forEach((q,i)=>{
    const chosen = Number(answers[i]);
    const w = weights[q.difficulty] || 1;
    weightedTotal += w;
    const ok = chosen === q.correctIndex;
    if (ok) { correct++; weightedCorrect += w; }
    topicStats[q.topic] ||= { correct:0, total:0 };
    topicStats[q.topic].total++;
    if (ok) topicStats[q.topic].correct++;
  });
  const percentage = Math.round((correct/session.questions.length)*10000)/100;
  const difficultyScore = Math.round((weightedCorrect/weightedTotal)*10000)/100;
  const relevance = session.questions.reduce((s,q)=>s+(q.aiRelevance||50),0)/session.questions.length;
  const aiScore = Math.round((percentage*0.55 + difficultyScore*0.25 + relevance*0.20)*100)/100;
  const topics = Object.entries(topicStats);
  const weakTopics = topics.filter(([,v])=>v.correct/v.total < 0.6).map(([k])=>k);
  const strongTopics = topics.filter(([,v])=>v.correct/v.total >= 0.8).map(([k])=>k);
  const masteryLevel = aiScore >= 85 ? 'Mastered' : aiScore >= 70 ? 'Strong' : aiScore >= 50 ? 'Developing' : 'Needs Practice';
  session.answers = answers.map(Number); session.score=correct; session.percentage=percentage; session.aiScore=aiScore; session.masteryLevel=masteryLevel; session.weakTopics=weakTopics; session.strongTopics=strongTopics; session.completed=true; session.submittedAt=new Date(); await session.save();
  await Assessment.create({ student:session.student, title:`AI Adaptive Quiz - ${session.subject}`, subject:session.subject, score:correct, totalMarks:session.questions.length, aiScore, difficultyScore, weakTopics, strongTopics, timeTaken: Math.max(0, Math.round((session.submittedAt-session.startedAt)/1000)) });
  const Activity = (await import('../models/Activity.js')).default;
  await Activity.create({ user: session.student, action:'quiz_attempt', duration:Math.max(0, Math.round((session.submittedAt-session.startedAt)/1000)), metadata:{subject:session.subject, score:correct, total:session.questions.length, aiScore, weakTopics, strongTopics} });
  const review = session.questions.map((q, i) => ({
    questionId: q.questionId, question: q.question, options: q.options, selectedIndex: Number(answers[i]),
    correctIndex: q.correctIndex, correct: Number(answers[i]) === q.correctIndex, subject: q.subject, topic: q.topic, difficulty: q.difficulty,
    explanation: Number(answers[i]) === q.correctIndex ? `Correct: ${q.options[q.correctIndex]} matches the question.` : `The correct answer is ${q.options[q.correctIndex]}. Review ${q.topic}.`
  }));
  return { score:correct, totalMarks:session.questions.length, percentage, aiScore, difficultyScore, masteryLevel, weakTopics, strongTopics, review };
}
