// Cloudflare Workers Free adapter. Never deploy to a Paid plan. All provider access is deny-by-default.
import {DEFAULT_PROJECT,saveProjects,readProjects,draftProjectId,validProjectId} from './projects.mjs';
import {projectCommand} from './management.mjs';
import {createCloudGitHub} from './cloudflare-github.mjs';
const APP='/studio-2/',API=APP+'api/',COOKIE='__Host-pixel_session',OAUTH='__Host-pixel_oauth',MAX_BODY=40000;
const ASSET_PATHS=new Set([APP,APP+'index.html',APP+'style.css',APP+'app.mjs',APP+'core.mjs',APP+'management.mjs',APP+'projects.mjs',APP+'repo-reader.mjs',APP+'private-client.mjs']);
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const safeToken=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{43}$/.test(s);
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>b64(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const secretPattern=/(?:AIza[\w-]{25,}|sk-[\w-]{16,}|gsk_[\w-]{16,}|gh[pousr]_[\w-]{16,}|github_pat_[\w-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i;
const CSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://stfpase03-blip.github.io; frame-src https://stfpase03-blip.github.io; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
function headers(){return new Headers({'Cache-Control':'no-store','Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow','Permissions-Policy':'camera=(), microphone=(), geolocation=()'})}
function respond(status,body,type='text/plain; charset=utf-8'){const h=headers();h.set('Content-Type',type);return new Response(body,{status,headers:h})}
const json=(status,data)=>respond(status,JSON.stringify(data),'application/json; charset=utf-8');
function redirect(location,cookies=[]){const h=headers();h.set('Location',location);for(const c of cookies)h.append('Set-Cookie',c);return new Response(null,{status:302,headers:h})}
function cookie(name,value,max){return name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+max}
function getCookie(req,name){const all=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(name+'='));return all.length===1?all[0].slice(name.length+1):null}
async function key(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
async function sign(value,secret){const data=b64(enc.encode(JSON.stringify(value))),mac=b64(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(data)));return data+'.'+mac}
async function openSigned(s,secret){try{if(typeof s!=='string'||s.length>2000||!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(s))return null;const [data,mac]=s.split('.');if(!await crypto.subtle.verify('HMAC',await key(secret),unb64(mac),enc.encode(data)))return null;return JSON.parse(dec.decode(unb64(data)))}catch{return null}}
function validConfig(env,origin){return env?.STUDIO_HOSTING_FREE==='ON'&&env.STUDIO_MAX_EUR==='0'&&typeof env.STUDIO_ORIGIN==='string'&&env.STUDIO_ORIGIN===origin&&/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(origin)&&/^[1-9][0-9]{0,20}$/.test(env.OWNER_ID||'')&&typeof env.OWNER_LOGIN==='string'&&/^[a-zA-Z0-9-]{1,39}$/.test(env.OWNER_LOGIN)&&typeof env.GITHUB_CLIENT_ID==='string'&&env.GITHUB_CLIENT_ID.length>5&&typeof env.GITHUB_CLIENT_SECRET==='string'&&env.GITHUB_CLIENT_SECRET.length>8&&typeof env.SESSION_SECRET==='string'&&env.SESSION_SECRET.length>=43&&env.DB?.prepare&&env.ASSETS?.fetch}
async function readBody(req){const declared=req.headers.get('content-length');if(declared&&Number(declared)>MAX_BODY)throw Error('Anfrage zu groß.');if(!req.body)throw Error('JSON erforderlich.');const reader=req.body.getReader(),pieces=[];let total=0;while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw Error('Anfrage zu groß.')}pieces.push(value)}const bytes=new Uint8Array(total);let at=0;for(const p of pieces){bytes.set(p,at);at+=p.byteLength}return JSON.parse(dec.decode(bytes))}
export function normalizeWorkspace(w){
 if(!w||!Array.isArray(w.projects)||!Array.isArray(w.drafts)||w.projects.length>49||w.drafts.length>50)throw Error('Ungültiger Projektstand.');
 const storageMap=new Map(),storage={getItem:k=>storageMap.get(k),setItem:(k,v)=>storageMap.set(k,v)};
 saveProjects(storage,[DEFAULT_PROJECT,...w.projects]);const projects=readProjects(storage);if(projects.length!==w.projects.length+1||projects.some(p=>secretPattern.test(p.name)||secretPattern.test(p.repo)))throw Error('Ungültige Projektdaten.');
 const ids=new Set(),drafts=w.drafts.map(d=>{const projectId=draftProjectId(d),p=projects.find(x=>x.id===projectId);if(!p||!validProjectId(d?.id)||ids.has(d.id))throw Error('Ungültiger Entwurf.');projectCommand(d,p);ids.add(d.id);const v={id:d.id,projectId,area:d.area,summary:d.summary.trim()};if(projectId===DEFAULT_PROJECT.id&&Number.isSafeInteger(d.receipt)&&d.receipt>0)v.receipt=d.receipt;return v});
 const normalized={projects:projects.slice(1),drafts};if(enc.encode(JSON.stringify(normalized)).byteLength>32000)throw Error('Sicherung zu groß.');return normalized
}
const LOGIN_PAGE='<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pixel Studio – privat</title><body><main><h1>Pixel Studio</h1><p>Deine private Entwicklungszentrale. Anmeldung ausschließlich für den Eigentümer über GitHub.</p><p><a href="/auth/start">Mit GitHub anmelden</a></p><p>Keine KI-Anfrage und kein Schreibzugriff bei der Anmeldung.</p></main></body></html>';
export function createWorker({fetcher=globalThis.fetch,now=Date.now}={}){
 async function session(req,env){const raw=getCookie(req,COOKIE);if(!safeToken(raw))return null;const sid=await hash(raw),s=await env.DB.prepare('SELECT expires, csrf FROM sessions WHERE sid_hash = ?').bind(sid).first();if(!s||!Number.isSafeInteger(s.expires)||s.expires<=now()||!safeToken(s.csrf))return null;return {sid,csrf:s.csrf}}
 async function fetchJSON(url,options){const r=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Nicht bestätigt.');return r.json()}
 return {async fetch(req,env){try{
 const u=new URL(req.url),path=u.pathname;
 if(!validConfig(env,u.origin))return respond(503,'Pixel Studio ist noch nicht privat und kostenfrei freigegeben.');
 if(req.method==='GET'&&(path==='/'||path==='/auth/login'))return await session(req,env)?redirect(APP):respond(200,LOGIN_PAGE,'text/html; charset=utf-8');
 if(req.method==='GET'&&path==='/auth/start'){const state=random(),verifier=random(),signed=await sign({state,verifier,expires:now()+600000,origin:u.origin},env.SESSION_SECRET),target=new URL('https://github.com/login/oauth/authorize');target.searchParams.set('client_id',env.GITHUB_CLIENT_ID);target.searchParams.set('redirect_uri',u.origin+'/auth/callback');target.searchParams.set('scope','');target.searchParams.set('state',state);target.searchParams.set('code_challenge',await hash(verifier));target.searchParams.set('code_challenge_method','S256');target.searchParams.set('allow_signup','false');return redirect(target.href,[cookie(OAUTH,signed,600)])}
 if(req.method==='GET'&&path==='/auth/callback'){
  const state=u.searchParams.get('state'),code=u.searchParams.get('code'),saved=await openSigned(getCookie(req,OAUTH),env.SESSION_SECRET);
  if(!saved||saved.origin!==u.origin||saved.expires<=now()||!safeToken(saved.state)||state!==saved.state||!safeToken(saved.verifier)||!code||code.length>500)return respond(403,'Anmeldung nicht bestätigt.');
  const token=await fetchJSON('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:u.origin+'/auth/callback',code_verifier:saved.verifier})});
  if(typeof token?.access_token!=='string'||token.scope!==''||token.token_type?.toLowerCase()!=='bearer')return respond(403,'Anmeldung mit zusätzlichen Rechten abgelehnt.');
  const user=await fetchJSON('https://api.github.com/user',{method:'GET',headers:{Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Pixel-Studio'}});
  if(String(user?.id)!==env.OWNER_ID||user?.login?.toLowerCase()!==env.OWNER_LOGIN.toLowerCase())return respond(403,'Kein Eigentümer-Zugang.');
  const raw=random(),csrf=random(),sid=await hash(raw);await env.DB.prepare('DELETE FROM sessions WHERE expires <= ?').bind(now()).run();await env.DB.prepare('INSERT INTO sessions (sid_hash, expires, csrf) VALUES (?, ?, ?)').bind(sid,now()+1800000,csrf).run();
  return redirect(APP,[cookie(COOKIE,raw,1800),cookie(OAUTH,'',0)])
 }
 if(!ASSET_PATHS.has(path)&&!path.startsWith(API))return respond(404,'Nicht gefunden.');
 const s=await session(req,env);
 if(!s)return path===APP||path===APP+'index.html'?redirect('/auth/login'):json(401,{error:'Eigentümer-Anmeldung erforderlich.'});
 if(ASSET_PATHS.has(path)&&req.method==='GET'){const res=await env.ASSETS.fetch(req);const h=new Headers(res.headers);for(const [k,v] of headers())h.set(k,v);return new Response(res.body,{status:res.status,headers:h})}
 const github=createCloudGitHub(env,{fetcher,now});
 if(path===API+'session'&&req.method==='GET')return json(200,{privateServer:true,authenticated:true,cloudflareOwner:true,workspaceBackup:true,readEnabled:github.readEnabled(),writeEnabled:github.writeEnabled(),csrf:s.csrf});
 if(path===API+'workspaceRead'&&req.method==='GET'){const row=await env.DB.prepare('SELECT revision, payload FROM workspace WHERE id = 1').first();if(!row||!Number.isSafeInteger(row.revision))throw Error('Sicherung nicht bestätigt.');return json(200,{revision:row.revision,workspace:row.payload===null?null:normalizeWorkspace(JSON.parse(row.payload))})}
 if(req.method!=='POST'||![API+'workspaceSave',API+'logout',API+'submit',API+'readProject'].includes(path))return json(404,{error:'Nicht gefunden.'});
 if(req.headers.get('origin')!==u.origin||req.headers.get('x-studio-csrf')!==s.csrf||req.headers.get('sec-fetch-site')&&req.headers.get('sec-fetch-site')!=='same-origin')return json(403,{error:'Sicherheitsprüfung fehlgeschlagen.'});
 if((req.headers.get('content-type')||'').split(';')[0]!=='application/json')return json(415,{error:'JSON erforderlich.'});
 if(path===API+'logout'){await env.DB.prepare('DELETE FROM sessions WHERE sid_hash = ?').bind(s.sid).run();const r=json(200,{authenticated:false,writeEnabled:false});r.headers.append('Set-Cookie',cookie(COOKIE,'',0));return r}
 if(path===API+'submit'||path===API+'readProject'){
  const submit=path===API+'submit';
  if(!(submit?github.writeEnabled():github.readEnabled()))return json(423,{error:'GitHub-Zugriff bis zur separaten Berechtigungs- und Kostenprüfung gesperrt.'});
  let body;try{body=await readBody(req)}catch{return json(400,{error:'Anfrage ungültig oder zu groß.'})}
  try{return json(200,submit?await github.submit(body.draft,body.publicConfirmed===true):await github.readProject(body.repo))}catch{return json(409,{error:submit?'Versand nicht bestätigt. Eingang prüfen, nicht blind erneut senden.':'Repository-Leseprüfung nicht bestätigt.'})}
 }
 let body,normal;try{body=await readBody(req);if(!Number.isSafeInteger(body.revision)||body.revision<0)throw Error();normal=normalizeWorkspace(body.workspace)}catch{return json(400,{error:'Sicherung ungültig oder zu groß.'})}
 const result=await env.DB.prepare('UPDATE workspace SET revision = revision + 1, payload = ? WHERE id = 1 AND revision = ?').bind(JSON.stringify(normal),body.revision).run();if(result?.meta?.changes!==1)return json(409,{error:'Sicherung wurde auf einem anderen Gerät geändert.'});return json(200,{revision:body.revision+1})
 }catch{return respond(503,'Dienst oder Sicherheitsprüfung nicht verfügbar. Keine weitere Aktion.')}}
 }
}
export default createWorker();
