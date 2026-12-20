'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const REPO='stfpase03-blip/Fighting-Underground',BRANCH='studio-office',ROOT=path.resolve(__dirname,'..');
const INBOX='studio-v4/eingang.json',TELEMETRY='studio-v4/telemetrie.json';
const ROLES={
 robe:{role:'3D & Kleidung',files:['js/mensch.js'],optionalFiles:['js/robe.js','js/passform.js'],writeFiles:['js/mensch.js','js/robe.js','js/passform.js']},
 body:{role:'3D-Figur',files:['js/mensch.js','js/figur.js'],optionalFiles:['js/koerper-realismus.js'],writeFiles:['js/mensch.js','js/figur.js','js/koerper-realismus.js']},
 tattoo:{role:'3D-Figur / Tattoo',files:['js/tattoo.js','js/figur.js'],writeFiles:['js/tattoo.js','js/figur.js']},
 hair:{role:'3D-Figur / Haare',files:['js/frisur.js','js/figur.js'],writeFiles:['js/frisur.js','js/figur.js']},
 combat:{role:'Kampf & Qualitätssicherung',files:['js/kaempfer.js','js/technik.js'],writeFiles:[]},
 ui:{role:'Menü & Bedienung',files:[],writeFiles:[],manual:true},
 sound:{role:'Sound & Effekte',files:[],writeFiles:[],manual:true},
 equipment:{role:'Ausrüstung & Kampfstile',files:[],writeFiles:[],manual:true},
 qa:{role:'Qualitätssicherung',files:[],writeFiles:[],manual:true},
 plan:{role:'CEO / Planung',files:[],writeFiles:[],manual:true}
};
function cleanTask(raw){
 if(!raw||!Object.hasOwn(ROLES,raw.area)||typeof raw.summary!=='string')throw Error('Auftrag oder Bereich fehlt.');
 const summary=raw.summary.trim();
 if(summary.length<5||summary.length>700)throw Error('Bitte 5 bis 700 Zeichen eingeben.');
 if(/(?:AIza[\w-]{25,}|sk-[\w-]{16,}|gsk_[\w-]{16,}|gh[pousr]_[\w-]{16,}|github_pat_[\w-]{16,})/i.test(summary))throw Error('Keine Zugangsdaten in Aufträge schreiben.');
 for(const k of ['GEMINI_API_KEY','GROQ_API_KEY','OPENROUTER_API_KEY','GH_TOKEN','GITHUB_TOKEN','STUDIO_GITHUB_TOKEN'])if(process.env[k]?.length>=8&&summary.includes(process.env[k]))throw Error('Keine Zugangsdaten in Aufträge schreiben.');
 return {id:crypto.randomUUID(),area:raw.area,summary,createdAt:new Date().toISOString()};
}
function toTask(raw){
 if(!raw||typeof raw.id!=='string'||!/^[a-f0-9-]{36}$/.test(raw.id)||!Object.hasOwn(ROLES,raw.area)||typeof raw.summary!=='string'||raw.summary.length>700)return null;
 const template=ROLES[raw.area],manual=template.manual===true;
 const a=raw.assignment,staff={robe:'Nora – Kleidung',body:'Milo – Körper',tattoo:'Samir – Tattoos',hair:'Juna – Haare',combat:'Kian – Kampf',ui:'Tessa – Menü',sound:'Romy – Sound',equipment:'Oskar – Ausrüstung',qa:'Ella – Qualität',plan:'Leonie – Planung'};
 const assignment=a?.by==='Leonie'&&['automatic','explicit'].includes(a.mode)?{by:'Leonie',mode:a.mode,staff:staff[raw.area],reason:typeof a.reason==='string'?a.reason.slice(0,200):''}:null;
 return {...template,id:raw.id,summary:raw.summary,status:manual?'review-needed':'pending',createdAt:raw.createdAt||'',...(assignment?{assignment}:{}),...(manual?{planningOnly:true,validation:'Planungsauftrag: noch keine automatisch freigegebenen Quelldateien. Aufgabe muss eingegrenzt werden.'}:{})};
}
function ghRaw(args,input){return new Promise((ok,no)=>{
 const p=spawn('gh',args,{cwd:ROOT,stdio:['pipe','pipe','pipe']});let out='',err='';const timer=setTimeout(()=>p.kill(),12000);
 p.stdout.on('data',d=>{out+=d;if(out.length>2000000)p.kill()});p.stderr.on('data',d=>{err+=d;if(err.length>10000)p.kill()});
 p.on('error',()=>{clearTimeout(timer);no(Error('GitHub-CLI nicht verfügbar'))});p.on('close',code=>{clearTimeout(timer);if(code===0){try{ok(JSON.parse(out))}catch{no(Error('GitHub-Antwort ungültig'))}}else{const e=Error('GitHub-Anfrage fehlgeschlagen');e.status=Number(err.match(/HTTP (\d{3})/)?.[1]||0);no(e)}});
 p.stdin.on('error',()=>{});p.stdin.end(input?JSON.stringify(input):undefined);
})}
function client({remote=false}={}){
 async function request(method,route,body){
  if(remote){
   if(process.env.GITHUB_REPOSITORY?.toLowerCase()!==REPO.toLowerCase()||!process.env.STUDIO_GITHUB_TOKEN)throw Error('Studio-Workflow-Token fehlt');
   const r=await fetch('https://api.github.com/'+route,{method,headers:{Authorization:'Bearer '+process.env.STUDIO_GITHUB_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6000)});
   if(!r.ok){const e=Error('GitHub HTTP '+r.status);e.status=r.status;throw e}return r.json();
  }
  return ghRaw(['api',route,...(body?['-X',method,'--input','-']:[])],body);
 }
 async function get(name){
  if(![INBOX,TELEMETRY].includes(name))throw Error('Nicht erlaubte Datei');
  const data=await request('GET','repos/'+REPO+'/contents/'+name+'?ref='+BRANCH);
  if(data.encoding!=='base64'||typeof data.sha!=='string')throw Error('Studio-Datei nicht lesbar');
  return {sha:data.sha,value:JSON.parse(Buffer.from(data.content,'base64').toString('utf8'))};
 }
 async function update(name,mutate,message){
  for(let n=0;n<3;n++){
   const {sha,value}=await get(name);const changed=mutate(value);
   if(changed===false)return value;
   try{await request('PUT','repos/'+REPO+'/contents/'+name,{branch:BRANCH,sha,message,content:Buffer.from(JSON.stringify(value,null,2)+'\n').toString('base64')});return value}catch(e){if(![409,422].includes(e.status)||n===2)throw e;await new Promise(r=>setTimeout(r,200*(n+1)))}
  }
 }
 return {get,update};
}
function blank(){return {version:1,since:new Date().toISOString(),totals:{},current:null,events:[]}}
function addUsage(t,event){
 const [provider,model]=[event.provider,event.model];if(!provider||!model)return;
 const key=provider+' / '+model;
 const v=t.totals[key]??={calls:0,success:0,errors:0,totalTokens:0,reported:0};
 if(event.type==='attempt')v.calls++;
 if(event.type==='result'){if(event.ok)v.success++;else v.errors++;if(Number.isSafeInteger(event.tokens)&&event.tokens>=0){v.totalTokens+=event.tokens;v.reported++}}
}
function progress(remote=client({remote:true})){
 const runId=String(process.env.GITHUB_RUN_ID||'local')+'-'+String(process.env.GITHUB_RUN_ATTEMPT||'1');let seq=0,task=null,phase='';
 async function write(patch,event){
  const eventId=runId+':'+(++seq);
  try{await remote.update(TELEMETRY,t=>{
   if(t.version!==1)throw Error('Telemetrie-Version ungültig');
   if(t.events.includes(eventId))return false;
   t.events.push(eventId);t.events=t.events.slice(-400);
   if(event)addUsage(t,event);
   if(task)t.current={...(t.current?.runId===runId?t.current:{}),runId,taskId:task.id,role:task.role,phase,...patch,updatedAt:new Date().toISOString()};
   return true;
  },'Studio: Status und gemeldeter Verbrauch')}catch(e){console.warn('Live-Telemetrie aktuell nicht gespeichert: '+e.message)}
 }
 return {async start(t){task=t;phase='Vorbereitung';await write({startedAt:new Date().toISOString(),active:true,provider:'',model:''})},
  async stage(p){phase=p;await write({provider:'',model:'',active:true})},
  async event(e){await write({provider:e.provider,model:e.model,active:true,detail:e.type==='attempt'?'Anfrage läuft':e.ok?'Antwort empfangen':'Anfrage fehlgeschlagen'},e)},
  async finish(detail){phase='Job beendet';await write({active:false,detail})}};
}
const localPath=path.join(ROOT,'.git','studio-buero-verbrauch.json');
function localUsage(){try{const d=JSON.parse(fs.readFileSync(localPath,'utf8'));if(d.version===1)return d}catch{}return blank()}
async function localEvent(e){try{const t=localUsage();addUsage(t,e);fs.writeFileSync(localPath+'.tmp',JSON.stringify(t),{mode:0o600});fs.renameSync(localPath+'.tmp',localPath)}catch{}}
module.exports={REPO,BRANCH,INBOX,TELEMETRY,ROLES,cleanTask,toTask,client,blank,progress,localEvent,localUsage,ghRaw,addUsage};
