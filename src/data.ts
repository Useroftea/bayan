// Data files are plain scripts that call BAYAN(key, value), so they load the same way online, offline and in the Android app.
export type Word=[string,string,string,string,number,number]; // arabic, gloss, transliteration, morphology, vocab id, audio index
export type Ayah=[Word[],string,string,string,string];         // words, Saheeh, Rowwad, footnotes of each
export type Vocab=[string,string,string,number,string,string,string[]]; // lemma, pos, root, count, gloss, example, refs
export interface Core{surahs:[string,string,string,number][];vocab:Vocab[];total:number}
export type Umdah=[number,string,string,string,string,string,number,number]; // no, book, chapter, narrator, text, hint, HadeethEnc id, confirmed
export type Nawawi=[number,string,string,number,number];
export interface HadithData{umdah:Umdah[];nawawi:Nawawi[];siyar:Record<string,[string[],string,number,number]>}
export type Story=[string,string,string,[number,number,number][],string[],string];
export interface Sunnah{h:Record<string,[string,number]>;a:Record<string,number[]>;s:Record<string,string[]>;stories:Story[]}
export interface Tafsir{mu:string[];mk:string[]}
export type HRow=[number,string,string,string[],number,number]; // id, title, Arabic title, categories, file, 8 both / 4 one of the two Sahihs
export interface HIndex{list:HRow[];cat:Record<string,[string,string,string,number]>;v:string[]}
export type HFull=[string,string,string,string,string,string,string,[string,string],[string,string],string]; // ar, en, expl en, expl ar, benefits en, benefits ar, word meanings, [grade, source] en, ar, references
export interface Words{themes:[string,string,string,string][];words:[string,string,string,number][];sent:[number,string,string][];voice:Record<string,string>}
declare const __DATA__:string;const DATA=typeof __DATA__==='undefined'?'dev':__DATA__;
const store=new Map<string,any>(),wait=new Map<string,Promise<any>>();
(globalThis as any).BAYAN=(k:string,v:any)=>store.set(k,v);
export function load<T=any>(k:string):Promise<T>{
 if(store.has(k))return Promise.resolve(store.get(k));
 if(!wait.has(k))wait.set(k,new Promise((ok,no)=>{const s=document.createElement('script');s.src='data/'+k+'.js?v='+DATA;s.onload=()=>ok(store.get(k));s.onerror=()=>{wait.delete(k);no(new Error('This part could not be opened. Check your internet and try again'))};document.head.append(s)}));
 return wait.get(k)!;
}
export const has=(k:string)=>store.get(k);
export const core=()=>store.get('core') as Core;
export const lex=()=>store.get('words') as Words;
export async function surah(n:number):Promise<Ayah[]>{const i=await load('index');return(await load('q'+i.q[n-1]))[n]}
export async function tafsir(n:number):Promise<Tafsir>{const i=await load('index');return(await load('t'+i.t[n-1]))[n]}
let byId:Map<number,HRow>|null=null;
export async function hIndex(){const d=await load<HIndex>('hidx');if(!byId)byId=new Map(d.list.map(x=>[x[0],x]));return d}
export async function hFull(id:number):Promise<[HRow,HFull]|null>{await hIndex();const r=byId!.get(id);if(!r)return null;return[r,(await load('h'+r[4]))[id]]}
