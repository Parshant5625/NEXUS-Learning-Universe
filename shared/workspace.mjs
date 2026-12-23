export const KEY="ai-study-assistant-v1";
export function read(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch{return {};}}
export function update(fn){const s=read();fn(s);localStorage.setItem(KEY,JSON.stringify(s));return s;}
export const $=id=>document.getElementById(id);
export function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
export function report(message){$("status").textContent=message;}
export function safe(fn){return (...args)=>{try{return fn(...args);}catch(e){report("Could not save or process: "+e.message);}};}
export function uid(){return crypto.randomUUID();}
export function nav(){const links=[["home","World map"],["tutor","Tutor"],["notes","Notes"],["trials","Trials"],["missions","Missions"],["archive","Memory vault"],["research","Research"],["focus","Focus"]];const n=document.querySelector("nav");n.replaceChildren(...links.map(([id,label])=>{const a=node("a",label);a.href=id+".html";if(location.pathname.endsWith("/"+id+".html"))a.setAttribute("aria-current","page");return a;}));}
