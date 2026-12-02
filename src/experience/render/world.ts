import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp, smoothstep } from '../timeline/easing';
import { scenes } from '../timeline/scenes';
import { layerScale, ZoomStack } from '../world/zoom-stack';
import { createRoadGrid, loadPreviewModels, preparePreviewCar, roadTileSize } from './model-preview';

const SIGNAL = 0x00a9d9;
const ROUTE_GREEN = 0xb5f36b;
const TRACKER_RED = 0xff4048;
const BEACON_PERIOD_MS = 1_650;

function standard(color: number, roughness = 0.4, metalness = 0.5): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent: true });
}

function lineMaterial(color: number, opacity = 1): THREE.LineBasicMaterial {
  const material = new THREE.LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false });
  material.userData.baseOpacity = opacity;
  return material;
}

function mesh<M extends THREE.Material>(geometry: THREE.BufferGeometry, material: M, parent: THREE.Object3D, position?: [number, number, number]): THREE.Mesh<THREE.BufferGeometry, M> {
  const result = new THREE.Mesh(geometry, material);
  if (position) result.position.set(...position);
  parent.add(result);
  return result;
}

function line(points: number[], material: THREE.LineBasicMaterial, parent: THREE.Object3D, segments = false): THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial> | THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial> {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const result = segments ? new THREE.LineSegments(geometry, material) : new THREE.Line(geometry, material);
  parent.add(result);
  return result;
}

function shadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,.8)');
  gradient.addColorStop(0.4, 'rgba(0,0,0,.3)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createDevice(): THREE.Group {
  const group = new THREE.Group();
  const graphite = standard(0x354650, 0.43, 0.68);
  const edge = standard(0x64757e, 0.32, 0.82);
  const top = standard(0x293b44, 0.6, 0.25);
  mesh(new RoundedBoxGeometry(3.45, 0.79, 2.1, 5, 0.16), graphite, group);
  mesh(new RoundedBoxGeometry(3.35, 0.08, 2.03, 4, 0.14), edge, group, [0, 0.08, 0]);
  mesh(new RoundedBoxGeometry(3.24, 0.16, 1.96, 4, 0.13), top, group, [0, 0.36, 0]);

  // An abstract light seam: not a real connector, label or LED pattern.
  const seam = new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0.9 });
  seam.userData.baseOpacity = 0.9;
  mesh(new RoundedBoxGeometry(0.68, 0.025, 0.035, 2, 0.01), seam, group, [1.02, 0.12, 1.053]);
  const marks = new THREE.Group();
  group.add(marks);
  const etch = standard(0x38464c, 0.75, 0.35);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.2, 0.009, 0.04), etch, marks, [-0.92 + i * 0.28, 0.449, -0.51]);
  const symbol = standard(0x637176, 0.5, 0.45);
  mesh(new THREE.BoxGeometry(0.035, 0.009, 0.23), symbol, group, [-0.1, 0.45, 0.02]);
  mesh(new THREE.BoxGeometry(0.035, 0.009, 0.23), symbol, group, [0.1, 0.45, 0.02]);
  mesh(new THREE.BoxGeometry(0.19, 0.009, 0.035), symbol, group, [0, 0.45, 0.02]);
  group.rotation.set(0.14, -0.38, -0.16);
  return group;
}

function sideShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-2.35, -0.45);
  shape.lineTo(2.35, -0.45);
  shape.quadraticCurveTo(2.53, -0.38, 2.4, 0.05);
  shape.quadraticCurveTo(2.3, 0.3, 1.35, 0.38);
  shape.lineTo(-1.5, 0.4);
  shape.quadraticCurveTo(-2.25, 0.35, -2.4, 0.05);
  shape.quadraticCurveTo(-2.52, -0.25, -2.35, -0.45);
  return shape;
}

function createProceduralVehicleBody(group: THREE.Group): THREE.Material {
  const shell = new THREE.MeshPhysicalMaterial({ color: 0x354952, roughness: 0.3, metalness: 0.76, clearcoat: 0.65, clearcoatRoughness: 0.25, transparent: true });
  const bodyGeometry = new THREE.ExtrudeGeometry(sideShape(), { depth: 1.66, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5, steps: 1, curveSegments: 16 });
  bodyGeometry.translate(0, 0, -0.83);
  mesh(toCreasedNormals(bodyGeometry), shell, group);

  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.35, 0.38);
  cabinShape.lineTo(1.35, 0.38);
  cabinShape.lineTo(0.76, 1.03);
  cabinShape.quadraticCurveTo(0.65, 1.16, 0.47, 1.17);
  cabinShape.quadraticCurveTo(-0.18, 1.29, -0.75, 1.07);
  cabinShape.closePath();
  const cabinGeometry = new THREE.ExtrudeGeometry(cabinShape, { depth: 1.32, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.10, bevelSegments: 5, steps: 1 });
  cabinGeometry.translate(0, 0, -0.66);
  mesh(toCreasedNormals(cabinGeometry), standard(0x142730, 0.22, 0.7), group);

  const rubber = standard(0x10191d, 0.92, 0.08);
  const rim = standard(0x7b8b90, 0.26, 0.86);
  const wheelGeometry = new THREE.CylinderGeometry(0.48, 0.48, 0.3, 32);
  const rimGeometry = new THREE.CylinderGeometry(0.28, 0.28, 0.315, 20);
  for (const x of [-1.45, 1.45]) for (const z of [-0.86, 0.86]) {
    const wheel = mesh(wheelGeometry, rubber, group, [x, -0.47, z]);
    wheel.rotation.x = Math.PI / 2;
    const hub = mesh(rimGeometry, rim, group, [x, -0.47, z]);
    hub.rotation.x = Math.PI / 2;
  }
  const light = new THREE.MeshBasicMaterial({ color: 0xe3eae5, transparent: true });
  light.userData.baseOpacity = 0.8;
  for (const z of [-0.57, 0.57]) mesh(new THREE.BoxGeometry(0.035, 0.055, 0.33), light, group, [-2.42, 0, z]);
  return shell;
}

function createVehicle(car?: THREE.Group) {
  const group = new THREE.Group();
  const paint = car && preparePreviewCar(car);
  const shell = paint ?? createProceduralVehicleBody(group);
  if (paint && car) group.add(car);
  const framePoints: number[] = [];
  const sides = [-0.85, 0.85];
  const profile = paint
    ? [[-2.37, -0.68], [-2.36, -0.31], [-1.46, -0.10], [-0.88, 0.68], [0.85, 0.72], [1.92, 0.05], [2.35, -0.22], [2.38, -0.62], [-2.37, -0.68]]
    : [[-2.35, -0.4], [-2.4, 0.05], [-1.35, 0.4], [-0.83, 1.05], [0.65, 1.12], [1.35, 0.38], [2.4, 0.05], [2.35, -0.4], [-2.35, -0.4]];
  for (const z of sides) for (let i = 0; i < profile.length - 1; i++) framePoints.push(...profile[i]!, z, ...profile[i + 1]!, z);
  for (const x of [-1.3, 0, 1.3]) framePoints.push(x, 0.1, -0.85, x, 0.1, 0.85);
  framePoints.push(-2.3, 0, 0, 2.3, 0, 0);
  const frame = line(framePoints, lineMaterial(SIGNAL, 0.6), group, true) as THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  const core = mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true }), group, [0, 0.16, 0]);
  const rings: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  for (let i = 0; i < 3; i++) {
    const ringMaterial = new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0.3, depthWrite: false });
    ringMaterial.userData.baseOpacity = 0.3;
    const ring = mesh(new THREE.TorusGeometry(1, 0.008, 5, 80), ringMaterial, group, [0, -0.9, 0]);
    ring.rotation.x = Math.PI / 2;
    rings.push(ring);
  }
  group.rotation.set(0.03, -0.64, 0.02);
  return { group, shell, frame, core, rings, usesPreviewCar: Boolean(paint) };
}

function routeAlongRoads() {
  const tile = roadTileSize;
  const corner = 0.25;
  const point = (x: number, y: number) => new THREE.Vector3(x, y, 0.055);
  const lowerTurn = point(-tile - corner, -tile);
  const afterLowerTurn = point(-tile, -tile + corner);
  const upperTurn = point(-tile, tile - corner);
  const afterUpperTurn = point(-tile + corner, tile);
  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.LineCurve3(point(-3.1 * tile, -tile), lowerTurn));
  path.add(new THREE.QuadraticBezierCurve3(lowerTurn, point(-tile, -tile), afterLowerTurn));
  path.add(new THREE.LineCurve3(afterLowerTurn, upperTurn));
  path.add(new THREE.QuadraticBezierCurve3(upperTurn, point(-tile, tile), afterUpperTurn));
  path.add(new THREE.LineCurve3(afterUpperTurn, point(2.9 * tile, tile)));
  return path;
}

function createCity(roads?: THREE.Group) {
  const group = new THREE.Group();
  const streetPoints: number[] = [];
  // Deliberately invented city mesh. No external map tiles or real tracking data.
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.29 + Math.sin(i * 1.1) * 0.055;
    const radius = Math.sqrt(Math.max(0, 3.5 ** 2 - x ** 2));
    const bend = Math.sin(i * 0.8) * 0.17;
    streetPoints.push(x, -radius, 0, x + bend, 0, 0, x + bend, 0, 0, x - 0.13, radius, 0);
    streetPoints.push(-radius, x, 0, 0, x + bend, 0, 0, x + bend, 0, radius, x + 0.13, 0);
  }
  line(streetPoints, lineMaterial(0x51656c, roads ? 0.26 : 0.48), group, true);
  if (roads) {
    group.add(roads);
  } else {
    const avenues: number[] = [];
    for (let i = -1; i <= 1; i++) {
      const offset = i * 1.2;
      avenues.push(-3, -2.1 + offset, 0.015, 0, -0.5 + offset, 0.015, 0, -0.5 + offset, 0.015, 3, 1.2 + offset, 0.015);
    }
    line(avenues, lineMaterial(0x7f9294, 0.65), group, true);
  }

  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.025), standard(0x182a32, 0.9, 0.1), 180);
  const dummy = new THREE.Object3D();
  let count = 0;
  for (let y = -6; y <= 6 && count < 180; y++) for (let x = -7; x <= 7 && count < 180; x++) {
    const px = x * 0.36 + 0.14;
    const py = y * 0.36 + 0.14;
    if (px * px + py * py > 9.3 || (x + y) % 7 === 0) continue;
    if (roads && (Math.abs(Math.abs(px) - roadTileSize) < 0.36 || Math.abs(Math.abs(py) - roadTileSize) < 0.36)) continue;
    dummy.position.set(px, py, -0.04);
    dummy.scale.set(0.55 + ((x * x + y * y) % 4) * 0.17, 0.55 + ((x * x + 3 * y * y) % 5) * 0.14, 1);
    dummy.updateMatrix();
    blocks.setMatrixAt(count++, dummy.matrix);
  }
  blocks.count = count;
  group.add(blocks);

  const path = [
    [-2.9, -1.15], [-2.1, -0.75], [-1.3, -0.3], [-0.55, 0.08],
    [0.05, 0.41], [0.07, 1.1], [0.65, 1.43], [1.38, 1.76],
  ] as const;
  const curve = roads ? routeAlongRoads() : new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y, 0.04)));
  const routePoints = curve.getSpacedPoints(120);
  const positions: number[] = [];
  const indices: number[] = [];
  // A flat ribbon keeps the route visible at mobile DPRs. Each segment can be
  // revealed in either scroll direction, with the marker on the same sample.
  for (const [index, point] of routePoints.entries()) {
    const previous = routePoints[Math.max(0, index - 1)]!;
    const next = routePoints[Math.min(routePoints.length - 1, index + 1)]!;
    const halfWidth = new THREE.Vector2(previous.y - next.y, next.x - previous.x).setLength(0.017);
    positions.push(point.x + halfWidth.x, point.y + halfWidth.y, point.z);
    positions.push(point.x - halfWidth.x, point.y - halfWidth.y, point.z);
    if (index > 0) {
      const first = (index - 1) * 2;
      indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
    }
  }
  const routeGeometry = new THREE.BufferGeometry();
  routeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  routeGeometry.setIndex(indices);
  const route = mesh(routeGeometry, new THREE.MeshBasicMaterial({ color: ROUTE_GREEN, transparent: true, toneMapped: false }), group);
  const marker = new THREE.Group();
  group.add(marker);
  mesh(new THREE.CircleGeometry(0.105, 32), new THREE.MeshBasicMaterial({ color: 0x14212a, transparent: true }), marker);
  const core = mesh(new THREE.CircleGeometry(0.079, 32), new THREE.MeshBasicMaterial({ color: TRACKER_RED, transparent: true, toneMapped: false }), marker, [0, 0, 0.003]);
  const halo = mesh(new THREE.RingGeometry(0.12, 0.144, 48), new THREE.MeshBasicMaterial({ color: TRACKER_RED, transparent: true, toneMapped: false }), marker);
  group.rotation.set(-0.2, 0.05, -0.2);
  return { group, route, routePoints, marker, core, halo };
}

type GeoPoint = readonly [number, number];
const continents: readonly (readonly GeoPoint[])[] = [
  [[-168, 65], [-144, 71], [-125, 69], [-110, 74], [-86, 70], [-63, 58], [-61, 48], [-81, 25], [-87, 21], [-97, 18], [-106, 25], [-117, 32], [-126, 48], [-150, 57], [-168, 65]],
  [[-81, 12], [-65, 10], [-51, 3], [-35, -6], [-42, -22], [-54, -40], [-69, -55], [-75, -39], [-80, -13], [-81, 12]],
  [[-16, 33], [9, 37], [32, 30], [43, 12], [51, 12], [41, -12], [32, -30], [18, -35], [9, -20], [-5, 4], [-17, 13], [-16, 33]],
  [[-10, 36], [-8, 58], [8, 71], [28, 70], [31, 58], [60, 70], [97, 76], [138, 65], [177, 65], [163, 49], [143, 45], [133, 31], [119, 24], [111, 5], [100, 3], [91, 22], [78, 8], [66, 25], [43, 31], [29, 42], [15, 39], [-10, 36]],
  [[113, -22], [132, -12], [145, -15], [154, -29], [143, -39], [130, -34], [114, -34], [113, -22]],
  [[-52, 59], [-43, 60], [-20, 78], [-40, 84], [-61, 79], [-52, 59]],
];

function pointOnSphere(lon: number, lat: number, radius: number): THREE.Vector3 {
  const a = THREE.MathUtils.degToRad(lon);
  const b = THREE.MathUtils.degToRad(lat);
  return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(radius);
}

function insidePolygon(lon: number, lat: number, polygon: readonly GeoPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]!;
    const b = polygon[j]!;
    if ((a[1] > lat) !== (b[1] > lat) && lon < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

function addProceduralGlobeSurface(group: THREE.Group): void {
  const ocean = standard(0x041017, 0.94, 0.1);
  ocean.envMapIntensity = 0.2;
  mesh(new THREE.SphereGeometry(2.05, 64, 40), ocean, group);
  const surfaceLines: number[] = [];
  for (const polygon of continents) for (let i = 0; i < polygon.length - 1; i++) {
    const a = polygon[i]!;
    const b = polygon[i + 1]!;
    const steps = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2));
    for (let j = 0; j < steps; j++) {
      surfaceLines.push(...pointOnSphere(lerp(a[0], b[0], j / steps), lerp(a[1], b[1], j / steps), 2.067).toArray());
      surfaceLines.push(...pointOnSphere(lerp(a[0], b[0], (j + 1) / steps), lerp(a[1], b[1], (j + 1) / steps), 2.067).toArray());
    }
  }
  line(surfaceLines, lineMaterial(0x7d9c94, 0.6), group, true);
  const gridPoints: number[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon < 180; lon += 4) gridPoints.push(...pointOnSphere(lon, lat, 2.06).toArray(), ...pointOnSphere(lon + 4, lat, 2.06).toArray());
  for (let lon = -180; lon < 180; lon += 30) for (let lat = -88; lat < 88; lat += 4) gridPoints.push(...pointOnSphere(lon, lat, 2.06).toArray(), ...pointOnSphere(lon, lat + 4, 2.06).toArray());
  line(gridPoints, lineMaterial(0x597078, 0.25), group, true);

  const landPoints: number[] = [];
  for (let lat = -54; lat < 78; lat += 2.1) for (let lon = -177; lon < 177; lon += 2.7) {
    if (continents.some((polygon) => insidePolygon(lon, lat, polygon))) landPoints.push(...pointOnSphere(lon, lat, 2.072).toArray());
  }
  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(landPoints, 3));
  const pointsMaterial = new THREE.PointsMaterial({ color: 0x9bb78f, size: 0.018, transparent: true, opacity: 0.65, sizeAttenuation: true, depthWrite: false });
  pointsMaterial.userData.baseOpacity = 0.65;
  group.add(new THREE.Points(pointsGeometry, pointsMaterial));
}

function addNightGlobeSurface(group: THREE.Group, atlas: THREE.Texture): void {
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.wrapS = THREE.RepeatWrapping;
  const material = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: atlas }, uOpacity: { value: 1 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vView = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 normal = normalize(vNormal);
        vec3 key = normalize(vec3(-0.76, 0.59, 0.62));
        float light = smoothstep(-0.58, 0.84, dot(normal, key));
        float limb = pow(1.0 - max(dot(normal, normalize(vView)), 0.0), 3.5);
        vec3 color = texture2D(uMap, vUv).rgb * mix(0.40, 1.25, light);
        color += vec3(0.020, 0.071, 0.104) * limb * mix(0.14, 0.60, light);
        gl_FragColor = vec4(color, uOpacity);
        #include <colorspace_fragment>
      }`,
    transparent: true,
  });
  // The atlas starts at −180°. Greenwich then aligns with the same pointOnSphere convention as the marker.
  const surface = new THREE.SphereGeometry(2.05, 64, 40).rotateY(-Math.PI / 2);
  mesh(surface, material, group);
}

function createGlobe(atlas?: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  if (atlas) addNightGlobeSurface(group, atlas);
  else addProceduralGlobeSurface(group);

  const atmosphereOpacity = atlas ? 0.26 : 0.14;
  const atmosphere = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(atlas ? 0x6dacc9 : SIGNAL) }, uOpacity: { value: atmosphereOpacity } },
    vertexShader: 'varying vec3 vNormal; varying vec3 vView; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec3 vNormal; varying vec3 vView; void main(){ float edge=pow(1.0-abs(dot(normalize(vNormal),normalize(vView))),3.0); gl_FragColor=vec4(uColor,edge*uOpacity); }',
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  atmosphere.userData.baseOpacity = atmosphereOpacity;
  mesh(new THREE.SphereGeometry(2.12, 48, 32), atmosphere, group);
  const marker = mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true }), group);
  marker.position.copy(pointOnSphere(-46.63, -23.55, 2.1));
  group.rotation.set(0.1, 0.75, -0.12);
  return group;
}

function createBrand(image: HTMLImageElement | null): THREE.Group {
  const group = new THREE.Group();
  if (!image?.naturalWidth) return group;

  // Rasterize at the SVG's intrinsic size, independently of the header's CSS size.
  const bitmap = image.ownerDocument.createElement('canvas');
  bitmap.width = image.naturalWidth;
  bitmap.height = image.naturalHeight;
  const context = bitmap.getContext('2d');
  if (!context) return group;
  context.drawImage(image, 0, 0, bitmap.width, bitmap.height);
  const logo = new THREE.CanvasTexture(bitmap);
  logo.colorSpace = THREE.SRGBColorSpace;
  const width = 4.3;
  const height = width * image.naturalHeight / image.naturalWidth;
  const material = new THREE.MeshBasicMaterial({ map: logo, transparent: true, toneMapped: false });
  mesh(new THREE.PlaneGeometry(width, height), material, group);
  return group;
}

function fade(group: THREE.Object3D, opacity: number): void {
  group.visible = opacity > 0.001;
  if (!group.visible) return;
  group.traverse((object) => {
    if (!('material' in object)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials as THREE.Material[]) {
      const base = typeof material.userData.baseOpacity === 'number' ? material.userData.baseOpacity : 1;
      material.opacity = base * opacity;
      material.transparent = true;
      material.depthWrite = material.opacity > 0.98;
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uOpacity) material.uniforms.uOpacity.value = material.opacity;
    }
  });
}

export type RenderStats = {
  drawCalls: number;
  triangles: number;
  points: number;
  geometries: number;
  textures: number;
  frames: number;
  fps: number | null;
  frameTimes: number[];
  renderTimes: number[];
  meanFrameMs: number | null;
  p95FrameMs: number | null;
  mode: string;
  tier: number;
  dpr: number;
  zoomLog: number;
  renderer: string;
  modelPreview: { car: boolean; roads: boolean; globe: boolean };
};

export type WorldRenderer = {
  warmup(): Promise<void>;
  update(progress: number, mobile: boolean): void;
  resize(): void;
  render(animateBeacon?: boolean): boolean;
  getStats(): RenderStats;
  getTier(): number;
  dispose(): void;
};

/** One context, with optional models served from this same site. */
export async function createWorldRenderer(canvas: HTMLCanvasElement, stage: HTMLElement, onLost: () => void, showPreviewModels: boolean): Promise<WorldRenderer | null> {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!context) return null;
  const models = showPreviewModels ? await loadPreviewModels() : {};
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x061b2e, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 70);
  camera.position.set(0, 2.1, 10.8);
  camera.lookAt(0, 0, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.05);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xc8dde2, 0x142027, 2.4));
  const key = new THREE.DirectionalLight(0xe8eff2, 5.2);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc5e9bc, 3.2);
  rim.position.set(4, 1, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0x9eb8c6, 2);
  fill.position.set(3, -1, 5);
  scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);
  const device = createDevice();
  const vehicle = createVehicle(models.car);
  const roads = createRoadGrid(models);
  const city = createCity(roads);
  const globe = createGlobe(models.globeMap);
  const brandImage = stage.ownerDocument.querySelector<HTMLImageElement>('[data-brand-stage]');
  const brand = createBrand(brandImage);
  world.add(device, vehicle.group, city.group, globe, brand);
  const contactTexture = shadowTexture();
  const contact = mesh(new THREE.PlaneGeometry(6, 3.6), new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, opacity: 0.35, depthWrite: false }), world, [0, -1.35, 0]);
  contact.rotation.x = -Math.PI / 2;
  const zoom = new ZoomStack();
  let mapOpacity = 0;
  let currentProgress = 0;
  let mobile = window.innerWidth < 768;
  let tier = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 1 : 2;
  let frames = 0;
  let disposed = false;
  let previousFrame = 0;
  let lastSlowFrame = 0;
  const frameTimes: number[] = [];
  const renderTimes: number[] = [];
  let rendererName = 'WebGL2';
  const debugInfo = context.getExtension('WEBGL_debug_renderer_info');
  if (debugInfo) rendererName = String(context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));

  function resize(): void {
    if (disposed) return;
    const width = Math.max(stage.clientWidth, 1);
    const height = Math.max(stage.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 1 ? 1 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function update(progress: number, isMobile: boolean): void {
    currentProgress = progress;
    mobile = isMobile;
    const p = progress;
    zoom.update(p);
    const position = isMobile ? scenes[0]!.mobile : scenes[0]!.desktop;
    world.position.set(position.x, position.y, 0);
    world.scale.setScalar(position.scale);
    if (isMobile) {
      // Very narrow portrait screens require a little extra breathing room.
      world.scale.multiplyScalar(Math.min(1, Math.max(0.78, camera.aspect / 0.47)));
    }

    const integration = smoothstep(0.12, 0.29, p);
    const carToMap = smoothstep(0.455, 0.535, p);
    device.position.set(0, lerp(0.15, 0.16, integration), 0);
    device.scale.setScalar(Math.max(0.018, 1.12 * layerScale(zoom.zoomLog, -1)));
    device.rotation.set(0.14 - integration * 0.14, -0.38 + p * 1.2, -0.16 + integration * 0.16);
    fade(device, 1 - smoothstep(0.25, 0.285, p));

    const carOpacity = smoothstep(0.135, 0.2, p) * (1 - smoothstep(0.485, 0.535, p));
    vehicle.group.scale.setScalar(Math.max(0.04, 0.8 * Math.min(1, layerScale(zoom.zoomLog, 1.6))));
    vehicle.group.rotation.y = lerp(-0.64, -1.15, smoothstep(0.26, 0.46, p));
    vehicle.group.rotation.x = carToMap * 0.7;
    fade(vehicle.group, carOpacity);
    vehicle.shell.opacity *= lerp(0.2, 1, smoothstep(0.23, 0.34, p));
    vehicle.frame.material.opacity *= 1 - smoothstep(0.32, 0.4, p);
    vehicle.core.scale.setScalar(lerp(0.2, 1, integration));
    const signalProgress = smoothstep(0.31, 0.45, p);
    for (let i = 0; i < vehicle.rings.length; i++) {
      const ring = vehicle.rings[i]!;
      ring.scale.setScalar(0.6 + signalProgress * (1.2 + i * 0.65));
      ring.material.opacity *= smoothstep(0.3 + i * 0.018, 0.36 + i * 0.018, p);
    }

    mapOpacity = smoothstep(0.47, 0.53, p) * (1 - smoothstep(0.69, 0.75, p));
    // Compress the exposed scale within each layer's useful range. Physical
    // decades remain in ZoomStack; world coordinates stay close to the origin.
    const mapScale = 0.78 * layerScale(Math.max(0, zoom.zoomLog - 1.6) * 0.035, 0);
    city.group.scale.setScalar(mapScale);
    city.group.rotation.x = lerp(-0.29, -0.15, smoothstep(0.48, 0.68, p));
    city.group.rotation.z = lerp(-0.2, 0.08, smoothstep(0.49, 0.71, p));
    fade(city.group, mapOpacity);
    const routeStep = Math.round((city.routePoints.length - 1) * smoothstep(0.52, 0.65, p));
    city.route.geometry.setDrawRange(0, routeStep * 6);
    city.marker.position.copy(city.routePoints[routeStep]!);
    city.marker.position.z += 0.025;

    const globeEnter = smoothstep(0.69, 0.755, p);
    fade(globe, globeEnter * (1 - smoothstep(0.86, 0.94, p)));
    globe.scale.setScalar(1.45 * layerScale(Math.max(0, zoom.zoomLog - 5.2) * 0.1, 0) * (isMobile ? 0.88 : 0.95));
    globe.rotation.y = 0.75 + smoothstep(0.72, 0.9, p) * 0.26;
    fade(brand, smoothstep(0.89, 0.96, p));
    brand.scale.setScalar(lerp(0.5, 1, smoothstep(0.88, 0.98, p)));
    brand.rotation.y = (1 - smoothstep(0.88, 0.98, p)) * -0.3;
    contact.visible = p < 0.48;
    contact.material.opacity = 0.35 * (1 - smoothstep(0.4, 0.49, p));
  }

  function render(animateBeacon = false): boolean {
    if (disposed) return false;
    const now = performance.now();
    const pulseActive = animateBeacon && city.group.visible && currentProgress >= 0.49 && currentProgress <= 0.68;
    if (city.group.visible) {
      const phase = pulseActive ? (now % BEACON_PERIOD_MS) / BEACON_PERIOD_MS : 0.3;
      city.halo.scale.setScalar(1 + 1.4 * phase);
      city.halo.material.opacity = mapOpacity * (1 - phase) ** 2 * 0.8;
      city.core.material.opacity = mapOpacity * (0.78 + 0.22 * Math.cos(Math.PI * phase) ** 2);
    }
    const gap = now - previousFrame;
    if (previousFrame && gap >= 1 && gap < 100) {
      frameTimes.push(gap);
      if (frameTimes.length > 300) frameTimes.shift();
    }
    previousFrame = now;
    renderer.render(scene, camera);
    const duration = performance.now() - now;
    renderTimes.push(duration);
    if (renderTimes.length > 300) renderTimes.shift();
    frames++;
    // Only descend; brief spikes never change the quality tier.
    if (duration > 33) {
      if (!lastSlowFrame) lastSlowFrame = now;
      if (tier > 1 && now - lastSlowFrame > 2000) { tier = 1; resize(); }
    } else lastSlowFrame = 0;
    return pulseActive;
  }

  function getStats(): RenderStats {
    const sorted = [...frameTimes].sort((a, b) => a - b);
    const mean = frameTimes.length ? frameTimes.reduce((sum, item) => sum + item, 0) / frameTimes.length : null;
    return {
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, points: renderer.info.render.points,
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, frames,
      fps: mean ? Math.round(10000 / mean) / 10 : null,
      frameTimes: [...frameTimes], renderTimes: [...renderTimes], meanFrameMs: mean,
      p95FrameMs: sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]! : null,
      mode: 'webgl', tier, dpr: renderer.getPixelRatio(), zoomLog: zoom.zoomLog, renderer: rendererName,
      modelPreview: { car: vehicle.usesPreviewCar, roads: Boolean(roads), globe: Boolean(models.globeMap) },
    };
  }

  const lost = (event: Event): void => { event.preventDefault(); onLost(); };
  const restored = (): void => { onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  resize();
  update(currentProgress, mobile);

  return {
    async warmup() {
      const visibility = new Map<THREE.Object3D, boolean>();
      scene.traverse((object) => { visibility.set(object, object.visible); object.visible = true; });
      try { await renderer.compileAsync(scene, camera); }
      finally { visibility.forEach((visible, object) => { object.visible = visible; }); }
    },
    update, resize, render, getStats, getTier: () => tier,
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      const collect = (object: THREE.Object3D) => {
        if ('geometry' in object) geometries.add(object.geometry as THREE.BufferGeometry);
        if ('material' in object) for (const material of (Array.isArray(object.material) ? object.material : [object.material]) as THREE.Material[]) {
          materials.add(material);
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
        }
      };
      scene.traverse(collect);
      for (const model of [models.car, models.straightRoad, models.crossroads]) model?.traverse(collect);
      if (models.globeMap) textures.add(models.globeMap);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => {
        texture.dispose();
        if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close();
      });
      environment.dispose();
      renderer.dispose();
      scene.clear();
    },
  };
}
