import * as THREE from 'three';
import { BRAIN_REGIONS, HemisphereSide, RegionCategory } from '../data/brainRegions';
import { BrainTextureSet } from './proceduralTextures';

export interface BrainAnchorPoint {
  mesh: THREE.Mesh;
  localPoint: THREE.Vector3;
  localNormal: THREE.Vector3;
  side: HemisphereSide;
}

export interface BrainMeshItem {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  side: HemisphereSide;
}

export interface BrainMeshEntry {
  regionId: string;
  category: RegionCategory;
  meshes: THREE.Mesh[];
  materials: THREE.MeshPhysicalMaterial[];
  items: BrainMeshItem[];
  explodeItems: Array<{
    object: THREE.Object3D;
    basePos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }>;
  anchors: BrainAnchorPoint[];
}

export interface BrainAssembly {
  rootGroup: THREE.Group;
  brainPivot: THREE.Group;
  entries: Map<string, BrainMeshEntry>;
  clickableMeshes: THREE.Mesh[];
  dispose: () => void;
}

// ============================================================================
// NETTER ANATOMICAL FISSURES, SULCI & GYRI MATHEMATICS
// ============================================================================

function centralSulcusZ(y: number): number {
  return 0.08 - 0.34 * (y - 0.32);
}

function sylvianFissureY(z: number): number {
  const base = -0.02 - 0.24 * z;
  const poleDrop = z > 0.38 ? 1.85 * (z - 0.38) * (z - 0.38) : 0;
  return base - poleDrop;
}

function parietoOccipitalZ(y: number): number {
  return -0.82 - 0.25 * (y - 0.22);
}

// High-detail Netter gyri + explicit major & secondary sulci
function netterGyriAndSulci(x: number, y: number, z: number, asymPhase: number): {
  crown: number;
  sulcusDepth: number;
} {
  const ax = Math.abs(x);

  // Domain warp for realistic tortuous convolutions
  const wx = ax + 0.13 * Math.sin(y * 6.2 + z * 4.4 + asymPhase);
  const wy = y + 0.13 * Math.cos(z * 5.6 - ax * 4.5 + asymPhase * 0.7);
  const wz = z + 0.13 * Math.sin(ax * 5.1 + y * 5.9 - asymPhase * 0.5);

  // Directional gyral ridges matching Netter's plates:
  const distCentral = z - centralSulcusZ(y);
  const rolandicWave = Math.sin(distCentral * 18.5 + Math.sin(wy * 4.8) * 0.6);

  // Frontal longitudinal gyri (Superior, Middle, Inferior)
  const frontalWave = Math.sin(wy * 14.5 + Math.sin(wz * 4.8 + asymPhase) * 1.15);

  // Temporal oblique gyri parallel to Sylvian Fissure (Superior, Middle, Inferior)
  const tempCoord = y + 0.24 * z + Math.sin(wz * 4.2 + asymPhase) * 0.05;
  const temporalWave = Math.sin(tempCoord * 18.0);

  // Secondary & tertiary multi-octave meandering cortical folds
  const meandering =
    0.45 * Math.sin(wx * 10.6 + wy * 4.9 + wz * 3.4) +
    0.33 * Math.cos(wy * 9.8 - wz * 5.8 + wx * 3.6) +
    0.22 * Math.sin((wz - wy) * 13.4 + wx * 4.5);

  const wRol = Math.exp(-Math.pow(distCentral / 0.27, 2)) * THREE.MathUtils.smoothstep(y, -0.05, 0.22);
  const wTemp =
    THREE.MathUtils.smoothstep(sylvianFissureY(z) + 0.05, sylvianFissureY(z) - 0.15, y) *
    THREE.MathUtils.smoothstep(-0.78, -0.45, z);
  const wFront = THREE.MathUtils.smoothstep(0.16, 0.48, distCentral) * (1 - wTemp);

  let combined = meandering;
  combined = THREE.MathUtils.lerp(combined, frontalWave * 0.74 + meandering * 0.36, wFront * 0.72);
  combined = THREE.MathUtils.lerp(combined, temporalWave * 0.78 + meandering * 0.32, wTemp * 0.78);
  combined = THREE.MathUtils.lerp(combined, rolandicWave * 0.86 + meandering * 0.24, wRol * 0.84);

  // Sharp V-grooved sulci and plump convex gyral crowns
  let crown = 1.0 - Math.exp(-4.2 * Math.abs(combined));

  // Explicit named primary & secondary sulci carvings
  let namedSulcus = 0;

  // 1. Precentral & Postcentral Sulci (framing M1 & S1 strips)
  if (y > sylvianFissureY(z) + 0.08 && ax > 0.12) {
    const dPre = distCentral - 0.21;
    const dPost = distCentral + 0.21;
    namedSulcus += 0.048 * Math.exp(-(dPre * dPre) / 0.0018);
    namedSulcus += 0.048 * Math.exp(-(dPost * dPost) / 0.0018);
  }

  // 2. Superior & Inferior Frontal Sulci
  if (distCentral > 0.22 && y > sylvianFissureY(z) + 0.05 && ax > 0.18) {
    const dSupF = y - (0.66 - 0.24 * z);
    const dInfF = y - (0.28 - 0.18 * z);
    namedSulcus += 0.042 * Math.exp(-(dSupF * dSupF) / 0.0022);
    namedSulcus += 0.042 * Math.exp(-(dInfF * dInfF) / 0.0022);
  }

  // 3. Intraparietal Sulcus
  if (distCentral < -0.22 && z > parietoOccipitalZ(y) + 0.06 && y > 0.25 && ax > 0.22) {
    const dIps = y - (0.58 + 0.16 * z);
    namedSulcus += 0.044 * Math.exp(-(dIps * dIps) / 0.0022);
  }

  // 4. Superior & Inferior Temporal Sulci
  if (y < sylvianFissureY(z) - 0.04 && z > -0.78 && z < 0.56 && ax > 0.42) {
    const dSts = y - (sylvianFissureY(z) - 0.21);
    const dIts = y - (sylvianFissureY(z) - 0.40);
    namedSulcus += 0.046 * Math.exp(-(dSts * dSts) / 0.0020);
    namedSulcus += 0.040 * Math.exp(-(dIts * dIts) / 0.0022);
  }

  // 5. Calcarine / Lunate Occipital Sulci
  if (z < parietoOccipitalZ(y) - 0.05) {
    const dCalc = y - 0.02;
    namedSulcus += 0.042 * Math.exp(-(dCalc * dCalc) / 0.0024);
  }

  crown = THREE.MathUtils.clamp(crown - namedSulcus * 7.5, 0, 1);

  return {
    crown,
    sulcusDepth: namedSulcus,
  };
}

function mapToNetterHemisphere(ux: number, uy: number, uz: number, side: 1 | -1, asymPhase: number): {
  pos: THREE.Vector3;
  gyrus: number;
} {
  const isMedial = ux < 0;

  let x = isMedial ? 0.032 : ux * 1.14;
  let y = 0.16 + uy * 1.02;
  let z = -0.02 + uz * 1.52;

  if (isMedial) {
    x = 0.032 - ux * 0.016;
  }

  const zNorm = THREE.MathUtils.clamp(z / 1.52, -1, 1);
  const widthTaper =
    1.0 - 0.34 * Math.pow(Math.max(0, zNorm), 1.65) - 0.40 * Math.pow(Math.max(0, -zNorm), 1.75);
  if (!isMedial) {
    x = 0.032 + (x - 0.032) * widthTaper;
  }

  if (z > 0.25 && y > 0) {
    const tFront = (z - 0.25) / 1.25;
    y -= Math.pow(tFront, 1.5) * 0.28 * THREE.MathUtils.smoothstep(y, -0.1, 1.0);
  }

  if (z > 0.42 && y < 0.05) {
    const orbitalFloor = -0.24 + ((z - 0.42) / 1.1) * 0.16;
    if (y < orbitalFloor) {
      y = THREE.MathUtils.lerp(y, orbitalFloor, 0.85);
    }
  }

  const tempMaskZ = Math.exp(-Math.pow((z - 0.02) / 0.56, 2));
  const tempMaskLat = THREE.MathUtils.smoothstep(0.28, 0.72, x);
  if (y < 0.02) {
    y -= tempMaskZ * tempMaskLat * 0.22 * THREE.MathUtils.smoothstep(0.02, -0.55, y);
    x += tempMaskZ * tempMaskLat * 0.10 * THREE.MathUtils.smoothstep(0.02, -0.45, y);
  }
  const poleBoost = Math.exp(-Math.pow((z - 0.42) / 0.24, 2)) * Math.exp(-Math.pow((y + 0.36) / 0.24, 2));
  z += poleBoost * tempMaskLat * 0.16;

  if (z < -0.52 && y < 0.0) {
    const tentorialFloor = -0.34 + ((-z - 0.52) / 1.02) * 0.22;
    if (y < tentorialFloor) {
      y = THREE.MathUtils.lerp(y, tentorialFloor, 0.82);
    }
  }

  // Deep medial recess for Diencephalon, Corpus Callosum & Limbic Core
  if (x < 0.44 && y < 0.44 && y > -0.48 && z > -0.58 && z < 0.54) {
    const rMed = Math.sqrt(Math.pow((y + 0.04) / 0.48, 2) + Math.pow((z + 0.02) / 0.58, 2));
    if (rMed < 1.0) {
      const recess = (1 - rMed * rMed) * 0.38;
      x = Math.max(x, 0.032 + recess);
    }
  }

  const outerWeight = THREE.MathUtils.smoothstep(0.04, 0.24, x) * (x > 0.08 ? 1.0 : 0.38);

  // Major Interlobar Fissures
  let fissureIndent = 0;
  if (z > -0.56 && z < 0.68 && x > 0.35) {
    const dSyl = y - sylvianFissureY(z);
    const sylMask = THREE.MathUtils.smoothstep(-0.56, -0.32, z) * THREE.MathUtils.smoothstep(0.68, 0.46, z);
    fissureIndent += 0.19 * Math.exp(-(dSyl * dSyl) / 0.0055) * sylMask * THREE.MathUtils.smoothstep(0.35, 0.72, x);
  }
  if (y > sylvianFissureY(z) + 0.05 && x > 0.10) {
    const dCen = z - centralSulcusZ(y);
    fissureIndent += 0.088 * Math.exp(-(dCen * dCen) / 0.0022);
  }
  if (y > -0.15) {
    const dPo = z - parietoOccipitalZ(y);
    fissureIndent += 0.072 * Math.exp(-(dPo * dPo) / 0.0026);
  }

  const { crown, sulcusDepth } = netterGyriAndSulci(x, y, z, asymPhase);
  const gyralDisp = (crown - 0.55) * 0.058 * outerWeight;
  const totalDisp = gyralDisp - fissureIndent - sulcusDepth * outerWeight;

  const nx = x;
  const ny = y - 0.10;
  const nz = z;
  const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;

  x += (nx / nLen) * totalDisp;
  y += (ny / nLen) * totalDisp;
  z += (nz / nLen) * totalDisp;

  const finalGyrus = THREE.MathUtils.clamp(crown - fissureIndent * 4.8, 0, 1);

  return {
    pos: new THREE.Vector3(side * x, y, z),
    gyrus: finalGyrus,
  };
}

// ============================================================================
// TRIANGLE CLIPPING & WATERTIGHT LOBE SOLIDIFICATION
// ============================================================================

interface ClipVertex {
  pos: THREE.Vector3;
  uv: THREE.Vector2;
  gyrus: number;
}

interface ClipTriangle {
  v: [ClipVertex, ClipVertex, ClipVertex];
}

function lerpVertex(a: ClipVertex, b: ClipVertex, t: number): ClipVertex {
  return {
    pos: new THREE.Vector3().lerpVectors(a.pos, b.pos, t),
    uv: new THREE.Vector2().lerpVectors(a.uv, b.uv, t),
    gyrus: THREE.MathUtils.lerp(a.gyrus, b.gyrus, t),
  };
}

function clipTriangles(
  triangles: ClipTriangle[],
  evalFn: (p: THREE.Vector3) => number,
): { inside: ClipTriangle[]; outside: ClipTriangle[] } {
  const inside: ClipTriangle[] = [];
  const outside: ClipTriangle[] = [];

  for (const tri of triangles) {
    const verts = tri.v;
    const d = [evalFn(verts[0].pos), evalFn(verts[1].pos), evalFn(verts[2].pos)];
    const inMask = [d[0] >= 0, d[1] >= 0, d[2] >= 0];
    const inCount = (inMask[0] ? 1 : 0) + (inMask[1] ? 1 : 0) + (inMask[2] ? 1 : 0);

    if (inCount === 3) {
      inside.push(tri);
    } else if (inCount === 0) {
      outside.push(tri);
    } else if (inCount === 1) {
      const idxIn = inMask[0] ? 0 : inMask[1] ? 1 : 2;
      const idxOut1 = (idxIn + 1) % 3;
      const idxOut2 = (idxIn + 2) % 3;

      const t1 = d[idxIn] / (d[idxIn] - d[idxOut1]);
      const t2 = d[idxIn] / (d[idxIn] - d[idxOut2]);
      const p1 = lerpVertex(verts[idxIn], verts[idxOut1], t1);
      const p2 = lerpVertex(verts[idxIn], verts[idxOut2], t2);

      inside.push({ v: [verts[idxIn], p1, p2] });
      outside.push({ v: [p1, verts[idxOut1], verts[idxOut2]] });
      outside.push({ v: [p1, verts[idxOut2], p2] });
    } else {
      const idxOut = !inMask[0] ? 0 : !inMask[1] ? 1 : 2;
      const idxIn1 = (idxOut + 1) % 3;
      const idxIn2 = (idxOut + 2) % 3;

      const t1 = d[idxIn1] / (d[idxIn1] - d[idxOut]);
      const t2 = d[idxIn2] / (d[idxIn2] - d[idxOut]);
      const p1 = lerpVertex(verts[idxIn1], verts[idxOut], t1);
      const p2 = lerpVertex(verts[idxIn2], verts[idxOut], t2);

      inside.push({ v: [verts[idxIn1], verts[idxIn2], p1] });
      inside.push({ v: [verts[idxIn2], p2, p1] });
      outside.push({ v: [p1, p2, verts[idxOut]] });
    }
  }

  return { inside, outside };
}

function buildSolidLobeGeometry(
  outerTris: ClipTriangle[],
  side: 1 | -1,
  crownHex: string,
  sulcusHex: string,
): THREE.BufferGeometry {
  const whiteMatterHex = '#f3e5d4';
  const whiteMatterShadeHex = '#dfccb7';

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  const crownCol = new THREE.Color(crownHex);
  const sulcusCol = new THREE.Color(sulcusHex);
  const wmCol = new THREE.Color(whiteMatterHex);
  const wmShade = new THREE.Color(whiteMatterShadeHex);
  const tmpCol = new THREE.Color();

  const coreCenter = new THREE.Vector3(side * 0.28, 0.08, -0.02);
  const insetPoint = (p: THREE.Vector3): THREE.Vector3 => {
    const dir = new THREE.Vector3().subVectors(p, coreCenter);
    const len = dir.length();
    if (len < 0.22) return p.clone();
    const insetAmt = Math.min(0.20, len * 0.26);
    return p.clone().addScaledVector(dir.normalize(), -insetAmt);
  };

  const pushTri = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    uv0: THREE.Vector2,
    uv1: THREE.Vector2,
    uv2: THREE.Vector2,
    c0: THREE.Color,
    c1: THREE.Color,
    c2: THREE.Color,
  ) => {
    positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    uvs.push(uv0.x, uv0.y, uv1.x, uv1.y, uv2.x, uv2.y);
    colors.push(c0.r, c0.g, c0.b, c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
  };

  for (const tri of outerTris) {
    const [a, b, c] = tri.v;
    const cA = tmpCol.copy(sulcusCol).lerp(crownCol, THREE.MathUtils.smoothstep(a.gyrus, 0.06, 0.74)).clone();
    const cB = tmpCol.copy(sulcusCol).lerp(crownCol, THREE.MathUtils.smoothstep(b.gyrus, 0.06, 0.74)).clone();
    const cC = tmpCol.copy(sulcusCol).lerp(crownCol, THREE.MathUtils.smoothstep(c.gyrus, 0.06, 0.74)).clone();

    pushTri(a.pos, b.pos, c.pos, a.uv, b.uv, c.uv, cA, cB, cC);

    const ia = insetPoint(a.pos);
    const ib = insetPoint(b.pos);
    const ic = insetPoint(c.pos);
    pushTri(ia, ic, ib, a.uv, c.uv, b.uv, wmShade, wmShade, wmShade);
  }

  const quantKey = (v: THREE.Vector3) =>
    `${Math.round(v.x * 1000)}_${Math.round(v.y * 1000)}_${Math.round(v.z * 1000)}`;

  const edgeCount = new Map<string, { count: number; a: ClipVertex; b: ClipVertex }>();
  for (const tri of outerTris) {
    for (let e = 0; e < 3; e++) {
      const va = tri.v[e];
      const vb = tri.v[(e + 1) % 3];
      const ka = quantKey(va.pos);
      const kb = quantKey(vb.pos);
      const undirKey = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      const prev = edgeCount.get(undirKey);
      if (prev) prev.count += 1;
      else edgeCount.set(undirKey, { count: 1, a: va, b: vb });
    }
  }

  edgeCount.forEach((edge) => {
    if (edge.count === 1) {
      const aOut = edge.a.pos;
      const bOut = edge.b.pos;
      const aIn = insetPoint(aOut);
      const bIn = insetPoint(bOut);

      const rimColA = tmpCol.copy(crownCol).lerp(wmCol, 0.42).clone();
      const rimColB = tmpCol.copy(crownCol).lerp(wmCol, 0.42).clone();

      pushTri(aOut, aIn, bOut, edge.a.uv, edge.a.uv, edge.b.uv, rimColA, wmCol, rimColB);
      pushTri(bOut, aIn, bIn, edge.b.uv, edge.a.uv, edge.b.uv, rimColB, wmCol, wmCol);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  geo.userData.outerVertexCount = outerTris.length * 3;
  return geo;
}

type HemisphereZoneKey =
  | 'frontal'
  | 'parietal'
  | 'temporal'
  | 'occipital'
  | 'motor_cortex'
  | 'somatosensory_cortex'
  | 'auditory_cortex'
  | 'visual_cortex'
  | 'broca_area'
  | 'wernicke_area';

function buildHemisphereZones(side: 1 | -1): Partial<Record<HemisphereZoneKey, THREE.BufferGeometry>> {
  const asymPhase = side === 1 ? 0.0 : 0.42;

  const baseSphere = new THREE.SphereGeometry(1, 104, 78);
  const posAttr = baseSphere.attributes.position;
  const indexAttr = baseSphere.getIndex()!;

  const mappedVerts: ClipVertex[] = new Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    const ux = posAttr.getX(i);
    const uy = posAttr.getY(i);
    const uz = posAttr.getZ(i);
    const mapped = mapToNetterHemisphere(ux, uy, uz, side, asymPhase);

    // Seam-free lateral azimuthal projection (places the pole strictly on the hidden medial face)
    // Eliminates polar pinching/swirling on top, front, back & temporal surfaces of the brain!
    const lenYZ = Math.hypot(uy, uz);
    const ry = lenYZ > 1e-5 ? uy / lenYZ : 0;
    const rz = lenYZ > 1e-5 ? uz / lenYZ : 1;
    const theta = Math.acos(THREE.MathUtils.clamp(ux, -1, 1));
    const r = (theta / (Math.PI * 0.5)) * 0.72;
    const u = 0.5 + rz * r;
    const v = 0.5 + ry * r;

    mappedVerts[i] = {
      pos: mapped.pos,
      uv: new THREE.Vector2(u, v),
      gyrus: mapped.gyrus,
    };
  }

  const allTris: ClipTriangle[] = [];
  for (let i = 0; i < indexAttr.count; i += 3) {
    const i0 = indexAttr.getX(i);
    const i1 = indexAttr.getX(i + 1);
    const i2 = indexAttr.getX(i + 2);
    if (side === 1) {
      allTris.push({ v: [mappedVerts[i0], mappedVerts[i1], mappedVerts[i2]] });
    } else {
      allTris.push({ v: [mappedVerts[i0], mappedVerts[i2], mappedVerts[i1]] });
    }
  }
  baseSphere.dispose();

  // 1. Occipital Lobe vs Anterior/Middle
  const occSplit = clipTriangles(allTris, (p) => parietoOccipitalZ(p.y) - p.z);
  const visSplit = clipTriangles(occSplit.inside, (p) => -1.22 - p.z); // Primary Visual V1

  // 2. Temporal Lobe (below Sylvian Fissure) vs Supra-Sylvian
  const tempSplit = clipTriangles(occSplit.outside, (p) => sylvianFissureY(p.z) - p.y);

  // Sub-split Temporal Lobe into Primary Auditory (A1) & Wernicke's Area (Left dominant)
  const supTempBand = clipTriangles(tempSplit.inside, (p) => p.y - (sylvianFissureY(p.z) - 0.24));
  const audFront = clipTriangles(supTempBand.inside, (p) => 0.26 - p.z);
  const audExact = clipTriangles(audFront.inside, (p) => p.z - -0.16);
  // Posterior Superior Temporal: Wernicke on Left Hemisphere (-1), regular Temporal on Right (+1)
  const wernickeExact = audFront.inside.length > 0 ? audExact.outside : [];

  let temporalRestTris = [...supTempBand.outside, ...audFront.outside];
  if (side === 1) {
    // On Right hemisphere, fold Wernicke homologous zone back into Temporal Lobe
    temporalRestTris = [...temporalRestTris, ...wernickeExact];
  }

  // 3. Supra-Sylvian split along Central Sulcus -> Frontal vs Parietal
  const cenSplit = clipTriangles(tempSplit.outside, (p) => p.z - centralSulcusZ(p.y));

  // Precentral Gyrus (Primary Motor M1): 0 <= z - centralSulcusZ(y) <= 0.21 (and lateral/superior x > 0.08)
  const motorStripSplit = clipTriangles(cenSplit.inside, (p) => centralSulcusZ(p.y) + 0.21 - p.z);

  // Postcentral Gyrus (Primary Somatosensory S1): -0.21 <= z - centralSulcusZ(y) < 0
  const sensoryStripSplit = clipTriangles(cenSplit.outside, (p) => p.z - (centralSulcusZ(p.y) - 0.21));

  // Broca's Area on Left Hemisphere Inferior Frontal Gyrus (z in [0.22, 0.74], y <= sylvianY + 0.34, |x| > 0.50)
  let frontalTris = motorStripSplit.outside;
  let brocaTris: ClipTriangle[] = [];
  if (side === -1) {
    const b1 = clipTriangles(frontalTris, (p) => 0.74 - p.z);
    const b2 = clipTriangles(b1.inside, (p) => p.z - 0.22);
    const b3 = clipTriangles(b2.inside, (p) => sylvianFissureY(p.z) + 0.34 - p.y);
    const b4 = clipTriangles(b3.inside, (p) => Math.abs(p.x) - 0.48);
    brocaTris = b4.inside;
    frontalTris = [...b1.outside, ...b2.outside, ...b3.outside, ...b4.outside];
  }

  const out: Partial<Record<HemisphereZoneKey, THREE.BufferGeometry>> = {
    frontal: buildSolidLobeGeometry(frontalTris, side, '#fff9f5', '#a9857d'),
    parietal: buildSolidLobeGeometry(sensoryStripSplit.outside, side, '#fdf7f2', '#a6827a'),
    temporal: buildSolidLobeGeometry(temporalRestTris, side, '#faf2ec', '#a27e77'),
    occipital: buildSolidLobeGeometry(visSplit.outside, side, '#f6ede6', '#9d7972'),
    motor_cortex: buildSolidLobeGeometry(motorStripSplit.inside, side, '#ffcfc0', '#b17368'),
    somatosensory_cortex: buildSolidLobeGeometry(sensoryStripSplit.inside, side, '#c6e8ef', '#6e949f'),
    auditory_cortex: buildSolidLobeGeometry(audExact.inside, side, '#d3cdf0', '#79729c'),
    visual_cortex: buildSolidLobeGeometry(visSplit.inside, side, '#ecc6d9', '#996a82'),
  };

  if (side === -1) {
    out.broca_area = buildSolidLobeGeometry(brocaTris, side, '#fddab0', '#a98256');
    out.wernicke_area = buildSolidLobeGeometry(wernickeExact, side, '#bce3d3', '#668e7f');
  }

  return out;
}

// ============================================================================
// CEREBELLUM, BRAINSTEM & STRENGTHENED INTERNAL LIMBIC STRUCTURES
// ============================================================================

function createNetterCerebellarHemisphere(side: 1 | -1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 60, 44);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);

  const crown = new THREE.Color('#fff5ef');
  const groove = new THREE.Color('#9c726b');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    let x = side * 0.42 + ux * 0.44;
    let y = -0.58 + uy * 0.34;
    let z = -0.88 + uz * 0.45;

    if (uy > 0.1) y -= Math.max(0, -uz) * 0.10;
    if (uz > 0.25 && Math.abs(x) < 0.38) z -= (uz - 0.25) * 0.24;
    if (side * x < 0.08) x = side * 0.08;

    const folia = Math.pow(Math.abs(Math.sin(y * 50 + Math.sin(x * 3.5) * 0.45)), 0.60);
    const primaryFissure = Math.exp(-Math.pow((y + 0.42 - z * 0.18) / 0.036, 2));
    const horizFissure = Math.exp(-Math.pow((y + 0.62) / 0.028, 2));
    const disp = (folia - 0.5) * 0.024 - primaryFissure * 0.034 - horizFissure * 0.024;

    x += ux * disp;
    y += uy * disp * 0.55;
    z += uz * disp;

    pos.setXYZ(i, x, y, z);
    // Horizontal cylindrical UVs aligned with cerebellar folia ridges (no top/back pinching)
    uv.setXY(i, (z + 1.35) * 1.15, (y + 0.95) * 1.35);

    const shadeVal = THREE.MathUtils.clamp(folia - primaryFissure * 0.65 - horizFissure * 0.45, 0, 1);
    tmp.copy(groove).lerp(crown, THREE.MathUtils.smoothstep(shadeVal, 0.12, 0.85));
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createNetterCerebellarVermis(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 38, 32);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const crown = new THREE.Color('#ece0d8');
  const groove = new THREE.Color('#704845');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const x = ux * 0.13;
    const y = -0.58 + uy * 0.30;
    const z = -0.92 + uz * 0.37;
    const folia = Math.pow(Math.abs(Math.sin(y * 52)), 0.60);

    pos.setXYZ(i, x, y, z + uz * (folia - 0.5) * 0.022);
    tmp.copy(groove).lerp(crown, folia);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createTaperedTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  radiusFn: (t: number) => number,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const r = radiusFn(t);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      N.x = cos * normal.x + sin * binormal.x;
      N.y = cos * normal.y + sin * binormal.y;
      N.z = cos * normal.z + sin * binormal.z;
      N.normalize();

      vertex.x = P.x + r * N.x;
      vertex.y = P.y + r * N.y;
      vertex.z = P.z + r * N.z;

      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(N.x, N.y, N.z);
      uvs.push(t, j / radialSegments);
    }
  }

  for (let j = 1; j <= tubularSegments; j++) {
    for (let i = 1; i <= radialSegments; i++) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1);
      const b = (radialSegments + 1) * j + (i - 1);
      const c = (radialSegments + 1) * j + i;
      const d = (radialSegments + 1) * (j - 1) + i;

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const startCenterIdx = positions.length / 3;
  const startPt = curve.getPointAt(0);
  const startTan = curve.getTangentAt(0).negate();
  positions.push(startPt.x, startPt.y, startPt.z);
  normals.push(startTan.x, startTan.y, startTan.z);
  uvs.push(0, 0.5);
  for (let i = 0; i < radialSegments; i++) {
    indices.push(startCenterIdx, i + 1, i);
  }

  const endCenterIdx = positions.length / 3;
  const endPt = curve.getPointAt(1);
  const endTan = curve.getTangentAt(1);
  positions.push(endPt.x, endPt.y, endPt.z);
  normals.push(endTan.x, endTan.y, endTan.z);
  uvs.push(1, 0.5);
  const ringOffset = tubularSegments * (radialSegments + 1);
  for (let i = 0; i < radialSegments; i++) {
    indices.push(endCenterIdx, ringOffset + i, ringOffset + i + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildBrainAssembly(textures: BrainTextureSet): BrainAssembly {
  const rootGroup = new THREE.Group();
  const brainPivot = new THREE.Group();
  brainPivot.position.set(0, 0.12, 0);
  rootGroup.add(brainPivot);

  const entries = new Map<string, BrainMeshEntry>();
  const clickableMeshes: THREE.Mesh[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const registerRegion = (
    regionId: string,
    category: RegionCategory,
  ): BrainMeshEntry => {
    const entry: BrainMeshEntry = {
      regionId,
      category,
      meshes: [],
      materials: [],
      items: [],
      explodeItems: [],
      anchors: [],
    };
    entries.set(regionId, entry);
    return entry;
  };

  const addSurfaceAnchor = (
    entry: BrainMeshEntry,
    mesh: THREE.Mesh,
    targetPivotPos: [number, number, number],
  ) => {
    const posAttr = mesh.geometry.attributes.position;
    const normAttr = mesh.geometry.attributes.normal;
    if (!posAttr || posAttr.count === 0) return;

    const maxCount =
      typeof mesh.geometry.userData.outerVertexCount === 'number' &&
      mesh.geometry.userData.outerVertexCount > 0
        ? Math.min(posAttr.count, mesh.geometry.userData.outerVertexCount)
        : posAttr.count;

    const tx = targetPivotPos[0] - mesh.position.x;
    const ty = targetPivotPos[1] - mesh.position.y;
    const tz = targetPivotPos[2] - mesh.position.z;

    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < maxCount; i++) {
      const dx = posAttr.getX(i) - tx;
      const dy = posAttr.getY(i) - ty;
      const dz = posAttr.getZ(i) - tz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }

    const localPoint = new THREE.Vector3(
      posAttr.getX(bestIdx),
      posAttr.getY(bestIdx),
      posAttr.getZ(bestIdx),
    );
    const localNormal = normAttr
      ? new THREE.Vector3(
          normAttr.getX(bestIdx),
          normAttr.getY(bestIdx),
          normAttr.getZ(bestIdx),
        ).normalize()
      : localPoint.clone().normalize();

    if (localNormal.lengthSq() < 0.001) {
      localNormal.set(0, 1, 0);
    }

    entry.anchors.push({
      mesh,
      localPoint,
      localNormal,
      side: (mesh.userData.hemisphereSide as HemisphereSide) || 'midline',
    });
  };

  const addClickableMesh = (
    entry: BrainMeshEntry,
    geometry: THREE.BufferGeometry,
    material: THREE.MeshPhysicalMaterial,
    explodeOffset: THREE.Vector3,
    basePosition = new THREE.Vector3(0, 0, 0),
    side: HemisphereSide = 'midline',
  ) => {
    disposableGeometries.push(geometry);
    if (!disposableMaterials.includes(material)) {
      disposableMaterials.push(material);
    }

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(basePosition);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(1);
    mesh.userData.regionId = entry.regionId;
    mesh.userData.category = entry.category;
    mesh.userData.hemisphereSide = side;

    brainPivot.add(mesh);
    entry.meshes.push(mesh);
    entry.items.push({ mesh, material, side });
    if (!entry.materials.includes(material)) {
      entry.materials.push(material);
    }
    entry.explodeItems.push({
      object: mesh,
      basePos: basePosition.clone(),
      explodeOffset: explodeOffset.clone(),
    });
    clickableMeshes.push(mesh);
    return mesh;
  };

  const makeCortexMaterial = (sheenHex: string) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      vertexColors: true,
      map: textures.cortexAlbedoDetailMap,
      normalMap: textures.cortexNormalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: textures.cortexRoughnessMap,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0.36,
      clearcoat: 0.14,
      clearcoatRoughness: 0.42,
      sheen: 0.08,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(sheenHex),
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      transparent: false,
      opacity: 1,
    });

  // =========================================================
  // 1-10. CORTICAL LOBES & SENSORY / MOTOR / LANGUAGE ZONES
  // =========================================================
  const rightZones = buildHemisphereZones(1);
  const leftZones = buildHemisphereZones(-1);

  const frontalEntry = registerRegion('frontal', 'cortex');
  const frontalR = addClickableMesh(frontalEntry, rightZones.frontal!, makeCortexMaterial('#f2b6a0'), new THREE.Vector3(0.56, 0.34, 0.96), new THREE.Vector3(0, 0, 0), 'R');
  const frontalL = addClickableMesh(frontalEntry, leftZones.frontal!, makeCortexMaterial('#f2b6a0'), new THREE.Vector3(-0.56, 0.34, 0.96), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(frontalEntry, frontalR, [0.58, 0.52, 1.08]);
  addSurfaceAnchor(frontalEntry, frontalL, [-0.58, 0.52, 1.08]);

  const parietalEntry = registerRegion('parietal', 'cortex');
  const parietalR = addClickableMesh(parietalEntry, rightZones.parietal!, makeCortexMaterial('#ebb09e'), new THREE.Vector3(0.54, 0.84, -0.24), new THREE.Vector3(0, 0, 0), 'R');
  const parietalL = addClickableMesh(parietalEntry, leftZones.parietal!, makeCortexMaterial('#ebb09e'), new THREE.Vector3(-0.54, 0.84, -0.24), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(parietalEntry, parietalR, [0.62, 0.96, -0.44]);
  addSurfaceAnchor(parietalEntry, parietalL, [-0.62, 0.96, -0.44]);

  const temporalEntry = registerRegion('temporal', 'cortex');
  const temporalR = addClickableMesh(temporalEntry, rightZones.temporal!, makeCortexMaterial('#e4a799'), new THREE.Vector3(1.04, -0.24, 0.12), new THREE.Vector3(0, 0, 0), 'R');
  const temporalL = addClickableMesh(temporalEntry, leftZones.temporal!, makeCortexMaterial('#e4a799'), new THREE.Vector3(-1.04, -0.24, 0.12), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(temporalEntry, temporalR, [1.12, -0.34, 0.12]);
  addSurfaceAnchor(temporalEntry, temporalL, [-1.12, -0.34, 0.12]);

  const occipitalEntry = registerRegion('occipital', 'cortex');
  const occipitalR = addClickableMesh(occipitalEntry, rightZones.occipital!, makeCortexMaterial('#dda092'), new THREE.Vector3(0.40, 0.18, -1.04), new THREE.Vector3(0, 0, 0), 'R');
  const occipitalL = addClickableMesh(occipitalEntry, leftZones.occipital!, makeCortexMaterial('#dda092'), new THREE.Vector3(-0.40, 0.18, -1.04), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(occipitalEntry, occipitalR, [0.46, 0.24, -1.26]);
  addSurfaceAnchor(occipitalEntry, occipitalL, [-0.46, 0.24, -1.26]);

  // Sensory, Motor, and Language Functional Zones (attached cleanly with their parent lobe explode vectors)
  const motorEntry = registerRegion('motor_cortex', 'sensory');
  const motorR = addClickableMesh(motorEntry, rightZones.motor_cortex!, makeCortexMaterial('#f59e0b'), new THREE.Vector3(0.58, 0.56, 0.60), new THREE.Vector3(0, 0, 0), 'R');
  const motorL = addClickableMesh(motorEntry, leftZones.motor_cortex!, makeCortexMaterial('#f59e0b'), new THREE.Vector3(-0.58, 0.56, 0.60), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(motorEntry, motorR, [0.58, 0.86, -0.02]);
  addSurfaceAnchor(motorEntry, motorL, [-0.58, 0.86, -0.02]);

  const sensoryEntry = registerRegion('somatosensory_cortex', 'sensory');
  const sensoryR = addClickableMesh(sensoryEntry, rightZones.somatosensory_cortex!, makeCortexMaterial('#38bdf8'), new THREE.Vector3(0.58, 0.78, -0.02), new THREE.Vector3(0, 0, 0), 'R');
  const sensoryL = addClickableMesh(sensoryEntry, leftZones.somatosensory_cortex!, makeCortexMaterial('#38bdf8'), new THREE.Vector3(-0.58, 0.78, -0.02), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(sensoryEntry, sensoryR, [0.58, 0.86, -0.24]);
  addSurfaceAnchor(sensoryEntry, sensoryL, [-0.58, 0.86, -0.24]);

  const brocaEntry = registerRegion('broca_area', 'sensory');
  const brocaL = addClickableMesh(brocaEntry, leftZones.broca_area!, makeCortexMaterial('#f59e0b'), new THREE.Vector3(-0.74, 0.24, 0.82), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(brocaEntry, brocaL, [-0.86, 0.14, 0.54]);

  const wernickeEntry = registerRegion('wernicke_area', 'sensory');
  const wernickeL = addClickableMesh(wernickeEntry, leftZones.wernicke_area!, makeCortexMaterial('#10b981'), new THREE.Vector3(-1.04, -0.18, -0.10), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(wernickeEntry, wernickeL, [-1.02, 0.04, -0.36]);

  const auditoryEntry = registerRegion('auditory_cortex', 'sensory');
  const auditoryR = addClickableMesh(auditoryEntry, rightZones.auditory_cortex!, makeCortexMaterial('#8b5cf6'), new THREE.Vector3(1.06, -0.16, 0.12), new THREE.Vector3(0, 0, 0), 'R');
  const auditoryL = addClickableMesh(auditoryEntry, leftZones.auditory_cortex!, makeCortexMaterial('#8b5cf6'), new THREE.Vector3(-1.06, -0.16, 0.12), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(auditoryEntry, auditoryR, [1.06, -0.04, 0.04]);
  addSurfaceAnchor(auditoryEntry, auditoryL, [-1.06, -0.04, 0.04]);

  const visualEntry = registerRegion('visual_cortex', 'sensory');
  const visualR = addClickableMesh(visualEntry, rightZones.visual_cortex!, makeCortexMaterial('#ec4899'), new THREE.Vector3(0.40, 0.14, -1.14), new THREE.Vector3(0, 0, 0), 'R');
  const visualL = addClickableMesh(visualEntry, leftZones.visual_cortex!, makeCortexMaterial('#ec4899'), new THREE.Vector3(-0.40, 0.14, -1.14), new THREE.Vector3(0, 0, 0), 'L');
  addSurfaceAnchor(visualEntry, visualR, [0.24, 0.04, -1.46]);
  addSurfaceAnchor(visualEntry, visualL, [-0.24, 0.04, -1.46]);

  // =========================================================
  // 11. CEREBELLUM (Wedge Hemispheres + Vermis + Arbor Vitae Peduncle Core)
  // =========================================================
  const cerebellumEntry = registerRegion('cerebellum', 'cortex');
  const makeCerebellumMaterial = () =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      vertexColors: true,
      map: textures.cerebellumAlbedoMap,
      normalMap: textures.foliaNormalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.76,
      metalness: 0.0,
      envMapIntensity: 0.34,
      clearcoat: 0.10,
      clearcoatRoughness: 0.48,
      sheen: 0.08,
      sheenColor: new THREE.Color('#d9938e'),
    });
  for (const side of [1, -1] as const) {
    const hemiSide: HemisphereSide = side === 1 ? 'R' : 'L';
    const cbMesh = addClickableMesh(
      cerebellumEntry,
      createNetterCerebellarHemisphere(side),
      makeCerebellumMaterial(),
      new THREE.Vector3(side * 0.20, -0.58, -0.92),
      new THREE.Vector3(0, 0, 0),
      hemiSide,
    );
    addSurfaceAnchor(cerebellumEntry, cbMesh, [side * 0.54, -0.58, -1.12]);
  }
  const vermisMesh = addClickableMesh(
    cerebellumEntry,
    createNetterCerebellarVermis(),
    makeCerebellumMaterial(),
    new THREE.Vector3(0, -0.58, -0.92),
    new THREE.Vector3(0, 0, 0),
    'midline',
  );
  addSurfaceAnchor(cerebellumEntry, vermisMesh, [0, -0.52, -1.16]);

  // Helper: Organic vertex sculpting + subtle parenchymal AO shading (eliminates boxy/toy-sphere primitives)
  const sculptOrganic = (
    geo: THREE.BufferGeometry,
    deform: (x: number, y: number, z: number, u: number, v: number) => [number, number, number],
    shade: (x: number, y: number, z: number, u: number, v: number) => number,
    lightHex: string,
    darkHex: string,
  ): THREE.BufferGeometry => {
    const pos = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    const colors = new Float32Array(pos.count * 3);
    const lightCol = new THREE.Color(lightHex);
    const darkCol = new THREE.Color(darkHex);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const ox = pos.getX(i);
      const oy = pos.getY(i);
      const oz = pos.getZ(i);
      const u = uvAttr ? uvAttr.getX(i) : 0.5;
      const v = uvAttr ? uvAttr.getY(i) : 0.5;
      const [nx, ny, nz] = deform(ox, oy, oz, u, v);
      pos.setXYZ(i, nx, ny, nz);
      const t = THREE.MathUtils.clamp(shade(nx, ny, nz, u, v), 0, 1);
      tmp.copy(darkCol).lerp(lightCol, t);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  };

  const makeNucleiMaterial = (baseHex: string, sheenHex: string, normalScale = 0.85) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(baseHex),
      vertexColors: true,
      normalMap: textures.nucleiNormalMap,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      roughness: 0.62,
      metalness: 0.0,
      envMapIntensity: 0.40,
      clearcoat: 0.14,
      clearcoatRoughness: 0.44,
      sheen: 0.12,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(sheenHex),
    });

  const makeWhiteMatterMaterial = (baseHex: string, sheenHex: string, normalScale = 0.78) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(baseHex),
      vertexColors: true,
      map: textures.whiteMatterAlbedoMap,
      normalMap: textures.deepTissueNormalMap,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      roughness: 0.56,
      metalness: 0.0,
      envMapIntensity: 0.42,
      clearcoat: 0.16,
      clearcoatRoughness: 0.40,
      sheen: 0.10,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color(sheenHex),
    });

  // Helper: organically curved cranial nerve rootlet instead of straight CylinderGeometry sticks
  const makeCurvedNerveRoot = (
    points: THREE.Vector3[],
    rStart: number,
    rEnd: number,
  ): THREE.BufferGeometry => {
    const curve = new THREE.CatmullRomCurve3(points);
    return createTaperedTubeGeometry(curve, 14, 10, (t) => THREE.MathUtils.lerp(rStart, rEnd, t));
  };

  // =========================================================
  // 12. CORPUS CALLOSUM (Curved Callosal Arch + Soft Septum Membrane + Curved Anterior Commissure)
  // =========================================================
  const callosumEntry = registerRegion('corpus_callosum', 'deep');
  const callosumMat = makeWhiteMatterMaterial('#ffffff', '#f5e6d2', 0.85);
  const septumMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#efe4d5'),
    vertexColors: true,
    normalMap: textures.deepTissueNormalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.68,
    metalness: 0.0,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 0.30,
  });

  // Sculpted Corpus Callosum: Rostrum -> Genu -> Body -> Isthmus -> Splenium with flattened transverse arch
  const ccCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.03, 0.36),
    new THREE.Vector3(0, 0.16, 0.56),
    new THREE.Vector3(0, 0.35, 0.52),
    new THREE.Vector3(0, 0.45, 0.24),
    new THREE.Vector3(0, 0.47, -0.06),
    new THREE.Vector3(0, 0.40, -0.38),
    new THREE.Vector3(0, 0.24, -0.56),
  ]);
  const ccGeo = createTaperedTubeGeometry(ccCurve, 64, 24, (t) => {
    const rostrumTaper = t < 0.12 ? 0.52 + (t / 0.12) * 0.48 : 1.0;
    const genuBump = Math.exp(-Math.pow((t - 0.24) / 0.13, 2)) * 0.048;
    const isthmusDip = Math.exp(-Math.pow((t - 0.72) / 0.11, 2)) * -0.016;
    const spleniumBump = Math.exp(-Math.pow((t - 0.90) / 0.12, 2)) * 0.062;
    return (0.068 + genuBump + isthmusDip + spleniumBump) * rostrumTaper;
  });
  sculptOrganic(
    ccGeo,
    (x, y, z, _u, v) => {
      // Broaden transversely into a graceful flattened white-matter arch with faint longitudinal striae
      const ridge = Math.sin(v * Math.PI * 10) * 0.004;
      const archCurve = -0.055 * Math.pow(x * 3.8, 2);
      return [x * 2.35, y + archCurve + ridge, z];
    },
    (x, y, z) => {
      const topLight = THREE.MathUtils.smoothstep(y, 0.10, 0.50);
      const stria = 0.5 + 0.5 * Math.sin(x * 46 + z * 12);
      return 0.55 + topLight * 0.34 + stria * 0.11;
    },
    '#faf0e2',
    '#b8a38d',
  );
  const ccMesh = addClickableMesh(callosumEntry, ccGeo, callosumMat, new THREE.Vector3(0, 0.52, 0));
  addSurfaceAnchor(callosumEntry, ccMesh, [0.0, 0.52, 0.14]);

  // Septum Pellucidum: smooth rounded double-walled organic membrane (NO sharp ExtrudeGeometry cardboard slab!)
  const septumGeo = new THREE.SphereGeometry(1, 28, 20);
  sculptOrganic(
    septumGeo,
    (ux, uy, uz) => {
      const x = ux * 0.014;
      const zNorm = THREE.MathUtils.clamp(uz, -1, 1);
      const z = 0.16 + zNorm * 0.28;
      // Arched upper contour tucked tightly beneath CC genu/body, tapering softly posteriorly
      const archTop = 0.34 - 0.14 * Math.pow(zNorm - 0.18, 2) + 0.03 * zNorm;
      const archBot = 0.05 + 0.05 * (1 - zNorm * zNorm);
      const yMid = (archTop + archBot) * 0.5;
      const yHalf = Math.max(0.025, (archTop - archBot) * 0.5);
      const edgeTaper = Math.sqrt(Math.max(0.08, 1 - zNorm * zNorm * 0.85));
      const y = yMid + uy * yHalf * edgeTaper;
      return [x, y, z];
    },
    (_x, y) => 0.42 + THREE.MathUtils.smoothstep(y, 0.05, 0.36) * 0.45,
    '#f2e8da',
    '#a9957f',
  );
  addClickableMesh(callosumEntry, septumGeo, septumMat, new THREE.Vector3(0, 0.52, 0));

  // Anterior Commissure: softly arched organic white-matter cord
  const antCommCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, -0.06, 0.24),
    new THREE.Vector3(-0.14, -0.01, 0.31),
    new THREE.Vector3(0.0, 0.00, 0.32),
    new THREE.Vector3(0.14, -0.01, 0.31),
    new THREE.Vector3(0.28, -0.06, 0.24),
  ]);
  const antCommGeo = createTaperedTubeGeometry(antCommCurve, 28, 12, (t) => 0.018 + Math.sin(t * Math.PI) * 0.008);
  sculptOrganic(antCommGeo, (x, y, z) => [x, y, z], (_x, y) => 0.55 + y * 2.5, '#f7ece0', '#bda893');
  addClickableMesh(callosumEntry, antCommGeo, callosumMat, new THREE.Vector3(0, 0.52, 0));

  // =========================================================
  // 13. THALAMUS & EPITHALAMUS (Asymmetric Egg-Shaped Pulvinar, Waisted Bridge, Geniculate Eminences)
  // =========================================================
  const thalamusEntry = registerRegion('thalamus', 'deep');
  const thalamusMat = makeNucleiMaterial('#ffffff', '#dfb0a1', 0.90);

  for (const side of [1, -1] as const) {
    const thalGeo = new THREE.SphereGeometry(1, 42, 32);
    sculptOrganic(
      thalGeo,
      (ux, uy, uz) => {
        // Tapered anteriorly (anterior tubercle), plump rounded posteriorly (pulvinar overhang)
        const postFull = uz < 0 ? 1.0 + Math.abs(uz) * 0.24 : 1.0 - uz * 0.22;
        const medialFlat = side * ux < 0 ? 0.52 : 1.0;
        const undul =
          0.008 * Math.sin(uz * 7.5 + uy * 5.2) +
          0.006 * Math.cos(ux * 9.0 - uz * 6.0);
        // Subtle stria medullaris ridge dorsomedially
        const striaRidge = uy > 0.35 && side * ux < 0.15 ? 0.016 * Math.exp(-Math.pow((side * ux + 0.18) / 0.22, 2)) : 0;
        let x = side * 0.185 + ux * 0.165 * medialFlat * postFull + side * undul;
        let y = 0.035 + uy * 0.150 * (0.95 + (uz < 0 ? 0.10 : -0.06)) + striaRidge + undul;
        let z = -0.08 + uz * 0.255;
        // Slight pulvinar droop overhanging midbrain colliculi
        if (uz < -0.25 && uy < 0.1) {
          y -= (Math.abs(uz) - 0.25) * 0.04;
        }
        return [x, y, z];
      },
      (x, y, z) => {
        const dorsal = THREE.MathUtils.smoothstep(y, -0.14, 0.20);
        const lat = THREE.MathUtils.smoothstep(0.08, 0.32, Math.abs(x));
        const micro = 0.5 + 0.5 * Math.sin(z * 16 + y * 14);
        return 0.36 + dorsal * 0.36 + lat * 0.18 + micro * 0.10;
      },
      '#ddb0a0',
      '#8f5b50',
    );
    const thalMesh = addClickableMesh(
      thalamusEntry,
      thalGeo,
      thalamusMat,
      new THREE.Vector3(side * 0.22, 0.12, 0),
    );
    addSurfaceAnchor(thalamusEntry, thalMesh, [side * 0.30, 0.14, -0.08]);

    // Lateral & Medial Geniculate Bodies (organic knee-shaped relays tucked under pulvinar)
    const lgbGeo = new THREE.SphereGeometry(1, 20, 16);
    sculptOrganic(
      lgbGeo,
      (ux, uy, uz) => [
        side * 0.235 + ux * 0.048,
        -0.088 + uy * 0.038 + uz * 0.012,
        -0.27 + uz * 0.052,
      ],
      (_x, y) => 0.45 + THREE.MathUtils.smoothstep(y, -0.14, -0.04) * 0.45,
      '#d9a896',
      '#824f45',
    );
    addClickableMesh(thalamusEntry, lgbGeo, thalamusMat, new THREE.Vector3(side * 0.22, 0.12, 0));

    const mgbGeo = new THREE.SphereGeometry(1, 18, 14);
    sculptOrganic(
      mgbGeo,
      (ux, uy, uz) => [
        side * 0.158 + ux * 0.040,
        -0.098 + uy * 0.034,
        -0.31 + uz * 0.042,
      ],
      (_x, y) => 0.42 + THREE.MathUtils.smoothstep(y, -0.14, -0.05) * 0.48,
      '#d29e8d',
      '#7a4940',
    );
    addClickableMesh(thalamusEntry, mgbGeo, thalamusMat, new THREE.Vector3(side * 0.22, 0.12, 0));
  }

  // Interthalamic Adhesion (softly waisted organic bridge, NOT a rigid cylinder peg)
  const adhesPts = [
    new THREE.Vector2(0.068, -0.115),
    new THREE.Vector2(0.052, -0.055),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.052, 0.055),
    new THREE.Vector2(0.068, 0.115),
  ];
  const adhesGeo = new THREE.LatheGeometry(adhesPts, 20);
  adhesGeo.rotateZ(Math.PI / 2);
  sculptOrganic(
    adhesGeo,
    (x, y, z) => [x, y + 0.04, z - 0.04],
    (_x, y) => 0.42 + THREE.MathUtils.smoothstep(y, -0.02, 0.09) * 0.45,
    '#d9a696',
    '#8c574b',
  );
  addClickableMesh(thalamusEntry, adhesGeo, thalamusMat, new THREE.Vector3(0, 0.12, 0));

  // Pineal Gland (organic teardrop pinecone with faint midline groove)
  const pinealGeo = new THREE.SphereGeometry(1, 22, 18);
  sculptOrganic(
    pinealGeo,
    (ux, uy, uz) => {
      const taper = uz < 0 ? 1.0 - Math.abs(uz) * 0.35 : 1.0 + uz * 0.10;
      const groove = Math.exp(-(ux * ux) / 0.08) * 0.008;
      return [ux * 0.042 * taper, 0.008 + uy * 0.036 * taper, -0.355 + uz * 0.058 + groove];
    },
    (_x, y) => 0.44 + THREE.MathUtils.smoothstep(y, -0.03, 0.05) * 0.46,
    '#d8aa99',
    '#7d5247',
  );
  addClickableMesh(thalamusEntry, pinealGeo, thalamusMat, new THREE.Vector3(0, 0.12, 0));

  // =========================================================
  // 14. HYPOTHALAMUS, BI-LOBED PITUITARY & MAMMILLARY BODIES (NO ConeGeometry!)
  // =========================================================
  const hypoEntry = registerRegion('hypothalamus', 'deep');
  const hypoMat = makeNucleiMaterial('#ffffff', '#e6a593', 0.85);
  const pitPostMat = makeNucleiMaterial('#e8d4c3', '#f2e4d5', 0.72);
  const hypoExplode = new THREE.Vector3(0, -0.18, 0.36);

  // Organic sculpted hypothalamic wedge / tuber cinereum tapering smoothly into infundibulum
  const hypoBodyGeo = new THREE.SphereGeometry(1, 34, 26);
  sculptOrganic(
    hypoBodyGeo,
    (ux, uy, uz) => {
      // Wide rounded superiorly blending under thalamus, softly concave lateral walls tapering toward infundibulum
      const funnel = uy < 0 ? Math.max(0.32, 1.0 + uy * 0.62) : 1.0 - uy * 0.16;
      const midlineGroove = uy > 0.1 ? Math.exp(-(ux * ux) / 0.14) * 0.022 : 0;
      const antPreoptic = uz > 0.25 ? (uz - 0.25) * 0.04 : 0;
      const x = ux * 0.165 * funnel;
      const y = -0.195 + uy * 0.115 - midlineGroove + antPreoptic * 0.4;
      const z = 0.145 + uz * 0.155 * (0.88 + funnel * 0.16) + antPreoptic;
      return [x, y, z];
    },
    (x, y, z) => {
      const top = THREE.MathUtils.smoothstep(y, -0.32, -0.09);
      const bump = 0.5 + 0.5 * Math.sin(z * 18 + x * 14);
      return 0.35 + top * 0.46 + bump * 0.14;
    },
    '#dc8b74',
    '#874337',
  );
  const hypoBodyMesh = addClickableMesh(hypoEntry, hypoBodyGeo, hypoMat, hypoExplode);
  addSurfaceAnchor(hypoEntry, hypoBodyMesh, [0.0, -0.22, 0.28]);

  // Curved Infundibular Stalk
  const stalkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.275, 0.19),
    new THREE.Vector3(0, -0.365, 0.24),
    new THREE.Vector3(0, -0.445, 0.265),
  ]);
  const stalkGeo = createTaperedTubeGeometry(stalkCurve, 20, 14, (t) => 0.042 - t * 0.017 + Math.sin(t * Math.PI) * 0.004);
  sculptOrganic(stalkGeo, (x, y, z) => [x, y, z], (_x, y) => 0.45 + THREE.MathUtils.smoothstep(y, -0.45, -0.27) * 0.42, '#dca08e', '#8c5347');
  addClickableMesh(hypoEntry, stalkGeo, hypoMat, hypoExplode);

  // Bi-lobed Pituitary: Anterior Adenohypophysis (larger bean-shaped) + Posterior Neurohypophysis (paler)
  const pitAntGeo = new THREE.SphereGeometry(1, 26, 20);
  sculptOrganic(
    pitAntGeo,
    (ux, uy, uz) => {
      const notch = uz < -0.2 ? Math.exp(-(ux * ux) / 0.18) * 0.018 : 0;
      return [ux * 0.088, -0.465 + uy * 0.056, 0.292 + uz * 0.054 + notch];
    },
    (_x, y) => 0.45 + THREE.MathUtils.smoothstep(y, -0.52, -0.41) * 0.45,
    '#d98c79',
    '#82443a',
  );
  addClickableMesh(hypoEntry, pitAntGeo, hypoMat, hypoExplode);

  const pitPostGeo = new THREE.SphereGeometry(1, 22, 16);
  sculptOrganic(
    pitPostGeo,
    (ux, uy, uz) => [ux * 0.056, -0.460 + uy * 0.048, 0.242 + uz * 0.044],
    (_x, y) => 0.48 + THREE.MathUtils.smoothstep(y, -0.51, -0.41) * 0.42,
    '#eedbcc',
    '#a38374',
  );
  addClickableMesh(hypoEntry, pitPostGeo, pitPostMat, hypoExplode);

  // Paired Mammillary Bodies (organic rounded eminences emerging ventrally)
  for (const side of [1, -1] as const) {
    const mamGeo = new THREE.SphereGeometry(1, 20, 16);
    sculptOrganic(
      mamGeo,
      (ux, uy, uz) => [
        side * 0.052 + ux * 0.045,
        -0.292 + uy * 0.040,
        0.045 + uz * 0.044,
      ],
      (_x, y) => 0.40 + THREE.MathUtils.smoothstep(y, -0.34, -0.25) * 0.50,
      '#e4c0b2',
      '#8f5b4e',
    );
    addClickableMesh(hypoEntry, mamGeo, hypoMat, hypoExplode);
  }

  // =========================================================
  // 15. HIPPOCAMPUS, PES DIGITATIONS, DENTATE GYRUS & FORNIX RIBBON
  // =========================================================
  const hippoEntry = registerRegion('hippocampus', 'deep');
  const hippoMat = makeNucleiMaterial('#ffffff', '#e8d09f', 0.92);
  const fornixMat = makeWhiteMatterMaterial('#f6ecda', '#f2e4cc', 0.72);

  for (const side of [1, -1] as const) {
    // Seahorse-shaped Hippocampal Head (Pes Hippocampi) -> Body -> Tail
    const hippoBodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.37, -0.345, 0.22),
      new THREE.Vector3(side * 0.46, -0.315, 0.08),
      new THREE.Vector3(side * 0.495, -0.275, -0.10),
      new THREE.Vector3(side * 0.475, -0.195, -0.30),
      new THREE.Vector3(side * 0.39, -0.025, -0.42),
    ]);
    const hippoGeo = createTaperedTubeGeometry(hippoBodyCurve, 48, 20, (t) => {
      const headSwell = t < 0.28 ? Math.sin((t / 0.28) * Math.PI) * 0.028 : 0;
      const pesDigitation = t < 0.24 ? Math.sin(t * 78) * 0.015 : 0;
      return 0.092 * (1 - 0.54 * t) + headSwell + pesDigitation;
    });
    sculptOrganic(
      hippoGeo,
      (x, y, z, u, v) => {
        // Subtle spiral rib crest mimicking Ammon's horn rolled cortex
        const rib = Math.sin(u * 26 + v * Math.PI * 2) * 0.006;
        return [x + side * rib, y + Math.cos(u * 18) * 0.005, z];
      },
      (_x, y, _z, u) => {
        const ribAO = 0.5 + 0.5 * Math.sin(u * 28);
        return 0.34 + THREE.MathUtils.smoothstep(y, -0.42, 0.02) * 0.44 + ribAO * 0.16;
      },
      '#dfc28a',
      '#84623a',
    );
    const hippoMesh = addClickableMesh(hippoEntry, hippoGeo, hippoMat, new THREE.Vector3(side * 0.46, -0.08, -0.05));
    addSurfaceAnchor(hippoEntry, hippoMesh, [side * 0.54, -0.28, -0.06]);

    // Flattened ivory-white Fimbria & Fornix Arch sweeping from hippocampal tail down to mammillary bodies
    const fornixCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.39, -0.025, -0.42),
      new THREE.Vector3(side * 0.23, 0.18, -0.30),
      new THREE.Vector3(side * 0.068, 0.24, -0.02),
      new THREE.Vector3(side * 0.052, 0.12, 0.16),
      new THREE.Vector3(side * 0.052, -0.08, 0.15),
      new THREE.Vector3(side * 0.052, -0.275, 0.05),
    ]);
    const fornixGeo = createTaperedTubeGeometry(fornixCurve, 44, 14, (t) => 0.038 - t * 0.012);
    sculptOrganic(
      fornixGeo,
      (x, y, z) => [x, y, z],
      (_x, y) => 0.48 + THREE.MathUtils.smoothstep(y, -0.28, 0.26) * 0.42,
      '#f4e7d2',
      '#a89477',
    );
    addClickableMesh(hippoEntry, fornixGeo, fornixMat, new THREE.Vector3(side * 0.46, -0.08, -0.05));

    // Serrated/beaded Dentate Gyrus tucked snugly along hippocampal sulcus
    const dentateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.34, -0.315, 0.14),
      new THREE.Vector3(side * 0.42, -0.275, -0.06),
      new THREE.Vector3(side * 0.415, -0.175, -0.27),
    ]);
    const dentateGeo = createTaperedTubeGeometry(
      dentateCurve,
      28,
      12,
      (t) => 0.026 + Math.sin(t * 52) * 0.008,
    );
    sculptOrganic(dentateGeo, (x, y, z) => [x, y, z], (_x, _y, _z, u) => 0.35 + (0.5 + 0.5 * Math.sin(u * 52)) * 0.5, '#c9a66b', '#6d4e2b');
    addClickableMesh(hippoEntry, dentateGeo, hippoMat, new THREE.Vector3(side * 0.46, -0.08, -0.05));
  }

  // =========================================================
  // 16. AMYGDALA (Sculpted Almond-Shaped Lobulated Nuclear Complex)
  // =========================================================
  const amygEntry = registerRegion('amygdala', 'deep');
  const amygMat = makeNucleiMaterial('#ffffff', '#d89b9d', 0.95);

  for (const side of [1, -1] as const) {
    const amygGeo = new THREE.SphereGeometry(1, 32, 24);
    sculptOrganic(
      amygGeo,
      (ux, uy, uz) => {
        // Tapered almond tip anteriorly, subtle medial/lateral basolateral lobulation crease
        const tipTaper = uz > 0 ? 1.0 - uz * 0.28 : 1.0 + Math.abs(uz) * 0.08;
        const crease = Math.exp(-Math.pow((uy - 0.15) / 0.18, 2)) * 0.012;
        const lobule = 0.008 * Math.sin(ux * 7.2 + uy * 8.4) + 0.006 * Math.cos(uz * 8.0);
        return [
          side * 0.39 + ux * 0.095 * tipTaper - side * crease + side * lobule,
          -0.33 + uy * 0.086 * tipTaper + lobule,
          0.33 + uz * 0.128,
        ];
      },
      (x, y, z) => {
        const top = THREE.MathUtils.smoothstep(y, -0.43, -0.24);
        const nuc = 0.5 + 0.5 * Math.sin(x * 20 + z * 16);
        return 0.34 + top * 0.46 + nuc * 0.14;
      },
      '#c7797e',
      '#71363c',
    );
    const amygMesh = addClickableMesh(
      amygEntry,
      amygGeo,
      amygMat,
      new THREE.Vector3(side * 0.46, -0.20, 0.32),
    );
    addSurfaceAnchor(amygEntry, amygMesh, [side * 0.46, -0.34, 0.42]);
  }

  // =========================================================
  // 17. BASAL GANGLIA (Comma Caudate + Concave-Medial Lentiform Putamen + Wedge Pallidus + NAcc)
  // =========================================================
  const basalEntry = registerRegion('basal_ganglia', 'deep');
  const basalMat = makeNucleiMaterial('#ffffff', '#9dbcd1', 0.90);
  const pallidusMat = makeNucleiMaterial('#ffffff', '#cbd6df', 0.78);
  const bgExplode = (side: 1 | -1) => new THREE.Vector3(side * 0.42, 0.16, 0.22);

  for (const side of [1, -1] as const) {
    // Sculpted comma-shaped Caudate Nucleus wrapping around the thalamus
    const caudateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.23, 0.06, 0.43),
      new THREE.Vector3(side * 0.255, 0.245, 0.25),
      new THREE.Vector3(side * 0.285, 0.285, -0.05),
      new THREE.Vector3(side * 0.33, 0.175, -0.34),
      new THREE.Vector3(side * 0.385, -0.045, -0.37),
      new THREE.Vector3(side * 0.40, -0.23, 0.20),
    ]);
    const caudateGeo = createTaperedTubeGeometry(caudateCurve, 52, 18, (t) => {
      const headBulge = t < 0.24 ? Math.sin((t / 0.24) * Math.PI) * 0.032 : 0;
      return 0.088 * (1 - 0.74 * t) + headBulge;
    });
    sculptOrganic(
      caudateGeo,
      (x, y, z, u) => [x + side * (Math.sin(u * 22) * 0.005), y, z],
      (_x, y) => 0.36 + THREE.MathUtils.smoothstep(y, -0.24, 0.32) * 0.50,
      '#8bb0cb',
      '#47657d',
    );
    addClickableMesh(basalEntry, caudateGeo, basalMat, bgExplode(side));

    // Putamen: true convex-lateral, flat-medial lentiform shell with subtle vertical striatal bridges
    const putamenGeo = new THREE.SphereGeometry(1, 38, 28);
    sculptOrganic(
      putamenGeo,
      (ux, uy, uz) => {
        const isMedial = side * ux < 0;
        const shellThick = isMedial ? 0.048 : 0.135;
        const bridgeFurrow = !isMedial ? Math.sin(uz * 18 + uy * 4) * 0.007 : 0;
        const antTaper = uz > 0 ? 1.0 + uz * 0.08 : 1.0 - Math.abs(uz) * 0.18;
        return [
          side * 0.405 + ux * shellThick + side * bridgeFurrow,
          0.025 + uy * 0.178 * antTaper,
          0.075 + uz * 0.248,
        ];
      },
      (x, y, z) => {
        const top = THREE.MathUtils.smoothstep(y, -0.18, 0.22);
        const ridge = 0.5 + 0.5 * Math.sin(z * 18 + x * 6);
        return 0.34 + top * 0.44 + ridge * 0.16;
      },
      '#89adc8',
      '#436078',
    );
    const putamenMesh = addClickableMesh(basalEntry, putamenGeo, basalMat, bgExplode(side));
    addSurfaceAnchor(basalEntry, putamenMesh, [side * 0.50, 0.06, 0.14]);

    // Globus Pallidus: flattened triangular-wedge nestled inside Putamen medial wall
    const gpGeo = new THREE.SphereGeometry(1, 28, 22);
    sculptOrganic(
      gpGeo,
      (ux, uy, uz) => {
        const medialPoint = side * ux < 0 ? 0.095 : 0.046;
        const wedge = side * ux < 0 ? Math.max(0.55, 1.0 - Math.abs(ux) * 0.42) : 1.0;
        return [
          side * 0.325 + ux * medialPoint,
          0.005 + uy * 0.118 * wedge,
          0.065 + uz * 0.155 * wedge,
        ];
      },
      (_x, y) => 0.42 + THREE.MathUtils.smoothstep(y, -0.14, 0.14) * 0.46,
      '#baccd8',
      '#6c8191',
    );
    addClickableMesh(basalEntry, gpGeo, pallidusMat, bgExplode(side));

    // Nucleus Accumbens: softly blended teardrop bridging ventral caudate head & putamen
    const naccGeo = new THREE.SphereGeometry(1, 22, 18);
    sculptOrganic(
      naccGeo,
      (ux, uy, uz) => [
        side * 0.235 + ux * 0.078,
        -0.135 + uy * 0.066,
        0.41 + uz * 0.086,
      ],
      (_x, y) => 0.38 + THREE.MathUtils.smoothstep(y, -0.21, -0.06) * 0.48,
      '#7ea4bf',
      '#3e5a72',
    );
    addClickableMesh(basalEntry, naccGeo, basalMat, bgExplode(side));
  }

  // =========================================================
  // 18. MIDBRAIN (Sculpted Cerebral Peduncles, Interpeduncular Fossa, Colliculi, Curved CN III)
  // =========================================================
  const midbrainEntry = registerRegion('midbrain', 'deep');
  const midbrainMat = makeWhiteMatterMaterial('#ffffff', '#ecd9c3', 0.82);
  const midbrainExplode = new THREE.Vector3(0, -0.32, -0.06);

  const midbrainCoreGeo = new THREE.SphereGeometry(1, 36, 26);
  sculptOrganic(
    midbrainCoreGeo,
    (ux, uy, uz) => {
      // Sculpted anterior interpeduncular indentation & rounded dorsal tectum
      const interped = uz > 0.25 ? Math.exp(-(ux * ux) / 0.16) * 0.045 : 0;
      const waist = 1.0 - 0.12 * uy * uy;
      const x = ux * 0.205 * waist;
      const y = -0.155 + uy * 0.175;
      const z = -0.215 + uz * 0.165 - interped;
      return [x, y, z];
    },
    (x, y, z) => {
      const ant = THREE.MathUtils.smoothstep(-0.36, -0.06, z);
      const fiber = 0.5 + 0.5 * Math.sin(x * 36);
      return 0.40 + ant * 0.28 + THREE.MathUtils.smoothstep(y, -0.32, 0.0) * 0.18 + fiber * 0.12;
    },
    '#ecdac6',
    '#9d836b',
  );
  addClickableMesh(midbrainEntry, midbrainCoreGeo, midbrainMat, midbrainExplode);

  for (const side of [1, -1] as const) {
    // Cerebral Peduncles (Crus cerebri) with longitudinal corticospinal fiber ridges
    const peduncleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.075, -0.32, -0.145),
      new THREE.Vector3(side * 0.135, -0.16, -0.105),
      new THREE.Vector3(side * 0.175, -0.015, -0.06),
    ]);
    const pedGeo = createTaperedTubeGeometry(peduncleCurve, 24, 16, (t) => 0.082 + t * 0.022);
    sculptOrganic(
      pedGeo,
      (x, y, z, _u, v) => [x + side * Math.sin(v * Math.PI * 8) * 0.004, y, z],
      (_x, y, _z, _u, v) => 0.42 + THREE.MathUtils.smoothstep(y, -0.32, 0.0) * 0.35 + (0.5 + 0.5 * Math.sin(v * Math.PI * 8)) * 0.14,
      '#efdcca',
      '#9e846b',
    );
    const pedMesh = addClickableMesh(midbrainEntry, pedGeo, midbrainMat, midbrainExplode);
    addSurfaceAnchor(midbrainEntry, pedMesh, [side * 0.16, -0.16, -0.06]);

    // Superior & Inferior Colliculi (organic blended mounds on dorsal tectum)
    const supCollGeo = new THREE.SphereGeometry(1, 20, 16);
    sculptOrganic(
      supCollGeo,
      (ux, uy, uz) => [side * 0.056 + ux * 0.054, -0.118 + uy * 0.044, -0.348 + uz * 0.046],
      (_x, y) => 0.44 + THREE.MathUtils.smoothstep(y, -0.17, -0.07) * 0.44,
      '#e9d5be',
      '#967c65',
    );
    addClickableMesh(midbrainEntry, supCollGeo, midbrainMat, midbrainExplode);

    const infCollGeo = new THREE.SphereGeometry(1, 18, 14);
    sculptOrganic(
      infCollGeo,
      (ux, uy, uz) => [side * 0.052 + ux * 0.046, -0.212 + uy * 0.038, -0.362 + uz * 0.042],
      (_x, y) => 0.42 + THREE.MathUtils.smoothstep(y, -0.26, -0.17) * 0.44,
      '#e3ceb6',
      '#8f755f',
    );
    addClickableMesh(midbrainEntry, infCollGeo, midbrainMat, midbrainExplode);

    // Curved Oculomotor Nerve rootlet (CN III)
    const cn3Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.036, -0.245, -0.085),
        new THREE.Vector3(side * 0.062, -0.258, -0.025),
        new THREE.Vector3(side * 0.084, -0.278, 0.038),
      ],
      0.015,
      0.008,
    );
    sculptOrganic(cn3Geo, (x, y, z) => [x, y, z], () => 0.72, '#f2e4d3', '#a6917b');
    addClickableMesh(midbrainEntry, cn3Geo, midbrainMat, midbrainExplode);
  }

  // =========================================================
  // 19. PONS (Horseshoe Basilar Pons, Deep Basilar Sulcus, Transverse Fibers, Curved CN V-VIII)
  // =========================================================
  const ponsEntry = registerRegion('pons', 'deep');
  const ponsMat = makeWhiteMatterMaterial('#ffffff', '#f0dec9', 0.90);
  const ponsExplode = new THREE.Vector3(0, -0.48, -0.08);

  const ponsGeo = new THREE.SphereGeometry(1, 48, 36);
  sculptOrganic(
    ponsGeo,
    (ux, uy, uz) => {
      const px = ux * 0.258;
      const py = uy * 0.198;
      let pz = uz * 0.214;
      // Authentic transverse pontocerebellar striations wrapping laterally
      const stria = Math.sin(py * 76) * 0.007 * (uz > -0.2 ? 1 : 0.35);
      // Distinct midline basilar sulcus for the basilar artery
      const basilarGroove = uz > 0 ? Math.exp(-(px * px) / 0.0038) * 0.028 * Math.sqrt(Math.max(0, 1 - uy * uy)) : 0;
      pz += stria - basilarGroove;
      // Flatten dorsal floor of 4th ventricle slightly
      if (uz < -0.25) pz = Math.max(pz, -0.175);
      return [px, -0.46 + py, -0.14 + pz];
    },
    (x, y, z) => {
      const grooveAO = z > -0.10 ? 1 - Math.exp(-(x * x) / 0.0042) * 0.34 : 0.72;
      const stria = 0.5 + 0.5 * Math.sin(y * 76);
      return THREE.MathUtils.clamp((0.46 + stria * 0.20 + THREE.MathUtils.smoothstep(-0.34, 0.06, z) * 0.22) * grooveAO, 0, 1);
    },
    '#f2e2cf',
    '#9a8068',
  );
  const ponsMesh = addClickableMesh(ponsEntry, ponsGeo, ponsMat, ponsExplode);
  addSurfaceAnchor(ponsEntry, ponsMesh, [0.0, -0.46, 0.07]);

  for (const side of [1, -1] as const) {
    // Middle Cerebellar Peduncles curving organically into Cerebellum
    const mcpCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, -0.46, -0.17),
      new THREE.Vector3(side * 0.29, -0.50, -0.37),
      new THREE.Vector3(side * 0.36, -0.55, -0.59),
    ]);
    const mcpGeo = createTaperedTubeGeometry(mcpCurve, 22, 16, (t) => 0.082 - t * 0.018);
    sculptOrganic(mcpGeo, (x, y, z) => [x, y, z], (_x, y) => 0.45 + THREE.MathUtils.smoothstep(y, -0.60, -0.40) * 0.42, '#eedcc7', '#997f68');
    addClickableMesh(ponsEntry, mcpGeo, ponsMat, ponsExplode);

    // Curved Trigeminal Nerve Root (CN V)
    const cn5Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.20, -0.44, -0.095),
        new THREE.Vector3(side * 0.285, -0.445, -0.045),
        new THREE.Vector3(side * 0.335, -0.462, 0.025),
      ],
      0.028,
      0.016,
    );
    sculptOrganic(cn5Geo, (x, y, z) => [x, y, z], () => 0.72, '#f2e4d3', '#a6917b');
    addClickableMesh(ponsEntry, cn5Geo, ponsMat, ponsExplode);

    // Curved Facial & Vestibulocochlear rootlets (CN VII / VIII)
    const cn78Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.14, -0.595, -0.19),
        new THREE.Vector3(side * 0.205, -0.605, -0.155),
        new THREE.Vector3(side * 0.255, -0.625, -0.105),
      ],
      0.015,
      0.008,
    );
    sculptOrganic(cn78Geo, (x, y, z) => [x, y, z], () => 0.68, '#f0e2d1', '#a08a74');
    addClickableMesh(ponsEntry, cn78Geo, ponsMat, ponsExplode);

    // Curved Abducens stub (CN VI)
    const cn6Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.046, -0.612, -0.125),
        new THREE.Vector3(side * 0.058, -0.618, -0.068),
        new THREE.Vector3(side * 0.068, -0.628, -0.018),
      ],
      0.010,
      0.006,
    );
    sculptOrganic(cn6Geo, (x, y, z) => [x, y, z], () => 0.70, '#f0e2d1', '#a08a74');
    addClickableMesh(ponsEntry, cn6Geo, ponsMat, ponsExplode);
  }

  // =========================================================
  // 20. MEDULLA OBLONGATA (Sculpted Anterior Median Fissure, Pyramids, Olives, Curved CN IX/X/XII)
  // =========================================================
  const medullaEntry = registerRegion('medulla', 'deep');
  const medullaMat = makeWhiteMatterMaterial('#ffffff', '#e6d3bd', 0.86);
  const medullaExplode = new THREE.Vector3(0, -0.66, -0.10);

  const medullaPoints = [
    new THREE.Vector2(0.01, -0.56),
    new THREE.Vector2(0.098, -0.54),
    new THREE.Vector2(0.114, -0.36),
    new THREE.Vector2(0.136, -0.16),
    new THREE.Vector2(0.156, 0.02),
    new THREE.Vector2(0.02, 0.06),
  ];
  const medullaColumnGeo = new THREE.LatheGeometry(medullaPoints, 40);
  medullaColumnGeo.rotateX(0.24);
  sculptOrganic(
    medullaColumnGeo,
    (x, y, z) => {
      // Anterior median fissure + subtle posterolateral dorsal column grooves
      const antFissure = z > 0.01 ? Math.exp(-(x * x) / 0.0012) * 0.020 : 0;
      const postFissure = z < -0.01 ? Math.exp(-(x * x) / 0.0018) * 0.014 : 0;
      return [x, -0.62 + y, -0.30 + z - antFissure + postFissure];
    },
    (x, y, z) => {
      const antAO = z > -0.29 ? 1 - Math.exp(-(x * x) / 0.0018) * 0.36 : 0.78;
      const top = THREE.MathUtils.smoothstep(-1.16, -0.58, y);
      return THREE.MathUtils.clamp((0.46 + top * 0.36) * antAO, 0, 1);
    },
    '#e9d8c3',
    '#917760',
  );
  addClickableMesh(medullaEntry, medullaColumnGeo, medullaMat, medullaExplode);

  for (const side of [1, -1] as const) {
    // Sculpted Medullary Pyramids tapering smoothly toward pyramidal decussation
    const pyrCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.052, -0.65, -0.175),
      new THREE.Vector3(side * 0.048, -0.82, -0.215),
      new THREE.Vector3(side * 0.032, -1.00, -0.265),
    ]);
    const pyrGeo = createTaperedTubeGeometry(pyrCurve, 22, 14, (t) => 0.048 * (1 - 0.34 * t));
    sculptOrganic(pyrGeo, (x, y, z) => [x, y, z], (_x, y) => 0.50 + THREE.MathUtils.smoothstep(-1.02, -0.64, y) * 0.38, '#ecdbc6', '#987e67');
    const pyrMesh = addClickableMesh(medullaEntry, pyrGeo, medullaMat, medullaExplode);
    addSurfaceAnchor(medullaEntry, pyrMesh, [side * 0.056, -0.82, -0.18]);

    // Olivary Bodies nestled organically in lateral groove
    const oliveGeo = new THREE.SphereGeometry(1, 22, 16);
    sculptOrganic(
      oliveGeo,
      (ux, uy, uz) => [
        side * 0.106 + ux * 0.040,
        -0.75 + uy * 0.072,
        -0.258 + uz * 0.044,
      ],
      (_x, y) => 0.45 + THREE.MathUtils.smoothstep(y, -0.83, -0.67) * 0.42,
      '#e7d4be',
      '#8f765f',
    );
    addClickableMesh(medullaEntry, oliveGeo, medullaMat, medullaExplode);

    // Curved Glossopharyngeal / Vagus rootlet complex (CN IX / X)
    const cn10Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.125, -0.755, -0.265),
        new THREE.Vector3(side * 0.185, -0.772, -0.255),
        new THREE.Vector3(side * 0.235, -0.798, -0.228),
      ],
      0.014,
      0.007,
    );
    sculptOrganic(cn10Geo, (x, y, z) => [x, y, z], () => 0.68, '#f0e2d1', '#a08a74');
    addClickableMesh(medullaEntry, cn10Geo, medullaMat, medullaExplode);

    // Curved Hypoglossal rootlet (CN XII)
    const cn12Geo = makeCurvedNerveRoot(
      [
        new THREE.Vector3(side * 0.072, -0.825, -0.215),
        new THREE.Vector3(side * 0.118, -0.842, -0.180),
        new THREE.Vector3(side * 0.156, -0.864, -0.135),
      ],
      0.011,
      0.006,
    );
    sculptOrganic(cn12Geo, (x, y, z) => [x, y, z], () => 0.68, '#f0e2d1', '#a08a74');
    addClickableMesh(medullaEntry, cn12Geo, medullaMat, medullaExplode);
  }

  // =========================================================
  // STUDIO ANATOMICAL GROUNDING PEDESTAL & CONTACT SHADOW
  // =========================================================
  const pedestalY = -1.42;
  const shadowGeo = new THREE.PlaneGeometry(4.8, 4.8);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, pedestalY + 0.018, 0);
  rootGroup.add(shadowPlane);

  const ringDiscGeo = new THREE.CylinderGeometry(1.55, 1.62, 0.032, 64);
  const ringDiscMat = new THREE.MeshStandardMaterial({
    map: textures.pedestalRingMap,
    roughness: 0.45,
    metalness: 0.65,
  });
  const ringDisc = new THREE.Mesh(ringDiscGeo, ringDiscMat);
  ringDisc.position.set(0, pedestalY, 0);
  ringDisc.receiveShadow = true;
  rootGroup.add(ringDisc);

  const trimRingGeo = new THREE.TorusGeometry(1.56, 0.014, 14, 72);
  trimRingGeo.rotateX(Math.PI / 2);
  const trimRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38bdf8'),
    roughness: 0.25,
    metalness: 0.85,
    emissive: new THREE.Color('#0c4a6e'),
    emissiveIntensity: 0.4,
  });
  const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
  trimRing.position.set(0, pedestalY + 0.016, 0);
  rootGroup.add(trimRing);

  disposableGeometries.push(shadowGeo, ringDiscGeo, trimRingGeo);
  disposableMaterials.push(shadowMat, ringDiscMat, trimRingMat);

  for (const r of BRAIN_REGIONS) {
    if (!entries.has(r.id)) {
      console.warn(`Missing 3D geometry for region: ${r.id}`);
    }
  }

  return {
    rootGroup,
    brainPivot,
    entries,
    clickableMeshes,
    dispose: () => {
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
    },
  };
}
