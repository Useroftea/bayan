export const MARKS=/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
export const bare=(s:string)=>s.replace(/ٰ/g,'').replace(MARKS,'');
export const norm=(s:string)=>s.replace(/ﷺ/g,'صلى الله عليه وسلم').replace(MARKS,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^ء-ي]/g,'');
export const skel=(s:string)=>s.replace(/ٰ/g,'ا').replace(MARKS,'').replace(/[أإآٱءئؤ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^ا-ي]/g,'').replace(/ا/g,'');
export const num=(n:number|string)=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
export const isAr=(s:string)=>/[ء-ي]/.test(s);
