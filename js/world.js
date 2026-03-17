import * as THREE from 'three';
import { MAP_SIZE, WALL_HEIGHT, WALL_THICKNESS } from './constants.js';

/* ---- procedural texture helper ---- */
function makeTex(base, accent, tileSize = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = tileSize;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, tileSize, tileSize);
  // noise
  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * tileSize, Math.random() * tileSize, 2, 2);
  }
  if (accent) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, tileSize, tileSize);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---- Map layout ---- */
// Each wall: [centerX, centerZ, sizeX, sizeZ]
const WALL_DEFS = [
  // outer boundary
  [0, -MAP_SIZE / 2, MAP_SIZE + WALL_THICKNESS, WALL_THICKNESS],
  [0,  MAP_SIZE / 2, MAP_SIZE + WALL_THICKNESS, WALL_THICKNESS],
  [-MAP_SIZE / 2, 0, WALL_THICKNESS, MAP_SIZE],
  [ MAP_SIZE / 2, 0, WALL_THICKNESS, MAP_SIZE],

  // central building
  [0, -4, 8, WALL_THICKNESS],
  [0,  4, 8, WALL_THICKNESS],
  [-4, 0, WALL_THICKNESS, 8],
  [ 4, 0, WALL_THICKNESS, 8],
  // openings (will override above — we just make openings by shorter walls)
  // let's redefine central as L-shapes for openings
];

// Redefine properly: central structure with 4 openings
const WALLS = [
  // outer
  [0, -MAP_SIZE/2, MAP_SIZE + 0.6, WALL_THICKNESS],
  [0,  MAP_SIZE/2, MAP_SIZE + 0.6, WALL_THICKNESS],
  [-MAP_SIZE/2, 0, WALL_THICKNESS, MAP_SIZE],
  [ MAP_SIZE/2, 0, WALL_THICKNESS, MAP_SIZE],

  // central block — 4 wall segments with gaps for doorways
  [-2.5, -4,  3, WALL_THICKNESS],  // N left
  [ 2.5, -4,  3, WALL_THICKNESS],  // N right
  [-2.5,  4,  3, WALL_THICKNESS],  // S left
  [ 2.5,  4,  3, WALL_THICKNESS],  // S right
  [-4, -2.5, WALL_THICKNESS, 3],   // W top
  [-4,  2.5, WALL_THICKNESS, 3],   // W bottom
  [ 4, -2.5, WALL_THICKNESS, 3],   // E top
  [ 4,  2.5, WALL_THICKNESS, 3],   // E bottom

  // NW room
  [-14, -14, 8, WALL_THICKNESS],   // N wall
  [-14, -10, 8, WALL_THICKNESS],   // S wall (with gap)
  [-18, -12, WALL_THICKNESS, 4],   // W wall
  [-10.5, -12, WALL_THICKNESS, 4],

  // SE room
  [14, 14, 8, WALL_THICKNESS],
  [14, 10, 8, WALL_THICKNESS],
  [18, 12, WALL_THICKNESS, 4],
  [10.5, 12, WALL_THICKNESS, 4],

  // corridor walls
  [-8,  8, 6, WALL_THICKNESS],
  [ 8, -8, 6, WALL_THICKNESS],

  // side barriers
  [-12, 0, 3, WALL_THICKNESS],
  [ 12, 0, 3, WALL_THICKNESS],
  [0, -12, WALL_THICKNESS, 3],
  [0,  12, WALL_THICKNESS, 3],
];

// Crates: [x, z, size, stackCount]
const CRATE_DEFS = [
  [-6,  -6, 1.0, 1],
  [ 6,   6, 1.0, 1],
  [-3,   7, 1.2, 1],
  [ 3,  -7, 1.2, 1],
  [-8,  -2, 1.0, 2],
  [ 8,   2, 1.0, 2],
  [-15, -1, 1.0, 1],
  [ 15,  1, 1.0, 1],
  [0,    0, 1.4, 1],   // center crate
  [-1.5, 0, 1.0, 1],
  [ 1.5, 0, 1.0, 1],
  [-16, -12, 0.8, 1],
  [ 16,  12, 0.8, 1],
];

export class World {
  constructor(scene) {
    this.scene = scene;
    this.colliders2D = [];   // {minX, minZ, maxX, maxZ} for player movement
    this.colliders3D = [];   // {minX,minY,minZ,maxX,maxY,maxZ} for raycasting
    this.enemySpawns = [
      { x: -16, z: -12 }, { x: 16, z: 12 },
      { x: -12, z:  10 }, { x: 12, z: -10 },
      { x:  -6, z: -15 }, { x:  6, z:  15 },
      { x: -16, z:   5 }, { x: 16, z:  -5 },
    ];
    this._build();
  }

  _build() {
    const s = this.scene;

    // --- Lighting ---
    s.background = new THREE.Color(0x6688aa);
    s.fog = new THREE.Fog(0x6688aa, 25, 55);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    s.add(ambient);

    const sun = new THREE.DirectionalLight(0xffeedd, 1.0);
    sun.position.set(10, 20, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -MAP_SIZE / 2;
    sun.shadow.camera.right = MAP_SIZE / 2;
    sun.shadow.camera.top = MAP_SIZE / 2;
    sun.shadow.camera.bottom = -MAP_SIZE / 2;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 60;
    s.add(sun);

    // --- Materials ---
    const floorTex = makeTex('#556060', '#4a5555');
    floorTex.repeat.set(MAP_SIZE / 2, MAP_SIZE / 2);
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 });

    const wallTex = makeTex('#787878', '#6a6a6a');
    wallTex.repeat.set(2, 1);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });

    const crateTex = makeTex('#8B6914', '#6B4F10');
    const crateMat = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.8 });

    // --- Floor ---
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(MAP_SIZE, MAP_SIZE),
      floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    s.add(floor);

    // --- Walls ---
    for (const [cx, cz, sx, sz] of WALLS) {
      this._addWall(cx, cz, sx, sz, wallMat);
    }

    // --- Crates ---
    for (const [cx, cz, size, stack] of CRATE_DEFS) {
      for (let i = 0; i < stack; i++) {
        this._addCrate(cx, cz, size, i * size, crateMat);
      }
    }
  }

  _addWall(cx, cz, sx, sz, mat) {
    const h = WALL_HEIGHT;
    const geo = new THREE.BoxGeometry(sx, h, sz);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    this.colliders2D.push({
      minX: cx - sx / 2, minZ: cz - sz / 2,
      maxX: cx + sx / 2, maxZ: cz + sz / 2,
    });
    this.colliders3D.push({
      minX: cx - sx / 2, minY: 0,       minZ: cz - sz / 2,
      maxX: cx + sx / 2, maxY: h,       maxZ: cz + sz / 2,
    });
  }

  _addCrate(cx, cz, size, baseY, mat) {
    const geo = new THREE.BoxGeometry(size, size, size);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, baseY + size / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    this.colliders2D.push({
      minX: cx - size / 2, minZ: cz - size / 2,
      maxX: cx + size / 2, maxZ: cz + size / 2,
    });
    this.colliders3D.push({
      minX: cx - size / 2, minY: baseY,          minZ: cz - size / 2,
      maxX: cx + size / 2, maxY: baseY + size,    maxZ: cz + size / 2,
    });
  }
}
