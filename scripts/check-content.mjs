import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function findProvisional(node, location='content', result=[]){
  if(node && typeof node==='object'){
    if(node.status==='provisorio') result.push({path:location,note:node.nota || 'Aprovação pendente.'});
    for(const [key,value] of Object.entries(node)) if(value && typeof value==='object') findProvisional(value,`${location}.${key}`,result);
  }
  return result;
}
export function validateContent(node, location='content', result=[]){
  if(node && typeof node==='object'){
    if(Object.hasOwn(node,'value')){
      if(!['confirmado','provisorio'].includes(node.status))result.push(`${location}: status deve ser confirmado ou provisorio.`);
      if(node.status==='provisorio' && (typeof node.nota!=='string'||!node.nota.trim()))result.push(`${location}: provisório precisa de nota.`);
    }
    for(const [key,value] of Object.entries(node))if(value && typeof value==='object')validateContent(value,`${location}.${key}`,result);
  }
  return result;
}
async function files(dir){let out=[];for(const entry of await readdir(dir,{withFileTypes:true}).catch(()=>[])){const full=path.join(dir,entry.name);out.push(...(entry.isDirectory()?await files(full):[path.relative(base,full)]));}return out;}
export async function checkContent(production=false){
  const data=JSON.parse(await readFile(path.join(base,'src/content/site.json'),'utf8'));
  const errors=validateContent(data);
  if(errors.length)throw new Error(`Conteúdo inválido:\n${errors.join('\n')}`);
  const pending=findProvisional(data);
  const assets=await files(path.join(base,'public/assets/provisional'));
  const missing=['Logotipo e paleta oficiais; aprovação da tipografia.','Fotos e dimensões do rastreador e nível de fidelidade autorizado.','Funcionalidades confirmadas, planos e condições comerciais.','WhatsApp oficial, URL da plataforma e destino dos leads.','Razão social, CNPJ e textos jurídicos aprovados.','Domínio definitivo, cidade-base e opção de analytics.','Validar desempenho em hardware e aparelhos móveis reais antes de assets finais.'];
  const report=`# Pendências da HelpTech\n\nEsta cópia é uma prévia local. A publicação de produção fica bloqueada.\n\n${missing.map(x=>`- ${x}`).join('\n')}\n\n## Conteúdo provisório (${pending.length})\n\n${pending.map(x=>`- \`${x.path}\`: ${x.note}`).join('\n')}\n\n## Assets provisórios (${assets.length})\n\n${assets.map(x=>`- \`${x.replaceAll('\\','/')}\``).join('\n')}\n`;
  await mkdir(path.join(base,'docs'),{recursive:true});await writeFile(path.join(base,'docs/PENDENCIAS.md'),report);
  const blocked=pending.length>0||assets.length>0;
  if(blocked){console[production?'error':'warn'](`${production?'PRODUÇÃO BLOQUEADA':'Prévia com aviso'}: ${pending.length} itens e ${assets.length} assets provisórios. Consulte docs/PENDENCIAS.md.`);if(production){for(const entry of pending)console.error(`- ${entry.path}: ${entry.note}`);for(const asset of assets)console.error(`- ${asset}`);}}
  return {blocked,pending,assets};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const result=await checkContent(process.argv.includes('--production'));if(process.argv.includes('--production')&&result.blocked)process.exitCode=1;}
