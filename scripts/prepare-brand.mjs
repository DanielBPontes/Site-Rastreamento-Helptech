import { readFile, writeFile } from 'node:fs/promises';

const brand = new URL('../public/assets/provisional/brand/', import.meta.url);
const mark = await readFile(new URL('htech-logo.svg', brand), 'utf8');
// Keep the original cyan and geometry. The navy paths need a light fill on the cinematic stage.
const darkVariant = mark.replaceAll('#032743', '#EDF7FB');
await writeFile(new URL('htech-logo-on-dark.svg', brand), darkVariant);
