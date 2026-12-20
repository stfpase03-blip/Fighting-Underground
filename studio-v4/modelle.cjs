'use strict';
const fs=require('node:fs'),path=require('node:path');
const SETTINGS=path.join(__dirname,'modelle-lokal.json');
const KEYS={Gemini:'GEMINI_API_KEY',Groq:'GROQ_API_KEY',OpenRouter:'OPENROUTER_API_KEY'};
const DEFINITIONS=[
 {provider:'Gemini',model:'gemini-3.5-flash-lite'},
 {provider:'Gemini',model:'gemini-3.1-flash-lite'},
 {provider:'Gemini',model:'gemini-2.5-flash-lite'},
 {provider:'Groq',model:'openai/gpt-oss-120b'},
 {provider:'Groq',model:'openai/gpt-oss-20b'},
 {provider:'OpenRouter',model:'openrouter/free'}
];
function approved(){let value=process.env.STUDIO_FREE_PROVIDERS;
 if(value===undefined){try{value=JSON.parse(fs.readFileSync(SETTINGS,'utf8')).providers.join(',')}catch{value='Gemini'}}
 return new Set(String(value).split(',').map(s=>s.trim()).filter(x=>Object.hasOwn(KEYS,x)))}
const cool=new Map(),calls={};
const id=m=>m.provider+'/'+m.model;
const available=m=>approved().has(m.provider)&&!!process.env[KEYS[m.provider]];
const cooling=m=>Math.max(cool.get(id(m))||0,cool.get(m.provider)||0)>Date.now();
function status(){return DEFINITIONS.map(m=>({name:m.provider+' · '+m.model,ready:available(m),key:!!process.env[KEYS[m.provider]],approved:approved().has(m.provider),cooldown:cooling(m),calls:calls[id(m)]||0}))}
function order(avoid){const base=DEFINITIONS.filter(available);
 if(avoid){return [...base].sort((a,b)=>(a.provider===avoid.provider?2:0)+(a.model===avoid.model?1:0)-(b.provider===avoid.provider?2:0)-(b.model===avoid.model?1:0))}
 // Developer: prefer the known primary Gemini. Prefer another free provider before older fallback models.
 return [...base].sort((a,b)=>{const rank=m=>m.model==='gemini-3.5-flash-lite'?0:m.provider==='Groq'?1:m.provider==='OpenRouter'?2:m.model==='gemini-3.1-flash-lite'?3:4;return rank(a)-rank(b)})
}
function retryTime(res){const raw=res.headers?.get('retry-after');let ms=Number(raw)*1000;if(raw&&!Number.isFinite(ms))ms=Date.parse(raw)-Date.now();return Date.now()+Math.max(60000,Number.isFinite(ms)?ms:0)}
function parse(s){return JSON.parse(s.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}
async function infer(prompt,{json=false,avoid=null,validate=null,maxAttempts=4,timeout=42000,onEvent=async()=>{}}={}){
 // No private credentials in prompts. No provider selected by model output, and no paid-model fallback.
 for(const k of Object.values(KEYS)){const secret=process.env[k];if(secret&&secret.length>=8&&prompt.includes(secret))throw Error('API-Schlüssel im Kontext erkannt. Anfrage aus Sicherheitsgründen gestoppt.')}
 let attempts=0;const failures=[];
 for(const m of order(avoid)){
  if(cooling(m)||attempts>=maxAttempts)continue;
  const key=process.env[KEYS[m.provider]],gem=m.provider==='Gemini',name=id(m);attempts++;calls[name]=(calls[name]||0)+1;
  let tokens=null;
  const notify=async(type,extra={})=>{try{await onEvent({type,provider:m.provider,model:m.model,...extra})}catch{}};
  await notify('attempt');
  try{
   const url=gem?'https://generativelanguage.googleapis.com/v1beta/models/'+m.model+':generateContent':m.provider==='Groq'?'https://api.groq.com/openai/v1/chat/completions':'https://openrouter.ai/api/v1/chat/completions';
   const body=gem?{contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:json?4096:1800,...(json?{responseMimeType:'application/json'}:{})}}:{model:m.model,messages:[{role:'user',content:prompt}],max_tokens:json?4096:1800,...(json?{response_format:{type:'json_object'}}:{})};
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(gem?{'x-goog-api-key':key}:{Authorization:'Bearer '+key})},body:JSON.stringify(body),signal:AbortSignal.timeout(timeout)});
   if(!res.ok){
    if(res.status===429)cool.set(gem?name:m.provider,retryTime(res));
    else if([401,402,403].includes(res.status))cool.set(m.provider,Date.now()+60*60*1000);
    else if([404,410].includes(res.status))cool.set(name,Date.now()+60*60*1000);
    else cool.set(name,Date.now()+60000);
    failures.push(name+' HTTP '+res.status);await notify('result',{ok:false,tokens:null});continue;
   }
   const data=await res.json();const reportedTokens=gem?data.usageMetadata?.totalTokenCount:data.usage?.total_tokens;tokens=Number.isSafeInteger(reportedTokens)&&reportedTokens>=0?reportedTokens:null;const answer=gem?data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join(''):data.choices?.[0]?.message?.content;
   if(typeof answer!=='string'||!answer.trim())throw Error('empty');
   const value=json?parse(answer):answer;if(validate&&!validate(value))throw Error('invalid');
   const reported=gem?data.modelVersion:data.model;
   const model=typeof reported==='string'&&/^[a-zA-Z0-9._:/-]{1,140}$/.test(reported)?reported:m.model;
   await notify('result',{ok:true,tokens});return {value,provider:m.provider,model,selectedModel:m.model};
  }catch{await notify('result',{ok:false,tokens});cool.set(name,Date.now()+60000);failures.push(name+' nicht verfügbar / Antwort unbrauchbar')}
 }
 throw Error('Kein freigegebenes Modell lieferte eine Antwort. Auftrag bleibt offen. '+failures.join('; '));
}
module.exports={infer,status,KEYS,SETTINGS,approved,DEFINITIONS};
