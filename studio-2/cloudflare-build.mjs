// Copies only the user-interface files to the Workers Assets directory. No npm dependency.
import {mkdirSync,copyFileSync,readdirSync} from 'node:fs';
const files=['index.html','style.css','app.mjs','core.mjs','management.mjs','projects.mjs','repo-reader.mjs','private-client.mjs'];
const root=new URL('./cloudflare-dist/',import.meta.url),out=new URL('studio-2/',root);
mkdirSync(out,{recursive:true});
if(readdirSync(root).some(n=>n!=='studio-2')||readdirSync(out).some(n=>!files.includes(n)))throw Error('Unerwartete Datei im Ausgabeordner. Upload gesperrt.');
for(const file of files)copyFileSync(new URL(file,import.meta.url),new URL(file,out));
console.log('Cloudflare Assets erstellt: ausschließlich 8 freigegebene UI-Dateien.');
