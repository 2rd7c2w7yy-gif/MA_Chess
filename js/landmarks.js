import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const SQUARE_BUILDINGS = {
  'A1': { label: 'Engelhornsches Palais', kind: 'palais' },
  'A2': { label: 'Palais Bretzenheim', kind: 'palais' },
  'A3': { label: 'Universität Mannheim (Gottfried Böhm)', kind: 'modern' },
  'A4': { label: 'Jesuitenkirche & Alte Sternwarte', kind: 'church' },
  'B2': { label: 'Darleihkasse & Barockhäuser', kind: 'barock' },
  'B3': { label: 'Schillerplatz', kind: 'plaza' },
  'B4': { label: 'Rheinische Kreditbank (Albert Speer)', kind: 'bank' },
  'B5': { label: 'Museum Schillerhaus', kind: 'house' },
  'B6': { label: 'Barockschloss (Universität)', kind: 'schloss' },
  'C4': { label: 'Bassermann- & Engelhornhaus', kind: 'palais' },
  'C5': { label: 'Museum Zeughaus', kind: 'zeughaus' },
  'D5': { label: 'Museum Weltkulturen', kind: 'museum' },
  'E2': { label: 'Zum goldenen Leuchter (Buchhandlung seit 1766)', kind: 'house' },
  'E4': { label: 'Alte Börse', kind: 'boerse' },
  'E7': { label: 'Wohn- & Atelierhaus Mutschler', kind: 'modern' },
  'F1': { label: 'Altes Rathaus am Marktplatz', kind: 'rathaus' },
  'F2': { label: 'Alte Synagoge (1938 zerstört)', kind: 'synagoge' },
  'F3': { label: 'Synagoge & Gemeindezentrum', kind: 'synagoge' },
  'G1': { label: 'St. Sebastian, Altes Rathaus & Glockenturm', kind: 'church' },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAT = {
  sand: new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 0.65 }),
  sandDark: new THREE.MeshStandardMaterial({ color: 0xa8895f, roughness: 0.7 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xece5d6, roughness: 0.75 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x9a5b45, roughness: 0.8 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x6e3327, roughness: 0.6 }),
  roofBlue: new THREE.MeshStandardMaterial({ color: 0x3d4c5e, roughness: 0.55 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xa8d8e8, roughness: 0.08, metalness: 0.7, clearcoat: 0.8 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2f3742, roughness: 0.8 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.35 }),
  green: new THREE.MeshStandardMaterial({ color: 0x4e7a5a, roughness: 0.55 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 }),
};

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function facadeTexture(base, { rows = 3, cols = 4, seed = 1, door = false, arch = false, sill = true } = {}) {
  const rnd = mulberry32(seed);
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`;
      ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, 0, w, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 8, w, 4);
    const top = 20, bot = door ? 58 : 16, wh = (h - top - bot) / rows;
    for (let r = 0; r < rows; r++) {
      for (let cI = 0; cI < cols; cI++) {
        const ww = (w - 24) / cols;
        const x = 12 + cI * ww + ww * 0.16, y = top + r * wh + wh * 0.14;
        const wW = ww * 0.68, wH = wh * 0.72;
        ctx.fillStyle = '#1d222b';
        ctx.fillRect(x - 3, y - 3, wW + 6, wH + 6);
        ctx.fillStyle = rnd() < 0.4 ? '#e8c96a' : '#232c3a';
        ctx.fillRect(x, y, wW, wH);
        if (arch) {
          ctx.beginPath();
          ctx.arc(x + wW / 2, y, wW / 2, Math.PI, 0);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(x, y, wW, 2);
        ctx.fillRect(x, y, 2, wH);
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + wW / 2, y); ctx.lineTo(x + wW / 2, y + wH);
        ctx.moveTo(x, y + wH / 2); ctx.lineTo(x + wW, y + wH / 2);
        ctx.stroke();
        if (sill) {
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fillRect(x - 4, y + wH + 3, wW + 8, 4);
        }
      }
    }
    if (door) {
      const dw = w * 0.2, dx = w / 2 - dw / 2, dy = h - bot + 10;
      ctx.fillStyle = '#241a10';
      ctx.fillRect(dx - 3, dy - 3, dw + 6, bot - 4);
      ctx.fillStyle = '#4a3423';
      ctx.fillRect(dx, dy, dw, bot - 7);
      ctx.fillStyle = 'rgba(232,201,106,0.85)';
      ctx.beginPath();
      ctx.arc(dx + dw / 2, dy, dw / 2, Math.PI, 0);
      ctx.fill();
    }
  });
}

function glassFacadeTexture(seed = 1) {
  const rnd = mulberry32(seed);
  return canvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#22303e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 4; y < h; y += 16) {
      for (let x = 4; x < w; x += 16) {
        ctx.fillStyle = rnd() < 0.5 ? '#9fd0e4' : '#54798f';
        ctx.fillRect(x, y, 13, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x, y, 13, 2);
      }
    }
  });
}

function box(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, mat, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cone(r, h, mat, seg = 16) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
  m.castShadow = true;
  return m;
}

function dome(r, mat, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.floor(seg * 0.6), 0, Math.PI * 2, 0, Math.PI / 2), mat);
  m.castShadow = true;
  return m;
}

function barrelRoof(radius, length, mat) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 28, 1, false, Math.PI / 2, Math.PI),
    mat
  );
  m.rotation.x = Math.PI / 2;
  m.castShadow = true;
  return m;
}

function towerWithSpire(r, h, spireH, mat, spireMat, texMat) {
  const g = new THREE.Group();
  const t = texMat || mat;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.12, h, 12), t);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  const spire = cone(r * 1.25, spireH, spireMat, 4);
  spire.position.y = h + spireH / 2;
  g.add(body, spire);
  return g;
}

function facadeWall(len, h, thick, base, seed, opts = {}) {
  const tex = opts.glass ? glassFacadeTexture(seed) : facadeTexture(base, { cols: Math.max(2, Math.round(len / 0.16)), rows: Math.max(2, Math.round(h / 0.13)), seed, door: opts.door && seed % 2 === 0, arch: !!opts.arch });
  const outer = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const inner = new THREE.MeshStandardMaterial({ color: shade(base, 0.82), roughness: 0.9 });
  const top = new THREE.MeshStandardMaterial({ color: 0x5a2d22, roughness: 0.7 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, thick), [inner, inner, top, top, outer, inner]);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function blockRing(size, heights, base, seed, opts = {}) {
  const g = new THREE.Group();
  const thick = 0.09;
  const specs = [
    [0, size / 2, 0],
    [size / 2, 0, Math.PI / 2],
    [0, -size / 2, Math.PI],
    [-size / 2, 0, -Math.PI / 2],
  ];
  specs.forEach(([x, z, ry], i) => {
    const h = heights[i % heights.length];
    const w = facadeWall(size + 0.09, h, thick, base, seed * 31 + i * 7 + 1, opts);
    w.position.set(x, h / 2, z);
    w.rotation.y = ry;
    g.add(w);
    const cornice = box(size + 0.12, 0.035, thick + 0.05, MAT.sandDark);
    cornice.position.set(x, h + 0.017, z);
    cornice.rotation.y = ry;
    g.add(cornice);
  });
  return g;
}

export function buildBuilding(kind, seed = 0) {
  const g = new THREE.Group();
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); };
  const S = 0.92;
  switch (kind) {
    case 'schloss': {
      g.add(blockRing(S, [0.46, 0.4, 0.46, 0.4], '#d9c9a8', seed));
      for (const [x, z] of [[-S/2, -S/2], [S/2, -S/2], [-S/2, S/2], [S/2, S/2]]) {
        add(towerWithSpire(0.055, 0.58, 0.14, MAT.sand, MAT.roof), x, 0, z);
      }
      add(box(0.2, 0.52, 0.2, MAT.sand), 0, 0.26, -S / 2);
      add(box(0.24, 0.06, 0.24, MAT.sandDark), 0, 0.55, -S / 2);
      break;
    }
    case 'church': {
      g.add(blockRing(S, [0.3, 0.26, 0.3, 0.26], '#ece5d6', seed, { arch: true }));
      const tw = towerWithSpire(0.08, 0.62, 0.2, MAT.plaster, MAT.roofBlue,
        new THREE.MeshStandardMaterial({ map: facadeTexture('#e8e2d4', { rows: 3, cols: 1, seed: seed + 2, arch: true }), roughness: 0.8 }));
      add(tw, S / 2, 0, -S / 2);
      const cross = box(0.015, 0.09, 0.015, MAT.gold);
      add(cross, S / 2, 0.86, -S / 2);
      break;
    }
    case 'synagoge': {
      g.add(blockRing(S, [0.3, 0.28, 0.3, 0.28], '#e8e2d4', seed));
      add(dome(0.13, MAT.copper), S / 2 - 0.12, 0.3, -S / 2 + 0.12);
      add(cyl(0.012, 0.012, 0.06, MAT.gold, 8), S / 2 - 0.12, 0.46, -S / 2 + 0.12);
      break;
    }
    case 'boerse': case 'bank': {
      g.add(blockRing(S, [0.34, 0.3, 0.34, 0.3], '#d9c9a8', seed, { door: true }));
      for (let i = -1; i <= 1; i++) add(cyl(0.02, 0.024, 0.2, MAT.plaster, 8), i * 0.12, 0.1, S / 2 + 0.08);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.16, 0.06, 3, 1), MAT.sand);
      ped.rotation.x = Math.PI / 2; ped.rotation.y = Math.PI / 2; ped.castShadow = true;
      add(ped, 0, 0.36, S / 2 + 0.08);
      if (kind === 'bank') add(dome(0.1, MAT.roofBlue), 0, 0.34, 0);
      break;
    }
    case 'rathaus': {
      g.add(blockRing(S, [0.32, 0.28, 0.32, 0.28], '#e8e0ce', seed, { door: true }));
      const tw = towerWithSpire(0.06, 0.56, 0.12, MAT.plaster, MAT.roof);
      add(tw, S / 2, 0, -S / 2);
      const clock = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), new THREE.MeshBasicMaterial({ color: 0xf5f0e0 }));
      add(clock, S / 2, 0.4, -S / 2 + 0.068);
      break;
    }
    case 'plaza': {
      g.add(blockRing(S, [0.14, 0.12, 0.14, 0.12], '#b8ad98', seed, {}));
      add(cyl(0.04, 0.05, 0.4, MAT.sand, 12), S / 2 - 0.1, 0.2, S / 2 - 0.1);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), MAT.gold);
      orb.castShadow = true;
      add(orb, S / 2 - 0.1, 0.45, S / 2 - 0.1);
      break;
    }
    case 'museum': case 'modern': {
      g.add(blockRing(S, [0.34 + (seed % 3) * 0.06, 0.3, 0.36, 0.3], '#8a94a6', seed, { glass: true }));
      break;
    }
    case 'palais': case 'zeughaus': {
      g.add(blockRing(S, [0.38, 0.34, 0.38, 0.34], kind === 'palais' ? '#e8e0ce' : '#d9c9a8', seed, { door: true }));
      add(towerWithSpire(0.05, 0.5, 0.12, MAT.plaster, MAT.roof), -S / 2, 0, S / 2);
      break;
    }
    case 'house': case 'barock': default: {
      const bases = ['#c9a87c', '#b98a6a', '#a8b0b8', '#8a94a6', '#a08d76', '#7d6a58'];
      g.add(blockRing(S, [0.3, 0.26, 0.3, 0.26], bases[seed % bases.length], seed, { door: true }));
    }
  }
  return g;
}

export function makePlaque(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#c98a4b');
  grad.addColorStop(0.5, '#b87333');
  grad.addColorStop(1, '#9a5f28');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,220,180' : '60,30,10'},${Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 128, 2, 1);
  }
  for (let x = 0; x < 512; x += 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, 0, 1, 128);
  }
  ctx.strokeStyle = '#5f3413';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.strokeStyle = 'rgba(255,230,190,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 488, 104);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillStyle = 'rgba(255,235,205,0.55)';
  ctx.fillText(text, 256, 66);
  ctx.fillStyle = '#3a1f0d';
  ctx.fillText(text, 256, 62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.85, roughness: 0.4 });
  const side = new THREE.MeshStandardMaterial({ color: 0x8a5a28, metalness: 0.9, roughness: 0.45 });
  const plaque = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.07, 0.75, 3, 0.03), [side, side, top, side, side, side]);
  plaque.castShadow = true;
  plaque.receiveShadow = true;
  return plaque;
}

function wasserturmShaftTexture() {
  return canvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dcbd90';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = 'rgba(120,90,50,0.16)';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = 'rgba(255,245,225,0.18)';
      ctx.fillRect(x + 3, 0, 4, h);
    }
  }, [3, 1]);
}

function archedWindowTexture(base, seed = 5) {
  const rnd = mulberry32(seed);
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) {
      const x = 14 + i * 38, y = 30, ww = 26, wh = 70;
      ctx.fillStyle = '#1c2530';
      ctx.beginPath();
      ctx.moveTo(x, y + wh);
      ctx.lineTo(x, y + ww / 2);
      ctx.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0);
      ctx.lineTo(x + ww, y + wh);
      ctx.fill();
      ctx.fillStyle = rnd() < 0.5 ? '#e8c96a' : '#2c3a4a';
      ctx.beginPath();
      ctx.moveTo(x + 3, y + wh - 3);
      ctx.lineTo(x + 3, y + ww / 2);
      ctx.arc(x + ww / 2, y + ww / 2, ww / 2 - 3, Math.PI, 0);
      ctx.lineTo(x + ww - 3, y + wh - 3);
      ctx.fill();
    }
  }, [2, 1]);
}

function buildWasserturm() {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({ map: wasserturmShaftTexture(), roughness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 3.0, 24), shaftMat);
  base.position.y = 1.5; base.castShadow = true; base.receiveShadow = true;
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20, 0, Math.PI), MAT.dark);
  door.position.set(0, 0.28, 1.0);
  const cornice1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 8, 24), MAT.sandDark);
  cornice1.rotation.x = Math.PI / 2; cornice1.position.y = 3.05; cornice1.castShadow = true;
  const balcony = cyl(1.08, 1.08, 0.2, MAT.sand, 24); balcony.position.y = 3.2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const b = cyl(0.025, 0.025, 0.32, MAT.sandDark, 6);
    b.position.set(Math.cos(a) * 1.0, 3.46, Math.sin(a) * 1.0);
    g.add(b);
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.04, 8, 24), MAT.sandDark);
  rail.rotation.x = Math.PI / 2; rail.position.y = 3.64; rail.castShadow = true;
  const upper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.72, 1.9, 20),
    new THREE.MeshStandardMaterial({ map: archedWindowTexture('#dcbd90', 5), roughness: 0.7 })
  );
  upper.position.y = 4.15; upper.castShadow = true;
  const cornice2 = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.05, 8, 20), MAT.sandDark);
  cornice2.rotation.x = Math.PI / 2; cornice2.position.y = 5.1; cornice2.castShadow = true;
  const roofTex = canvasTex(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 9) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x, 0, 2, h);
    }
  }, [5, 1]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.35, 20), new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.6 }));
  roof.position.y = 5.78; roof.castShadow = true;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), MAT.gold);
  ball.position.y = 6.55; ball.castShadow = true;
  g.add(base, door, cornice1, balcony, rail, upper, cornice2, roof, ball);
  return g;
}

function buildRosengarten() {
  const g = new THREE.Group();
  const hallTex = facadeTexture('#d9c9a8', { rows: 2, cols: 8, seed: 11, arch: true });
  const hallSide = new THREE.MeshStandardMaterial({ map: hallTex, roughness: 0.8 });
  const hall = box(4.6, 1.7, 2.6, [hallSide, hallSide, MAT.sand, MAT.sand, hallSide, hallSide]);
  hall.position.y = 0.85;
  const roof = barrelRoof(2.3, 2.6, MAT.roof);
  roof.position.y = 1.7;
  const domeMain = dome(0.85, MAT.gold, 20); domeMain.position.y = 1.7;
  for (let i = 0; i < 8; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.025, 6, 20, Math.PI), MAT.sandDark);
    rib.position.y = 1.7;
    rib.rotation.y = (i / 8) * Math.PI;
    g.add(rib);
  }
  const archTex = canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3a2c20';
    ctx.fillRect(0, 0, w, h);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const aw = w / n;
      const x = i * aw + 4, y = 18, awW = aw - 8, ah = h - 30;
      ctx.fillStyle = '#9fd0e4';
      ctx.beginPath();
      ctx.moveTo(x, y + ah);
      ctx.lineTo(x, y + awW / 2);
      ctx.arc(x + awW / 2, y + awW / 2, awW / 2, Math.PI, 0);
      ctx.lineTo(x + awW, y + ah);
      ctx.fill();
      ctx.strokeStyle = '#2a1f16';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + awW / 2, y + ah);
      ctx.lineTo(x + awW / 2, y + 4);
      ctx.stroke();
    }
  });
  const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshPhysicalMaterial({ map: archTex, roughness: 0.1, metalness: 0.5 }));
  glassFront.position.set(0, 0.5, 1.31);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 1.5, 0.45, 3, 1), MAT.sand);
  ped.rotation.x = Math.PI / 2; ped.rotation.y = Math.PI / 2;
  ped.position.set(0, 1.75, 1.1); ped.castShadow = true;
  const wingL = box(0.9, 1.2, 2.2, hallSide); wingL.position.set(-2.75, 0.6, 0);
  const wingR = box(0.9, 1.2, 2.2, hallSide); wingR.position.set(2.75, 0.6, 0);
  g.add(hall, roof, domeMain, glassFront, ped, wingL, wingR);
  return g;
}

function buildHauptbahnhof() {
  const g = new THREE.Group();
  const hallTex = facadeTexture('#9a5b45', { rows: 2, cols: 9, seed: 21, door: true });
  const hallSide = new THREE.MeshStandardMaterial({ map: hallTex, roughness: 0.8 });
  const hall = box(5.0, 1.0, 2.2, [hallSide, hallSide, MAT.sandDark, MAT.sandDark, hallSide, hallSide]);
  hall.position.y = 0.5;
  const archGlassTex = canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#5f8ba6';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = '#2a1f16';
      ctx.fillRect(x, 0, 3, h);
    }
  });
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 2.2, 28, 1, false, Math.PI / 2, Math.PI),
    new THREE.MeshPhysicalMaterial({ map: archGlassTex, roughness: 0.1, metalness: 0.6, side: THREE.DoubleSide })
  );
  arch.rotation.x = Math.PI / 2;
  arch.position.y = 1.0;
  arch.castShadow = true;
  const tower = box(0.8, 2.3, 0.8, [new THREE.MeshStandardMaterial({ map: facadeTexture('#d9c9a8', { rows: 4, cols: 2, seed: 31 }), roughness: 0.8 }), MAT.sand, MAT.sandDark, MAT.sandDark, MAT.sand, MAT.sand]);
  tower.position.set(-2.0, 1.15, 0);
  const cap = cone(0.62, 0.55, MAT.roofBlue, 4); cap.position.set(-2.0, 2.65, 0);
  const clockF = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: 0xf5f0e0 }));
  clockF.position.set(-2.0, 1.65, 0.405);
  const clockB = clockF.clone(); clockB.position.z = -0.405; clockB.rotation.y = Math.PI;
  const hands = box(0.035, 0.2, 0.01, new THREE.MeshBasicMaterial({ color: 0x222222 }));
  hands.position.set(-2.0, 1.7, 0.415);
  g.add(hall, arch, tower, cap, clockF, clockB, hands);
  return g;
}

function buildKirche() {
  const g = new THREE.Group();
  const naveTex = facadeTexture('#ece5d6', { rows: 3, cols: 3, seed: 41, door: true, arch: true });
  const naveSide = new THREE.MeshStandardMaterial({ map: naveTex, roughness: 0.8 });
  const nave = box(1.9, 1.5, 3.1, [naveSide, naveSide, MAT.plaster, MAT.plaster, naveSide, naveSide]);
  nave.position.y = 0.75;
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 1.35, 0.9, 3, 1), MAT.roofBlue);
  roof.rotation.x = Math.PI / 2; roof.scale.z = 2.3; roof.position.y = 1.95; roof.castShadow = true;
  const towerTex = facadeTexture('#e8e2d4', { rows: 4, cols: 1, seed: 43, arch: true });
  const towerSide = new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 });
  const tower = box(0.85, 3.4, 0.85, [towerSide, towerSide, MAT.plaster, MAT.plaster, towerSide, towerSide]);
  tower.position.set(0, 1.7, -1.9);
  const spire = cone(0.7, 1.6, MAT.dark, 4); spire.position.set(0, 4.3, -1.9);
  const crossV = box(0.05, 0.3, 0.05, MAT.gold); crossV.position.set(0, 5.25, -1.9);
  const crossH = box(0.2, 0.05, 0.05, MAT.gold); crossH.position.set(0, 5.2, -1.9);
  for (const x of [-0.95, 0.95]) {
    const b = box(0.18, 1.2, 0.18, MAT.plaster);
    b.position.set(x, 0.6, -0.4);
    g.add(b);
  }
  g.add(nave, roof, tower, spire, crossV, crossH);
  return g;
}

function buildMoschee() {
  const g = new THREE.Group();
  const hallTex = facadeTexture('#e8e2d4', { rows: 2, cols: 4, seed: 51, arch: true });
  const hallSide = new THREE.MeshStandardMaterial({ map: hallTex, roughness: 0.75 });
  const hall = box(2.7, 1.6, 2.3, [hallSide, hallSide, MAT.plaster, MAT.plaster, hallSide, hallSide]);
  hall.position.y = 0.8;
  const domeMain = dome(1.15, MAT.copper, 24); domeMain.position.y = 1.6;
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.035, 6, 24, Math.PI), MAT.gold);
    rib.position.y = 1.6;
    rib.rotation.y = (i / 6) * Math.PI;
    g.add(rib);
  }
  const finial = cyl(0.02, 0.02, 0.35, MAT.gold, 8); finial.position.set(0, 2.85, 0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), MAT.gold); ball.position.set(0, 2.68, 0);
  const minaret = cyl(0.2, 0.27, 3.6, MAT.plaster, 14); minaret.position.set(1.7, 1.8, -1.0);
  const balcony = cyl(0.34, 0.34, 0.12, MAT.copper, 14); balcony.position.set(1.7, 3.0, -1.0);
  const mtop = dome(0.28, MAT.copper, 14); mtop.position.set(1.7, 3.6, -1.0);
  const mspire = cone(0.07, 0.45, MAT.gold, 8); mspire.position.set(1.7, 4.05, -1.0);
  g.add(hall, domeMain, finial, ball, minaret, balcony, mtop, mspire);
  return g;
}

export const STOLPERSTEINE = ['C3', 'D2', 'E6', 'F4', 'G7', 'H5'];

export function makeStolperstein() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#d9a94e');
  grad.addColorStop(1, '#a87c2a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = '#6e4d14';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 56, 56);
  ctx.fillStyle = '#5f4210';
  ctx.fillRect(12, 26, 40, 4);
  ctx.fillRect(12, 34, 28, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.9, roughness: 0.3 });
  const side = new THREE.MeshStandardMaterial({ color: 0x8a6420, metalness: 0.9, roughness: 0.45 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.16), [side, side, top, side, side, side]);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function buildPerimeterLandmark(name) {
  switch (name) {
    case 'wasserturm': return { group: buildWasserturm(), label: 'Wasserturm (Friedrichsplatz)' };
    case 'rosengarten': return { group: buildRosengarten(), label: 'Rosengarten (m:con)' };
    case 'bahnhof': return { group: buildHauptbahnhof(), label: 'Hauptbahnhof Mannheim' };
    case 'kirche': return { group: buildKirche(), label: 'Jungbusch-Kirche' };
    case 'moschee': return { group: buildMoschee(), label: 'Jungbusch-Moschee (Yavuz Sultan Selim)' };
    default: return null;
  }
}
