import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BRAIN_REGIONS, BRAIN_REGION_MAP, HemisphereSide, RegionCategory } from '../data/brainRegions';
import { BrainAssembly, buildBrainAssembly } from '../three/brainGeometry';
import { createBrainTextures } from '../three/proceduralTextures';

export type LayerFilter = 'all' | RegionCategory;

export interface CameraPresetRequest {
  id: number;
  position: [number, number, number];
  target: [number, number, number];
}

export type RightPanelMode = 'closed' | 'normal' | 'wide';

function sideLabelAr(side: HemisphereSide | null): string {
  if (side === 'R') return 'الأيمن';
  if (side === 'L') return 'الأيسر';
  if (side === 'midline') return 'الدودة';
  return '';
}

function sideLabelFr(side: HemisphereSide | null): string {
  if (side === 'R') return 'Droit';
  if (side === 'L') return 'Gauche';
  if (side === 'midline') return 'Vermis';
  return '';
}

interface BrainViewportProps {
  explodeAmount: number;
  xrayMode: boolean;
  showLabels: boolean;
  layerFilter: LayerFilter;
  selectedRegionId: string | null;
  selectedSide: HemisphereSide | null;
  hoveredRegionId: string | null;
  hoveredSide: HemisphereSide | null;
  cameraPreset: CameraPresetRequest | null;
  rightPanelMode: RightPanelMode;
  leftPanelOpen: boolean;
  dockCollapsed: boolean;
  onSelectRegion: (regionId: string | null, side?: HemisphereSide | null) => void;
  onHoverRegion: (regionId: string | null, side?: HemisphereSide | null) => void;
}

const _projVec = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _worldNormal = new THREE.Vector3();
const _toCam = new THREE.Vector3();
const _normalTipWorld = new THREE.Vector3();
const _normalTipProj = new THREE.Vector3();
const _centerWorld = new THREE.Vector3();
const _centerProj = new THREE.Vector3();
const _targetEmissive = new THREE.Color();
const _blackColor = new THREE.Color(0x000000);
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface ProjectedLabelNode {
  id: string;
  ax: number;
  ay: number;
  lx: number;
  ly: number;
  w: number;
  h: number;
  isRightSide: boolean;
  isFocused: boolean;
  accentHex: string;
}

export default function BrainViewport({
  explodeAmount,
  xrayMode,
  showLabels,
  layerFilter,
  selectedRegionId,
  selectedSide,
  hoveredRegionId,
  hoveredSide,
  cameraPreset,
  rightPanelMode,
  leftPanelOpen,
  dockCollapsed,
  onSelectRegion,
  onHoverRegion,
}: BrainViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const labelSizesRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const displayedSideRef = useRef<Map<string, HemisphereSide>>(new Map());
  const lineRefs = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const [webglError, setWebglError] = useState<string | null>(null);

  const propsRef = useRef({
    explodeAmount,
    xrayMode,
    showLabels,
    layerFilter,
    selectedRegionId,
    selectedSide,
    hoveredRegionId,
    hoveredSide,
    rightPanelMode,
    leftPanelOpen,
    dockCollapsed,
    onSelectRegion,
    onHoverRegion,
  });
  propsRef.current = {
    explodeAmount,
    xrayMode,
    showLabels,
    layerFilter,
    selectedRegionId,
    selectedSide,
    hoveredRegionId,
    hoveredSide,
    rightPanelMode,
    leftPanelOpen,
    dockCollapsed,
    onSelectRegion,
    onHoverRegion,
  };

  const triggerRenderRef = useRef<(() => void) | null>(null);
  const cameraTransitionRef = useRef<{
    active: boolean;
    position: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    position: [2.85, 1.35, 3.35],
    target: [0, 0.0, 0],
  });

  useEffect(() => {
    if (!cameraPreset) return;
    cameraTransitionRef.current = {
      active: true,
      position: cameraPreset.position,
      target: cameraPreset.target,
    };
    triggerRenderRef.current?.();
  }, [cameraPreset]);

  useEffect(() => {
    triggerRenderRef.current?.();
  }, [
    explodeAmount,
    xrayMode,
    showLabels,
    layerFilter,
    selectedRegionId,
    selectedSide,
    hoveredRegionId,
    hoveredSide,
    rightPanelMode,
    leftPanelOpen,
    dockCollapsed,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('تعذّر تهيئة محرك العرض ثلاثي الأبعاد (WebGL) على هذا المتصفح.');
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b111a');
    scene.fog = new THREE.FogExp2('#0b111a', 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(2.85, 1.32, 3.35);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.02, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.minDistance = 1.65;
    controls.maxDistance = 8.5;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.autoRotate = false;

    const hemiFill = new THREE.HemisphereLight(0xb2d0ec, 0x1d2536, 0.50);
    scene.add(hemiFill);

    const keyLight = new THREE.DirectionalLight(0xfff4e8, 2.30);
    keyLight.position.set(4.2, 4.8, 3.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 2.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.82);
    rimLight.position.set(-4.0, 2.2, -4.2);
    scene.add(rimLight);

    const underFill = new THREE.DirectionalLight(0xc4b5fd, 0.28);
    underFill.position.set(0.0, -3.5, 2.0);
    scene.add(underFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createBrainTextures(maxAniso, () => triggerRenderRef.current?.());
    const brain: BrainAssembly = buildBrainAssembly(textures);
    scene.add(brain.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    let currentExplode = propsRef.current.explodeAmount;
    let currentXray = propsRef.current.xrayMode ? 1 : 0;
    let lastTime = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const activeLabelNodes: ProjectedLabelNode[] = [];

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const hideLabelVisuals = (regionId: string) => {
      const el = labelRefs.current.get(regionId);
      const line = lineRefs.current.get(regionId);
      const dot = dotRefs.current.get(regionId);
      if (el) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
      if (line) line.style.opacity = '0';
      if (dot) dot.style.opacity = '0';
    };

    const measureLabelSizes = () => {
      labelRefs.current.forEach((el, id) => {
        if (el.offsetWidth > 0 && el.offsetHeight > 0) {
          labelSizesRef.current.set(id, { w: el.offsetWidth, h: el.offsetHeight });
        }
      });
    };

    measureLabelSizes();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          measureLabelSizes();
          triggerRenderRef.current?.();
        }
      });
    }

    const updateScreenLabelsAndLeaders = () => {
      const {
        showLabels: labelsOn,
        layerFilter: filter,
        selectedRegionId: selId,
        selectedSide: selSide,
        hoveredRegionId: hovId,
        hoveredSide: hovSide,
        rightPanelMode: rightMode,
        leftPanelOpen: leftOpen,
        dockCollapsed: isDockCollapsed,
      } = propsRef.current;

      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const deepVisible = currentExplode > 0.22 || currentXray > 0.45 || filter === 'deep';

      // Ensure all world matrices match current animation frame before projecting
      brain.brainPivot.updateMatrixWorld(true);
      camera.updateMatrixWorld();

      // Projected brain center for outward radial callout layout
      _centerWorld.set(0, 0.05, 0);
      brain.brainPivot.localToWorld(_centerWorld);
      _centerProj.copy(_centerWorld).project(camera);
      const cx = (_centerProj.x * 0.5 + 0.5) * w;
      const cy = (-_centerProj.y * 0.5 + 0.5) * h;

      // Dynamic safe bounds avoiding open top bar, bottom dock, right detail panel, and left index panel
      const minY = 64;
      const bottomReserve = isDockCollapsed ? 52 : w >= 1024 ? 108 : w >= 640 ? 156 : 196;
      const maxY = Math.max(minY + 40, h - bottomReserve);

      let safeLeft = 12;
      let safeRight = w - 12;
      if (w >= 768) {
        if (rightMode !== 'closed') {
          const rightPanelW = rightMode === 'wide' ? Math.min(520, w - 32) : Math.min(410, w - 32);
          safeRight = Math.max(12, w - (rightPanelW + 28));
        }
        if (leftOpen) {
          const leftPanelW = Math.min(340, w - 32);
          const candidateLeft = leftPanelW + 28;
          // Preserve a minimum usable center corridor if both side drawers are open on medium screens
          if (safeRight - candidateLeft >= 220) {
            safeLeft = candidateLeft;
          } else if (rightMode === 'closed') {
            safeLeft = Math.min(w - 220, candidateLeft);
          }
        }
      }
      if (safeRight - safeLeft < 180) {
        safeLeft = 12;
        safeRight = w - 12;
      }

      activeLabelNodes.length = 0;

      for (const region of BRAIN_REGIONS) {
        const entry = brain.entries.get(region.id);
        if (!entry || entry.anchors.length === 0) continue;

        const isOuter = region.category === 'cortex' || region.category === 'sensory';
        const visibleByFilter =
          filter === 'all' ? true : filter === 'deep' ? region.category === 'deep' : isOuter;

        const isFocused = region.id === selId || region.id === hovId;
        const categoryMatches =
          visibleByFilter &&
          (filter === 'all'
            ? region.category !== 'deep' || deepVisible || isFocused
            : filter === region.category || isFocused);

        if (!labelsOn || !categoryMatches) {
          hideLabelVisuals(region.id);
          continue;
        }

        // Select the anchor matching explicit selected/hovered side, else camera-facing hemisphere
        let chosenAnchor = entry.anchors[0];
        const forcedSide =
          region.id === selId && selSide
            ? selSide
            : region.id === hovId && hovSide
              ? hovSide
              : null;
        if (forcedSide) {
          const matched = entry.anchors.find((a) => a.side === forcedSide);
          if (matched) {
            chosenAnchor = matched;
          }
        } else if (entry.anchors.length > 1) {
          let bestScore = -Infinity;
          for (let idx = 0; idx < entry.anchors.length; idx++) {
            const candidate = entry.anchors[idx];
            // Keep resting cerebellum anchor on camera-facing hemisphere instead of midline vermis
            if (region.id === 'cerebellum' && candidate.side === 'midline') continue;
            _worldPos.copy(candidate.localPoint).applyMatrix4(candidate.mesh.matrixWorld);
            _worldNormal.copy(candidate.localNormal).transformDirection(candidate.mesh.matrixWorld);
            _toCam.copy(camera.position).sub(_worldPos).normalize();
            // Slight tie-breaker (+0.05) keeps Right hemisphere steady when camera is dead-center
            const score = _worldNormal.dot(_toCam) + (idx === 0 ? 0.05 : 0);
            if (score > bestScore) {
              bestScore = score;
              chosenAnchor = candidate;
            }
          }
        }
        displayedSideRef.current.set(region.id, chosenAnchor.side);

        _worldPos.copy(chosenAnchor.localPoint).applyMatrix4(chosenAnchor.mesh.matrixWorld);
        _worldNormal.copy(chosenAnchor.localNormal).transformDirection(chosenAnchor.mesh.matrixWorld);
        _projVec.copy(_worldPos).project(camera);

        if (_projVec.z > 1) {
          hideLabelVisuals(region.id);
          continue;
        }

        const ax = (_projVec.x * 0.5 + 0.5) * w;
        const ay = (-_projVec.y * 0.5 + 0.5) * h;

        // Blend outward 3D surface normal projection with radial screen vector from brain center
        _normalTipWorld.copy(_worldPos).addScaledVector(_worldNormal, 0.30);
        _normalTipProj.copy(_normalTipWorld).project(camera);
        let nx = (_normalTipProj.x * 0.5 + 0.5) * w - ax;
        let ny = (-_normalTipProj.y * 0.5 + 0.5) * h - ay;
        const nLen = Math.hypot(nx, ny);
        if (nLen > 1e-3) {
          nx /= nLen;
          ny /= nLen;
        }

        let rx = ax - cx;
        let ry = ay - cy;
        const rLen = Math.hypot(rx, ry);
        if (rLen > 1e-3) {
          rx /= rLen;
          ry /= rLen;
        }

        let dx = 0;
        let dy = 0;
        if (nLen > 6 && rLen > 12) {
          dx = nx * 0.45 + rx * 0.55;
          dy = ny * 0.45 + ry * 0.55;
        } else if (rLen > 12) {
          dx = rx;
          dy = ry;
        } else if (nLen > 6) {
          dx = nx;
          dy = ny;
        }

        const dLen = Math.hypot(dx, dy);
        if (dLen < 0.05) {
          dx = region.id.includes('broca') || region.id.includes('wernicke') ? -1 : 1;
          dy = -0.25;
        } else {
          dx /= dLen;
          dy /= dLen;
        }

        const size = labelSizesRef.current.get(region.id) ?? { w: 148, h: 28 };
        let isRightSide = dx >= 0;
        if (isRightSide && ax > safeRight - size.w - 30) {
          isRightSide = false;
        } else if (!isRightSide && ax < safeLeft + size.w + 30) {
          isRightSide = true;
        }

        const pushX = Math.max(46, Math.min(88, (safeRight - safeLeft) * 0.075));
        const pushY = Math.max(24, Math.min(52, h * 0.05));
        const horizStep = Math.max(22, Math.abs(dx) * pushX);
        const rawLx = isRightSide ? ax + horizStep : ax - horizStep;
        const rawLy = ay + dy * pushY;

        const lx = isRightSide
          ? Math.max(safeLeft, Math.min(safeRight - size.w, rawLx))
          : Math.max(safeLeft + size.w, Math.min(safeRight, rawLx));
        const ly = Math.max(minY, Math.min(maxY, rawLy));

        activeLabelNodes.push({
          id: region.id,
          ax,
          ay,
          lx,
          ly,
          w: size.w,
          h: size.h,
          isRightSide,
          isFocused,
          accentHex: region.accentHex,
        });
      }

      // 8-pass exact 2D bounding-box vertical de-overlap relaxation
      for (let pass = 0; pass < 8; pass++) {
        for (let i = 0; i < activeLabelNodes.length; i++) {
          const a = activeLabelNodes[i];
          const aLeft = a.isRightSide ? a.lx : a.lx - a.w;
          const aRight = a.isRightSide ? a.lx + a.w : a.lx;

          for (let j = i + 1; j < activeLabelNodes.length; j++) {
            const b = activeLabelNodes[j];
            const bLeft = b.isRightSide ? b.lx : b.lx - b.w;
            const bRight = b.isRightSide ? b.lx + b.w : b.lx;

            const overlapX = Math.min(aRight, bRight) - Math.max(aLeft, bLeft) + 8;
            const overlapY = (a.h + b.h) * 0.5 + 6 - Math.abs(a.ly - b.ly);

            if (overlapX > 0 && overlapY > 0) {
              const push = overlapY * 0.52;
              if (a.ly <= b.ly) {
                a.ly = Math.max(minY, a.ly - push);
                b.ly = Math.min(maxY, b.ly + push);
              } else {
                a.ly = Math.min(maxY, a.ly + push);
                b.ly = Math.max(minY, b.ly - push);
              }
            }
          }
        }
      }

      // Apply transforms to label buttons and SVG leader polylines + anchor dots
      const hasSelection = Boolean(selId);
      for (const node of activeLabelNodes) {
        const el = labelRefs.current.get(node.id);
        const line = lineRefs.current.get(node.id);
        const dot = dotRefs.current.get(node.id);

        const cardOpacity = node.isFocused ? '1' : hasSelection ? '0.26' : '0.94';
        const lineOpacity = node.isFocused ? '1' : hasSelection ? '0.16' : '0.72';
        const dotOpacity = node.isFocused ? '1' : hasSelection ? '0.30' : '0.92';

        if (el) {
          const anchorTranslateX = node.isRightSide ? '0%' : '-100%';
          el.style.transform = `translate3d(${node.lx.toFixed(1)}px, ${node.ly.toFixed(1)}px, 0) translate(${anchorTranslateX}, -50%)`;
          el.style.opacity = cardOpacity;
          el.style.pointerEvents = 'auto';
          el.style.zIndex = node.id === selId ? '28' : node.isFocused ? '26' : '21';
        }

        if (line) {
          // Crisp elbow from 3D surface anchor dot (ax, ay) directly to label box inner border (lx, ly)
          const dx = node.lx - node.ax;
          if (Math.abs(dx) > 16) {
            const elbowX = node.ax + dx * 0.44;
            line.setAttribute(
              'points',
              `${node.ax.toFixed(1)},${node.ay.toFixed(1)} ${elbowX.toFixed(1)},${node.ly.toFixed(1)} ${node.lx.toFixed(1)},${node.ly.toFixed(1)}`,
            );
          } else {
            line.setAttribute(
              'points',
              `${node.ax.toFixed(1)},${node.ay.toFixed(1)} ${node.lx.toFixed(1)},${node.ly.toFixed(1)}`,
            );
          }
          line.style.opacity = lineOpacity;
          line.setAttribute('stroke-width', node.isFocused ? '2' : '1.25');
        }

        if (dot) {
          dot.setAttribute('cx', node.ax.toFixed(1));
          dot.setAttribute('cy', node.ay.toFixed(1));
          dot.setAttribute('r', node.isFocused ? '4.5' : '3.2');
          dot.style.opacity = dotOpacity;
        }
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const {
          explodeAmount: targetExplode,
          xrayMode: targetXrayBool,
          layerFilter: filter,
          selectedRegionId: selId,
          selectedSide: selSide,
          hoveredRegionId: hovId,
          hoveredSide: hovSide,
        } = propsRef.current;

        const targetXray = targetXrayBool ? 1 : 0;
        const prevExplode = currentExplode;
        const prevXray = currentXray;
        currentExplode = isSoftwareGl
          ? targetExplode
          : THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, dt);
        currentXray = isSoftwareGl
          ? targetXray
          : THREE.MathUtils.damp(currentXray, targetXray, 8.5, dt);

        if (Math.abs(currentExplode - targetExplode) < 0.0015) currentExplode = targetExplode;
        if (Math.abs(currentXray - targetXray) < 0.0015) currentXray = targetXray;

        let camMoving = false;
        if (cameraTransitionRef.current.active) {
          _camGoalPos.set(...cameraTransitionRef.current.position);
          _camGoalTarget.set(...cameraTransitionRef.current.target);
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            cameraTransitionRef.current.active = false;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_camGoalPos, alpha);
            controls.target.lerp(_camGoalTarget, alpha);
            if (
              camera.position.distanceTo(_camGoalPos) < 0.015 &&
              controls.target.distanceTo(_camGoalTarget) < 0.015
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              cameraTransitionRef.current.active = false;
            } else {
              camMoving = true;
            }
          }
        }

        brain.entries.forEach((entry, regionId) => {
          const isOuter = entry.category === 'cortex' || entry.category === 'sensory';
          const visibleByFilter =
            filter === 'all'
              ? true
              : filter === 'deep'
                ? entry.category === 'deep'
                : isOuter;
          const isRegionSelected = regionId === selId;
          const isRegionHovered = regionId === hovId;
          const regionMeta = BRAIN_REGION_MAP[regionId];

          for (const item of entry.explodeItems) {
            item.object.position
              .copy(item.basePos)
              .addScaledVector(item.explodeOffset, currentExplode);
            item.object.visible = visibleByFilter;
          }

          for (const item of entry.items) {
            const mat = item.material;
            // For outer cortical/sensory/cerebellar structures, isolate highlight strictly to matching hemisphere/vermis
            const isSelected =
              isRegionSelected && (!isOuter || !selSide || item.side === selSide);
            const isHovered =
              isRegionHovered && (!isOuter || !hovSide || item.side === hovSide);

            if (isOuter) {
              // When filtering to 'sensory', soften regular lobes slightly so sensory/motor zones pop clearly
              const sensorySubdue = filter === 'sensory' && entry.category === 'cortex' ? 0.42 : 0;
              const xrayFade = currentXray > 0.02 ? currentXray * 0.78 : 0;
              const fadeAmt = Math.max(xrayFade, sensorySubdue);
              const targetOpacity = fadeAmt > 0.02 ? (isSelected ? 0.85 : 1 - fadeAmt) : 1;
              const shouldBeTransparent = targetOpacity < 0.99;
              if (mat.transparent !== shouldBeTransparent) {
                mat.transparent = shouldBeTransparent;
                mat.depthWrite = !shouldBeTransparent;
                mat.needsUpdate = true;
              }
              mat.opacity = targetOpacity;
            }

            if (isSelected && regionMeta) {
              _targetEmissive.set(regionMeta.accentHex);
              mat.emissive.copy(_targetEmissive);
              mat.emissiveIntensity = isOuter ? 0.34 : 0.48;
            } else if (isHovered && regionMeta) {
              _targetEmissive.set(regionMeta.accentHex);
              mat.emissive.copy(_targetEmissive);
              mat.emissiveIntensity = 0.22;
            } else {
              mat.emissive.copy(_blackColor);
              mat.emissiveIntensity = 0;
            }
          }
        });

        const controlsChanged = controls.update();
        renderer.render(scene, camera);
        updateScreenLabelsAndLeaders();

        const needsMoreFrames =
          Math.abs(currentExplode - targetExplode) > 0.001 ||
          Math.abs(currentXray - targetXray) > 0.001 ||
          Math.abs(currentExplode - prevExplode) > 0.0005 ||
          Math.abs(currentXray - prevXray) > 0.0005 ||
          camMoving ||
          Boolean(controlsChanged);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    triggerRenderRef.current = requestRender;

    const onControlsStart = () => {
      cameraTransitionRef.current.active = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    let lastHoverRay = 0;
    let pointerDownPos = { x: 0, y: 0 };
    const visibleClickables: THREE.Mesh[] = [];

    const getHitTarget = (
      clientX: number,
      clientY: number,
    ): { regionId: string; side: HemisphereSide } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      visibleClickables.length = 0;
      for (let i = 0; i < brain.clickableMeshes.length; i++) {
        const mesh = brain.clickableMeshes[i];
        if (mesh.visible) visibleClickables.push(mesh);
      }
      const hits = raycaster.intersectObjects(visibleClickables, false);
      if (hits.length === 0) return null;

      let chosen = hits[0];
      if (propsRef.current.xrayMode && hits.length > 1) {
        const deepHit = hits.find((h) => h.object.userData.category === 'deep');
        if (deepHit) chosen = deepHit;
      }
      const regionId = String(chosen.object.userData.regionId || '');
      if (!regionId) return null;
      const side = (chosen.object.userData.hemisphereSide as HemisphereSide) || 'midline';
      return { regionId, side };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverRay < 50) return;
      lastHoverRay = now;
      const hit = getHitTarget(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      const nextId = hit ? hit.regionId : null;
      const nextSide = hit ? hit.side : null;
      if (
        nextId !== propsRef.current.hoveredRegionId ||
        nextSide !== propsRef.current.hoveredSide
      ) {
        propsRef.current.onHoverRegion(nextId, nextSide);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (!propsRef.current.hoveredRegionId) {
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const hit = getHitTarget(e.clientX, e.clientY);
        if (hit) {
          propsRef.current.onSelectRegion(hit.regionId, hit.side);
        } else if (propsRef.current.selectedRegionId) {
          propsRef.current.onSelectRegion(null, null);
        }
      }
      renderer.domElement.style.cursor = propsRef.current.hoveredRegionId ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      measureLabelSizes();
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('انقطع سياق العرض ثلاثي الأبعاد مؤقتاً.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      brain.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0b111a] p-6 text-center">
        <div className="max-w-md rounded-xl border border-slate-700/70 bg-[#111927] p-6">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            تنبيه العرض ثلاثي الأبعاد
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b111a]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={containerRef} className="h-full w-full" />

      {/* SVG Leader-Line Callout Layer (synced at 60fps via refs) */}
      <svg
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {BRAIN_REGIONS.map((region) => {
          const isFocused = selectedRegionId === region.id || hoveredRegionId === region.id;
          return (
            <g key={region.id}>
              <polyline
                ref={(el) => {
                  if (el) lineRefs.current.set(region.id, el);
                  else lineRefs.current.delete(region.id);
                }}
                fill="none"
                stroke={isFocused ? region.accentHex : 'rgba(203, 213, 225, 0.72)'}
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0, transition: 'opacity 160ms ease' }}
              />
              <circle
                ref={(el) => {
                  if (el) dotRefs.current.set(region.id, el);
                  else dotRefs.current.delete(region.id);
                }}
                cx="0"
                cy="0"
                r="3.2"
                fill={region.accentHex}
                stroke="#0b111a"
                strokeWidth="1.4"
                style={{ opacity: 0, transition: 'opacity 160ms ease' }}
              />
            </g>
          );
        })}
      </svg>

      {/* Projected 3D Scientific Arabic Labels Overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" dir="rtl">
        {BRAIN_REGIONS.map((region) => {
          const isSelected = selectedRegionId === region.id;
          const isHovered = hoveredRegionId === region.id;
          const isBilateral = Boolean(region.lateralization && !region.lateralization.dominantOnly);
          const activeSide = isSelected ? selectedSide : isHovered ? hoveredSide : null;
          const arSuffix = isBilateral && activeSide ? sideLabelAr(activeSide) : '';
          const frSuffix = isBilateral && activeSide ? sideLabelFr(activeSide) : '';

          return (
            <button
              key={region.id}
              type="button"
              ref={(el) => {
                if (el) labelRefs.current.set(region.id, el);
                else labelRefs.current.delete(region.id);
              }}
              onClick={(e) => {
                e.stopPropagation();
                const anchorSide = displayedSideRef.current.get(region.id) ?? null;
                onSelectRegion(region.id, anchorSide);
              }}
              onMouseEnter={() => {
                const anchorSide = displayedSideRef.current.get(region.id) ?? null;
                onHoverRegion(region.id, anchorSide);
              }}
              onMouseLeave={() => onHoverRegion(null, null)}
              style={{
                opacity: 0,
                pointerEvents: 'none',
                transition: 'opacity 160ms ease, border-color 160ms ease, background-color 160ms ease',
              }}
              className={`group absolute left-0 top-0 flex items-start gap-1.5 rounded-md border px-2 py-1 text-right shadow-lg focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isSelected
                  ? 'border-sky-400 bg-[#0f1a2b]/96 text-white'
                  : isHovered
                    ? 'border-slate-400/90 bg-[#111b2c]/96 text-slate-100'
                    : 'border-slate-700/85 bg-[#0d1522]/92 text-slate-200'
              }`}
            >
              <span
                className="mt-1 h-2 w-2 shrink-0 rounded-xs"
                style={{ backgroundColor: region.accentHex }}
                aria-hidden="true"
              />
              <span className="flex flex-col items-start text-right leading-tight">
                <span className="whitespace-nowrap font-display text-[11px] font-semibold leading-snug">
                  {region.arabicName}
                  {arSuffix && (
                    <span className="mr-1 text-sky-300">· {arSuffix}</span>
                  )}
                </span>
                <span
                  dir="ltr"
                  className="whitespace-nowrap text-[9.5px] font-medium tracking-tight text-slate-400"
                >
                  {region.frenchName}
                  {frSuffix && <span className="ml-1 text-amber-300/90">· {frSuffix}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
