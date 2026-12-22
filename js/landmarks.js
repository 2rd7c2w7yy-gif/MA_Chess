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

const MAT = {
  sand: new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 0.75 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.8 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x9a5b45, roughness: 0.85 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x7a3b2e, roughness: 0.7 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x9fd8e8, roughness: 0.15, metalness: 0.6 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x3a4452, roughness: 0.8 }),
  green: new THREE.MeshStandardMaterial({ color: 0x4e7a5a, roughness: 0.6 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 }),
};

function winTexture(base = '#2c3644', lit = '#e8c96a') {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 64, 128);
  for (let y = 8; y < 120; y += 22) {
    for (let x = 8; x < 56; x += 20) {
      ctx.fillStyle = Math.random() < 0.4 ? lit : '#161d28';
      ctx.fillRect(x, y, 12, 14);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cityMats = ['#8a94a6', '#7d6a58', '#5f6b7a', '#a08d76', '#6e7b6a'].map(
  c => new THREE.MeshStandardMaterial({ map: winTexture(c), roughness: 0.9 })
);

function box(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, mat, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cone(r, h, mat, seg = 12) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
  m.castShadow = true;
  return m;
}

function pyramidRoof(w, d, h, mat = MAT.roof) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, h, 4), mat);
  m.rotation.y = Math.PI / 4;
  m.scale.set(w / (Math.max(w, d) * 0.72) / 0.72 * 0.72, 1, d / (Math.max(w, d) * 0.72) / 0.72 * 0.72);
  m.castShadow = true;
  return m;
}

export function buildBuilding(kind, seed = 0) {
  const g = new THREE.Group();
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); };
  switch (kind) {
    case 'palais': {
      add(box(0.42, 0.26, 0.32, MAT.plaster), 0, 0.13, 0);
      const r = pyramidRoof(0.44, 0.34, 0.12); add(r, 0, 0.32, 0);
      const t = cyl(0.05, 0.06, 0.42, MAT.plaster); add(t, 0.16, 0.21, 0.12);
      const tc = cone(0.07, 0.1, MAT.roof); add(tc, 0.16, 0.47, 0.12);
      break;
    }
    case 'schloss': {
      add(box(0.52, 0.3, 0.44, MAT.sand), 0, 0.15, 0);
      add(box(0.18, 0.38, 0.2, MAT.sand), 0, 0.19, -0.12);
      const r = pyramidRoof(0.54, 0.46, 0.14); add(r, 0, 0.37, 0);
      for (const [x, z] of [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]]) {
        add(cyl(0.045, 0.055, 0.44, MAT.sand), x, 0.22, z);
        add(cone(0.065, 0.12, MAT.roof), x, 0.5, z);
      }
      break;
    }
    case 'church': {
      add(box(0.2, 0.2, 0.42, MAT.plaster), 0, 0.1, 0.04);
      const r = pyramidRoof(0.22, 0.44, 0.09); add(r, 0, 0.245, 0.04);
      add(box(0.11, 0.42, 0.11, MAT.plaster), 0, 0.21, -0.2);
      add(cone(0.085, 0.14, MAT.roof, 4), 0, 0.49, -0.2);
      break;
    }
    case 'synagoge': {
      add(box(0.34, 0.2, 0.28, MAT.plaster), 0, 0.1, 0);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glass);
      dome.castShadow = true; add(dome, 0, 0.2, 0);
      for (const x of [-0.14, 0.14]) {
        add(cyl(0.03, 0.035, 0.3, MAT.plaster), x, 0.15, -0.1);
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.gold);
        add(d, x, 0.3, -0.1);
      }
      break;
    }
    case 'rathaus': {
      add(box(0.34, 0.22, 0.26, MAT.plaster), 0, 0.11, 0);
      const r = pyramidRoof(0.36, 0.28, 0.08); add(r, 0, 0.26, 0);
      const tw = cyl(0.05, 0.06, 0.4, MAT.plaster); add(tw, 0.14, 0.2, -0.09);
      add(cone(0.07, 0.09, MAT.roof), 0.14, 0.45, -0.09);
      const clock = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: 0xf5f0e0 }));
      clock.position.set(0.14, 0.3, -0.032); g.add(clock);
      break;
    }
    case 'boerse': case 'bank': {
      add(box(0.44, 0.16, 0.3, MAT.sand), 0, 0.08, 0);
      for (let i = -1; i <= 1; i++) add(cyl(0.025, 0.03, 0.14, MAT.plaster), i * 0.13, 0.23, 0.12);
      const ped = cyl(0.001, 0.19, 0.07, MAT.sand, 3);
      ped.rotation.x = Math.PI / 2; ped.rotation.y = Math.PI / 2;
      add(ped, 0, 0.3, 0.12);
      if (kind === 'bank') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.roof);
        dome.castShadow = true; add(dome, 0, 0.16, -0.05);
      }
      break;
    }
    case 'zeughaus': {
      add(box(0.48, 0.24, 0.3, MAT.sand), 0, 0.12, 0);
      const r = pyramidRoof(0.5, 0.32, 0.1); add(r, 0, 0.29, 0);
      break;
    }
    case 'museum': case 'modern': {
      const h = 0.24 + (seed % 3) * 0.07;
      add(box(0.4, h, 0.32, cityMats[seed % cityMats.length]), 0, h / 2, 0);
      break;
    }
    case 'barock': {
      add(box(0.36, 0.26, 0.3, cityMats[(seed + 2) % cityMats.length]), 0, 0.13, 0);
      const r = pyramidRoof(0.38, 0.32, 0.09); add(r, 0, 0.305, 0);
      break;
    }
    case 'house': {
      add(box(0.3, 0.18, 0.26, MAT.plaster), 0, 0.09, 0);
      const r = pyramidRoof(0.32, 0.28, 0.08); add(r, 0, 0.22, 0);
      break;
    }
    case 'plaza': {
      add(box(0.3, 0.04, 0.3, MAT.dark), 0, 0.02, 0);
      add(cyl(0.03, 0.04, 0.3, MAT.sand), 0, 0.19, 0);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), MAT.gold);
      orb.castShadow = true; add(orb, 0, 0.38, 0);
      break;
    }
    default: {
      const h = 0.16 + ((seed * 7) % 5) * 0.05;
      add(box(0.34, h, 0.28, cityMats[seed % cityMats.length]), 0, h / 2, 0);
      if (seed % 2 === 0) { const r = pyramidRoof(0.36, 0.3, 0.07); add(r, 0, h + 0.035, 0); }
    }
  }
  return g;
}

export function makeLabelSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(13, 18, 24, 0.82)';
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
  const base = cyl(1.0, 1.15, 3.4, MAT.sand, 20); base.position.y = 1.7;
  const balcony = cyl(1.25, 1.25, 0.25, MAT.brick, 20); balcony.position.y = 3.5;
  const shaft = cyl(0.75, 0.9, 1.6, MAT.sand, 20); shaft.position.y = 4.3;
  const roof = cone(0.95, 1.3, MAT.brick, 20); roof.position.y = 5.75;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), MAT.gold); ball.position.y = 6.55;
  g.add(base, balcony, shaft, roof, ball);
  return g;
}

function buildRosengarten() {
  const g = new THREE.Group();
  const hall = box(4.6, 1.7, 2.8, MAT.sand); hall.position.y = 0.85;
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 4.7, 20, 1, false, 0, Math.PI), MAT.roof);
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 1.7;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glass);
  dome.position.y = 1.7; dome.castShadow = true;
  const front = box(4.6, 1.1, 0.15, MAT.glass); front.position.set(0, 0.55, 1.45);
  g.add(hall, roof, dome, front);
  return g;
}

function buildHauptbahnhof() {
  const g = new THREE.Group();
  const hall = box(5.0, 1.0, 2.2, MAT.brick); hall.position.y = 0.5;
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 5.1, 20, 1, false, 0, Math.PI), MAT.glass);
  arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2; arch.position.y = 1.0;
  const tower = box(0.7, 2.2, 0.7, MAT.sand); tower.position.set(-2.0, 1.1, 0);
  const cap = cone(0.55, 0.5, MAT.roof, 4); cap.position.set(-2.0, 2.45, 0);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: 0xf5f0e0 }));
  clock.position.set(-2.0, 1.6, 0.36);
  g.add(hall, arch, tower, cap, clock);
  return g;
}

function buildKirche() {
  const g = new THREE.Group();
  const nave = box(1.8, 1.4, 3.0, MAT.plaster); nave.position.y = 0.7;
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.3, 0.9, 3, 1), MAT.roof);
  roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 1.55); roof.position.y = 1.85;
  const tower = box(0.8, 3.2, 0.8, MAT.plaster); tower.position.set(0, 1.6, -1.8);
  const spire = cone(0.65, 1.4, MAT.dark, 4); spire.position.set(0, 3.9, -1.8);
  g.add(nave, roof, tower, spire);
  return g;
}

function buildMoschee() {
  const g = new THREE.Group();
  const hall = box(2.6, 1.5, 2.2, MAT.plaster); hall.position.y = 0.75;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.green);
  dome.position.y = 1.5; dome.castShadow = true;
  const minaret = cyl(0.18, 0.24, 3.4, MAT.plaster, 10); minaret.position.set(1.6, 1.7, -0.9);
  const mtop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.green);
  mtop.position.set(1.6, 3.4, -0.9);
  const spire = cone(0.06, 0.5, MAT.gold, 8); spire.position.set(1.6, 3.75, -0.9);
  g.add(hall, dome, minaret, mtop, spire);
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
