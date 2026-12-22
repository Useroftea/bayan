import {MARKS} from './ar';
export type Tone='raf'|'nasb'|'jarr'|'jazm'|'verb'|'part'|'noun';
export interface Seg{form:string;pos:string;tags:string[];lem:string;root:string;en:string;ar:string;tone:Tone;stem:boolean}
export const FORMS=['','فَعَلَ','فَعَّلَ','فَاعَلَ','أَفْعَلَ','تَفَعَّلَ','تَفَاعَلَ','انْفَعَلَ','افْتَعَلَ','افْعَلَّ','اسْتَفْعَلَ','افْعَالَّ'];
export const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const WHO:Record<string,[string,string]>={'1S':['I','المتكلم'],'1P':['we','المتكلمين'],'2MS':['you (m)','المخاطب'],'2FS':['you (f)','المخاطبة'],'2D':['you two','المخاطبَين'],'2MD':['you two','المخاطبَين'],'2FD':['you two (f)','المخاطبتين'],'2MP':['you all','المخاطبين'],'2FP':['you all (f)','المخاطبات'],'3MS':['he, it','الغائب'],'3FS':['she, it','الغائبة'],'3MD':['they two','الغائبَين'],'3FD':['they two (f)','الغائبتين'],'3D':['they two','الغائبَين'],'3MP':['they','الغائبين'],'3FP':['they (f)','الغائبات']};
const PART:Record<string,[string,string]>={P:['preposition','حرف جر'],DET:['the','أل التعريف'],CONJ:['and, joining','حرف عطف'],REM:['resuming a new sentence','حرف استئناف'],CIRC:['while, describing a state','واو الحال'],EMPH:['emphasis','لام التوكيد'],NEG:['negation','حرف نفي'],ACC:['makes the noun manṣūb','حرف نصب'],SUB:['turns the verb into an idea','حرف مصدري'],COND:['condition','أداة شرط'],INTG:['question','حرف استفهام'],PRO:['prohibition','حرف نهي'],VOC:['calling','حرف نداء'],CERT:['certainty or closeness','حرف تحقيق'],FUT:['future','حرف استقبال'],PRP:['in order to','لام التعليل'],IMPV:['let, command','لام الأمر'],RES:['only','أداة حصر'],EXP:['exception','أداة استثناء'],RSLT:['result','الفاء الرابطة لجواب الشرط'],SUP:['extra, for style','حرف زائد'],AMD:['correction','حرف استدراك'],RET:['turning from one point to another','حرف إضراب'],ANS:['answer','حرف جواب'],AVR:['rebuke','حرف ردع'],INC:['opening a sentence','حرف ابتداء'],SUR:['suddenly','إذا الفجائية'],EXH:['urging','حرف تحضيض'],EXL:['detailing','حرف تفصيل'],ATT:['drawing attention','حرف تنبيه'],PREV:['stops the word before it from acting','ما الكافة'],INT:['explaining','حرف تفسير'],EQ:['whether','همزة التسوية'],CAUS:['cause','فاء السببية'],COM:['together with','واو المعية'],INL:['separate letters','حروف مقطعة'],DIST:['far distance','لام البعد'],ADDR:['addressing','كاف الخطاب']};
const CASE:Record<string,[string,string,Tone]>={NOM:['rafʿ','مرفوع','raf'],ACC:['naṣb','منصوب','nasb'],GEN:['jarr','مجرور','jarr']};
const MOOD:Record<string,[string,string,Tone]>={IND:['rafʿ','مرفوع','raf'],SUBJ:['naṣb','منصوب','nasb'],JUS:['jazm','مجزوم','jazm']};
const NUM:Record<string,[string,string]>={M:['masculine','مذكر'],F:['feminine','مؤنث'],MS:['masculine singular','مفرد مذكر'],FS:['feminine singular','مفرد مؤنث'],MD:['masculine dual','مثنى مذكر'],FD:['feminine dual','مثنى مؤنث'],MP:['masculine plural','جمع مذكر'],FP:['feminine plural','جمع مؤنث']};
const get=(t:string[],k:string)=>{const x=t.find(y=>y.startsWith(k+':'));return x?x.slice(k.length+1):''};
export const caseOf=(s:Seg)=>{for(const c of['NOM','ACC','GEN'])if(s.pos==='N'&&s.tags.includes(c))return CASE[c];return null};
export const moodOf=(s:Seg)=>{const m=get(s.tags,'MOOD');return m?MOOD[m]:null};
export const formOf=(s:Seg)=>+get(s.tags,'VF')||0;
export const whoOf=(s:Seg)=>{const k=s.tags.find(t=>WHO[t]);return k?WHO[k]:null};
export function parse(m:string):Seg[]{
 const raw=m.split('~').map(x=>{const[form,pos,t]=x.split(';');return{form,pos,tags:(t||'').split('|')}});
 return raw.map(r=>{
  const t=r.tags,aff=t.includes('PREF')||t.includes('SUFF');const s={...r,lem:get(t,'LEM'),root:get(t,'ROOT'),stem:!aff,en:'',ar:'',tone:'noun'} as Seg;
  if(r.pos==='V'){
   const w=whoOf(s),md=moodOf(s),f=formOf(s),pas=t.includes('PASS');s.tone=md?md[2]:'verb';
   const tn=t.includes('PERF')?['past verb','فعل ماضٍ']:t.includes('IMPV')?['command','فعل أمر']:['present verb','فعل مضارع'];
   s.en=[tn[0],pas&&'passive',f&&'Form '+ROMAN[f],w&&w[0],md&&'in '+md[0]].filter(Boolean).join(', ');
   s.ar=[tn[1],pas&&'مبني للمجهول',md&&md[1]].filter(Boolean).join(' ');
  }else if(r.pos==='N'){
   const w=whoOf(s),c=caseOf(s);
   if(t.includes('PRON')){s.tone='noun';s.en='pronoun'+(w?', '+w[0]:'');s.ar='ضمير'+(w?' '+w[1]:'')}
   else if(t.includes('INTG')){s.tone='part';s.en='question word';s.ar='اسم استفهام'}
   else{
    const k=t.includes('PN')?['name','اسم علم']:t.includes('ACT_PCPL')?['doer noun','اسم فاعل']:t.includes('PASS_PCPL')?['done-to noun','اسم مفعول']:t.includes('VN')?['maṣdar','مصدر']:t.includes('REL')?['relative noun','اسم موصول']:t.includes('DEM')?['pointing noun','اسم إشارة']:t.includes('COND')?['conditional noun','اسم شرط']:(t.includes('LOC')||t.includes('T'))?['time or place noun','ظرف']:t.includes('ADJ')?['adjective','صفة']:['noun','اسم'];
    const n=t.map(x=>NUM[x]).find(Boolean),f=formOf(s);if(c)s.tone=c[2];
    s.en=[k[0],f>1&&'Form '+ROMAN[f],n&&n[0],t.includes('INDEF')&&'indefinite',c&&'in '+c[0]].filter(Boolean).join(', ');
    s.ar=[k[1],c&&c[1]].filter(Boolean).join(' ');
   }
  }else{const k=t.find(x=>PART[x]);s.tone='part';s.en=k?PART[k][0]:'particle';s.ar=k?PART[k][1]:'حرف';if(k!=='DET'&&k!=='INL')s.en='particle: '+s.en}
  return s;
 });
}
export const stemOf=(g:Seg[])=>g.filter(s=>s.stem&&s.lem).pop()||g.filter(s=>s.stem).pop()||g[g.length-1];
export const toneOf=(m:string)=>stemOf(parse(m)).tone;
export const rootLetters=(r:string)=>r.replace(MARKS,'').split('').join(' ');
