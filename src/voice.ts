// Three voices, best first: a reciter for words of the Qur'an, Bayan's own checked recordings, then the Arabic voice of the device.
import {S} from './store';import {lex} from './data';import {exampleOf,Item} from './engine';
let say:((m:string)=>void)|null=null;export const onSay=(f:(m:string)=>void)=>{say=f};export const toast=(m:string)=>say?.(m);
let au:HTMLAudioElement|null=null;
export function play(url:string,done?:()=>void,fail?:()=>void,rate=1){hush();const a=au=new Audio(url);a.preservesPitch=true;a.playbackRate=rate;a.onended=()=>{if(au===a)done?.()};a.play().catch(e=>{if(au!==a||e?.name==='AbortError')return;if(e?.name==='NotAllowedError')return;fail?fail():toast('This sound comes from the internet. Connect and try again.')})}
export const stop=()=>{if(au){const a=au;au=null;a.pause()}};
export const hush=()=>{stop();try{speechSynthesis?.cancel()}catch{}};
const p3=(n:number)=>String(n).padStart(3,'0');
export const wordAudio=(s:number,a:number,w:number)=>`https://audio.qurancdn.com/wbw/${p3(s)}_${p3(a)}_${p3(w)}.mp3`;
export const ayahAudio=(s:number,a:number)=>`https://everyayah.com/data/${S.s.reciter}/${p3(s)}${p3(a)}.mp3`;
let voices:SpeechSynthesisVoice[]=[];const lv=()=>{try{voices=window.speechSynthesis?.getVoices()||[]}catch{}};lv();window.speechSynthesis?.addEventListener?.('voiceschanged',lv);
export const arVoice=()=>voices.find(v=>/^ar[-_]SA/i.test(v.lang))||voices.find(v=>/^ar/i.test(v.lang));
const clip=(t:string)=>lex()?.voice[t]||lex()?.voice[t.replace(/[.؟!]$/,'')];
export const canSay=(t:string)=>!!clip(t)||!!arVoice();
function device(t:string,rate:number,quiet?:boolean){const v=arVoice();if(!v){if(!quiet)toast('There is no recording of this yet, and this device has no Arabic voice. The guide shows how to add one.');return false}hush();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=rate;speechSynthesis.speak(u);return true}
export function speak(t:string,rate=.85,quiet?:boolean){const c=clip(t);if(c)play('voice/'+c,undefined,()=>device(t,rate,quiet),rate<.7?.75:1);else device(t,rate,quiet)}
/** Says one vocabulary word. Qur'an words are heard from a reciter, in an ayah where they occur. */
export async function sayItem(it:Item,quiet?:boolean){if(it.id[0]==='v'){const x=await exampleOf(it);if(x&&x.audio>0){play(wordAudio(x.s,x.a,x.audio),undefined,()=>device(it.ar,.85,quiet));return}}speak(it.ar,.85,quiet)}
