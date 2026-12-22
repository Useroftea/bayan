// Bundles the app and stamps the version, so installed copies know when something changed.
import {build} from 'esbuild';import fs from 'fs';import {createHash} from 'crypto';
const h=(...f)=>{const x=createHash('sha256');for(const p of f)x.update(fs.readFileSync(p));return x.digest('hex').slice(0,10)};const ls=d=>fs.readdirSync(d).sort().map(f=>d+'/'+f);
const data=ls('data'),fonts=ls('assets/fonts'),D=h(...data);
const src=ls('src').concat('index.html','manifest.webmanifest','tools/sw.template.js','package-lock.json',...fonts),pkg=JSON.parse(fs.readFileSync('package.json','utf8'));const V=pkg.version+'-'+createHash('sha256').update(h(...src)+D).digest('hex').slice(0,6);
await build({entryPoints:['src/main.tsx'],bundle:true,minify:true,target:'es2021',format:'iife',jsx:'automatic',jsxImportSource:'preact',outfile:'assets/app.js',define:{__VERSION__:JSON.stringify(V),__DATA__:JSON.stringify(D)},logLevel:'warning'});
await build({entryPoints:['src/style.css'],bundle:true,minify:true,external:['*.woff2'],outfile:'assets/app.css',logLevel:'warning'});
const voice=fs.existsSync('voice')?ls('voice'):[];
const files=[...data.map(f=>f+'?v='+D),...fonts,...voice];
fs.writeFileSync('version.json',JSON.stringify({version:V,files}));
fs.writeFileSync('sw.js',fs.readFileSync('tools/sw.template.js','utf8').replace('__VERSION__',V).replace('__DATA__',D).replace('__FONTS__',JSON.stringify(fonts)));
console.log('Bayan',V);
