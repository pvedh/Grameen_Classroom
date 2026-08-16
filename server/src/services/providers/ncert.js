const BASE = 'https://ncert.nic.in';
const PORTAL = `${BASE}/textbook.php/textbook/textbook/pdf/index.php?ln=en`;
const portal = (code, range = '') => `${BASE}/textbook.php?${code}${range ? `=${range}` : ''}`;
const zip = (code) => `${BASE}/textbook/pdf/${code}dd.zip`;

// Official NCERT textbook catalog. The portal links below are NCERT's own
// textbook pages. Complete-book ZIP links follow NCERT's public textbook
// package convention (for example jemh1dd.zip supplied for Class X Maths).
// The catalog intentionally covers Classes I-XII instead of hard-coding only
// Class X. NCERT can change book codes/editions, so the official portal URL is
// always retained as a fallback.
const BOOKS = [
  // Classes I-V
  ['Class 1','Mathematics','Joyful Mathematics','aejm1','0-13'],
  ['Class 1','English','Mridang','aemr1','0-9'],
  ['Class 2','Mathematics','Joyful Mathematics','bejm1','0-11'],
  ['Class 2','English','Mridang','bemr1','0-13'],
  ['Class 3','Mathematics','Math-Magic','cemh1','0-14'],
  ['Class 3','English','Marigold','ceen1','0-10'],
  ['Class 3','Hindi','Rimjhim','chhn1','0-13'],
  ['Class 3','Environmental Studies','Looking Around','ceap1','0-24'],
  ['Class 4','Mathematics','Math-Magic','demh1','0-14'],
  ['Class 4','English','Marigold','deen1','0-9'],
  ['Class 4','Hindi','Rimjhim','dhhn1','0-14'],
  ['Class 4','Environmental Studies','Looking Around','deap1','0-27'],
  ['Class 5','Mathematics','Math-Magic','eemh1','0-14'],
  ['Class 5','English','Marigold','eeen1','0-10'],
  ['Class 5','Hindi','Rimjhim','ehhn1','0-18'],
  ['Class 5','Environmental Studies','Looking Around','eeap1','0-22'],

  // Classes VI-VIII
  ['Class 6','Mathematics','Mathematics','femh1','0-14'],
  ['Class 6','Science','Science','fesc1','0-11'],
  ['Class 6','English','Honeysuckle','fehl1','0-8'],
  ['Class 6','Hindi','Vasant','fhvs1','0-14'],
  ['Class 6','History','Our Pasts – I','fess1','0-10'],
  ['Class 6','Geography','The Earth: Our Habitat','fess2','0-6'],
  ['Class 6','Civics','Social and Political Life – I','fess3','0-8'],
  ['Class 6','Sanskrit','Ruchira I','fhsk1','0-13'],
  ['Class 7','Mathematics','Mathematics','gemh1','0-13'],
  ['Class 7','Science','Science','gesc1','0-13'],
  ['Class 7','English','Honeycomb','gehc1','0-8'],
  ['Class 7','Hindi','Vasant II','ghvs1','0-15'],
  ['Class 7','History','Our Pasts – II','gess1','0-8'],
  ['Class 7','Geography','Our Environment','gess2','0-7'],
  ['Class 7','Civics','Social and Political Life – II','gess3','0-8'],
  ['Class 7','Sanskrit','Ruchira II','ghsk1','0-14'],
  ['Class 8','Mathematics','Mathematics','hemh1','0-13'],
  ['Class 8','Science','Science','hesc1','0-13'],
  ['Class 8','English','Honeydew','hehd1','0-8'],
  ['Class 8','English','It So Happened','heih1','0-8'],
  ['Class 8','Hindi','Vasant III','hhvs1','0-13'],
  ['Class 8','History','Our Pasts – III','hess2','0-8'],
  ['Class 8','Geography','Resources and Development','hess4','0-5'],
  ['Class 8','Civics','Social and Political Life – III','hess3','0-8'],
  ['Class 8','Sanskrit','Ruchira III','hhsk1','0-14'],

  // Classes IX-X
  ['Class 9','Mathematics','Mathematics','iemh1','0-12'],
  ['Class 9','Science','Science','iesc1','0-13'],
  ['Class 9','History','India and the Contemporary World – I','iess1','0-5'],
  ['Class 9','Geography','Contemporary India – I','iess2','0-6'],
  ['Class 9','Civics','Democratic Politics – I','iess3','0-5'],
  ['Class 10','Mathematics','Mathematics','jemh1','0-14'],
  ['Class 10','Science','Science','jesc1','0-13'],
  ['Class 10','History','India and the Contemporary World – II','jess3','0-5'],
  ['Class 10','Geography','Contemporary India – II','jess1','0-7'],
  ['Class 10','Civics','Democratic Politics – II','jess4','0-5'],
  ['Class 10','Economics','Understanding Economic Development','jess2','0-5'],
  ['Class 10','English','First Flight','jeff1','0-9'],
  ['Class 10','English','Footprints Without Feet','jefp1','0-9'],
  ['Class 10','Hindi','Kshitij – II','jhks1','0-12'],
  ['Class 10','Hindi','Sparsh – II','jhsp1','0-14'],
  ['Class 10','Hindi','Sanchayan – II','jhsy1','0-3'],

  // Class XI
  ['Class 11','Mathematics','Mathematics','kemh1','0-16'],
  ['Class 11','Physics','Physics Part I','keph1','0-8'],
  ['Class 11','Physics','Physics Part II','keph2','0-7'],
  ['Class 11','Chemistry','Chemistry Part I','kech1','0-7'],
  ['Class 11','Chemistry','Chemistry Part II','kech2','0-7'],
  ['Class 11','Biology','Biology','kebo1','0-22'],
  ['Class 11','Accountancy','Accountancy Part I','keac1','0-7'],
  ['Class 11','Accountancy','Accountancy Part II','keac2','0-2'],
  ['Class 11','Business Studies','Business Studies','kebs1','0-11'],
  ['Class 11','Psychology','Psychology','kepy1','0-8'],
  ['Class 11','Geography','Fundamentals of Physical Geography','kegy2','0-14'],
  ['Class 11','Geography','India – Physical Environment','kegy1','0-6'],
  ['Class 11','Sociology','Introducing Sociology','kesy1','0-5'],
  ['Class 11','Sociology','Understanding Society','kesy2','0-5'],
  ['Class 11','Political Science','Political Theory','keps1','0-8'],
  ['Class 11','Political Science','Indian Constitution at Work','keps2','0-10'],
  ['Class 11','History','Themes in Indian History','kehs1','0-7'],
  ['Class 11','Economics','Indian Economic Development','keec1','0-8'],
  ['Class 11','Economics','Statistics for Economics','kest1','0-8'],
  ['Class 11','English','Hornbill','kehb1','0-14'],
  ['Class 11','English','Snapshots','kesp1','0-6'],

  // Class XII
  ['Class 12','Mathematics','Mathematics Part I','lemh1','0-6'],
  ['Class 12','Mathematics','Mathematics Part II','lemh2','0-7'],
  ['Class 12','Physics','Physics Part I','leph1','0-8'],
  ['Class 12','Physics','Physics Part II','leph2','0-7'],
  ['Class 12','Chemistry','Chemistry Part I','lech1','0-5'],
  ['Class 12','Chemistry','Chemistry Part II','lech2','0-5'],
  ['Class 12','Biology','Biology','lebo1','0-13'],
  ['Class 12','Accountancy','Accountancy Part I','leac1','0-6'],
  ['Class 12','Accountancy','Accountancy Part II','leac2','0-5'],
  ['Class 12','Business Studies','Business Studies','lebs1','0-12'],
  ['Class 12','Psychology','Psychology','lepy1','0-8'],
  ['Class 12','Geography','Fundamentals of Human Geography','legy1','0-8'],
  ['Class 12','Geography','India – People and Economy','legy2','0-9'],
  ['Class 12','Sociology','Indian Society','lesy1','0-5'],
  ['Class 12','Sociology','Social Change and Development in India','lesy2','0-8'],
  ['Class 12','Political Science','Contemporary World Politics','leps1','0-9'],
  ['Class 12','Political Science','Politics in India Since Independence','leps2','0-9'],
  ['Class 12','History','Themes in Indian History Part I','lehs1','0-4'],
  ['Class 12','Economics','Introductory Macroeconomics','leec1','0-6'],
  ['Class 12','Economics','Introductory Microeconomics','leec2','0-6'],
  ['Class 12','English','Flamingo','lefl1','0-8'],
  ['Class 12','English','Vistas','levt1','0-6']
].map(([grade, subject, title, code, range]) => ({ grade, subject, title, code, range }));

function norm(v=''){ return String(v).toLowerCase().trim(); }
function classNumber(grade){ return Number(String(grade).replace(/\D/g,'')); }
function matches(book, query){
  const q=norm(query);
  if(!q) return true;
  const n=classNumber(book.grade);
  const classMatch = new RegExp(`\\b(?:class\\s*)?${n}\\b`).test(q) || q.includes(`class ${n}`) || q.includes(`grade ${n}`);
  const fields=[book.title,book.grade,book.subject,book.code,'ncert','textbook'];
  return classMatch || fields.some(v=>{
    const s=norm(v); return q.includes(s) || s.split(/\s+/).some(t=>t.length>3 && q.includes(t));
  });
}

export const NCERT_CATALOG = BOOKS.map(book => ({
  ...book,
  bookUrl: portal(book.code, book.range),
  downloadUrl: zip(book.code)
}));

export async function searchNCERT(query, limit=24){
  const q=String(query||'').trim();
  const matched=NCERT_CATALOG.filter(b=>matches(b,q));
  // If a class is explicitly requested, return that class's catalog first.
  const explicitClass=(q.match(/(?:class|grade)\s*(1[0-2]|[1-9])\b/i)||[])[1];
  const ordered=explicitClass
    ? matched.filter(b=>classNumber(b.grade)===Number(explicitClass)).concat(matched.filter(b=>classNumber(b.grade)!==Number(explicitClass)))
    : matched;
  const list=(ordered.length?ordered:NCERT_CATALOG).slice(0,limit);
  return list.map(book=>({
    externalId:`ncert:${book.code}`,
    title:`${book.title} — ${book.grade}`,
    description:`Official NCERT textbook. Download the complete book package or open the official NCERT textbook page.`,
    subject:book.subject,
    grade:book.grade,
    language:'English',
    difficulty:'beginner',
    type:'textbook',
    source:'ncert',
    url:book.bookUrl,
    downloadUrl:book.downloadUrl,
    thumbnail:null,
    tags:['NCERT',book.grade,book.subject,'Official Textbook'],
    metadata:{official:true,catalogUrl:PORTAL,code:book.code,chapterRange:book.range}
  }));
}

export const ncertPortal = PORTAL;
