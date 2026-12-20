'use strict';
// Remote setup without switching the user's working branch or staging their current game files on main.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const ROOT=path.resolve(__dirname,'..'),expected='stfpase03-blip/Fighting-Underground',wf='.github/workflows/studio-entwicklung.yml';
function run(cmd,args,cwd=ROOT,input){const r=cp.spawnSync(cmd,args,{cwd,input,encoding:'utf8',timeout:120000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});if(r.status!==0)throw Error(cmd+' '+args.slice(0,2).join(' ')+' fehlgeschlagen. '+(String(r.stderr||'').includes('workflow')?'GitHub-Berechtigung für Workflows prüfen.':'Prüfe GitHub-Anmeldung, Verbindung oder Berechtigung.'));return (r.stdout||'').trim()}
const git=(cwd,...args)=>run('git',args,cwd),gh=(...args)=>run('gh',args);
function repoInfo(){const p=JSON.parse(gh('repo','view','--json','nameWithOwner,defaultBranchRef,visibility'));if(p.nameWithOwner.toLowerCase()!==expected.toLowerCase())throw Error('Falsches GitHub-Repository. Abbruch.');const origin=git(ROOT,'remote','get-url','origin');if(!origin.toLowerCase().replace(/\.git$/,'').endsWith(expected.toLowerCase()))throw Error('Origin ist nicht das Spiel-Repository. Abbruch.');if(!p.defaultBranchRef?.name||p.defaultBranchRef.name==='studio-dev')throw Error('Standardbranch fehlt oder ist studio-dev.');return p}
function config(){try{process.loadEnvFile(path.join(ROOT,'.env'))}catch{};return {key:process.env.GEMINI_API_KEY||'',model:'gemini-3.5-flash-lite + 3.1 Flash-Lite + 2.5 Flash-Lite'}}
function copy(src,dst){fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}
function same(a,b){return fs.existsSync(a)&&fs.existsSync(b)&&fs.readFileSync(a).equals(fs.readFileSync(b))}
const devFiles=['studio-v4/CEO-REGELN.md','studio-v4/aufgaben.json','studio-v4/entwickler.cjs','studio-v4/modelle.cjs','studio-v4/modelle-einrichten.cjs','studio-v4/aktivieren.cjs','studio-v4/server.cjs','studio-v4/index.html','studio-v4/icon.png','studio-v4/manifest.webmanifest','studio-v4/.gitignore','js/mensch.js','js/figur.js','js/robe.js','js/koerper-realismus.js'];
function commit(w,files,msg){if(!files.length)return;git(w,'add','--',...files);if(!git(w,'diff','--cached','--name-only'))return;git(w,'-c','user.name=Fighting Underground Studio','-c','user.email=studio-bot@users.noreply.github.com','commit','-m',msg)}
function main(){const mode=process.argv[2]||'--check',p=repoInfo(),branch=p.defaultBranchRef.name,repo=p.nameWithOwner,cfg=config();if(!['--check','--publish','--start','--auto','--stop'].includes(mode))throw Error('Unbekannter Modus');
 console.log('Repository: '+repo+' | Standardbranch: '+branch+' | '+p.visibility);console.log('Gemini in Codespaces: '+(cfg.key?'vorhanden':'nicht gefunden')+' | Modell: '+cfg.model);
 if(mode==='--check'){console.log('Bereit zur Einrichtung. Keine API-Anfrage oder Veröffentlichung.');return}
 if(mode==='--stop'){gh('variable','set','STUDIO_AUTOMATIK','--body','OFF','--repo',repo);console.log('Zeitplan AUS; bereits gestartete Jobs können noch laufen.');return}
 if(mode==='--start'||mode==='--auto'){
  // Zeitplan nur bei öffentlichem Repository: keine privaten Runner-Minuten verbrauchen.
  if(mode==='--auto'&&p.visibility!=='PUBLIC')throw Error('Privates Repository: Zeitplan bleibt AUS. Kostenloses GitHub-Kontingent zuerst prüfen.');
  if(mode==='--auto')gh('variable','set','STUDIO_AUTOMATIK','--body','ON','--repo',repo);
  try{gh('workflow','run','studio-entwicklung.yml','--ref',branch,'--repo',repo)}catch(e){if(mode==='--auto')gh('variable','set','STUDIO_AUTOMATIK','--body','OFF','--repo',repo);throw e}
  console.log(mode==='--auto'?'AUTOMATIK AN: erster Job angefordert; danach alle 30 Minuten, sofern Aufgaben offen sind.':'Erster Entwicklungsjob angefordert. Zeitplan bleibt aus.');console.log('https://github.com/'+repo+'/actions/workflows/studio-entwicklung.yml');return
 }
 if(!cfg.key)throw Error('Gemini-Schlüssel in diesem Codespace nicht gefunden. Nichts veröffentlicht.');
 git(ROOT,'fetch','origin',branch);const base=git(ROOT,'rev-parse','FETCH_HEAD'),remoteDev=git(ROOT,'ls-remote','--heads','origin','refs/heads/studio-dev').split(/\s/)[0];
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'fighting-studio-')),stable=path.join(temp,'stable'),dev=path.join(temp,'dev');let stableAdded=false,devAdded=false;
 try{
  git(ROOT,'worktree','add','--detach',stable,base);stableAdded=true;
  if(fs.existsSync(path.join(stable,wf))&&!same(path.join(stable,wf),path.join(ROOT,wf)))throw Error('Auf dem Standardbranch existiert bereits ein anderer Studio-Workflow. Nicht überschrieben.');
  const workflowNew=!fs.existsSync(path.join(stable,wf));if(workflowNew){copy(path.join(ROOT,wf),path.join(stable,wf));commit(stable,[wf],'Studio: getrennter Entwicklungsworkflow (Autostart aus)')}
  const workflowCommit=git(stable,'rev-parse','HEAD');
  if(remoteDev){git(ROOT,'fetch','origin','studio-dev');git(ROOT,'worktree','add','--detach',dev,git(ROOT,'rev-parse','FETCH_HEAD'));devAdded=true;
   if(!same(path.join(dev,'studio-v4/entwickler.cjs'),path.join(ROOT,'studio-v4/entwickler.cjs')))throw Error('studio-dev existiert mit anderem Worker. Keine fremden Entwicklungsänderungen überschrieben.');
   console.log('Vorhandene studio-dev bleibt erhalten.');
  }else{
   git(ROOT,'worktree','add','--detach',dev,workflowCommit);devAdded=true;const add=[];
   for(const name of devFiles){const src=path.join(ROOT,name),dst=path.join(dev,name);if(!fs.existsSync(src))continue;if(!fs.statSync(src).isFile()||fs.realpathSync(src)!==src)throw Error('Unzulässige Datei: '+name);if(!same(src,dst)){copy(src,dst);add.push(name)}}
   run(process.execPath,['studio-v4/entwickler.cjs','--check'],dev);commit(dev,add,'Studio: Entwicklungsstand und KI-Aufgaben');
  }
  // Store existing key in GitHub Actions secret; never print it or write it to Git files.
  run('gh',['secret','set','GEMINI_API_KEY','--repo',repo],ROOT,cfg.key);gh('variable','set','STUDIO_FREE_PROVIDERS','--body','Gemini','--repo',repo);gh('variable','set','STUDIO_AUTOMATIK','--body','OFF','--repo',repo);
  if(!remoteDev){git(dev,'push','origin','HEAD:refs/heads/studio-dev');console.log('Entwicklungsbranch studio-dev veröffentlicht.');}
  if(workflowNew){git(stable,'push','origin','HEAD:refs/heads/'+branch);console.log('Nur Workflow auf Standardbranch veröffentlicht; kein Spielcode.');}
  console.log('STUDIO VERBUNDEN – Schlüssel geschützt, Zeitplan AUS, noch keine KI-Anfrage.');console.log('https://github.com/'+repo+'/actions/workflows/studio-entwicklung.yml');
 }finally{if(devAdded)try{git(ROOT,'worktree','remove','--force',dev)}catch{};if(stableAdded)try{git(ROOT,'worktree','remove','--force',stable)}catch{};try{fs.rmdirSync(temp)}catch{}}
}
try{main()}catch(e){console.error('STOPP: '+e.message);process.exitCode=1;}
