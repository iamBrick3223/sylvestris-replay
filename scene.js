/* scene.js: Stylised low-poly Three.js arena, models, telegraphs, VFX, and 2D screen overlay */
(function () {
  'use strict';

  const CLASS_COLORS = {
    Warrior: 0xc69b6d,
    Paladin: 0xf48cba,
    Hunter: 0xaad372,
    Rogue: 0xfff468,
    Priest: 0xffffff,
    Shaman: 0x0070dd,
    Mage: 0x3fc7eb,
    Warlock: 0x8788ee,
    Druid: 0xff7c0a,
    Boss: 0xef4444,
  };

  const CLASS_HEX = {
    Warrior: '#C69B6D',
    Paladin: '#F48CBA',
    Hunter: '#AAD372',
    Rogue: '#FFF468',
    Priest: '#FFFFFF',
    Shaman: '#0070DD',
    Mage: '#3FC7EB',
    Warlock: '#8788EE',
    Druid: '#FF7C0A',
    Boss: '#EF4444',
  };

  const AURA_HEX = {
    "Ruination": '#a855f7',
    "Rupture": '#ef4444',
    "Rain of Arrows": '#64dfdf',
    "Storm Leap": '#38bdf8',
    "Elune's Grace": '#cbd5e1',
    "Lightning Aura": '#38bdf8',
    "Entangling Roots": '#34d399',
    "Wild Slash": '#ef4444',
    "Heaven's Wrath": '#ffd166',
    "Mycosis": '#c084fc',
    "Rotting Breath": '#a3e635',
    "Putrid Strike": '#ef4444',
    "Arcane Bloom": '#c084fc',
    "Curse of the Mountain": '#a855f7',
    "Chaos Brand": '#fb923c',
    "Fel Fire": '#22c55e',
    "Fel Kindling": '#4ade80',
    "Metamorphosis": '#10b981',
    "Slow Poison": '#22c55e',
    "Poison Spear": '#22c55e',
    "Phasic Rend": '#e879f9',
    "Dazed": '#fbbf24',
    "Prismatic Aegis": '#e2e8f0',
  };

  // Classic WoW dispel-type border colours & crisp vector glyph kinds for all hostile debuffs
  const DEBUFF_META = {
    "Ruination":             { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'C' },
    "Curse of the Mountain": { border: '#a855f7', bg: '#2e1065', fg: '#d8b4fe', glyph: 'curse',  code: 'M' },
    "Storm Leap":            { border: '#38bdf8', bg: '#0c2d48', fg: '#bae6fd', glyph: 'bolt',   code: 'S' },
    "Heaven's Wrath":        { border: '#fbbf24', bg: '#451a03', fg: '#fef08a', glyph: 'bolt',   code: 'H' },
    "Rain of Arrows":        { border: '#64dfdf', bg: '#083344', fg: '#cffafe', glyph: 'arrow',  code: 'A' },
    "Rupture":               { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'bleed',  code: 'R' },
    "Wild Slash":            { border: '#ef4444', bg: '#450a0a', fg: '#fca5a5', glyph: 'slash',  code: 'W' },
    "Putrid Strike":         { border: '#ef4444', bg: '#450a0a', fg: '#fca5a5', glyph: 'bleed',  code: 'P' },
    "Phasic Rend":           { border: '#e879f9', bg: '#4a044e', fg: '#f5d0fe', glyph: 'slash',  code: 'P' },
    "Arcane Bloom":          { border: '#c084fc', bg: '#3b0764', fg: '#f3e8ff', glyph: 'orb',    code: 'B' },
    "Fel Fire":              { border: '#22c55e', bg: '#052e16', fg: '#86efac', glyph: 'flame',  code: 'F' },
    "Fel Kindling":          { border: '#4ade80', bg: '#052e16', fg: '#bbf7d0', glyph: 'flame',  code: 'K' },
    "Chaos Brand":           { border: '#fb923c', bg: '#431407', fg: '#fed7aa', glyph: 'flame',  code: 'X' },
    "Entangling Roots":      { border: '#34d399', bg: '#022c22', fg: '#a7f3d0', glyph: 'vines',  code: 'E' },
    "Rotting Breath":        { border: '#a3e635', bg: '#1a2e05', fg: '#d9f99d', glyph: 'plague', code: 'D' },
    "Mycosis":               { border: '#c084fc', bg: '#2e1065', fg: '#d9f99d', glyph: 'plague', code: 'M' },
    "Slow Poison":           { border: '#22c55e', bg: '#052e16', fg: '#bbf7d0', glyph: 'poison', code: 'P' },
    "Poison Spear":          { border: '#22c55e', bg: '#052e16', fg: '#bbf7d0', glyph: 'poison', code: 'P' },
    "Dazed":                 { border: '#fbbf24', bg: '#422006', fg: '#fef08a', glyph: 'stun',   code: '!' },
  };

  function drawDebuffIcon(ctx, x, y, sz, name, rem, dur) {
    const meta = DEBUFF_META[name] || { border: '#ef4444', bg: '#3f0d12', fg: '#fecaca', glyph: 'orb', code: '!' };
    const cx = x + sz / 2;
    const cy = y + sz / 2;
    const r = sz * 0.32;

    ctx.save();
    // Dark square icon backing
    ctx.fillStyle = meta.bg;
    ctx.fillRect(x, y, sz, sz);

    // Crisp vector glyph
    ctx.strokeStyle = meta.fg;
    ctx.fillStyle = meta.fg;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (meta.glyph === 'bolt') {
      ctx.beginPath();
      ctx.moveTo(cx + 1.5, cy - r * 1.15);
      ctx.lineTo(cx - r * 0.75, cy + 0.5);
      ctx.lineTo(cx + 0.5, cy + 0.5);
      ctx.lineTo(cx - 1.5, cy + r * 1.15);
      ctx.lineTo(cx + r * 0.75, cy - 0.5);
      ctx.lineTo(cx - 0.5, cy - 0.5);
      ctx.closePath();
      ctx.fill();
    } else if (meta.glyph === 'curse') {
      // Cursed skull/eye
      ctx.beginPath();
      ctx.arc(cx, cy - 0.8, r * 0.85, Math.PI, 0);
      ctx.lineTo(cx + r * 0.55, cy + r * 0.9);
      ctx.lineTo(cx - r * 0.55, cy + r * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = meta.bg;
      ctx.fillRect(cx - 2.3, cy - 1.6, 1.6, 1.6);
      ctx.fillRect(cx + 0.7, cy - 1.6, 1.6, 1.6);
    } else if (meta.glyph === 'arrow') {
      for (const dx of [-3.2, 0, 3.2]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx + 1.2, cy - r);
        ctx.lineTo(cx + dx - 1.2, cy + r);
        ctx.stroke();
      }
    } else if (meta.glyph === 'bleed' || meta.glyph === 'poison') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.15);
      ctx.quadraticCurveTo(cx + r * 1.1, cy + r * 0.3, cx, cy + r * 1.1);
      ctx.quadraticCurveTo(cx - r * 1.1, cy + r * 0.3, cx, cy - r * 1.15);
      ctx.fill();
    } else if (meta.glyph === 'flame') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.2);
      ctx.quadraticCurveTo(cx + r * 1.15, cy, cx + r * 0.55, cy + r);
      ctx.quadraticCurveTo(cx, cy + r * 1.25, cx - r * 0.55, cy + r);
      ctx.quadraticCurveTo(cx - r * 1.15, cy, cx, cy - r * 1.2);
      ctx.fill();
    } else if (meta.glyph === 'vines') {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + r); ctx.lineTo(cx + r, cy - r);
      ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r);
      ctx.stroke();
    } else if (meta.glyph === 'slash') {
      for (const off of [-2.4, 2.4]) {
        ctx.beginPath();
        ctx.moveTo(cx - r + off * 0.4, cy - r);
        ctx.lineTo(cx + r + off * 0.4, cy + r);
        ctx.stroke();
      }
    } else if (meta.glyph === 'plague') {
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (meta.glyph === 'stun') {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Arcane star / orb
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle WoW-style radial clock-swipe showing elapsed fraction
    if (dur > 0.4 && rem >= 0) {
      const elapsed = Math.max(0, Math.min(1, 1 - rem / dur));
      if (elapsed > 0.02) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, sz * 0.75, -Math.PI / 2, -Math.PI / 2 + elapsed * Math.PI * 2);
        ctx.closePath();
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, sz, sz);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, sz * 0.78, -Math.PI / 2, -Math.PI / 2 + elapsed * Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.fill();
        ctx.restore();
      }
    }

    // Bold WoW dispel-coloured border
    ctx.strokeStyle = meta.border;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 0.8, y + 0.8, sz - 1.6, sz - 1.6);

    // Remaining seconds readout (if <= 30s)
    if (rem > 0 && rem <= 30) {
      const txt = rem < 10 ? rem.toFixed(0) : String(Math.ceil(rem));
      ctx.font = '800 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(0,0,0,0.95)';
      ctx.fillText(txt, x + sz - 1.2, y + sz - 0.5);
      ctx.fillStyle = '#fff';
      ctx.fillText(txt, x + sz - 2, y + sz - 1.2);
    }
    ctx.restore();
  }

  const CAT_HEX = [0xef4444, 0xf59e0b, 0x38bdf8, 0xa855f7];
  const CAT_CSS = ['#ef4444', '#f59e0b', '#38bdf8', '#c084fc'];

  window.WOW_COLORS = { CLASS_COLORS, CLASS_HEX, AURA_HEX, DEBUFF_META, CAT_CSS };

  function makeGroundTexture() {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');

    // Rich twilight Hyjal mossy forest floor
    const bg = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.56);
    bg.addColorStop(0, '#2b332c');
    bg.addColorStop(0.38, '#232e27');
    bg.addColorStop(0.7, '#1a2521');
    bg.addColorStop(1, '#11191a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Worn sandy-tan hilltop clearing (Verdant Labyrinth plateau)
    const dirt = ctx.createRadialGradient(size * 0.5, size * 0.5, 24, size * 0.5, size * 0.5, size * 0.36);
    dirt.addColorStop(0, 'rgba(138, 121, 93, 0.72)');
    dirt.addColorStop(0.55, 'rgba(104, 92, 71, 0.45)');
    dirt.addColorStop(1, 'rgba(40, 42, 34, 0)');
    ctx.fillStyle = dirt;
    ctx.fillRect(0, 0, size, size);

    // Subtle organic grain / moss speckles (seeded deterministic PRNG)
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.8;
      const tone = rand();
      if (tone < 0.45) ctx.fillStyle = 'rgba(20, 34, 28, 0.28)';
      else if (tone < 0.8) ctx.fillStyle = 'rgba(66, 86, 62, 0.2)';
      else ctx.fillStyle = 'rgba(116, 98, 72, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ancient Night Elf faint moonstone circle in the centre
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = 'rgba(165, 200, 195, 0.11)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 130, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 146, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // 8 radial stone lines
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 116, Math.sin(a) * 116);
      ctx.lineTo(Math.cos(a) * 158, Math.sin(a) * 158);
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeSkyDome() {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#070b14');
    g.addColorStop(0.35, '#0f1b2e');
    g.addColorStop(0.62, '#1b2e42');
    g.addColorStop(0.78, '#243b4a');
    g.addColorStop(1.0, '#131e24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return new THREE.Mesh(
      new THREE.SphereGeometry(280, 20, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false })
    );
  }

  function buildPineTree(scale, rand) {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95, flatShading: true });
    const leafColors = [0x1c3d32, 0x224a3b, 0x18352c, 0x264e40];
    const leafMat = new THREE.MeshStandardMaterial({
      color: leafColors[Math.floor(rand() * leafColors.length)],
      roughness: 0.88,
      flatShading: true,
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 2.8, 5), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    g.add(trunk);

    const tiers = [
      { r: 2.6, h: 4.2, y: 4.0 },
      { r: 2.0, h: 3.6, y: 6.2 },
      { r: 1.3, h: 3.0, y: 8.1 },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 6), leafMat);
      cone.position.y = t.y;
      cone.rotation.y = rand() * Math.PI;
      cone.castShadow = true;
      g.add(cone);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function buildStonePillar(broken, scale) {
    const g = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0x5c6770, roughness: 0.9, flatShading: true });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.8, 6), stone);
    base.position.y = 0.4;
    base.receiveShadow = true;
    g.add(base);
    const h = broken ? 3.2 : 6.4;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, h, 6), stone);
    shaft.position.y = 0.8 + h / 2;
    shaft.castShadow = true;
    g.add(shaft);
    if (!broken) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.8, 0.7, 6), stone);
      cap.position.y = 0.8 + h + 0.35;
      g.add(cap);
      // Glowing faint moon-rune ring
      const rune = new THREE.Mesh(
        new THREE.TorusGeometry(0.78, 0.06, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0x64dfdf })
      );
      rune.rotation.x = Math.PI / 2;
      rune.position.y = 4.2;
      g.add(rune);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function buildBarricade() {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a402a, roughness: 0.92, flatShading: true });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 0.35), wood);
    rail.position.y = 1.1;
    rail.castShadow = true;
    g.add(rail);
    for (let i = -2; i <= 2; i++) {
      const stake = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.7, 5), wood);
      stake.position.set(i * 1.15, 1.25, 0);
      stake.rotation.x = 0.28;
      stake.castShadow = true;
      g.add(stake);
    }
    return g;
  }

  function buildBrazier(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const iron = new THREE.MeshStandardMaterial({ color: 0x2d323a, metalness: 0.5, roughness: 0.6, flatShading: true });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.8, 1.4, 6), iron);
    stand.position.y = 0.7;
    g.add(stand);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.45, 0.6, 6), iron);
    bowl.position.y = 1.5;
    g.add(bowl);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.4, 5),
      new THREE.MeshBasicMaterial({ color: 0xffa94d })
    );
    flame.position.y = 2.3;
    g.add(flame);
    const light = new THREE.PointLight(0xff922b, 2.2, 28, 1.8);
    light.position.y = 3.2;
    g.add(light);
    return { group: g, flame, light };
  }

  function buildNordrassil() {
    // Distant iconic towering World Tree silhouette behind the clearing
    const g = new THREE.Group();
    const bark = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: 0.96, flatShading: true });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(10, 22, 72, 8), bark);
    trunk.position.y = 36;
    g.add(trunk);

    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x16423c,
      emissive: 0x0a2e2c,
      emissiveIntensity: 0.65,
      roughness: 0.85,
      flatShading: true,
    });
    const blobs = [
      [0, 74, 0, 34],
      [-24, 66, 8, 22],
      [25, 68, 6, 24],
      [0, 62, 22, 20],
      [-12, 84, -8, 20],
      [14, 82, -10, 19],
    ];
    for (const [bx, by, bz, r] of blobs) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), canopyMat);
      m.position.set(bx, by, bz);
      g.add(m);
    }
    g.position.set(0, -2, -138);
    return g;
  }

  function buildPlayerModel(actor) {
    const root = new THREE.Group();
    const col = CLASS_COLORS[actor.cls] || 0xcccccc;
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Base disc in exact official class colour (role stays clear via shield/staff weapon & inner role dot)
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.96, 20),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.04;
    root.add(disc);

    if (actor.role === 'tank' || actor.role === 'healer') {
      const roleTrim = new THREE.Mesh(
        new THREE.RingGeometry(0.46, 0.58, 16),
        new THREE.MeshBasicMaterial({ color: actor.role === 'tank' ? 0xfbbf24 : 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      roleTrim.rotation.x = -Math.PI / 2;
      roleTrim.position.y = 0.05;
      root.add(roleTrim);
    }

    // Selection halo
    const selRing = new THREE.Mesh(
      new THREE.RingGeometry(1.08, 1.36, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = 0.06;
    selRing.visible = false;
    root.add(selRing);

    const armorMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.18,
      roughness: 0.5,
      metalness: 0.2,
      flatShading: true,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.75, flatShading: true });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.8, flatShading: true });

    const isRobe = actor.cls === 'Priest' || actor.cls === 'Mage' || actor.cls === 'Warlock';
    const isTank = actor.role === 'tank';
    const scale = isTank ? 1.15 : 1.0;

    // Legs / robe
    if (isRobe) {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.62, 1.3, 6), armorMat);
      robe.position.y = 0.68;
      robe.castShadow = true;
      bodyGroup.add(robe);
    } else {
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.95, 6), darkMat);
      legs.position.y = 0.5;
      legs.castShadow = true;
      bodyGroup.add(legs);
    }

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(isTank ? 0.52 : 0.44, 0.36, 0.95, 6), armorMat);
    torso.position.y = isRobe ? 1.65 : 1.38;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Shoulder pauldrons
    const pSize = isTank ? 0.3 : 0.22;
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.OctahedronGeometry(pSize, 0), armorMat);
      pauldron.position.set(side * (isTank ? 0.58 : 0.48), isRobe ? 2.0 : 1.78, 0);
      pauldron.castShadow = true;
      bodyGroup.add(pauldron);
    }

    // Head + subtle class-coloured helm/hood cap for easy overview recognition
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), skinMat);
    head.position.y = isRobe ? 2.42 : 2.18;
    head.castShadow = true;
    bodyGroup.add(head);
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.24, 6), armorMat);
    helm.position.y = isRobe ? 2.62 : 2.38;
    bodyGroup.add(helm);

    // Role weapon silhouettes
    if (isTank) {
      const shield = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.0, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xd4af5a, metalness: 0.6, roughness: 0.35, flatShading: true })
      );
      shield.position.set(-0.62, 1.35, 0.35);
      shield.castShadow = true;
      bodyGroup.add(shield);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.14), new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.7, roughness: 0.3 }));
      sword.position.set(0.58, 1.55, 0.42);
      sword.rotation.x = 0.6;
      bodyGroup.add(sword);
    } else if (actor.role === 'healer' || actor.cls === 'Mage' || actor.cls === 'Warlock' || actor.cls === 'Shaman' || actor.cls === 'Priest') {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 5), new THREE.MeshStandardMaterial({ color: 0x7c5832 }));
      staff.position.set(0.52, 1.3, 0.25);
      bodyGroup.add(staff);
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshBasicMaterial({ color: actor.role === 'healer' ? 0x34d399 : col })
      );
      orb.position.set(0.52, 2.52, 0.25);
      bodyGroup.add(orb);
    } else if (actor.cls === 'Hunter') {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 5, 10, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8b5e34 }));
      bow.position.set(0.35, 1.45, 0.45);
      bow.rotation.y = Math.PI / 2;
      bow.rotation.z = -Math.PI / 2;
      bodyGroup.add(bow);
    } else {
      // Melee DPS
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.3 }));
      blade.position.set(0.52, 1.45, 0.38);
      blade.rotation.x = 0.7;
      bodyGroup.add(blade);
    }

    bodyGroup.scale.setScalar(scale);

    // Aura ring (for Ruination, Rupture, Rain of Arrows, Storm Leap debuffs)
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.5, 22),
      new THREE.MeshBasicMaterial({ color: 0xff924c, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    auraRing.visible = false;
    root.add(auraRing);

    // Invisible generous hit cylinder for easy clicking
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 3.2, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.6;
    hit.userData.actorId = actor.id;
    root.add(hit);

    return { root, bodyGroup, disc, selRing, auraRing, hit, scale, lastX: 0, lastZ: 0, walkPhase: 0 };
  }

  function buildBossModel(actor) {
    const root = new THREE.Group();
    const kind = actor.modelKind || (actor.id === 96 ? 'hippogryph' : 'archer');
    const isStorm = kind === 'hippogryph';
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    if (kind === 'hippogryph') {
      // Stormwraith: iridescent blue-teal and purple-violet feathered hippogryph with outstretched flapping wings
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x1e6b8a, metalness: 0.35, roughness: 0.42, flatShading: true });
      const violetMat = new THREE.MeshStandardMaterial({ color: 0x5b3a82, metalness: 0.25, roughness: 0.48, flatShading: true });
      const tipMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x4cc9f0 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2c275, metalness: 0.55, roughness: 0.35, flatShading: true });

      // Sleek feathered body oriented along +Z
      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), violetMat);
      torso.scale.set(1.05, 0.95, 1.85);
      torso.position.set(0, 3.8, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const chest = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), tealMat);
      chest.scale.set(1.0, 1.05, 0.95);
      chest.position.set(0, 4.1, 1.65);
      bodyGroup.add(chest);

      // Long feathered tail pointing -Z
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 5), tealMat);
      tail.rotation.x = -Math.PI / 2 - 0.18;
      tail.position.set(0, 3.4, -3.5);
      bodyGroup.add(tail);

      // Neck & horned bird-of-prey head
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 1.9, 6), tealMat);
      neck.position.set(0, 5.2, 2.3);
      neck.rotation.x = 0.38;
      bodyGroup.add(neck);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), violetMat);
      head.position.set(0, 6.2, 2.85);
      bodyGroup.add(head);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.15, 4), goldMat);
      beak.rotation.x = Math.PI / 2 + 0.15;
      beak.position.set(0, 6.05, 3.85);
      bodyGroup.add(beak);

      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.32), glowMat);
      eyes.position.set(0, 6.32, 3.35);
      bodyGroup.add(eyes);

      // Antlers / horns
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.65, 4), goldMat);
        horn.position.set(s * 0.55, 7.2, 2.55);
        horn.rotation.z = -s * 0.52;
        horn.rotation.x = -0.35;
        bodyGroup.add(horn);
      }

      // Huge outstretched flapping wings (pivoted at shoulders)
      const leftWing = new THREE.Group();
      leftWing.position.set(-1.35, 4.4, 0.4);
      const rightWing = new THREE.Group();
      rightWing.position.set(1.35, 4.4, 0.4);

      for (const [wg, s] of [[leftWing, -1], [rightWing, 1]]) {
        const inner = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.2), violetMat);
        inner.position.set(s * 1.7, 0.25, -0.2);
        inner.rotation.y = -s * 0.15;
        inner.castShadow = true;
        wg.add(inner);

        const outer = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.8, 4), tealMat);
        outer.scale.set(0.22, 1.0, 1.1);
        outer.rotation.z = -s * (Math.PI / 2);
        outer.rotation.y = s * 0.2;
        outer.position.set(s * 4.5, 0.45, -0.65);
        outer.castShadow = true;
        wg.add(outer);

        const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), tipMat);
        tip.scale.set(2.1, 0.28, 0.7);
        tip.position.set(s * 5.8, 0.55, -0.95);
        wg.add(tip);
      }
      bodyGroup.add(leftWing, rightWing);
      bodyGroup.userData.leftWing = leftWing;
      bodyGroup.userData.rightWing = rightWing;

      // Orbiting storm lightning shards
      const shards = new THREE.Group();
      shards.position.y = 4.2;
      for (let i = 0; i < 4; i++) {
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
        const a = (i * Math.PI) / 2;
        sh.position.set(Math.cos(a) * 3.2, (i % 2 === 0 ? 0.6 : -0.4), Math.sin(a) * 3.2);
        shards.add(sh);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'archer') {
      // Sylvestris Dusksong: regal tall Night Elf moon/dark archer with glowing silver crescent bow
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x3b235a, roughness: 0.65, flatShading: true });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3, flatShading: true });
      const accentMat = new THREE.MeshBasicMaterial({ color: 0xc77dff });

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.85, 3.2, 7), cloakMat);
      skirt.position.y = 1.6;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.88, 2.2, 6), cloakMat);
      torso.position.y = 4.1;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const chestplate = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), silverMat);
      chestplate.scale.set(1.1, 1.0, 0.5);
      chestplate.position.set(0, 4.3, 0.65);
      bodyGroup.add(chestplate);

      for (const s of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.35, 5), silverMat);
        pauldron.position.set(s * 1.45, 5.1, 0);
        pauldron.rotation.z = -s * 0.7;
        bodyGroup.add(pauldron);
      }

      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.75, 6), cloakMat);
      hood.position.y = 6.0;
      hood.castShadow = true;
      bodyGroup.add(hood);

      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.25), accentMat);
      eyes.position.set(0, 5.75, 0.65);
      bodyGroup.add(eyes);

      // Ornate crescent silver bow held forward
      const bow = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.12, 6, 16, Math.PI * 1.15), silverMat);
      bow.position.set(0.9, 4.0, 1.55);
      bow.rotation.y = Math.PI / 2;
      bow.rotation.z = -Math.PI * 0.57;
      bodyGroup.add(bow);

      // Floating crescent crest overhead
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 6, 16, Math.PI * 1.3), accentMat);
      crest.position.set(0, 7.6, 0);
      crest.rotation.z = Math.PI * 0.85;
      bodyGroup.add(crest);
    } else if (kind === 'treant' || kind === 'fungal') {
      // Bandalar (emerald ancient treant) or Ancient of Decay (toxic fungal ancient)
      const isFungal = kind === 'fungal';
      const barkMat = new THREE.MeshStandardMaterial({ color: isFungal ? 0x3b332e : 0x4a3525, roughness: 0.94, flatShading: true });
      const crownMat = new THREE.MeshStandardMaterial({
        color: isFungal ? 0x4d7c0f : 0x1b6b46,
        emissive: isFungal ? 0x365314 : 0x0b3322,
        emissiveIntensity: 0.55,
        roughness: 0.82,
        flatShading: true,
      });
      const glowMat = new THREE.MeshBasicMaterial({ color: isFungal ? 0xa3e635 : 0x34d399 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 2.35, 5.4, 7), barkMat);
      trunk.position.y = 2.7;
      trunk.castShadow = true;
      bodyGroup.add(trunk);
      const shoulders = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), barkMat);
      shoulders.scale.set(1.35, 0.9, 1.0);
      shoulders.position.y = 5.2;
      shoulders.castShadow = true;
      bodyGroup.add(shoulders);
      for (const s of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 3.8, 5), barkMat);
        arm.position.set(s * 2.45, 3.9, 0.6);
        arm.rotation.z = s * 0.42;
        arm.rotation.x = 0.35;
        bodyGroup.add(arm);
      }
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.28, 0.35), glowMat);
      eyes.position.set(0, 5.25, 1.9);
      bodyGroup.add(eyes);
      if (isFungal) {
        // Giant glowing mushroom caps
        const capMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.5, roughness: 0.7, flatShading: true });
        for (const [cx, cy, cz, cr] of [[0, 7.2, 0, 2.7], [-2.1, 6.4, 0.4, 1.6], [2.0, 6.6, -0.3, 1.7]]) {
          const cap = new THREE.Mesh(new THREE.ConeGeometry(cr, cr * 0.75, 8), capMat);
          cap.position.set(cx, cy, cz);
          bodyGroup.add(cap);
          const spot = new THREE.Mesh(new THREE.OctahedronGeometry(cr * 0.2, 0), glowMat);
          spot.position.set(cx, cy + cr * 0.2, cz + cr * 0.3);
          bodyGroup.add(spot);
        }
      } else {
        for (const [cx, cy, cz, cr] of [[0, 7.6, 0, 2.6], [-2.0, 6.8, 0.2, 1.8], [2.0, 6.9, 0.1, 1.8], [0, 8.9, -0.4, 1.7]]) {
          const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 0), crownMat);
          bush.position.set(cx, cy, cz);
          bodyGroup.add(bush);
        }
      }
    } else if (kind === 'golem') {
      // Basaltus: massive jagged obsidian/amber stone golem
      const stone = new THREE.MeshStandardMaterial({ color: 0x3b3836, roughness: 0.88, metalness: 0.2, flatShading: true });
      const lava = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), stone);
      torso.scale.set(1.25, 1.35, 1.0);
      torso.position.y = 3.9;
      torso.castShadow = true;
      bodyGroup.add(torso);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), lava);
      core.position.set(0, 4.1, 1.75);
      bodyGroup.add(core);
      for (const s of [-1, 1]) {
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), stone);
        fist.position.set(s * 2.9, 2.5, 0.8);
        bodyGroup.add(fist);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.2, 1.3), stone);
        leg.position.set(s * 1.1, 1.1, 0);
        bodyGroup.add(leg);
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.2), stone);
      head.position.set(0, 6.5, 0.3);
      bodyGroup.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 0.25), lava);
      visor.position.set(0, 6.55, 0.9);
      bodyGroup.add(visor);
    } else if (kind === 'arcane') {
      // Astraea: hovering astral/arcane sentinel
      const robe = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.55, flatShading: true });
      const glow = new THREE.MeshBasicMaterial({ color: 0xc084fc });
      const body = new THREE.Mesh(new THREE.ConeGeometry(1.65, 5.4, 7), robe);
      body.position.y = 3.2;
      body.castShadow = true;
      bodyGroup.add(body);
      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), robe);
      head.position.y = 6.2;
      bodyGroup.add(head);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 6, 20), glow);
      halo.position.set(0, 4.4, -0.4);
      bodyGroup.add(halo);
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 6.0, 5), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
      staff.position.set(1.65, 3.8, 0.6);
      bodyGroup.add(staff);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glow);
      orb.position.set(1.65, 7.0, 0.6);
      bodyGroup.add(orb);
    } else if (kind === 'fel') {
      // Vaelorian: horned fel warrior with glowing glaives & wings
      const armor = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.45, roughness: 0.45, flatShading: true });
      const fel = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.9, 3.6, 6), armor);
      torso.position.y = 2.9;
      torso.castShadow = true;
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), armor);
      head.position.y = 5.4;
      bodyGroup.add(head);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.3), fel);
      eyes.position.set(0, 5.45, 0.6);
      bodyGroup.add(eyes);
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.4, 4), armor);
        horn.position.set(s * 0.5, 6.2, 0.1);
        horn.rotation.z = -s * 0.5;
        bodyGroup.add(horn);
        const wing = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.8, 3), armor);
        wing.scale.set(0.2, 1.0, 1.1);
        wing.position.set(s * 2.2, 4.4, -0.9);
        wing.rotation.z = -s * 0.9;
        bodyGroup.add(wing);
        const glaive = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 5, 12, Math.PI), fel);
        glaive.position.set(s * 1.9, 2.9, 1.2);
        glaive.rotation.y = Math.PI / 2;
        bodyGroup.add(glaive);
      }
    } else {
      // Generic guardian fallback
      const mat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.5, flatShading: true });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 5.0, 6), mat);
      body.position.y = 2.5;
      bodyGroup.add(body);
    }

    // Tactical indicators: Melee hitbox ring (4.5 yd) + 90-deg facing/cleave cone
    const tacticGroup = new THREE.Group();
    root.add(tacticGroup);

    const accentCol = actor.accent ? new THREE.Color(actor.accent).getHex() : (isStorm ? 0x4cc9f0 : 0xc77dff);
    const hitbox = new THREE.Mesh(
      new THREE.RingGeometry(4.1, 4.5, 42),
      new THREE.MeshBasicMaterial({ color: accentCol, side: THREE.DoubleSide, transparent: true, opacity: 0.62 })
    );
    hitbox.rotation.x = -Math.PI / 2;
    hitbox.position.y = 0.07;
    tacticGroup.add(hitbox);

    // Facing / cleave cone (aligned with local +Z)
    const coneGeom = new THREE.CircleGeometry(7.2, 20, -Math.PI / 4, Math.PI / 2);
    coneGeom.rotateX(-Math.PI / 2);
    // CircleGeometry starts at +X; rotate Y so centre of wedge points along +Z
    coneGeom.rotateY(-Math.PI / 2);
    const cleaveCone = new THREE.Mesh(
      coneGeom,
      new THREE.MeshBasicMaterial({ color: 0xff595e, side: THREE.DoubleSide, transparent: true, opacity: 0.16, depthWrite: false })
    );
    cleaveCone.position.y = 0.09;
    tacticGroup.add(cleaveCone);

    // Forward arrow pointer on hitbox ring
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 1.5, 4),
      new THREE.MeshBasicMaterial({ color: 0xff595e, transparent: true, opacity: 0.85 })
    );
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.15, 5.1);
    tacticGroup.add(arrow);

    // Elune's Grace shimmer shield sphere
    const shieldDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.8, 2),
      new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    shieldDome.position.y = 3.8;
    shieldDome.visible = false;
    root.add(shieldDome);

    // Lightning Aura halo ring (Stormwraith P3)
    const auraHalo = new THREE.Mesh(
      new THREE.RingGeometry(5.2, 5.8, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false })
    );
    auraHalo.rotation.x = -Math.PI / 2;
    auraHalo.position.y = 0.12;
    auraHalo.visible = false;
    root.add(auraHalo);

    // Selection halo
    const selRing = new THREE.Mesh(
      new THREE.RingGeometry(4.7, 5.1, 42),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = 0.08;
    selRing.visible = false;
    root.add(selRing);

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 8.2, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 4.1;
    hit.userData.actorId = actor.id;
    root.add(hit);

    return { root, bodyGroup, tacticGroup, shieldDome, auraHalo, selRing, hit, isStorm };
  }

  class ReplayScene {
    constructor(canvas, overlayCanvas, data, onSelectActor) {
      this.canvas = canvas;
      this.overlay = overlayCanvas;
      this.ctx2d = overlayCanvas.getContext('2d');
      this.data = data;
      this.onSelectActor = onSelectActor;

      this.opts = {
        nameplates: true,
        debuffIcons: true,
        skillTags: true,
        fct: true,
        telegraphs: true,
        zoneLabels: true,
        warnRings: true,
        hitboxes: true,
        aggro: true,
        allTargets: true,
        grid: true,
        rangeRingYd: 10,
      };

      this.selectedId = 2;
      this.followId = null;
      this.cameraMode = 'overview';
      this.keys = new Set();
      this.fcts = [];
      this.lastClock = performance.now();
      this.elapsedAnim = 0;

      this._initThree();
      this._buildEnvironment();
      this.actorLayer = new THREE.Group();
      this.scene.add(this.actorLayer);
      this.beamLayer = new THREE.Group();
      this.scene.add(this.beamLayer);
      this._buildHelpersAndPools();
      this._bindEvents();
      this.resize();
      if (data) this.loadFight(data);
    }

    loadFight(data) {
      this.data = data;
      this.bossIds = data.actors.filter((a) => a.isBoss).map((a) => a.id);
      this.bossSet = new Set(this.bossIds);
      this.fcts.length = 0;
      this.followId = null;

      // Subtle fog/atmosphere tint per encounter
      const fogColors = {
        emerald: 0x0d1b18,
        fungal: 0x131a12,
        arcane: 0x141224,
        labyrinth: 0x111a24,
      };
      this.scene.fog.color.setHex(fogColors[data.meta.theme] || 0x111a24);

      // Rebuild actors and per-actor target beams
      while (this.actorLayer.children.length) this.actorLayer.remove(this.actorLayer.children[0]);
      while (this.beamLayer.children.length) this.beamLayer.remove(this.beamLayer.children[0]);
      this._buildActors();
      this._buildTargetBeams();

      const span = Math.max(data.arena.spanX || 65, data.arena.spanZ || 65, 50);
      this.defaultCamDist = Math.min(115, Math.max(58, span * 0.92));
      this.setCameraPreset('overview');
    }

    _initThree() {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x111a24, 0.0052);

      this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 450);
      this.controls = new THREE.OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.maxPolarAngle = Math.PI * 0.465;
      this.controls.minPolarAngle = 0.14;
      this.controls.minDistance = 12;
      this.controls.maxDistance = 145;
      this.controls.screenSpacePanning = false;

      // Twilight Mount Hyjal lighting
      const hemi = new THREE.HemisphereLight(0x8ecae6, 0x263329, 0.72);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffe8c2, 1.35);
      key.position.set(38, 68, 42);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.near = 10;
      key.shadow.camera.far = 190;
      const d = 62;
      key.shadow.camera.left = -d;
      key.shadow.camera.right = d;
      key.shadow.camera.top = d;
      key.shadow.camera.bottom = -d;
      key.shadow.bias = -0.0005;
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0x64dfdf, 0.45);
      rim.position.set(-45, 32, -55);
      this.scene.add(rim);

      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();
      this._projVec = new THREE.Vector3();
    }

    _buildEnvironment() {
      this.scene.add(makeSkyDome());

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(190, 190),
        new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 0.94, metalness: 0.02 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      this.scene.add(ground);

      // Toggleable tactical yard grid & concentric distance rings (10, 20, 30, 40 yd)
      this.gridGroup = new THREE.Group();
      const grid = new THREE.GridHelper(100, 20, 0x5c736b, 0x2d3c39);
      grid.position.y = 0.02;
      grid.material.transparent = true;
      grid.material.opacity = 0.28;
      this.gridGroup.add(grid);

      for (const r of [10, 20, 30, 40]) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(r - 0.1, r + 0.1, 72),
          new THREE.MeshBasicMaterial({ color: 0x9fb8b0, side: THREE.DoubleSide, transparent: true, opacity: r === 40 ? 0.34 : 0.18 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.025;
        this.gridGroup.add(ring);
      }
      this.scene.add(this.gridGroup);

      // Distant World Tree Nordrassil + circular Night Elf stone gazebo at the far plateau edge
      this.scene.add(buildNordrassil());
      const gazebo = new THREE.Group();
      const gzStone = new THREE.MeshStandardMaterial({ color: 0x7a858d, roughness: 0.85, flatShading: true });
      const gzFloor = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.0, 1.4, 12), gzStone);
      gzFloor.position.y = 0.7;
      gzFloor.receiveShadow = true;
      gazebo.add(gzFloor);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 9.5, 6), gzStone);
        col.position.set(Math.cos(a) * 9.5, 6.1, Math.sin(a) * 9.5);
        col.castShadow = true;
        gazebo.add(col);
      }
      const gzRoof = new THREE.Mesh(
        new THREE.ConeGeometry(13.2, 5.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x3b4d54, roughness: 0.8, flatShading: true })
      );
      gzRoof.position.y = 13.4;
      gazebo.add(gzRoof);
      // Pale silver-white draped canopy over the gazebo roof
      const gzLeaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(6.8, 1),
        new THREE.MeshStandardMaterial({ color: 0xa8b8c0, roughness: 0.9, flatShading: true })
      );
      gzLeaf.scale.set(1.9, 0.45, 1.8);
      gzLeaf.position.y = 15.0;
      gazebo.add(gzLeaf);
      gazebo.position.set(0, 0, -58);
      this.scene.add(gazebo);

      // Perimeter Hyjal pine trees, stone pillars, barricades, boulders (outside combat radius ~45 yd)
      let seed = 4242;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let i = 0; i < 44; i++) {
        const angle = (i / 44) * Math.PI * 2 + (rand() - 0.5) * 0.12;
        const dist = 50 + rand() * 34;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        // Leave a slight opening toward camera south so default view isn't blocked
        if (z > 48 && Math.abs(x) < 26) continue;
        const tree = buildPineTree(0.95 + rand() * 1.15, rand);
        tree.position.set(x, 0, z);
        this.scene.add(tree);
      }

      // Cracked Night Elf pillars framing the arena
      const pillarCoords = [
        [-38, -42, false, 1.3],
        [38, -42, false, 1.3],
        [-47, -14, true, 1.1],
        [47, -14, true, 1.15],
        [-44, 24, false, 1.1],
        [44, 24, true, 1.05],
        [-22, -48, true, 1.2],
        [22, -48, false, 1.2],
      ];
      for (const [px, pz, broken, sc] of pillarCoords) {
        const pil = buildStonePillar(broken, sc);
        pil.position.set(px, 0, pz);
        this.scene.add(pil);
      }

      // Wooden spiked barricades (Hyjal base flavour)
      const barCoords = [
        [-28, 44, 0.25],
        [28, 44, -0.25],
        [-48, 4, Math.PI / 2],
        [48, 4, -Math.PI / 2],
      ];
      for (const [bx, bz, ry] of barCoords) {
        const b = buildBarricade();
        b.position.set(bx, 0, bz);
        b.rotation.y = ry;
        this.scene.add(b);
      }

      // Low-poly perimeter boulders
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.92, flatShading: true });
      for (let i = 0; i < 20; i++) {
        const a = rand() * Math.PI * 2;
        const r = 47 + rand() * 24;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + rand() * 2.4, 0), rockMat);
        rock.position.set(Math.cos(a) * r, 0.7, Math.sin(a) * r);
        rock.scale.set(1.2, 0.65, 1.0);
        rock.rotation.set(rand(), rand(), rand());
        this.scene.add(rock);
      }

      // Warm flickering braziers
      this.braziers = [
        buildBrazier(-35, -39),
        buildBrazier(35, -39),
        buildBrazier(-42, 22),
        buildBrazier(42, 22),
      ];
      for (const br of this.braziers) this.scene.add(br.group);

      // Subtle drifting emerald-cyan Hyjal wisps
      const wispCount = 90;
      const wPos = new Float32Array(wispCount * 3);
      this.wispBase = [];
      for (let i = 0; i < wispCount; i++) {
        const x = (rand() - 0.5) * 130;
        const y = 2 + rand() * 22;
        const z = (rand() - 0.5) * 130;
        wPos[i * 3] = x; wPos[i * 3 + 1] = y; wPos[i * 3 + 2] = z;
        this.wispBase.push([x, y, z, rand() * Math.PI * 2]);
      }
      const wGeom = new THREE.BufferGeometry();
      wGeom.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
      this.wisps = new THREE.Points(
        wGeom,
        new THREE.PointsMaterial({ color: 0x99f6e4, size: 0.75, transparent: true, opacity: 0.55, depthWrite: false })
      );
      this.scene.add(this.wisps);
    }

    _buildActors() {
      this.actorMeshes = new Map();
      this.hitTargets = [];
      for (const a of this.data.actors) {
        const m = a.isBoss ? buildBossModel(a) : buildPlayerModel(a);
        this.actorLayer.add(m.root);
        this.actorMeshes.set(a.id, m);
        this.hitTargets.push(m.hit);
      }
    }

    _buildTargetBeams() {
      const makeBeam = (col, opacity) => {
        const m = new THREE.Mesh(
          this._beamGeom,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide })
        );
        m.frustumCulled = false;
        m.visible = false;
        this.beamLayer.add(m);
        return m;
      };
      this.aggroLines = {};
      this.bossTargetPins = {};
      for (const bid of this.bossIds) {
        this.aggroLines[bid] = makeBeam(0xff4d4d, 0.88);
        const pin = new THREE.Mesh(
          new THREE.RingGeometry(1.45, 1.9, 20),
          new THREE.MeshBasicMaterial({ color: 0xff4d4d, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false })
        );
        pin.rotation.x = -Math.PI / 2;
        pin.position.y = 0.09;
        pin.visible = false;
        this.beamLayer.add(pin);
        this.bossTargetPins[bid] = pin;
      }
      this.playerTargetLines = new Map();
      for (const a of this.data.actors) {
        if (a.isBoss) continue;
        this.playerTargetLines.set(a.id, makeBeam(0xef4444, 0.5));
      }
    }

    _buildHelpersAndPools() {
      // Selected player range-check ring
      this.rangeRing = new THREE.Mesh(
        new THREE.RingGeometry(9.82, 10.0, 64),
        new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false })
      );
      this.rangeRing.rotation.x = -Math.PI / 2;
      this.rangeRing.position.y = 0.05;
      this.rangeRing.visible = false;
      this.scene.add(this.rangeRing);

      // Shared cylinder geometry & helper for true thick 3D target lines (WebGL ignores Line linewidth > 1px)
      this._beamGeom = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
      this._vUp = new THREE.Vector3(0, 1, 0);
      this._vA = new THREE.Vector3();
      this._vB = new THREE.Vector3();
      this._vDir = new THREE.Vector3();
      const makeBeam = (col, opacity, depthWrite = false) => {
        const m = new THREE.Mesh(
          this._beamGeom,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, depthWrite, side: THREE.DoubleSide })
        );
        m.frustumCulled = false;
        m.visible = false;
        this.scene.add(m);
        return m;
      };

      // Bright thick highlight beam + target reticle for the currently selected actor
      this.selTargetLine = makeBeam(0xff3b3b, 0.96);

      this.selTargetRing = new THREE.Mesh(
        new THREE.RingGeometry(1.65, 2.1, 4),
        new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false })
      );
      this.selTargetRing.rotation.x = -Math.PI / 2;
      this.selTargetRing.position.y = 0.13;
      this.selTargetRing.visible = false;
      this.scene.add(this.selTargetRing);

      // Charged Shot charging telegraph beam (glowing cylinder/line)
      this.chargedBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 1, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
      );
      this.chargedBeam.visible = false;
      this.scene.add(this.chargedBeam);

      // Charged Shot ground line preview (pre-rotated flat on XZ plane so rotation.y aligns +Z)
      const clGeom = new THREE.PlaneGeometry(1.1, 1);
      clGeom.rotateX(-Math.PI / 2);
      this.chargedLine = new THREE.Mesh(
        clGeom,
        new THREE.MeshBasicMaterial({ color: 0xff595e, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
      );
      this.chargedLine.visible = false;
      this.scene.add(this.chargedLine);

      // Storm Leap landing target ring
      this.leapRing = new THREE.Mesh(
        new THREE.RingGeometry(4.2, 5.2, 36),
        new THREE.MeshBasicMaterial({ color: 0x4cc9f0, side: THREE.DoubleSide, transparent: true, opacity: 0.8, depthWrite: false })
      );
      this.leapRing.rotation.x = -Math.PI / 2;
      this.leapRing.position.y = 0.11;
      this.leapRing.visible = false;
      this.scene.add(this.leapRing);

      // Dynamic VFX container (cleared and rebuilt cleanly each frame from active pooled meshes)
      this.vfxGroup = new THREE.Group();
      this.scene.add(this.vfxGroup);

      // Pool of expanding ground discs (Rain of Arrows, Storm Leap slam, Ruination, Rupture)
      this.ringPool = [];
      for (let i = 0; i < 40; i++) {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(0.72, 1.0, 28),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.8, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        this.vfxGroup.add(m);
        this.ringPool.push(m);
      }

      // Pool of filled translucent ground AoE circles
      this.discPool = [];
      for (let i = 0; i < 20; i++) {
        const m = new THREE.Mesh(
          new THREE.CircleGeometry(1.0, 28),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        this.vfxGroup.add(m);
        this.discPool.push(m);
      }

      // Pool of projectile/beam lines (Shoot, player spells, heals, Ricochet chain segments)
      this.linePool = [];
      for (let i = 0; i < 90; i++) {
        const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        const m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        m.frustumCulled = false;
        m.visible = false;
        this.vfxGroup.add(m);
        this.linePool.push(m);
      }

      // Pool of small glowing projectile orbs
      this.orbPool = [];
      for (let i = 0; i < 50; i++) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })
        );
        m.visible = false;
        this.vfxGroup.add(m);
        this.orbPool.push(m);
      }

      // Rebirth pillar of light
      this.rezPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 2.2, 28, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
      );
      this.rezPillar.visible = false;
      this.vfxGroup.add(this.rezPillar);

      // Pooled FFXIV/WoW-style fill-up telegraph meshes (circles, frontal cones, lines, expanding waves)
      this.teleGroup = new THREE.Group();
      this.scene.add(this.teleGroup);

      this.teleCircles = [];
      for (let i = 0; i < 32; i++) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(
          new THREE.RingGeometry(0.92, 1.0, 36),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
        );
        outer.rotation.x = -Math.PI / 2;
        const inner = new THREE.Mesh(
          new THREE.CircleGeometry(1.0, 36),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.25, depthWrite: false })
        );
        inner.rotation.x = -Math.PI / 2;
        g.add(outer, inner);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleCircles.push({ g, outer, inner });
      }

      const coneOuterG = new THREE.RingGeometry(0.92, 1.0, 22, 1, -Math.PI / 4, Math.PI / 2);
      coneOuterG.rotateX(-Math.PI / 2); coneOuterG.rotateY(-Math.PI / 2);
      const coneInnerG = new THREE.CircleGeometry(1.0, 22, -Math.PI / 4, Math.PI / 2);
      coneInnerG.rotateX(-Math.PI / 2); coneInnerG.rotateY(-Math.PI / 2);
      this.teleCones = [];
      for (let i = 0; i < 10; i++) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(coneOuterG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false }));
        const inner = new THREE.Mesh(coneInnerG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthWrite: false }));
        g.add(outer, inner);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleCones.push({ g, outer, inner });
      }

      const lineOuterG = new THREE.PlaneGeometry(2.2, 1); lineOuterG.rotateX(-Math.PI / 2);
      const lineInnerG = new THREE.PlaneGeometry(1.9, 1); lineInnerG.rotateX(-Math.PI / 2);
      this.teleLines = [];
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(lineOuterG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false }));
        const inner = new THREE.Mesh(lineInnerG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false }));
        g.add(outer, inner);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleLines.push({ g, outer, inner });
      }

      this.teleWaves = [];
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(0.86, 1.0, 52),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        this.teleGroup.add(m);
        this.teleWaves.push(m);
      }

      // Standing-in-bad / GOT HIT player foot rings
      this.warnRings = [];
      for (let i = 0; i < 24; i++) {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(1.38, 1.92, 22),
          new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.14;
        m.visible = false;
        this.teleGroup.add(m);
        this.warnRings.push(m);
      }

      // Persistent boss aura rings & reflect domes
      this.bossAuraPool = [];
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.0, 52),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.06;
        const fill = new THREE.Mesh(
          new THREE.CircleGeometry(1.0, 52),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.07, depthWrite: false })
        );
        fill.rotation.x = -Math.PI / 2;
        fill.position.y = 0.055;
        const dome = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.0, 2),
          new THREE.MeshBasicMaterial({ color: 0xe879f9, wireframe: true, transparent: true, opacity: 0.38, depthWrite: false })
        );
        dome.visible = false;
        g.add(ring, fill, dome);
        g.visible = false;
        this.teleGroup.add(g);
        this.bossAuraPool.push({ g, ring, fill, dome });
      }
      this._activeZoneLabels = [];
      this._gotHitIds = new Set();
    }

    _bindEvents() {
      window.addEventListener('resize', () => this.resize());

      let downX = 0, downY = 0;
      this.canvas.addEventListener('pointerdown', (e) => {
        downX = e.clientX;
        downY = e.clientY;
      });
      this.canvas.addEventListener('pointerup', (e) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.hitTargets, false);
        if (hits.length > 0) {
          const aid = hits[0].object.userData.actorId;
          if (aid != null && this.onSelectActor) this.onSelectActor(aid);
        }
      });

      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
        this.keys.add(e.code);
      });
      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });
    }

    resize() {
      const w = this.canvas.parentElement.clientWidth || window.innerWidth;
      const h = this.canvas.parentElement.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.overlay.width = Math.floor(w * dpr);
      this.overlay.height = Math.floor(h * dpr);
      this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
    }

    setOption(key, val) {
      this.opts[key] = val;
      if (key === 'grid') this.gridGroup.visible = !!val;
      if (key === 'rangeRingYd' && val > 0) {
        const sc = val / 10;
        this.rangeRing.scale.set(sc, sc, 1);
      }
    }

    setSelected(id) {
      this.selectedId = id;
    }

    setFollow(id) {
      this.followId = id;
      if (id != null) this.cameraMode = 'follow';
    }

    setCameraPreset(preset, state) {
      if (preset === 'overview') {
        this.followId = null;
        this.cameraMode = 'overview';
        const d = this.defaultCamDist || 72;
        this.camera.position.set(0, d * 0.86, d);
        this.controls.target.set(0, 0, 0);
      } else if (preset === 'boss') {
        this.followId = null;
        this.cameraMode = 'boss';
        if (state && state.actors && this.bossIds && this.bossIds.length) {
          let sx = 0, sz = 0, cnt = 0;
          for (const bid of this.bossIds) {
            const bs = state.actors.get(bid);
            if (bs && !bs.dead) { sx += bs.x; sz += bs.z; cnt++; }
          }
          const tx = cnt ? sx / cnt : 0;
          const tz = cnt ? sz / cnt : 0;
          this.controls.target.set(tx, 2.5, tz);
          this.camera.position.set(tx + 22, 26, tz + 30);
        }
      } else {
        const aid = Number(preset);
        this.selectedId = aid;
        this.followId = aid;
        this.cameraMode = 'follow';
        if (state && state.actors && state.actors.has(aid)) {
          const s = state.actors.get(aid);
          this.controls.target.set(s.x, 1.5, s.z);
          this.camera.position.set(s.x + 14, 18, s.z + 20);
        }
      }
      this.controls.update();
    }

    spawnFCT(actorId, text, color, big) {
      if (!this.opts.fct) return;
      this.fcts.push({
        actorId,
        text,
        color,
        big: !!big,
        born: this.elapsedAnim,
        ox: (Math.random() - 0.5) * 26,
      });
      if (this.fcts.length > 48) this.fcts.shift();
    }

    clearFCT() {
      this.fcts.length = 0;
    }

    _placeBeam(mesh, x0, y0, z0, x1, y1, z1, radius) {
      this._vA.set(x0, y0, z0);
      this._vB.set(x1, y1, z1);
      this._vDir.subVectors(this._vB, this._vA);
      const len = this._vDir.length();
      if (len < 0.05) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      mesh.position.addVectors(this._vA, this._vB).multiplyScalar(0.5);
      mesh.scale.set(radius, len, radius);
      mesh.quaternion.setFromUnitVectors(this._vUp, this._vDir.divideScalar(len));
    }

    render(state, isPlaying) {
      if (!this.data || !state) return;
      const now = performance.now();
      const dt = Math.min((now - this.lastClock) / 1000, 0.08);
      this.lastClock = now;
      this.elapsedAnim += dt;

      // 1. Ambient animation (braziers, wisps)
      for (let i = 0; i < this.braziers.length; i++) {
        const br = this.braziers[i];
        const flick = 0.88 + Math.sin(this.elapsedAnim * 11 + i * 2.1) * 0.12;
        br.flame.scale.set(flick, 0.9 + Math.cos(this.elapsedAnim * 15 + i) * 0.2, flick);
        br.light.intensity = 2.0 * flick;
      }
      const wArr = this.wisps.geometry.attributes.position.array;
      for (let i = 0; i < this.wispBase.length; i++) {
        const [bx, by, bz, ph] = this.wispBase[i];
        wArr[i * 3] = bx + Math.sin(this.elapsedAnim * 0.4 + ph) * 2.2;
        wArr[i * 3 + 1] = by + Math.cos(this.elapsedAnim * 0.65 + ph) * 1.4;
      }
      this.wisps.geometry.attributes.position.needsUpdate = true;

      // 2. Update actor meshes
      const leap = state.activeLeap;
      for (const a of this.data.actors) {
        const s = state.actors.get(a.id);
        const m = this.actorMeshes.get(a.id);
        if (!s || !m) continue;

        let px = s.x;
        let py = 0;
        let pz = s.z;

        // Parabolic arc for Stormwraith during Storm Leap
        if (a.id === 96 && leap) {
          const u = Math.max(0, Math.min(1, (state.t - leap[0]) / Math.max(0.05, leap[1] - leap[0])));
          px = leap[2] + (leap[4] - leap[2]) * u;
          pz = leap[3] + (leap[5] - leap[3]) * u;
          py = 4 * u * (1 - u) * 11.5;
          s.renderX = px; s.renderY = py; s.renderZ = pz;
        } else {
          s.renderX = px; s.renderY = 0; s.renderZ = pz;
        }

        m.root.position.set(px, py, pz);
        // Verified WCL facing: forward (dx, dz) = (cos(-bf), sin(-bf)), Three.js +Z rotY = PI/2 + bf
        m.root.rotation.y = Math.PI / 2 + s.facing;
        m.selRing.visible = (a.id === this.selectedId);

        if (a.isBoss) {
          m.tacticGroup.visible = this.opts.hitboxes && !s.shielded && !s.dead;
          m.shieldDome.visible = !!s.shielded;
          if (s.shielded) {
            m.shieldDome.rotation.y = this.elapsedAnim * 0.45;
          }
          m.auraHalo.visible = a.id === 96 && !!s.lightningAura;
          if (m.auraHalo.visible) {
            const p = 1 + Math.sin(this.elapsedAnim * 8) * 0.08;
            m.auraHalo.scale.set(p, p, 1);
          }
          if (m.isStorm) {
            m.bodyGroup.position.y = Math.sin(this.elapsedAnim * 3.2) * 0.45;
            const flapRate = leap ? 14 : (s.shielded ? 2.2 : 5.4);
            const flapAmp = leap ? 0.55 : (s.shielded ? 0.12 : 0.34);
            const flap = Math.sin(this.elapsedAnim * flapRate) * flapAmp;
            if (m.bodyGroup.userData.leftWing) m.bodyGroup.userData.leftWing.rotation.z = -flap;
            if (m.bodyGroup.userData.rightWing) m.bodyGroup.userData.rightWing.rotation.z = flap;
            if (m.bodyGroup.userData.shards) {
              m.bodyGroup.userData.shards.rotation.y = this.elapsedAnim * (s.lightningAura ? 3.2 : 1.4);
            }
          }
          // Collapse boss only when dead (kill or mid-fight council boss death)
          if (s.dead) {
            m.bodyGroup.rotation.x = Math.PI / 2.2;
            m.bodyGroup.position.y = -1.2;
          } else {
            m.bodyGroup.rotation.x = 0;
            if (!m.isStorm) m.bodyGroup.position.y = 0;
          }
        } else {
          // Player dead/alive & walk bob
          if (s.dead) {
            m.bodyGroup.rotation.x = Math.PI / 2;
            m.bodyGroup.position.y = 0.28;
            m.disc.material.opacity = 0.28;
          } else {
            m.bodyGroup.rotation.x = 0;
            const moved = Math.hypot(px - m.lastX, pz - m.lastZ);
            if (moved > 0.04 && isPlaying) {
              m.walkPhase += dt * 13;
              m.bodyGroup.position.y = Math.abs(Math.sin(m.walkPhase)) * 0.26;
              m.bodyGroup.rotation.z = Math.sin(m.walkPhase) * 0.08;
            } else {
              m.bodyGroup.position.y *= 0.85;
              m.bodyGroup.rotation.z *= 0.85;
            }
            m.disc.material.opacity = 0.82;
          }
          m.lastX = px;
          m.lastZ = pz;

          // Active debuff aura ring under player's feet
          if (s.auras && s.auras.length > 0 && !s.dead) {
            const topAura = typeof s.auras[0] === 'string' ? s.auras[0] : s.auras[0].name;
            m.auraRing.visible = true;
            m.auraRing.material.color.set(AURA_HEX[topAura] || '#ef4444');
            const pulse = 1 + Math.sin(this.elapsedAnim * 7) * 0.1;
            m.auraRing.scale.set(pulse, pulse, 1);
          } else {
            m.auraRing.visible = false;
          }
        }
      }

      // 3. Selected player range ring
      const selState = state.actors.get(this.selectedId);
      if (this.opts.rangeRingYd > 0 && selState && !selState.dead) {
        this.rangeRing.visible = true;
        this.rangeRing.position.set(selState.renderX, 0.05, selState.renderZ);
      } else {
        this.rangeRing.visible = false;
      }

      // 4. Boss target beams + pins, all-player target beams, and selected actor highlight beam
      const fightActive = state.t < this.data.meta.duration - 0.1;
      for (const bid of this.bossIds) {
        const beam = this.aggroLines[bid];
        const pin = this.bossTargetPins[bid];
        const bs = state.actors.get(bid);
        const tid = bs ? bs.targetId : null;
        const ts = tid != null ? state.actors.get(tid) : null;
        if (this.opts.aggro && bs && !bs.shielded && !bs.dead && ts && !ts.dead && fightActive) {
          this._placeBeam(beam, bs.renderX, 2.6 + bs.renderY, bs.renderZ, ts.renderX, 1.4, ts.renderZ, 0.16);
          pin.visible = true;
          pin.position.set(ts.renderX, 0.09, ts.renderZ);
          const p = 1 + Math.sin(this.elapsedAnim * 6 + bid) * 0.08;
          pin.scale.set(p, p, 1);
        } else {
          beam.visible = false;
          pin.visible = false;
        }
      }

      for (const [aid, beam] of this.playerTargetLines.entries()) {
        if (!this.opts.allTargets || !fightActive || aid === this.selectedId) {
          beam.visible = false;
          continue;
        }
        const ps = state.actors.get(aid);
        const ts = ps && ps.targetId != null && ps.targetId !== aid ? state.actors.get(ps.targetId) : null;
        if (ps && !ps.dead && ts && !ts.dead) {
          const isFriendly = !ts.isBoss;
          beam.material.color.setHex(isFriendly ? 0x22c55e : 0xef4444);
          beam.material.opacity = isFriendly ? 0.56 : 0.46;
          this._placeBeam(beam, ps.renderX, 1.25, ps.renderZ, ts.renderX, ts.isBoss ? 2.4 + ts.renderY : 1.25, ts.renderZ, 0.09);
        } else {
          beam.visible = false;
        }
      }

      const selTgt = selState && !selState.dead && selState.targetId != null && selState.targetId !== this.selectedId
        ? state.actors.get(selState.targetId)
        : null;
      if (selTgt && !selTgt.dead && fightActive && !selState.shielded) {
        const isFriendly = !selState.isBoss && !selTgt.isBoss;
        const col = isFriendly ? 0x22c55e : 0xff3b3b;
        this.selTargetLine.material.color.setHex(col);
        this._placeBeam(
          this.selTargetLine,
          selState.renderX, selState.isBoss ? 2.8 + selState.renderY : 1.5, selState.renderZ,
          selTgt.renderX, selTgt.isBoss ? 2.8 + selTgt.renderY : 1.5, selTgt.renderZ,
          0.22
        );

        this.selTargetRing.visible = true;
        this.selTargetRing.material.color.setHex(col);
        this.selTargetRing.position.set(selTgt.renderX, 0.13, selTgt.renderZ);
        const sc = selTgt.isBoss ? 2.8 : 1.05;
        this.selTargetRing.scale.set(sc, sc, 1);
        this.selTargetRing.rotation.z = this.elapsedAnim * 2.2;
      } else {
        this.selTargetLine.visible = false;
        this.selTargetRing.visible = false;
      }

      // 5. Charged Shot telegraph + Storm Leap landing ring
      const cs = state.activeChargedShot;
      if (this.opts.telegraphs && cs) {
        const bs = state.actors.get(97);
        const ts = state.actors.get(cs.tgtId);
        if (bs && ts) {
          const prog = Math.max(0, Math.min(1, (state.t - cs.tStart) / Math.max(0.1, cs.tEnd - cs.tStart)));
          const p0 = new THREE.Vector3(bs.renderX, 3.8, bs.renderZ);
          const p1 = new THREE.Vector3(ts.renderX, 1.5, ts.renderZ);
          const mid = p0.clone().add(p1).multiplyScalar(0.5);
          const len = p0.distanceTo(p1);
          this.chargedBeam.visible = true;
          this.chargedBeam.position.copy(mid);
          this.chargedBeam.scale.set(0.4 + (1 - prog) * 1.4, len, 0.4 + (1 - prog) * 1.4);
          this.chargedBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
          this.chargedBeam.material.color.setHex(prog > 0.78 ? 0xff4d6d : 0xffd166);
          this.chargedBeam.material.opacity = 0.35 + prog * 0.58;

          this.chargedLine.visible = true;
          const gmidX = (bs.renderX + ts.renderX) / 2;
          const gmidZ = (bs.renderZ + ts.renderZ) / 2;
          const glen = Math.hypot(ts.renderX - bs.renderX, ts.renderZ - bs.renderZ);
          this.chargedLine.position.set(gmidX, 0.12, gmidZ);
          this.chargedLine.scale.set(1.2 - prog * 0.55, 1, glen);
          this.chargedLine.rotation.set(0, Math.atan2(ts.renderX - bs.renderX, ts.renderZ - bs.renderZ), 0);
          this.chargedLine.material.opacity = 0.22 + prog * 0.45;
        }
      } else {
        this.chargedBeam.visible = false;
        this.chargedLine.visible = false;
      }

      if (this.opts.telegraphs && leap) {
        this.leapRing.visible = true;
        this.leapRing.position.set(leap[4], 0.12, leap[5]);
        const pulse = 0.85 + Math.sin(this.elapsedAnim * 18) * 0.18;
        this.leapRing.scale.set(pulse, pulse, 1);
      } else {
        this.leapRing.visible = false;
      }

      // 6. Render pooled timed VFX & FFXIV-style coaching telegraphs
      this._renderVFX(state);
      this._renderTelegraphs(state);

      // 7. Camera controls (WASD pan + follow + OrbitControls)
      this._updateCamera(state, dt);

      // 8. Render WebGL + 2D screen overlay
      this.renderer.render(this.scene, this.camera);
      this._renderOverlay2D(state);
    }

    _renderVFX(state) {
      let ri = 0, di = 0, li = 0, oi = 0;
      const hideAll = () => {
        for (; ri < this.ringPool.length; ri++) this.ringPool[ri].visible = false;
        for (; di < this.discPool.length; di++) this.discPool[di].visible = false;
        for (; li < this.linePool.length; li++) this.linePool[li].visible = false;
        for (; oi < this.orbPool.length; oi++) this.orbPool[oi].visible = false;
      };
      this.rezPillar.visible = false;

      if (!this.opts.telegraphs) {
        hideAll();
        return;
      }

      const t = state.t;
      const putRing = (x, z, r, col, op, y = 0.11) => {
        if (ri >= this.ringPool.length) return;
        const m = this.ringPool[ri++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.set(r, r, 1);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const putDisc = (x, z, r, col, op, y = 0.09) => {
        if (di >= this.discPool.length) return;
        const m = this.discPool[di++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.set(r, r, 1);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const putLine = (x0, y0, z0, x1, y1, z1, col, op) => {
        if (li >= this.linePool.length) return;
        const m = this.linePool[li++];
        m.visible = true;
        const arr = m.geometry.attributes.position.array;
        arr[0] = x0; arr[1] = y0; arr[2] = z0;
        arr[3] = x1; arr[4] = y1; arr[5] = z1;
        m.geometry.attributes.position.needsUpdate = true;
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const putOrb = (x, y, z, r, col, op) => {
        if (oi >= this.orbPool.length) return;
        const m = this.orbPool[oi++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.setScalar(r);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };

      for (const v of state.activeVfx) {
        const [vt, kind, sid, tid, vx, vz] = v;
        const age = t - vt;
        const ss = state.actors.get(sid);
        const ts = state.actors.get(tid);

        if (kind === 1 && ss && ts && age <= 0.42) {
          // Boss Shoot arrow
          const u = age / 0.42;
          const x = ss.renderX + (ts.renderX - ss.renderX) * u;
          const z = ss.renderZ + (ts.renderZ - ss.renderZ) * u;
          const x0 = ss.renderX + (ts.renderX - ss.renderX) * Math.max(0, u - 0.22);
          const z0 = ss.renderZ + (ts.renderZ - ss.renderZ) * Math.max(0, u - 0.22);
          putLine(x0, 3.6 - u * 1.9, z0, x, 3.6 - u * 1.9, z, 0xfef08a, 1 - u * 0.4);
        } else if (kind === 3 && ss && ts && age <= 0.75) {
          // Charged Shot impact flash
          const u = age / 0.75;
          putLine(ss.renderX, 3.8, ss.renderZ, ts.renderX, 1.6, ts.renderZ, 0xff4d6d, 1 - u);
          putRing(ts.renderX, ts.renderZ, 1.5 + u * 6.5, 0xff4d6d, 1 - u);
          putDisc(ts.renderX, ts.renderZ, 1.2 + u * 4.5, 0xffd166, (1 - u) * 0.4);
        } else if (kind === 4 && age <= 2.4) {
          // Rain of Arrows AoE
          const u = age / 2.4;
          const fade = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
          putDisc(vx, vz, 5.2, 0x64dfdf, fade * 0.26);
          putRing(vx, vz, 5.2, 0x99f6e4, fade * 0.75);
          // 4 falling arrow streaks
          for (let k = 0; k < 4; k++) {
            const ang = k * 1.57 + age * 2.5;
            const rr = 1.6 + (k % 2) * 2.1;
            const ax = vx + Math.cos(ang) * rr;
            const az = vz + Math.sin(ang) * rr;
            const fall = ((age * 3.8 + k * 0.27) % 1);
            const ay = 14 * (1 - fall);
            putLine(ax + 0.5, ay + 2.4, az + 0.5, ax, ay, az, 0xe0f2fe, fade * 0.8);
          }
        } else if (kind === 5 && age <= 1.2) {
          // Storm Leap slam shockwave
          const u = age / 1.2;
          putRing(vx, vz, 2.0 + u * 10.5, 0x4cc9f0, 1 - u);
          putDisc(vx, vz, 2.0 + u * 7.5, 0x38bdf8, (1 - u) * 0.32);
        } else if (kind === 6 && ss && ts && age <= 0.55) {
          // Player ranged projectile
          const u = age / 0.55;
          const col = CLASS_COLORS[ss.cls] || 0xffffff;
          const x = ss.renderX + (ts.renderX - ss.renderX) * u;
          const z = ss.renderZ + (ts.renderZ - ss.renderZ) * u;
          const y = 1.7 + (3.2 - 1.7) * u + Math.sin(u * Math.PI) * 0.6;
          putOrb(x, y, z, 0.85, col, 1 - u * 0.3);
        } else if (kind === 7 && ss && ts && age <= 0.55) {
          // Player heal beam
          const u = age / 0.55;
          putLine(ss.renderX, 2.2, ss.renderZ, ts.renderX, 1.8, ts.renderZ, 0x34d399, (1 - u) * 0.72);
        } else if (kind === 8 && ts && age <= 3.2) {
          // Rebirth pillar of light
          const u = age / 3.2;
          const fade = u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.88;
          this.rezPillar.visible = true;
          this.rezPillar.position.set(ts.renderX, 14, ts.renderZ);
          this.rezPillar.material.opacity = fade * 0.58;
          putRing(ts.renderX, ts.renderZ, 2.0 + u * 6.0, 0x6ee7b7, fade);
        } else if (kind === 9 && age <= 1.2) {
          // Ruination pulse from Stormwraith
          const u = age / 1.2;
          putRing(vx, vz, 3.0 + u * 24, 0xff924c, (1 - u) * 0.7);
        } else if (kind === 10 && ts && age <= 0.7) {
          // Rupture slash ring
          const u = age / 0.7;
          putRing(ts.renderX, ts.renderZ, 1.2 + u * 2.8, 0xff595e, 1 - u);
        } else if (kind >= 11 && kind <= 15 && age <= 1.2) {
          // Generic boss ability AoE rings (11 amber, 12 emerald, 13 toxic lime/spore, 14 violet arcane, 15 red slam)
          const u = age / 1.2;
          const cols = { 11: 0xf59e0b, 12: 0x34d399, 13: 0xa3e635, 14: 0xc084fc, 15: 0xff595e };
          const maxR = kind === 13 ? 4.8 : (kind === 11 ? 9.5 : 6.8);
          putRing(vx, vz, 1.5 + u * maxR, cols[kind], (1 - u) * 0.85);
          putDisc(vx, vz, 1.2 + u * (maxR * 0.75), cols[kind], (1 - u) * 0.22);
        }
      }

      // Ricochet bouncing chains
      for (const rc of state.activeRicochet) {
        const [rt, targets] = rc;
        const age = t - rt;
        if (age < 0 || age > 1.1) continue;
        const fade = 1 - age / 1.1;
        const bs = state.actors.get(97);
        let prev = bs ? { x: bs.renderX, y: 3.6, z: bs.renderZ } : null;
        for (const tid of targets) {
          const ts = state.actors.get(tid);
          if (!ts) continue;
          const cur = { x: ts.renderX, y: 1.8, z: ts.renderZ };
          if (prev) putLine(prev.x, prev.y, prev.z, cur.x, cur.y, cur.z, 0xc77dff, fade * 0.95);
          putRing(cur.x, cur.z, 1.4, 0xc77dff, fade * 0.75);
          prev = cur;
        }
      }

      hideAll();
    }

    _renderTelegraphs(state) {
      let ci = 0, coi = 0, li = 0, wi = 0, wri = 0, bai = 0;
      this._activeZoneLabels = [];
      this._gotHitIds = new Set();
      const inDanger = new Set();
      const t = state.t;

      const hideAll = () => {
        for (; ci < this.teleCircles.length; ci++) this.teleCircles[ci].g.visible = false;
        for (; coi < this.teleCones.length; coi++) this.teleCones[coi].g.visible = false;
        for (; li < this.teleLines.length; li++) this.teleLines[li].g.visible = false;
        for (; wi < this.teleWaves.length; wi++) this.teleWaves[wi].visible = false;
        for (; wri < this.warnRings.length; wri++) this.warnRings[wri].visible = false;
        for (; bai < this.bossAuraPool.length; bai++) this.bossAuraPool[bai].g.visible = false;
      };

      // Persistent boss aura rings (Lightning Aura, Thorns Aura, Prismatic Aegis, Metamorphosis)
      if (this.opts.telegraphs && state.activeBossAuras) {
        for (const ba of state.activeBossAuras) {
          if (bai >= this.bossAuraPool.length) break;
          const [, , bid, name, rad, col, lbl] = ba;
          const bs = state.actors.get(bid);
          if (!bs || bs.dead) continue;
          const item = this.bossAuraPool[bai++];
          item.g.visible = true;
          item.g.position.set(bs.renderX, 0, bs.renderZ);
          item.ring.scale.set(rad, rad, 1);
          item.fill.scale.set(rad, rad, 1);
          item.ring.material.color.set(col);
          item.fill.material.color.set(col);
          const isReflect = name === 'Prismatic Aegis';
          item.dome.visible = isReflect;
          if (isReflect) {
            item.dome.scale.setScalar(rad * 0.78);
            item.dome.position.y = 4.0;
            item.dome.rotation.y = this.elapsedAnim * 1.4;
          }
          if (this.opts.zoneLabels) {
            this._activeZoneLabels.push({
              x: bs.renderX, y: isReflect ? 10.6 : 0.25, z: bs.renderZ + (isReflect ? 0 : rad),
              text: lbl, color: col, isHit: isReflect,
            });
          }
        }
      }

      if (!this.opts.telegraphs || !state.activeTelegraphs) {
        hideAll();
        return;
      }

      const playersList = this.data.actors.filter((a) => !a.isBoss);
      const abTable = this.data.ab;

      for (const tg of state.activeTelegraphs) {
        const [tw, th, te, shape, cat, sid, tid, rawX, rawZ, rawF, rad, aidx, hitIds] = tg;
        const charging = t < th;
        const prog = charging ? Math.max(0.04, Math.min(1, (t - tw) / Math.max(0.08, th - tw))) : 1;
        const fade = charging ? 1 : Math.max(0, 1 - (t - th) / Math.max(0.1, te - th));
        const flash = !charging && (t - th) < 0.22;
        const colHex = flash ? 0xffffff : (CAT_HEX[cat] || 0xf59e0b);
        const colCss = CAT_CSS[cat] || '#f59e0b';
        const abName = abTable[aidx] || 'Skill';

        // Follow target slightly during cast if single-target AoE (like Rain of Arrows/Boulder Toss)
        const ss = sid > 0 ? state.actors.get(sid) : null;
        const ts = tid > 0 ? state.actors.get(tid) : null;
        const cx = (charging && shape === 0 && ts && !ts.dead) ? ts.renderX : rawX;
        const cz = (charging && shape === 0 && ts && !ts.dead) ? ts.renderZ : rawZ;
        const bx = ss ? ss.renderX : rawX;
        const bz = ss ? ss.renderZ : rawZ;
        const bf = ss ? ss.facing : rawF;

        if (shape === 0 || shape === 4) {
          if (ci >= this.teleCircles.length) continue;
          const x = shape === 4 ? bx : cx;
          const z = shape === 4 ? bz : cz;
          const item = this.teleCircles[ci++];
          item.g.visible = true;
          item.g.position.set(x, 0.1, z);
          item.outer.scale.set(rad, rad, 1);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * (charging ? 0.85 : 0.65);
          item.inner.scale.set(rad * prog, rad * prog, 1);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.55 : (charging ? 0.14 + prog * 0.22 : 0.18));

          if (charging) {
            for (const p of playersList) {
              const ps = state.actors.get(p.id);
              if (ps && !ps.dead && Math.hypot(ps.renderX - x, ps.renderZ - z) <= rad) inDanger.add(p.id);
            }
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 7 && abName !== 'Spore Explosion') {
            this._activeZoneLabels.push({
              x, y: 0.3, z,
              text: charging ? `${abName} · ${rad}yd · ${(th - t).toFixed(1)}s` : `${abName}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: !charging && hitIds.length ? '#f87171' : colCss,
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 1) {
          // 90-deg frontal cone
          if (coi >= this.teleCones.length) continue;
          const item = this.teleCones[coi++];
          item.g.visible = true;
          item.g.position.set(bx, 0.11, bz);
          item.g.rotation.y = Math.PI / 2 + bf;
          item.outer.scale.set(rad, 1, rad);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * 0.9;
          item.inner.scale.set(rad * prog, 1, rad * prog);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.6 : 0.26);

          if (charging) {
            const fx = Math.cos(-bf), fz = Math.sin(-bf);
            for (const p of playersList) {
              const ps = state.actors.get(p.id);
              if (!ps || ps.dead) continue;
              const dx = ps.renderX - bx, dz = ps.renderZ - bz;
              const dist = Math.hypot(dx, dz);
              if (dist <= rad && dist > 0.1 && (dx * fx + dz * fz) / dist >= 0.707) inDanger.add(p.id);
            }
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 7) {
            this._activeZoneLabels.push({
              x: bx + Math.cos(-bf) * (rad * 0.6), y: 0.3, z: bz + Math.sin(-bf) * (rad * 0.6),
              text: charging ? `${abName} · ${rad}yd cone · ${(th - t).toFixed(1)}s` : `${abName}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: !charging && hitIds.length ? '#f87171' : colCss,
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 2 && ss && ts) {
          // Ground sniper line (e.g. Charged Shot)
          if (li >= this.teleLines.length) continue;
          const dx = ts.renderX - bx, dz = ts.renderZ - bz;
          const len = Math.hypot(dx, dz);
          if (len < 0.5) continue;
          const item = this.teleLines[li++];
          item.g.visible = true;
          item.g.position.set((bx + ts.renderX) / 2, 0.12, (bz + ts.renderZ) / 2);
          item.g.rotation.y = Math.atan2(dx, dz);
          item.outer.scale.set(1.2, 1, len);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * 0.28;
          item.inner.scale.set(1.1 - prog * 0.45, 1, len * prog);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.85 : 0.48);
          if (charging) inDanger.add(tid);
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 7) {
            this._activeZoneLabels.push({
              x: (bx + ts.renderX) / 2, y: 0.4, z: (bz + ts.renderZ) / 2,
              text: charging ? `${abName} · ${(th - t).toFixed(1)}s` : `${abName}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: '#f87171',
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 3) {
          // Expanding raid-wide wave
          if (wi >= this.teleWaves.length) continue;
          const m = this.teleWaves[wi++];
          m.visible = true;
          m.position.set(bx, 0.11, bz);
          const curR = charging ? rad * prog : rad * (0.3 + (1 - fade) * 0.9);
          m.scale.set(Math.max(1.5, curR), Math.max(1.5, curR), 1);
          m.material.color.setHex(colHex);
          m.material.opacity = fade * (charging ? 0.72 : 0.55);
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 7) {
            this._activeZoneLabels.push({
              x: bx, y: 0.4, z: bz + Math.min(rad * 0.45, 12),
              text: charging ? `${abName} (RAID AoE) · ${(th - t).toFixed(1)}s` : `${abName}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: colCss,
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 5) {
          // Spread indicator rings around hit/targeted players (e.g. Ricochet 6 yd)
          const targets = hitIds.length ? hitIds : (tid > 0 ? [tid] : []);
          for (const ptid of targets.slice(0, 6)) {
            if (ci >= this.teleCircles.length) break;
            const ps = state.actors.get(ptid);
            if (!ps || ps.dead) continue;
            const item = this.teleCircles[ci++];
            item.g.visible = true;
            item.g.position.set(ps.renderX, 0.095, ps.renderZ);
            item.outer.scale.set(rad, rad, 1);
            item.outer.material.color.setHex(colHex);
            item.outer.material.opacity = fade * 0.65;
            item.inner.scale.set(rad * prog, rad * prog, 1);
            item.inner.material.color.setHex(colHex);
            item.inner.material.opacity = fade * 0.14;
          }
        }

        // Track real GOT HIT players right after impact
        if (!charging && t - th <= 1.35 && hitIds) {
          for (const pid of hitIds) this._gotHitIds.add(pid);
        }
      }

      // Render pulsing warning rings for "Standing in Bad" & bright crimson rings for "GOT HIT!"
      if (this.opts.warnRings) {
        const pulse = 1 + Math.sin(this.elapsedAnim * 14) * 0.14;
        for (const p of playersList) {
          if (wri >= this.warnRings.length) break;
          const isHit = this._gotHitIds.has(p.id);
          const isWarn = !isHit && inDanger.has(p.id);
          if (!isHit && !isWarn) continue;
          const ps = state.actors.get(p.id);
          if (!ps || ps.dead) continue;
          const m = this.warnRings[wri++];
          m.visible = true;
          m.position.set(ps.renderX, 0.15, ps.renderZ);
          m.material.color.setHex(isHit ? 0xff1e42 : 0xfbbf24);
          m.material.opacity = isHit ? 0.96 : 0.78;
          m.scale.set(isHit ? 1.25 : pulse, isHit ? 1.25 : pulse, 1);
        }
      }

      hideAll();
    }

    _updateCamera(state, dt) {
      // WASD free-fly pan in screen-relative XZ
      const moveF = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
      const moveR = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
      if (moveF !== 0 || moveR !== 0) {
        this.followId = null;
        this.cameraMode = 'free';
        const fwd = new THREE.Vector3();
        this.camera.getWorldDirection(fwd);
        fwd.y = 0;
        fwd.normalize();
        const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
        const speed = 38 * dt;
        const delta = fwd.multiplyScalar(moveF * speed).add(right.multiplyScalar(moveR * speed));
        this.camera.position.add(delta);
        this.controls.target.add(delta);
      } else if (this.followId != null) {
        const fs = state.actors.get(this.followId);
        if (fs) {
          const desired = new THREE.Vector3(fs.renderX, 1.6, fs.renderZ);
          const diff = desired.clone().sub(this.controls.target).multiplyScalar(Math.min(1, dt * 6.5));
          this.controls.target.add(diff);
          this.camera.position.add(diff);
        }
      } else if (this.cameraMode === 'boss' && this.bossIds && this.bossIds.length) {
        let tx = 0, tz = 0, cnt = 0;
        for (const bid of this.bossIds) {
          const bs = state.actors.get(bid);
          if (bs && !bs.dead && !bs.shielded) { tx += bs.renderX; tz += bs.renderZ; cnt++; }
        }
        if (cnt === 0) {
          for (const bid of this.bossIds) {
            const bs = state.actors.get(bid);
            if (bs) { tx += bs.renderX; tz += bs.renderZ; cnt++; }
          }
        }
        if (cnt > 0) { tx /= cnt; tz /= cnt; }
        const desired = new THREE.Vector3(tx, 2.5, tz);
        const diff = desired.clone().sub(this.controls.target).multiplyScalar(Math.min(1, dt * 3.5));
        this.controls.target.add(diff);
        this.camera.position.add(diff);
      }

      this.controls.update();
    }

    _project(x, y, z) {
      this._projVec.set(x, y, z).project(this.camera);
      if (this._projVec.z > 1) return null;
      return {
        x: (this._projVec.x * 0.5 + 0.5) * this.viewW,
        y: (-this._projVec.y * 0.5 + 0.5) * this.viewH,
      };
    }

    _renderOverlay2D(state) {
      const ctx = this.ctx2d;
      ctx.clearRect(0, 0, this.viewW, this.viewH);

      if (this.opts.nameplates) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const camDist = this.camera.position.distanceTo(this.controls.target);
        const showZoomedTargets = camDist < 52;
        const nameById = new Map(this.data.actors.map((x) => [x.id, x.name.split(' ')[0]]));

        for (const a of this.data.actors) {
          const s = state.actors.get(a.id);
          if (!s) continue;
          const height = a.isBoss ? 8.8 : 3.2;
          const pt = this._project(s.renderX, s.renderY + height, s.renderZ);
          if (!pt || pt.x < -80 || pt.x > this.viewW + 80 || pt.y < -40 || pt.y > this.viewH + 40) continue;

          const isSel = a.id === this.selectedId;
          const shortName = a.name.split(' ')[0];
          const col = a.isBoss ? (a.accent || '#e2b8ff') : (CLASS_HEX[a.cls] || '#fff');

          // Crisp WoW-style debuff icons directly above afflicted player's nameplate
          if (this.opts.debuffIcons && !a.isBoss && !s.dead && s.auras && s.auras.length > 0) {
            const shown = s.auras.slice(0, 4);
            const sz = isSel ? 20 : 17;
            const gap = 2;
            const totalW = shown.length * sz + (shown.length - 1) * gap;
            let ix = pt.x - totalW / 2;
            const iy = pt.y - 20 - sz;
            for (const au of shown) {
              drawDebuffIcon(ctx, ix, iy, sz, au.name, au.rem, au.dur);
              ix += sz + gap;
            }
            if (s.auras.length > 4) {
              ctx.font = '800 9px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#fef08a';
              ctx.fillText('+' + (s.auras.length - 4), ix + 1, iy + sz / 2);
              ctx.textAlign = 'center';
              ctx.textBaseline = 'bottom';
            }
          }

          // Crisp "HIT!" badge directly above debuffs/nameplate right after taking telegraph damage
          if (this.opts.warnRings && !a.isBoss && this._gotHitIds && this._gotHitIds.has(a.id)) {
            const hy = pt.y - (s.auras && s.auras.length ? 42 : 23);
            ctx.font = '900 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = 'rgba(0,0,0,0.95)';
            ctx.fillText('HIT!', pt.x + 1, hy + 1);
            ctx.fillStyle = '#ff3b5c';
            ctx.fillText('HIT!', pt.x, hy);
          }

          ctx.globalAlpha = s.dead ? 0.48 : 1;
          ctx.font = (a.isBoss || isSel ? '700 ' : '600 ') + (a.isBoss ? '12px' : '10.5px') + ' -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          ctx.fillStyle = 'rgba(0,0,0,0.88)';
          ctx.fillText(s.dead ? '☠ ' + shortName : shortName, pt.x + 1, pt.y - 6 + 1);
          ctx.fillStyle = s.dead ? '#f87171' : col;
          ctx.fillText(s.dead ? '☠ ' + shortName : shortName, pt.x, pt.y - 6);

          // Compact HP bar under name
          const bw = a.isBoss ? 84 : 44;
          const bh = a.isBoss ? 5 : 4;
          const bx = pt.x - bw / 2;
          const by = pt.y - 4;
          ctx.fillStyle = 'rgba(7, 10, 15, 0.88)';
          ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
          const pct = Math.max(0, Math.min(1, s.hp / Math.max(1, a.maxHp)));
          ctx.fillStyle = a.isBoss ? '#ef4444' : (s.dead ? '#450a0a' : col);
          ctx.fillRect(bx, by, bw * pct, bh);

          let nextY = by + bh + 3;

          // Target label under boss, selected player, or zoomed-in players
          if (!s.dead && !s.shielded && s.targetId != null && s.targetId !== a.id) {
            const showTgt = (a.isBoss && this.opts.aggro) || isSel || (this.opts.allTargets && showZoomedTargets);
            if (showTgt) {
              const tName = nameById.get(s.targetId);
              if (tName) {
                const isFriendly = !a.isBoss && !this.bossSet.has(s.targetId);
                ctx.textBaseline = 'top';
                ctx.font = (a.isBoss || isSel ? '700 10px' : '600 9px') + ' -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                ctx.fillStyle = 'rgba(0,0,0,0.88)';
                ctx.fillText('→ ' + tName, pt.x + 1, nextY + 1);
                ctx.fillStyle = isFriendly ? '#4ade80' : '#f87171';
                ctx.fillText('→ ' + tName, pt.x, nextY);
                nextY += a.isBoss || isSel ? 12 : 10;
              }
            }
          }

          // Live spell / skill tag (with mini cast progress bar while actively casting)
          if (this.opts.skillTags && !s.dead && s.cast) {
            const c = s.cast;
            const alpha = c.active ? 0.96 : Math.max(0, 1 - c.age / 1.5);
            if (alpha > 0.05) {
              ctx.globalAlpha = alpha;
              ctx.textBaseline = 'top';
              const label = c.name.length > 16 ? c.name.slice(0, 15) + '…' : c.name;
              ctx.font = (a.isBoss || isSel ? '700 9.5px' : '600 8.5px') + ' -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
              const tw = ctx.measureText(label).width;
              const pw = Math.max(a.isBoss ? 78 : 42, tw + 8);
              const ph = a.isBoss || isSel ? 13 : 11;
              const px = pt.x - pw / 2;

              ctx.fillStyle = 'rgba(10, 14, 22, 0.86)';
              ctx.fillRect(px, nextY, pw, ph);
              if (c.active) {
                ctx.fillStyle = a.isBoss
                  ? (c.name === 'Charged Shot' ? 'rgba(239, 68, 68, 0.82)' : 'rgba(168, 85, 247, 0.78)')
                  : 'rgba(212, 175, 90, 0.65)';
                ctx.fillRect(px, nextY, pw * Math.max(0.05, Math.min(1, c.progress)), ph);
              }
              ctx.strokeStyle = c.active
                ? (a.isBoss ? '#ffd166' : '#d4af5a')
                : 'rgba(255, 255, 255, 0.22)';
              ctx.lineWidth = 0.8;
              ctx.strokeRect(px, nextY, pw, ph);

              ctx.fillStyle = '#ffffff';
              ctx.fillText(label, pt.x, nextY + (a.isBoss || isSel ? 1.5 : 1));
              ctx.globalAlpha = 1;
            }
          }
          ctx.textBaseline = 'bottom';
        }
        ctx.globalAlpha = 1;
      }

      // Danger zone ground labels
      if (this.opts.zoneLabels && this._activeZoneLabels && this._activeZoneLabels.length > 0) {
        ctx.font = '800 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const zl of this._activeZoneLabels) {
          const pt = this._project(zl.x, zl.y, zl.z);
          if (!pt || pt.x < -80 || pt.x > this.viewW + 80 || pt.y < -30 || pt.y > this.viewH + 30) continue;
          const tw = ctx.measureText(zl.text).width;
          const pw = tw + 10;
          const ph = 15;
          ctx.fillStyle = 'rgba(9, 13, 20, 0.86)';
          ctx.fillRect(pt.x - pw / 2, pt.y - ph / 2, pw, ph);
          ctx.strokeStyle = zl.color;
          ctx.lineWidth = zl.isHit ? 1.5 : 1;
          ctx.strokeRect(pt.x - pw / 2, pt.y - ph / 2, pw, ph);
          ctx.fillStyle = zl.isHit ? '#fecaca' : '#ffffff';
          ctx.fillText(zl.text, pt.x, pt.y + 0.5);
        }
      }

      // Floating combat numbers
      if (this.opts.fct && this.fcts.length > 0) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = this.fcts.length - 1; i >= 0; i--) {
          const f = this.fcts[i];
          const age = this.elapsedAnim - f.born;
          if (age > 1.35) {
            this.fcts.splice(i, 1);
            continue;
          }
          const s = state.actors.get(f.actorId);
          if (!s) continue;
          const pt = this._project(s.renderX, s.renderY + (s.isBoss ? 6.5 : 2.9), s.renderZ);
          if (!pt) continue;
          const u = age / 1.35;
          const y = pt.y - 14 - u * 34;
          const x = pt.x + f.ox;
          ctx.globalAlpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
          ctx.font = (f.big ? '800 13.5px' : '700 11px') + ' -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          ctx.fillStyle = 'rgba(0,0,0,0.9)';
          ctx.fillText(f.text, x + 1, y + 1);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, x, y);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  window.ReplayScene = ReplayScene;
})();
