import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Game, squareName } from './chess.js';
import { bestMove } from './ai.js';
import { SQUARE_BUILDINGS, STOLPERSTEINE, buildBuilding, buildPerimeterLandmark, makePlaque, makeStolperstein } from './landmarks.js';

const BOARD_TOP = 0.35;
const LETTERS = 'ABCDEFGH';
const GLYPHS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

let scene, camera, renderer, controls, composer;
let game = new Game();
let piecesGroup, dotsGroup;
let pieceMeshes = new Map();
let selected = null;
let legalForSelected = [];
let busy = false;
let tweens = [];
let tiles = [];
let mouseNdc = null;
let capturedByWhite = [];
let capturedByBlack = [];
let moveLog = [];

const tilePos = (i) => ({ x: (i & 7) - 3.5, z: 3.5 - (i >> 3) });

function makeTextTexture(text, { size = 256, bg, fg, sub = null, subFg = null } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, size - 28, size - 28);
  ctx.globalAlpha = 1;
  ctx.fillStyle = fg;
  ctx.font = `bold ${size * 0.42}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, sub ? size * 0.42 : size / 2);
  if (sub) {
    ctx.font = `bold ${size * 0.16}px Georgia, serif`;
    ctx.fillStyle = subFg || fg;
    ctx.globalAlpha = 0.75;
    ctx.fillText(sub, size / 2, size * 0.74);
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function makeStoneTileTexture(name, light) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const base = light ? '#e6dcc4' : '#42536a';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const slabs = 4, cell = size / slabs;
  for (let r = 0; r < slabs; r++) {
    for (let f = 0; f < slabs; f++) {
      const off = (r + f) % 2 ? 0.5 : 0;
      const v = (Math.sin(r * 12.9898 + f * 78.233) * 43758.5453) % 1;
      ctx.fillStyle = light
        ? `rgba(${120 + v * 30},${110 + v * 25},${90 + v * 20},0.18)`
        : `rgba(${10 + v * 20},${16 + v * 20},${28 + v * 25},0.22)`;
      ctx.fillRect(f * cell + 2 + off * 4, r * cell + 2, cell - 4, cell - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(f * cell + 2 + off * 4, r * cell + 2, cell - 4, 3);
    }
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  ctx.strokeStyle = light ? '#8a7f68' : '#2c3644';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, size - 8, size - 8);
  ctx.fillStyle = light ? '#453d2e' : '#e9e0c9';
  ctx.font = `bold ${size * 0.4}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 6;
  ctx.fillText(name, size / 2, size * 0.44);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.7;
  ctx.font = `bold ${size * 0.14}px Georgia, serif`;
  ctx.fillText('MANNHEIM', size / 2, size * 0.74);
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function makePavingTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#161d27';
  ctx.fillRect(0, 0, size, size);
  const cell = 64;
  for (let r = 0; r < size / cell; r++) {
    for (let f = 0; f < size / cell; f++) {
      const v = Math.random();
      ctx.fillStyle = `rgba(${30 + v * 14},${38 + v * 14},${50 + v * 16},1)`;
      ctx.fillRect(f * cell + 2, r * cell + 2, cell - 4, cell - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(f * cell + 2, r * cell + 2, cell - 4, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function makeStreetTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#20262e';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.06})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, 10, size);
  ctx.fillRect(0, 0, size, 10);
  ctx.fillStyle = '#d8d2b8';
  for (let y = 22; y < size; y += 44) {
    ctx.fillRect(3, y, 4, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function makeSkylineTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d1218';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 10; y < 246; y += 16) {
    for (let x = 8; x < 120; x += 16) {
      ctx.fillStyle = Math.random() < 0.35 ? '#c9a45a' : '#131a24';
      ctx.fillRect(x, y, 10, 11);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEnvironment() {
  scene.background = new THREE.Color(0x0d1218);
  scene.fog = new THREE.Fog(0x0d1218, 34, 78);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(60, 48),
    new THREE.MeshStandardMaterial({ map: makePavingTexture(), roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  scene.add(ground);

  const skylineTex = makeSkylineTexture();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + 0.12;
    const dist = 17 + (i % 5) * 2.2;
    const w = 2.5 + (i * 7 % 4), h = 2.5 + (i * 13 % 6), d = 2.5 + (i * 5 % 3);
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ map: skylineTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: skylineTex, emissiveIntensity: 0.55 })
    );
    b.position.set(Math.cos(a) * dist, -0.5 + h / 2, Math.sin(a) * dist);
    scene.add(b);
  }

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(9.4, 0.5, 9.4, 4, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.5, metalness: 0.15 })
  );
  frame.position.y = -0.25;
  frame.receiveShadow = true;
  frame.castShadow = true;
  scene.add(frame);

  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshStandardMaterial({ map: makeStreetTexture(), roughness: 0.95 })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = 0.005;
  street.receiveShadow = true;
  scene.add(street);

  const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x2a2118, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2dd, 2.4);
  sun.position.set(9, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.far = 50;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x88aaff, 0.5);
  fill.position.set(-8, 10, -6);
  scene.add(fill);

  buildBoardTiles();
  buildEdgeLabels();
  buildLandmarks();
}

function buildBoardTiles() {
  const sideMatLight = new THREE.MeshStandardMaterial({ color: 0x8a7f68, roughness: 0.9 });
  const sideMatDark = new THREE.MeshStandardMaterial({ color: 0x2c3644, roughness: 0.9 });
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const i = r * 8 + f;
      const light = (r + f) % 2 === 0;
      const name = LETTERS[f] + (r + 1);
      const topTex = makeStoneTileTexture(name, light);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.7 });
      const sideMat = light ? sideMatLight : sideMatDark;
      const tile = new THREE.Mesh(
        new RoundedBoxGeometry(0.88, 0.35, 0.88, 3, 0.03),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
      );
      const p = tilePos(i);
      tile.position.set(p.x, 0.175, p.z);
      tile.receiveShadow = true;
      tile.castShadow = true;
      tile.userData.square = i;
      const b = SQUARE_BUILDINGS[name];
      tile.userData.label = b ? b.label : null;
      const corner = ((f + r) % 2 === 0) ? 0.37 : -0.37;
      const replica = buildBuilding(b ? b.kind : 'city', i);
      const bb = new THREE.Box3().setFromObject(replica);
      const size = bb.getSize(new THREE.Vector3());
      replica.scale.setScalar(0.92 / Math.max(size.x, size.z, 0.001));
      replica.position.set(p.x, BOARD_TOP, p.z);
      if (STOLPERSTEINE.includes(name)) {
        const stone = makeStolperstein();
        stone.position.set(p.x - corner * 0.8, BOARD_TOP + 0.014, p.z - corner * 0.8);
        scene.add(stone);
        tile.userData.label = (tile.userData.label ? tile.userData.label + ' · ' : '') + 'Stolperstein';
      }
      scene.add(replica);
      scene.add(tile);
      tiles.push(tile);
    }
  }
}

function buildEdgeLabels() {
  for (let f = 0; f < 8; f++) {
    const tex = makeTextTexture(LETTERS[f], { size: 128, bg: '#1c2634', fg: '#cfd9e6' });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(f - 3.5, 0.012, 4.55);
    scene.add(m);
    const m2 = m.clone();
    m2.position.set(f - 3.5, 0.012, -4.55);
    scene.add(m2);
  }
  for (let r = 0; r < 8; r++) {
    const tex = makeTextTexture(String(r + 1), { size: 128, bg: '#1c2634', fg: '#cfd9e6' });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(-4.55, 0.012, 3.5 - r);
    scene.add(m);
    const m2 = m.clone();
    m2.position.set(4.55, 0.012, 3.5 - r);
    scene.add(m2);
  }
}

function buildLandmarks() {
  const spots = [
    ['wasserturm', -6.4, 6.4, 6.8, 1.0],
    ['rosengarten', 6.6, 6.2, 3.2, 0.75],
    ['bahnhof', -6.8, -5.8, 3.4, 0.8],
    ['kirche', 6.8, -6.2, 4.6, 1.0],
    ['moschee', 0.5, 7.6, 4.4, 1.0],
  ];
  for (const [name, x, z, labelY, s] of spots) {
    const lm = buildPerimeterLandmark(name);
    if (!lm) continue;
    lm.group.scale.setScalar(s);
    lm.group.position.set(x, -0.5, z);
    scene.add(lm.group);
    const plaque = makePlaque(lm.label);
    const len = Math.hypot(x, z) || 1;
    plaque.position.set((x / len) * (len - 2.6), -0.46, (z / len) * (len - 2.6));
    plaque.rotation.y = Math.atan2(-x, -z);
    scene.add(plaque);
  }

  const signTex = makeTextTexture('MANNHEIM · QUADRATE', { size: 512, bg: '#101820', fg: '#e8c96a' });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 1.5),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
  );
  sign.position.set(0, 1.6, -6.4);
  scene.add(sign);
}

const PROFILES = {
  p: [[0.001,0],[0.19,0],[0.215,0.02],[0.20,0.05],[0.13,0.09],[0.10,0.15],[0.105,0.19],[0.14,0.22],[0.115,0.28],[0.075,0.32],[0.06,0.35],[0.001,0.38]],
  r: [[0.001,0],[0.21,0],[0.235,0.02],[0.225,0.05],[0.15,0.09],[0.155,0.30],[0.165,0.35],[0.235,0.38],[0.235,0.46],[0.175,0.46],[0.175,0.41],[0.001,0.41]],
  b: [[0.001,0],[0.20,0],[0.225,0.02],[0.215,0.05],[0.135,0.09],[0.105,0.16],[0.11,0.22],[0.16,0.27],[0.135,0.33],[0.075,0.39],[0.105,0.43],[0.075,0.47],[0.05,0.51],[0.001,0.55]],
  q: [[0.001,0],[0.235,0],[0.255,0.02],[0.245,0.05],[0.155,0.10],[0.12,0.20],[0.125,0.28],[0.175,0.34],[0.145,0.42],[0.215,0.48],[0.215,0.54],[0.001,0.54]],
  k: [[0.001,0],[0.245,0],[0.265,0.02],[0.255,0.05],[0.165,0.10],[0.13,0.22],[0.135,0.30],[0.185,0.37],[0.15,0.46],[0.225,0.52],[0.225,0.58],[0.001,0.58]],
};

function knightGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.16, 0.0);
  s.lineTo(0.16, 0.0);
  s.lineTo(0.18, 0.07);
  s.lineTo(0.13, 0.30);
  s.lineTo(0.05, 0.44);
  s.lineTo(-0.02, 0.58);
  s.lineTo(-0.10, 0.68);
  s.lineTo(-0.16, 0.72);
  s.lineTo(-0.13, 0.62);
  s.lineTo(-0.05, 0.52);
  s.lineTo(-0.13, 0.42);
  s.lineTo(-0.17, 0.28);
  s.lineTo(-0.14, 0.10);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  g.center();
  return g;
}

const geoCache = {};
function pieceGeometry(type) {
  if (geoCache[type]) return geoCache[type];
  let g;
  if (type === 'n') {
    g = knightGeometry();
  } else {
    g = new THREE.LatheGeometry(PROFILES[type].map(p => new THREE.Vector2(p[0], p[1])), 48);
  }
  g.computeBoundingBox();
  const h = g.boundingBox.max.y - g.boundingBox.min.y;
  const target = { p: 0.55, r: 0.62, b: 0.68, q: 0.78, k: 0.85, n: 0.66 }[type];
  g.scale(target / h, target / h, target / h);
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox.min.y, 0);
  geoCache[type] = g;
  return g;
}

function makePieceMesh(type, color) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: color === 'w' ? 0xf3ead8 : 0x23272e,
    roughness: color === 'w' ? 0.32 : 0.42,
    metalness: color === 'w' ? 0.05 : 0.45,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
  });
  const group = new THREE.Group();
  const body = new THREE.Mesh(pieceGeometry(type), mat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  const baseR = { p: 0.30, r: 0.33, b: 0.31, q: 0.36, k: 0.37, n: 0.30 }[type];
  const ring = new THREE.Mesh(new THREE.TorusGeometry(baseR, 0.028, 12, 40), mat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.028;
  ring.castShadow = true;
  group.add(ring);
  if (type === 'p') {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), mat);
    head.position.y = 0.42;
    head.castShadow = true;
    group.add(head);
  } else if (type === 'r') {
    for (let k = 0; k < 4; k++) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.08), mat);
      const a = (k / 4) * Math.PI * 2;
      merlon.position.set(Math.cos(a) * 0.185, 0.47, Math.sin(a) * 0.185);
      merlon.castShadow = true;
      group.add(merlon);
    }
  } else if (type === 'b') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mat);
    ball.position.y = 0.58;
    group.add(ball);
  } else if (type === 'q') {
    for (let k = 0; k < 8; k++) {
      const spike = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), mat);
      const a = (k / 8) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 0.185, 0.55, Math.sin(a) * 0.185);
      group.add(spike);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), mat);
    crown.position.y = 0.56;
    group.add(crown);
  } else if (type === 'k') {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.05), mat);
    v.position.y = 0.64;
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.045), mat);
    h.position.y = 0.68;
    v.castShadow = h.castShadow = true;
    group.add(v, h);
  }
  group.userData.type = type;
  group.userData.color = color;
  return group;
}

function rebuildPieces() {
  while (piecesGroup.children.length) piecesGroup.remove(piecesGroup.children[0]);
  pieceMeshes = new Map();
  for (let i = 0; i < 64; i++) {
    const p = game.board[i];
    if (!p) continue;
    const mesh = makePieceMesh(p.t, p.c);
    const pos = tilePos(i);
    mesh.position.set(pos.x, BOARD_TOP, pos.z);
    mesh.userData.square = i;
    piecesGroup.add(mesh);
    pieceMeshes.set(i, mesh);
  }
}

function showDots(moves) {
  while (dotsGroup.children.length) dotsGroup.remove(dotsGroup.children[0]);
  for (const m of moves) {
    const pos = tilePos(m.to);
    let dot;
    if (m.captured || m.ep) {
      dot = new THREE.Mesh(
        new THREE.RingGeometry(0.30, 0.40, 32),
        new THREE.MeshBasicMaterial({ color: 0xff5566, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
      );
    } else {
      dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.13, 24),
        new THREE.MeshBasicMaterial({ color: 0x39d98a, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
    }
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(pos.x, BOARD_TOP + 0.012, pos.z);
    dotsGroup.add(dot);
  }
}

function clearSelection() {
  if (selected !== null && pieceMeshes.get(selected)) {
    pieceMeshes.get(selected).traverse(o => { if (o.material) o.material.emissive = new THREE.Color(0x000000); });
  }
  selected = null;
  legalForSelected = [];
  while (dotsGroup.children.length) dotsGroup.remove(dotsGroup.children[0]);
}

function tweenTo(mesh, x, z, dur = 0.35) {
  tweens.push({ mesh, from: mesh.position.clone(), to: new THREE.Vector3(x, BOARD_TOP, z), t: 0, dur });
}

async function applyMove(m, animate) {
  const mover = game.turn;
  const fromPos = tilePos(m.from);
  const toPos = tilePos(m.to);
  game.make(m);

  const mesh = pieceMeshes.get(m.from);
  pieceMeshes.delete(m.from);

  if (m.ep) {
    const capIdx = m.to + (mover === 'w' ? -8 : 8);
    const capMesh = pieceMeshes.get(capIdx);
    if (capMesh) { piecesGroup.remove(capMesh); pieceMeshes.delete(capIdx); }
    capturedBy(mover).push('p');
  } else if (m.captured) {
    const capMesh = pieceMeshes.get(m.to);
    if (capMesh) { piecesGroup.remove(capMesh); pieceMeshes.delete(m.to); }
    capturedBy(mover).push(m.captured.t);
  }

  if (m.castle === 'K' || m.castle === 'Q') {
    const rookFrom = m.castle === 'K' ? m.to + 1 : m.to - 2;
    const rookTo = m.castle === 'K' ? m.to - 1 : m.to + 1;
    const rook = pieceMeshes.get(rookFrom);
    pieceMeshes.delete(rookFrom);
    pieceMeshes.set(rookTo, rook);
    rook.userData.square = rookTo;
    const rp = tilePos(rookTo);
    if (animate) tweenTo(rook, rp.x, rp.z, 0.3); else rook.position.set(rp.x, BOARD_TOP, rp.z);
  }

  let finalMesh = mesh;
  if (m.promo) {
    piecesGroup.remove(mesh);
    finalMesh = makePieceMesh(m.promo, mover);
    finalMesh.userData.square = m.to;
    piecesGroup.add(finalMesh);
  } else {
    finalMesh.userData.square = m.to;
    piecesGroup.add(finalMesh);
  }
  pieceMeshes.set(m.to, finalMesh);
  if (animate) tweenTo(finalMesh, toPos.x, toPos.z); else finalMesh.position.set(toPos.x, BOARD_TOP, toPos.z);

  const name = squareName(m.from) + '–' + squareName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
  moveLog.push((mover === 'w' ? '' : '… ') + name + (game.inCheck(game.turn) ? (game.status() === 'checkmate' ? '#' : '+') : ''));
  renderLog();
  updateStatus();
}

function capturedBy(color) {
  return color === 'w' ? capturedByWhite : capturedByBlack;
}

function updateStatus() {
  const el = document.getElementById('status');
  const capW = document.getElementById('captured-white');
  const capB = document.getElementById('captured-black');
  capW.textContent = capturedByBlack.map(t => GLYPHS[t]).join(' ');
  capB.textContent = capturedByWhite.map(t => GLYPHS[t]).join(' ');
  const st = game.status();
  if (st === 'checkmate') {
    el.textContent = game.turn === 'w' ? 'Schachmatt! Der Computer gewinnt.' : 'Schachmatt! Du gewinnst! 🎉';
    el.className = 'ended';
  } else if (st === 'stalemate') {
    el.textContent = 'Patt! Unentschieden.';
    el.className = 'ended';
  } else if (st === 'draw50') {
    el.textContent = 'Unentschieden (50-Züge-Regel).';
    el.className = 'ended';
  } else if (game.turn === 'w') {
    el.textContent = st === 'check' ? 'Du bist am Zug – Schach!' : 'Du bist am Zug (Weiß)';
    el.className = '';
  } else {
    el.textContent = st === 'check' ? 'Computer denkt nach… (Schach!)' : 'Computer denkt nach…';
    el.className = '';
  }
}

function renderLog() {
  const ol = document.getElementById('movelog');
  ol.innerHTML = '';
  for (let i = 0; i < moveLog.length; i += 2) {
    const li = document.createElement('li');
    li.textContent = `${i / 2 + 1}. ${moveLog[i]}${moveLog[i + 1] ? '   ' + moveLog[i + 1] : ''}`;
    ol.appendChild(li);
  }
  ol.scrollTop = ol.scrollHeight;
}

function choosePromotion() {
  return new Promise(resolve => {
    const ov = document.getElementById('promo');
    ov.classList.add('visible');
    ov.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        ov.classList.remove('visible');
        resolve(btn.dataset.piece);
      };
    });
  });
}

async function playerMove(m) {
  busy = true;
  clearSelection();
  if (m.piece.t === 'p' && (m.to >> 3) === 7) {
    m.promo = await choosePromotion();
  }
  await applyMove(m, true);
  busy = false;
  maybeAiMove();
}

function maybeAiMove() {
  if (game.status() !== 'ok' && game.status() !== 'check') return;
  if (game.turn !== 'b') return;
  busy = true;
  setTimeout(async () => {
    const depth = parseInt(document.getElementById('difficulty').value, 10);
    const m = bestMove(game, depth);
    if (m) {
      if ((m.to >> 3) === 0 && m.piece.t === 'p') m.promo = 'q';
      await applyMove(m, true);
    }
    busy = false;
  }, 450);
}

function onPointerDown(ev) {
  if (busy || game.turn !== 'w') return;
  if (game.status() === 'checkmate' || game.status() === 'stalemate') return;
  const rect = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((ev.clientX - rect.left) / rect.width) * 2 - 1,
    -((ev.clientY - rect.top) / rect.height) * 2 + 1
  );
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, camera);

  const pieceHits = ray.intersectObjects(piecesGroup.children, true);
  if (pieceHits.length) {
    let obj = pieceHits[0].object;
    while (obj && obj.userData.square === undefined) obj = obj.parent;
    const sq = obj.userData.square;
    const p = game.board[sq];
    if (p && p.c === 'w') {
      clearSelection();
      selected = sq;
      legalForSelected = game.legalMoves().filter(m => m.from === sq);
      obj.traverse(o => { if (o.material) o.material.emissive = new THREE.Color(0x1a4fd6); });
      showDots(legalForSelected);
      return;
    }
  }

  if (selected !== null) {
    const tileHits = ray.intersectObjects(scene.children.filter(o => o.userData.square !== undefined && o.geometry && o.geometry.type === 'BoxGeometry' && o.userData.square < 64), false);
    if (tileHits.length) {
      const to = tileHits[0].object.userData.square;
      const m = legalForSelected.find(mv => mv.to === to);
      if (m) { playerMove(m); return; }
    }
    clearSelection();
  }
}

function newGame() {
  game = new Game();
  capturedByWhite = [];
  capturedByBlack = [];
  moveLog = [];
  busy = false;
  selected = null;
  tweens = [];
  rebuildPieces();
  clearSelection();
  renderLog();
  updateStatus();
}

function init() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 11, 13);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('app').appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 1.45;
  controls.minDistance = 6;
  controls.maxDistance = 32;

  buildEnvironment();
  piecesGroup = new THREE.Group();
  dotsGroup = new THREE.Group();
  scene.add(piecesGroup, dotsGroup);
  rebuildPieces();
  updateStatus();

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.35, 0.65, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouseNdc = new THREE.Vector2(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1
    );
  });
  document.getElementById('newgame').addEventListener('click', newGame);
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
  });

  const tileInfo = document.getElementById('tileinfo');
  const ray = new THREE.Raycaster();
  renderer.setAnimationLoop(() => {
    controls.update();
    if (mouseNdc) {
      ray.setFromCamera(mouseNdc, camera);
      const hit = ray.intersectObjects(tiles, false)[0];
      if (hit) {
        const i = hit.object.userData.square;
        const name = squareName(i);
        tileInfo.textContent = hit.object.userData.label ? `${name} – ${hit.object.userData.label}` : name;
      } else {
        tileInfo.textContent = '';
      }
    }
    const dt = 1 / 60;
    tweens = tweens.filter(tw => {
      tw.t += dt;
      const k = Math.min(tw.t / tw.dur, 1);
      const e = 1 - Math.pow(1 - k, 3);
      tw.mesh.position.lerpVectors(tw.from, tw.to, e);
      if (k < 1) return true;
      tw.mesh.position.copy(tw.to);
      return false;
    });
    composer.render();
  });
}

init();
