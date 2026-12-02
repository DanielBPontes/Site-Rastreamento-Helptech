import {mkdir,copyFile,writeFile,access} from 'node:fs/promises';
import sharp from 'sharp';
const dirs=['public/fonts','public/assets/provisional','public/decoders/basis','public/benchmarks','assets-src/geo','assets-src/generated','briefing/marca','briefing/produto','docs/screenshots'];
for(const dir of dirs)await mkdir(dir,{recursive:true});
for(const subset of ['latin','latin-ext'])await copyFile(`node_modules/@fontsource-variable/mona-sans/files/mona-sans-${subset}-standard-normal.woff2`,`public/fonts/mona-sans-${subset}-wght-normal.woff2`);
await copyFile('node_modules/@fontsource-variable/mona-sans/LICENSE','public/fonts/OFL.txt');
await copyFile('node_modules/three/LICENSE','public/decoders/THREE-LICENSE.txt');
await copyFile('assets-src/licenses/BASIS-LICENSE.txt','public/decoders/BASIS-LICENSE.txt');
for(const file of ['basis_transcoder.js','basis_transcoder.wasm'])await copyFile(`node_modules/three/examples/jsm/libs/basis/${file}`,`public/decoders/basis/${file}`);
// Initial vector studies; replaced with captured WebGL frames by npm run capture.
for(let i=1;i<=6;i++){
  const shape=i===1?'<g transform="translate(1030 435) rotate(-18)"><rect x="-170" y="-105" width="340" height="210" rx="38" fill="#16252d" stroke="#53626b" stroke-width="3"/><rect x="-151" y="-86" width="302" height="172" rx="28" fill="#26363e"/><path d="M-110 40h120" stroke="#32464e" stroke-width="2"/><circle cx="105" cy="40" r="4" fill="#b5f36b"/></g>':i===2||i===3?'<g transform="translate(1030 455)"><path d="M-240 45v-70l90-38 68-74h174l93 85 49 24v73Z" fill="#1f3039" stroke="#5a727b" stroke-width="3"/><path d="m-135-55 64-70H80l77 70Z" fill="#0d2028" stroke="#5a727b"/><circle cx="-140" cy="42" r="49" fill="#0b1319" stroke="#465862" stroke-width="12"/><circle cx="148" cy="42" r="49" fill="#0b1319" stroke="#465862" stroke-width="12"/></g>':i===4?'<g transform="translate(1020 440)"><g stroke="#304b56" fill="none"><path d="M-280-170 270 170M-280-100 270 240M-260-230 290 110M-180-230 370 110M-210 200 130-230M-100 250 240-180M-280 90 70-340"/></g><path d="M-210 155-95 8 30 80 158-70" stroke="#b5f36b" stroke-width="4" fill="none"/><circle cx="158" cy="-70" r="10" fill="#b5f36b"/></g>':'<g transform="translate(1030 430)" fill="none"><circle r="195" fill="#12252e" stroke="#577281" stroke-width="2"/><ellipse rx="90" ry="195" stroke="#31515d"/><ellipse rx="165" ry="195" stroke="#31515d"/><ellipse rx="195" ry="90" stroke="#31515d"/><ellipse rx="195" ry="160" stroke="#31515d"/><circle cx="-75" cy="75" r="5" fill="#b5f36b"/></g>';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900"><rect width="1440" height="900" fill="#071318"/><ellipse cx="1030" cy="640" rx="280" ry="30" fill="#020c10"/>${shape}</svg>`;
  await writeFile(`assets-src/generated/scene-${i}.svg`,svg);
  const outputs=[`scene-${i}.webp`,`scene-${i}.avif`,`scene-${i}-mobile.webp`,`scene-${i}-mobile.avif`];
  const exists=await Promise.all(outputs.map(file=>access(`public/assets/provisional/${file}`).then(()=>true,()=>false)));
  if(exists.every(Boolean)&&!process.argv.includes('--reset-posters'))continue;
  await sharp(Buffer.from(svg)).webp({quality:84}).toFile(`public/assets/provisional/scene-${i}.webp`);
  await sharp(Buffer.from(svg)).avif({quality:55}).toFile(`public/assets/provisional/scene-${i}.avif`);
  // Portrait vector study; capture-frames replaces it with the actual mobile framing.
  const portrait=svg.replace('width="1440" height="900" viewBox="0 0 1440 900"','width="390" height="844" viewBox="750 100 560 1212"');
  await sharp(Buffer.from(portrait)).webp({quality:84}).toFile(`public/assets/provisional/scene-${i}-mobile.webp`);
  await sharp(Buffer.from(portrait)).avif({quality:55}).toFile(`public/assets/provisional/scene-${i}-mobile.avif`);
}
await sharp('public/assets/provisional/scene-1.webp').resize(1200,630,{fit:'cover'}).webp({quality:85}).toFile('public/assets/provisional/og.webp');
await writeFile('public/benchmarks/README.txt','Benchmarks detect-gpu ainda não incorporados. A prévia usa medição direta e redução de DPR; não há fetch de benchmarks externos.\n');
console.log('Fontes, decodificadores locais e estudos provisórios preparados.');
