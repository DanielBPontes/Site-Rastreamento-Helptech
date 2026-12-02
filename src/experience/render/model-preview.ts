import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const roadTileSize = 0.9;

export type PreviewModels = {
  car?: THREE.Group;
  straightRoad?: THREE.Group;
  crossroads?: THREE.Group;
  globeMap?: THREE.Texture;
};

export async function loadPreviewModels(): Promise<PreviewModels> {
  const base = new URL('/assets/provisional/model-preview/', location.origin);
  const loader = new GLTFLoader();
  const signal = AbortSignal.timeout(4_000);
  const load = async (name: string): Promise<THREE.Group | undefined> => {
    try {
      const response = await fetch(new URL(`${name}.glb.gz`, base), { signal });
      if (!response.ok) return undefined;
      let glb = await response.arrayBuffer();
      const [first, second] = new Uint8Array(glb.slice(0, 2));
      // Some static servers announce gzip and the browser already unwraps it.
      if (first === 0x1f && second === 0x8b) {
        const stream = new Blob([glb]).stream().pipeThrough(new DecompressionStream('gzip'));
        glb = await new Response(stream).arrayBuffer();
      }
      return (await loader.parseAsync(glb, base.href)).scene;
    } catch {
      return undefined;
    }
  };

  const globe = new THREE.TextureLoader().loadAsync('/assets/provisional/earth-night.webp')
    .catch(() => undefined);
  const [car, straightRoad, crossroads, globeMap] = await Promise.all([
    load('quaternius-sedan'),
    load('road-straight'),
    load('road-crossroad'),
    globe,
  ]);
  return { car, straightRoad, crossroads, globeMap };
}

function visitMaterials(root: THREE.Object3D, visit: (material: THREE.Material) => void): void {
  const seen = new Set<THREE.Material>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (seen.has(material)) continue;
      seen.add(material);
      visit(material);
    }
  });
}

export function preparePreviewCar(car: THREE.Group): THREE.Material | undefined {
  const colors: Record<string, number> = {
    LightBlue: 0x344b59,
    Windows: 0x142a34,
    Black: 0x111a1e,
    Grey: 0x697d86,
    Headlights: 0xc4d4d6,
    TailLights: 0x4d626b,
  };
  let paint: THREE.Material | undefined;
  visitMaterials(car, (material) => {
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    material.color.setHex(colors[material.name] ?? colors.Grey!);
    material.metalness = material.name === 'LightBlue' ? 0.48 : 0.18;
    material.roughness = material.name === 'Windows' ? 0.26 : 0.43;
    material.transparent = true;
    if (material.name === 'LightBlue') paint = material;
  });
  car.rotation.y = -Math.PI / 2;
  car.scale.set(1.46, 1.51, 1.46);
  car.position.y = -0.94;
  return paint;
}

type Tile = { x: number; y: number; vertical: boolean };

function firstRoadMesh(group: THREE.Group): THREE.Mesh | undefined {
  let result: THREE.Mesh | undefined;
  group.traverse((object) => {
    if (!result && object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) result = object;
  });
  return result;
}

/** Two instance batches reuse the road geometry at every tile in the fictional map. */
export function createRoadGrid(models: PreviewModels): THREE.Group | undefined {
  if (!models.straightRoad || !models.crossroads) return undefined;
  const straight = firstRoadMesh(models.straightRoad);
  const crossing = firstRoadMesh(models.crossroads);
  if (!straight || !crossing) return undefined;
  const material = new THREE.MeshBasicMaterial({
    map: (straight.material as THREE.MeshStandardMaterial).map,
    color: 0x7d909c,
    toneMapped: false,
    transparent: true,
  });
  material.userData.baseOpacity = 0.95;

  const straights: Tile[] = [];
  const crossings: Tile[] = [];
  for (const y of [-1, 1]) {
    for (let x = -3; x <= 3; x++) {
      const tile = { x, y, vertical: false };
      (Math.abs(x) === 1 ? crossings : straights).push(tile);
    }
  }
  for (const x of [-1, 1]) {
    for (const y of [-2, 0, 2]) straights.push({ x, y, vertical: true });
  }

  const group = new THREE.Group();
  const pose = new THREE.Object3D();
  const normal = new THREE.Vector3(0, 0, 1);
  pose.scale.setScalar(roadTileSize);
  for (const [source, tiles] of [[straight, straights], [crossing, crossings]] as const) {
    const instances = new THREE.InstancedMesh(source.geometry, material, tiles.length);
    for (const [index, tile] of tiles.entries()) {
      pose.position.set(tile.x * roadTileSize, tile.y * roadTileSize, -0.025);
      pose.rotation.set(Math.PI / 2, 0, 0);
      if (tile.vertical) pose.rotateOnWorldAxis(normal, Math.PI / 2);
      pose.updateMatrix();
      instances.setMatrixAt(index, pose.matrix);
    }
    group.add(instances);
  }
  return group;
}
