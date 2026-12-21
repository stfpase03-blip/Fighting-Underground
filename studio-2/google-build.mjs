// Deterministic bundle of the existing Studio frontend for Apps Script HtmlService.
import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const root=new URL('./',import.meta.url),read=n=>readFileSync(new URL(n,root),'utf8');
const module=n=>read(n).replace(/^import .*?;\s*$/gm,'').replace(/\bexport\s+(?=(?:const|async\s+function|function|class|let)\b)/g,'');
const js=['core.mjs','projects.mjs','repo-reader.mjs','management.mjs','private-client.mjs','app.mjs'].map(module).join('\n');
if(/<\/script/i.test(js))throw Error('Inline-Script-Grenze im Quellcode.');
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace('<script type="module" src="app.mjs"></script>','<script type="module">\n'+js+'\n</script>');
if(html.includes('src="app.mjs"')||html.includes('href="style.css"'))throw Error('Unvollständiges Bundle.');writeFileSync(new URL('Google-Studio.html',import.meta.url),html);console.log('Google-Studio.html erstellt.');
