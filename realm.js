"use strict";
(()=>{
const canvas=document.getElementById("realmScene"),ctx=canvas.getContext("2d"),select=document.getElementById("realmSelect"),toggle=document.getElementById("motionToggle");
const palettes={ocean:["#70dfff","#b18aff"],ember:["#ffad55","#ff596d"],spirit:["#b5a1ff","#6ee8e8"]};
let realm="ocean",motion=!matchMedia("(prefers-reduced-motion: reduce)").matches,frame=0,w=0,h=0;
try{const saved=localStorage.getItem("realm-theme");if(Object.hasOwn(palettes,saved))realm=saved;}catch{}
const stars=Array.from({length:100},(_,i)=>({a:i*2.39996,r:35+(i*71%180),z:(i*43%150)-75}));
function draw(t){if(!ctx)return;ctx.clearRect(0,0,w,h);const [a,b]=palettes[realm],cx=w*.69,cy=h*.47,s=Math.min(w,h)/420;ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
const glow=ctx.createRadialGradient(0,0,8,0,0,180);glow.addColorStop(0,a+"55");glow.addColorStop(1,a+"00");ctx.fillStyle=glow;ctx.fillRect(-180,-180,360,360);
for(let j=0;j<4;j++){ctx.save();ctx.rotate(j*.78+t*.00015*(j%2?1:-1));ctx.strokeStyle=j%2?a:b;ctx.globalAlpha=.6;ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,0,145+j*12,42+j*8,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
for(const p of stars){const angle=p.a+t*.0003,x=Math.cos(angle)*p.r,z=Math.sin(angle)*p.r,scale=420/(420+z);ctx.globalAlpha=.25+scale*.35;ctx.fillStyle=p.r%2?a:b;ctx.beginPath();ctx.arc(x*scale,p.z*scale,Math.max(.6,scale*1.4),0,Math.PI*2);ctx.fill();}
ctx.globalAlpha=1;ctx.strokeStyle=a;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<7;i++){const k=i*Math.PI/3+t*.00025;const x=Math.cos(k)*48,y=Math.sin(k)*48;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
function loop(t){draw(t);if(motion&&!document.hidden)frame=requestAnimationFrame(loop);}
function restart(){cancelAnimationFrame(frame);draw(0);if(motion&&!document.hidden)frame=requestAnimationFrame(loop);}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));if(ctx)ctx.setTransform(d,0,0,d,0,0);restart();}
function apply(){document.body.dataset.realm=realm;select.value=realm;try{localStorage.setItem("realm-theme",realm);}catch{}restart();}
select.addEventListener("change",()=>{realm=select.value;apply();});toggle.addEventListener("click",()=>{motion=!motion;toggle.textContent=motion?"Pause effects":"Resume effects";toggle.setAttribute("aria-pressed",String(!motion));restart();});toggle.textContent=motion?"Pause effects":"Resume effects";toggle.setAttribute("aria-pressed",String(!motion));document.addEventListener("visibilitychange",restart);window.addEventListener("resize",resize);apply();resize();
})();
