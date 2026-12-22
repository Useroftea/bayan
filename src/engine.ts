// Builds every question from the texts themselves, so each answer can be explained and traced to an ayah.
import {core,surah,Word,load,Vocab,lex} from './data';import {parse,stemOf,caseOf,moodOf,formOf,whoOf,FORMS,ROMAN,rootLetters,Seg} from './morph';import {tajweed,RULES,Rule} from './tajweed';import {Qn,S} from './store';import {TERMS} from './terms';import {bare} from './ar';
export const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
export const shuffle=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
export const clean=(w:string)=>w.replace(/۞\s*/,'');
export const KINDS:Record<string,[string,string]>={type:['Noun, verb or particle','اسم أم فعل أم حرف'],case:['State of the noun','إعراب الاسم'],'case-jarr':['Why is it majrūr?','الجر والإضافة'],verb:['Who does the verb?','تصريف الفعل'],'verb-mood':['Mood of the present verb','إعراب المضارع'],form:['Form of the verb','أوزان الفعل'],root:['Find the root','الجذر'],tajweed:['Name the tajwīd rule','أحكام التجويد'],meaning:['Meaning in the ayah','معنى الكلمة'],vowel:['Read it without vowels','قراءة غير المشكول']};
export const DRILLS=Object.keys(KINDS);
const mc=(right:string,others:string[])=>{const o=shuffle([right,...shuffle([...new Set(others)].filter(x=>x&&x!==right)).slice(0,3)]);return{options:o,answer:o.indexOf(right)}};
const fixedOrder=(right:string,o:string[])=>({options:o,answer:o.indexOf(right)});
const EASY=[1,2,12,18,19,31,36,49,55,56,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114];
async function ayah(){const s=pick(EASY),q=await surah(s);for(let i=0;i<30;i++){const a=Math.floor(Math.random()*q.length);const n=q[a][0].length;if(n>=3&&n<=16)return{s,a:a+1,w:q[a][0]}}return{s,a:1,w:q[0][0]}}
const text=(w:Word[])=>w.map(x=>clean(x[0])).join(' ');
const words=(w:Word[],i:number):[number,number]=>[i,i];
const vb=(s:Seg)=>s.pos==='V';
const near=(w:Word[],i:number)=>i>0?parse(w[i-1][3]):[];
export async function question(kind:string,tries=0):Promise<Qn>{
 if(tries>60)return question('meaning');
 const{s,a,w}=await ayah();const ref=core().surahs[s-1][1]+' '+a;const i=Math.floor(Math.random()*w.length),x=w[i],g=parse(x[3]),st=stemOf(g);
 const base={kind,ar:text(w),mark:words(w,i),key:`${kind}:${s}:${a}:${i+1}`};const again=()=>question(kind,tries+1);const word=clean(x[0]);
 if(g.some(t=>t.tags.includes('INL')))return again();
 if(kind==='type'){
  if(!st.stem)return again();const r=st.pos==='V'?'Verb':st.pos==='N'?'Noun':'Particle';if(r==='Particle'&&Math.random()<.5)return again();
  return{...base,prompt:'What kind of word is marked?',...fixedOrder(r,['Noun','Verb','Particle']),why:`${word} is a ${st.en}. ${st.ar}. It means “${x[1]}”. ${ref}.`}}
 if(kind==='case'||kind==='case-jarr'){
  const c=st.pos==='N'?caseOf(st):null;if(!c)return again();
  if(kind==='case-jarr'){
   if(c[0]!=='jarr')return again();const p=g.find(t=>t.tags.includes('P')&&t.tags.includes('PREF')),pv=near(w,i),pp=pv.length===1&&pv[0].tags.includes('P')&&pv[0].pos==='P',ps=pv.length?stemOf(pv):null;
   const adj=st.tags.includes('ADJ');const af=ps&&ps.pos==='N'&&!adj&&!ps.tags.includes('PRON')&&!pv.some(t=>t.tags.includes('PRON')||t.tags.includes('DET'))&&!ps.tags.includes('INDEF')&&!g.some(t=>t.tags.includes('CONJ'));
   const r=p||pp?'After a preposition':af?'It is a muḍāf ilayh':adj&&ps&&caseOf(ps)?.[0]==='jarr'?'It is an adjective of a majrūr noun':'';if(!r)return again();
   return{...base,prompt:'Why is the marked word majrūr?',...fixedOrder(r,['After a preposition','It is a muḍāf ilayh','It is an adjective of a majrūr noun']),why:(p?`The preposition ${p.form}ـ is attached to the front of ${word}.`:pp?`${clean(w[i-1][0])} is a preposition, so ${word} is majrūr.`:af?`${clean(w[i-1][0])} is the muḍāf and ${word} is the muḍāf ilayh, which is always majrūr.`:`${word} describes ${clean(w[i-1][0])} and copies its state.`)+` ${ref}.`}}
  const n=i>0?clean(w[i-1][0]):'';
  return{...base,prompt:'Which state is the marked noun in?',...fixedOrder(c[0],['rafʿ','naṣb','jarr']),why:`${word} is ${c[1]}, in ${c[0]}. ${n?`The word before it is ${n}. `:''}Open ${ref} and tap the word to see how it is built.`}}
 if(kind==='verb'){
  if(!vb(st))return again();const who=whoOf(st);if(!who)return again();const all=['he, it','she, it','they','you (m)','you all','I','we','they (f)','they two'];
  return{...base,prompt:'Who does the marked verb?',...mc(who[0],all),why:`${word} is a ${st.en}. It means “${x[1]}”. ${ref}.`}}
 if(kind==='verb-mood'){
  const m=vb(st)?moodOf(st):null;if(!m||(m[0]==='rafʿ'&&Math.random()<.75))return again();const p=g.filter(t=>t.pos==='P').map(t=>t.form).join('')||(i>0?clean(w[i-1][0]):'');
  return{...base,prompt:'Which mood is the marked verb in?',...fixedOrder(m[0],['rafʿ','naṣb','jazm']),why:m[0]==='rafʿ'?`Nothing before ${word} changes it, so it stays marfūʿ. ${ref}.`:`${word} is ${m[1]}. ${p?`Look at ${p} before it. `:''}${m[0]==='jazm'?'Words such as لَمْ, لَا of prohibition, لِـ of command and conditions cause jazm.':'Words such as أَنْ, لَنْ, حَتَّى and لِـ cause naṣb.'} ${ref}.`}}
 if(kind==='form'){
  if(!vb(st))return again();const f=formOf(st);if(!f||f>10||(f===1&&Math.random()<.8))return again();const L=(n:number)=>`${ROMAN[n]}  ${FORMS[n]}`;
  return{...base,prompt:'Which form is the marked verb?',...mc(L(f),[1,2,3,4,5,6,7,8,10].map(L)),why:`${word} is Form ${ROMAN[f]}, on the pattern ${FORMS[f]}. Its root is ${rootLetters(st.root)}. It means “${x[1]}”. ${ref}.`}}
 if(kind==='root'){
  if(!st.root||st.tags.includes('PN'))return again();const near=core().vocab.filter(v=>v[2]&&v[2]!==st.root&&[...v[2]].filter((c,k)=>c===st.root[k]).length===2).slice(0,40).map(v=>rootLetters(v[2]));
  return{...base,prompt:'What is the root of the marked word?',arOpts:true,...mc(rootLetters(st.root),near.length>2?near:core().vocab.slice(0,200).filter(v=>v[2]).map(v=>rootLetters(v[2]))),why:`Remove the added letters from ${word} and the root is ${rootLetters(st.root)}. It means “${x[1]}”. ${ref}.`}}
 if(kind==='tajweed'){
  const t=tajweed(w.map(y=>y[0]));const all:[number,Rule][]=[];t.forEach((z,k)=>z.forEach(y=>{if(y[2]!=='lam')all.push([k,y[2]])}));if(!all.length)return again();
  const by=new Set(all.map(z=>z[1])),want=pick([...by]),[k]=pick(all.filter(z=>z[1]===want));const here=t[k].map(z=>z[2]).filter(z=>z!=='lam');if(new Set(here).size>1)return again();
  const names=Object.entries(RULES).filter(([r])=>r!=='lam').map(z=>z[1].en),span=['idgham','idgham0','iqlab','ikhfa','ikhfam','idghamm','madd45','izhar'].includes(want)&&k<w.length-1;
  return{...base,mark:[k,span?k+1:k],key:`tajweed:${s}:${a}:${k+1}`,prompt:'Which rule applies in the marked part?',...mc(RULES[want].en,names),why:`${RULES[want].en} (${RULES[want].ar}). ${RULES[want].tip} ${ref}.`}}
 if(kind==='vowel'){
  if(!st.root||word.length<6)return again();const b=bare(word).replace(/ٱ/g,'ا'),v=word;const M=['َ','ُ','ِ'];
  const alt=new Set<string>();for(let t=0;t<30&&alt.size<3;t++){const ix=[...v].map((c,j)=>M.includes(c)?j:-1).filter(j=>j>=0);if(ix.length<2)return again();const j=pick(ix);const z=[...v];z[j]=pick(M.filter(m=>m!==v[j]));alt.add(z.join(''))}
  return{...base,ar:text(w).split(' ').map(bare).join(' ').replace(/ٱ/g,'ا'),prompt:`Here is the ayah without vowels. How is ${b} read?`,arOpts:true,...mc(v,[...alt]),why:`${v} is a ${st.en}. It means “${x[1]}”. ${ref}.`}}
 const v=core().vocab[x[4]];if(!v||!v[2]||v[3]>900)return again();
 const oth:string[]=[];for(let k=0;k<4;k++){const y=await ayah();y.w.forEach(z=>{const u=core().vocab[z[4]];if(u&&u[2]&&u[1]===v[1]&&u[3]<900&&z[1]!==x[1])oth.push(z[1])})}if(new Set(oth).size<3)return again();
 return{...base,kind:'meaning',key:`meaning:${s}:${a}:${i+1}`,prompt:'What does the marked word mean here?',...mc(x[1],oth),why:`${word} means “${x[1]}”. Its base word is ${v[0]}, “${v[4]}”, from the root ${rootLetters(v[2])}. ${ref}.`};
}
export async function drill(kinds:string[],n:number){const r:Qn[]=[],k=new Set<string>();let guard=0;while(r.length<n&&guard++<n*8){const q=await question(kinds[r.length%kinds.length]);if(!k.has(q.key)){k.add(q.key);r.push(q)}}return shuffle(r)}

// ----- vocabulary: v = Qur'an words, w = everyday words, t = scholars' terms -----
export interface Item{id:string;ar:string;en:string;pos:string;root:string;count:number;ex?:string;refs?:string[];plural?:string;theme?:number}
let deckCache:Item[]|null=null,wMap:Map<string,Item>|null=null;
export function deck():Item[]{if(deckCache)return deckCache;const seen=new Set<string>();return deckCache=core().vocab.map((v,i)=>item('v'+i)!).filter(x=>{const k=x.ar+x.pos;if(!x.en||x.ar.length<2&&x.count<300||seen.has(k))return false;seen.add(k);return true})}
const ws=()=>wMap||(wMap=new Map(lex().words.map(w=>['w'+w[0],{id:'w'+w[0],ar:w[0],en:w[1],pos:'W',root:'',count:0,plural:w[2],theme:w[3]}])));
export const everyday=()=>[...ws().values()];
export const themeWords=(id:string)=>{const i=lex().themes.findIndex(t=>t[0]===id);return everyday().filter(x=>x.theme===i)};
export function item(id:string):Item|null{if(id[0]==='w')return ws().get(id)||null;const n=+id.slice(1);if(id[0]==='v'){const v:Vocab=core().vocab[n];return v?{id,ar:v[0],en:v[4],pos:v[1],root:v[2],count:v[3],ex:v[5],refs:v[6]}:null}const t=TERMS[n];return t?{id,ar:t[0],en:t[1],pos:'T',root:'',count:0}:null}
let homoSet:Set<string>|null=null;
/** True when another word is spelled the same, so a question needs its sentence. */
export const homo=(it:Item)=>{if(!homoSet){const c=new Map<string,number>();deck().forEach(x=>c.set(x.ar,(c.get(x.ar)||0)+1));homoSet=new Set([...c].filter(x=>x[1]>1).map(x=>x[0]))}return it.id[0]==='v'&&(homoSet.has(it.ar)||it.ar.length<2)};
export const newQuran=(n:number)=>deck().filter(x=>!S.cards[x.id]).slice(0,n);
export const newTerms=(n:number)=>TERMS.map((_,i)=>item('t'+i)!).filter(x=>!S.cards[x.id]).slice(0,n);
/** Today's new words: everyday words first for beginners and speakers, Qur'an words first for everyone else. */
export function newWords(n:number):Item[]{const lv=S.me?.level??2,sp=S.me?.goal==='speak';const e=everyday().filter(x=>!S.cards[x.id]),q=newQuran(n);const share=lv===0?1:lv===1?.7:sp?.7:.25;const k=Math.min(e.length,Math.round(n*share));return shuffle([...e.slice(0,k),...q.slice(0,n-k)])}
export function choices(it:Item){const first=(s:string)=>s.split(',')[0];let pool=it.id[0]==='t'?TERMS.map((_,i)=>item('t'+i)!):it.id[0]==='w'?everyday().filter(x=>x.theme===it.theme):deck().slice(0,Math.max(300,+it.id.slice(1)+200)).filter(x=>x.pos===it.pos);pool=pool.filter(x=>first(x.en)!==first(it.en)&&x.ar!==it.ar);return mc(it.en,shuffle(pool).slice(0,8).map(x=>x.en))}
/** Four Arabic words to choose from, for listening. */
export function arChoices(it:Item){const pool=(it.id[0]==='w'?everyday().filter(x=>x.theme===it.theme):it.id[0]==='t'?TERMS.map((_,i)=>item('t'+i)!):deck().slice(0,600)).filter(x=>x.ar!==it.ar&&x.en!==it.en);return mc(it.ar,shuffle(pool).slice(0,6).map(x=>x.ar))}
export function coverage(test:(id:string)=>boolean=id=>(S.cards[id]?.i||0)>=7){let n=0;core().vocab.forEach((v,i)=>{if(test('v'+i))n+=v[3]});return n/core().total}
export const target=(n:number)=>{let t=0;deck().slice(0,n).forEach(x=>t+=x.count);return t/core().total};
export async function exampleOf(it:Item){if(!it.ex)return null;const[s,a,w]=it.ex.split(':').map(Number);const q=(await surah(s))[a-1];return{s,a,i:w-1,words:q[0].map(x=>clean(x[0])),gloss:q[0][w-1][1],tr:q[1],audio:q[0][w-1][5]}}
export {load};
