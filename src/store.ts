import {useEffect,useState} from 'preact/hooks';
export interface Card{d:number;i:number;e:number;r:number;l:number;u?:number}         // due day, interval, ease, reps, lapses
export interface Qn{kind:string;prompt:string;ar?:string;mark?:[number,number];options:string[];answer:number;why:string;key:string;arOpts?:boolean;say?:string}
export interface Mistake{q:Qn;ok:number;d:number;n:number}
export interface Settings{theme:'night'|'day';gloss:boolean;translit:boolean;colour:'none'|'grammar'|'tajweed';tr:'s'|'h';reciter:string;size:number;pace:number;name:string;motion:boolean;auto:boolean}
export type Goal='quran'|'books'|'speak'|'all';
export interface Me{level:number;min:number;goal:Goal;at:number;score?:number}
export interface State{v:1;t?:number;start:string;me?:Me;steps:Record<string,1>;today:{d:string;ids:string[]};done:Record<number,string[]>;cards:Record<string,Card>;lessons:Record<string,number>;tests:Record<number,number>;drill:Record<string,[number,number]>;mistakes:Record<string,Mistake>;log:Record<string,number>;notes:Record<string,string>;speak:Record<string,number>;best:Record<string,number>;last:{q:string;h:string};s:Settings;readA:Record<string,1>}
const KEY='bayan-app';
export const iso=(d=new Date())=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
export const dayNo=(s=iso())=>Math.round(Date.parse(s+'T00:00:00Z')/864e5);
export const fresh=():State=>({v:1,start:iso(),steps:{},today:{d:'',ids:[]},done:{},cards:{},lessons:{},tests:{},drill:{},mistakes:{},log:{},notes:{},speak:{},best:{},last:{q:'1',h:''},readA:{},s:{theme:'night',gloss:true,translit:false,colour:'none',tr:'s',reciter:'Husary_Muallim_128kbps',size:34,pace:10,name:'',motion:true,auto:true}});
/** Fills in what older progress files lack. Finished tasks of the first twelve-week plan become finished steps. */
export function hydrate(p:any):State{const f=fresh(),s:State={...f,...p,s:{...f.s,...(p.s||{})}};if(!p.steps&&p.done){s.steps={};for(const n in p.done)for(const t of p.done[n])if(t!=='*'&&!['review','words','fix'].includes(t))s.steps[`u${n}.${t}`]=1}
 if(!s.me&&Object.keys(p.cards||{}).length)s.me={level:2,min:60,goal:'all',at:0};if(typeof s.last?.h!=='string')s.last=f.last;return s}
export let S:State=fresh();export let storageOk=true;
try{const r=localStorage.getItem(KEY);if(r)S=hydrate(JSON.parse(r))}catch{storageOk=false}
const subs=new Set<()=>void>();let t=0;const mineSubs=new Set<()=>void>();
export const onChange=(f:()=>void)=>{mineSubs.add(f)};
/** Takes progress that came from the account, without marking it as a local change. */
export function adopt(p:any){S=hydrate(p);write()}
export function save(){S.t=Date.now();write();mineSubs.forEach(f=>f())}
const put=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));storageOk=true}catch{storageOk=false}};
function write(){clearTimeout(t);t=window.setTimeout(put,60);subs.forEach(f=>f())}
addEventListener('pagehide',put);
export const set=(f:(s:State)=>void)=>{f(S);save()};
export function useS(){const[,r]=useState(0);useEffect(()=>{const f=()=>r(x=>x+1);subs.add(f);return()=>{subs.delete(f)}},[]);return S}
export const bump=(n=1)=>{const k=iso();S.log[k]=(S.log[k]||0)+n};
export function restore(text:string){const p=JSON.parse(text);if(!p||p.v!==1||!p.cards)throw new Error('not a progress file');S=hydrate(p);save()}
export const reset=(keep=true)=>{const s=S.s;S=fresh();if(keep)S.s=s;save()};
/** Empties this device without marking a change, after signing out. */
export const wipe=()=>{const m=S.s.theme;S=fresh();S.s.theme=m;write()};

// spaced repetition: a small SM-2 with same-day relearning handled by the session
export function grade(id:string,g:0|1|2|3){
 const today=dayNo(),c=S.cards[id]||{d:today,i:0,e:2.4,r:0,l:0};
 if(g===0){c.l+=c.r?1:0;c.r=0;c.i=1;c.e=Math.max(1.4,c.e-.2);c.d=today+1}
 else{c.i=c.r===0?(g===3?4:1):c.r===1?(g===3?7:3):Math.max(c.i+1,Math.round(c.i*(g===1?1.25:g===2?c.e:c.e*1.3)));c.r++;c.e=Math.min(3,Math.max(1.4,c.e+(g===1?-.12:g===3?.1:0)));c.d=today+c.i}
 c.u=Date.now();S.cards[id]=c;bump();save()}
/** Practice between reviews: a miss brings the word back sooner, a hit never pushes it further away than earned. */
export function practise(id:string,ok:boolean){const c=S.cards[id],t=dayNo();if(!c||c.d<=t)grade(id,ok?2:0);else{if(!ok){c.d=t+1;c.i=Math.max(1,Math.round(c.i/2));c.u=Date.now()}bump();save()}}
export const markKnown=(id:string)=>{S.cards[id]={d:dayNo()+14+Math.floor(Math.random()*14),i:21,e:2.5,r:3,l:0,u:Date.now()}};
export const due=()=>{const t=dayNo();return Object.keys(S.cards).filter(k=>S.cards[k].d<=t).sort((a,b)=>S.cards[a].d-S.cards[b].d)};
export const isKnown=(id:string)=>(S.cards[id]?.i||0)>=7;

// the mistake book: a wrong answer returns until it is right on two different days
export function wrong(q:Qn){const m=S.mistakes[q.key];S.mistakes[q.key]={q,ok:0,d:dayNo()+1,n:(m?.n||0)+1};save()}
export function fixed(q:Qn){const m=S.mistakes[q.key];if(!m)return;const t=dayNo();if(m.d>t)return;m.ok++;if(m.ok>=2)delete S.mistakes[q.key];else m.d=t+3;save()}
export const dueMistakes=()=>{const t=dayNo();return Object.values(S.mistakes).filter(m=>m.d<=t)};
export const streak=()=>{let n=0,d=new Date();if(!S.log[iso(d)])d.setDate(d.getDate()-1);while(S.log[iso(d)]){n++;d.setDate(d.getDate()-1)}return n};

/** Both sides changed since the last sync: keep the further progress of each part. */
export function merge(a:State,b:State):State{const n=(a.t||0)>=(b.t||0)?a:b,o=n===a?b:a;const mx=(x:Record<string,number>={},y:Record<string,number>={})=>{const r={...x};for(const k in y)r[k]=Math.max(r[k]??-1,y[k]);return r};
 const cards={...o.cards};for(const k in n.cards){const c=o.cards[k],d=n.cards[k];cards[k]=!c?d:(c.u||0)>(d.u||0)?c:d}
 const drill={...o.drill};for(const k in n.drill)if(!drill[k]||n.drill[k][1]>=drill[k][1])drill[k]=n.drill[k];
 const notes={...o.notes};for(const k in n.notes)notes[k]=o.notes[k]&&o.notes[k]!==n.notes[k]&&!n.notes[k].includes(o.notes[k])?(o.notes[k].includes(n.notes[k])?o.notes[k]:n.notes[k]+'\n\n'+o.notes[k]):n.notes[k];
 return{...n,start:n.start<o.start?n.start:o.start,me:(n.me?.at||0)>=(o.me?.at||0)?n.me||o.me:o.me,steps:{...o.steps,...n.steps},cards,drill,notes,speak:mx(o.speak,n.speak),best:mx(o.best,n.best),lessons:mx(o.lessons,n.lessons),tests:mx(o.tests as any,n.tests as any),log:mx(o.log,n.log),mistakes:{...o.mistakes,...n.mistakes},readA:{...o.readA,...n.readA},t:Date.now()}}
export const hasWork=(s:State)=>!!s.me||[s.cards,s.lessons,s.steps,s.notes,s.readA,s.tests,s.speak].some(x=>Object.keys(x||{}).length>0);
