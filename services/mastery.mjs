export function mastery(attempts,id){const a=attempts.filter(x=>x.topicId===id).slice(-10);const total=a.reduce((s,x)=>s+x.total,0),correct=a.reduce((s,x)=>s+x.correct,0);return {attempts:a.length,total,score:total?Math.round(100*correct/total):null};}
export function difficulty(m){return m.total<5?"diagnostic":m.score<60?"foundation":m.score<85?"practice":"challenge";}
export function adaptiveQuestions(qs,level){const sorted=[...qs].sort((a,b)=>a.answer.length-b.answer.length);return level==="foundation"?sorted.slice(0,5):level==="challenge"?sorted.reverse().slice(0,10):qs.slice(0,8);}
export function weakTopics(topics,attempts){return topics.map(t=>({...t,...mastery(attempts,t.id)})).filter(t=>t.total>=5&&t.score<60).sort((a,b)=>a.score-b.score);}
