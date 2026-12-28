// The studio on Supabase: the same calls as server/server.js, answered by the functions in supabase/setup.sql.
import { SUPABASE } from './config.js';
const cfg=window.SBS_SUPA||SUPABASE, U=/^https:\/\/[a-z0-9-]+\.supabase\.co$|^http:\/\/localhost:\d+$/.test(cfg.url||'')?cfg.url:'', K=cfg.key||'';
export const on=!window.claude?.use&&!window.SBS_API&&!!U&&!!K&&!/^sb_secret_/.test(K);
const SK='sb-studio-session';let ses=null,push=()=>{};try{ses=JSON.parse(localStorage.getItem(SK)||'null');}catch{}
const keep=s=>{ses=s;s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK);},fromAuth=j=>({a:j.access_token,r:j.refresh_token,x:Date.now()+(+j.expires_in||3600)*1000});
const Er=(m,c)=>Object.assign(new Error(m),{code:c});
async function ask(m,p,b,o={}){let r;try{r=await fetch(U+p,{method:m,headers:{apikey:K,...(o.token?{Authorization:'Bearer '+o.token}:{}),...(b!==undefined&&!o.raw?{'Content-Type':'application/json'}:{}),...o.head},body:b===undefined?undefined:o.raw?b:JSON.stringify(b)});}catch{throw Er('The server cannot be reached',0);}if(r.ok&&o.blob)return r.blob();const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch{}if(!r.ok)throw Object.assign(Er(j?.message||j?.msg||j?.error_description||'Something went wrong',r.status),{why:j?.error_code||j?.code||j?.error||''});return j;}
// one window refreshes the sign-in at a time
const fresh=()=>{const go=async()=>{try{ses=JSON.parse(localStorage.getItem(SK)||'null');}catch{}if(!ses||ses.x>Date.now()+90000)return;try{keep(fromAuth(await ask('POST','/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.r})));push(ses.a);}catch(e){if(e.code>=400&&e.code<500&&e.code!==429)keep(null);else throw e;}};return navigator.locks?navigator.locks.request('sb-studio',go):go();};
const token=async()=>{if(ses&&ses.x<Date.now()+60000)await fresh();return ses?.a||'';};
const rpc=async(f,b={},anon)=>{const t=await token();if(!t&&!anon)throw Er('Sign in first',401);return ask('POST','/rest/v1/rpc/'+f,b,{token:t});};
const plain=e=>{const w=String(e.why);if(w==='invalid_credentials')return Er('The email or password is not right',401);if(w==='anonymous_provider_disabled')return Er('Guest entry is not switched on yet. In Supabase, open Authentication, Sign In / Providers, and allow anonymous sign-ins.',e.code);if(w==='signup_disabled')return Er('New accounts are switched off in Supabase',e.code);if(w==='email_not_confirmed')return Er('Open the confirmation email first, then sign in here',e.code);if(w==='weak_password')return Er('Choose a stronger password',e.code);if(/rate_limit/.test(w)||e.code===429)return Er('Too many tries. Wait a few minutes.',429);return e;};
const login=async(email,pass)=>{try{keep(fromAuth(await ask('POST','/auth/v1/token?grant_type=password',{email,password:pass})));}catch(e){throw plain(e);}};
async function account(email,pass){let j;try{j=await ask('POST','/auth/v1/signup',{email,password:pass});}catch(e){if(e.why==='user_already_exists'||e.why==='email_exists')return login(email,pass);throw plain(e);}if(j?.access_token)return keep(fromAuth(j));
  // no session: the address already has an account, or it must be confirmed first
  try{await login(email,pass);}catch(e){throw e.code===401?Er('This email already has an account with another password',409):e;}}
const out=async()=>{const t=ses?.a;keep(null);if(t)await ask('POST','/auth/v1/logout?scope=local',undefined,{token:t}).catch(()=>{});};
// links from Supabase emails come back with the sign-in in the address
export let recover=false;if(on){const h=new URLSearchParams(location.hash.slice(1));if(h.get('access_token')&&h.get('refresh_token')){keep(fromAuth(Object.fromEntries(h)));recover=h.get('type')==='recovery';history.replaceState(null,'',location.pathname);}}
export const newPass=async p=>{try{await ask('PUT','/auth/v1/user',{password:p},{token:await token()});recover=false;}catch(e){throw plain(e);}};
export const forgot=async email=>{try{await ask('POST','/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{email});}catch(e){throw plain(e);}};
const hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
export const idOk=i=>/^[st][a-f0-9]{32}$/.test(i||''),pathOf=i=>(i[0]==='t'?'team/':'shared/')+i.slice(1);
export const file=async i=>{if(!idOk(i))return null;try{return await ask('GET','/storage/v1/object/authenticated/studio/'+pathOf(i),undefined,{token:await token(),blob:true});}catch{return null;}};
const API={
  'GET /api/me':async()=>{const r=await rpc('studio_me',{},true);if(!r.user&&ses&&!r.setup)r.stray=true;return r;},
  'POST /api/setup':async b=>{await account(b.email.trim().toLowerCase(),b.pass);await rpc('studio_claim',{code:b.code,name:b.name});},
  'POST /api/login':async b=>{await login(b.email.trim().toLowerCase(),b.pass);const r=await rpc('studio_me');if(!r.user&&!r.setup){await out();throw Er('This account has no access to the studio. Ask the owner for a link.',403);}},
  'POST /api/logout':out,
  'POST /api/invite-look':b=>rpc('studio_invite_look',{token:b.token},true),
  'POST /api/join':async b=>{if(b.email)await account(b.email.trim().toLowerCase(),b.pass);else{await out();try{keep(fromAuth(await ask('POST','/auth/v1/signup',{data:{}})));}catch(e){throw plain(e);}}await rpc('studio_join',{token:b.token,name:b.name});},
  'GET /api/people':()=>rpc('studio_people'),'POST /api/invite':b=>rpc('studio_invite',{role:b.role,label:b.label||''}),'POST /api/invite-off':b=>rpc('studio_invite_off',{id:b.id}),'POST /api/person':b=>rpc('studio_person',{who:b.id,off:b.off}),
  'GET /api/backup':()=>rpc('studio_backup'),
  'POST /api/presence':b=>{live?.say(b.p);},
  'POST /api/blob':async(b,o)=>{const i=(o.head?.['x-team']==='1'?'t':'s')+hex();await ask('POST','/storage/v1/object/studio/'+pathOf(i),b,{raw:true,token:await token(),head:{'Content-Type':b.type||'application/octet-stream','Cache-Control':'max-age=31536000'}});return{id:i,url:'',sizeBytes:b.size,contentType:b.type};}};
export async function call(m,p,b,o={}){const d=/^\/api\/doc\/([a-z]+)\/(.+)$/.exec(p);if(d){const id=decodeURIComponent(d[2]);return m==='DELETE'?rpc('studio_delete',{col:d[1],id}):rpc('studio_save',{col:d[1],id,val:b});}return await API[m+' '+p](b,o)||{};}

/* ---------- live: one socket, a read-only topic for changes and one room for people ---------- */
let live=null;
export function connect(me,h){const peer=hex().slice(0,12),guest=me.role==='guest',docT='realtime:studio-'+(guest?'guest':'team'),roomT='realtime:studio-room';let ws=null,n=0,bad=0,hb=0,ok={},T=null,wait=[],last=null,said=0,P={},dead=false;
  const send=(t,e,p,j)=>{if(ws?.readyState===1)ws.send(JSON.stringify([j||null,String(++n),t,e,p]));},J={[docT]:'d',[roomT]:'r'},bc=(event,payload)=>ok[roomT]&&send(roomT,'broadcast',{type:'broadcast',event,payload},'r');
  const hello=ask=>bc('peer',{id:peer,by:me.id,n:me.name,r:me.role,p:last||{},...(ask?{ask:1}:{})}),big=async(c,i)=>{try{const v=await rpc('studio_one',{col:c,id:i});h.doc({c,i,v});}catch{}},put=d=>d.big?big(d.c,d.i):h.doc({c:d.c,i:d.i,v:d.gone?null:d.v});
  const drop=id=>{if(P[id]){delete P[id];h.peer({id,gone:1});}};
  const load=async()=>{try{const d=await rpc('studio_load');T=1;bad=0;h.all({peer,docs:d,peers:Object.values(P)});const w=wait;wait=[];w.forEach(put);}catch(e){if([401,403].includes(e.code)||e.why==='28000')return h.out();setTimeout(()=>ws?.close(),3000);}};
  const open=async()=>{let t;try{t=await token();}catch{return again();}if(!t)return h.out();ok={};T=null;wait=[];const w=ws=new WebSocket(U.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(K)+'&vsn=2.0.0');
    w.onopen=()=>{for(const q of[docT,roomT])send(q,'phx_join',{config:{private:true,broadcast:{ack:false,self:false},presence:{enabled:q===roomT,key:q===roomT?peer:''},postgres_changes:[]},access_token:t},J[q]);clearInterval(hb);hb=setInterval(()=>{send('phoenix','heartbeat',{});const c=Date.now();for(const k in P)if(c-P[k].at>70000)drop(k);hello();},20000);};
    w.onmessage=e=>{if(typeof e.data!=='string')return;let m;try{m=JSON.parse(e.data);}catch{return;}const[,,q,ev,p]=m;if(ev==='phx_reply'&&J[q]&&!ok[q]){if(p.status!=='ok'){if(++bad>4)console.warn('live',p.response?.reason);return w.close();}ok[q]=1;if(q===docT)load();else hello(true);}
      else if((ev==='phx_close'||ev==='phx_error')&&J[q])w.close();else if(ev==='broadcast'&&q===docT){const d=p.payload||{};if(p.event==='kick'){if(d.u===me.id)h.out();}else if(p.event==='doc')T?put(d):wait.push(d);}
      else if(ev==='broadcast'&&q===roomT){const d=p.payload||{};if(p.event==='bye')drop(d.id);else if(p.event==='peer'&&typeof d.id==='string'&&d.id!==peer){const nw=!P[d.id];P[d.id]={id:d.id,by:String(d.by||''),n:String(d.n||'').slice(0,60),r:d.r==='guest'?'guest':d.r,p:d.p&&typeof d.p==='object'?d.p:{},at:Date.now()};h.peer(P[d.id]);if(d.ask||nw)setTimeout(()=>hello(),Math.random()*400);}}};
    w.onclose=()=>{if(ws!==w)return;clearInterval(hb);again();};};
  const again=()=>{if(dead)return;ws=null;for(const k in P)drop(k);setTimeout(open,Math.min(20000,800*2**Math.min(5,bad++)));};
  push=t=>{for(const q in J)if(ok[q])send(q,'access_token',{access_token:t},J[q]);};setInterval(()=>token().catch(()=>{}),45000);
  let tm=0;live={say(p){last=p;const w=250-(Date.now()-said);if(w<=0){said=Date.now();hello();}else tm||=setTimeout(()=>{tm=0;said=Date.now();hello();},w);}};addEventListener('pagehide',()=>bc('bye',{id:peer}));open();}
