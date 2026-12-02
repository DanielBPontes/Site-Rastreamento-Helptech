import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = new URL('../assets-src/globe/', import.meta.url);
const target = new URL('../public/assets/provisional/earth-night.webp', import.meta.url);
const [land, cities] = await Promise.all([
  readFile(new URL('ne_110m_land.geojson', source), 'utf8').then(JSON.parse),
  readFile(new URL('ne_110m_populated_places_simple.geojson', source), 'utf8').then(JSON.parse),
]);
const width = 1024;
const height = 512;
const project = ([longitude, latitude]) => [
  ((longitude + 180) * width / 360).toFixed(2),
  ((90 - latitude) * height / 180).toFixed(2),
];

const landPaths = land.features.map(({ geometry }) => {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const path = polygons.flatMap((polygon) => polygon.map((ring) => {
    const coordinates = ring.map((position) => project(position).join(' '));
    return `M${coordinates.join('L')}Z`;
  })).join('');
  return `<path d="${path}" fill-rule="evenodd"/>`;
}).join('');

// Population centers define the positions. The light design is illustrative.
const lights = cities.features.map(({ geometry, properties }) => {
  const [x, y] = project(geometry.coordinates);
  const strength = Math.min(1, Math.log10(Math.max(1, properties.pop_max)) / 7);
  const size = (0.55 + strength ** 5 * 1.25).toFixed(2);
  return `<circle cx="${x}" cy="${y}" r="${Number(size) * 2.4}" fill="#72a2ae" opacity="0.17"/>
          <circle cx="${x}" cy="${y}" r="${size}" fill="#d9e2cc" opacity="0.9"/>`;
}).join('');

const atlas = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="#091c2b"/>
  <g fill="#21465a" stroke="#527d8c" stroke-width="0.57" stroke-linejoin="round">${landPaths}</g>
  <g>${lights}</g>
</svg>`;

const { size } = await sharp(Buffer.from(atlas)).webp({ quality: 86, effort: 6 }).toFile(fileURLToPath(target));
console.log(`Textura noturna da Terra: ${size} bytes.`);
