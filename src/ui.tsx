import {useEffect,useRef,useState} from 'preact/hooks';import {ComponentChildren} from 'preact';
import {S,set,useS,Qn,wrong,fixed,bump,save} from './store';import {arVoice,play,stop,speak,sayItem,hush,toast,onSay,wordAudio,ayahAudio,canSay} from './voice';import {bare,skel,num,isAr} from './ar';import {parse,Seg,rootLetters,stemOf,FORMS,formOf,ROMAN} from './morph';import {Word,core,load,has,Sunnah,hFull} from './data';import {tajweed,RULES,Span} from './tajweed';import {look,ready,Hit} from './dict';import {clean} from './engine';
export const go=(h:string)=>{location.hash=h};
export function useAsync<T>(f:()=>Promise<T>,deps:any[]){const[v,s]=useState<T|null>(null),[e,se]=useState('');useEffect(()=>{let on=true;s(null);se('');f().then(x=>on&&s(x),x=>on&&se(String(x.message||x)));return()=>{on=false}},deps);return[v,e] as const}
export const Load=({e}:{e?:string})=><p class="muted pad" role="status">{e?`${e}. `:'Opening…'}</p>;
export const Ar=({children,class:c='',q}:{children:ComponentChildren;class?:string;q?:boolean})=><span lang="ar" dir="rtl" class={(q?'quran ':'ar ')+c}>{children}</span>;
/** English that contains Arabic words: isolates and enlarges the Arabic. */
export function Mix({t}:{t:string}){return<>{t.split(/([\u0600-\u06ff][\u0600-\u06ff\s،؛…«»()]*[\u0600-\u06ff…]|[\u0600-\u06ff])/).map((x,i)=>isAr(x)?<Ar key={i} class="in">{x}</Ar>:x)}</>}
export function Bar({v,label}:{v:number;label?:string}){return<div class="bar" role="progressbar" aria-valuenow={Math.round(v*100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><i style={{width:Math.min(100,v*100)+'%'}}/></div>}
export function Tabs({items,at,on}:{items:[string,string][];at:string;on:(k:string)=>void}){return<div class="tabs" role="tablist">{items.map(([k,l])=><button role="tab" aria-selected={k===at} onClick={()=>on(k)}>{l}</button>)}</div>}

export {arVoice,play,stop,speak,sayItem,hush,toast,onSay,wordAudio,ayahAudio,canSay};
export const Play=({on,label='Listen'}:{on:()=>void;label?:string})=><button class="ico" onClick={e=>{e.stopPropagation();on()}} aria-label={label} title={label}><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg></button>;

// ---------- word panel ----------
export type Sel={t:'q';s:number;a:number;i:number;w:Word}|{t:'w';w:string;line?:string};
let openSel:((s:Sel|null)=>void)=()=>{};export const select=(s:Sel|null)=>openSel(s);
export function Panel(){const[s,set1]=useState<Sel|null>(null);const ref=useRef<HTMLElement>(null);openSel=set1;
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')set1(null)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 useEffect(()=>{document.body.classList.toggle('panel',!!s);ref.current?.scrollTo(0,0)},[s]);
 if(!s)return null;return<aside class="word-panel" ref={ref} aria-label="Word details"><button class="close" onClick={()=>set1(null)} aria-label="Close word details">×</button>{s.t==='q'?<QWord key={`${s.s}:${s.a}:${s.i}`} {...s}/>:<TWord key={s.w} {...s}/>}</aside>}
function Fam({root,except}:{root:string;except?:number}){const v=core().vocab.map((x,i)=>[x,i] as const).filter(([x,i])=>x[2]===root&&i!==except).slice(0,14);if(!v.length)return null;return<section><h4>Family of <Ar class="in">{rootLetters(root)}</Ar></h4><ul class="fam">{v.map(([x])=><li><Ar>{x[0]}</Ar><span>{x[4]}</span><small>{x[3]}×</small></li>)}</ul></section>}
function Raghib({root}:{root:string}){const[r]=useAsync(()=>load<Record<string,string>>('raghib'),[]);const[o,so]=useState(false);const t=r?.[root];if(!t)return null;return<section><h4>What the root means, by al-Rāghib</h4><div class={'long '+(o?'open':'')}><Tap t={t}/></div>{!o&&<button class="link" onClick={()=>so(true)}>Read all of it</button>}<p class="src">al-Mufradāt fī Gharīb al-Qurʾān, al-Rāghib al-Iṣfahānī (d. 502 AH)</p></section>}
function QWord({s,a,i,w}:Extract<Sel,{t:'q'}>){useS();const g=parse(w[3]),st=stemOf(g),v=w[4]>=0?core().vocab[w[4]]:null,id='v'+w[4],card=S.cards[id];
 const f=formOf(st);
 return<div><header class="wp-head"><Ar q class="huge">{clean(w[0])}</Ar><p class="gloss">{w[1]}</p><p class="tl">{w[2]} {w[5]>0&&<Play on={()=>play(wordAudio(s,a,w[5]))} label="Hear this word"/>}</p></header>
 <section><h4>Built from</h4><ul class="segs">{g.map(x=><li class={'t-'+x.tone}><Ar q>{x.form}</Ar><div><b lang="ar" dir="rtl">{x.ar}</b><span><Mix t={x.en}/></span></div></li>)}</ul></section>
 {v&&<section class="lemma"><div><Ar class="big">{v[0]}</Ar><p>{v[4]}</p></div><dl>{v[2]&&<><dt>Root</dt><dd><Ar>{rootLetters(v[2])}</Ar></dd></>}{f>0&&f<12&&<><dt>Form</dt><dd>{ROMAN[f]} <Ar>{FORMS[f]}</Ar></dd></>}<dt>In the Qur’an</dt><dd>{v[3].toLocaleString()} times</dd></dl>
 {card?<p class="src">In your cards. Next review in {Math.max(0,card.d-Math.round(Date.now()/864e5-.5))} days.</p>:<button class="btn small" onClick={()=>set(z=>{z.cards[id]={d:Math.floor(Date.now()/864e5),i:0,e:2.4,r:0,l:0}})}>Add to my cards</button>}</section>}
 {v?.[2]&&<Raghib root={v[2]}/>}{v?.[2]&&<Fam root={v[2]} except={w[4]}/>}
 {v&&v[6].length>1&&<section><h4>Meet it again</h4><p class="refs">{v[6].filter(r=>r!==`${s}:${a}:${i+1}`).slice(0,16).map(r=>{const[x,y]=r.split(':');return<a href={`#quran/${x}/${y}`}>{core().surahs[+x-1][1]} {y}</a>})}</p></section>}</div>}
function TWord({w,line}:Extract<Sel,{t:'w'}>){const[ok]=useAsync(()=>ready().then(()=>true),[]);if(!ok)return<Load/>;const h=look(w),W=w.replace(/[^\u0621-\u0652\u0670\u0671]/g,'');const top=h[0];const vr=top?.root?.replace(/\(.*|\/.*/,'');const r=vr&&core().vocab.find(v=>v[2]&&skelRoot(v[2])===skelRoot(vr))?.[2];
 return<div><header class="wp-head"><Ar class="huge">{W}</Ar>{top?<p class="gloss">{top.gloss}</p>:<p class="muted">Not in the dictionary. It may be a name or a rare word. Ask a teacher, then save it in your notes.</p>}<p class="tl"><Play on={()=>speak(top?.voc||W)} label="Hear this word"/></p></header>
 {top&&!top.term&&(top.pre||top.suf)&&<section><h4>Built from</h4><p>{[top.pre&&`before: ${top.pre}`,`word: ${top.gloss}`,top.suf&&`after: ${top.suf.replace(/<verb>/,'')}`].filter(Boolean).join(', ')}</p></section>}
 {h.length>1&&<section><h4>Other possible readings</h4><ul class="fam">{h.slice(1).map(x=><li><Ar>{x.voc}</Ar><span>{x.gloss}</span></li>)}</ul></section>}
 {top&&!top.term&&<p class="src">Automatic dictionary match. Check it against the sentence.</p>}{r&&<Raghib root={r}/>}{r&&<Fam root={r}/>}</div>}
const skelRoot=(r:string)=>r.replace(/[أإآءئؤ]/g,'ا').replace(/[وى]/g,'ي');
/** Any Arabic text, every word tappable. */
export function Tap({t,plain,class:c=''}:{t:string;plain?:boolean;class?:string}){return<p lang="ar" dir="rtl" class={'ar tap '+c} onClick={e=>{const el=(e.target as HTMLElement).closest('b');if(el)select({t:'w',w:el.textContent||''})}} onKeyDown={e=>{if(e.key==='Enter'){const el=(e.target as HTMLElement).closest('b');if(el)select({t:'w',w:el.textContent||''})}}}>{(plain?bare(t).replace(/ٱ/g,'ا'):t).split(/(\s+)/).map(x=>/[ء-ي]/.test(x)?<b tabIndex={0} role="button">{x}</b>:x)}</p>}

// ---------- Qur'an words ----------
export function Tj({w,spans}:{w:string;spans:Span[]}){if(!spans.length)return<>{w}</>;const cut=[...new Set([0,w.length,...spans.flatMap(s=>[s[0],s[1]])])].sort((a,b)=>a-b);return<>{cut.slice(0,-1).map((x,i)=>{const s=spans.find(z=>z[0]<=x&&z[1]>=cut[i+1]&&RULES[z[2]].c);const t=w.slice(x,cut[i+1]);return s?<span class={'tj-'+RULES[s[2]].c}>{t}</span>:t})}</>}
export function Marked({words,mark,q=true}:{words:string[];mark?:[number,number];q?:boolean}){return<p lang="ar" dir="rtl" class={q?'quran line':'ar line'}>{words.map((w,i)=><>{mark&&i>=mark[0]&&i<=mark[1]?<mark>{w}</mark>:w} </>)}</p>}

// ---------- quiz with correction ----------
export function Quiz({qs,done,title}:{qs:Qn[];done:(right:number,total:number,missed:Qn[])=>void;title?:string}){
 const[queue,sq]=useState(qs),[i,si]=useState(0),[c,sc]=useState(-1),[first,sf]=useState(0),[missed,sm]=useState<Qn[]>([]);const q=queue[i],nx=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(c>=0)nx.current?.focus()},[c]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{const n=+e.key;if(c<0&&q&&n>=1&&n<=q.options.length)answer(n-1)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)});
 if(!q)return null;const retry=i>=qs.length;
 function answer(n:number){if(c>=0)return;sc(n);const ok=n===q.answer;if(!retry){const d=S.drill[q.kind]||[0,0];S.drill[q.kind]=[d[0]+(ok?1:0),d[1]+1];bump();if(ok){sf(first+1);fixed(q)}else{wrong(q);sm([...missed,q])}save()}if(!ok)sq([...queue,q])}
 function next(){sc(-1);if(i+1>=queue.length)done(first,qs.length,missed);else si(i+1)}
 const ok=c===q.answer;
 return<div class="quiz"><div class="quiz-top"><span>{title}</span><span>{retry?'Correcting your mistakes':`${i+1} of ${qs.length}`}</span></div><Bar v={Math.min(1,i/queue.length)} label="Progress"/>
 {q.ar&&<Marked words={q.ar.split(' ')} mark={q.kind==='vowel'?undefined:q.mark}/>}<h3><Mix t={q.prompt}/></h3>
 <div class="opts">{q.options.map((o,n)=><button disabled={c>=0} class={(c>=0&&n===q.answer?'right ':'')+(c===n&&!ok?'wrong':'')} onClick={()=>answer(n)}>{isAr(o)&&!/[a-z]/i.test(o)?<Ar class="big">{o}</Ar>:<Mix t={o}/>}{c>=0&&n===q.answer&&<em>Correct</em>}{c===n&&!ok&&<em>Your answer</em>}</button>)}</div>
 {c>=0&&<div class={'why '+(ok?'ok':'no')} role="status"><b>{ok?'Correct.':'Not this time. Here is why.'}</b><p><Mix t={q.why}/></p>{!ok&&!retry&&<p class="muted">You will see this again at the end, and again tomorrow.</p>}<button class="btn" ref={nx} onClick={next}>{i+1>=queue.length?'Finish':'Next'}</button></div>}</div>}
export function Result({r,n,pass,children}:{r:number;n:number;pass?:number;children?:ComponentChildren}){const p=n?r/n:0;useEffect(()=>{if(p>=(pass??.8))burst()},[]);return<div class="result"><p class="score"><Count to={r}/><small> of {n} right first time</small></p>{pass!==undefined&&<p>{p>=pass?'Passed.':`The pass mark is ${Math.ceil(pass*n)}. Your mistakes are saved in the mistake book. Fix them, then take the test again.`}</p>}<div class="row">{children}</div></div>}
export function Hadith({k}:{k:string}){const s=has('sunnah') as Sunnah,[o,so]=useState(false);const[t,id]=s.h[k];const[b,n]=k.split(' ');const long=t.length>420;const[h]=useAsync(()=>id?hFull(id):Promise.resolve(null),[id]);return<blockquote class="had"><Tap t={long&&!o?t.slice(0,380).replace(/\s\S*$/,'')+' …':t}/>{h?.[1][1]&&<p class="trans">{h[1][1]}</p>}<p class="row">{long&&<button class="link" onClick={()=>so(!o)}>{o?'Show less':'Read all of it'}</button>}{id>0&&<a href={'#hadith/e:'+id}>Read its explanation</a>}</p><footer>{b==='bukhari'?'Ṣaḥīḥ al-Bukhārī':'Ṣaḥīḥ Muslim'} {n}</footer></blockquote>}
export function HadithById({id}:{id:number}){const[h]=useAsync(()=>hFull(id),[id]);if(!h)return null;const x=h[1];return<blockquote class="had"><Tap t={x[0]}/>{x[1]&&<p class="trans">{x[1]}</p>}<footer>{x[7][1]||<Ar>{x[8][1]}</Ar>} <a href={'#hadith/e:'+id}>Read its explanation</a></footer></blockquote>}
/** A burst of eight-pointed stars, for finished work. */
export function burst(){if(!S.s.motion||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const b=document.createElement('div');b.className='burst';b.setAttribute('aria-hidden','true');for(let i=0;i<18;i++){const e=document.createElement('i');const a=i/18*6.283+Math.random()*.3,r=120+Math.random()*190;e.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r-60}px;--d:${Math.random()*120}ms;--r:${Math.random()*220-110}deg;--c:var(--${['saf','turq','bole','ink'][i%4]});--s:${10+Math.random()*16}px`;b.append(e)}document.body.append(b);setTimeout(()=>b.remove(),1500)}
export function Count({to,suffix=''}:{to:number;suffix?:string}){const[v,s]=useState(S.s.motion?0:to);useEffect(()=>{if(!S.s.motion||matchMedia('(prefers-reduced-motion:reduce)').matches){s(to);return}let id=0;const t0=performance.now(),f=(t:number)=>{const k=Math.min(1,(t-t0)/700);s(Math.round(to*(1-(1-k)**3)));if(k<1)id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return()=>cancelAnimationFrame(id)},[to]);return<>{v.toLocaleString()}{suffix}</>}
