const API=import.meta.env.VITE_API_URL||'http://localhost:5001/api';let accessToken=null;export const setToken=t=>{accessToken=t};
async function raw(path,options={}){const headers={'Content-Type':'application/json',...(options.headers||{})};if(accessToken)headers.Authorization=`Bearer ${accessToken}`;try{return await fetch(`${API}${path}`,{...options,headers,credentials:'include'});}catch(error){throw new Error(`Cannot connect to the API at ${API}. Make sure the backend is running.`);}}
export async function api(path,options={}){let res=await raw(path,options);if(res.status===401&&path!='/auth/refresh'){const rr=await raw('/auth/refresh',{method:'POST'});if(rr.ok){const data=await rr.json();accessToken=data.data.accessToken;res=await raw(path,options)}}const body=await res.json().catch(()=>({}));if(!res.ok)throw new Error(body.message||'Request failed');return body.data;}
export async function login(email,password){return api('/auth/login',{method:'POST',body:JSON.stringify({email,password})});}export async function register(payload){return api('/auth/register',{method:'POST',body:JSON.stringify(payload)});}export async function logout(){const r=await api('/auth/logout',{method:'POST'});accessToken=null;return r;}export async function restore(){const d=await api('/auth/refresh',{method:'POST'});accessToken=d.accessToken;return d.user;}

export async function trackActivity(action, metadata={}, duration=0){try{return await api('/analytics/activity',{method:'POST',body:JSON.stringify({action,metadata,duration})});}catch{return null;}}
export async function downloadReportCard(){
  let res=await raw('/reports/card.pdf');
  if(res.status===401){
    const rr=await raw('/auth/refresh',{method:'POST'});
    if(rr.ok){const data=await rr.json();accessToken=data.data.accessToken;res=await raw('/reports/card.pdf');}
  }
  if(!res.ok) throw new Error('Could not generate the report card');
  const blob=await res.blob();
  const url=URL.createObjectURL(blob); const a=document.createElement('a');
  a.href=url; a.download='grameen-report-card.pdf'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

