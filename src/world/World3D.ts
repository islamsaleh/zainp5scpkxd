import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CENTER_X,
  CENTER_Y,
  CURRICULUM_TIPS,
  SCALE_3D,
  STATIONS,
  TREES,
  VIRTUAL_PLAYERS,
  getNextTargetChapter,
  getShopItem,
  isChapterCompleted,
  isChapterUnlocked,
  to3D,
  type StationDef,
  type VirtualPlayerDef
} from '../data/curriculum';
import type { GameState } from '../utils/storage';
import { sfx } from '../utils/audio';

export interface CompetitorScore {
  id: string;
  name: string;
  icon: string;
  color: string;
  score: number;
  ch: number;
}

export interface WorldCallbacks {
  getState: () => GameState;
  onCollectOrb: (kind: 'coin' | 'gem' | 'crystal', wx: number, wz: number) => void;
  onNearbyStationChange: (station: StationDef | null) => void;
  onEnterStation: (station: StationDef) => void;
  onContextLost?: (lost: boolean) => void;
  onCompetitorTip?: (playerName: string, icon: string, tip: string, ch: number, color: string) => void;
  onLeaderboardTick?: (entries: CompetitorScore[]) => void;
}

interface OrbEntity {
  id: string;
  x: number;
  y: number;
  kind: 'coin' | 'gem' | 'crystal';
  bob: number;
  mesh: THREE.Group;
}

interface Station3D {
  data: StationDef;
  group: THREE.Group;
  domeMat?: THREE.MeshStandardMaterial;
  glowRingMat?: THREE.MeshStandardMaterial;
  collarMat?: THREE.MeshStandardMaterial;
  archMat?: THREE.MeshStandardMaterial;
  energyRing?: THREE.Mesh;
  emblem?: THREE.Object3D;
  badgeSprite: THREE.Sprite;
}

interface CompetitorEntity {
  def: VirtualPlayerDef;
  x: number;
  y: number;
  facingAngle: number;
  walkT: number;
  hopT: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  speed: number;
  score: number;
  ch: number;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  nameSprite: THREE.Sprite;
  speechSprite: THREE.Sprite;
  speechTimer: number;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _vec3A = new THREE.Vector3();
const _vec2A = new THREE.Vector2();

export class ScienceWorld3D {
  private canvas: HTMLCanvasElement;
  private callbacks: WorldCallbacks;
  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // World paused when modal/splash open
  public paused = true;

  // Player logical state
  public player = {
    x: CENTER_X,
    y: CENTER_Y + 105,
    vx: 0,
    vy: 0,
    z: 0,
    vz: 0,
    facingAngle: 0,
    walkT: 0,
    dashTimer: 0,
    emote: '',
    emoteTimer: 0,
    target: null as { x: number; y: number; enterStation?: StationDef } | null
  };

  private robo = {
    x: CENTER_X - 58,
    y: CENTER_Y + 115,
    bob: 0
  };

  // Input state
  private keys: Record<string, boolean> = {};
  public joyVec = { x: 0, y: 0 };

  // Camera orbit state
  private camYaw = 0;
  private camPitch = 0.56;
  private camDist = 26;
  private targetCamYaw = 0;
  private targetCamPitch = 0.56;
  private targetCamDist = 26;
  private camLookAt = new THREE.Vector3(0, 1.4, 5.2);

  // Scene objects
  private groundPlane!: THREE.Mesh;
  private targetRing!: THREE.Mesh;
  private playerGroup!: THREE.Group;
  private zainParts: {
    bodyGroup?: THREE.Group;
    headGroup?: THREE.Group;
    torsoMat?: THREE.MeshStandardMaterial;
    beltMat?: THREE.MeshStandardMaterial;
    emblemMat?: THREE.MeshStandardMaterial;
    leftArm?: THREE.Group;
    rightArm?: THREE.Group;
    leftLeg?: THREE.Group;
    rightLeg?: THREE.Group;
    eyeL?: THREE.Mesh;
    eyeR?: THREE.Mesh;
    hatSlot?: THREE.Group;
    shadow?: THREE.Mesh;
  } = {};
  private zainEmoteSprite!: THREE.Sprite;
  private roboGroup!: THREE.Group;
  private roboParts: {
    body?: THREE.Group;
    bodyMat?: THREE.MeshStandardMaterial;
    visorMat?: THREE.MeshStandardMaterial;
    ring?: THREE.Mesh;
    antTipMat?: THREE.MeshStandardMaterial;
  } = {};

  private stationMeshes: Station3D[] = [];
  private stationClickTargets: THREE.Mesh[] = [];
  private targetBeaconGroup!: THREE.Group;
  private beaconCrown!: THREE.Mesh;
  private beaconRing!: THREE.Mesh;
  private guideArrowGroup!: THREE.Group;
  private competitors: CompetitorEntity[] = [];
  private tipCycleTimer = 1.6;
  private tipIndex = 0;
  private scoreTickTimer = 4.2;
  private orbs: OrbEntity[] = [];
  private fountainDrops: { mesh: THREE.Mesh; phase: number; angle: number; speed: number }[] = [];
  private cloudGroups: { group: THREE.Group; speed: number; baseZ: number }[] = [];
  private particles: Particle3D[] = [];
  private nearbyStation: StationDef | null = null;

  // Shared orb geometries/materials for performance
  private coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.14, 18);
  private coinMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, roughness: 0.22, metalness: 0.78, emissive: 0x7a4800, emissiveIntensity: 0.35 });
  private gemGeo = new THREE.OctahedronGeometry(0.52, 0);
  private gemMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.12, metalness: 0.45, emissive: 0x0099dd, emissiveIntensity: 0.5 });
  private crystalGeo = new THREE.OctahedronGeometry(0.68, 0);
  private crystalMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.1, metalness: 0.5, emissive: 0x7c3aed, emissiveIntensity: 0.6 });
  private crystalRingGeo = new THREE.TorusGeometry(0.92, 0.06, 8, 24);
  private crystalRingMat = new THREE.MeshStandardMaterial({ color: 0xff2e93, emissive: 0xff2e93, emissiveIntensity: 0.8 });
  private particleGeo = new THREE.SphereGeometry(0.14, 8, 8);

  // Pointer drag state
  private dragState: {
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  } = { active: false, pointerId: -1, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false };

  private lastEquippedSig = '';
  private blinkTimer = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: WorldCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.isSoftwareGl = this.detectSoftwareWebGL();
    this.initScene();
    this.bindEvents();
    this.syncAppearance(true);
    this.refreshAllStationBadges();
    this.spawnInitialOrbs();
    this.callbacks.onLeaderboardTick?.(this.getCompetitorScores());
    this.startLoop();
  }

  private detectSoftwareWebGL(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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

  private makeCanvasTexture(w: number, h: number, drawFn: (c: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d')!;
    drawFn(c, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer ? Math.min(4, this.renderer.capabilities.getMaxAnisotropy()) : 1;
    tex.needsUpdate = true;
    return tex;
  }

  private initScene(): void {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x7fd4ff, 80, 215);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.5, 420);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Studio environment reflection for metallic coins, crowns, visors, glass domes
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {
      // safe fallback
    }

    // Vibrant azure sky dome
    const skyTex = this.makeCanvasTexture(4, 256, (c, cw, ch) => {
      const g = c.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#1664e8');
      g.addColorStop(0.5, '#38bdf8');
      g.addColorStop(0.84, '#93e5ff');
      g.addColorStop(1, '#d7f7ff');
      c.fillStyle = g;
      c.fillRect(0, 0, cw, ch);
    });
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(220, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(skyDome);

    // Three-point outdoor lighting for strong color separation
    const hemi = new THREE.HemisphereLight(0xe6f8ff, 0x1e6b3a, 0.9);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7e2, 1.45);
    sun.position.set(36, 54, 34);
    if (!this.isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 145;
      const d = 54;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.02;
    }
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rim.position.set(-40, 26, -38);
    this.scene.add(rim);

    this.buildFloatingIsland();
    this.buildFountain();
    this.buildDistantIslandsAndClouds();
    this.buildTreesAndLamps();
    this.buildStations();
    this.buildTargetBeacon();
    this.buildPlayerZain();
    this.buildGuideArrow();
    this.buildRoboFaheem();
    this.buildCompetitors();

    // Ground click target ring
    this.targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.92, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd13b, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.position.y = 0.1;
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private buildFloatingIsland(): void {
    const islandGroup = new THREE.Group();

    // Richer emerald grass texture so coins, paths, and colorful labs stand out crisply
    const grassTex = this.makeCanvasTexture(512, 512, (c, w, h) => {
      c.fillStyle = '#249e52';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(12,70,32,0.16)';
        const rx = Math.random() * w;
        const ry = Math.random() * h;
        c.beginPath();
        c.arc(rx, ry, 2 + Math.random() * 6, 0, Math.PI * 2);
        c.fill();
      }
    });
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(6, 6);

    // Main turf ellipse scaled horizontally
    const turf = new THREE.Mesh(
      new THREE.CylinderGeometry(58, 57, 1.8, 56),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.86, metalness: 0.02 })
    );
    turf.scale.set(1.06, 1, 0.77);
    turf.position.y = -0.9;
    turf.receiveShadow = true;
    islandGroup.add(turf);

    // Beveled stone/earth rim
    const dirtRim = new THREE.Mesh(
      new THREE.CylinderGeometry(56.5, 48, 4.2, 48),
      new THREE.MeshStandardMaterial({ color: 0xa1623b, roughness: 0.9 })
    );
    dirtRim.scale.set(1.06, 1, 0.77);
    dirtRim.position.y = -3.8;
    islandGroup.add(dirtRim);

    // Tapered rocky underside
    const underCone = new THREE.Mesh(
      new THREE.ConeGeometry(48, 22, 20),
      new THREE.MeshStandardMaterial({ color: 0x4c3a5e, roughness: 0.9, flatShading: true })
    );
    underCone.scale.set(1.06, 1, 0.77);
    underCone.rotation.x = Math.PI;
    underCone.position.y = -16.5;
    islandGroup.add(underCone);

    // Glowing levitation crystal beneath island
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(5.5, 0),
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.95, roughness: 0.15 })
    );
    core.position.y = -27;
    islandGroup.add(core);

    // Invisible flat raycast plane at y = 0
    this.groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 110),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = 0.01;
    islandGroup.add(this.groundPlane);

    // High-contrast outer stone ring road connecting all 9 stations
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const outerCurb = new THREE.Mesh(new THREE.RingGeometry(31.0, 38.0, 64), curbMat);
    outerCurb.rotation.x = -Math.PI / 2;
    outerCurb.scale.set(1.24, 0.84, 1);
    outerCurb.position.y = 0.025;
    islandGroup.add(outerCurb);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xe8f0ff,
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(31.6, 37.4, 64), ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.scale.set(1.24, 0.84, 1);
    outerRing.position.y = 0.038;
    outerRing.receiveShadow = true;
    islandGroup.add(outerRing);

    // Central Science Plaza deck with bold trim
    const plazaDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(18.5, 19.2, 0.18, 48),
      new THREE.MeshStandardMaterial({ color: 0xeaf2ff, roughness: 0.5 })
    );
    plazaDeck.position.y = 0.02;
    plazaDeck.receiveShadow = true;
    islandGroup.add(plazaDeck);

    const plazaTrim = new THREE.Mesh(
      new THREE.RingGeometry(17.6, 18.7, 48),
      new THREE.MeshStandardMaterial({ color: 0xffb300, emissive: 0xff8f00, emissiveIntensity: 0.3, roughness: 0.3, metalness: 0.35 })
    );
    plazaTrim.rotation.x = -Math.PI / 2;
    plazaTrim.position.y = 0.12;
    islandGroup.add(plazaTrim);

    // 9 vibrant pathway spokes from plaza center to each Chapter Lab
    STATIONS.filter((s) => s.kind === 'chapter').forEach((s) => {
      const p = to3D(s.x, s.y);
      const len = Math.hypot(p.x, p.z);
      const ang = Math.atan2(p.z, p.x);
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(len - 5, 0.07, 1.65),
        new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.34, roughness: 0.38 })
      );
      spoke.position.set(p.x * 0.5, 0.045, p.z * 0.5);
      spoke.rotation.y = -ang;
      spoke.receiveShadow = true;
      islandGroup.add(spoke);
    });

    this.scene.add(islandGroup);
  }

  private buildFountain(): void {
    const fg = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.8, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
    );
    base.position.y = 0.45;
    base.castShadow = true;
    base.receiveShadow = true;
    fg.add(base);

    const pool = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 0.35, 24),
      new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x0096c7, emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.2 })
    );
    pool.position.y = 0.85;
    fg.add(pool);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 2.8, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.35, metalness: 0.35 })
    );
    pillar.position.y = 2.1;
    pillar.castShadow = true;
    fg.add(pillar);

    const topBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 1.1, 0.7, 20),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    topBowl.position.y = 3.5;
    topBowl.castShadow = true;
    fg.add(topBowl);

    const spire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.85, roughness: 0.15 })
    );
    spire.position.y = 4.65;
    fg.add(spire);

    // Animated water droplets
    const dropGeo = new THREE.SphereGeometry(0.22, 8, 8);
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x90e0ef, emissive: 0x00b4d8, emissiveIntensity: 0.4, roughness: 0.15 });
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(dropGeo, dropMat);
      fg.add(mesh);
      this.fountainDrops.push({
        mesh,
        phase: (i / 14) * Math.PI * 2,
        angle: (i / 14) * Math.PI * 2,
        speed: 1.8 + (i % 3) * 0.25
      });
    }

    this.scene.add(fg);
  }

  private buildDistantIslandsAndClouds(): void {
    const miniConfigs = [
      { x: -78, y: -4, z: -48, r: 9, c: 0x4ade80 },
      { x: 82, y: 2, z: -42, r: 11, c: 0x2ec4b6 },
      { x: -70, y: 4, z: 54, r: 7.5, c: 0xf472b6 },
      { x: 76, y: -3, z: 52, r: 8.5, c: 0x38bdf8 }
    ];
    miniConfigs.forEach((m) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(m.r, m.r * 0.9, 1.2, 16),
        new THREE.MeshStandardMaterial({ color: m.c, roughness: 0.85 })
      );
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(m.r * 0.9, m.r * 1.4, 12),
        new THREE.MeshStandardMaterial({ color: 0x7c688a, roughness: 0.9, flatShading: true })
      );
      cone.rotation.x = Math.PI;
      cone.position.y = -m.r * 0.7 - 0.5;
      g.add(top, cone);
      g.position.set(m.x, m.y, m.z);
      this.scene.add(g);
    });

    // Fluffy composite 3D clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 12; i++) {
      const cg = new THREE.Group();
      const puffs = [
        [0, 0, 0, 2.6],
        [-2.1, -0.3, 0.2, 1.9],
        [2.2, -0.2, -0.1, 2.0],
        [0.6, 0.8, 0.3, 1.8]
      ];
      puffs.forEach(([px, py, pz, pr]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), cloudMat);
        s.position.set(px, py, pz);
        cg.add(s);
      });
      const x = -85 + Math.random() * 170;
      const y = 18 + Math.random() * 14;
      const z = -70 + Math.random() * 140;
      cg.position.set(x, y, z);
      const sc = 0.85 + Math.random() * 0.8;
      cg.scale.set(sc, sc * 0.72, sc);
      this.scene.add(cg);
      this.cloudGroups.push({ group: cg, speed: 1.2 + Math.random() * 1.4, baseZ: z });
    }
  }

  private buildTreesAndLamps(): void {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 2.6, 8);
    const crownGeo = new THREE.SphereGeometry(1.5, 12, 10);

    TREES.forEach((t) => {
      const p = to3D(t.x, t.y);
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.3;
      trunk.castShadow = true;
      tg.add(trunk);

      const leafMat = new THREE.MeshStandardMaterial({ color: t.hue, roughness: 0.75 });
      const c1 = new THREE.Mesh(crownGeo, leafMat);
      c1.position.set(0, 3.1, 0);
      c1.castShadow = true;
      const c2 = new THREE.Mesh(crownGeo, leafMat);
      c2.position.set(0.85, 2.55, 0.4);
      c2.scale.setScalar(0.74);
      c2.castShadow = true;
      const c3 = new THREE.Mesh(crownGeo, leafMat);
      c3.position.set(-0.8, 2.65, -0.35);
      c3.scale.setScalar(0.7);
      c3.castShadow = true;

      tg.add(c1, c2, c3);
      tg.position.set(p.x, 0, p.z);
      tg.scale.setScalar(t.s);
      this.scene.add(tg);
    });

    // Plaza Lamp Posts
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd13b, emissiveIntensity: 0.95 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const lg = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.2, 8), poleMat);
      pole.position.y = 2.1;
      pole.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.45, 8), poleMat);
      cap.position.y = 4.45;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), bulbMat);
      bulb.position.y = 4.05;
      lg.add(pole, cap, bulb);
      lg.position.set(Math.cos(a) * 16.5, 0, Math.sin(a) * 16.5);
      this.scene.add(lg);
    }
  }

  private createStationBadgeSprite(s: StationDef): THREE.Sprite {
    const tex = this.makeBadgeTexture(s);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(7.6, 3.8, 1);
    return sp;
  }

  private makeBadgeTexture(s: StationDef): THREE.CanvasTexture {
    const st = this.callbacks.getState();
    const isCh = s.kind === 'chapter' && typeof s.chId === 'number';
    const chId = s.chId || 0;
    const unlocked = !isCh || isChapterUnlocked(st, chId);
    const completed = isCh && isChapterCompleted(st, chId);
    const nextTarget = getNextTargetChapter(st);
    const isNextTarget = isCh && chId === nextTarget && !completed;
    const starCount = isCh ? st.chStars[chId] || 0 : 0;

    return this.makeCanvasTexture(380, 190, (c, w, h) => {
      c.clearRect(0, 0, w, h);

      // High-contrast dark backing card so labels pop over bright sky & grass
      c.fillStyle = unlocked ? 'rgba(15, 23, 42, 0.94)' : 'rgba(30, 41, 59, 0.92)';
      c.beginPath();
      if (c.roundRect) c.roundRect(14, 48, w - 28, h - 56, 24);
      else c.rect(14, 48, w - 28, h - 56);
      c.fill();
      c.lineWidth = isNextTarget ? 6 : 4;
      c.strokeStyle = !unlocked ? '#94a3b8' : isNextTarget ? '#ffd13b' : s.color;
      c.stroke();

      // Top Icon Circle
      c.fillStyle = unlocked ? '#ffffff' : '#cbd5e1';
      c.beginPath();
      c.arc(w / 2, 46, 34, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = !unlocked ? '#64748b' : isNextTarget ? '#ffd13b' : s.color;
      c.stroke();
      c.font = '34px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(unlocked ? s.icon : '🔒', w / 2, 48);

      // Title Row
      c.font = "400 20px 'Fredoka', sans-serif";
      c.fillStyle = unlocked ? '#ffffff' : '#cbd5e1';
      const titleTxt = isCh ? `${chId}. ${s.title.replace(/^Ch \d+: /, '')}` : s.title;
      c.fillText(titleTxt, w / 2, 108, w - 52);

      // High-visibility Status Row
      c.font = "400 18px 'Fredoka', sans-serif";
      if (!unlocked) {
        c.fillStyle = '#fca5a5';
        c.fillText(`🔒 FINISH LEVEL ${chId - 1} FIRST`, w / 2, 146);
      } else if (isNextTarget) {
        c.fillStyle = '#ffd13b';
        c.fillText('🎯 PLAY NEXT LEVEL!', w / 2, 146);
      } else if (completed) {
        c.fillStyle = '#4ade80';
        c.fillText(`✅ ${'⭐'.repeat(starCount)}${'☆'.repeat(3 - starCount)} DONE`, w / 2, 146);
      } else {
        c.fillStyle = '#38bdf8';
        c.fillText('⚡ OPEN PORTAL', w / 2, 146);
      }
    });
  }

  public refreshAllStationBadges(): void {
    const st = this.callbacks.getState();
    const nextTarget = getNextTargetChapter(st);
    let allDone = true;
    for (let i = 1; i <= 9; i++) {
      if (!isChapterCompleted(st, i)) {
        allDone = false;
        break;
      }
    }

    this.stationMeshes.forEach((stObj) => {
      const nextTex = this.makeBadgeTexture(stObj.data);
      const oldTex = stObj.badgeSprite.material.map;
      stObj.badgeSprite.material.map = nextTex;
      stObj.badgeSprite.material.needsUpdate = true;
      oldTex?.dispose();

      if (stObj.data.kind === 'chapter' && stObj.data.chId) {
        const chId = stObj.data.chId;
        const unlocked = isChapterUnlocked(st, chId);
        const completed = isChapterCompleted(st, chId);
        const isNext = chId === nextTarget && !completed;

        if (stObj.domeMat) {
          if (!unlocked) {
            stObj.domeMat.color.set('#64748b');
            stObj.domeMat.emissive.set('#000000');
            stObj.domeMat.emissiveIntensity = 0;
            stObj.domeMat.opacity = 0.56;
          } else {
            stObj.domeMat.color.set(stObj.data.color);
            stObj.domeMat.emissive.set(stObj.data.color);
            stObj.domeMat.emissiveIntensity = isNext ? 0.28 : 0.14;
            stObj.domeMat.opacity = 0.88;
          }
        }
        if (stObj.glowRingMat) {
          const ringCol = !unlocked ? '#64748b' : isNext ? '#ffd13b' : stObj.data.color;
          stObj.glowRingMat.color.set(ringCol);
          stObj.glowRingMat.emissive.set(ringCol);
          stObj.glowRingMat.emissiveIntensity = isNext ? 0.95 : unlocked ? 0.7 : 0.15;
        }
        if (stObj.collarMat) {
          stObj.collarMat.color.set(unlocked ? stObj.data.roof : '#475569');
        }
        if (stObj.archMat) {
          stObj.archMat.color.set(unlocked ? stObj.data.roof : '#475569');
        }
      }
    });

    // Position the tall glowing golden Target Beacon on the next active level
    if (this.targetBeaconGroup) {
      const targetSt = STATIONS.find((s) => s.kind === 'chapter' && s.chId === nextTarget);
      if (targetSt && !allDone) {
        const p = to3D(targetSt.x, targetSt.y);
        this.targetBeaconGroup.position.set(p.x, 0, p.z);
        this.targetBeaconGroup.visible = true;
      } else {
        this.targetBeaconGroup.visible = false;
      }
    }
  }

  private buildChapterRooftopEmblem(chId: number, accentColor: string): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.25, metalness: 0.45, emissive: accentColor, emissiveIntensity: 0.25 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

    if (chId === 1) {
      // Dumbbell / Bone emblem
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 10), whiteMat);
      bar.rotation.z = Math.PI / 2;
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), mat);
      b1.position.x = -0.75;
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), mat);
      b2.position.x = 0.75;
      g.add(bar, b1, b2);
    } else if (chId === 2) {
      // Sun / Season sphere with ring
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), mat);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 8, 24), whiteMat);
      ring.rotation.x = Math.PI / 3;
      g.add(sun, ring);
    } else if (chId === 3 || chId === 4) {
      // Sprout / Plant leaves
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.1, 8), mat);
      const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat);
      l1.scale.set(1.4, 0.5, 0.8);
      l1.position.set(0.45, 0.45, 0);
      const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), whiteMat);
      l2.scale.set(1.4, 0.5, 0.8);
      l2.position.set(-0.45, 0.35, 0);
      g.add(stem, l1, l2);
    } else if (chId === 5) {
      // Blossom flower
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), mat);
      g.add(center);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), whiteMat);
        p.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
        g.add(p);
      }
    } else if (chId === 6) {
      // Double Helix / Star
      const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), mat);
      const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 20), whiteMat);
      g.add(s1, s2);
    } else if (chId === 7) {
      // Egg + reef crystal
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), whiteMat);
      egg.scale.set(0.85, 1.25, 0.85);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 20), mat);
      ring.rotation.x = Math.PI / 2;
      g.add(egg, ring);
    } else if (chId === 8) {
      // Satellite dish
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.5, 14, 1, true), whiteMat);
      dish.rotation.x = -Math.PI / 3;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mat);
      tip.position.set(0, 0.45, 0.35);
      g.add(dish, tip);
    } else {
      // Water Drop
      const drop = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.15, 14), mat);
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), mat);
      base.position.y = -0.35;
      drop.position.y = 0.2;
      g.add(drop, base);
    }
    return g;
  }

  private buildStations(): void {
    STATIONS.forEach((s) => {
      const p = to3D(s.x, s.y);
      const sg = new THREE.Group();
      sg.position.set(p.x, 0, p.z);

      // Look toward plaza center
      const angToCenter = Math.atan2(-p.z, -p.x);
      sg.rotation.y = -angToCenter + Math.PI / 2;

      if (s.kind === 'chapter') {
        // Pedestal platform
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(3.9, 4.35, 0.55, 24),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
        );
        base.position.y = 0.28;
        base.receiveShadow = true;
        base.castShadow = true;
        sg.add(base);

        // Floor beacon ring
        const glowRingMat = new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.75, side: THREE.DoubleSide });
        const glowRing = new THREE.Mesh(
          new THREE.RingGeometry(4.0, 4.75, 32),
          glowRingMat
        );
        glowRing.rotation.x = -Math.PI / 2;
        glowRing.position.y = 0.06;
        sg.add(glowRing);

        // Translucent Lab Dome (higher saturation for visibility)
        const domeMat = new THREE.MeshStandardMaterial({
          color: s.color,
          emissive: s.color,
          emissiveIntensity: 0.16,
          roughness: 0.18,
          metalness: 0.15,
          transparent: true,
          opacity: 0.86,
          depthWrite: false
        });
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(3.25, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
          domeMat
        );
        dome.position.y = 0.55;
        dome.renderOrder = 2;
        sg.add(dome);

        // Roof collar & spire
        const collarMat = new THREE.MeshStandardMaterial({ color: s.roof, roughness: 0.35, metalness: 0.4 });
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(1.15, 1.4, 0.5, 16),
          collarMat
        );
        collar.position.y = 3.75;
        collar.castShadow = true;
        sg.add(collar);

        // Rotating rooftop science emblem
        const emblem = this.buildChapterRooftopEmblem(s.chId || 1, s.color);
        emblem.position.y = 4.75;
        sg.add(emblem);

        // Entrance doorway arch
        const archMat = new THREE.MeshStandardMaterial({ color: s.roof, roughness: 0.3, metalness: 0.35 });
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(1.25, 0.24, 10, 20, Math.PI),
          archMat
        );
        arch.position.set(0, 0.85, 3.25);
        sg.add(arch);

        // Invisible click proxy cylinder
        const proxy = new THREE.Mesh(
          new THREE.CylinderGeometry(4.4, 4.4, 5.5, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        proxy.position.y = 2.75;
        proxy.userData.station = s;
        sg.add(proxy);
        this.stationClickTargets.push(proxy);

        const badge = this.createStationBadgeSprite(s);
        badge.position.set(0, 6.95, 0);
        sg.add(badge);

        this.scene.add(sg);
        this.stationMeshes.push({
          data: s,
          group: sg,
          domeMat,
          glowRingMat,
          collarMat,
          archMat,
          emblem,
          badgeSprite: badge
        });
      } else {
        // Portal Station (Blitz, Exam, Shop)
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(3.4, 3.8, 0.5, 24),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38 })
        );
        base.position.y = 0.25;
        base.castShadow = true;
        base.receiveShadow = true;
        sg.add(base);

        const pMat = new THREE.MeshStandardMaterial({ color: s.roof, roughness: 0.3, metalness: 0.4 });
        const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 4.2, 12), pMat);
        pillarL.position.set(-2.2, 2.3, 0);
        pillarL.castShadow = true;
        const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 4.2, 12), pMat);
        pillarR.position.set(2.2, 2.3, 0);
        pillarR.castShadow = true;
        sg.add(pillarL, pillarR);

        const portalArch = new THREE.Mesh(
          new THREE.TorusGeometry(2.35, 0.32, 12, 28),
          new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.55, roughness: 0.2 })
        );
        portalArch.position.y = 3.2;
        sg.add(portalArch);

        const energyRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.12, 10, 24),
          new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: s.color, emissiveIntensity: 0.9 })
        );
        energyRing.position.y = 3.2;
        sg.add(energyRing);

        const proxy = new THREE.Mesh(
          new THREE.CylinderGeometry(3.8, 3.8, 5.5, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        proxy.position.y = 2.75;
        proxy.userData.station = s;
        sg.add(proxy);
        this.stationClickTargets.push(proxy);

        const badge = this.createStationBadgeSprite(s);
        badge.position.set(0, 6.8, 0);
        sg.add(badge);

        this.scene.add(sg);
        this.stationMeshes.push({ data: s, group: sg, energyRing, badgeSprite: badge });
      }
    });
  }

  private buildPlayerZain(): void {
    this.playerGroup = new THREE.Group();

    // Soft radial contact shadow
    const shadowTex = this.makeCanvasTexture(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(15,23,42,0.45)');
      g.addColorStop(1, 'rgba(15,23,42,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.05;
    this.playerGroup.add(shadow);
    this.zainParts.shadow = shadow;

    const bodyGroup = new THREE.Group();
    this.playerGroup.add(bodyGroup);
    this.zainParts.bodyGroup = bodyGroup;

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd2a6, roughness: 0.65 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const torsoMat = new THREE.MeshStandardMaterial({ color: 0x00b8ff, roughness: 0.4 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, roughness: 0.3, metalness: 0.4 });
    const emblemMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xffa000, emissiveIntensity: 0.35 });
    this.zainParts.torsoMat = torsoMat;
    this.zainParts.beltMat = beltMat;
    this.zainParts.emblemMat = emblemMat;

    // Legs (pivot at hip y = 0.85)
    const makeLeg = (xOff: number) => {
      const leg = new THREE.Group();
      leg.position.set(xOff, 0.85, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65 }));
      thigh.position.y = -0.35;
      thigh.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.52), shoeMat);
      shoe.position.set(0, -0.72, 0.08);
      shoe.castShadow = true;
      leg.add(thigh, shoe);
      return leg;
    };
    const leftLeg = makeLeg(-0.26);
    const rightLeg = makeLeg(0.26);
    bodyGroup.add(leftLeg, rightLeg);
    this.zainParts.leftLeg = leftLeg;
    this.zainParts.rightLeg = rightLeg;

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 0.95, 14), torsoMat);
    torso.position.y = 1.32;
    torso.castShadow = true;
    bodyGroup.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.16, 14), beltMat);
    belt.position.y = 0.94;
    bodyGroup.add(belt);

    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), emblemMat);
    emblem.position.set(0, 1.4, 0.48);
    bodyGroup.add(emblem);

    // Arms (pivot at shoulder y = 1.68)
    const makeArm = (xOff: number) => {
      const arm = new THREE.Group();
      arm.position.set(xOff, 1.68, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 10), torsoMat);
      sleeve.position.y = -0.32;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), skinMat);
      hand.position.y = -0.66;
      arm.add(sleeve, hand);
      return arm;
    };
    const leftArm = makeArm(-0.64);
    const rightArm = makeArm(0.64);
    bodyGroup.add(leftArm, rightArm);
    this.zainParts.leftArm = leftArm;
    this.zainParts.rightArm = rightArm;

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.28, 0);
    bodyGroup.add(headGroup);
    this.zainParts.headGroup = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 16), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // Hair cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.85 })
    );
    hair.rotation.x = -0.22;
    headGroup.add(hair);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b2540 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    eyeL.position.set(-0.2, 0.05, 0.51);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    eyeR.position.set(0.2, 0.05, 0.51);
    headGroup.add(eyeL, eyeR);
    this.zainParts.eyeL = eyeL;
    this.zainParts.eyeR = eyeR;

    // Smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x9f1239 })
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.14, 0.52);
    headGroup.add(smile);

    // Hat slot
    const hatSlot = new THREE.Group();
    hatSlot.position.y = 0.35;
    headGroup.add(hatSlot);
    this.zainParts.hatSlot = hatSlot;

    // Emote sprite
    const emoteMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
    this.zainEmoteSprite = new THREE.Sprite(emoteMat);
    this.zainEmoteSprite.position.set(0, 3.6, 0);
    this.zainEmoteSprite.scale.set(1.4, 1.4, 1);
    this.zainEmoteSprite.visible = false;
    this.playerGroup.add(this.zainEmoteSprite);

    const p0 = to3D(this.player.x, this.player.y);
    this.playerGroup.position.set(p0.x, 0, p0.z);
    this.scene.add(this.playerGroup);
  }

  private buildRoboFaheem(): void {
    this.roboGroup = new THREE.Group();

    const body = new THREE.Group();
    this.roboGroup.add(body);
    this.roboParts.body = body;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.55 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x00e5ff, emissiveIntensity: 0.45, roughness: 0.15 });
    const antTipMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xffd13b, emissiveIntensity: 0.9 });
    this.roboParts.bodyMat = bodyMat;
    this.roboParts.visorMat = visorMat;
    this.roboParts.antTipMat = antTipMat;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), bodyMat);
    head.position.y = 1.65;
    head.castShadow = true;
    body.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.2), visorMat);
    visor.position.set(0, 1.68, 0.36);
    body.add(visor);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const reL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    reL.position.set(-0.16, 1.68, 0.46);
    const reR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    reR.position.set(0.16, 1.68, 0.46);
    body.add(reL, reR);

    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    ant.position.y = 2.25;
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), antTipMat);
    antTip.position.y = 2.5;
    body.add(ant, antTip);

    // Side thruster pods
    const podGeo = new THREE.CylinderGeometry(0.1, 0.14, 0.34, 10);
    const podL = new THREE.Mesh(podGeo, bodyMat);
    podL.position.set(-0.52, 1.48, 0);
    const podR = new THREE.Mesh(podGeo, bodyMat);
    podR.position.set(0.52, 1.48, 0);
    body.add(podL, podR);

    // Hover thruster ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.06, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00e5ff, emissiveIntensity: 0.85 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.05;
    body.add(ring);
    this.roboParts.ring = ring;

    const p0 = to3D(this.robo.x, this.robo.y);
    this.roboGroup.position.set(p0.x, 0, p0.z);
    this.scene.add(this.roboGroup);
  }

  private buildTargetBeacon(): void {
    this.targetBeaconGroup = new THREE.Group();

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 2.6, 26, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffd13b,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.position.y = 13;
    this.targetBeaconGroup.add(beam);

    this.beaconCrown = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd13b,
        emissive: 0xffa000,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.5
      })
    );
    this.beaconCrown.position.y = 10.6;
    this.targetBeaconGroup.add(this.beaconCrown);

    this.beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(4.8, 5.5, 36),
      new THREE.MeshBasicMaterial({ color: 0xffd13b, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.y = 0.08;
    this.targetBeaconGroup.add(this.beaconRing);

    this.scene.add(this.targetBeaconGroup);
  }

  private buildGuideArrow(): void {
    this.guideArrowGroup = new THREE.Group();

    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xffd13b,
      emissive: 0xff9500,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.35
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.85), arrowMat);
    shaft.position.z = 2.05;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.78, 8), arrowMat);
    head.rotation.x = Math.PI / 2;
    head.position.z = 2.75;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.14), trimMat);
    collar.position.z = 2.35;

    this.guideArrowGroup.add(shaft, head, collar);
    this.guideArrowGroup.position.y = 0.7;
    this.scene.add(this.guideArrowGroup);
  }

  private makeCompetitorNameTexture(name: string, icon: string, score: number, color: string): THREE.CanvasTexture {
    return this.makeCanvasTexture(260, 74, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(15, 23, 42, 0.9)';
      c.beginPath();
      if (c.roundRect) c.roundRect(8, 8, w - 16, h - 16, 20);
      else c.rect(8, 8, w - 16, h - 16);
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = color;
      c.stroke();
      c.font = "400 22px 'Fredoka', sans-serif";
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffffff';
      c.fillText(`${icon} ${name} · ${score}pts`, w / 2, h / 2 + 1);
    });
  }

  private makeSpeechBubbleTexture(text: string, color: string): THREE.CanvasTexture {
    return this.makeCanvasTexture(420, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff';
      c.beginPath();
      if (c.roundRect) c.roundRect(10, 8, w - 20, h - 30, 22);
      else c.rect(10, 8, w - 20, h - 30);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = color;
      c.stroke();

      // Pointer triangle
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(w / 2 - 14, h - 22);
      c.lineTo(w / 2, h - 4);
      c.lineTo(w / 2 + 14, h - 22);
      c.closePath();
      c.fill();
      c.stroke();

      // Word wrap up to 2 lines
      c.font = "400 20px 'Nunito', sans-serif";
      c.fillStyle = '#0f172a';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const words = text.split(' ');
      let line1 = '';
      let line2 = '';
      for (const word of words) {
        if ((line1 + ' ' + word).trim().length <= 32 && line2 === '') {
          line1 = (line1 + ' ' + word).trim();
        } else {
          line2 = (line2 + ' ' + word).trim();
        }
      }
      if (line2) {
        c.fillText(line1, w / 2, 42, w - 42);
        c.fillText(line2, w / 2, 72, w - 42);
      } else {
        c.fillText(line1, w / 2, 56, w - 42);
      }
    });
  }

  private buildCompetitors(): void {
    const startAngles = [0.6, 2.2, 3.8, 5.2];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7c59f, roughness: 0.65 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

    VIRTUAL_PLAYERS.forEach((vp, idx) => {
      const ang = startAngles[idx % startAngles.length];
      const startX = CENTER_X + Math.cos(ang) * 260;
      const startY = CENTER_Y + Math.sin(ang) * 190;

      const group = new THREE.Group();
      const bodyGroup = new THREE.Group();
      group.add(bodyGroup);

      const torsoMat = new THREE.MeshStandardMaterial({ color: vp.outfitColor, roughness: 0.35 });
      const beltMat = new THREE.MeshStandardMaterial({ color: vp.accentColor, roughness: 0.3, metalness: 0.35 });

      const makeLeg = (xOff: number) => {
        const leg = new THREE.Group();
        leg.position.set(xOff, 0.85, 0);
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.62, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
        thigh.position.y = -0.34;
        thigh.castShadow = true;
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.48), shoeMat);
        shoe.position.set(0, -0.7, 0.06);
        leg.add(thigh, shoe);
        return leg;
      };
      const leftLeg = makeLeg(-0.24);
      const rightLeg = makeLeg(0.24);
      bodyGroup.add(leftLeg, rightLeg);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.4, 0.9, 12), torsoMat);
      torso.position.y = 1.3;
      torso.castShadow = true;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.15, 12), beltMat);
      belt.position.y = 0.94;
      bodyGroup.add(torso, belt);

      const makeArm = (xOff: number) => {
        const arm = new THREE.Group();
        arm.position.set(xOff, 1.65, 0);
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.58, 8), torsoMat);
        sleeve.position.y = -0.3;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
        hand.position.y = -0.62;
        arm.add(sleeve, hand);
        return arm;
      };
      const leftArm = makeArm(-0.6);
      const rightArm = makeArm(0.6);
      bodyGroup.add(leftArm, rightArm);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.22, 0);
      bodyGroup.add(headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), skinMat);
      head.castShadow = true;
      headGroup.add(head);

      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.54, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0x3b2314 : 0x1e293b, roughness: 0.85 })
      );
      hair.rotation.x = -0.2;
      headGroup.add(hair);

      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
      eyeL.position.set(-0.18, 0.05, 0.48);
      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
      eyeR.position.set(0.18, 0.05, 0.48);
      headGroup.add(eyeL, eyeR);

      // Distinct accessory hat per virtual competitor
      if (vp.hat === 'crown') {
        const crownMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, metalness: 0.8, roughness: 0.2 });
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 12), crownMat);
        band.position.y = 0.52;
        headGroup.add(band);
      } else if (vp.hat === 'wizard') {
        const wizMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5 });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 12), wizMat);
        cone.position.y = 0.78;
        headGroup.add(cone);
      } else if (vp.hat === 'goggles') {
        const lens = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.2, 0.16),
          new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.5 })
        );
        lens.position.set(0, 0.18, 0.46);
        headGroup.add(lens);
      } else {
        const capMat = new THREE.MeshStandardMaterial({ color: vp.outfitColor, roughness: 0.45 });
        const brim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.48), capMat);
        brim.position.set(0, 0.34, 0.46);
        headGroup.add(brim);
      }

      const nameTex = this.makeCompetitorNameTexture(vp.name, vp.avatarIcon, vp.startScore, vp.outfitColor);
      const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthWrite: false }));
      nameSprite.position.set(0, 3.45, 0);
      nameSprite.scale.set(4.6, 1.32, 1);
      group.add(nameSprite);

      const speechSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
      speechSprite.position.set(0, 5.1, 0);
      speechSprite.scale.set(7.6, 2.35, 1);
      speechSprite.visible = false;
      group.add(speechSprite);

      const p3 = to3D(startX, startY);
      group.position.set(p3.x, 0, p3.z);
      this.scene.add(group);

      const nextTarget = this.pickCompetitorWaypoint();
      this.competitors.push({
        def: vp,
        x: startX,
        y: startY,
        facingAngle: 0,
        walkT: 0,
        hopT: 0,
        targetX: nextTarget.x,
        targetY: nextTarget.y,
        waitTimer: 0.5 + idx * 0.4,
        speed: 145 + idx * 14,
        score: vp.startScore,
        ch: vp.startCh,
        group,
        bodyGroup,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        nameSprite,
        speechSprite,
        speechTimer: 0
      });
    });
  }

  private pickCompetitorWaypoint(): { x: number; y: number } {
    if (Math.random() < 0.65) {
      const chStations = STATIONS.filter((s) => s.kind === 'chapter');
      const pick = chStations[Math.floor(Math.random() * chStations.length)];
      return {
        x: pick.x + (Math.random() - 0.5) * 140,
        y: pick.y + (Math.random() - 0.5) * 120
      };
    }
    const a = Math.random() * Math.PI * 2;
    return {
      x: CENTER_X + Math.cos(a) * (240 + Math.random() * 480),
      y: CENTER_Y + Math.sin(a) * (180 + Math.random() * 340)
    };
  }

  public getCompetitorScores(): CompetitorScore[] {
    return this.competitors.map((c) => ({
      id: c.def.id,
      name: c.def.name,
      icon: c.def.avatarIcon,
      color: c.def.outfitColor,
      score: c.score,
      ch: c.ch
    }));
  }

  private showCompetitorTip(): void {
    if (!this.competitors.length) return;
    const st = this.callbacks.getState();
    const targetCh = getNextTargetChapter(st);
    const matchingTips = CURRICULUM_TIPS.filter((t) => t.ch === targetCh);
    const pool = Math.random() < 0.55 && matchingTips.length ? matchingTips : CURRICULUM_TIPS;
    const tipObj = pool[this.tipIndex % pool.length];
    this.tipIndex++;

    const speaker = this.competitors[this.tipIndex % this.competitors.length];
    const tex = this.makeSpeechBubbleTexture(tipObj.tip, speaker.def.outfitColor);
    const oldTex = speaker.speechSprite.material.map;
    speaker.speechSprite.material.map = tex;
    speaker.speechSprite.material.needsUpdate = true;
    oldTex?.dispose();
    speaker.speechSprite.visible = true;
    speaker.speechTimer = 4.8;
    speaker.hopT = 0.45;

    this.callbacks.onCompetitorTip?.(speaker.def.name, speaker.def.avatarIcon, tipObj.tip, tipObj.ch, speaker.def.outfitColor);
  }

  public walkToChapter(chId: number): void {
    const st = STATIONS.find((s) => s.kind === 'chapter' && s.chId === chId);
    if (!st) return;
    this.player.target = { x: st.x, y: st.y + 42, enterStation: st };
    const p3 = to3D(st.x, st.y + 42);
    this.targetRing.position.set(p3.x, 0.1, p3.z);
    this.targetRing.visible = true;
    this.spawnParticles(10, '#ffd13b');
  }

  public syncAppearance(force = false): void {
    const st = this.callbacks.getState();
    const sig = `${st.equipped.outfit}|${st.equipped.hat}|${st.equipped.robo}`;
    if (!force && sig === this.lastEquippedSig) return;
    this.lastEquippedSig = sig;

    const outfit = getShopItem('outfit', st.equipped.outfit);
    const hat = getShopItem('hat', st.equipped.hat);
    const roboSkin = getShopItem('robo', st.equipped.robo);

    if (this.zainParts.torsoMat) this.zainParts.torsoMat.color.set(outfit.color);
    if (this.zainParts.beltMat) this.zainParts.beltMat.color.set(outfit.accent || '#ffd13b');
    if (this.zainParts.emblemMat) {
      this.zainParts.emblemMat.color.set(outfit.accent || '#ffd13b');
      this.zainParts.emblemMat.emissive.set(outfit.accent || '#ffd13b');
    }

    // Rebuild 3D hat
    const slot = this.zainParts.hatSlot;
    if (slot) {
      while (slot.children.length) {
        const ch = slot.children[0];
        slot.remove(ch);
      }
      if (hat.id === 'cap') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.59, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: hat.color, roughness: 0.5 })
        );
        const brim = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.08, 0.55),
          new THREE.MeshStandardMaterial({ color: hat.color, roughness: 0.45 })
        );
        brim.position.set(0, 0.02, 0.52);
        slot.add(dome, brim);
      } else if (hat.id === 'goggles') {
        const strap = new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.06, 8, 24),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
        );
        strap.rotation.x = Math.PI / 2;
        strap.position.y = -0.15;
        const lensMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.5, roughness: 0.1, metalness: 0.4 });
        const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 14), lensMat);
        l1.rotation.x = Math.PI / 2;
        l1.position.set(-0.2, -0.1, 0.54);
        const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 14), lensMat);
        l2.rotation.x = Math.PI / 2;
        l2.position.set(0.2, -0.1, 0.54);
        slot.add(strap, l1, l2);
      } else if (hat.id === 'astro') {
        const glass = new THREE.Mesh(
          new THREE.SphereGeometry(0.78, 18, 14),
          new THREE.MeshStandardMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.45, roughness: 0.08, metalness: 0.35, depthWrite: false })
        );
        glass.position.y = -0.32;
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(0.62, 0.08, 8, 24),
          new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.6, roughness: 0.25 })
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = -0.82;
        slot.add(glass, rim);
      } else if (hat.id === 'crown') {
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, metalness: 0.85, roughness: 0.2 });
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.25, 16), goldMat);
        band.position.y = 0.22;
        slot.add(band);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 6), goldMat);
          sp.position.set(Math.cos(a) * 0.38, 0.46, Math.sin(a) * 0.38);
          slot.add(sp);
        }
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: 0xff4fa3, emissive: 0xff4fa3, emissiveIntensity: 0.6 }));
        gem.position.set(0, 0.25, 0.46);
        slot.add(gem);
      } else if (hat.id === 'wizard') {
        const hatMat = new THREE.MeshStandardMaterial({ color: 0x7c4dff, roughness: 0.55 });
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 20), hatMat);
        brim.position.y = 0.14;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.05, 16), hatMat);
        cone.position.y = 0.65;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xffd13b, emissiveIntensity: 0.8 }));
        star.position.y = 1.24;
        slot.add(brim, cone, star);
      }
    }

    if (this.roboParts.bodyMat) this.roboParts.bodyMat.color.set(roboSkin.color);
    if (this.roboParts.visorMat) this.roboParts.visorMat.emissive.set(roboSkin.color);
  }

  private spawnInitialOrbs(): void {
    for (let i = 0; i < 16; i++) this.spawnOrb(false);
    this.spawnOrb(true);
    this.spawnOrb(true);
  }

  public spawnOrb(isCrystal = false): void {
    for (let tries = 0; tries < 25; tries++) {
      const a = Math.random() * Math.PI * 2;
      const rx = 200 + Math.random() * 760;
      const ry = 180 + Math.random() * 500;
      const x = CENTER_X + Math.cos(a) * rx;
      const y = CENTER_Y + Math.sin(a) * ry;
      if (Math.hypot(x - CENTER_X, y - CENTER_Y) < 120) continue;

      const kind: 'coin' | 'gem' | 'crystal' = isCrystal ? 'crystal' : Math.random() < 0.24 ? 'gem' : 'coin';
      const g = new THREE.Group();
      if (kind === 'coin') {
        const m = new THREE.Mesh(this.coinGeo, this.coinMat);
        m.rotation.z = Math.PI / 2;
        m.castShadow = true;
        g.add(m);
      } else if (kind === 'gem') {
        const m = new THREE.Mesh(this.gemGeo, this.gemMat);
        m.castShadow = true;
        g.add(m);
      } else {
        const m = new THREE.Mesh(this.crystalGeo, this.crystalMat);
        const r = new THREE.Mesh(this.crystalRingGeo, this.crystalRingMat);
        r.rotation.x = Math.PI / 3;
        g.add(m, r);
      }

      const p = to3D(x, y);
      g.position.set(p.x, 1.1, p.z);
      this.scene.add(g);
      this.orbs.push({ id: Math.random().toString(36).slice(2), x, y, kind, bob: Math.random() * Math.PI * 2, mesh: g });
      break;
    }
  }

  public triggerJump(): void {
    if (this.player.z === 0) {
      this.player.vz = 320;
      sfx('jump');
      this.spawnParticles(6, '#00d4ff');
    }
  }

  public triggerDash(): void {
    if (this.player.dashTimer <= 0) {
      this.player.dashTimer = 0.28;
      sfx('dash');
      this.spawnParticles(10, '#ffd13b');
    }
  }

  public triggerEmote(em: string): void {
    this.player.emote = em;
    this.player.emoteTimer = 2.0;
    const tex = this.makeCanvasTexture(128, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(w / 2, h / 2, 50, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = '#ff4fa3';
      c.stroke();
      c.font = '58px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(em, w / 2, h / 2 + 4);
    });
    const old = this.zainEmoteSprite.material.map;
    this.zainEmoteSprite.material.map = tex;
    this.zainEmoteSprite.material.needsUpdate = true;
    old?.dispose();
    this.zainEmoteSprite.visible = true;
    sfx('emote');
  }

  public teleportToStation(station: StationDef): void {
    this.player.x = station.x;
    this.player.y = station.y + 85;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.target = null;
    this.targetRing.visible = false;
    this.robo.x = this.player.x - 55;
    this.robo.y = this.player.y;
    const p = to3D(this.player.x, this.player.y);
    this.camLookAt.set(p.x, 1.4, p.z);
    this.spawnParticles(12, '#00d4ff');
  }

  public resetCamera(): void {
    this.targetCamYaw = 0;
    this.targetCamPitch = 0.56;
    this.targetCamDist = 26;
  }

  private spawnParticles(count: number, colorHex: string): void {
    const p3 = to3D(this.player.x, this.player.y);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(p3.x + (Math.random() - 0.5) * 0.8, 0.7 + this.player.z * SCALE_3D, p3.z + (Math.random() - 0.5) * 0.8);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 1.5 + Math.random() * 3.5,
        vz: (Math.random() - 0.5) * 4.5,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private onContextRestored = (): void => {
    this.callbacks.onContextLost?.(false);
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.paused) return;
    const tag = (document.activeElement as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    this.keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerJump();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.triggerDash();
    } else if (e.code === 'KeyE' && this.nearbyStation) {
      this.callbacks.onEnterStation(this.nearbyStation);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys[e.code] = false;
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.paused) return;
    this.dragState = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false
    };
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragState.active || e.pointerId !== this.dragState.pointerId) return;
    const dx = e.clientX - this.dragState.lastX;
    const dy = e.clientY - this.dragState.lastY;
    this.dragState.lastX = e.clientX;
    this.dragState.lastY = e.clientY;
    if (Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY) > 6) {
      this.dragState.moved = true;
    }
    if (this.dragState.moved) {
      this.targetCamYaw -= dx * 0.0065;
      this.targetCamPitch = THREE.MathUtils.clamp(this.targetCamPitch + dy * 0.0055, 0.22, 1.28);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragState.active || e.pointerId !== this.dragState.pointerId) return;
    const wasTap = !this.dragState.moved;
    this.dragState.active = false;
    if (!wasTap || this.paused) return;

    const rect = this.canvas.getBoundingClientRect();
    _vec2A.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _vec2A.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_vec2A, this.camera);

    // 1. Check station click first
    const stHits = this.raycaster.intersectObjects(this.stationClickTargets, false);
    if (stHits.length > 0) {
      const st = stHits[0].object.userData.station as StationDef | undefined;
      if (st) {
        if (Math.hypot(this.player.x - st.x, this.player.y - st.y) <= st.r + 36) {
          this.callbacks.onEnterStation(st);
        } else {
          this.player.target = { x: st.x, y: st.y + 42, enterStation: st };
          const p3 = to3D(st.x, st.y + 42);
          this.targetRing.position.set(p3.x, 0.08, p3.z);
          this.targetRing.visible = true;
        }
        return;
      }
    }

    // 2. Raycast ground plane to walk
    const gHits = this.raycaster.intersectObject(this.groundPlane, false);
    if (gHits.length > 0) {
      const pt = gHits[0].point;
      const lx = CENTER_X + pt.x / SCALE_3D;
      const ly = CENTER_Y + pt.z / SCALE_3D;
      this.player.target = { x: lx, y: ly };
      this.targetRing.position.set(pt.x, 0.08, pt.z);
      this.targetRing.visible = true;
    }
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.paused) return;
    e.preventDefault();
    this.targetCamDist = THREE.MathUtils.clamp(this.targetCamDist + e.deltaY * 0.015, 13, 48);
  };

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(0.05, this.clock.getDelta() || 0.016);
      const elapsed = this.clock.elapsedTime;
      this.update(dt, elapsed);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number, elapsed: number): void {
    this.syncAppearance(false);

    // Animate fountain droplets
    this.fountainDrops.forEach((d) => {
      const t = (elapsed * d.speed + d.phase) % 1;
      const rad = 0.35 + t * 3.6;
      const y = 3.9 + Math.sin(t * Math.PI) * 1.65 - t * 2.9;
      d.mesh.position.set(Math.cos(d.angle) * rad, Math.max(0.9, y), Math.sin(d.angle) * rad);
    });

    // Animate clouds
    this.cloudGroups.forEach((c) => {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 95) c.group.position.x = -95;
    });

    // Animate station emblems, portal rings & target beacon
    this.stationMeshes.forEach((st, idx) => {
      if (st.emblem) {
        st.emblem.rotation.y = elapsed * 1.1 + idx;
        st.emblem.position.y = 4.75 + Math.sin(elapsed * 2 + idx) * 0.18;
      }
      if (st.energyRing) {
        st.energyRing.rotation.z = elapsed * 1.8;
        st.energyRing.rotation.y = Math.sin(elapsed * 1.4 + idx) * 0.35;
      }
    });

    if (this.targetBeaconGroup && this.targetBeaconGroup.visible) {
      this.beaconCrown.rotation.y = elapsed * 2.1;
      this.beaconCrown.position.y = 10.6 + Math.sin(elapsed * 3.0) * 0.45;
      const pulse = 1 + Math.sin(elapsed * 4.2) * 0.12;
      this.beaconRing.scale.setScalar(pulse);
    }

    // Animate collectible orbs
    this.orbs.forEach((o) => {
      o.mesh.rotation.y = elapsed * 2.2 + o.bob;
      o.mesh.position.y = 1.05 + Math.sin(elapsed * 3.2 + o.bob) * 0.22;
    });

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.scale.setScalar(Math.max(0.05, pt.life / pt.maxLife));
      }
    }

    if (!this.paused) {
      // Virtual competitors roam, score points, and share curriculum tips
      this.updateCompetitors(dt);

      // Camera-relative movement vector
      let ix = 0;
      let iy = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) iy -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) iy += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) ix -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) ix += 1;

      if (Math.hypot(this.joyVec.x, this.joyVec.y) > 0.08) {
        ix = this.joyVec.x;
        iy = this.joyVec.y;
      }

      const cosY = Math.cos(this.camYaw);
      const sinY = Math.sin(this.camYaw);
      let wx = ix * cosY + iy * sinY;
      let wy = -ix * sinY + iy * cosY;

      if (Math.hypot(ix, iy) > 0.05) {
        this.player.target = null;
        this.targetRing.visible = false;
      } else if (this.player.target) {
        const dx = this.player.target.x - this.player.x;
        const dy = this.player.target.y - this.player.y;
        const d = Math.hypot(dx, dy);
        if (d < 16) {
          const enterSt = this.player.target.enterStation;
          this.player.target = null;
          this.targetRing.visible = false;
          if (enterSt) this.callbacks.onEnterStation(enterSt);
        } else {
          wx = dx / d;
          wy = dy / d;
        }
      }

      const mag = Math.hypot(wx, wy);
      if (mag > 1) {
        wx /= mag;
        wy /= mag;
      }

      const speed = this.player.dashTimer > 0 ? 540 : 285;
      if (this.player.dashTimer > 0) this.player.dashTimer -= dt;

      this.player.vx = wx * speed;
      this.player.vy = wy * speed;
      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;

      // Keep on floating island ellipse
      const nx = (this.player.x - CENTER_X) / 1060;
      const ny = (this.player.y - CENTER_Y) / 760;
      const nd = Math.hypot(nx, ny);
      if (nd > 1) {
        this.player.x = CENTER_X + (nx / nd) * 1060;
        this.player.y = CENTER_Y + (ny / nd) * 760;
      }

      // Fountain center collision
      const fcDist = Math.hypot(this.player.x - CENTER_X, this.player.y - CENTER_Y);
      if (fcDist < 118) {
        const push = 118 / (fcDist || 1);
        this.player.x = CENTER_X + (this.player.x - CENTER_X) * push;
        this.player.y = CENTER_Y + (this.player.y - CENTER_Y) * push;
      }

      // Jump physics
      if (this.player.z > 0 || this.player.vz !== 0) {
        this.player.z += this.player.vz * dt;
        this.player.vz -= 960 * dt;
        if (this.player.z <= 0) {
          this.player.z = 0;
          this.player.vz = 0;
        }
      }

      // Facing & walk animation
      if (mag > 0.08) {
        this.player.walkT += dt * (this.player.dashTimer > 0 ? 18 : 11);
        const desiredAngle = Math.atan2(wx, wy);
        let diff = desiredAngle - this.player.facingAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.player.facingAngle += diff * Math.min(1, dt * 12);

        // Trail particles based on equipped trail
        if (Math.random() < (this.player.dashTimer > 0 ? 0.85 : 0.28)) {
          const trail = getShopItem('trail', this.callbacks.getState().equipped.trail);
          const col =
            trail.id === 'rainbow'
              ? ['#ff4fa3', '#ffd13b', '#16db93', '#00d4ff'][Math.floor(Math.random() * 4)]
              : trail.color;
          this.spawnParticles(1, col);
        }
      } else {
        this.player.walkT = 0;
      }

      // Collect orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        if (Math.hypot(this.player.x - o.x, this.player.y - o.y) < 44) {
          this.scene.remove(o.mesh);
          this.orbs.splice(i, 1);
          this.spawnParticles(8, o.kind === 'coin' ? '#ffd13b' : o.kind === 'gem' ? '#00e5ff' : '#c084fc');
          this.callbacks.onCollectOrb(o.kind, o.mesh.position.x, o.mesh.position.z);
          setTimeout(() => {
            if (!this.disposed) this.spawnOrb(o.kind === 'crystal');
          }, 5000);
        }
      }

      // Nearby station detection
      let found: StationDef | null = null;
      let bestDist = Infinity;
      for (const s of STATIONS) {
        const d = Math.hypot(this.player.x - s.x, this.player.y - s.y);
        if (d < s.r + 36 && d < bestDist) {
          bestDist = d;
          found = s;
        }
      }
      if (found?.id !== this.nearbyStation?.id) {
        this.nearbyStation = found;
        this.callbacks.onNearbyStationChange(found);
      }
    }

    // Update 3D Zain transform & articulated limbs
    const p3 = to3D(this.player.x, this.player.y);
    this.playerGroup.position.set(p3.x, 0, p3.z);
    if (this.zainParts.bodyGroup) {
      this.zainParts.bodyGroup.position.y = this.player.z * SCALE_3D;
      this.zainParts.bodyGroup.rotation.y = this.player.facingAngle;
    }
    if (this.zainParts.shadow) {
      const shScale = Math.max(0.45, 1 - this.player.z * 0.004);
      this.zainParts.shadow.scale.setScalar(shScale);
    }

    // Update 3D Guidance Arrow pointing toward next incomplete level
    if (this.guideArrowGroup) {
      const st = this.callbacks.getState();
      const nextCh = getNextTargetChapter(st);
      const nextCompleted = isChapterCompleted(st, nextCh);
      const targetSt = STATIONS.find((s) => s.kind === 'chapter' && s.chId === nextCh);
      if (targetSt && !nextCompleted) {
        const dx = targetSt.x - this.player.x;
        const dy = targetSt.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        this.guideArrowGroup.visible = dist > targetSt.r + 30;
        this.guideArrowGroup.position.set(p3.x, 0.7 + Math.sin(elapsed * 4) * 0.12, p3.z);
        this.guideArrowGroup.rotation.y = Math.atan2(dx, dy);
      } else {
        this.guideArrowGroup.visible = false;
      }
    }

    const swing = this.player.walkT > 0 ? Math.sin(this.player.walkT) * 0.65 : 0;
    if (this.zainParts.leftLeg) this.zainParts.leftLeg.rotation.x = swing;
    if (this.zainParts.rightLeg) this.zainParts.rightLeg.rotation.x = -swing;
    if (this.zainParts.leftArm) this.zainParts.leftArm.rotation.x = this.player.z > 5 ? -2.4 : -swing * 0.8;
    if (this.zainParts.rightArm) this.zainParts.rightArm.rotation.x = this.player.z > 5 ? -2.4 : swing * 0.8;

    // Blinking eyes
    this.blinkTimer += dt;
    const blinking = this.blinkTimer % 4.2 > 4.05;
    if (this.zainParts.eyeL && this.zainParts.eyeR) {
      const sy = blinking ? 0.15 : 1;
      this.zainParts.eyeL.scale.y = sy;
      this.zainParts.eyeR.scale.y = sy;
    }

    // Emote timer
    if (this.player.emoteTimer > 0) {
      this.player.emoteTimer -= dt;
      this.zainEmoteSprite.position.y = 3.5 + this.player.z * SCALE_3D + Math.sin(elapsed * 6) * 0.12;
      if (this.player.emoteTimer <= 0) this.zainEmoteSprite.visible = false;
    }

    // Update Robo-Faheem follow
    const targetRx = this.player.x - Math.sin(this.player.facingAngle) * 48 - Math.cos(this.player.facingAngle) * 32;
    const targetRy = this.player.y - Math.cos(this.player.facingAngle) * 48 + Math.sin(this.player.facingAngle) * 32;
    this.robo.x = THREE.MathUtils.damp(this.robo.x, targetRx, 5.5, dt);
    this.robo.y = THREE.MathUtils.damp(this.robo.y, targetRy, 5.5, dt);
    const r3 = to3D(this.robo.x, this.robo.y);
    this.roboGroup.position.set(r3.x, Math.sin(elapsed * 3.4) * 0.24, r3.z);
    this.roboGroup.rotation.y = this.player.facingAngle;
    if (this.roboParts.ring) this.roboParts.ring.rotation.z = elapsed * 4;

    // Smoothly damp 3D camera orbit & target
    this.camYaw = THREE.MathUtils.damp(this.camYaw, this.targetCamYaw, 10, dt);
    this.camPitch = THREE.MathUtils.damp(this.camPitch, this.targetCamPitch, 10, dt);
    this.camDist = THREE.MathUtils.damp(this.camDist, this.targetCamDist, 10, dt);

    _vec3A.set(p3.x, 1.4 + this.player.z * SCALE_3D * 0.35, p3.z);
    this.camLookAt.x = THREE.MathUtils.damp(this.camLookAt.x, _vec3A.x, 8, dt);
    this.camLookAt.y = THREE.MathUtils.damp(this.camLookAt.y, _vec3A.y, 8, dt);
    this.camLookAt.z = THREE.MathUtils.damp(this.camLookAt.z, _vec3A.z, 8, dt);

    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist;
    this.camera.position.set(
      this.camLookAt.x + Math.sin(this.camYaw) * horiz,
      this.camLookAt.y + vert,
      this.camLookAt.z + Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(this.camLookAt);
  }

  private updateCompetitors(dt: number): void {
    this.tipCycleTimer -= dt;
    if (this.tipCycleTimer <= 0) {
      this.tipCycleTimer = 5.4;
      this.showCompetitorTip();
    }

    this.scoreTickTimer -= dt;
    if (this.scoreTickTimer <= 0 && this.competitors.length > 0) {
      this.scoreTickTimer = 4.6;
      const gainer = this.competitors[Math.floor(Math.random() * this.competitors.length)];
      gainer.score += 10 + Math.floor(Math.random() * 12);
      if (Math.random() < 0.25 && gainer.ch < 9) gainer.ch += 1;
      gainer.hopT = 0.4;
      const nextNameTex = this.makeCompetitorNameTexture(gainer.def.name, gainer.def.avatarIcon, gainer.score, gainer.def.outfitColor);
      const oldNameTex = gainer.nameSprite.material.map;
      gainer.nameSprite.material.map = nextNameTex;
      gainer.nameSprite.material.needsUpdate = true;
      oldNameTex?.dispose();
      this.callbacks.onLeaderboardTick?.(this.getCompetitorScores());
    }

    this.competitors.forEach((c) => {
      if (c.speechTimer > 0) {
        c.speechTimer -= dt;
        if (c.speechTimer <= 0) c.speechSprite.visible = false;
      }

      if (c.hopT > 0) {
        c.hopT = Math.max(0, c.hopT - dt);
        c.bodyGroup.position.y = Math.sin((c.hopT / 0.45) * Math.PI) * 0.75;
      } else {
        c.bodyGroup.position.y = 0;
      }

      if (c.waitTimer > 0) {
        c.waitTimer -= dt;
        c.walkT = 0;
      } else {
        const dx = c.targetX - c.x;
        const dy = c.targetY - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 22) {
          c.waitTimer = 0.8 + Math.random() * 1.4;
          const next = this.pickCompetitorWaypoint();
          c.targetX = next.x;
          c.targetY = next.y;
        } else {
          const vx = dx / dist;
          const vy = dy / dist;
          c.x += vx * c.speed * dt;
          c.y += vy * c.speed * dt;

          // Keep outside central fountain
          const fcDist = Math.hypot(c.x - CENTER_X, c.y - CENTER_Y);
          if (fcDist < 125) {
            const push = 125 / (fcDist || 1);
            c.x = CENTER_X + (c.x - CENTER_X) * push;
            c.y = CENTER_Y + (c.y - CENTER_Y) * push;
          }

          c.walkT += dt * 10;
          const desired = Math.atan2(vx, vy);
          let diff = desired - c.facingAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          c.facingAngle += diff * Math.min(1, dt * 8);
        }
      }

      const cp = to3D(c.x, c.y);
      c.group.position.set(cp.x, 0, cp.z);
      c.bodyGroup.rotation.y = c.facingAngle;

      const swing = c.walkT > 0 ? Math.sin(c.walkT) * 0.6 : 0;
      c.leftLeg.rotation.x = swing;
      c.rightLeg.rotation.x = -swing;
      c.leftArm.rotation.x = -swing * 0.75;
      c.rightArm.rotation.x = swing * 0.75;
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.stationMeshes.forEach((s) => s.badgeSprite.material.map?.dispose());
    this.competitors.forEach((c) => {
      c.nameSprite.material.map?.dispose();
      c.speechSprite.material.map?.dispose();
    });
    this.renderer.dispose();
  }
}
