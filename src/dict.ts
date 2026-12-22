// Morphological look-up for any Arabic text. Tables: Buckwalter Arabic Morphological Analyzer 1.0 (GPL-2.0).
import {load,core,has} from './data';import {TERMS,NAMES} from './terms';import {norm,MARKS} from './ar';
const B:Record<string,string>={"'":'ء','|':'آ','>':'أ','&':'ؤ','<':'إ','}':'ئ',A:'ا',b:'ب',p:'ة',t:'ت',v:'ث',j:'ج',H:'ح',x:'خ',d:'د','*':'ذ',r:'ر',z:'ز',s:'س',$:'ش',S:'ص',D:'ض',T:'ط',Z:'ظ',E:'ع',g:'غ',f:'ف',q:'ق',k:'ك',l:'ل',m:'م',n:'ن',h:'ه',w:'و',Y:'ى',y:'ي',F:'ً',N:'ٌ',K:'ٍ',a:'َ',u:'ُ',i:'ِ','~':'ّ',o:'ْ','`':'ٰ','{':'ٱ',P:'پ',J:'چ',V:'ڤ',G:'گ'};
const U:Record<string,string>={};for(const k in B)U[B[k]]=k;
export const toAr=(s:string)=>s.replace(/./g,c=>B[c]??c);
const toBw=(s:string)=>s.replace(/ٱ/g,'ا').replace(MARKS,'').replace(/./g,c=>U[c]??'');
type E=[string,number,string,string?,number?];
interface D{P:Record<string,E[]>;S:Record<string,E[]>;T:Record<'AB'|'AC'|'BC',number[]>;stems:Record<string,E[]>}
let T:{AB:Set<number>;AC:Set<number>;BC:Set<number>}|null=null,freq:Map<string,number>|null=null,terms:Map<string,[string,string]>|null=null;
export async function ready(){const a=await load<D>('dict0');await load('dict1');if(!T)T={AB:new Set(a.T.AB),AC:new Set(a.T.AC),BC:new Set(a.T.BC)};
 if(!freq){freq=new Map();for(const v of core().vocab){const k=norm(v[0]);freq.set(k,Math.max(freq.get(k)||0,v[3]))}}
 if(!terms){terms=new Map();for(const[t,g]of TERMS)terms.set(norm(t),[t,g]);for(const[t,g]of NAMES){terms.set(norm(t),[t,g]);terms.set(norm(t).replace(/^ال/,''),[t,g])}}}
export interface Hit{pre:string;suf:string;stem:string;gloss:string;root:string;voc:string;score:number;name:boolean;term?:boolean}
const tok=(s:string)=>{const r:{l:string;m:string}[]=[];for(const c of s.replace(/ـ/g,'')){if(/[\u064b-\u0652\u0670]/.test(c)){if(r.length)r[r.length-1].m+=c}else r.push({l:c.replace('ٱ','ا'),m:''})}return r};
function agree(surface:string,voc:string){const a=tok(surface),b=tok(voc);if(a.length!==b.length)return -3;let s=0;
 for(let i=0;i<a.length;i++){const x=a[i].m,y=b[i].m;if(!x)continue;const last=i===a.length-1;
  const sx=x.includes('ّ'),sy=y.includes('ّ');if(sx!==sy&&!(i<=3&&sx&&a[i-1]?.l==='ل'))s-=last?1:3;
  const vx=x.replace(/[ّْٰ]/g,''),vy=y.replace(/[ّْٰ]/g,'');if(vx&&vy)s+=vx===vy?1:last?-.3:-3;else if(vx&&!vy&&!last)s+=0;else if(!vx&&vy&&x.includes('ْ'))s-=3}
 return s}
const cache=new Map<string,Hit[]>();
export function look(word:string):Hit[]{
 const w=word.replace(/[^\u0621-\u0652\u0670\u0671]/g,'');if(!w||!T)return[];if(cache.has(w))return cache.get(w)!;
 const d=has('dict0') as D,d1=has('dict1') as D;const res:Hit[]=[];const base=toBw(w);
 const tries=[base];const v2=base.replace(/^A/,'>'),v3=base.replace(/^A/,'<');
 const run=(s:string,pen:number)=>{for(let p=0;p<=Math.min(4,s.length);p++){const pe=d.P[s.slice(0,p)];if(!pe)continue;
  for(let q=Math.max(p+1,s.length-6);q<=s.length;q++){const se=d.S[s.slice(q)];if(!se)continue;const st=s.slice(p,q);const me=d.stems[st]||d1.stems[st];if(!me)continue;
   for(const m of me)for(const a of pe){if(!T!.AB.has(a[1]*2000+m[1]))continue;for(const c of se){if(!T!.AC.has(a[1]*2000+c[1])||!T!.BC.has(m[1]*2000+c[1]))continue;
    const voc=toAr(a[0]+m[0]+c[0]);const f=freq!.get(norm(toAr(m[0])))||0;
    res.push({pre:a[2],suf:c[2],stem:toAr(m[0]),gloss:m[2].replace(/;/g,', ').replace(/\//g,' / '),root:m[3]?toAr(m[3]):'',voc,name:!!m[4],score:agree(w,voc)+Math.log10(1+f)*.8-(m[4]?1.5:0)-(p?.15:0)-pen})}}}}};
 for(const s of tries)run(s,0);
 if(!res.length&&v2!==base){run(v2,.5);run(v3,.5)}
 if(!res.length){const e=base.replace(/Y$/,'y'),g=base.replace(/y$/,'Y'),h=base.replace(/h$/,'p');for(const x of[e,g,h])if(x!==base)run(x,.7)}
 if(!res.length&&/[>|<&}]/.test(base))run(base.replace(/[>|<]/g,'A'),1);
 if(!res.length&&/A$/.test(base))run(base.slice(0,-1),.7);
 if(!res.length&&/^wA/.test(base)){run('w>'+base.slice(2),.6);run('w<'+base.slice(2),.6)}
 res.sort((a,b)=>b.score-a.score);
 const seen=new Set<string>(),out:Hit[]=[];
 const n=norm(w);const forms=[n,n.replace(/^[وف]/,''),n.replace(/^(و|ف)?(ال|بال|كال|لل)/,''),n.replace(/^[وف]?[بلك]/,'')];
 for(const f of forms){const t=terms!.get(f);if(t&&f.length>1){out.push({pre:'',suf:'',stem:t[0],gloss:t[1],root:'',voc:t[0],score:99,name:false,term:true});break}}
 if(out.length&&agree(w,out[0].stem)<-2&&norm(w).length===norm(out[0].stem).length&&res.length)out.length=0;
 for(const r of res){const k=r.stem+r.gloss;if(seen.has(k))continue;seen.add(k);if(r.score<res[0].score-4.5)break;out.push(r);if(out.length>=5)break}
 cache.set(w,out);return out}
