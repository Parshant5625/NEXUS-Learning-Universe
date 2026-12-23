"use strict";
// Local-first study tools: no external calls or paid dependencies.
const StudyTools = (() => {
  function retrieve(query, sources, limit = 4) {
    const words = s => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 2);
    const q = new Set(words(query));
    return sources.flatMap(s => s.text.split(/(?<=[.!?])\s+|\n+/).map(text => ({title:s.title,text})))
      .map(s => ({...s,score:[...new Set(words(s.text))].filter(w=>q.has(w)).length}))
      .filter(s=>s.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
  }
  function schedule(card, recalled, now = Date.now()) {
    const interval = recalled ? Math.min(90, Math.max(1,(card.interval||0)*2)) : 1;
    return {...card,interval,due:now+interval*86400000,reviews:(card.reviews||0)+1};
  }
  return {retrieve,schedule};
})();
if(typeof module !== "undefined") module.exports=StudyTools;
if(typeof document !== "undefined") document.addEventListener("DOMContentLoaded",()=>{
  const $=id=>document.getElementById(id);
  const key="study-assistant-advanced-v1";
  let data={sources:[],cards:[]};
  try {const x=JSON.parse(localStorage.getItem(key)||"null");if(x&&Array.isArray(x.sources)&&Array.isArray(x.cards))data=x;}catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(data));}catch{ $("advancedStatus").textContent="Storage unavailable; export your work."; }};
  const msg=s=>$("advancedStatus").textContent=s;
  const render=()=>{
    $("libraryList").replaceChildren(...data.sources.map((s,i)=>{
      const p=document.createElement("p"), b=document.createElement("button");
      p.textContent=s.title+" ("+s.text.length+" characters) "; b.textContent="Remove";b.className="ghost-btn";
      b.onclick=()=>{data.sources.splice(i,1);save();render();};p.append(b);return p;
    }));
    const card=data.cards.find(c=>c.due<=Date.now());
    $("cardQuestion").textContent=card?card.front:"No flashcards due.";
    $("cardAnswer").textContent=card?card.back:"";$("cardAnswer").hidden=true;
    for(const id of ["revealCard","againCard","knownCard"])$(id).disabled=!card;
    $("revealCard").onclick=()=>{$("cardAnswer").hidden=false;};
    for(const [id,ok] of [["againCard",false],["knownCard",true]])$(id).onclick=()=>{if(!card)return;data.cards[data.cards.indexOf(card)]=StudyTools.schedule(card,ok);save();render();};
    $("advancedStats").textContent=data.sources.length+" sources · "+data.cards.length+" flashcards · "+data.cards.filter(c=>c.due<=Date.now()).length+" due";
  };
  $("addSource").onclick=()=>{const text=$("sourceText").value.trim(),title=$("sourceTitle").value.trim();if(!title||!text||text.length>100000||data.sources.length>=30)return msg("Enter a title and text (max 100,000 characters; 30 sources).");data.sources.push({title,text});save();render();msg("Source saved locally.");};
  $("sourceFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>200000||! /\.(txt|md)$/i.test(f.name))return msg("Choose a TXT or Markdown file under 200 KB.");$("sourceTitle").value=f.name;$("sourceText").value=await f.text();};
  $("searchSources").onclick=()=>{const hits=StudyTools.retrieve($("sourceQuery").value,data.sources);$("sourceResults").replaceChildren(...hits.map(h=>{const p=document.createElement("p");p.textContent=h.title+": "+h.text;return p;}));if(!hits.length)msg("No matching passages. Try another keyword.");else msg("Retrieved matching passages, not generated AI answers.");};
  $("addCard").onclick=()=>{const front=$("cardFront").value.trim(),back=$("cardBack").value.trim();if(!front||!back||data.cards.length>=500)return msg("Enter both sides (maximum 500 cards).");data.cards.push({front,back,due:Date.now(),interval:0,reviews:0});save();render();msg("Flashcard added.");};
  $("exportStudy").onclick=()=>{const blob=new Blob([JSON.stringify({version:1,workspace:state,advanced:data},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="study-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  render();
});
