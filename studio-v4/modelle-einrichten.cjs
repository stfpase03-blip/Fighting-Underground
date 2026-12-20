'use strict';
// Local setup: only names and readiness are shown. Keys are piped to gh through stdin.
const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),repo='stfpase03-blip/Fighting-Underground';
try{process.loadEnvFile(path.join(root,'.env'))}catch{}
const {KEYS,SETTINGS,approved}=require('./modelle.cjs');
function gh(args,input){const r=cp.spawnSync('gh',args,{cwd:root,input,encoding:'utf8',timeout:45000});if(r.status!==0)throw Error('GitHub-Befehl fehlgeschlagen: '+args.slice(0,2).join(' '));return r.stdout.trim()}
function main(){
 const mode=process.argv[2]||'--check';
 for(const [name,key] of Object.entries(KEYS))console.log(name+': '+(process.env[key]?'Schlüssel vorhanden':'noch kein Schlüssel')+' | '+(approved().has(name)?'freigegeben':'nicht freigegeben'));
 if(mode==='--check'){console.log('Keine Anfrage, keine Änderung.');return}
 if(mode!=='--freigeben')throw Error('Unbekannter Modus.');
 const selected=[...new Set((process.argv[3]||'').split(',').map(x=>x.trim()))];
 if(!selected.length||selected.some(x=>!Object.hasOwn(KEYS,x)))throw Error('Nur Gemini, Groq und OpenRouter sind zulässig.');
 if(selected.some(x=>!process.env[KEYS[x]]))throw Error('Mindestens ein ausgewählter Anbieter hat keinen Schlüssel. Nichts aktiviert.');
 if(process.argv[4]!=='KOSTENLOS-BESTAETIGT')throw Error('Bitte erst den kostenlosen Tarif und die Datennutzung bestätigen.');
 const info=JSON.parse(gh(['repo','view','--json','nameWithOwner,visibility']));
 if(info.nameWithOwner.toLowerCase()!==repo.toLowerCase()||info.visibility!=='PUBLIC')throw Error('Falsches oder privates Repository. Nichts aktiviert.');
 // Fail closed until every intended secret has been installed.
 for(const name of selected)gh(['secret','set',KEYS[name],'--repo',repo],process.env[KEYS[name]]);
 gh(['variable','set','STUDIO_FREE_PROVIDERS','--body',selected.join(','),'--repo',repo]);
 fs.writeFileSync(SETTINGS,JSON.stringify({providers:selected},null,2)+'\n',{mode:0o600});
 console.log('FREIGABE AKTIV: '+selected.join(', ')+' – nur fest definierte Modellrouten. Kein API-Aufruf.');
}
try{main()}catch(e){console.error('STOPP: '+e.message);process.exitCode=1}
