import {readdir,readFile,stat,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
async function walk(dir){let result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())result.push(...await walk(file));else result.push(file);}return result;}
const files=await walk('dist');const records=[];
for(const file of files.filter(x=>x.endsWith('.js'))){const data=await readFile(file);records.push({file:file.replaceAll('\\','/'),bytes:data.length,gzip:gzipSync(data).length});}
const totalJS=records.reduce((sum,x)=>sum+x.gzip,0);
const largest=Math.max(0,...records.map(x=>x.gzip));
const html=await readFile('dist/index.html','utf8');
const initialFiles=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+\.js)"/g)].map(match=>path.join('dist',match[1]));
const visited=new Set();
async function staticGraph(file){if(visited.has(file))return;visited.add(file);const source=await readFile(file,'utf8');for(const match of source.matchAll(/(?:import|export)\s*(?:[^;"']*?\s*from\s*)?["'](\.\/[^"']+\.js)["']/g))await staticGraph(path.resolve(path.dirname(file),match[1]));}
for(const file of initialFiles)await staticGraph(path.resolve(file));
const initialJS=records.filter(record=>visited.has(path.resolve(record.file))).reduce((sum,record)=>sum+record.gzip,0);
const experienceJS=records.filter(record=>record.file.startsWith('dist/_astro/')&&!visited.has(path.resolve(record.file))).reduce((sum,record)=>sum+record.gzip,0);
const assets=files.filter(x=>/assets[\\/]/.test(x));let assetsSize=0;for(const file of assets)assetsSize+=(await stat(file)).size;
const report={chunks:records,initialJavaScriptGzip:initialJS,experienceJavaScriptGzip:experienceJS,totalJavaScriptGzip:totalJS,largestChunkGzip:largest,assetBytes:assetsSize,limits:{initialGzip:60*1024,experienceGzip:280*1024,chunkGzip:280*1024,assets:4*1024*1024}};
await writeFile('docs/budgets.json',JSON.stringify(report,null,2));
console.log(`Orçamento: JS inicial ${Math.round(initialJS/1024)} KiB, experiência ${Math.round(experienceJS/1024)} KiB gzip; assets ${Math.round(assetsSize/1024)} KiB.`);
if(initialJS>60*1024||experienceJS>280*1024||largest>280*1024||assetsSize>4*1024*1024){console.error('Orçamento excedido; consulte docs/budgets.json.');process.exitCode=1;}
