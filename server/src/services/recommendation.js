export function scoreResource(resource,profile,query=''){
 const q=query.toLowerCase(); let score=0;
 if(profile.subjects?.some(s=>resource.subject?.toLowerCase()===s.toLowerCase())) score+=30;
 if(q && `${resource.title} ${resource.description||''} ${resource.subject} ${(resource.tags||[]).join(' ')}`.toLowerCase().includes(q)) score+=30;
 if(profile.grade && resource.grade?.toLowerCase()===profile.grade.toLowerCase()) score+=15;
 if(profile.preferredLanguage && resource.language?.toLowerCase()===profile.preferredLanguage.toLowerCase()) score+=10;
 if(profile.learningPace==='slow'&&resource.difficulty==='beginner') score+=8;
 if(profile.learningPace==='fast'&&resource.difficulty==='advanced') score+=8;
 if(resource.published) score+=5;
 return score;
}
export function rankResources(resources,profile,query){return resources.map(r=>({...r.toObject(),relevanceScore:scoreResource(r,profile,query)})).sort((a,b)=>b.relevanceScore-a.relevanceScore);}
