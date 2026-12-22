import {LESSONS} from './lessons';import {S,set,save,iso,dayNo,bump,Goal} from './store';import {UNITS} from './letters';import {core,lex} from './data';
export type Kind='lesson'|'quran'|'hadith'|'speak'|'drill'|'majlis'|'test'|'imam'|'terms'|'letters'|'theme'|'sweep';
export interface Step{id:string;kind:Kind;min:number;label:string;sub:string;ref:string;unit:number}
// four lessons a week, in teaching order: days 1, 2, 4, 5
const L:string[][]=[
['n1','s1','n2','t1'],['n3','s2','n4','t2'],['n5','s3','n7','n9'],
['n6','n8','n10','s4'],['n11','n12','s5','i1'],['n13','s6','n16','i2'],
['n17','s7','t3','t5'],['n14','s8','t4','i3'],['n15','s11','t6','i4'],
['r1','s9','n18','s12'],['r2','s10','i5','i6'],['n19','n20','t7','t8']];
// [surah, from, to]
type R=[number,number,number];
const Q:R[][]=[
[[1,1,7],[114,1,6],[113,1,5],[112,1,4],[111,1,5],[110,1,3],[109,1,6]],
[[108,1,3],[107,1,7],[106,1,4],[105,1,5],[104,1,9],[103,1,3],[102,1,8]],
[[101,1,11],[100,1,11],[99,1,8],[98,1,8],[97,1,5],[96,1,19],[95,1,8]],
[[94,1,8],[93,1,11],[92,1,21],[91,1,15],[90,1,20],[89,1,14],[89,15,30]],
[[88,1,26],[87,1,19],[86,1,17],[85,1,22],[82,1,19],[80,1,23],[80,24,42]],
[[79,1,26],[79,27,46],[78,1,20],[78,21,40],[81,1,29],[2,1,7],[2,255,257]],
[[67,1,11],[67,12,22],[67,23,30],[36,1,12],[36,13,32],[36,33,54],[31,12,19]],
[[36,55,83],[18,1,12],[18,13,22],[18,23,31],[18,32,44],[18,45,59],[18,60,82]],
[[18,83,110],[12,1,18],[12,19,35],[12,36,53],[12,54,76],[12,77,98],[12,99,111]],
[[17,23,39],[19,1,15],[19,16,40],[19,41,65],[49,1,8],[49,9,18],[24,35,38]],
[[25,61,77],[55,1,45],[55,46,78],[23,1,22],[3,190,200],[2,183,188],[2,284,286]],
[[5,6,7],[4,58,59],[59,18,24],[48,27,29],[33,21,24],[35,27,35],[9,117,122]]];
const H:string[][]=[
['n:1','n:3','n:5','n:7','n:12','n:13','n:15'],['n:16','n:18','n:20','n:21','n:9','n:8','n:14'],['n:11','n:22','n:17','n:31','n:32','n:33','n:34'],
['n:6','n:10','n:19','n:23','n:25','n:26','n:27'],['n:35','n:37','n:38','n:39','n:40','n:41','n:42'],['n:4','n:24','n:28','n:29','n:30','n:36','n:2']];
const uHad=(w:number,d:number)=>'u:'+((w-6)*7+d+1); // weeks 7-12: ʿUmdah 1-42
const im=['zuhri','abuhanifa','thawri','malik','ibnmubarak','shafii','ahmad','bukhari','muslim','abudawud','tirmidhi','nasai'];
export const lessonOf=(id:string)=>LESSONS.find(l=>l.id===id)!;
/** The 84 study units that carry a learner from the first grammar rule to reading the books of the scholars. */
export function unit(n:number):Step[]{
 const names=core().surahs,w=Math.floor((n-1)/7),d=(n-1)%7,t:Step[]=[];const li=[0,1,-1,2,3,-1,-1][d],add=(id:string,kind:Kind,min:number,label:string,sub:string,ref='')=>t.push({id:`u${n}.${id}`,kind,min,label,sub,ref,unit:n});
 if(li>=0){const l=lessonOf(L[w][li]);add('lesson','lesson',15,l.title,l.ar,l.id)}
 const r=Q[w][d],s=names[r[0]-1];add('quran','quran',Math.min(26,8+Math.round((r[2]-r[1]+1)*.6)),`${s[1]} ${r[1]}–${r[2]}`,'Tap every word you do not know',r.join(':'));
 const h=w<6?H[w][d]:uHad(w,d),u=h[0]==='u';add('hadith','hadith',10,(u?'ʿUmdah ':'Nawawī ')+h.slice(2),u?'A hadith of rulings':'Read, tap, read aloud',h);
 if(d===2)add('terms','terms',8,'Scholars’ vocabulary','Words of hadith and fiqh books');
 if(d===4)add('imam','imam',10,'Meet an imam','From Siyar Aʿlām al-Nubalāʾ',im[w]);
 if(d===0||d===3)add('speak','speak',10,'Speak, set '+(w+1),'Six sentences, aloud',String(w));
 if(d===1||d===5)add('drill','drill',8,'Grammar drill','Questions from the Qur’an');
 if(d===5)add('test','test',12,'Test '+(w+1),'Pass mark 80%',String(w));
 if(d===6)add('majlis','majlis',15,'Majlis','Read aloud to a teacher, a parent or a friend',String(w));
 return t}
export const LEVELS:[string,string,string][]=[['First letters','الحروف','You start with the alphabet and read your first words within two weeks.'],['First words','الكلمات','You can read slowly. Now you collect everyday words and the shortest surahs.'],['Foundations','الأساس','You read well. Now you learn how a sentence is built, with the Qur’an as your textbook.'],['Building','البناء','You know the basic rules. Now you read longer passages and hadith.'],['Books','الكتب','You are ready for tafsir, hadith of rulings and unvowelled text.']];
const FROM=[1,1,1,15,36];
const ORDER=['small','people','verbs1','worship','home','food','numbers','time','verbs2','body','describe','study','nature','city','feelings','colours','animals','work','clothes'];
const SHORT:R[]=[[1,1,7],[112,1,4],[113,1,5],[114,1,6],[108,1,3],[103,1,3],[110,1,3],[111,1,5],[106,1,4],[105,1,5]];
const DROP:Record<Goal,Kind[]>={quran:['terms','imam','majlis'],books:[],all:[],speak:['terms','imam','test']};
let memo:[string,Step[]]|null=null;
/** The whole road for this learner, in order. */
export function path():Step[]{const m=S.me||{level:2,min:30,goal:'all' as Goal,at:0},key=m.level+m.goal;if(memo?.[0]===key)return memo[1];const o:Step[]=[],T=lex().themes;
 const th=(id:string):Step=>{const i=T.findIndex(x=>x[0]===id);return{id:'th.'+id,kind:'theme',min:12,label:T[i][2],sub:'New words, then a game',ref:id,unit:0}};
 const su=(r:R):Step=>({id:'s0.'+r[0],kind:'quran',min:8,label:`${core().surahs[r[0]-1][1]} ${r[1]}–${r[2]}`,sub:'Listen, repeat, then tap each word',ref:r.join(':'),unit:0});
 if(m.level===0)UNITS.forEach((u,i)=>{o.push({id:'l'+u.id,kind:'letters',min:10,label:u.letters?'Letters '+u.title:u.title,sub:u.letters?'See, hear and write them':'The marks that give letters their sound',ref:String(u.id),unit:0});if(i===4)o.push(th('small'));if(i===8)o.push(su(SHORT[0]))});
 if(m.level<=1)ORDER.slice(0,10).forEach((id,i)=>{if(!o.some(x=>x.ref===id))o.push(th(id));if(!o.some(x=>x.id==='s0.'+SHORT[i][0]))o.push(su(SHORT[i]));if(i%3===2)o.push({id:'sp0.'+i,kind:'speak',min:10,label:'Speak, set '+((i-2)/3+1),sub:'Six sentences, aloud',ref:String((i-2)/3),unit:0})});
 if(m.level>=2)o.push({id:'sweep',kind:'sweep',min:8,label:'Mark the words you already know',sub:'So the app never wastes your time on them',ref:'',unit:0});
 const rest=m.level<=1?ORDER.slice(10):ORDER;let k=0;
 for(let n=FROM[m.level];n<=84;n++){{const sp=m.goal==='speak';o.push(...unit(n).filter(x=>!DROP[m.goal].includes(x.kind)&&!(sp&&(x.kind==='lesson'&&/^[ti]/.test(x.ref)||x.kind==='hadith'&&n%2===0))));if(sp&&n%2===0){const w=Math.floor((n-1)/7);o.push({id:`x${n}`,kind:'speak',min:10,label:'Speak again, set '+(w+1),sub:'From memory first, then listen',ref:String(w),unit:0})}}if((n%(m.goal==='speak'?2:4)===0)&&k<rest.length)o.push(th(rest[k++]))}
 memo=[key,o];return o}
export const PACE:Record<number,number>={10:4,20:7,30:10,45:12,60:15,90:20};
const fixedMin=(m:number)=>Math.round(m*.4);
export const left=()=>path().filter(x=>!S.steps[x.id]);
function pack(from:Step[],m:number){const room=m-fixedMin(m),r:Step[]=[];let t=0;for(const x of from){if(r.length&&t+x.min>room+5)break;r.push(x);t+=x.min;if(t>=room)break}return r}
/** Today's steps are chosen once a day and stay the same until they are finished or the day ends. */
export function today():Step[]{const m=S.me?.min||30,all=path();if(S.today.d!==iso()||S.today.ids.some(i=>!all.some(x=>x.id===i))){S.today={d:iso(),ids:pack(left(),m).map(x=>x.id)};queueMicrotask(save)}return S.today.ids.map(i=>all.find(x=>x.id===i)!)}
export const more=()=>set(s=>{const have=new Set(s.today.ids);const n=pack(left().filter(x=>!have.has(x.id)),S.me?.min||30);s.today.ids=[...s.today.ids,...n.map(x=>x.id)]});
export const replan=()=>{memo=null;S.today={d:'',ids:[]}};
export const tick=(id:string)=>set(s=>{if(s.steps[id])delete s.steps[id];else{s.steps[id]=1;bump()}});
/** Ticks the step of today that matches what was just finished. */
export function finish(kind:Kind|'review'|'words',ref?:string){if(kind==='review'||kind==='words'){set(s=>{s.steps[iso()+kind]=1;for(const k in s.steps)if(/^\d{4}-/.test(k)&&k.slice(0,10)<iso())delete s.steps[k]});return true}
 const t=today().find(x=>x.kind===kind&&!S.steps[x.id]&&(ref===undefined||x.ref===ref||!x.ref));if(t){set(s=>{s.steps[t.id]=1});return true}return false}
export const url=(t:Step)=>'#'+(t.kind==='terms'?'words/terms':t.kind==='sweep'?'words/sweep':t.kind==='letters'?'words/letters/'+t.ref:t.kind==='theme'?'words/theme/'+t.ref:t.kind==='lesson'?'learn/lessons/'+t.ref:t.kind==='quran'?'quran/'+t.ref.split(':').join('/'):t.kind==='hadith'?'hadith/'+t.ref:t.kind==='speak'?'speak/'+t.ref:t.kind==='drill'?'learn/drill':t.kind==='test'?'test/'+t.ref:t.kind==='majlis'?'library/majlis/'+t.ref:'library/imams/'+t.ref);
/** Finish date at the chosen pace, counted from what is left. */
export function eta(){const m=S.me?.min||30,room=m-fixedMin(m),min=left().reduce((a,b)=>a+b.min,0);const days=Math.ceil(min/room);return{days,date:dayNo()+days-(today().length&&today().every(x=>S.steps[x.id])?0:1),done:path().length-left().length,total:path().length}}
export const unitDone=(n:number)=>{const s=path().filter(x=>x.unit===n);return s.length?s.filter(x=>S.steps[x.id]).length/s.length:n<FROM[S.me?.level??2]?-1:0};
export const unitNow=()=>left().find(x=>x.unit)?.unit||85;
export {fixedMin};
