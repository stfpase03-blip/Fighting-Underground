import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_PROJECT,readProjects,saveProjects,addProject,draftsFor,canDispatch} from '../studio-2/projects.mjs';
import {newDrafts,readDrafts,saveDrafts,command,projectCommand} from '../studio-2/management.mjs';
const store=()=>{const m=new Map([['game-save','original']]);return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),m}};
test('first project retained, other projects are explicitly local and separate',()=>{
 const s=store();const original=readProjects(s);assert.equal(original[0].id,DEFAULT_PROJECT.id);
 const p=addProject(original,'Ritterkampfspiel','',()=> 'ritter');saveProjects(s,p);
 assert.deepEqual(readProjects(s),p);assert.equal(p[1].adapter,'none');assert.equal(s.m.get('game-save'),'original');
});
test('reject duplicate names, ids and malformed reference; no arbitrary adapter',()=>{
 const p=readProjects(store());assert.throws(()=>addProject(p,'Fighting Underground','',()=> 'other'));
 assert.throws(()=>addProject(p,'Website','https://evil.example/x',()=> 'other'));
 assert.throws(()=>addProject(p,'Website','owner/repo',()=>DEFAULT_PROJECT.id));
 const s=store();s.setItem('pixel.studio.projects.v1',JSON.stringify([{id:'other',name:'Other',repo:'owner/repo',adapter:'fu'}]));
 assert.equal(readProjects(s)[1].adapter,'none');
});
test('legacy drafts remain visible in Fighting Underground, new drafts cannot cross projects',()=>{
 const s=store(),legacy={id:'old',area:'hair',summary:'Haare verbessern'},other=newDrafts('Menü entwickeln',()=> 'new','ritter');
 saveDrafts(s,[legacy,...other]);const drafts=readDrafts(s);
 assert.deepEqual(draftsFor(drafts,DEFAULT_PROJECT.id),[legacy]);
 assert.deepEqual(draftsFor(drafts,'ritter'),other);
 assert.equal(canDispatch(legacy,DEFAULT_PROJECT.id),true);assert.equal(canDispatch(other[0],DEFAULT_PROJECT.id),false);
 assert.throws(()=>command(other[0]));
 assert.match(projectCommand(other[0],{id:'ritter',name:'Ritterkampfspiel'}),/Ritterkampfspiel/);
});
test('metadata cannot route a different project to the legacy adapter',()=>{
 assert.equal(canDispatch({projectId:'other'},'other'),false);
 assert.equal(canDispatch({projectId:null},DEFAULT_PROJECT.id),false);
 assert.equal(canDispatch({projectId:DEFAULT_PROJECT.id},'other'),false);
});
test('merge backup without overwriting conflicting project or losing drafts',async()=>{
 const {mergeWorkspace}=await import('../studio-2/projects.mjs');const p=addProject([DEFAULT_PROJECT],'Ritterkampfspiel','',()=> 'ritter');
 const old={id:'old',area:'hair',summary:'Haare verbessern'},remote={projects:[p[1]],drafts:[{id:'new',projectId:'ritter',area:'ui',summary:'Menü erstellen'}]};
 const merged=mergeWorkspace([DEFAULT_PROJECT],[old],remote);assert.equal(merged.projects.length,2);assert.equal(merged.drafts.length,2);
 assert.throws(()=>mergeWorkspace(p,[old],{projects:[{...p[1],name:'Andere'}],drafts:[]}));
 assert.throws(()=>mergeWorkspace(p,[old],{projects:[],drafts:[{...old,summary:'Neuer Text'}]}));
});
test('repository annotation can be edited without changing identity or granting adapter',async()=>{const {updateProjectRepo}=await import('../studio-2/projects.mjs');const p=addProject([DEFAULT_PROJECT],'Ritterkampfspiel','',()=> 'ritter');const next=updateProjectRepo(p,'ritter','owner/example');assert.equal(next[1].id,'ritter');assert.equal(next[1].adapter,'none');assert.equal(next[1].repo,'owner/example');assert.throws(()=>updateProjectRepo(p,DEFAULT_PROJECT.id,'other/repo'))});
