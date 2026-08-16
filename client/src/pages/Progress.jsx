import {useEffect,useMemo,useState} from 'react';
import {api,downloadReportCard} from '../services/api.js';
import {useAuth} from '../context/AuthContext.jsx';

const actionLabel={login:'Signed in',view:'Explored a resource',download:'Downloaded a resource',complete:'Completed a resource',quiz_attempt:'Completed an AI quiz'};
const actionIcon={login:'👋',view:'👀',download:'📥',complete:'✅',quiz_attempt:'🧠'};

export default function Progress(){
 const {user}=useAuth(); const [data,setData]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [downloading,setDownloading]=useState(false);
 async function load(){setLoading(true);try{setData(await api('/analytics/me'));}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 const weeklyPct=data?Math.min(100,Math.round(data.summary.weeklyMinutes/data.summary.weeklyTargetMinutes*100)):0;
 const levelPct=data?.gamification?.levelProgress||0;
 const maxSubject=Math.max(1,...(data?.subjectProgress||[]).map(s=>s.activityScore));
 if(loading)return <section><div className="progress-hero loading-sheen"><h1>Loading your progress…</h1><p>Collecting your learning activity and achievements.</p></div></section>;
 if(error)return <section><div className="card error">{error}<button className="ghost-btn" onClick={load}>Retry</button></div></section>;
 const badges=data.gamification.badges||[];
 return <section>
   <div className="report-card-action"><div><span className="eyebrow">📄 REPORT CARD</span><h2>Download your learning report</h2><p>Get a shareable PDF with your progress, scores, activity, subject performance and next steps.</p></div><button className="primary" disabled={downloading} onClick={async()=>{setDownloading(true);try{await downloadReportCard()}catch(e){setError(e.message)}finally{setDownloading(false)}}}>{downloading?'Preparing PDF…':'⬇ Download Report Card'}</button></div>
   <div className="progress-hero">
    <div><span className="eyebrow">🏆 YOUR LEARNING JOURNEY</span><h1>Level {data.gamification.level} · {data.gamification.points} XP</h1><p>Every view, quiz, download and completed lesson moves you forward. Keep your streak alive and build your learning momentum.</p><div className="xp-track"><span style={{width:`${levelPct}%`}}/></div><div className="xp-meta"><span>{data.gamification.points-(data.gamification.level-1)*100} / 100 XP to next level</span><span>🔥 {data.gamification.streak} day streak</span></div></div>
    <div className="level-badge"><div>🏆</div><strong>Level {data.gamification.level}</strong><small>Learning Explorer</small></div>
   </div>

   <div className="stats progress-stats">
    <div className="stat modern-stat"><span className="stat-icon">📚</span><span>Resources viewed</span><strong>{data.summary.views}</strong><small>+10 XP each</small></div>
    <div className="stat modern-stat"><span className="stat-icon">⏱️</span><span>Study time</span><strong>{data.summary.totalStudyMinutes}m</strong><small>Tracked learning time</small></div>
    <div className="stat modern-stat"><span className="stat-icon">🧠</span><span>Quizzes</span><strong>{data.summary.assessments}</strong><small>+25 XP each</small></div>
    <div className="stat modern-stat"><span className="stat-icon">🎯</span><span>Average score</span><strong>{data.summary.averagePercentage}%</strong><small>Across assessments</small></div>
   </div>

   <div className="progress-columns">
    <div>
      <div className="section-title"><div><span className="eyebrow">WEEKLY MISSION</span><h2>Hit your study goal</h2><p>Your target is {user.weeklyStudyGoal||5} hours this week.</p></div><span className="mission-percent">{weeklyPct}%</span></div>
      <div className="card mission-card"><div className="mission-ring" style={{'--pct':`${weeklyPct*3.6}deg`}}><div><strong>{data.summary.weeklyMinutes}</strong><small>minutes</small></div></div><div className="mission-copy"><h3>{weeklyPct>=100?'Mission complete! 🎉':'You are making progress.'}</h3><p>{weeklyPct>=100?'Amazing work — you reached your weekly study goal.':'Spend a little time learning today to move closer to your goal.'}</p><a className="primary button-link" href="/resources">Continue learning →</a></div></div>

      <div className="section-title"><div><span className="eyebrow">SUBJECT MASTERY</span><h2>Progress across subjects</h2><p>Your activity and assessment signals combined.</p></div></div>
      <div className="card subject-progress">{data.subjectProgress.length?data.subjectProgress.map(s=><div className="subject-row" key={s.subject}><div className="subject-head"><b>{s.subject}</b><span>{s.averageScore?s.averageScore+'% score':'Learning'}</span></div><div className="bar"><span style={{width:`${Math.max(6,Math.round(s.activityScore/maxSubject*100))}%`}}/></div><small>{s.views} resources · {s.minutes} min · {s.quizzes} quizzes</small></div>):<div className="empty-inline">Start viewing resources or take a quiz to see subject progress here.</div>}</div>
    </div>

    <aside className="progress-side">
      <div className="card badges-card"><div className="section-mini"><span className="eyebrow">ACHIEVEMENTS</span><h3>Your badges</h3></div>{badges.length?badges.map(b=><div className="badge-row" key={b.id}><span>{b.icon}</span><div><b>{b.name}</b><small>{b.desc}</small></div></div>):<div className="empty-inline">Your first badge is waiting. Explore a resource to unlock it! 🔓</div>}</div>
      <div className="card activity-card"><div className="section-mini"><span className="eyebrow">RECENT ACTIVITY</span><h3>What you've been doing</h3></div>{data.recentActivities.length?data.recentActivities.slice(0,8).map(a=><div className="activity-row" key={a._id}><span>{actionIcon[a.action]||'✨'}</span><div><b>{actionLabel[a.action]||a.action}</b><small>{a.metadata?.title||a.metadata?.subject||'Grameen Classroom'} · {new Date(a.createdAt).toLocaleDateString()}</small></div><strong>+{({login:5,view:10,download:15,complete:20,quiz_attempt:25}[a.action]||0)} XP</strong></div>):<div className="empty-inline">Your activity timeline will appear here as you learn.</div>}</div>
    </aside>
   </div>
   <div className="card gamify-tip"><span>🌟</span><div><b>Learning tip</b><p>Don't chase points alone — use your roadmap, complete a resource, then take a quiz. Your activity will update your progress and help the AI improve your next recommendations.</p></div><a className="link" href="/roadmap">Open roadmap →</a></div>
 </section>
}
