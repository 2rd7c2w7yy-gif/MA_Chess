import * as THREE from 'three';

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
  sandDark: new THREE.MeshStandardMaterial({ color: 0xb08d5f, roughness: 0.7 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xece5d6, roughness: 0.75 }),
  plasterRose: new THREE.MeshStandardMaterial({ color: 0xe0c9b8, roughness: 0.75 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x9a5b45, roughness: 0.8 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x6e3327, roughness: 0.6 }),
  roofBlue: new THREE.MeshStandardMaterial({ color: 0x3d4c5e, roughness: 0.55 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xa8d8e8, roughness: 0.08, metalness: 0.7, clearcoat: 0.8 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2f3742, roughness: 0.8 }),
  green: new THREE.MeshStandardMaterial({ color: 0x4e7a5a, roughness: 0.55 }),
  copper: new THREE.MeshStandardMaterial({ color: 0x3f7a5c, metalness: 0.75, roughness: 0.35 }),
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

function facadeTexture(base, { rows = 3, cols = 3, seed = 1, door = true, arch = false } = {}) {
  const rnd = mulberry32(seed);
  return canvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const shade = Math.floor(rnd() * 14) - 7;
    ctx.fillStyle = `rgba(0,0,0,0.06)`;
    for (let i = 0; i < 40; i++) ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(0, 0, w, 7);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 7, w, 3);
    const top = 18, bot = door ? 52 : 14, wh = (h - top - bot) / rows;
    for (let r = 0; r < rows; r++) {
      for (let cI = 0; cI < cols; cI++) {
        const ww = (w - 20) / cols;
        const x = 10 + cI * ww + ww * 0.18, y = top + r * wh + wh * 0.16;
        const wW = ww * 0.64, wH = wh * 0.68;
        ctx.fillStyle = '#20242c';
        ctx.fillRect(x - 2, y - 2, wW + 4, wH + 4);
        ctx.fillStyle = rnd() < 0.45 ? '#e8c96a' : (shade > 0 ? '#3a4356' : '#141a24');
        ctx.fillRect(x, y, wW, wH);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x, y, wW, 2);
        ctx.fillRect(x, y, 2, wH);
        if (arch) {
          ctx.fillStyle = ctx.fillStyle;
          ctx.beginPath();
          ctx.arc(x + wW / 2, y, wW / 2, Math.PI, 0);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(x - 3, y + wH + 2, wW + 6, 3);
      }
    }
    if (door) {
      const dw = w * 0.22, dx = w / 2 - dw / 2, dy = h - bot + 8;
      ctx.fillStyle = '#2a1f16';
      ctx.fillRect(dx - 2, dy - 2, dw + 4, bot - 6);
      ctx.fillStyle = '#4a3423';
      ctx.fillRect(dx, dy, dw, bot - 8);
      ctx.fillStyle = 'rgba(232,201,106,0.8)';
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
        ctx.fillStyle = rnd() < 0.5 ? '#9fd0e4' : '#5f8ba6';
        ctx.fillRect(x, y, 13, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x, y, 13, 2);
      }
    }
  });
}

function stoneBandTexture(base) {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 32) {
        const off = (y / 16) % 2 ? 16 : 0;
        ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.08})`;
        ctx.fillRect(x + off + 1, y + 1, 30, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x + off + 1, y + 1, 30, 2);
      }
    }
  }, [6, 6]);
}

function box(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function facadeBox(w, h, d, base, opts = {}) {
  const tex = facadeTexture(base, opts);
  const side = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const top = new THREE.MeshStandardMaterial({ color: base, roughness: 0.9 });
  return box(w, h, d, [side, side, top, top, side, side]);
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

function pyramidRoof(w, d, h, mat = MAT.roof) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(1, h, 4), mat);
  m.scale.set(w / 2 * 1.15, 1, d / 2 * 1.15);
  m.rotation.y = Math.PI / 4;
  m.castShadow = true;
  return m;
}

function gableRoof(w, d, h, mat = MAT.roof) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 1, h, 3, 1), mat);
  m.rotation.x = Math.PI / 2;
  m.scale.set(w / 1.73, 1, d / 1.2);
  m.castShadow = true;
  return m;
}

function chimney(x, y, z, g) {
  const c = box(0.05, 0.12, 0.05, MAT.brick);
  c.position.set(x, y, z);
  g.add(c);
}

export function buildBuilding(kind, seed = 0) {
  const g = new THREE.Group();
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); };
  switch (kind) {
    case 'palais': {
      add(facadeBox(0.44, 0.3, 0.34, '#e8e0ce', { rows: 3, cols: 3, seed }), 0, 0.15, 0);
      add(box(0.46, 0.03, 0.36, MAT.sandDark), 0, 0.315, 0);
      const r = pyramidRoof(0.4, 0.3, 0.12); add(r, 0, 0.39, 0);
      add(cyl(0.05, 0.06, 0.44, MAT.plaster), 0.17, 0.22, 0.13);
      add(cone(0.075, 0.11, MAT.roof), 0.17, 0.49, 0.13);
      chimney(-0.15, 0.42, -0.1, g);
      break;
    }
    case 'schloss': {
      add(facadeBox(0.56, 0.32, 0.4, '#d9c9a8', { rows: 3, cols: 4, seed }), 0, 0.16, 0);
      add(facadeBox(0.2, 0.26, 0.34, '#cdbb98', { rows: 3, cols: 2, seed: seed + 3 }), -0.36, 0.13, 0.03);
      add(facadeBox(0.2, 0.26, 0.34, '#cdbb98', { rows: 3, cols: 2, seed: seed + 5 }), 0.36, 0.13, 0.03);
      add(facadeBox(0.2, 0.4, 0.24, '#e3d4b4', { rows: 4, cols: 2, seed: seed + 7 }), 0, 0.2, -0.14);
      add(pyramidRoof(0.58, 0.42, 0.12), 0, 0.38, 0);
      add(pyramidRoof(0.2, 0.36, 0.09), -0.36, 0.31, 0.03);
      add(pyramidRoof(0.2, 0.36, 0.09), 0.36, 0.31, 0.03);
      add(pyramidRoof(0.2, 0.26, 0.1), 0, 0.45, -0.14);
      for (const [x, z] of [[-0.24, -0.16], [0.24, -0.16], [-0.24, 0.16], [0.24, 0.16]]) {
        add(cyl(0.05, 0.06, 0.46, MAT.sand), x, 0.23, z);
        add(cone(0.07, 0.12, MAT.roof), x, 0.52, z);
      }
      break;
    }
    case 'church': {
      add(facadeBox(0.22, 0.22, 0.44, '#ece5d6', { rows: 2, cols: 1, seed, door: false, arch: true }), 0, 0.11, 0.05);
      add(gableRoof(0.24, 0.46, 0.1), 0, 0.27, 0.05);
      const towerTex = facadeTexture('#e8e2d4', { rows: 3, cols: 1, seed: seed + 2, door: false, arch: true });
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.46, 12), new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 }));
      tower.castShadow = true;
      add(tower, 0, 0.23, -0.21);
      add(cone(0.09, 0.15, MAT.roofBlue, 4), 0, 0.53, -0.21);
      const cross = box(0.012, 0.07, 0.012, MAT.gold); add(cross, 0, 0.64, -0.21);
      break;
    }
    case 'synagoge': {
      add(facadeBox(0.36, 0.22, 0.3, '#e8e2d4', { rows: 2, cols: 3, seed }), 0, 0.11, 0);
      add(dome(0.14, MAT.copper), 0, 0.22, 0);
      add(cyl(0.012, 0.012, 0.05, MAT.gold), 0, 0.38, 0);
      for (const x of [-0.15, 0.15]) {
        add(cyl(0.032, 0.038, 0.32, MAT.plaster), x, 0.16, -0.1);
        add(dome(0.05, MAT.copper), x, 0.32, -0.1);
      }
      break;
    }
    case 'rathaus': {
      add(facadeBox(0.36, 0.24, 0.28, '#e8e0ce', { rows: 3, cols: 3, seed }), 0, 0.12, 0);
      add(pyramidRoof(0.38, 0.3, 0.09), 0, 0.285, 0);
      const tower = cyl(0.055, 0.065, 0.42, MAT.plaster, 12); add(tower, 0.15, 0.21, -0.1);
      add(cone(0.08, 0.1, MAT.roof), 0.15, 0.47, -0.1);
      const clockMat = new THREE.MeshBasicMaterial({ color: 0xf5f0e0 });
      const clock = new THREE.Mesh(new THREE.CircleGeometry(0.038, 20), clockMat);
      add(clock, 0.15, 0.32, -0.042);
      break;
    }
    case 'boerse': case 'bank': {
      add(box(0.46, 0.05, 0.32, MAT.sandDark), 0, 0.025, 0);
      add(facadeBox(0.44, 0.14, 0.3, '#d9c9a8', { rows: 1, cols: 4, seed, door: true }), 0, 0.12, 0);
      for (let i = -2; i <= 2; i++) add(cyl(0.022, 0.026, 0.15, MAT.plaster, 10), i * 0.09, 0.27, 0.13);
      add(box(0.44, 0.04, 0.3, MAT.sand), 0, 0.345, 0);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.2, 0.08, 3, 1), MAT.sand);
      ped.rotation.x = Math.PI / 2; ped.rotation.y = Math.PI / 2;
      ped.castShadow = true;
      add(ped, 0, 0.38, 0.13);
      if (kind === 'bank') add(dome(0.1, MAT.roofBlue), 0, 0.19, -0.05);
      break;
    }
    case 'zeughaus': {
      add(facadeBox(0.5, 0.26, 0.32, '#d9c9a8', { rows: 3, cols: 5, seed }), 0, 0.13, 0);
      add(pyramidRoof(0.52, 0.34, 0.1), 0, 0.31, 0);
      add(facadeBox(0.16, 0.3, 0.2, '#e3d4b4', { rows: 3, cols: 1, seed: seed + 4 }), 0, 0.15, -0.16);
      add(pyramidRoof(0.16, 0.2, 0.08), 0, 0.35, -0.16);
      break;
    }
    case 'museum': {
      const glassMat = new THREE.MeshPhysicalMaterial({ map: glassFacadeTexture(seed), roughness: 0.1, metalness: 0.6 });
      add(box(0.42, 0.28, 0.34, glassMat), 0, 0.14, 0);
      add(box(0.44, 0.03, 0.36, MAT.dark), 0, 0.295, 0);
      add(box(0.44, 0.03, 0.36, MAT.dark), 0, 0.015, 0);
      break;
    }
    case 'modern': {
      const h = 0.26 + (seed % 3) * 0.08;
      const glassMat = new THREE.MeshPhysicalMaterial({ map: glassFacadeTexture(seed + 9), roughness: 0.12, metalness: 0.5 });
      add(box(0.4, h, 0.32, glassMat), 0, h / 2, 0);
      add(box(0.42, 0.02, 0.34, MAT.dark), 0, h + 0.01, 0);
      break;
    }
    case 'barock': {
      add(facadeBox(0.36, 0.28, 0.3, ['#c9a87c', '#b98a6a', '#a8b0b8'][(seed) % 3], { rows: 3, cols: 3, seed }), 0, 0.14, 0);
      add(box(0.38, 0.025, 0.32, MAT.sandDark), 0, 0.295, 0);
      add(pyramidRoof(0.34, 0.28, 0.1), 0, 0.36, 0);
      chimney(0.12, 0.42, 0.08, g);
      break;
    }
    case 'house': {
      add(facadeBox(0.3, 0.2, 0.26, '#e8e0ce', { rows: 2, cols: 2, seed }), 0, 0.1, 0);
      add(gableRoof(0.32, 0.28, 0.09), 0, 0.245, 0);
      chimney(0.09, 0.28, -0.06, g);
      break;
    }
    case 'plaza': {
      add(box(0.32, 0.05, 0.32, new THREE.MeshStandardMaterial({ map: stoneBandTexture('#5a6472'), roughness: 0.9 })), 0, 0.025, 0);
      add(cyl(0.035, 0.045, 0.32, MAT.sand, 12), 0, 0.21, 0);
      add(cyl(0.06, 0.06, 0.03, MAT.sandDark, 12), 0, 0.05, 0);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), MAT.gold);
      orb.castShadow = true;
      add(orb, 0, 0.4, 0);
      break;
    }
    default: {
      const h = 0.18 + ((seed * 7) % 5) * 0.05;
      const bases = ['#8a94a6', '#7d6a58', '#5f6b7a', '#a08d76', '#6e7b6a'];
      add(facadeBox(0.34, h, 0.28, bases[seed % bases.length], { rows: Math.max(2, Math.round(h / 0.09)), cols: 3, seed: seed * 13 + 1 }), 0, h / 2, 0);
      if (seed % 2 === 0) add(pyramidRoof(0.32, 0.27, 0.08), 0, h + 0.04, 0);
      else add(box(0.36, 0.02, 0.3, MAT.dark), 0, h + 0.01, 0);
    }
  }
  return g;
}

export function makeLabelSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(13, 18, 24, 0.85)';
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 88, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f0e6c8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(3.4, 0.64, 1);
  s.renderOrder = 5;
  return s;
}

function buildWasserturm() {
  const g = new THREE.Group();
  const shaftTex = canvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d9b98a';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(x + 3, 0, 3, h);
    }
    for (let y = 24; y < h - 20; y += 44) {
      for (let x = 12; x < w; x += 32) {
        ctx.fillStyle = '#1c2530';
        ctx.beginPath();
        ctx.moveTo(x, y + 16);
        ctx.lineTo(x, y + 5);
        ctx.arc(x + 6, y + 5, 6, Math.PI, 0);
        ctx.lineTo(x + 12, y + 16);
        ctx.fill();
      }
    }
  }, [3, 1]);
  const shaftMat = new THREE.MeshStandardMaterial({ map: shaftTex, roughness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 3.6, 24), shaftMat);
  base.position.y = 1.8; base.castShadow = true; base.receiveShadow = true;
  const band1 = cyl(1.28, 1.28, 0.18, MAT.sandDark, 24); band1.position.y = 3.65;
  const balcony = cyl(1.3, 1.3, 0.22, MAT.sand, 24); balcony.position.y = 3.85;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const b = cyl(0.03, 0.03, 0.35, MAT.sandDark, 6);
    b.position.set(Math.cos(a) * 1.22, 4.15, Math.sin(a) * 1.22);
    g.add(b);
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.05, 8, 24), MAT.sandDark);
  rail.rotation.x = Math.PI / 2; rail.position.y = 4.35; rail.castShadow = true;
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.95, 1.8, 24), shaftMat);
  upper.position.y = 4.8; upper.castShadow = true;
  const band2 = cyl(0.85, 0.85, 0.15, MAT.sandDark, 24); band2.position.y = 5.75;
  const roofTex = canvasTex(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#8a4a38';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 10) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, 0, 2, h);
    }
  }, [4, 1]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.5, 24), new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.6 }));
  roof.position.y = 6.45; roof.castShadow = true;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), MAT.gold);
  ball.position.y = 7.3; ball.castShadow = true;
  g.add(base, band1, balcony, rail, upper, band2, roof, ball);
  return g;
}

function buildRosengarten() {
  const g = new THREE.Group();
  const hall = facadeBox(4.8, 1.8, 2.8, '#d9c9a8', { rows: 2, cols: 8, seed: 11 });
  hall.position.y = 0.9;
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6e3327, roughness: 0.55 });
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4.9, 20, 1, false, 0, Math.PI), roofMat);
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 1.8; roof.castShadow = true;
  const domeRibs = new THREE.Group();
  const d = dome(0.95, MAT.gold, 20); d.position.y = 1.8; domeRibs.add(d);
  for (let i = 0; i < 8; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.03, 6, 20, Math.PI), MAT.sandDark);
    rib.position.y = 1.8;
    rib.rotation.y = (i / 8) * Math.PI;
    domeRibs.add(rib);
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
  const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.1), new THREE.MeshPhysicalMaterial({ map: archTex, roughness: 0.1, metalness: 0.5 }));
  glassFront.position.set(0, 0.55, 1.41);
  const pediment = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 1.6, 0.5, 3, 1), MAT.sand);
  pediment.rotation.x = Math.PI / 2; pediment.rotation.y = Math.PI / 2;
  pediment.position.set(0, 1.85, 1.2); pediment.castShadow = true;
  g.add(hall, roof, domeRibs, glassFront, pediment);
  return g;
}

function buildHauptbahnhof() {
  const g = new THREE.Group();
  const hall = facadeBox(5.2, 1.1, 2.3, '#9a5b45', { rows: 2, cols: 9, seed: 21 });
  hall.position.y = 0.55;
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
  }, [1, 1]);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 5.3, 24, 1, false, 0, Math.PI),
    new THREE.MeshPhysicalMaterial({ map: archGlassTex, roughness: 0.1, metalness: 0.6, side: THREE.DoubleSide }));
  arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2; arch.position.y = 1.1; arch.castShadow = true;
  const tower = facadeBox(0.8, 2.4, 0.8, '#d9c9a8', { rows: 4, cols: 2, seed: 31 });
  tower.position.set(-2.1, 1.2, 0);
  const cap = pyramidRoof(0.85, 0.85, 0.5, MAT.roofBlue); cap.position.set(-2.1, 2.65, 0);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: 0xf5f0e0 }));
  clock.position.set(-2.1, 1.7, 0.41);
  const clockBack = clock.clone(); clockBack.position.z = -0.41; clockBack.rotation.y = Math.PI;
  const hands = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.01), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  hands.position.set(-2.1, 1.74, 0.425);
  g.add(hall, arch, tower, cap, clock, clockBack, hands);
  return g;
}

function buildKirche() {
  const g = new THREE.Group();
  const naveTex = facadeTexture('#ece5d6', { rows: 3, cols: 3, seed: 41, door: true, arch: true });
  const naveSide = new THREE.MeshStandardMaterial({ map: naveTex, roughness: 0.8 });
  const nave = box(1.9, 1.5, 3.1, [naveSide, naveSide, MAT.plaster, MAT.plaster, naveSide, naveSide]);
  nave.position.y = 0.75;
  const roof = gableRoof(2.0, 3.2, 0.95, MAT.roofBlue); roof.position.y = 1.98;
  const towerTex = facadeTexture('#e8e2d4', { rows: 4, cols: 1, seed: 43, door: false, arch: true });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.4, 0.85), [new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 }), MAT.plaster, MAT.plaster, new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.8 })]);
  tower.position.set(0, 1.7, -1.9); tower.castShadow = true;
  const spire = cone(0.7, 1.6, MAT.dark, 4); spire.position.set(0, 4.3, -1.9);
  const crossV = box(0.05, 0.3, 0.05, MAT.gold); crossV.position.set(0, 5.25, -1.9);
  const crossH = box(0.2, 0.05, 0.05, MAT.gold); crossH.position.set(0, 5.2, -1.9);
  for (const x of [-0.95, 0.95]) {
    const b = box(0.18, 1.2, 0.18, MAT.plaster);
    b.position.set(x, 0.6, -0.5); g.add(b);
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
