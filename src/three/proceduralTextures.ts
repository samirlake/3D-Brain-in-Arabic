import * as THREE from 'three';

export interface BrainTextureSet {
  cortexBumpMap: THREE.CanvasTexture;
  cortexNormalMap: THREE.CanvasTexture;
  cortexAlbedoDetailMap: THREE.CanvasTexture;
  cortexRoughnessMap: THREE.CanvasTexture;
  cerebellumAlbedoMap: THREE.CanvasTexture;
  foliaBumpMap: THREE.CanvasTexture;
  foliaNormalMap: THREE.CanvasTexture;
  deepTissueBumpMap: THREE.CanvasTexture;
  deepTissueNormalMap: THREE.CanvasTexture;
  whiteMatterAlbedoMap: THREE.CanvasTexture;
  nucleiNormalMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  pedestalRingMap: THREE.CanvasTexture;
  dispose: () => void;
}

function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise2d(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function drawBranchingVessel(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  angle: number,
  length: number,
  width: number,
  depth: number,
  seed: number,
  color: string,
) {
  if (depth <= 0 || length < 5) return;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, startY);

  const steps = 6;
  let cx = startX;
  let cy = startY;
  let curAngle = angle;
  for (let s = 1; s <= steps; s++) {
    curAngle += (hash2d(seed + s * 3.1, depth * 7.3) - 0.5) * 0.42;
    cx += Math.cos(curAngle) * (length / steps);
    cy += Math.sin(curAngle) * (length / steps);
    ctx.lineTo(cx, cy);
  }
  ctx.stroke();

  if (depth > 1) {
    const branchAngle = curAngle + (hash2d(seed * 2.1, depth) > 0.5 ? 0.54 : -0.54);
    drawBranchingVessel(ctx, cx, cy, curAngle + 0.12, length * 0.68, width * 0.68, depth - 1, seed + 11.7, color);
    drawBranchingVessel(ctx, cx, cy, branchAngle, length * 0.58, width * 0.62, depth - 1, seed + 23.4, color);
  }
}

function buildNormalMapFromHeight(
  heightField: Float32Array,
  size: number,
  strength: number,
  normalCanvas: HTMLCanvasElement,
) {
  const ctx = normalCanvas.getContext('2d')!;
  const out = ctx.createImageData(size, size);
  const d = out.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Seamless 3x3 Sobel operator for crisp per-texel gyral/sulcal & vessel relief
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(0, Math.min(255, Math.round((-dx * invLen * 0.5 + 0.5) * 255)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round((dy * invLen * 0.5 + 0.5) * 255)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round((dz * invLen * 0.5 + 0.5) * 255)));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}

// Exposure-normalizes a cropped canvas patch so blended cortical islands never create dark/bright blotches
function normalizePatchBrightness(
  ctx: CanvasRenderingContext2D,
  pw: number,
  ph: number,
  targetMeanR: number,
  targetMeanG: number,
  targetMeanB: number,
) {
  const imgData = ctx.getImageData(0, 0, pw, ph);
  const data = imgData.data;
  const pxCount = pw * ph;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (let i = 0; i < data.length; i += 4) {
    sumR += data[i];
    sumG += data[i + 1];
    sumB += data[i + 2];
  }
  const avgR = sumR / pxCount || 1;
  const avgG = sumG / pxCount || 1;
  const avgB = sumB / pxCount || 1;

  // Blend 75% toward target mean so each patch retains subtle organic variation without blotching
  const gainR = 1 + (targetMeanR / avgR - 1) * 0.75;
  const gainG = 1 + (targetMeanG / avgG - 1) * 0.75;
  const gainB = 1 + (targetMeanB / avgB - 1) * 0.75;

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.max(0, Math.min(255, Math.round(data[i] * gainR)));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(data[i + 1] * gainG)));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(data[i + 2] * gainB)));
  }
  ctx.putImageData(imgData, 0, 0);
}

// Seamless 3x3 unsharp mask + contrast/saturation polish for razor-sharp gyri, sulci & vessels
function sharpenAndPolishAlbedo(
  srcData: ImageData,
  size: number,
  amount: number,
  contrast: number,
  satBoost: number,
): Float32Array {
  const d = srcData.data;
  const copy = new Uint8ClampedArray(d);
  const lumHeight = new Float32Array(size * size);

  const pxOffset = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return (wy * size + wx) * 4;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const t = pxOffset(x, y - 1);
      const b = pxOffset(x, y + 1);
      const l = pxOffset(x - 1, y);
      const r = pxOffset(x + 1, y);

      let rr = copy[i] + amount * (copy[i] - 0.25 * (copy[t] + copy[b] + copy[l] + copy[r]));
      let gg = copy[i + 1] + amount * (copy[i + 1] - 0.25 * (copy[t + 1] + copy[b + 1] + copy[l + 1] + copy[r + 1]));
      let bb = copy[i + 2] + amount * (copy[i + 2] - 0.25 * (copy[t + 2] + copy[b + 2] + copy[l + 2] + copy[r + 2]));

      // Gentle S-curve contrast around cortical midtone so sulci stay deep and crowns crisp
      rr = (rr - 132) * contrast + 140;
      gg = (gg - 104) * contrast + 112;
      bb = (bb - 92) * contrast + 100;

      // Boost saturation slightly so red arteries & blue veins pop vividly against pink cortex
      const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
      rr = lum + (rr - lum) * satBoost;
      gg = lum + (gg - lum) * satBoost;
      bb = lum + (bb - lum) * satBoost;

      const fr = Math.max(0, Math.min(255, Math.round(rr)));
      const fg = Math.max(0, Math.min(255, Math.round(gg)));
      const fb = Math.max(0, Math.min(255, Math.round(bb)));

      d[i] = fr;
      d[i + 1] = fg;
      d[i + 2] = fb;
      d[i + 3] = 255;

      // Normalized luminance height for bump & tangent-space normal map
      const normLum = (0.299 * fr + 0.587 * fg + 0.114 * fb) / 255;
      lumHeight[y * size + x] = Math.max(0, Math.min(1, (normLum - 0.12) * 1.38));
    }
  }

  return lumHeight;
}

// Synthesizes a sharp, high-contrast seamless cortical texture directly from the sharpest interior islands
// of the user-uploaded GLTF brain atlas (avoiding Voronoi streaks, dark blotches, and excessive blur).
function synthesizeSeamlessFromAtlas(
  img: HTMLImageElement,
  albedoCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  normalCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement,
  cerebellumCanvas: HTMLCanvasElement,
  foliaCanvas: HTMLCanvasElement,
  foliaNormalCanvas: HTMLCanvasElement,
) {
  const size = albedoCanvas.width;
  const ctx = albedoCanvas.getContext('2d')!;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  // Sharpest clean cortical UV islands (no border noise or stretched Voronoi triangles)
  const corticalPatches = [
    { sx: 0.03, sy: 0.03, sw: 0.21, sh: 0.21 }, // Top-left dorsal gyri + vivid red/blue vessels
    { sx: 0.27, sy: 0.03, sw: 0.19, sh: 0.25 }, // Top-center lateral gyri + deep sulci
    { sx: 0.26, sy: 0.33, sw: 0.15, sh: 0.20 }, // Center crisp vascularized gyri
    { sx: 0.48, sy: 0.02, sw: 0.14, sh: 0.16 }, // Top-right-mid sharp convolutions + vessels
  ];

  // Pre-normalize each patch at near-native pixel resolution once (fast & prevents muddy multi-blending)
  const patchPx = 384;
  const normPatches: HTMLCanvasElement[] = corticalPatches.map((patch) => {
    const pc = document.createElement('canvas');
    pc.width = patchPx;
    pc.height = patchPx;
    const pCtx = pc.getContext('2d')!;
    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(img, patch.sx * w, patch.sy * h, patch.sw * w, patch.sh * h, 0, 0, patchPx, patchPx);
    normalizePatchBrightness(pCtx, patchPx, patchPx, 166, 128, 112);

    // Tight radial feather (opaque core up to 62%, crisp blend to 100%) so interior convolutions stay razor sharp
    pCtx.globalCompositeOperation = 'destination-in';
    const maskGrad = pCtx.createRadialGradient(
      patchPx * 0.5,
      patchPx * 0.5,
      patchPx * 0.26,
      patchPx * 0.5,
      patchPx * 0.5,
      patchPx * 0.5,
    );
    maskGrad.addColorStop(0, 'rgba(255,255,255,1)');
    maskGrad.addColorStop(0.62, 'rgba(255,255,255,1)');
    maskGrad.addColorStop(0.86, 'rgba(255,255,255,0.68)');
    maskGrad.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = maskGrad;
    pCtx.fillRect(0, 0, patchPx, patchPx);
    pCtx.globalCompositeOperation = 'source-over';
    return pc;
  });

  // Base fill matched to normalized cortical midtone
  ctx.fillStyle = '#a68070';
  ctx.fillRect(0, 0, size, size);

  // Tile a clean 3x3 base layer + 5 offset seam-covering patches (14 total vs 22 blurry rotated layers)
  // Using right-angle/small tilts preserves crisp native pixel sampling and sharp blood vessels!
  const tileSize = Math.round(size * 0.44);
  const stampWrapped = (pc: HTMLCanvasElement, destX: number, destY: number, drawSize: number, rot: number, flipX: boolean) => {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const cx = destX + ox * size;
        const cy = destY + oy * size;
        if (cx + drawSize < 0 || cx - drawSize > size || cy + drawSize < 0 || cy - drawSize > size) continue;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(pc, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
        ctx.restore();
      }
    }
  };

  // Layer 1: Even 3x3 seamless coverage
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      const pc = normPatches[idx % normPatches.length];
      const cx = (col + 0.5) * (size / 3);
      const cy = (row + 0.5) * (size / 3);
      const rot = (idx % 4) * (Math.PI * 0.5) + (hash2d(idx * 2.1, 3.7) - 0.5) * 0.22;
      stampWrapped(pc, cx, cy, tileSize * 1.18, rot, idx % 2 === 1);
    }
  }
  // Layer 2: Staggered seam breakers at grid intersections
  const staggerOffsets: Array<[number, number, number]> = [
    [0.0, 0.0, 0],
    [0.33, 0.33, 1],
    [0.67, 0.33, 2],
    [0.33, 0.67, 3],
    [0.67, 0.67, 0],
  ];
  for (let i = 0; i < staggerOffsets.length; i++) {
    const [fx, fy, pIdx] = staggerOffsets[i];
    const rot = ((i + 1) % 4) * (Math.PI * 0.5) + (hash2d(i * 4.7, 1.3) - 0.5) * 0.18;
    stampWrapped(normPatches[pIdx], fx * size, fy * size, tileSize * 0.96, rot, i % 2 === 0);
  }

  // Sharpen & polish albedo, and extract high-contrast heightfield
  const srcData = ctx.getImageData(0, 0, size, size);
  const lumHeight = sharpenAndPolishAlbedo(srcData, size, 1.35, 1.28, 1.22);
  ctx.putImageData(srcData, 0, 0);

  // Derive bump & organic matte-to-satin roughness maps (direct 0.48..0.88 range for roughness: 1.0)
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpData = bumpCtx.createImageData(size, size);
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughData = roughCtx.createImageData(size, size);

  for (let i = 0; i < size * size; i++) {
    const hv = lumHeight[i];
    const bVal = Math.max(0, Math.min(255, Math.round(hv * 255)));
    // Moist satin on gyral crowns (~0.48), velvety matte inside dark sulci (~0.88)
    const rVal = Math.max(122, Math.min(226, Math.round((0.88 - hv * 0.40) * 255)));
    const p = i * 4;
    bumpData.data[p] = bVal;
    bumpData.data[p + 1] = bVal;
    bumpData.data[p + 2] = bVal;
    bumpData.data[p + 3] = 255;

    roughData.data[p] = rVal;
    roughData.data[p + 1] = rVal;
    roughData.data[p + 2] = rVal;
    roughData.data[p + 3] = 255;
  }
  bumpCtx.putImageData(bumpData, 0, 0);
  roughCtx.putImageData(roughData, 0, 0);

  // Build true tangent-space normal map from crisp heightfield (far sharper than bumpMap alone!)
  buildNormalMapFromHeight(lumHeight, size, 2.25, normalCanvas);

  // Synthesize crisp seamless Cerebellar Albedo + Folia Bump + Folia Normal Map
  const cbSize = cerebellumCanvas.width;
  const cbCtx = cerebellumCanvas.getContext('2d')!;
  const cbPatch = document.createElement('canvas');
  cbPatch.width = 256;
  cbPatch.height = 256;
  const cpCtx = cbPatch.getContext('2d')!;
  cpCtx.drawImage(img, 0.03 * w, 0.39 * h, 0.16 * w, 0.17 * h, 0, 0, 256, 256);
  normalizePatchBrightness(cpCtx, 256, 256, 162, 124, 110);
  cpCtx.globalCompositeOperation = 'destination-in';
  const cbMask = cpCtx.createRadialGradient(128, 128, 64, 128, 128, 128);
  cbMask.addColorStop(0, 'rgba(255,255,255,1)');
  cbMask.addColorStop(0.68, 'rgba(255,255,255,0.96)');
  cbMask.addColorStop(1, 'rgba(255,255,255,0)');
  cpCtx.fillStyle = cbMask;
  cpCtx.fillRect(0, 0, 256, 256);
  cpCtx.globalCompositeOperation = 'source-over';

  cbCtx.fillStyle = '#a27c6e';
  cbCtx.fillRect(0, 0, cbSize, cbSize);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = (col + 0.5) * (cbSize / 2);
      const cy = (row + 0.5) * (cbSize / 2);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          cbCtx.drawImage(cbPatch, cx + ox * cbSize - 170, cy + oy * cbSize - 170, 340, 340);
        }
      }
    }
  }
  const cbImg = cbCtx.getImageData(0, 0, cbSize, cbSize);
  const cbBaseHeight = sharpenAndPolishAlbedo(cbImg, cbSize, 1.1, 1.22, 1.15);

  const folCtx = foliaCanvas.getContext('2d')!;
  const folImg = folCtx.createImageData(cbSize, cbSize);
  const cbHeight = new Float32Array(cbSize * cbSize);

  for (let y = 0; y < cbSize; y++) {
    for (let x = 0; x < cbSize; x++) {
      const i = y * cbSize + x;
      const idx = i * 4;
      const wave = Math.sin((x / cbSize) * Math.PI * 4) * 0.008;
      const band = Math.pow(Math.abs(Math.sin((y / cbSize + wave) * Math.PI * 52)), 0.58);
      // Carve subtle folia shading right into the cerebellar albedo too for instant readability
      const foliaShade = 0.72 + band * 0.36;
      cbImg.data[idx] = Math.max(0, Math.min(255, Math.round(cbImg.data[idx] * foliaShade)));
      cbImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(cbImg.data[idx + 1] * foliaShade)));
      cbImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(cbImg.data[idx + 2] * foliaShade)));

      const hVal = Math.max(0, Math.min(1, cbBaseHeight[i] * 0.42 + band * 0.62));
      cbHeight[i] = hVal;
      const bVal = Math.round(hVal * 255);
      folImg.data[idx] = bVal;
      folImg.data[idx + 1] = bVal;
      folImg.data[idx + 2] = bVal;
      folImg.data[idx + 3] = 255;
    }
  }
  cbCtx.putImageData(cbImg, 0, 0);
  folCtx.putImageData(folImg, 0, 0);
  buildNormalMapFromHeight(cbHeight, cbSize, 2.0, foliaNormalCanvas);
}

function populateProceduralFallback(
  albedoCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement,
  foliaCanvas: HTMLCanvasElement,
) {
  const size = albedoCanvas.width;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(size, size);
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(size, size);
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;

      const n1 = smoothNoise2d(u * 22, v * 22);
      const n2 = smoothNoise2d(u * 56 + 4.2, v * 56 + 8.7);
      const n3 = smoothNoise2d(u * 130 + 11.3, v * 130 + 2.9);

      const bumpVal = Math.max(0, Math.min(255, Math.round((0.42 * n1 + 0.35 * n2 + 0.23 * n3) * 255)));
      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      const tone = 240 + Math.round((n1 - 0.5) * 14 + (n2 - 0.5) * 10);
      albedoImg.data[idx] = Math.min(255, tone + 4);
      albedoImg.data[idx + 1] = Math.min(255, tone - 2);
      albedoImg.data[idx + 2] = Math.min(255, tone - 4);
      albedoImg.data[idx + 3] = 255;

      const roughVal = Math.max(92, Math.min(212, Math.round(140 + (n1 - 0.5) * 44 + (n3 - 0.5) * 28)));
      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  bumpCtx.putImageData(bumpImg, 0, 0);
  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  for (let i = 0; i < 24; i++) {
    const sx = hash2d(i * 3.1, 1.7) * size;
    const sy = hash2d(i * 7.4, 5.2) * size;
    const ang = hash2d(i * 2.9, 9.1) * Math.PI * 2;
    drawBranchingVessel(albedoCtx, sx, sy, ang, 76, 1.8, 3, i * 19.3, 'rgba(176, 40, 50, 0.22)');
  }
  for (let i = 0; i < 14; i++) {
    const sx = hash2d(i * 5.7, 11.3) * size;
    const sy = hash2d(i * 4.3, 14.8) * size;
    const ang = hash2d(i * 6.1, 3.4) * Math.PI * 2;
    drawBranchingVessel(albedoCtx, sx, sy, ang, 62, 1.5, 2, i * 29.1 + 5, 'rgba(64, 88, 136, 0.16)');
  }

  const cbSize = foliaCanvas.width;
  const foliaCtx = foliaCanvas.getContext('2d')!;
  const foliaImg = foliaCtx.createImageData(cbSize, cbSize);
  for (let y = 0; y < cbSize; y++) {
    for (let x = 0; x < cbSize; x++) {
      const idx = (y * cbSize + x) * 4;
      const u = x / cbSize;
      const v = y / cbSize;
      const wave = smoothNoise2d(u * 12, v * 12) * 0.022;
      const band = Math.pow(Math.abs(Math.sin((v + wave) * Math.PI * 64)), 0.52);
      const val = Math.round((0.12 + 0.88 * band) * 255);
      foliaImg.data[idx] = val;
      foliaImg.data[idx + 1] = val;
      foliaImg.data[idx + 2] = val;
      foliaImg.data[idx + 3] = 255;
    }
  }
  foliaCtx.putImageData(foliaImg, 0, 0);
}

export function createBrainTextures(
  maxAnisotropy: number,
  onAtlasReady?: () => void,
): BrainTextureSet {
  const size = 1024;

  // Lightweight neutral fills so initial render is instant; full maps synthesize from the atlas image
  // (or fall back to procedural generation only if the atlas fails to load).
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const normalCtx = normalCanvas.getContext('2d')!;
  normalCtx.fillStyle = '#8080ff';
  normalCtx.fillRect(0, 0, size, size);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  albedoCtx.fillStyle = '#d7b2a2';
  albedoCtx.fillRect(0, 0, size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;
  roughCtx.fillStyle = '#b8b8b8';
  roughCtx.fillRect(0, 0, size, size);

  const cortexBumpMap = new THREE.CanvasTexture(bumpCanvas);
  cortexBumpMap.wrapS = THREE.RepeatWrapping;
  cortexBumpMap.wrapT = THREE.RepeatWrapping;
  cortexBumpMap.repeat.set(1, 1);
  cortexBumpMap.anisotropy = maxAnisotropy;

  const cortexNormalMap = new THREE.CanvasTexture(normalCanvas);
  cortexNormalMap.wrapS = THREE.RepeatWrapping;
  cortexNormalMap.wrapT = THREE.RepeatWrapping;
  cortexNormalMap.repeat.set(1, 1);
  cortexNormalMap.anisotropy = maxAnisotropy;

  const cortexAlbedoDetailMap = new THREE.CanvasTexture(albedoCanvas);
  cortexAlbedoDetailMap.colorSpace = THREE.SRGBColorSpace;
  cortexAlbedoDetailMap.wrapS = THREE.RepeatWrapping;
  cortexAlbedoDetailMap.wrapT = THREE.RepeatWrapping;
  cortexAlbedoDetailMap.repeat.set(1, 1);
  cortexAlbedoDetailMap.anisotropy = maxAnisotropy;

  const cortexRoughnessMap = new THREE.CanvasTexture(roughCanvas);
  cortexRoughnessMap.wrapS = THREE.RepeatWrapping;
  cortexRoughnessMap.wrapT = THREE.RepeatWrapping;
  cortexRoughnessMap.repeat.set(1, 1);
  cortexRoughnessMap.anisotropy = maxAnisotropy;

  // 2. Cerebellum Albedo, Folia Bump & Folia Normal Map
  const cbSize = 512;
  const cerebellumCanvas = document.createElement('canvas');
  cerebellumCanvas.width = cbSize;
  cerebellumCanvas.height = cbSize;
  const cbCtx = cerebellumCanvas.getContext('2d')!;
  cbCtx.fillStyle = '#ebdcd4';
  cbCtx.fillRect(0, 0, cbSize, cbSize);

  const cerebellumAlbedoMap = new THREE.CanvasTexture(cerebellumCanvas);
  cerebellumAlbedoMap.colorSpace = THREE.SRGBColorSpace;
  cerebellumAlbedoMap.wrapS = THREE.RepeatWrapping;
  cerebellumAlbedoMap.wrapT = THREE.RepeatWrapping;
  cerebellumAlbedoMap.anisotropy = maxAnisotropy;

  const foliaCanvas = document.createElement('canvas');
  foliaCanvas.width = cbSize;
  foliaCanvas.height = cbSize;
  const foliaCtx = foliaCanvas.getContext('2d')!;
  foliaCtx.fillStyle = '#808080';
  foliaCtx.fillRect(0, 0, cbSize, cbSize);

  const foliaBumpMap = new THREE.CanvasTexture(foliaCanvas);
  foliaBumpMap.wrapS = THREE.RepeatWrapping;
  foliaBumpMap.wrapT = THREE.RepeatWrapping;
  foliaBumpMap.anisotropy = maxAnisotropy;

  const foliaNormalCanvas = document.createElement('canvas');
  foliaNormalCanvas.width = cbSize;
  foliaNormalCanvas.height = cbSize;
  const foliaNormalCtx = foliaNormalCanvas.getContext('2d')!;
  foliaNormalCtx.fillStyle = '#8080ff';
  foliaNormalCtx.fillRect(0, 0, cbSize, cbSize);

  const foliaNormalMap = new THREE.CanvasTexture(foliaNormalCanvas);
  foliaNormalMap.wrapS = THREE.RepeatWrapping;
  foliaNormalMap.wrapT = THREE.RepeatWrapping;
  foliaNormalMap.anisotropy = maxAnisotropy;

  // 3. White-matter myelinated fiber bundles (bump + normal + subtle fibrous ivory albedo, 256x256)
  const deepSize = 256;
  const deepCanvas = document.createElement('canvas');
  deepCanvas.width = deepSize;
  deepCanvas.height = deepSize;
  const deepCtx = deepCanvas.getContext('2d')!;
  const deepImg = deepCtx.createImageData(deepSize, deepSize);
  const deepHeight = new Float32Array(deepSize * deepSize);

  const wmCanvas = document.createElement('canvas');
  wmCanvas.width = deepSize;
  wmCanvas.height = deepSize;
  const wmCtx = wmCanvas.getContext('2d')!;
  const wmImg = wmCtx.createImageData(deepSize, deepSize);

  const nucleiHeight = new Float32Array(deepSize * deepSize);
  for (let y = 0; y < deepSize; y++) {
    for (let x = 0; x < deepSize; x++) {
      const i = y * deepSize + x;
      const idx = i * 4;
      const u = x / deepSize;
      const v = y / deepSize;
      const n = smoothNoise2d(u * 20, v * 8);
      const nFine = smoothNoise2d(u * 48 + 3.1, v * 16 + 7.4);
      const fiber = 0.5 + 0.5 * Math.sin((v * 26 + n * 1.45) * Math.PI * 2);
      const microFiber = 0.5 + 0.5 * Math.sin((v * 58 + nFine * 1.1) * Math.PI * 2);
      const fh = Math.max(0, Math.min(1, 0.30 * n + 0.48 * fiber + 0.22 * microFiber));
      deepHeight[i] = fh;
      const val = Math.round(fh * 255);
      deepImg.data[idx] = val;
      deepImg.data[idx + 1] = val;
      deepImg.data[idx + 2] = val;
      deepImg.data[idx + 3] = 255;

      // Subtle ivory-warm myelinated striation albedo (multiplies cleanly with vertex colors)
      const cap = 0.86 + fh * 0.14;
      const warmTint = smoothNoise2d(u * 10 + 5.2, v * 10 + 1.9);
      wmImg.data[idx] = Math.min(255, Math.round((244 + warmTint * 11) * cap));
      wmImg.data[idx + 1] = Math.min(255, Math.round((234 + warmTint * 9) * cap));
      wmImg.data[idx + 2] = Math.min(255, Math.round((222 + warmTint * 6) * cap));
      wmImg.data[idx + 3] = 255;

      // Organic cellular/lobular relief for deep gray-matter nuclei (Thalamus, Putamen, Amygdala, Hippocampus)
      const g1 = smoothNoise2d(u * 14 + 2.3, v * 14 + 6.7);
      const g2 = smoothNoise2d(u * 32 + 9.4, v * 32 + 1.2);
      const g3 = smoothNoise2d(u * 64 + 4.1, v * 64 + 8.5);
      nucleiHeight[i] = 0.48 * g1 + 0.34 * g2 + 0.18 * g3;
    }
  }
  deepCtx.putImageData(deepImg, 0, 0);
  wmCtx.putImageData(wmImg, 0, 0);

  const deepTissueBumpMap = new THREE.CanvasTexture(deepCanvas);
  deepTissueBumpMap.wrapS = THREE.RepeatWrapping;
  deepTissueBumpMap.wrapT = THREE.RepeatWrapping;
  deepTissueBumpMap.anisotropy = maxAnisotropy;

  const deepNormalCanvas = document.createElement('canvas');
  deepNormalCanvas.width = deepSize;
  deepNormalCanvas.height = deepSize;
  buildNormalMapFromHeight(deepHeight, deepSize, 1.55, deepNormalCanvas);
  const deepTissueNormalMap = new THREE.CanvasTexture(deepNormalCanvas);
  deepTissueNormalMap.wrapS = THREE.RepeatWrapping;
  deepTissueNormalMap.wrapT = THREE.RepeatWrapping;
  deepTissueNormalMap.anisotropy = maxAnisotropy;

  const whiteMatterAlbedoMap = new THREE.CanvasTexture(wmCanvas);
  whiteMatterAlbedoMap.colorSpace = THREE.SRGBColorSpace;
  whiteMatterAlbedoMap.wrapS = THREE.RepeatWrapping;
  whiteMatterAlbedoMap.wrapT = THREE.RepeatWrapping;
  whiteMatterAlbedoMap.anisotropy = maxAnisotropy;

  const nucleiNormalCanvas = document.createElement('canvas');
  nucleiNormalCanvas.width = deepSize;
  nucleiNormalCanvas.height = deepSize;
  buildNormalMapFromHeight(nucleiHeight, deepSize, 1.85, nucleiNormalCanvas);
  const nucleiNormalMap = new THREE.CanvasTexture(nucleiNormalCanvas);
  nucleiNormalMap.wrapS = THREE.RepeatWrapping;
  nucleiNormalMap.wrapT = THREE.RepeatWrapping;
  nucleiNormalMap.anisotropy = maxAnisotropy;

  // 4. Soft radial contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(256, 256, 16, 256, 256, 240);
  grad.addColorStop(0, 'rgba(2, 6, 14, 0.72)');
  grad.addColorStop(0.45, 'rgba(2, 6, 14, 0.36)');
  grad.addColorStop(1, 'rgba(2, 6, 14, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 512, 512);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);

  // 5. Calibrated anatomical pedestal ring dial texture
  const ringCanvas = document.createElement('canvas');
  ringCanvas.width = 512;
  ringCanvas.height = 512;
  const rCtx = ringCanvas.getContext('2d')!;
  rCtx.fillStyle = '#0f1724';
  rCtx.fillRect(0, 0, 512, 512);

  rCtx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  rCtx.lineWidth = 1.5;
  rCtx.beginPath();
  rCtx.arc(256, 256, 232, 0, Math.PI * 2);
  rCtx.stroke();

  rCtx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  rCtx.lineWidth = 1;
  rCtx.beginPath();
  rCtx.arc(256, 256, 184, 0, Math.PI * 2);
  rCtx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const inner = isMajor ? 216 : 224;
    const outer = 232;
    rCtx.strokeStyle = isMajor ? 'rgba(148, 163, 184, 0.42)' : 'rgba(148, 163, 184, 0.16)';
    rCtx.lineWidth = isMajor ? 2 : 1;
    rCtx.beginPath();
    rCtx.moveTo(256 + Math.cos(rad) * inner, 256 + Math.sin(rad) * inner);
    rCtx.lineTo(256 + Math.cos(rad) * outer, 256 + Math.sin(rad) * outer);
    rCtx.stroke();
  }

  const pedestalRingMap = new THREE.CanvasTexture(ringCanvas);
  pedestalRingMap.colorSpace = THREE.SRGBColorSpace;
  pedestalRingMap.anisotropy = maxAnisotropy;

  // Load uploaded high-detail GLTF brain texture atlas & synthesize seamless cortical/cerebellar maps
  let cancelled = false;
  const atlasImg = new Image();
  atlasImg.onload = () => {
    if (cancelled) return;
    synthesizeSeamlessFromAtlas(
      atlasImg,
      albedoCanvas,
      bumpCanvas,
      normalCanvas,
      roughCanvas,
      cerebellumCanvas,
      foliaCanvas,
      foliaNormalCanvas,
    );
    cortexAlbedoDetailMap.needsUpdate = true;
    cortexBumpMap.needsUpdate = true;
    cortexNormalMap.needsUpdate = true;
    cortexRoughnessMap.needsUpdate = true;
    cerebellumAlbedoMap.needsUpdate = true;
    foliaBumpMap.needsUpdate = true;
    foliaNormalMap.needsUpdate = true;
    onAtlasReady?.();
  };
  atlasImg.onerror = () => {
    if (cancelled) return;
    populateProceduralFallback(albedoCanvas, bumpCanvas, roughCanvas, foliaCanvas);
    cortexAlbedoDetailMap.needsUpdate = true;
    cortexBumpMap.needsUpdate = true;
    cortexRoughnessMap.needsUpdate = true;
    foliaBumpMap.needsUpdate = true;
    onAtlasReady?.();
  };
  atlasImg.src = `${import.meta.env.BASE_URL}assets/aistudio/gltf_embedded_0_77d18dfd.jpeg`;

  return {
    cortexBumpMap,
    cortexNormalMap,
    cortexAlbedoDetailMap,
    cortexRoughnessMap,
    cerebellumAlbedoMap,
    foliaBumpMap,
    foliaNormalMap,
    deepTissueBumpMap,
    deepTissueNormalMap,
    whiteMatterAlbedoMap,
    nucleiNormalMap,
    contactShadowMap,
    pedestalRingMap,
    dispose: () => {
      cancelled = true;
      cortexBumpMap.dispose();
      cortexNormalMap.dispose();
      foliaNormalMap.dispose();
      cortexAlbedoDetailMap.dispose();
      cortexRoughnessMap.dispose();
      cerebellumAlbedoMap.dispose();
      foliaBumpMap.dispose();
      deepTissueBumpMap.dispose();
      deepTissueNormalMap.dispose();
      whiteMatterAlbedoMap.dispose();
      nucleiNormalMap.dispose();
      contactShadowMap.dispose();
      pedestalRingMap.dispose();
    },
  };
}
