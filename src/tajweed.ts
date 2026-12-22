// Finds tajwīd rules from the King Fahd Complex orthography, which already marks clear nūn (ۡ), open tanwīn and iqlāb.
export type Rule='ghunnah'|'idgham'|'idgham0'|'iqlab'|'ikhfa'|'ikhfam'|'idghamm'|'izhar'|'qalqalah'|'madd4'|'madd45'|'madd6'|'lam';
export const RULES:Record<Rule,{en:string;ar:string;tip:string;c:string}>={
 ghunnah:{en:'Ghunnah',ar:'غنة',tip:'Doubled nūn or mīm. Hold the nasal sound for two counts.',c:'gh'},
 idgham:{en:'Idghām with ghunnah',ar:'إدغام بغنة',tip:'Merge the nūn into ي ن م و and keep a nasal sound for two counts.',c:'gh'},
 idgham0:{en:'Idghām without ghunnah',ar:'إدغام بلا غنة',tip:'Merge the nūn fully into ل or ر, with no nasal sound.',c:'id'},
 iqlab:{en:'Iqlāb',ar:'إقلاب',tip:'Before ب, turn the nūn into a light mīm for two counts.',c:'iq'},
 ikhfa:{en:'Ikhfāʾ',ar:'إخفاء',tip:'Hide the nūn, nasal for two counts, while the mouth prepares the next letter.',c:'ik'},
 ikhfam:{en:'Ikhfāʾ shafawī',ar:'إخفاء شفوي',tip:'Mīm before ب. Close the lips lightly, nasal for two counts.',c:'ik'},
 idghamm:{en:'Idghām shafawī',ar:'إدغام شفوي',tip:'Mīm into mīm. One doubled mīm, two counts.',c:'gh'},
 izhar:{en:'Iẓhār',ar:'إظهار',tip:'Before ء هـ ع ح غ خ, say the nūn clearly with no extra nasal sound.',c:''},
 qalqalah:{en:'Qalqalah',ar:'قلقلة',tip:'One of ق ط ب ج د with sukūn. Let it bounce, without adding a vowel.',c:'ql'},
 madd4:{en:'Madd muttaṣil',ar:'مد متصل',tip:'Madd letter then hamzah in the same word. Four or five counts, required.',c:'md'},
 madd45:{en:'Madd munfaṣil',ar:'مد منفصل',tip:'Madd letter at the end of a word, hamzah at the start of the next. Four or five counts in the common way of Ḥafṣ.',c:'md'},
 madd6:{en:'Madd lāzim',ar:'مد لازم',tip:'Madd letter before a fixed sukūn or shaddah. Six counts, always.',c:'md'},
 lam:{en:'Silent lām',ar:'لام شمسية',tip:'The lām is not said. The sun letter after it is doubled.',c:'si'}};
interface C{b:string;m:string;i:number;e:number;w:number}
const isMark=(c:string)=>/[\u064b-\u065f\u0670\u06d6-\u06ed]/.test(c);
export type Span=[number,number,Rule];
const V=/[\u064e\u064f\u0650\u0651\u06e1\u0652]/,TAN=/[\u064b\u064c\u064d\u0657\u065e\u0656\u08f0\u08f1\u08f2]/;
export function tajweed(words:string[]):Span[][]{
 const out:Span[][]=words.map(()=>[]),cs:C[]=[];
 words.forEach((w,wi)=>{let i=0;while(i<w.length){const s=i;const b=w[i++];while(i<w.length&&isMark(w[i]))i++;if(/[\u0621-\u064a\u0671]/.test(b)||(b==='\u0640'&&i>s+1))cs.push({b,m:w.slice(s+1,i),i:s,e:i,w:wi})}});
 const put=(c:C,r:Rule,to?:C)=>{out[c.w].push([c.i,to&&to.w===c.w?to.e:c.e,r])};
 const inl=(w:number)=>/^[الٓمٓصرٰكهيعطسحقن\u0653]+$/.test(words[w])&&/\u0653/.test(words[w])&&!/[\u064e-\u0650]/.test(words[w]);
 let into=-1;
 cs.forEach((c,k)=>{
  const word=words[c.w];if(inl(c.w)){if(/\u0653/.test(c.m))put(c,'madd6');return}
  let n=k+1;const tan=TAN.test(c.m);
  if(tan)while(cs[n]&&cs[n].w===c.w)n++;           // the alif or yāʾ that carries tanwīn
  let nx=cs[n];while(nx&&(nx.b==='\u0640'||(nx.b==='ا'&&/[\u0652]/.test(nx.m))))nx=cs[++n];
  const small=/[\u06e2\u06ed]/.test(c.m);
  const other=!!nx&&nx.w!==c.w;
  if(tan||small||(c.b==='ن'&&!V.test(c.m))){
   if(small||nx?.b==='ب'){if(nx)put(c,'iqlab')}
   else if(nx&&other&&'ينمو'.includes(nx.b)&&/\u0651/.test(nx.m)||nx&&other&&'يو'.includes(nx.b))put(c,'idgham');
   else if(nx&&other&&'لر'.includes(nx.b))put(c,'idgham0');
   else if(nx&&nx.b==='ٱ'){/* read with a connecting vowel */}
   else if(nx&&'ءأإآهعحغخ'.includes(nx.b))put(c,'izhar');
   else if(nx&&!'ينملرو'.includes(nx.b)&&nx.b!=='ا'&&nx.b!=='ى')put(c,'ikhfa');
  }else if(c.b==='ن'&&/[\u06e1\u0652]/.test(c.m)&&nx&&'ءأإآهعحغخ'.includes(nx.b))put(c,'izhar');
  if(c.b==='م'&&!V.test(c.m)&&!tan&&nx){if(nx.b==='ب')put(c,'ikhfam');else if(nx.b==='م')put(c,'idghamm')}
  if('نم'.includes(c.b)&&/\u0651/.test(c.m)&&k!==into)put(c,'ghunnah');
  if(out[c.w].some(x=>x[0]===c.i&&(x[2]==='idgham'||x[2]==='idghamm')))into=n;
  if('قطبجد'.includes(c.b)&&(/[\u06e1\u0652]/.test(c.m)||(k===cs.length-1)))put(c,'qalqalah');
  if(c.b==='ل'&&!c.m&&k>0&&cs[k-1].w===c.w&&('ٱا'.includes(cs[k-1].b)||(cs[k-1].b==='ل'&&/\u0650/.test(cs[k-1].m)))&&nx&&/\u0651/.test(nx.m)&&!(nx.b==='ل'&&cs[n+1]?.b==='ه'))put(c,'lam');
  if(/\u0653/.test(c.m)){
   const same=nx&&nx.w===c.w;const last=!cs.slice(k+1).some(x=>x.w===c.w&&x.b!=='ا'&&x.b!=='ى'&&x.b!=='و');
   if(same&&c.i<=2&&/^[يه]\u064e?\u0670?\u0653/.test(word)||same&&/^(وَ)?[يه]َ\u0670\u0653/.test(word)&&c.i<=2&&'أإؤ'.includes(nx.b)){put(c,'madd45');return}
   if(same&&(/\u0651/.test(nx.m)||(/[\u06e1\u0652]/.test(nx.m)&&!'ءأإؤئ'.includes(nx.b))))put(c,'madd6');
   else if(same&&!last&&('ءأإؤئ'.includes(nx.b)||/[\u0654\u0655]/.test(nx.m)))put(c,'madd4');
   else if(same&&'ءأإؤئ'.includes(nx.b))put(c,'madd4');
   else if(other||last)put(c,'madd45');
  }
 });
 return out;
}
