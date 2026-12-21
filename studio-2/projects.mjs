// Project catalogue is local-only; editable metadata can never grant a remote adapter.
export const DEFAULT_PROJECT=Object.freeze({id:'fighting-underground',name:'Fighting Underground',repo:'stfpase03-blip/Fighting-Underground',adapter:'fu'});
const PROJECT_KEY='pixel.studio.projects.v1';
export const validProjectId=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(id);
export function draftProjectId(d){return d?.projectId===undefined?DEFAULT_PROJECT.id:d.projectId}
export function draftsFor(drafts,id){return drafts.filter(d=>draftProjectId(d)===id)}
export function canDispatch(draft,activeId){return activeId===DEFAULT_PROJECT.id&&draftProjectId(draft)===DEFAULT_PROJECT.id}
function localProject(v){if(!validProjectId(v?.id)||v.id===DEFAULT_PROJECT.id||typeof v.name!=='string'||v.name.trim().length<2||v.name.trim().length>80||typeof v.repo!=='string'||(v.repo&&!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(v.repo))||v.repo.length>180)throw Error('Ungültiges Projekt.');return {id:v.id,name:v.name.trim(),repo:v.repo,adapter:'none'}}
export function readProjects(storage){const list=[DEFAULT_PROJECT];try{const raw=JSON.parse(storage.getItem(PROJECT_KEY)||'[]');if(!Array.isArray(raw))return list;for(const p of raw.slice(0,49)){try{const v=localProject(p);if(!list.some(x=>x.id===v.id||x.name.toLowerCase()===v.name.toLowerCase()))list.push(v)}catch{}}}catch{}return list}
export function saveProjects(storage,projects){if(!Array.isArray(projects)||projects.length<1||projects.length>50||projects[0]?.id!==DEFAULT_PROJECT.id)throw Error('Ungültige Projektliste.');const list=projects.slice(1).map(localProject);const ids=new Set([DEFAULT_PROJECT.id]),names=new Set([DEFAULT_PROJECT.name.toLowerCase()]);for(const p of list){if(ids.has(p.id)||names.has(p.name.toLowerCase()))throw Error('Projekt existiert bereits.');ids.add(p.id);names.add(p.name.toLowerCase())}storage.setItem(PROJECT_KEY,JSON.stringify(list))}
export function addProject(projects,name,repo='',makeId=()=>crypto.randomUUID()){if(projects.length>=50)throw Error('Höchstens 50 lokale Projekte.');const p=localProject({id:makeId(),name,repo:repo.trim()});if(projects.some(x=>x.id===p.id||x.name.toLowerCase()===p.name.toLowerCase()))throw Error('Projekt existiert bereits.');return [...projects,p]}
// Merge-only synchronization. Conflicts are reported instead of replacing either copy.
export function mergeWorkspace(projects,drafts,remote){
 if(remote==null)return {projects,drafts};
 if(!Array.isArray(remote.projects)||!Array.isArray(remote.drafts))throw Error('Sicherung ungültig.');
 const ps=[...projects],ds=[...drafts];
 for(const item of remote.projects){const p=localProject(item),old=ps.find(x=>x.id===p.id);if(old){if(old.name!==p.name||old.repo!==p.repo)throw Error('Projektkonflikt: '+p.name);continue}if(ps.some(x=>x.name.toLowerCase()===p.name.toLowerCase()))throw Error('Doppelter Projektname: '+p.name);ps.push(p)}
 for(const d of remote.drafts){if(!validProjectId(d?.id)||!ps.some(p=>p.id===draftProjectId(d)))throw Error('Sicherung enthält unbekanntes Projekt oder ungültige ID.');const old=ds.find(x=>x.id===d.id);if(old){if(draftProjectId(old)!==draftProjectId(d)||old.area!==d.area||old.summary.trim()!==d.summary.trim()||(old.receipt&&d.receipt&&old.receipt!==d.receipt))throw Error('Entwurfskonflikt: keine automatische Überschreibung.');if(!old.receipt&&d.receipt)ds[ds.indexOf(old)]={...old,receipt:d.receipt};continue}ds.push(d)}
 if(ps.length>50||ds.length>50)throw Error('Lokales Speicherlimit erreicht. Keine Daten überschrieben.');
 return {projects:ps,drafts:ds}
}
export function updateProjectRepo(projects,id,repo){if(id===DEFAULT_PROJECT.id)throw Error('Das bestehende Projekt bleibt unverändert.');if(!projects.some(p=>p.id===id))throw Error('Projekt nicht gefunden.');return projects.map(p=>p.id===id?localProject({...p,repo:repo.trim()}):p)}
