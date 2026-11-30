import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const base=path.resolve('app');
const must=['index.html','package.json','version.json','manifest.webmanifest','netlify/functions/alphabet.js','netlify/functions/health.js','netlify/functions/history.js','netlify/lib/market-data.js'];
for(const f of must) if(!fs.existsSync(path.join(base,f))) throw Error('Manca: app/'+f);
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
let count=0;
for(const match of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/g)){
 const raw=match[1];if(/^(?:https?:|data:|#)/.test(raw))continue;
 const target=raw.split('?')[0];if(!fs.existsSync(path.resolve(base,target)))throw Error('Asset mancante: '+raw);count++;
}
const s=fs.readFileSync(path.join(base,'netlify/functions/health.js'),'utf8');
if(!s.includes("service:'invesquo-netlify-functions'")) throw Error('Identificatore health non compatibile');
console.log('OK: file critici, health e '+count+' asset HTML locali verificati');
