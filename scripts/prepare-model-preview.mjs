import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const source = new URL('../assets-src/model-preview/', import.meta.url);
const target = new URL('../public/assets/provisional/model-preview/', import.meta.url);
await mkdir(new URL('Textures/', target), { recursive: true });

let transferBytes = 0;
for (const name of ['quaternius-sedan', 'road-straight', 'road-crossroad']) {
  const bytes = await readFile(new URL(`${name}.glb`, source));
  const compressed = gzipSync(bytes, { level: 9 });
  await writeFile(new URL(`${name}.glb.gz`, target), compressed);
  transferBytes += compressed.length;
}

const atlas = 'Textures/colormap.png';
transferBytes += (await readFile(new URL(atlas, source))).length;
await copyFile(new URL(atlas, source), new URL(atlas, target));
await copyFile(new URL('KENNEY-LICENSE.txt', source), new URL('KENNEY-LICENSE.txt', target));
console.log(`Carro, duas ruas e atlas: ${transferBytes} bytes para transferência.`);
