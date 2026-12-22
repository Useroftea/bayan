// Accounts and saving online. The publishable key below is meant to be public: the database rules decide what each person may read.
import {createClient,Session} from '@supabase/supabase-js';
import {S,State,adopt,hydrate,merge,hasWork,onChange,wipe} from './store';import {toast} from './voice';
const URL_='https://rlqlkkeoiyhbpitgqakt.supabase.co',KEY='sb_publishable_qORdsuRcqFrKDbngLjyRow_Kjcoyp1v';
export const db=createClient(URL_,KEY,{auth:{flowType:'pkce',storageKey:'bayan-auth',detectSessionInUrl:true}});
export interface Profile{id:string;name:string;role:'learner'|'admin';active:boolean}
export interface Cloud{ready:boolean;session:Session|null;profile:Profile|null;google:boolean;state:'idle'|'busy'|'ok'|'offline'|'error';at:number;notices:{id:number;body:string}[];guest:boolean;first:boolean}
export const C:Cloud={ready:false,session:null,profile:null,google:false,state:'idle',at:0,notices:[],guest:false,first:false};
const G='bayan-guest',L='bayan-cloud';const subs=new Set<()=>void>();export const watch=(f:()=>void)=>{subs.add(f);return()=>{subs.delete(f)}};const tell=()=>subs.forEach(f=>f());
interface Link{user:string;rev:number;dirty:boolean}let K:Link|null=null;
const get=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},put=(k:string,v:string|null)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
try{K=JSON.parse(get(L)||'null')}catch{}C.guest=get(G)==='1';
const keep=()=>put(L,K?JSON.stringify(K):null);
declare const __VERSION__:string;const V=typeof __VERSION__==='undefined'?'dev':__VERSION__;
export const device=()=>{const u=navigator.userAgent;const os=/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone or iPad':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Linux';const b=/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/SamsungBrowser/.test(u)?'Samsung':/Firefox/.test(u)?'Firefox':/Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'browser';return`${os}, ${b}, ${innerWidth}×${innerHeight}`};
export let lastError='';addEventListener('error',e=>{lastError=String(e.message||'').slice(0,140)});addEventListener('unhandledrejection',e=>{lastError=String((e as any).reason?.message||'').slice(0,140)});

let running:Promise<void>|null=null,timer=0,seq=0;
export function sync():Promise<void>{if(!C.session||!C.profile?.active||!K)return Promise.resolve();if(running)return running;
 running=(async()=>{C.state='busy';tell();try{for(let turn=0;turn<4;turn++){
  const u=K!.user,r=await db.from('progress').select('data,rev').eq('user_id',u).maybeSingle();if(r.error)throw r.error;if(!K||K.user!==u)return;
  if(r.data&&r.data.rev!==K.rev){const theirs=hydrate(r.data.data);adopt(K.dirty&&hasWork(S)?merge(S,theirs):theirs);K.rev=r.data.rev;keep()}
  if(!K.dirty)break;const v=seq,w=await db.rpc('save_progress',{p_data:S as any,p_rev:r.data?K.rev:0});if(w.error)throw w.error;if(!K||K.user!==u)return;
  if(w.data===-1)continue;K.rev=w.data as number;if(seq===v)K.dirty=false;keep();break}
  C.at=Date.now();C.state='ok'}catch(e:any){C.state=navigator.onLine===false||/fetch|network/i.test(e?.message||'')?'offline':'error'}finally{running=null;tell();if(K?.dirty)later(C.state==='ok'?3000:45000)}})();return running}
const later=(ms:number)=>{clearTimeout(timer);timer=window.setTimeout(sync,ms)};
onChange(()=>{seq++;if(!K)return;if(!K.dirty){K.dirty=true;keep()}later(6000)});

async function open(s:Session|null){C.session=s;if(!s){C.profile=null;C.ready=true;tell();return}
 const cached=get('bayan-profile');if(cached&&!C.profile){try{const p=JSON.parse(cached);if(p.id===s.user.id)C.profile=p}catch{}}
 const r=await db.from('profiles').select('id,name,role,active').eq('id',s.user.id).maybeSingle();if(r.data){if((r.data as Profile).active&&!S.me)C.first=true;C.profile=r.data as Profile;put('bayan-profile',JSON.stringify(r.data))}
 if(C.profile?.active){put(G,null);C.guest=false;
  if(!K||K.user!==s.user.id){if(K&&K.user!==s.user.id)wipe();K={user:s.user.id,rev:0,dirty:hasWork(S)};keep()}
  C.first=!S.me;C.ready=true;tell();const slow=setTimeout(()=>{C.first=false;tell()},12000);await sync();clearTimeout(slow);C.first=false;tell();if(!S.s.name&&C.profile.name&&S.me){S.s.name=C.profile.name.split(' ')[0]}
  db.from('profiles').update({app_version:V,device:device().slice(0,80),last_seen:new Date().toISOString()}).eq('id',s.user.id).then(()=>{});
  db.from('notices').select('id,body').eq('shown',true).order('id',{ascending:false}).limit(3).then(n=>{if(n.data){C.notices=n.data as any;tell()}})}
 C.ready=true;tell()}
export async function start(){
 fetch(URL_+'/auth/v1/settings',{headers:{apikey:KEY}}).then(r=>r.json()).then(j=>{C.google=!!j?.external?.google;tell()}).catch(()=>{});
 const guard=setTimeout(()=>{if(!C.ready){C.ready=true;tell()}},6000);
 try{const{data}=await db.auth.getSession();if(/[?&](code|error)=/.test(location.search)){const e=new URLSearchParams(location.search).get('error_description');history.replaceState(null,'',location.pathname+(location.hash||''));if(e)setTimeout(()=>toast('Google sign-in did not finish. Try again.'),500)}await open(data.session)}catch{C.ready=true;tell()}clearTimeout(guard);
 db.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_IN'&&s?.user.id!==C.session?.user.id)setTimeout(()=>open(s),0);else if(e==='TOKEN_REFRESHED')C.session=s;else if(e==='SIGNED_OUT'){C.session=null;C.profile=null;tell()}});
 addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'?K?.dirty:Date.now()-C.at>3e5)sync()})}
export const asGuest=()=>{put(G,'1');C.guest=true;tell()};
export const leaveGuest=()=>{put(G,null);C.guest=false;tell()};
const back=()=>location.origin+location.pathname;
export async function google(){const r=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:back(),queryParams:{prompt:'select_account'}}});if(r.error)throw new Error('Google sign-in could not start. Use your email instead.')}
export async function signIn(email:string,password:string){const r=await db.auth.signInWithPassword({email:email.trim(),password});if(r.error)throw new Error(/invalid/i.test(r.error.message)?'The email or password is not right.':/fetch|network/i.test(r.error.message)?'No connection. Check your internet and try again.':/rate|many/i.test(r.error.message)?'Too many tries. Wait a minute, then try again.':'Sign-in did not work. Try again.');await open(r.data.session)}
const WHY:Record<string,string>={email:'Write a full email address.',password:'Choose a password with at least 8 characters. Avoid very common ones.',code:'That invitation code is not valid, or it has been used up. Ask the person who invited you.',exists:'There is already an account with this email. Sign in instead.',server:'Something went wrong on our side. Try again in a minute.'};
export async function join(name:string,email:string,password:string,code:string){let j:any;try{const r=await fetch(URL_+'/functions/v1/join',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({name,email,password,code})});j=await r.json()}catch{throw new Error('No connection. Check your internet and try again.')}if(!j?.ok)throw new Error(WHY[j?.error]||WHY.server);await signIn(email,password)}
export async function redeem(code:string){const r=await db.rpc('redeem',{p_code:code});if(r.error)throw new Error(WHY.server);if(!r.data)throw new Error(WHY.code);await open(C.session)}
export async function signOut(){if(K?.dirty){await sync();if(K?.dirty)throw new Error('Your last answers are not saved online yet. Connect to the internet, then sign out.')}await db.auth.signOut({scope:'local'});K=null;keep();put('bayan-profile',null);wipe();C.profile=null;C.session=null;C.state='idle';tell()}
export async function deleteAccount(){const r=await db.rpc('delete_me');if(r.error)throw new Error(WHY.server);await db.auth.signOut({scope:'local'}).catch(()=>{});K=null;keep();put('bayan-profile',null);wipe();C.profile=null;C.session=null;tell()}
export async function rename(name:string){const n=name.trim().slice(0,60);if(!C.profile)return;const r=await db.from('profiles').update({name:n}).eq('id',C.profile.id);if(!r.error){C.profile.name=n;put('bayan-profile',JSON.stringify(C.profile));tell()}}
export const isAdmin=()=>C.profile?.active&&C.profile.role==='admin';
