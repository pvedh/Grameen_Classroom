import { useEffect, useState } from 'react';
import { api,trackActivity } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const icons = ['🌱','🧠','⚡','🎯','🏆'];
export default function Roadmap(){
  const {user}=useAuth(); const [data,setData]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
  async function load(){setLoading(true);setError('');try{const d=await api('/roadmap/me');setData(d.roadmap);}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[]);
  if(loading)return <section><div className="hero-card loading-sheen"><span className="eyebrow">AI LEARNING PATH</span><h1>Building your roadmap…</h1><p>Connecting your goal, profile, assessment history and open learning resources.</p></div></section>;
  if(error)return <section><div className="card error">{error}<button onClick={load}>Retry</button></div></section>;
  return <section>
    <div className="hero-card roadmap-hero">
      <div><span className="eyebrow">AI LEARNING ROADMAP</span><h1>{user.learningGoal||'Your personalized learning journey'}</h1><p>{data.summary}</p><div className="hero-meta"><span>🎓 Class {user.grade||'—'}</span><span>📚 {(user.subjects||[]).join(' · ')||'General'}</span><span>⏱ {data.totalHours} estimated hours</span></div></div>
      <button className="glass-btn" onClick={load}>↻ Regenerate</button>
    </div>
    <div className="roadmap-grid">
      <div className="roadmap-main">
        {data.milestones.map((m,i)=><article className={`roadmap-step ${m.priority==='High'?'priority-high':''}`} key={m.id}>
          <div className="step-line"><div className="step-icon">{icons[i%icons.length]}</div>{i<data.milestones.length-1&&<div className="connector"/>}</div>
          <div className="step-body"><div className="step-top"><div><span className="tag">PHASE {m.phase}</span><span className={`priority ${m.priority.toLowerCase()}`}>{m.priority} priority</span></div><span className="hours">~{m.estimatedHours}h</span></div><h2>{m.topic}</h2><p className="muted">{m.subject} · Learn → practice → quiz → adapt. Resources below are selected for this milestone.</p>
            {m.resources?.length>0&&<div className="mini-resources">{m.resources.map((r,j)=><a className="mini-resource" href={r.downloadUrl||r.url} target="_blank" rel="noreferrer" onClick={()=>trackActivity(r.downloadUrl?'download':'view',{title:r.title,subject:m.subject,source:r.source,type:r.type,url:r.downloadUrl||r.url})} key={`${r.source}-${j}`}><span className="mini-icon">{r.type==='video'?'▶️':r.type==='textbook'?'📖':'📘'}</span><span><b>{r.title}</b><small>{r.source} · AI {Math.round(r.aiScore||0)}%{r.downloadUrl ? ' · Complete book' : ''}</small></span><span>{r.downloadUrl?'⬇':'↗'}</span></a>)}</div>}
          </div>
        </article>)}
      </div>
      <aside className="roadmap-side"><div className="card goal-card"><span className="eyebrow">YOUR AI PLAN</span><h3>Focus order</h3><div className="focus-list">{data.milestones.slice(0,5).map((m,i)=><div key={m.id}><span>{i+1}</span><p><b>{m.topic}</b><small>{m.priority} priority · {m.estimatedHours}h</small></p></div>)}</div></div><div className="card"><h3>Adaptive signal</h3><p className="muted">{data.weakSubjects?.length?`Your recent results show ${data.weakSubjects.join(', ')} needs extra attention. The roadmap moves those areas earlier.`:'No weak subject has been detected yet. Take an AI quiz to make the roadmap more adaptive.'}</p><a className="primary button-link" href="/quiz">Take a subject quiz →</a></div></aside>
    </div>
  </section>
}
