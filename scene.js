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
    "Blizzard": '#38bdf8',
    "Bitter Cold": '#7dd3fc',
    "Snowdrift": '#93c5fd',
    "Ruinous Blight": '#c084fc',
    "Fixate": '#f87171',
    "Coiled Gallows": '#e879f9',
    "Geode Pulse": '#d946ef',
    "Unstable Amethyst": '#a855f7',
    "Jagged Wounds": '#ef4444',
    "Curative Spores": '#4ade80',
    "Amethyst Attunement": '#c084fc',
    "Crushing Waters": '#38bdf8',
    "Power Overwhelming": '#f43f5e',
    "Fel Drenched": '#4ade80',
    "Flame Nova": '#f97316',
    "Chain Lightning": '#7dd3fc',
    "Boiling Scream": '#f97316',
    "Rotting Spit": '#84cc16',
    "Reeking Miasma": '#a855f7',
    "Piercing Wail": '#fb7185',
    "Vicious Bite": '#ef4444',
    "Shadow Vent": '#c084fc',
    "Soul Rip": '#67e8f9',
    "Tortured Mind": '#38bdf8',
    "Aura of Fear": '#a855f7',
    "Shrouding Bolt": '#ef4444',
    "Collapsing Star": '#f59e0b',
    "Lunar Mark": '#93c5fd',
    "Umbral Mark": '#a855f7',
    "Umbral Collapse": '#7e22ce',
    "Singularity": '#c084fc',
    "Lunar Fire": '#ef4444',
    "Umbral Fire": '#d946ef',
    "Writhing Agony": '#4ade80',
    "Gruesome Wail": '#2dd4bf',
    "Mournful Blow": '#ef4444',
    "Debilitate": '#a855f7',
    "Lucent Beam": '#67e8f9',
    "Lunar Rage": '#38bdf8',
    "Strength of the Moon": '#93c5fd',
    "Berserk": '#ef4444',
    "Passion Nova": '#ec4899',
    "Ravish": '#ef4444',
    "Out With a Bang": '#f97316',
    "Wicked Discharge": '#a855f7',
    "Primal Attraction": '#f472b6',
    "Love Crazed": '#fb7185',
    "Arcane Vulnerability": '#818cf8',
    "Time Stop": '#fbbf24',
    "Overflowing Mana": '#67e8f9',
    "Runic Tempest": '#a78bfa',
    "Astral Presence": '#c084fc',
    "Arcane Cascade": '#38bdf8',
    "Mark of the Raven": '#a855f7',
    "Deepening Shadows": '#7e22ce',
    "Shadow Pool": '#c084fc',
    "Fan of Knives": '#f97316',
    "Shadow Strike": '#f43f5e',
    "Shadow Barrage": '#ef4444',
    "Enveloping Shadows": '#9333ea',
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
    "Blizzard":              { border: '#38bdf8', bg: '#082f49', fg: '#bae6fd', glyph: 'bolt',   code: 'Z' },
    "Bitter Cold":           { border: '#7dd3fc', bg: '#0c4a6e', fg: '#e0f2fe', glyph: 'orb',    code: 'B' },
    "Snowdrift":             { border: '#93c5fd', bg: '#172554', fg: '#dbeafe', glyph: 'stun',   code: 'S' },
    "Ruinous Blight":        { border: '#c084fc', bg: '#2e1065', fg: '#e9d5ff', glyph: 'plague', code: 'B' },
    "Fixate":                { border: '#f87171', bg: '#450a0a', fg: '#fecaca', glyph: 'arrow',  code: 'F' },
    "Coiled Gallows":        { border: '#e879f9', bg: '#4a044e', fg: '#f5d0fe', glyph: 'vines',  code: 'W' },
    "Geode Pulse":           { border: '#d946ef', bg: '#4a044e', fg: '#f5d0fe', glyph: 'orb',    code: 'G' },
    "Unstable Amethyst":     { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'U' },
    "Jagged Wounds":         { border: '#ef4444', bg: '#450a0a', fg: '#fca5a5', glyph: 'bleed',  code: 'J' },
    "Curative Spores":       { border: '#4ade80', bg: '#052e16', fg: '#bbf7d0', glyph: 'plague', code: 'C' },
    "Crushing Waters":       { border: '#38bdf8', bg: '#0c2d48', fg: '#bae6fd', glyph: 'orb',    code: 'W' },
    "Power Overwhelming":    { border: '#f43f5e', bg: '#4c0519', fg: '#fecdd3', glyph: 'bolt',   code: 'O' },
    "Fel Drenched":          { border: '#4ade80', bg: '#052e16', fg: '#bbf7d0', glyph: 'poison', code: 'F' },
    "Flame Nova":            { border: '#f97316', bg: '#431407', fg: '#fed7aa', glyph: 'flame',  code: 'N' },
    "Chain Lightning":       { border: '#7dd3fc', bg: '#082f49', fg: '#e0f2fe', glyph: 'bolt',   code: 'L' },
    "Boiling Scream":        { border: '#f97316', bg: '#431407', fg: '#ffedd5', glyph: 'flame',  code: 'B' },
    "Rotting Spit":          { border: '#84cc16', bg: '#1a2e05', fg: '#d9f99d', glyph: 'poison', code: 'S' },
    "Reeking Miasma":        { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'plague', code: 'M' },
    "Piercing Wail":         { border: '#fb7185', bg: '#4c0519', fg: '#ffe4e6', glyph: 'stun',   code: 'W' },
    "Vicious Bite":          { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'bleed',  code: 'V' },
    "Shadow Vent":           { border: '#c084fc', bg: '#3b0764', fg: '#f3e8ff', glyph: 'orb',    code: 'V' },
    "Soul Rip":              { border: '#67e8f9', bg: '#083344', fg: '#cffafe', glyph: 'curse',  code: 'R' },
    "Tortured Mind":         { border: '#38bdf8', bg: '#0c2d48', fg: '#e0f2fe', glyph: 'stun',   code: 'T' },
    "Aura of Fear":          { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'F' },
    "Shrouding Bolt":        { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'bolt',   code: 'S' },
    "Collapsing Star":       { border: '#f59e0b', bg: '#451a03', fg: '#fef08a', glyph: 'orb',    code: 'C' },
    "Lunar Mark":            { border: '#93c5fd', bg: '#172554', fg: '#dbeafe', glyph: 'orb',    code: 'L' },
    "Umbral Mark":           { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'U' },
    "Umbral Collapse":       { border: '#7e22ce', bg: '#2e1065', fg: '#e9d5ff', glyph: 'orb',    code: 'X' },
    "Singularity":           { border: '#c084fc', bg: '#3b0764', fg: '#f3e8ff', glyph: 'stun',   code: 'G' },
    "Lunar Fire":            { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'flame',  code: 'L' },
    "Umbral Fire":           { border: '#d946ef', bg: '#4a044e', fg: '#f5d0fe', glyph: 'flame',  code: 'U' },
    "Writhing Agony":        { border: '#4ade80', bg: '#052e16', fg: '#bbf7d0', glyph: 'plague', code: 'A' },
    "Gruesome Wail":         { border: '#2dd4bf', bg: '#042f2e', fg: '#ccfbf1', glyph: 'curse',  code: 'W' },
    "Mournful Blow":         { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'slash',  code: 'M' },
    "Debilitate":            { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'D' },
    "Lucent Beam":           { border: '#67e8f9', bg: '#083344', fg: '#cffafe', glyph: 'bolt',   code: 'L' },
    "Lunar Rage":            { border: '#38bdf8', bg: '#0c2d48', fg: '#bae6fd', glyph: 'orb',    code: 'R' },
    "Strength of the Moon":  { border: '#93c5fd', bg: '#172554', fg: '#dbeafe', glyph: 'orb',    code: 'S' },
    "Berserk":               { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'flame',  code: 'B' },
    "Passion Nova":          { border: '#ec4899', bg: '#500724', fg: '#fbcfe8', glyph: 'flame',  code: 'P' },
    "Ravish":                { border: '#ef4444', bg: '#450a0a', fg: '#fecaca', glyph: 'slash',  code: 'R' },
    "Out With a Bang":       { border: '#f97316', bg: '#431407', fg: '#fed7aa', glyph: 'flame',  code: '!' },
    "Wicked Discharge":      { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'bolt',   code: 'W' },
    "Primal Attraction":     { border: '#f472b6', bg: '#500724', fg: '#fce7f3', glyph: 'curse',  code: 'A' },
    "Love Crazed":           { border: '#fb7185', bg: '#4c0519', fg: '#ffe4e6', glyph: 'flame',  code: 'L' },
    "Arcane Vulnerability":  { border: '#818cf8', bg: '#1e1b4b', fg: '#e0e7ff', glyph: 'curse',  code: 'V' },
    "Time Stop":             { border: '#fbbf24', bg: '#451a03', fg: '#fef08a', glyph: 'stun',   code: 'T' },
    "Overflowing Mana":      { border: '#67e8f9', bg: '#083344', fg: '#cffafe', glyph: 'orb',    code: 'M' },
    "Runic Tempest":         { border: '#a78bfa', bg: '#2e1065', fg: '#ede9fe', glyph: 'bolt',   code: 'R' },
    "Arcane Cascade":        { border: '#38bdf8', bg: '#082f49', fg: '#bae6fd', glyph: 'orb',    code: 'C' },
    "Mark of the Raven":     { border: '#a855f7', bg: '#2e1065', fg: '#e9d5ff', glyph: 'curse',  code: 'R' },
    "Deepening Shadows":     { border: '#7e22ce', bg: '#1e0a3c', fg: '#d8b4fe', glyph: 'plague', code: 'S' },
    "Shadow Pool":           { border: '#c084fc', bg: '#3b0764', fg: '#f3e8ff', glyph: 'poison', code: 'P' },
    "Fan of Knives":         { border: '#f97316', bg: '#431407', fg: '#fed7aa', glyph: 'slash',  code: 'K' },
    "Shadow Strike":         { border: '#f43f5e', bg: '#4c0519', fg: '#fecdd3', glyph: 'slash',  code: 'S' },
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

  function makeCavernGroundTexture() {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');

    const bg = ctx.createRadialGradient(size / 2, size / 2, 50, size / 2, size / 2, size * 0.56);
    bg.addColorStop(0.0, '#2a2638');
    bg.addColorStop(0.42, '#1f2030');
    bg.addColorStop(0.75, '#151824');
    bg.addColorStop(1.0, '#0c0f18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    let seed = 8801;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 3800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.5;
      const tone = rand();
      if (tone < 0.45) ctx.fillStyle = 'rgba(15, 16, 28, 0.34)';
      else if (tone < 0.8) ctx.fillStyle = 'rgba(72, 62, 108, 0.16)';
      else ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subterranean crystal cracks radiating lightly
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.13)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 126, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.15;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 90);
      ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeCavernSkyDome() {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#04050a');
    g.addColorStop(0.4, '#0c0b18');
    g.addColorStop(0.7, '#151226');
    g.addColorStop(1.0, '#0a0b14');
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

  function buildStalagmiteCluster(scale, isFrost, rand) {
    const g = new THREE.Group();
    const slate = new THREE.MeshStandardMaterial({ color: 0x2a2b38, roughness: 0.92, flatShading: true });
    const crystal = new THREE.MeshStandardMaterial({
      color: isFrost ? 0x38bdf8 : 0xa855f7,
      emissive: isFrost ? 0x0c4a6e : 0x581c87,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      flatShading: true,
    });
    const spires = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < spires; i++) {
      const h = (3.5 + rand() * 5.5) * scale;
      const r = (0.7 + rand() * 0.9) * scale;
      const mat = i === 0 ? crystal : slate;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat);
      cone.position.set((rand() - 0.5) * 2.2 * scale, h / 2, (rand() - 0.5) * 2.2 * scale);
      cone.rotation.z = (rand() - 0.5) * 0.28;
      cone.rotation.x = (rand() - 0.5) * 0.28;
      cone.castShadow = true;
      g.add(cone);
    }
    return g;
  }

  function buildCrystalBrazier(x, z, col = 0xa855f7) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x252433, metalness: 0.4, roughness: 0.7, flatShading: true });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 1.8, 6), baseMat);
    stand.position.y = 0.9;
    g.add(stand);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshBasicMaterial({ color: col })
    );
    gem.scale.set(0.75, 1.45, 0.75);
    gem.position.y = 2.85;
    g.add(gem);
    const light = new THREE.PointLight(col, 2.1, 30, 1.8);
    light.position.y = 3.2;
    g.add(light);
    return { group: g, flame: gem, light };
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
    const kind = actor.modelKind || 'guardian';
    const isStorm = kind === 'hippogryph';
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    if (kind === 'hippogryph') {
      // Stormwraith: iridescent teal-blue & violet feathered stag-raven hippogryph
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x1e6b8a, metalness: 0.35, roughness: 0.42, flatShading: true });
      const deepTealMat = new THREE.MeshStandardMaterial({ color: 0x0f4c64, metalness: 0.3, roughness: 0.48, flatShading: true });
      const violetMat = new THREE.MeshStandardMaterial({ color: 0x5b3a82, metalness: 0.25, roughness: 0.48, flatShading: true });
      const tipMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x4cc9f0 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2c275, metalness: 0.62, roughness: 0.32, flatShading: true });
      const darkHoofMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7, flatShading: true });

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), violetMat);
      torso.scale.set(1.05, 0.95, 1.9);
      torso.position.set(0, 3.85, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const chest = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), tealMat);
      chest.scale.set(1.05, 1.1, 1.0);
      chest.position.set(0, 4.15, 1.65);
      chest.castShadow = true;
      bodyGroup.add(chest);

      // Silver-gold chest barding plate
      const barding = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.6, 5), goldMat);
      barding.rotation.x = Math.PI / 2 + 0.35;
      barding.position.set(0, 3.9, 2.35);
      bodyGroup.add(barding);

      // Front raptor legs & golden talons + hind stag legs & hooves
      for (const s of [-1, 1]) {
        const fThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 1.4, 5), tealMat);
        fThigh.position.set(s * 0.85, 2.7, 1.45);
        fThigh.rotation.x = 0.25;
        bodyGroup.add(fThigh);
        for (const tOff of [-0.18, 0, 0.18]) {
          const talon = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 4), goldMat);
          talon.position.set(s * 0.85 + tOff, 2.0, 1.9);
          talon.rotation.x = Math.PI / 2 + 0.4;
          bodyGroup.add(talon);
        }

        const hLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.18, 1.85, 5), violetMat);
        hLeg.position.set(s * 0.95, 2.35, -1.55);
        hLeg.rotation.x = -0.2;
        bodyGroup.add(hLeg);
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 5), darkHoofMat);
        hoof.position.set(s * 0.95, 1.45, -1.72);
        bodyGroup.add(hoof);
      }

      // 5-plume fanned feathered tail
      for (let i = -2; i <= 2; i++) {
        const plume = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.4 - Math.abs(i) * 0.35, 4), i % 2 === 0 ? tealMat : violetMat);
        plume.rotation.x = -Math.PI / 2 - 0.15;
        plume.rotation.z = i * 0.16;
        plume.position.set(i * 0.45, 3.5, -3.3);
        bodyGroup.add(plume);
      }

      // Neck, raptor head, hooked beak, feathered ears & branching golden stag antlers
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 2.0, 6), tealMat);
      neck.position.set(0, 5.25, 2.3);
      neck.rotation.x = 0.38;
      bodyGroup.add(neck);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 0), violetMat);
      head.position.set(0, 6.25, 2.85);
      bodyGroup.add(head);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.25, 4), goldMat);
      beak.rotation.x = Math.PI / 2 + 0.25;
      beak.position.set(0, 6.08, 3.9);
      bodyGroup.add(beak);

      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 0.32), glowMat);
      eyes.position.set(0, 6.38, 3.35);
      bodyGroup.add(eyes);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.15, 4), tipMat);
        ear.position.set(s * 0.78, 6.5, 2.25);
        ear.rotation.z = -s * 0.95;
        ear.rotation.x = -0.45;
        bodyGroup.add(ear);

        const mainAntler = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.0, 5), goldMat);
        mainAntler.position.set(s * 0.65, 7.35, 2.45);
        mainAntler.rotation.z = -s * 0.52;
        mainAntler.rotation.x = -0.35;
        bodyGroup.add(mainAntler);

        const tine1 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.95, 4), goldMat);
        tine1.position.set(s * 0.85, 7.65, 2.85);
        tine1.rotation.x = 0.55;
        bodyGroup.add(tine1);

        const tine2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.85, 4), goldMat);
        tine2.position.set(s * 1.15, 8.0, 2.2);
        tine2.rotation.z = -s * 0.4;
        bodyGroup.add(tine2);
      }

      // Layered outstretched wings with 5 splayed glowing cyan-teal primary feathers
      const leftWing = new THREE.Group();
      leftWing.position.set(-1.35, 4.45, 0.4);
      const rightWing = new THREE.Group();
      rightWing.position.set(1.35, 4.45, 0.4);

      for (const [wg, s] of [[leftWing, -1], [rightWing, 1]]) {
        const inner = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 2.2), violetMat);
        inner.position.set(s * 1.7, 0.25, -0.2);
        inner.rotation.y = -s * 0.15;
        inner.castShadow = true;
        wg.add(inner);

        const sec = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.4), deepTealMat);
        sec.position.set(s * 3.8, 0.42, -0.45);
        sec.rotation.y = -s * 0.22;
        sec.castShadow = true;
        wg.add(sec);

        for (let f = 0; f < 5; f++) {
          const feather = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.4 - f * 0.18, 4), f < 3 ? tipMat : tealMat);
          feather.rotation.z = -s * (Math.PI / 2 - f * 0.08);
          feather.rotation.y = s * (0.28 - f * 0.16);
          feather.position.set(s * (5.3 - f * 0.32), 0.5, -0.35 - f * 0.42);
          wg.add(feather);
        }
      }
      bodyGroup.add(leftWing, rightWing);
      bodyGroup.userData.leftWing = leftWing;
      bodyGroup.userData.rightWing = rightWing;

      const shards = new THREE.Group();
      shards.position.y = 4.2;
      for (let i = 0; i < 4; i++) {
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
        const a = (i * Math.PI) / 2;
        sh.position.set(Math.cos(a) * 3.4, (i % 2 === 0 ? 0.6 : -0.4), Math.sin(a) * 3.4);
        shards.add(sh);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'archer') {
      // Sylvestris Dusksong: sculpted Night Elf Dark/Moon Ranger with split cloak, quiver, bow & string
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x3b235a, roughness: 0.65, flatShading: true });
      const tunicMat = new THREE.MeshStandardMaterial({ color: 0x25173d, roughness: 0.7, flatShading: true });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.68, roughness: 0.28, flatShading: true });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xc4b5d6, roughness: 0.75, flatShading: true });
      const accentMat = new THREE.MeshBasicMaterial({ color: 0xc77dff });
      const arrowGlowMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

      // Articulated cuffed boots & silver knee-guards
      for (const s of [-1, 1]) {
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.85, 6), tunicMat);
        boot.position.set(s * 0.55, 0.92, 0.1);
        boot.castShadow = true;
        bodyGroup.add(boot);
        const knee = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), silverMat);
        knee.position.set(s * 0.55, 1.55, 0.42);
        bodyGroup.add(knee);
      }

      // Skirt / tunic & split flowing back cloak
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.48, 2.3, 7), tunicMat);
      skirt.position.set(0, 2.15, 0);
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      for (const s of [-1, 1]) {
        const cloakHalf = new THREE.Mesh(new THREE.ConeGeometry(0.95, 4.4, 4), cloakMat);
        cloakHalf.position.set(s * 0.58, 2.55, -0.88);
        cloakHalf.rotation.x = -0.22;
        cloakHalf.rotation.z = s * 0.12;
        cloakHalf.castShadow = true;
        bodyGroup.add(cloakHalf);
      }

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.84, 2.1, 6), tunicMat);
      torso.position.y = 4.1;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const cuirass = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), silverMat);
      cuirass.scale.set(1.12, 1.05, 0.55);
      cuirass.position.set(0, 4.25, 0.62);
      bodyGroup.add(cuirass);

      for (const s of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.4, 5), silverMat);
        pauldron.position.set(s * 1.42, 5.05, 0);
        pauldron.rotation.z = -s * 0.72;
        bodyGroup.add(pauldron);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentMat);
        gem.position.set(s * 1.45, 5.05, 0.45);
        bodyGroup.add(gem);
      }

      // Diagonal quiver on back with 4 arrow fletchings
      const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 1.9, 6), cloakMat);
      quiver.position.set(-0.55, 4.4, -0.95);
      quiver.rotation.z = -0.42;
      quiver.rotation.x = -0.2;
      bodyGroup.add(quiver);
      for (let q = 0; q < 4; q++) {
        const fletch = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
        fletch.position.set(-0.95 + q * 0.14, 5.45, -1.1 + (q % 2) * 0.12);
        bodyGroup.add(fletch);
      }

      // Head, deep ranger hood, long Night Elf ears & glowing eyes
      const face = new THREE.Mesh(new THREE.DodecahedronGeometry(0.66, 0), skinMat);
      face.position.set(0, 5.68, 0.22);
      bodyGroup.add(face);
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 6), cloakMat);
      hood.position.set(0, 6.08, -0.05);
      hood.castShadow = true;
      bodyGroup.add(hood);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.25), accentMat);
      eyes.position.set(0, 5.75, 0.72);
      bodyGroup.add(eyes);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.25, 4), skinMat);
        ear.position.set(s * 0.92, 5.75, 0.05);
        ear.rotation.z = -s * 1.15;
        ear.rotation.x = -0.35;
        bodyGroup.add(ear);
      }

      // Sculpted silver recurve Elven bow + bowstring + nocked glowing arrow
      const bowGroup = new THREE.Group();
      bowGroup.position.set(0.75, 4.1, 1.35);
      const bowArc = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.11, 6, 16, Math.PI * 1.15), silverMat);
      bowArc.rotation.y = Math.PI / 2;
      bowArc.rotation.z = -Math.PI * 0.57;
      bowGroup.add(bowArc);

      const strGeom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.75, -0.45),
        new THREE.Vector3(0, 0, -0.78),
        new THREE.Vector3(0, -1.75, -0.45),
      ]);
      const bowString = new THREE.Line(strGeom, new THREE.LineBasicMaterial({ color: 0xe9d5ff }));
      bowGroup.add(bowString);

      const nockedArrow = new THREE.Group();
      const nShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 4), silverMat);
      nShaft.rotation.x = Math.PI / 2;
      nShaft.position.z = 0.45;
      const nTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), arrowGlowMat);
      nTip.rotation.x = Math.PI / 2;
      nTip.position.z = 1.75;
      nockedArrow.add(nShaft, nTip);
      bowGroup.add(nockedArrow);
      bodyGroup.add(bowGroup);
      bodyGroup.userData.nockedArrow = nockedArrow;
      bodyGroup.userData.nockedTipMat = arrowGlowMat;

      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 6, 16, Math.PI * 1.3), accentMat);
      crest.position.set(0, 7.65, 0);
      crest.rotation.z = Math.PI * 0.85;
      bodyGroup.add(crest);
    } else if (kind === 'treant') {
      // Bandalar, Summit Guardian: Keeper of the Grove (4-legged stag-centaur + Night Elf torso + branching antlers)
      const furMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.88, flatShading: true });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0x5b4b8a, roughness: 0.78, flatShading: true });
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.94, flatShading: true });
      const antlerMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9, flatShading: true });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b6b46, emissive: 0x0a301f, emissiveIntensity: 0.45, roughness: 0.8, flatShading: true });
      const maneMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82, flatShading: true });
      const hoofMat = new THREE.MeshStandardMaterial({ color: 0x261f1b, roughness: 0.85, flatShading: true });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const orbMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      // 4-legged stag barrel + chest + haunches + tail
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 3.2, 7), furMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 2.35, -0.35);
      barrel.castShadow = true;
      bodyGroup.add(barrel);

      const stagChest = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), furMat);
      stagChest.position.set(0, 2.55, 1.1);
      stagChest.castShadow = true;
      bodyGroup.add(stagChest);

      const haunch = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 0), furMat);
      haunch.position.set(0, 2.45, -1.65);
      haunch.castShadow = true;
      bodyGroup.add(haunch);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.0, 5), maneMat);
      tail.position.set(0, 2.8, -2.55);
      tail.rotation.x = -0.9;
      bodyGroup.add(tail);

      const mantle = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.3, 2.6), leafMat);
      mantle.position.set(0, 3.25, -0.65);
      bodyGroup.add(mantle);

      for (const s of [-1, 1]) {
        for (const [lz, tilt] of [[1.05, 0.12], [-1.6, -0.16]]) {
          const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 1.25, 5), furMat);
          upper.position.set(s * 0.84, 1.65, lz);
          upper.rotation.x = tilt;
          upper.castShadow = true;
          bodyGroup.add(upper);
          const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 1.0, 5), furMat);
          lower.position.set(s * 0.84, 0.65, lz + tilt * 0.4);
          bodyGroup.add(lower);
          const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.28, 5), hoofMat);
          hoof.position.set(s * 0.84, 0.14, lz + tilt * 0.45);
          bodyGroup.add(hoof);
        }
      }

      // Centaur upper torso at z = 1.1
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.88, 2.2, 7), skinMat);
      torso.position.set(0, 4.15, 1.1);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.12, 0.45, 7), barkMat);
      belt.position.set(0, 3.25, 1.1);
      bodyGroup.add(belt);

      const pauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), barkMat);
      pauldron.position.set(1.25, 5.0, 1.1);
      bodyGroup.add(pauldron);
      const leafSprout = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), leafMat);
      leafSprout.position.set(1.45, 5.55, 1.0);
      bodyGroup.add(leafSprout);

      // Head, emerald hair mane, braided beard, Night Elf ears, glowing amber eyes & branching stag antlers
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), skinMat);
      head.position.set(0, 5.75, 1.25);
      bodyGroup.add(head);

      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 5), maneMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 4.85, 1.72);
      bodyGroup.add(beard);

      const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), maneMat);
      mane.scale.set(1.1, 1.1, 1.2);
      mane.position.set(0, 5.95, 0.72);
      bodyGroup.add(mane);

      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.25), eyeMat);
      eyes.position.set(0, 5.82, 1.82);
      bodyGroup.add(eyes);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.05, 4), skinMat);
        ear.position.set(s * 0.85, 5.85, 1.15);
        ear.rotation.z = -s * 1.1;
        bodyGroup.add(ear);

        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.0, 5), antlerMat);
        beam.position.set(s * 0.72, 6.95, 1.15);
        beam.rotation.z = -s * 0.52;
        beam.rotation.x = -0.25;
        bodyGroup.add(beam);

        for (const [tx, ty, tz, rz] of [[1.05, 7.35, 1.5, 0.3], [1.25, 7.85, 1.05, -0.45], [0.75, 7.6, 0.85, -0.1]]) {
          const tine = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.85, 4), antlerMat);
          tine.position.set(s * tx, ty, tz);
          tine.rotation.z = s * rz;
          tine.rotation.x = 0.35;
          bodyGroup.add(tine);
        }
      }

      // Right arm: gnarled wooden Thorn-Claw gauntlet; Left arm: living Cenarion staff + pulsing orb
      const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.9, 5), barkMat);
      rArm.position.set(-1.45, 4.35, 1.35);
      rArm.rotation.x = 0.75;
      rArm.rotation.z = -0.35;
      bodyGroup.add(rArm);
      for (const cOff of [-0.22, 0, 0.22]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 4), leafMat);
        claw.position.set(-1.75 + cOff, 3.65, 2.35);
        claw.rotation.x = Math.PI / 2 + 0.3;
        bodyGroup.add(claw);
      }

      const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.24, 1.7, 5), skinMat);
      lArm.position.set(1.42, 4.45, 1.35);
      lArm.rotation.x = 0.55;
      lArm.rotation.z = 0.35;
      bodyGroup.add(lArm);

      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.4, 5), barkMat);
      staff.position.set(1.75, 3.85, 1.95);
      bodyGroup.add(staff);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), orbMat);
      orb.position.set(1.75, 6.75, 1.95);
      bodyGroup.add(orb);
      bodyGroup.userData.orb = orb;
    } else if (kind === 'fungal') {
      // Ancient of Decay: hulking Fungal Bog-Lord Giant with glowing toadstools & gorilla root-arms
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x2d3827, roughness: 0.94, flatShading: true });
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88, flatShading: true });
      const plateMat = new THREE.MeshStandardMaterial({ color: 0x4a3b32, roughness: 0.92, flatShading: true });
      const mawMat = new THREE.MeshBasicMaterial({ color: 0x111712 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
      const stalkMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85, flatShading: true });
      const violetCap = new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.55, roughness: 0.68, flatShading: true });
      const crimsonCap = new THREE.MeshStandardMaterial({ color: 0xbe123c, emissive: 0x4c0519, emissiveIntensity: 0.45, roughness: 0.68, flatShading: true });

      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 2.2, 6), barkMat);
        leg.position.set(s * 1.35, 1.1, -0.2);
        leg.castShadow = true;
        bodyGroup.add(leg);
      }

      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.35, 0), barkMat);
      torso.scale.set(1.3, 1.18, 1.18);
      torso.position.set(0, 3.85, 0.15);
      torso.castShadow = true;
      bodyGroup.add(torso);

      // Layered shelf-fungus plates down spine
      for (let i = 0; i < 3; i++) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.4 - i * 0.25, 1.5 - i * 0.25, 0.35, 6), plateMat);
        plate.position.set(0, 5.2 - i * 1.0, -1.6 - i * 0.15);
        plate.rotation.x = 0.25;
        bodyGroup.add(plate);
      }

      // Low-set hollow Bog-Lord maw, fangs & chartreuse eyes
      const maw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.55), mawMat);
      maw.position.set(0, 3.85, 2.25);
      bodyGroup.add(maw);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.26, 0.35), glowMat);
      eyes.position.set(0, 4.65, 2.28);
      bodyGroup.add(eyes);
      for (const fx of [-0.45, 0, 0.45]) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), stalkMat);
        fang.position.set(fx, 3.65, 2.45);
        bodyGroup.add(fang);
      }

      // Huge gorilla-knuckle root arms reaching down near the ground
      const leftArm = new THREE.Group();
      leftArm.position.set(-2.6, 4.75, 0.3);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.6, 4.75, 0.3);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 2.8, 6), barkMat);
        upper.position.set(s * 0.35, -1.35, 0.35);
        upper.rotation.x = 0.25;
        upper.castShadow = true;
        ag.add(upper);
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), mossMat);
        fist.position.set(s * 0.5, -2.95, 0.75);
        ag.add(fist);
        const spore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
        spore.position.set(s * 0.5, -2.95, 1.55);
        ag.add(spore);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      // 5 bioluminescent toadstool mushrooms across back & shoulders
      const shrooms = [
        [0, 6.45, -0.1, 2.35, violetCap],
        [-2.05, 5.95, 0.35, 1.45, crimsonCap],
        [2.05, 6.05, -0.2, 1.55, violetCap],
        [-1.1, 6.1, -1.25, 1.2, crimsonCap],
        [1.15, 5.9, -1.3, 1.25, violetCap],
      ];
      for (const [mx, my, mz, mr, mat] of shrooms) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(mr * 0.2, mr * 0.28, mr * 0.7, 5), stalkMat);
        stalk.position.set(mx, my - mr * 0.32, mz);
        bodyGroup.add(stalk);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(mr, mr * 0.65, 7), mat);
        cap.position.set(mx, my + mr * 0.12, mz);
        bodyGroup.add(cap);
        const wart = new THREE.Mesh(new THREE.OctahedronGeometry(mr * 0.16, 0), glowMat);
        wart.position.set(mx, my + mr * 0.25, mz + mr * 0.3);
        bodyGroup.add(wart);
      }
    } else if (kind === 'golem') {
      // Basaltus: towering WoW Mountain Giant with magma seams, mossy towering shoulders & boulder fist
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4b4846, roughness: 0.9, metalness: 0.18, flatShading: true });
      const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x2d2a29, roughness: 0.92, flatShading: true });
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88, flatShading: true });
      const lavaMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 2.5, 6), stoneMat);
        leg.position.set(s * 1.25, 1.25, 0);
        leg.castShadow = true;
        bodyGroup.add(leg);
        const knee = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), darkRockMat);
        knee.position.set(s * 1.25, 1.75, 0.85);
        bodyGroup.add(knee);
      }

      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), stoneMat);
      torso.scale.set(1.34, 1.26, 1.06);
      torso.position.set(0, 4.2, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      // Recessed amber magma seams
      const seam1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 2.6), lavaMat);
      seam1.position.set(0, 4.4, 0.15);
      seam1.rotation.z = 0.25;
      bodyGroup.add(seam1);
      const seam2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), lavaMat);
      seam2.position.set(0, 3.9, 1.9);
      bodyGroup.add(seam2);

      // Towering hunched shoulders capped with moss slabs
      for (const s of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), stoneMat);
        sh.position.set(s * 2.55, 5.75, -0.1);
        sh.castShadow = true;
        bodyGroup.add(sh);
        const moss = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.75, 6), mossMat);
        moss.position.set(s * 2.55, 6.85, -0.1);
        bodyGroup.add(moss);
      }

      // Sunken angular head nestled low
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.3), darkRockMat);
      head.position.set(0, 5.25, 1.6);
      bodyGroup.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 0.28), eyeMat);
      visor.position.set(0, 5.35, 2.22);
      bodyGroup.add(visor);

      // Massive swinging forearms & boulder fists
      const leftArm = new THREE.Group();
      leftArm.position.set(-2.95, 5.2, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.95, 5.2, 0.1);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.88, 2.8, 6), stoneMat);
        forearm.position.set(s * 0.2, -1.45, 0.35);
        forearm.rotation.x = 0.28;
        ag.add(forearm);
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), darkRockMat);
        fist.position.set(s * 0.25, -2.95, 0.85);
        ag.add(fist);
      }
      // Held throwing boulder in right hand
      const heldRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), stoneMat);
      heldRock.position.set(0.35, -3.25, 1.85);
      rightArm.add(heldRock);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
    } else if (kind === 'arcane') {
      // Astraea: Night Elf Highborne Mage-Priestess with golden tiara, crystal mantles & rotating magenta rune sigil
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x3b1d6e, roughness: 0.55, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.65, roughness: 0.3, flatShading: true });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.72, flatShading: true });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, flatShading: true });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xd946ef });
      const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.75, 3.3, 7), robeMat);
      skirt.position.y = 1.65;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.8, 0.16), glowMat);
      tabard.position.set(0, 1.85, 1.15);
      tabard.rotation.x = -0.22;
      bodyGroup.add(tabard);

      const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.72, 2.0, 6), robeMat);
      bodice.position.y = 4.15;
      bodice.castShadow = true;
      bodyGroup.add(bodice);

      for (const s of [-1, 1]) {
        const mantle = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), goldMat);
        mantle.scale.set(1.2, 0.85, 0.9);
        mantle.position.set(s * 1.38, 5.05, 0);
        bodyGroup.add(mantle);
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
        shard.position.set(s * 1.65, 5.65, 0.1);
        bodyGroup.add(shard);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), skinMat);
      head.position.set(0, 5.8, 0.15);
      bodyGroup.add(head);
      const hair = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.1, 6), hairMat);
      hair.position.set(0, 5.25, -0.42);
      hair.rotation.x = 0.25;
      bodyGroup.add(hair);
      const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 5, 12, Math.PI), goldMat);
      tiara.position.set(0, 6.22, 0.3);
      tiara.rotation.x = 0.4;
      bodyGroup.add(tiara);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.15, 0.22), cyanGlow);
      eyes.position.set(0, 5.85, 0.65);
      bodyGroup.add(eyes);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.0, 4), skinMat);
        ear.position.set(s * 0.8, 5.85, 0.05);
        ear.rotation.z = -s * 1.1;
        bodyGroup.add(ear);
      }

      // Astral crescent staff + spinning crystal orb
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.8, 5), goldMat);
      staff.position.set(1.45, 3.6, 0.6);
      bodyGroup.add(staff);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowMat);
      orb.position.set(1.45, 6.85, 0.6);
      bodyGroup.add(orb);
      bodyGroup.userData.orb = orb;

      const offOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cyanGlow);
      offOrb.position.set(-1.35, 3.9, 1.15);
      bodyGroup.add(offOrb);

      // Rotating magenta arcane ground sigil
      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.08;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.95, 24), new THREE.MeshBasicMaterial({ color: 0xd946ef, side: THREE.DoubleSide, transparent: true, opacity: 0.68, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.RingGeometry(1.85, 2.1, 4), new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }));
      r2.rotation.x = -Math.PI / 2;
      const r3 = new THREE.Mesh(new THREE.RingGeometry(1.85, 2.1, 4), new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
      r3.rotation.x = -Math.PI / 2;
      r3.rotation.z = Math.PI / 4;
      runeCircle.add(r1, r2, r3);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'fel') {
      // Vaelorian: Illidari Demon Hunter with fel tattoos, blindfold, horns, twin crescent warglaives & Metamorphosis demon form
      const armorMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.45, roughness: 0.45, flatShading: true });
      const kiltMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.7, flatShading: true });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0x6d5a78, roughness: 0.72, flatShading: true });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8, flatShading: true });
      const felMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      const hornMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5, flatShading: true });

      for (const s of [-1, 1]) {
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.44, 1.5, 6), armorMat);
        boot.position.set(s * 0.58, 0.75, 0);
        bodyGroup.add(boot);
      }
      const kilt = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.25, 1.6, 6), kiltMat);
      kilt.position.y = 1.65;
      bodyGroup.add(kilt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 0.85, 2.4, 6), skinMat);
      torso.position.y = 3.55;
      torso.castShadow = true;
      bodyGroup.add(torso);

      // Glowing fel tattoos across chest
      for (const s of [-1, 1]) {
        const tat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.14), felMat);
        tat.position.set(s * 0.5, 3.65, 0.92);
        tat.rotation.z = s * 0.35;
        bodyGroup.add(tat);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), skinMat);
      head.position.y = 5.4;
      bodyGroup.add(head);
      const hair = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.5, 5), hairMat);
      hair.position.set(0, 5.2, -0.5);
      hair.rotation.x = 0.35;
      bodyGroup.add(hair);
      const blindfold = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 0.45), armorMat);
      blindfold.position.set(0, 5.45, 0.46);
      bodyGroup.add(blindfold);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.2), felMat);
      eyes.position.set(0, 5.45, 0.65);
      bodyGroup.add(eyes);

      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.65, 5), hornMat);
        horn.position.set(s * 0.55, 6.25, -0.15);
        horn.rotation.z = -s * 0.55;
        horn.rotation.x = -0.55;
        bodyGroup.add(horn);
      }

      // Twin crescent Warglaives
      const leftGlaive = new THREE.Group();
      leftGlaive.position.set(-1.85, 3.1, 0.95);
      const rightGlaive = new THREE.Group();
      rightGlaive.position.set(1.85, 3.1, 0.95);
      for (const gg of [leftGlaive, rightGlaive]) {
        const blade = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.13, 5, 12, Math.PI * 1.15), felMat);
        blade.rotation.y = Math.PI / 2;
        blade.rotation.z = -Math.PI * 0.58;
        gg.add(blade);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.26), armorMat);
        gg.add(grip);
      }
      bodyGroup.add(leftGlaive, rightGlaive);
      bodyGroup.userData.leftGlaive = leftGlaive;
      bodyGroup.userData.rightGlaive = rightGlaive;

      // Dynamic Metamorphosis demon form sub-group (hidden until Metamorphosis buff is active!)
      const metaGroup = new THREE.Group();
      metaGroup.visible = false;
      const metaWingMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, emissive: 0x581c87, emissiveIntensity: 0.6, roughness: 0.55, flatShading: true });
      const metaEdgeMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      const mLeftWing = new THREE.Group();
      mLeftWing.position.set(-1.1, 4.3, -0.6);
      const mRightWing = new THREE.Group();
      mRightWing.position.set(1.1, 4.3, -0.6);
      for (const [wg, s] of [[mLeftWing, -1], [mRightWing, 1]]) {
        const membrane = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.4, 3), metaWingMat);
        membrane.scale.set(0.18, 1.0, 1.25);
        membrane.rotation.z = -s * (Math.PI / 2 - 0.35);
        membrane.position.set(s * 2.4, 1.0, -0.6);
        wg.add(membrane);
        const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.8, 4), metaEdgeMat);
        bone.rotation.z = -s * (Math.PI / 2 - 0.45);
        bone.position.set(s * 2.1, 1.85, -0.2);
        wg.add(bone);
      }
      const metaAura = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.8, 0),
        new THREE.MeshBasicMaterial({ color: 0x9333ea, wireframe: true, transparent: true, opacity: 0.35 })
      );
      metaAura.position.y = 3.5;
      metaGroup.add(mLeftWing, mRightWing, metaAura);
      bodyGroup.add(metaGroup);
      bodyGroup.userData.metaGroup = metaGroup;
      bodyGroup.userData.metaLeftWing = mLeftWing;
      bodyGroup.userData.metaRightWing = mRightWing;
    } else if (kind === 'yeti') {
      // Chillhowl: hunched frost yeti / ice-behemoth with frozen spine spikes, horned brow & heavy clawed frost fists
      const furMat = new THREE.MeshStandardMaterial({ color: 0xcbe3f5, roughness: 0.85, flatShading: true });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, flatShading: true });
      const iceMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.55, roughness: 0.35, flatShading: true });
      const hornMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, flatShading: true });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });

      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 2.1, 6), bellyMat);
        leg.position.set(s * 1.15, 1.05, -0.1);
        leg.castShadow = true;
        bodyGroup.add(leg);
      }
      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), furMat);
      torso.scale.set(1.25, 1.18, 1.12);
      torso.position.set(0, 3.6, 0.1);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), bellyMat);
      chest.scale.set(1.1, 1.05, 0.7);
      chest.position.set(0, 3.55, 1.55);
      bodyGroup.add(chest);

      // Jagged dorsal ice plates
      for (let i = 0; i < 4; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.42 - i * 0.05, 1.5 - i * 0.15, 5), iceMat);
        spike.position.set(0, 5.45 - i * 0.75, -1.35 - i * 0.15);
        spike.rotation.x = -0.7;
        bodyGroup.add(spike);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), furMat);
      head.position.set(0, 5.45, 1.35);
      bodyGroup.add(head);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.75), bellyMat);
      snout.position.set(0, 5.2, 2.05);
      bodyGroup.add(snout);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.25), eyeMat);
      eyes.position.set(0, 5.65, 2.25);
      bodyGroup.add(eyes);

      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.45, 5), hornMat);
        horn.position.set(s * 0.9, 6.25, 1.25);
        horn.rotation.z = -s * 0.75;
        horn.rotation.x = 0.45;
        bodyGroup.add(horn);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-2.55, 4.75, 0.25);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.55, 4.75, 0.25);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.5, 6), furMat);
        upper.position.set(s * 0.25, -1.2, 0.35);
        upper.rotation.x = 0.25;
        upper.castShadow = true;
        ag.add(upper);
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), bellyMat);
        fist.position.set(s * 0.35, -2.55, 0.85);
        ag.add(fist);
        const iceClaw = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 4), iceMat);
        iceClaw.rotation.x = Math.PI / 2;
        iceClaw.position.set(s * 0.35, -2.6, 1.75);
        ag.add(iceClaw);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
    } else if (kind === 'spider') {
      // Khalith the Dreadspinner / Broodweaver Arrax: low-poly 8-legged subterranean brood spider
      const chitinMat = new THREE.MeshStandardMaterial({ color: 0x241638, roughness: 0.55, metalness: 0.32, flatShading: true });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x150d24, roughness: 0.7, flatShading: true });
      const accentHex = actor.accent ? new THREE.Color(actor.accent).getHex() : 0xa855f7;
      const blightMat = new THREE.MeshBasicMaterial({ color: accentHex });
      const fangMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x3f6212, emissiveIntensity: 0.5, roughness: 0.4, flatShading: true });

      // Cephalothorax & glowing venomous abdomen
      const ceph = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), chitinMat);
      ceph.scale.set(1.1, 0.75, 1.25);
      ceph.position.set(0, 2.25, 0.95);
      ceph.castShadow = true;
      bodyGroup.add(ceph);

      const abd = new THREE.Mesh(new THREE.DodecahedronGeometry(2.05, 0), darkMat);
      abd.scale.set(1.15, 0.92, 1.48);
      abd.position.set(0, 2.75, -1.75);
      abd.castShadow = true;
      bodyGroup.add(abd);

      // Glowing blight sacs across the abdomen
      for (const [bx, by, bz, br] of [[0, 3.9, -1.5, 0.45], [-0.85, 3.45, -2.05, 0.34], [0.85, 3.45, -2.05, 0.34], [0, 3.35, -2.85, 0.36]]) {
        const sac = new THREE.Mesh(new THREE.OctahedronGeometry(br, 0), blightMat);
        sac.position.set(bx, by, bz);
        bodyGroup.add(sac);
      }

      // 6 spider eyes & curved venomous mandibles
      for (const ex of [-0.48, 0, 0.48]) {
        const e1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), blightMat);
        e1.position.set(ex, 2.55, 2.45 - Math.abs(ex) * 0.3);
        bodyGroup.add(e1);
        const e2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), fangMat);
        e2.position.set(ex * 0.75, 2.82, 2.35);
        bodyGroup.add(e2);
      }
      for (const s of [-1, 1]) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.15, 4), fangMat);
        fang.position.set(s * 0.48, 1.75, 2.55);
        fang.rotation.x = Math.PI * 0.78;
        fang.rotation.z = -s * 0.25;
        bodyGroup.add(fang);
      }

      // 8 articulated spider legs
      const legs = [];
      const legOffsets = [-0.55, 0.15, 0.85, 1.55];
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const lg = new THREE.Group();
          lg.position.set(s * 1.15, 2.25, legOffsets[i] - 0.35);
          lg.rotation.y = s * ((i - 1.5) * 0.32);

          const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 2.0, 4), chitinMat);
          femur.position.set(s * 0.9, 0.75, 0);
          femur.rotation.z = -s * 0.85;
          femur.castShadow = true;
          lg.add(femur);

          const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.06, 2.6, 4), darkMat);
          tibia.position.set(s * 2.05, -0.35, 0);
          tibia.rotation.z = s * 0.25;
          tibia.castShadow = true;
          lg.add(tibia);

          bodyGroup.add(lg);
          legs.push({ group: lg, side: s, idx: i });
        }
      }
      bodyGroup.userData.spiderLegs = legs;
    } else if (kind === 'crystal') {
      // Amethrax: towering obsidian & glowing amethyst crystal elemental with floating crystal shards
      const obsiMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, metalness: 0.42, roughness: 0.45, flatShading: true });
      const gemMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.65, roughness: 0.28, flatShading: true });
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 2.2, 6), obsiMat);
      base.position.y = 1.1;
      base.castShadow = true;
      bodyGroup.add(base);

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), obsiMat);
      torso.scale.set(1.25, 1.35, 0.95);
      torso.position.set(0, 4.1, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), coreMat);
      core.scale.set(0.85, 1.15, 0.85);
      core.position.set(0, 4.15, 1.45);
      bodyGroup.add(core);

      // Crown & shoulder amethyst spires
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.9, 5), gemMat);
        spire.position.set(Math.cos(a) * 0.72, 6.75, Math.sin(a) * 0.72);
        spire.rotation.z = -Math.cos(a) * 0.3;
        spire.rotation.x = Math.sin(a) * 0.3;
        bodyGroup.add(spire);
      }

      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), obsiMat);
      head.position.set(0, 5.95, 0.55);
      bodyGroup.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.35), coreMat);
      visor.position.set(0, 6.0, 1.25);
      bodyGroup.add(visor);

      const leftArm = new THREE.Group();
      leftArm.position.set(-2.65, 4.95, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.65, 4.95, 0.1);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const sh = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.9, 5), gemMat);
        sh.rotation.z = -s * 0.65;
        sh.position.set(s * 0.3, 0.4, 0);
        ag.add(sh);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.75, 2.5, 6), obsiMat);
        arm.position.set(s * 0.25, -1.2, 0.2);
        ag.add(arm);
        const fist = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0), gemMat);
        fist.position.set(s * 0.3, -2.6, 0.45);
        ag.add(fist);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const shards = new THREE.Group();
      shards.position.y = 4.2;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), coreMat);
        sh.scale.set(0.65, 1.65, 0.65);
        sh.position.set(Math.cos(a) * 3.4, (i % 2 === 0 ? 0.5 : -0.5), Math.sin(a) * 3.4);
        shards.add(sh);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'furbolg') {
      // Elder Tangleclaw: hulking Furbolg Shaman Elder with bear snout, tusks, feathered headdress & storm-totem staff
      const furMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.9, flatShading: true });
      const greyFurMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, flatShading: true });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.92, flatShading: true });
      const boneMat = new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.72, flatShading: true });
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.5, roughness: 0.4, flatShading: true });
      const orbMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 2.0, 6), furMat);
        leg.position.set(s * 1.15, 1.0, 0);
        leg.castShadow = true;
        bodyGroup.add(leg);
      }
      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.25, 0), furMat);
      torso.scale.set(1.28, 1.12, 1.1);
      torso.position.set(0, 3.55, 0.05);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), greyFurMat);
      mane.scale.set(1.32, 0.72, 1.15);
      mane.position.set(0, 4.95, -0.15);
      bodyGroup.add(mane);

      // Bone shaman totem necklace across chest
      for (let i = -2; i <= 2; i++) {
        const bead = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 4), boneMat);
        bead.position.set(i * 0.46, 4.15 - Math.abs(i) * 0.14, 1.95 - Math.abs(i) * 0.18);
        bead.rotation.x = Math.PI;
        bodyGroup.add(bead);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(1.12, 0), furMat);
      head.position.set(0, 5.4, 1.25);
      bodyGroup.add(head);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.85), greyFurMat);
      snout.position.set(0, 5.15, 2.1);
      bodyGroup.add(snout);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.24), eyeMat);
      eyes.position.set(0, 5.62, 2.2);
      bodyGroup.add(eyes);

      // Tusks & feathered shaman headdress
      for (const s of [-1, 1]) {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 4), boneMat);
        tusk.position.set(s * 0.42, 4.95, 2.55);
        tusk.rotation.x = 0.5;
        bodyGroup.add(tusk);

        const ear = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), furMat);
        ear.position.set(s * 0.88, 6.25, 1.15);
        bodyGroup.add(ear);
      }
      for (let i = -2; i <= 2; i++) {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.55 - Math.abs(i) * 0.18, 4), i % 2 === 0 ? tealMat : boneMat);
        feather.position.set(i * 0.42, 6.65 - Math.abs(i) * 0.1, 0.65);
        feather.rotation.z = -i * 0.28;
        feather.rotation.x = -0.35;
        bodyGroup.add(feather);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-2.6, 4.55, 0.2);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.6, 4.55, 0.2);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.4, 6), furMat);
        upper.position.set(s * 0.28, -1.15, 0.35);
        upper.rotation.x = 0.28;
        upper.castShadow = true;
        ag.add(upper);
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), greyFurMat);
        fist.position.set(s * 0.38, -2.45, 0.82);
        ag.add(fist);
      }
      // Totem storm staff in right hand + glowing electric orb
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.4, 5), woodMat);
      staff.position.set(0.65, -0.3, 1.35);
      rightArm.add(staff);
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.25, 0.25), boneMat);
      crossBar.position.set(0.65, 2.35, 1.35);
      rightArm.add(crossBar);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), orbMat);
      orb.position.set(0.65, 3.05, 1.35);
      rightArm.add(orb);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
      bodyGroup.userData.orb = orb;
    } else if (kind === 'well') {
      // Well of Sorrow: corrupted aqua-fel water elemental rising from a dark cracked stone well basin
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.92, flatShading: true });
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, emissive: 0x0f766e, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.18, flatShading: true });
      const crestMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.65, roughness: 0.22, flatShading: true });
      const felMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xecfeff });

      // Cracked obsidian well rim & vortex base ring
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 3.05, 1.55, 8), stoneMat);
      basin.position.y = 0.78;
      basin.castShadow = true;
      bodyGroup.add(basin);

      const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.2, 10), crestMat);
      pool.position.y = 1.52;
      bodyGroup.add(pool);

      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 0.55), stoneMat);
        post.position.set(Math.cos(a) * 2.7, 1.4, Math.sin(a) * 2.7);
        bodyGroup.add(post);
      }

      // Surging water-elemental torso & crested wave shoulders
      const column = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.25, 3.6, 7), waterMat);
      column.position.set(0, 3.35, 0);
      column.castShadow = true;
      bodyGroup.add(column);

      const chest = new THREE.Mesh(new THREE.OctahedronGeometry(1.95, 0), crestMat);
      chest.scale.set(1.22, 1.05, 0.95);
      chest.position.set(0, 4.95, 0.1);
      chest.castShadow = true;
      bodyGroup.add(chest);

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), felMat);
      core.position.set(0, 4.75, 1.38);
      bodyGroup.add(core);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), waterMat);
      head.position.set(0, 6.45, 0.35);
      bodyGroup.add(head);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.55, 6), crestMat);
      crown.position.set(0, 7.25, 0.1);
      bodyGroup.add(crown);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.32), eyeMat);
      eyes.position.set(0, 6.45, 1.22);
      bodyGroup.add(eyes);

      // Sweeping water-wave arms
      const leftArm = new THREE.Group();
      leftArm.position.set(-2.35, 5.25, 0.2);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.35, 5.25, 0.2);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const wave = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.1, 5), crestMat);
        wave.position.set(s * 0.45, -1.0, 0.55);
        wave.rotation.z = s * 0.35;
        wave.rotation.x = 0.55;
        ag.add(wave);
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), felMat);
        drop.position.set(s * 0.65, -2.35, 1.3);
        ag.add(drop);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      // Rotating fel-aqua base sigil + 4 orbiting Corrupted Tear droplets
      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.45, 24), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.65, 6), new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.58, depthWrite: false }));
      r2.rotation.x = -Math.PI / 2;
      runeCircle.add(r1, r2);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;

      const shards = new THREE.Group();
      shards.position.y = 4.4;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const tear = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), felMat);
        tear.scale.set(0.75, 1.45, 0.75);
        tear.position.set(Math.cos(a) * 3.6, (i % 2 === 0 ? 0.6 : -0.4), Math.sin(a) * 3.6);
        shards.add(tear);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'gloomlurker') {
      // Old Gloomlurker: hunched mossy bog-mist horror with jagged spines, wide glowing maw, and tentacle claws
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a3a36, roughness: 0.9, flatShading: true });
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x2e5b48, roughness: 0.92, flatShading: true });
      const spineMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, emissive: 0x0d9488, emissiveIntensity: 0.4, flatShading: true });
      const mistMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.35, 0), bodyMat);
      torso.scale.set(1.18, 1.0, 1.05);
      torso.position.set(0, 2.55, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const hunch = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), mossMat);
      hunch.position.set(0, 4.1, -0.55);
      hunch.castShadow = true;
      bodyGroup.add(hunch);

      const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 1.8), bodyMat);
      head.position.set(0, 4.35, 1.45);
      head.castShadow = true;
      bodyGroup.add(head);
      const maw = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.45, 0.55), mistMat);
      maw.position.set(0, 3.92, 2.22);
      bodyGroup.add(maw);
      for (const sx of [-0.58, 0.58]) {
        const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), eyeMat);
        eye.position.set(sx, 4.65, 2.35);
        bodyGroup.add(eye);
      }

      for (let i = 0; i < 5; i++) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.9 + (i === 2 ? 0.65 : 0), 5), spineMat);
        sp.position.set((i - 2) * 0.65, 5.2 + (i === 2 ? 0.45 : 0), -0.75);
        sp.rotation.x = -0.35;
        bodyGroup.add(sp);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-2.65, 3.25, 0.35);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.65, 3.25, 0.35);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 2.6, 6), bodyMat);
        upper.position.set(s * 0.45, -1.0, 0.45);
        upper.rotation.z = s * 0.25;
        upper.rotation.x = 0.42;
        ag.add(upper);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.8, 5), spineMat);
        claw.position.set(s * 0.75, -2.3, 1.25);
        claw.rotation.x = Math.PI * 0.62;
        ag.add(claw);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.6, 20), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;

      const shards = new THREE.Group();
      shards.position.y = 3.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const wisp = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mistMat);
        wisp.position.set(Math.cos(a) * 3.5, Math.sin(a * 2) * 0.45, Math.sin(a) * 3.5);
        shards.add(wisp);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'abyssal') {
      // Gharalis the Abyssal: hulking deep-sea carapace beast with glowing molten-orange vents & kraken horns
      const shellMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.55, metalness: 0.35, flatShading: true });
      const plateMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.48, metalness: 0.3, flatShading: true });
      const magmaMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.85, roughness: 0.25, flatShading: true });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.85, 2.2, 7), shellMat);
      base.position.y = 1.1;
      base.castShadow = true;
      bodyGroup.add(base);

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(2.45, 0), plateMat);
      torso.scale.set(1.18, 1.12, 0.96);
      torso.position.set(0, 3.65, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const vent = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), magmaMat);
      vent.position.set(0, 3.85, 1.75);
      bodyGroup.add(vent);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), shellMat);
      head.position.set(0, 5.85, 0.4);
      head.castShadow = true;
      bodyGroup.add(head);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.4), eyeMat);
      eyes.position.set(0, 5.85, 1.52);
      bodyGroup.add(eyes);

      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.45, 5), magmaMat);
        horn.position.set(sx * 1.15, 6.95, -0.1);
        horn.rotation.z = -sx * 0.45;
        horn.rotation.x = -0.25;
        bodyGroup.add(horn);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-2.9, 4.45, 0.2);
      const rightArm = new THREE.Group();
      rightArm.position.set(2.9, 4.45, 0.2);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), plateMat);
        sh.position.set(s * 0.25, 0.2, 0);
        ag.add(sh);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.75, 6), shellMat);
        arm.position.set(s * 0.55, -1.3, 0.55);
        arm.rotation.z = s * 0.18;
        arm.rotation.x = 0.35;
        ag.add(arm);
        const pincer = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.9, 5), magmaMat);
        pincer.position.set(s * 0.72, -2.5, 1.35);
        pincer.rotation.x = Math.PI * 0.52;
        ag.add(pincer);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.65, 24), new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.8, 7), new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }));
      r2.rotation.x = -Math.PI / 2;
      runeCircle.add(r1, r2);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'wraith') {
      // Kathris the Haunted: hovering spectral wraith-banshee with tattered violet cloak & orbiting Fragmented Souls
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, emissive: 0x581c87, emissiveIntensity: 0.45, roughness: 0.72, flatShading: true });
      const paleMat = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0x9333ea, emissiveIntensity: 0.55, roughness: 0.5, flatShading: true });
      const soulMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

      const robe = new THREE.Mesh(new THREE.ConeGeometry(2.35, 5.2, 7), cloakMat);
      robe.position.y = 3.25;
      robe.castShadow = true;
      bodyGroup.add(robe);

      const ribs = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.75, 2.2, 6), paleMat);
      ribs.position.set(0, 4.75, 0.2);
      bodyGroup.add(ribs);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.26, 5, 8), paleMat);
      collar.rotation.x = Math.PI / 2 + 0.2;
      collar.position.set(0, 5.75, -0.05);
      bodyGroup.add(collar);

      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), paleMat);
      head.position.set(0, 6.55, 0.25);
      bodyGroup.add(head);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.35), eyeMat);
      eyes.position.set(0, 6.55, 1.0);
      bodyGroup.add(eyes);

      for (const sx of [-1, 1]) {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.6, 4), soulMat);
        crown.position.set(sx * 0.68, 7.45, 0.05);
        crown.rotation.z = -sx * 0.35;
        bodyGroup.add(crown);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.65, 5.15, 0.2);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.65, 5.15, 0.2);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const arm = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.65, 5), cloakMat);
        arm.position.set(s * 0.55, -0.75, 0.75);
        arm.rotation.z = s * 0.45;
        arm.rotation.x = 0.65;
        ag.add(arm);
        const hand = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), soulMat);
        hand.position.set(s * 0.95, -1.65, 1.55);
        ag.add(hand);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.25, 24), new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;

      const shards = new THREE.Group();
      shards.position.y = 4.2;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const soul = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), soulMat);
        soul.scale.set(0.75, 1.45, 0.75);
        soul.position.set(Math.cos(a) * 3.45, Math.sin(a * 2) * 0.75, Math.sin(a) * 3.45);
        shards.add(soul);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'eclipse') {
      // Anara Chillwind (Priestess of the Eclipse): split Lunar/Umbral celestial priestess with eclipse halo & Moonstaff
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, flatShading: true });
      const lunarMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x38bdf8, emissiveIntensity: 0.62, flatShading: true });
      const umbralMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.68, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 0.45, flatShading: true });
      const orbMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

      const skirt = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.4, 8), robeMat);
      skirt.position.y = 2.2;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.82, 2.2, 7), robeMat);
      torso.position.y = 4.55;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const shL = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), lunarMat);
      shL.position.set(-1.35, 5.45, 0);
      bodyGroup.add(shL);
      const shR = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), umbralMat);
      shR.position.set(1.35, 5.45, 0);
      bodyGroup.add(shR);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), lunarMat);
      head.position.set(0, 6.3, 0.15);
      bodyGroup.add(head);

      // Iconic glowing Eclipse Halo behind her head
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.16, 6, 20), goldMat);
      halo.position.set(0, 6.35, -0.55);
      bodyGroup.add(halo);
      const moonCore = new THREE.Mesh(new THREE.CircleGeometry(1.45, 16), new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide }));
      moonCore.position.set(0, 6.35, -0.6);
      bodyGroup.add(moonCore);

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.45, 5.15, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.45, 5.15, 0.1);
      const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.0, 5), lunarMat);
      lMesh.position.set(-0.35, -0.75, 0.65);
      lMesh.rotation.x = 0.5;
      leftArm.add(lMesh);
      const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.0, 5), umbralMat);
      rMesh.position.set(0.35, -0.75, 0.65);
      rMesh.rotation.x = 0.5;
      rightArm.add(rMesh);

      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.8, 5), goldMat);
      staff.position.set(0.72, -0.25, 1.15);
      rightArm.add(staff);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), orbMat);
      orb.position.set(0.72, 3.25, 1.15);
      rightArm.add(orb);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
      bodyGroup.userData.orb = orb;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.25, 24), new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.5, 6), new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.6, depthWrite: false }));
      r2.rotation.x = -Math.PI / 2;
      runeCircle.add(r1, r2);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;

      const shards = new THREE.Group();
      shards.position.y = 4.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), i % 2 === 0 ? lunarMat : umbralMat);
        sh.position.set(Math.cos(a) * 3.55, i % 2 === 0 ? 0.55 : -0.45, Math.sin(a) * 3.55);
        shards.add(sh);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'minderel') {
      // Elder Minderel: emerald-and-gold Archdruid / Keeper of the Grove with stag antlers & nature staff
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.78, flatShading: true });
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.9, flatShading: true });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.55, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 0.35, flatShading: true });
      const orbMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });

      const skirt = new THREE.Mesh(new THREE.ConeGeometry(2.15, 4.4, 8), robeMat);
      skirt.position.y = 2.2;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.92, 2.35, 7), robeMat);
      torso.position.y = 4.55;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const sigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), leafMat);
      sigil.position.set(0, 4.7, 1.05);
      bodyGroup.add(sigil);

      for (const sx of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), leafMat);
        sh.position.set(sx * 1.45, 5.45, 0);
        bodyGroup.add(sh);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), barkMat);
      head.position.set(0, 6.35, 0.15);
      bodyGroup.add(head);

      // Branching wooden stag antlers
      for (const sx of [-1, 1]) {
        const aMain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.15, 5), barkMat);
        aMain.position.set(sx * 0.92, 7.35, -0.05);
        aMain.rotation.z = -sx * 0.48;
        bodyGroup.add(aMain);
        const aTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.0, 4), goldMat);
        aTip.position.set(sx * 1.42, 8.2, 0.12);
        aTip.rotation.z = -sx * 0.18;
        bodyGroup.add(aTip);
      }

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.55, 5.15, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.55, 5.15, 0.1);
      const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 2.0, 5), robeMat);
      lArm.position.set(-0.32, -0.75, 0.55);
      lArm.rotation.x = 0.5;
      leftArm.add(lArm);
      const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 2.0, 5), robeMat);
      rArm.position.set(0.32, -0.75, 0.55);
      rArm.rotation.x = 0.5;
      rightArm.add(rArm);

      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 6.8, 5), goldMat);
      staff.position.set(0.75, -0.2, 1.15);
      rightArm.add(staff);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), orbMat);
      orb.position.set(0.75, 3.3, 1.15);
      rightArm.add(orb);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
      bodyGroup.userData.orb = orb;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.35, 24), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.55, 6), new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }));
      r2.rotation.x = -Math.PI / 2;
      runeCircle.add(r1, r2);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;

      const shards = new THREE.Group();
      shards.position.y = 4.4;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), i % 2 === 0 ? leafMat : goldMat);
        leaf.position.set(Math.cos(a) * 3.45, i % 2 === 0 ? 0.5 : -0.4, Math.sin(a) * 3.45);
        shards.add(leaf);
      }
      bodyGroup.add(shards);
      bodyGroup.userData.shards = shards;
    } else if (kind === 'huntress') {
      // Huntress Aelandra: sentinel night-elf huntress in dark violet-gold armour with twin amber moon-glaives
      const armourMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45, metalness: 0.45, flatShading: true });
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.72, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.4, flatShading: true });
      const visorMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 3.0, 6), armourMat);
      legs.position.y = 1.5;
      legs.castShadow = true;
      bodyGroup.add(legs);

      const cape = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.4, 5), cloakMat);
      cape.position.set(0, 2.75, -0.75);
      cape.rotation.x = 0.25;
      bodyGroup.add(cape);

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 0), armourMat);
      torso.scale.set(1.08, 1.25, 0.86);
      torso.position.y = 4.15;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 0), armourMat);
      head.position.set(0, 5.9, 0.15);
      bodyGroup.add(head);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 1.45), goldMat);
      crest.position.set(0, 6.72, -0.05);
      bodyGroup.add(crest);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.34), visorMat);
      visor.position.set(0, 5.92, 0.82);
      bodyGroup.add(visor);

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.7, 4.9, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.7, 4.9, 0.1);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 0), goldMat);
        sh.position.set(s * 0.15, 0.2, 0);
        ag.add(sh);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.9, 5), armourMat);
        arm.position.set(s * 0.35, -0.7, 0.5);
        arm.rotation.x = 0.55;
        ag.add(arm);
        const glaive = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 4, 12, Math.PI * 1.25), goldMat);
        glaive.position.set(s * 0.65, -1.2, 1.25);
        glaive.rotation.y = s * Math.PI * 0.5;
        glaive.rotation.z = 0.6;
        ag.add(glaive);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.15, 24), new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'incubus') {
      // Ravus: crimson-obsidian winged Incubus with horned demon head, bat-wings, and twin crimson whip-blades
      const skinMat = new THREE.MeshStandardMaterial({ color: 0x3b1024, roughness: 0.6, flatShading: true });
      const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.45, metalness: 0.45, flatShading: true });
      const crimMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.65, flatShading: true });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x881337, emissive: 0x4c0519, emissiveIntensity: 0.35, side: THREE.DoubleSide, flatShading: true });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 3.0, 6), armorMat);
      legs.position.y = 1.5;
      legs.castShadow = true;
      bodyGroup.add(legs);

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(1.65, 0), skinMat);
      torso.scale.set(1.15, 1.3, 0.9);
      torso.position.y = 4.2;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), skinMat);
      head.position.set(0, 6.05, 0.2);
      bodyGroup.add(head);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.2, 0.34), eyeMat);
      eyes.position.set(0, 6.08, 0.9);
      bodyGroup.add(eyes);

      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.0, 5), crimMat);
        horn.position.set(sx * 0.72, 7.05, -0.05);
        horn.rotation.z = -sx * 0.42;
        horn.rotation.x = -0.25;
        bodyGroup.add(horn);
      }

      const leftWing = new THREE.Group();
      leftWing.position.set(-0.9, 5.1, -0.75);
      const rightWing = new THREE.Group();
      rightWing.position.set(0.9, 5.1, -0.75);
      for (const [wg, s] of [[leftWing, -1], [rightWing, 1]]) {
        const w1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.2, 3), wingMat);
        w1.scale.set(1.0, 1.0, 0.16);
        w1.position.set(s * 1.9, 0.65, -0.25);
        w1.rotation.z = -s * 1.15;
        wg.add(w1);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 4), crimMat);
        claw.position.set(s * 3.1, 1.85, -0.2);
        claw.rotation.z = -s * 0.4;
        wg.add(claw);
      }
      bodyGroup.add(leftWing, rightWing);
      bodyGroup.userData.leftWing = leftWing;
      bodyGroup.userData.rightWing = rightWing;

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.85, 4.85, 0.15);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.85, 4.85, 0.15);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 5), skinMat);
        arm.position.set(s * 0.35, -0.8, 0.5);
        arm.rotation.x = 0.5;
        ag.add(arm);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.65, 4), crimMat);
        blade.position.set(s * 0.62, -1.65, 1.5);
        blade.rotation.x = Math.PI * 0.52;
        ag.add(blade);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.25, 24), new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.66, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'succubus') {
      // Darlissa: magenta-violet winged Succubus with curved horns, flared bat-wings & glowing charm orb
      const skinMat = new THREE.MeshStandardMaterial({ color: 0x4a044e, roughness: 0.58, flatShading: true });
      const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.42, metalness: 0.4, flatShading: true });
      const magMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.68, flatShading: true });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x9d174d, emissive: 0x701a75, emissiveIntensity: 0.35, side: THREE.DoubleSide, flatShading: true });
      const orbMat = new THREE.MeshBasicMaterial({ color: 0xfbcfe8 });

      const skirt = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.8, 7), armorMat);
      skirt.position.y = 1.9;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.72, 2.2, 7), skinMat);
      torso.position.y = 4.25;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), skinMat);
      head.position.set(0, 5.95, 0.15);
      bodyGroup.add(head);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.3), orbMat);
      eyes.position.set(0, 5.98, 0.8);
      bodyGroup.add(eyes);

      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 4, 8, Math.PI * 1.1), magMat);
        horn.position.set(sx * 0.65, 6.65, -0.05);
        horn.rotation.y = sx * Math.PI * 0.35;
        bodyGroup.add(horn);
      }

      const leftWing = new THREE.Group();
      leftWing.position.set(-0.75, 4.95, -0.7);
      const rightWing = new THREE.Group();
      rightWing.position.set(0.75, 4.95, -0.7);
      for (const [wg, s] of [[leftWing, -1], [rightWing, 1]]) {
        const w1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 3.9, 3), wingMat);
        w1.scale.set(1.0, 1.0, 0.15);
        w1.position.set(s * 1.75, 0.6, -0.2);
        w1.rotation.z = -s * 1.1;
        wg.add(w1);
      }
      bodyGroup.add(leftWing, rightWing);
      bodyGroup.userData.leftWing = leftWing;
      bodyGroup.userData.rightWing = rightWing;

      const leftArm = new THREE.Group();
      leftArm.position.set(-1.35, 4.9, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.35, 4.9, 0.1);
      const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.9, 5), skinMat);
      lArm.position.set(-0.3, -0.7, 0.55);
      lArm.rotation.x = 0.55;
      leftArm.add(lArm);
      const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.9, 5), skinMat);
      rArm.position.set(0.3, -0.7, 0.55);
      rArm.rotation.x = 0.55;
      rightArm.add(rArm);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), orbMat);
      orb.position.set(0.55, -1.25, 1.35);
      rightArm.add(orb);
      const whip = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 4, 12, Math.PI * 1.3), magMat);
      whip.position.set(-0.65, -1.35, 1.25);
      whip.rotation.y = -Math.PI * 0.45;
      leftArm.add(whip);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;
      bodyGroup.userData.orb = orb;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.85, 3.2, 24), new THREE.MeshBasicMaterial({ color: 0xec4899, side: THREE.DoubleSide, transparent: true, opacity: 0.66, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'songwood') {
      // Del'lynar Songwood: tall astral night-elf archmage/spellweaver with sapphire-indigo robe, crescent diadem, rune halo & twin star-tipped staff
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.25, flatShading: true });
      const indigoMat = new THREE.MeshStandardMaterial({ color: 0x4338ca, emissive: 0x312e81, emissiveIntensity: 0.35, roughness: 0.45, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.72, flatShading: true });
      const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6, flatShading: true });

      const robe = new THREE.Mesh(new THREE.ConeGeometry(1.95, 4.3, 8), robeMat);
      robe.position.y = 2.15;
      robe.castShadow = true;
      bodyGroup.add(robe);

      const sash = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.7, 6), indigoMat);
      sash.position.set(0, 2.45, 0.22);
      sash.castShadow = true;
      bodyGroup.add(sash);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.78, 2.1, 7), indigoMat);
      torso.position.y = 4.6;
      torso.castShadow = true;
      bodyGroup.add(torso);

      // Shoulder pauldrons
      for (const sx of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), goldMat);
        p.scale.set(1.2, 0.68, 0.95);
        p.position.set(sx * 1.25, 5.25, 0);
        bodyGroup.add(p);
      }

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), skinMat);
      head.position.set(0, 6.25, 0.12);
      bodyGroup.add(head);

      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.28), cyanGlow);
      eyes.position.set(0, 6.28, 0.78);
      bodyGroup.add(eyes);

      // Night-elf ears
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.78, 4), skinMat);
        ear.position.set(sx * 0.78, 6.32, -0.04);
        ear.rotation.z = -sx * 1.25;
        bodyGroup.add(ear);
      }

      // Crescent gold diadem & glowing star crest
      const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.1, 4, 12, Math.PI * 1.15), goldMat);
      diadem.position.set(0, 6.82, 0.05);
      diadem.rotation.z = Math.PI * 0.92;
      bodyGroup.add(diadem);
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cyanGlow);
      crest.position.set(0, 7.22, 0.28);
      bodyGroup.add(crest);

      // Floating astral rune halo + satellites
      const orbGroup = new THREE.Group();
      orbGroup.position.set(0, 5.4, -0.5);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.09, 4, 18), new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.72 }));
      halo.rotation.y = Math.PI * 0.06;
      orbGroup.add(halo);
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3;
        const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), i === 0 ? cyanGlow : goldMat);
        sat.position.set(Math.cos(ang) * 1.75, Math.sin(ang) * 1.75, 0.1);
        orbGroup.add(sat);
      }
      bodyGroup.add(orbGroup);
      bodyGroup.userData.orb = orbGroup;

      // Arms & twin star-tipped arcane staff
      const leftArm = new THREE.Group();
      leftArm.position.set(-1.35, 5.1, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.35, 5.1, 0.1);
      const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 1.9, 5), indigoMat);
      lSleeve.position.set(-0.25, -0.75, 0.45);
      lSleeve.rotation.x = 0.5;
      leftArm.add(lSleeve);
      const lOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), cyanGlow);
      lOrb.position.set(-0.45, -1.25, 1.15);
      leftArm.add(lOrb);

      const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 1.9, 5), indigoMat);
      rSleeve.position.set(0.25, -0.75, 0.45);
      rSleeve.rotation.x = 0.5;
      rightArm.add(rSleeve);
      const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 6.2, 5), goldMat);
      staffShaft.position.set(0.55, -0.5, 1.15);
      staffShaft.rotation.x = 0.16;
      rightArm.add(staffShaft);
      const staffHead = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.1, 4, 10), goldMat);
      staffHead.position.set(0.55, 2.45, 1.62);
      rightArm.add(staffHead);
      const staffCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), cyanGlow);
      staffCore.position.set(0.55, 2.45, 1.62);
      rightArm.add(staffCore);
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.38, 24), new THREE.MeshBasicMaterial({ color: 0x818cf8, side: THREE.DoubleSide, transparent: true, opacity: 0.68, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else if (kind === 'darkhallow') {
      // Sonya Darkhallow: shadowy raven-warden assassin/void-queen with hooded obsidian mantle, feathered raven wings & dual curved shadow daggers
      const obsMat = new THREE.MeshStandardMaterial({ color: 0x11101d, roughness: 0.55, metalness: 0.35, flatShading: true });
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x2e1065, emissive: 0x1e1b4b, emissiveIntensity: 0.32, roughness: 0.6, flatShading: true });
      const violetMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.7, flatShading: true });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.55, metalness: 0.75, roughness: 0.25, flatShading: true });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, emissive: 0x4c1d95, emissiveIntensity: 0.28, side: THREE.DoubleSide, flatShading: true });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

      const skirt = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.9, 7), obsMat);
      skirt.position.y = 1.95;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.75, 2.2, 7), cloakMat);
      torso.position.y = 4.35;
      torso.castShadow = true;
      bodyGroup.add(torso);

      // Hooded obsidian mantle & glowing violet eyes
      const hood = new THREE.Mesh(new THREE.ConeGeometry(1.12, 1.85, 6), obsMat);
      hood.position.set(0, 6.25, -0.05);
      hood.rotation.x = -0.18;
      bodyGroup.add(hood);
      const face = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), obsMat);
      face.position.set(0, 5.98, 0.14);
      bodyGroup.add(face);
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.17, 0.28), eyeMat);
      eyes.position.set(0, 6.02, 0.74);
      bodyGroup.add(eyes);

      // Raven-wing feathered shoulder cloak
      const leftWing = new THREE.Group();
      leftWing.position.set(-0.9, 4.95, -0.62);
      const rightWing = new THREE.Group();
      rightWing.position.set(0.9, 4.95, -0.62);
      for (const [wg, s] of [[leftWing, -1], [rightWing, 1]]) {
        const wMain = new THREE.Mesh(new THREE.ConeGeometry(1.45, 4.1, 3), wingMat);
        wMain.scale.set(1.0, 1.0, 0.16);
        wMain.position.set(s * 1.75, 0.55, -0.22);
        wMain.rotation.z = -s * 1.08;
        wg.add(wMain);
        const wTrim = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.7, 3), violetMat);
        wTrim.scale.set(0.85, 1.0, 0.14);
        wTrim.position.set(s * 1.35, -0.15, -0.12);
        wTrim.rotation.z = -s * 1.28;
        wg.add(wTrim);
      }
      bodyGroup.add(leftWing, rightWing);
      bodyGroup.userData.leftWing = leftWing;
      bodyGroup.userData.rightWing = rightWing;

      // Dual curved shadow daggers
      const leftArm = new THREE.Group();
      leftArm.position.set(-1.35, 4.85, 0.1);
      const rightArm = new THREE.Group();
      rightArm.position.set(1.35, 4.85, 0.1);
      for (const [ag, s] of [[leftArm, -1], [rightArm, 1]]) {
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.8, 5), cloakMat);
        sleeve.position.set(s * 0.25, -0.65, 0.52);
        sleeve.rotation.x = 0.55;
        ag.add(sleeve);
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.18), violetMat);
        hilt.position.set(s * 0.45, -1.15, 1.25);
        ag.add(hilt);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.35, 4), bladeMat);
        blade.position.set(s * 0.48, -0.95, 2.25);
        blade.rotation.x = Math.PI * 0.44;
        blade.rotation.z = -s * 0.22;
        ag.add(blade);
      }
      bodyGroup.add(leftArm, rightArm);
      bodyGroup.userData.leftArm = leftArm;
      bodyGroup.userData.rightArm = rightArm;

      const runeCircle = new THREE.Group();
      runeCircle.position.y = 0.09;
      const r1 = new THREE.Mesh(new THREE.RingGeometry(2.95, 3.35, 24), new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }));
      r1.rotation.x = -Math.PI / 2;
      runeCircle.add(r1);
      bodyGroup.add(runeCircle);
      bodyGroup.userData.runeCircle = runeCircle;
    } else {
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

    return { root, bodyGroup, tacticGroup, shieldDome, auraHalo, selRing, hit, isStorm, kind };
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
        playerVfxMode: 'all',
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
        frostcave: 0x0b1624,
        webcave: 0x120d1e,
        amethyst: 0x160d24,
        totemcave: 0x0f1822,
        sorrowcave: 0x091c22,
        sayaadcave: 0x1a0b1e,
        songwoodcave: 0x101326,
        darkhallowcave: 0x0e0a1a,
      };
      this.scene.fog.color.setHex(fogColors[data.meta.theme] || 0x111a24);

      // Switch sky, ground texture & perimeter props between Hyjal Summit and Barrow Deeps
      const isBarrow = data.meta.zoneId === 3003 || data.meta.theme === 'frostcave' || data.meta.theme === 'webcave' || data.meta.theme === 'amethyst' || data.meta.theme === 'totemcave' || data.meta.theme === 'sorrowcave' || data.meta.theme === 'sayaadcave' || data.meta.theme === 'songwoodcave' || data.meta.theme === 'darkhallowcave';
      this.hyjalEnvGroup.visible = !isBarrow;
      this.barrowEnvGroup.visible = isBarrow;
      this.hyjalSky.visible = !isBarrow;
      this.barrowSky.visible = isBarrow;
      this.groundMesh.material.map = isBarrow ? this.barrowGroundTex : this.hyjalGroundTex;
      this.groundMesh.material.needsUpdate = true;

      this.stormBossId = (data.actors.find((a) => a.isBoss && a.modelKind === 'hippogryph') || {}).id ?? null;
      this.archerBossId = (data.actors.find((a) => a.isBoss && a.modelKind === 'archer') || {}).id ?? null;
      this.golemBossId = (data.actors.find((a) => a.isBoss && a.modelKind === 'golem') || {}).id ?? null;
      this.yetiBossId = (data.actors.find((a) => a.isBoss && a.modelKind === 'yeti') || {}).id ?? null;

      // Rebuild actors and per-actor target beams
      while (this.actorLayer.children.length) this.actorLayer.remove(this.actorLayer.children[0]);
      while (this.beamLayer.children.length) this.beamLayer.remove(this.beamLayer.children[0]);
      this._buildActors();
      this._buildTargetBeams();

      const span = Math.max(data.arena.spanX || 65, data.arena.spanZ || 65, 50);
      this.defaultCamDist = Math.min(142, Math.max(56, span * 0.92));

      // Keep perimeter trees/stalagmites/arches outside large roaming arenas
      const envScale = Math.max(1.0, span / 86);
      this.hyjalEnvGroup.scale.setScalar(envScale);
      this.barrowEnvGroup.scale.setScalar(envScale);
      this.groundMesh.scale.setScalar(Math.max(1.0, envScale));
      this.gridGroup.scale.setScalar(Math.max(1.0, envScale));

      // Centre overview camera on the fight-wide boss centroid (falls back to all actors)
      let cxSum = 0, czSum = 0, cCount = 0;
      for (const a of data.actors) {
        if (a.isBoss && a.pos && a.pos.length >= 4) {
          for (let i = 1; i < a.pos.length; i += 4) {
            cxSum += a.pos[i];
            czSum += a.pos[i + 1];
            cCount++;
          }
        }
      }
      if (cCount === 0) {
        for (const a of data.actors) {
          if (a.pos && a.pos.length >= 3) { cxSum += a.pos[1]; czSum += a.pos[2]; cCount++; }
        }
      }
      this.overviewCenter = cCount > 0 ? { x: cxSum / cCount, z: czSum / cCount } : { x: 0, z: 0 };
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
      this.controls.maxDistance = 185;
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
      this.hyjalSky = makeSkyDome();
      this.scene.add(this.hyjalSky);
      this.barrowSky = makeCavernSkyDome();
      this.barrowSky.visible = false;
      this.scene.add(this.barrowSky);

      this.hyjalGroundTex = makeGroundTexture();
      this.barrowGroundTex = makeCavernGroundTexture();
      this.groundMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(190, 190),
        new THREE.MeshStandardMaterial({ map: this.hyjalGroundTex, roughness: 0.94, metalness: 0.02 })
      );
      this.groundMesh.rotation.x = -Math.PI / 2;
      this.groundMesh.receiveShadow = true;
      this.scene.add(this.groundMesh);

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

      // Hyjal Summit perimeter environment group
      this.hyjalEnvGroup = new THREE.Group();
      this.scene.add(this.hyjalEnvGroup);

      // Distant World Tree Nordrassil + circular Night Elf stone gazebo at the far plateau edge
      this.hyjalEnvGroup.add(buildNordrassil());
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
      this.hyjalEnvGroup.add(gazebo);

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
        this.hyjalEnvGroup.add(tree);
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
        this.hyjalEnvGroup.add(pil);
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
        this.hyjalEnvGroup.add(b);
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
        this.hyjalEnvGroup.add(rock);
      }

      // Warm flickering braziers
      this.braziers = [
        buildBrazier(-35, -39),
        buildBrazier(35, -39),
        buildBrazier(-42, 22),
        buildBrazier(42, 22),
      ];
      for (const br of this.braziers) this.hyjalEnvGroup.add(br.group);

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
      this.hyjalEnvGroup.add(this.wisps);

      // Barrow Deeps subterranean crystal cavern environment group (hidden by default)
      this.barrowEnvGroup = new THREE.Group();
      this.barrowEnvGroup.visible = false;
      this.scene.add(this.barrowEnvGroup);

      let cseed = 7331;
      const crand = () => {
        cseed = (cseed * 16807) % 2147483647;
        return (cseed - 1) / 2147483646;
      };
      for (let i = 0; i < 34; i++) {
        const angle = (i / 34) * Math.PI * 2 + (crand() - 0.5) * 0.14;
        const dist = 48 + crand() * 32;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        if (z > 46 && Math.abs(x) < 26) continue;
        const cluster = buildStalagmiteCluster(1.0 + crand() * 1.15, i % 2 === 0, crand);
        cluster.position.set(x, 0, z);
        this.barrowEnvGroup.add(cluster);
      }

      // Ancient ruined subterranean cavern arch & crystal monoliths
      const archStone = new THREE.MeshStandardMaterial({ color: 0x353145, roughness: 0.9, flatShading: true });
      for (const [ax, az, rot] of [[-26, -46, 0.2], [26, -46, -0.2], [-46, -6, Math.PI / 2], [46, -6, -Math.PI / 2]]) {
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 10.5, 6), archStone);
        p1.position.set(ax - 3.5, 5.2, az);
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 10.5, 6), archStone);
        p2.position.set(ax + 3.5, 5.2, az);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.4, 2.2), archStone);
        lintel.position.set(ax, 10.8, az);
        lintel.rotation.y = rot;
        this.barrowEnvGroup.add(p1, p2, lintel);
      }

      this.cavernBraziers = [
        buildCrystalBrazier(-34, -38, 0x38bdf8),
        buildCrystalBrazier(34, -38, 0xa855f7),
        buildCrystalBrazier(-40, 22, 0xa855f7),
        buildCrystalBrazier(40, 22, 0x38bdf8),
      ];
      for (const br of this.cavernBraziers) this.barrowEnvGroup.add(br.group);

      const cwPos = new Float32Array(wispCount * 3);
      for (let i = 0; i < wispCount; i++) {
        cwPos[i * 3] = (crand() - 0.5) * 120;
        cwPos[i * 3 + 1] = 2 + crand() * 20;
        cwPos[i * 3 + 2] = (crand() - 0.5) * 120;
      }
      const cwGeom = new THREE.BufferGeometry();
      cwGeom.setAttribute('position', new THREE.BufferAttribute(cwPos, 3));
      this.cavernWisps = new THREE.Points(
        cwGeom,
        new THREE.PointsMaterial({ color: 0xc084fc, size: 0.72, transparent: true, opacity: 0.55, depthWrite: false })
      );
      this.barrowEnvGroup.add(this.cavernWisps);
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
        this.aggroLines[bid] = makeBeam(0xff4d4d, 0.92);
        const pin = new THREE.Mesh(
          new THREE.RingGeometry(1.48, 2.05, 24),
          new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false })
        );
        pin.rotation.x = -Math.PI / 2;
        pin.position.y = 0.095;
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
        new THREE.RingGeometry(4.0, 5.2, 36),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false })
      );
      this.leapRing.rotation.x = -Math.PI / 2;
      this.leapRing.position.y = 0.13;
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

      // Pooled FFXIV/WoW-style high-visibility fill-up telegraph meshes (circles, frontal cones, lines, expanding waves)
      this.teleGroup = new THREE.Group();
      this.scene.add(this.teleGroup);

      const circleBaseG = new THREE.CircleGeometry(1.0, 40); circleBaseG.rotateX(-Math.PI / 2);
      const circleOuterG = new THREE.RingGeometry(0.87, 1.0, 40); circleOuterG.rotateX(-Math.PI / 2);
      const circleWallG = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 36, 1, true); circleWallG.translate(0, 0.5, 0);
      const circleCenterG = new THREE.RingGeometry(0.18, 0.32, 16); circleCenterG.rotateX(-Math.PI / 2);
      this.teleCircles = [];
      for (let i = 0; i < 32; i++) {
        const g = new THREE.Group();
        const base = new THREE.Mesh(
          circleBaseG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false })
        );
        base.position.y = 0.01;
        base.renderOrder = 10;
        const inner = new THREE.Mesh(
          circleBaseG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.35, depthWrite: false })
        );
        inner.position.y = 0.025;
        inner.renderOrder = 11;
        const outer = new THREE.Mesh(
          circleOuterG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.98, depthWrite: false })
        );
        outer.position.y = 0.04;
        outer.renderOrder = 12;
        const wall = new THREE.Mesh(
          circleWallG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.36, depthWrite: false })
        );
        wall.renderOrder = 12;
        const center = new THREE.Mesh(
          circleCenterG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false })
        );
        center.position.y = 0.045;
        center.renderOrder = 12;
        g.add(base, inner, outer, wall, center);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleCircles.push({ g, base, inner, outer, wall, center });
      }

      const coneOuterG = new THREE.RingGeometry(0.86, 1.0, 26, 1, -Math.PI / 4, Math.PI / 2);
      coneOuterG.rotateX(-Math.PI / 2); coneOuterG.rotateY(-Math.PI / 2);
      const coneInnerG = new THREE.CircleGeometry(1.0, 26, -Math.PI / 4, Math.PI / 2);
      coneInnerG.rotateX(-Math.PI / 2); coneInnerG.rotateY(-Math.PI / 2);
      const coneEdgeG = new THREE.PlaneGeometry(0.24, 1.0);
      coneEdgeG.rotateX(-Math.PI / 2); coneEdgeG.translate(0, 0.04, 0.5);
      const coneWallG = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 24, 1, true, -Math.PI / 4, Math.PI / 2);
      coneWallG.translate(0, 0.5, 0);
      this.teleCones = [];
      for (let i = 0; i < 10; i++) {
        const g = new THREE.Group();
        const base = new THREE.Mesh(coneInnerG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.26, depthWrite: false }));
        base.position.y = 0.01;
        base.renderOrder = 10;
        const inner = new THREE.Mesh(coneInnerG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.36, depthWrite: false }));
        inner.position.y = 0.025;
        inner.renderOrder = 11;
        const outer = new THREE.Mesh(coneOuterG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.98, depthWrite: false }));
        outer.position.y = 0.04;
        outer.renderOrder = 12;
        const edgeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.98, depthWrite: false });
        const edgeL = new THREE.Mesh(coneEdgeG, edgeMat);
        edgeL.rotation.y = -Math.PI / 4;
        edgeL.renderOrder = 12;
        const edgeR = new THREE.Mesh(coneEdgeG, edgeMat);
        edgeR.rotation.y = Math.PI / 4;
        edgeR.renderOrder = 12;
        const wall = new THREE.Mesh(coneWallG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.36, depthWrite: false }));
        wall.renderOrder = 12;
        g.add(base, inner, outer, edgeL, edgeR, wall);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleCones.push({ g, base, inner, outer, edgeL, edgeR, wall });
      }

      const lineOuterG = new THREE.PlaneGeometry(2.6, 1); lineOuterG.rotateX(-Math.PI / 2);
      const lineInnerG = new THREE.PlaneGeometry(2.0, 1); lineInnerG.rotateX(-Math.PI / 2);
      const lineRailG = new THREE.PlaneGeometry(0.26, 1); lineRailG.rotateX(-Math.PI / 2);
      const lineBeamG = new THREE.CylinderGeometry(0.16, 0.16, 1, 8, 1, true); lineBeamG.rotateX(Math.PI / 2);
      this.teleLines = [];
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(lineOuterG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.32, depthWrite: false }));
        outer.position.y = 0.01;
        outer.renderOrder = 10;
        const inner = new THREE.Mesh(lineInnerG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.56, depthWrite: false }));
        inner.position.y = 0.025;
        inner.renderOrder = 11;
        const railMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.98, depthWrite: false });
        const railL = new THREE.Mesh(lineRailG, railMat);
        railL.position.set(-1.25, 0.04, 0);
        railL.renderOrder = 12;
        const railR = new THREE.Mesh(lineRailG, railMat);
        railR.position.set(1.25, 0.04, 0);
        railR.renderOrder = 12;
        const beam = new THREE.Mesh(lineBeamG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }));
        beam.position.y = 1.65;
        beam.renderOrder = 13;
        g.add(outer, inner, railL, railR, beam);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleLines.push({ g, outer, inner, railL, railR, beam });
      }

      const waveRingG = new THREE.RingGeometry(0.76, 1.0, 52); waveRingG.rotateX(-Math.PI / 2);
      const waveWallG = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 48, 1, true); waveWallG.translate(0, 0.5, 0);
      const waveBoundG = new THREE.RingGeometry(0.95, 1.0, 56); waveBoundG.rotateX(-Math.PI / 2);
      this.teleWaves = [];
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(waveRingG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }));
        ring.position.y = 0.03;
        ring.renderOrder = 12;
        const wall = new THREE.Mesh(waveWallG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.34, depthWrite: false }));
        wall.renderOrder = 12;
        const boundary = new THREE.Mesh(waveBoundG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.44, depthWrite: false }));
        boundary.position.y = 0.015;
        boundary.renderOrder = 10;
        g.add(ring, wall, boundary);
        g.visible = false;
        this.teleGroup.add(g);
        this.teleWaves.push({ g, ring, wall, boundary });
      }

      // Standing-in-bad / GOT HIT player foot rings
      this.warnRings = [];
      for (let i = 0; i < 24; i++) {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(1.38, 1.98, 24),
          new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.94, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.16;
        m.renderOrder = 13;
        m.visible = false;
        this.teleGroup.add(m);
        this.warnRings.push(m);
      }

      // Persistent boss aura rings & reflect domes
      this.bossAuraPool = [];
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.90, 1.0, 52),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.07;
        const fill = new THREE.Mesh(
          new THREE.CircleGeometry(1.0, 52),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.14, depthWrite: false })
        );
        fill.rotation.x = -Math.PI / 2;
        fill.position.y = 0.06;
        const dome = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.0, 2),
          new THREE.MeshBasicMaterial({ color: 0xe879f9, wireframe: true, transparent: true, opacity: 0.42, depthWrite: false })
        );
        dome.visible = false;
        g.add(ring, fill, dome);
        g.visible = false;
        this.teleGroup.add(g);
        this.bossAuraPool.push({ g, ring, fill, dome });
      }

      // NEW Boss Skill Target Locks (pulsing foot ring, diamond reticle, vertical beacon, downward 3D arrow)
      const tgtRingG = new THREE.RingGeometry(1.55, 2.2, 28); tgtRingG.rotateX(-Math.PI / 2);
      const tgtCrossG = new THREE.RingGeometry(2.25, 2.75, 4); tgtCrossG.rotateX(-Math.PI / 2);
      const tgtBeaconG = new THREE.CylinderGeometry(0.32, 0.95, 6.4, 12, 1, true);
      const tgtArrowG = new THREE.ConeGeometry(0.78, 1.55, 4); tgtArrowG.rotateX(Math.PI);
      this.bossSkillTargets = [];
      for (let i = 0; i < 14; i++) {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(tgtRingG, new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }));
        ring.position.y = 0.17;
        ring.renderOrder = 14;
        const cross = new THREE.Mesh(tgtCrossG, new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }));
        cross.position.y = 0.18;
        cross.renderOrder = 14;
        const beacon = new THREE.Mesh(tgtBeaconG, new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.34, depthWrite: false }));
        beacon.position.y = 3.2;
        beacon.renderOrder = 14;
        const arrow = new THREE.Mesh(tgtArrowG, new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.98, depthWrite: false }));
        arrow.position.y = 5.4;
        arrow.renderOrder = 14;
        g.add(ring, cross, beacon, arrow);
        g.visible = false;
        this.teleGroup.add(g);
        this.bossSkillTargets.push({ g, ring, cross, beacon, arrow });
      }

      // NEW Boss-to-Target Skill Tether Beams (shows exactly which boss is casting on which player)
      this.bossSkillBeams = [];
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(
          this._beamGeom,
          new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.86, depthWrite: false, side: THREE.DoubleSide })
        );
        m.frustumCulled = false;
        m.renderOrder = 13;
        m.visible = false;
        this.teleGroup.add(m);
        this.bossSkillBeams.push(m);
      }

      this._activeZoneLabels = [];
      this._gotHitIds = new Set();
      this._bossSkillTargets2D = new Map();
      this._tfx = { ci: 0, coi: 0, li: 0, wi: 0, sti: 0, sbi: 0 };

      // 8 pre-allocated 3D spell effect pools (zero per-frame geometry/material allocations)
      this.spellFxGroup = new THREE.Group();
      this.scene.add(this.spellFxGroup);

      // 1. Vertical sky/rift pillars (Heaven's Wrath, Phasic Rend, Elune's Grace moonbeam)
      this.pillarPool = [];
      const pOutG = new THREE.CylinderGeometry(1, 1, 26, 14, 1, true);
      const pInG = new THREE.CylinderGeometry(0.38, 0.38, 26, 10, 1, true);
      for (let i = 0; i < 10; i++) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(pOutG, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
        const inner = new THREE.Mesh(pInG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }));
        g.add(outer, inner);
        g.visible = false;
        this.spellFxGroup.add(g);
        this.pillarPool.push({ g, outer, inner });
      }

      // 2. Jagged 6-vertex 3D lightning bolts (Storm Leap, Lightning Aura, Heaven's Wrath, Ruination)
      this.boltPool = [];
      for (let i = 0; i < 28; i++) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
        const m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95 }));
        m.frustumCulled = false;
        m.visible = false;
        this.spellFxGroup.add(m);
        this.boltPool.push(m);
      }

      // 3. Real 3D arrows / javelins oriented along +Y (Shoot, Charged Shot, Ricochet, Rain of Arrows, Poison Spear)
      this.arrowPool = [];
      const aShaftG = new THREE.CylinderGeometry(0.045, 0.045, 2.0, 4);
      const aTipG = new THREE.ConeGeometry(0.16, 0.5, 4);
      const aFletchG = new THREE.BoxGeometry(0.32, 0.42, 0.05);
      for (let i = 0; i < 64; i++) {
        const g = new THREE.Group();
        const shaftMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.95 });
        const tipMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
        const shaft = new THREE.Mesh(aShaftG, shaftMat);
        const tip = new THREE.Mesh(aTipG, tipMat);
        tip.position.y = 1.1;
        const fletch = new THREE.Mesh(aFletchG, tipMat);
        fletch.position.y = -0.85;
        g.add(shaft, tip, fletch);
        g.visible = false;
        this.spellFxGroup.add(g);
        this.arrowPool.push({ g, shaftMat, tipMat });
      }

      // 4. 3D Toadstool Mushrooms (Fungus Spore Explosion & Mycosis)
      this.mushroomPool = [];
      const mStalkG = new THREE.CylinderGeometry(0.24, 0.36, 1.05, 6);
      const mCapG = new THREE.ConeGeometry(1.0, 0.82, 7);
      const mSpotG = new THREE.OctahedronGeometry(0.16, 0);
      for (let i = 0; i < 20; i++) {
        const g = new THREE.Group();
        const stalk = new THREE.Mesh(mStalkG, new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85, flatShading: true }));
        stalk.position.y = 0.52;
        const capMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x4c1d95, emissiveIntensity: 0.65, roughness: 0.6, flatShading: true });
        const cap = new THREE.Mesh(mCapG, capMat);
        cap.position.y = 1.25;
        const spotMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
        for (let k = 0; k < 3; k++) {
          const ang = (k * Math.PI * 2) / 3;
          const sp = new THREE.Mesh(mSpotG, spotMat);
          sp.position.set(Math.cos(ang) * 0.48, 1.32, Math.sin(ang) * 0.48);
          g.add(sp);
        }
        g.add(stalk, cap);
        g.visible = false;
        this.spellFxGroup.add(g);
        this.mushroomPool.push({ g, capMat });
      }

      // 5. Translucent 3D gas/spore clouds & arcane/energy orbs
      this.cloudPool = [];
      const cloudG = new THREE.IcosahedronGeometry(1.0, 0);
      for (let i = 0; i < 48; i++) {
        const m = new THREE.Mesh(
          cloudG,
          new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.55, depthWrite: false })
        );
        m.visible = false;
        this.spellFxGroup.add(m);
        this.cloudPool.push(m);
      }

      // 6. Craggy boulders (14) & jagged stone spikes (16) (Boulder Toss, Avalanche Wave, Curse of the Mountain)
      this.boulderPool = [];
      const rockG = new THREE.DodecahedronGeometry(1.0, 0);
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(
          rockG,
          new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92, flatShading: true })
        );
        m.castShadow = true;
        m.visible = false;
        this.spellFxGroup.add(m);
        this.boulderPool.push(m);
      }
      this.spikePool = [];
      const spikeG = new THREE.ConeGeometry(0.55, 2.2, 5);
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(
          spikeG,
          new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, flatShading: true })
        );
        m.visible = false;
        this.spellFxGroup.add(m);
        this.spikePool.push(m);
      }

      // 7. Tapered cones for Entangling Roots, Thorns Aura briars, Fel Fire flames, Force of Nature saplings
      this.coneFxPool = [];
      const coneFxG = new THREE.ConeGeometry(0.32, 2.2, 4);
      coneFxG.translate(0, 1.1, 0);
      for (let i = 0; i < 40; i++) {
        const m = new THREE.Mesh(
          coneFxG,
          new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.85, depthWrite: false })
        );
        m.visible = false;
        this.spellFxGroup.add(m);
        this.coneFxPool.push(m);
      }

      // 8. Sweeping crescent slash waves / spinning glaives (Wild Slash, Putrid Strike, Rupture, Chaotic Attack, Glaive)
      this.slashPool = [];
      const slashG = new THREE.TorusGeometry(1.0, 0.11, 4, 14, Math.PI * 0.82);
      slashG.rotateX(Math.PI / 2);
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(
          slashG,
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
        );
        m.visible = false;
        this.spellFxGroup.add(m);
        this.slashPool.push(m);
      }

      // Dedicated pre-allocated 9-class Player Skill VFX pools (never steal from boss telegraph/VFX pools)
      this.playerFxGroup = new THREE.Group();
      this.scene.add(this.playerFxGroup);

      const pOrbG = new THREE.SphereGeometry(0.32, 6, 6);
      this.pOrbPool = [];
      for (let i = 0; i < 42; i++) {
        const m = new THREE.Mesh(pOrbG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }));
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pOrbPool.push(m);
      }

      this.pArrowPool = [];
      for (let i = 0; i < 36; i++) {
        const g = new THREE.Group();
        const shaftMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.8 });
        const tipMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 });
        const shaft = new THREE.Mesh(aShaftG, shaftMat);
        const tip = new THREE.Mesh(aTipG, tipMat);
        tip.position.y = 1.1;
        const fletch = new THREE.Mesh(aFletchG, tipMat);
        fletch.position.y = -0.85;
        g.add(shaft, tip, fletch);
        g.visible = false;
        this.playerFxGroup.add(g);
        this.pArrowPool.push({ g, shaftMat, tipMat });
      }

      this.pBoltPool = [];
      for (let i = 0; i < 24; i++) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
        const m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.8 }));
        m.frustumCulled = false;
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pBoltPool.push(m);
      }

      this.pSlashPool = [];
      for (let i = 0; i < 36; i++) {
        const m = new THREE.Mesh(
          slashG,
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
        );
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pSlashPool.push(m);
      }

      const pRingG = new THREE.RingGeometry(0.72, 1.0, 24);
      this.pRingPool = [];
      for (let i = 0; i < 44; i++) {
        const m = new THREE.Mesh(
          pRingG,
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pRingPool.push(m);
      }

      const pDiscG = new THREE.CircleGeometry(1.0, 24);
      this.pDiscPool = [];
      for (let i = 0; i < 24; i++) {
        const m = new THREE.Mesh(
          pDiscG,
          new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pDiscPool.push(m);
      }

      const pPilG = new THREE.CylinderGeometry(0.55, 0.75, 11, 10, 1, true);
      this.pPillarPool = [];
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(
          pPilG,
          new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
        );
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pPillarPool.push(m);
      }

      const pBubG = new THREE.IcosahedronGeometry(1.25, 1);
      this.pBubblePool = [];
      for (let i = 0; i < 20; i++) {
        const m = new THREE.Mesh(
          pBubG,
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28, wireframe: false, depthWrite: false })
        );
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pBubblePool.push(m);
      }

      this.pLinePool = [];
      for (let i = 0; i < 32; i++) {
        const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        const m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.65 }));
        m.frustumCulled = false;
        m.visible = false;
        this.playerFxGroup.add(m);
        this.pLinePool.push(m);
      }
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
        const oc = this.overviewCenter || { x: 0, z: 0 };
        this.camera.position.set(oc.x, d * 0.86, oc.z + d);
        this.controls.target.set(oc.x, 0, oc.z);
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

      // 1. Ambient animation (braziers, wisps, cavern crystals)
      if (this.hyjalEnvGroup.visible) {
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
      } else {
        for (let i = 0; i < this.cavernBraziers.length; i++) {
          const br = this.cavernBraziers[i];
          const flick = 0.9 + Math.sin(this.elapsedAnim * 4 + i * 1.7) * 0.12;
          br.flame.rotation.y = this.elapsedAnim * 1.2 + i;
          br.light.intensity = 1.9 * flick;
        }
        this.cavernWisps.rotation.y = this.elapsedAnim * 0.03;
      }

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
        if (this.stormBossId != null && a.id === this.stormBossId && leap) {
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
          m.auraHalo.visible = !!s.lightningAura;
          if (m.auraHalo.visible) {
            const p = 1 + Math.sin(this.elapsedAnim * 8) * 0.08;
            m.auraHalo.scale.set(p, p, 1);
          }
          // Boss animations: wing flapping, arcane rune spin, Metamorphosis, yeti/spider/crystal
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
          if (m.kind === 'arcane') {
            if (m.bodyGroup.userData.runeCircle) m.bodyGroup.userData.runeCircle.rotation.y = this.elapsedAnim * 0.85;
            if (m.bodyGroup.userData.orb) m.bodyGroup.userData.orb.rotation.y = this.elapsedAnim * 2.4;
          } else if (m.kind === 'treant' && m.bodyGroup.userData.orb) {
            const pOrb = 1 + Math.sin(this.elapsedAnim * 4.5) * 0.16;
            m.bodyGroup.userData.orb.scale.setScalar(pOrb);
            m.bodyGroup.userData.orb.rotation.y = this.elapsedAnim * 1.8;
          } else if (m.kind === 'archer' && m.bodyGroup.userData.nockedArrow) {
            const isCharged = !!(s.cast && s.cast.active && s.cast.name === 'Charged Shot');
            m.bodyGroup.userData.nockedArrow.visible = !s.shielded && !s.dead;
            m.bodyGroup.userData.nockedArrow.scale.setScalar(isCharged ? 1.45 : 1.0);
            if (m.bodyGroup.userData.nockedTipMat) {
              m.bodyGroup.userData.nockedTipMat.color.setHex(isCharged ? 0xff4d6d : 0xe879f9);
            }
          } else if (m.kind === 'fungal' || m.kind === 'golem' || m.kind === 'yeti') {
            const isCast = !!(s.cast && s.cast.active);
            const sway = Math.sin(this.elapsedAnim * (isCast ? 7.5 : 2.2)) * (isCast ? 0.34 : 0.08);
            if (m.bodyGroup.userData.leftArm) m.bodyGroup.userData.leftArm.rotation.x = isCast ? -0.45 + sway : sway;
            if (m.bodyGroup.userData.rightArm) m.bodyGroup.userData.rightArm.rotation.x = isCast ? -0.45 - sway : -sway;
          } else if (m.kind === 'spider' && m.bodyGroup.userData.spiderLegs) {
            for (const leg of m.bodyGroup.userData.spiderLegs) {
              leg.group.rotation.z = Math.sin(this.elapsedAnim * 7.0 + leg.idx * 1.3 + (leg.side < 0 ? Math.PI : 0)) * 0.12;
            }
          } else if (m.kind === 'crystal' || m.kind === 'well') {
            if (m.bodyGroup.userData.shards) {
              m.bodyGroup.userData.shards.rotation.y = this.elapsedAnim * (m.kind === 'well' ? 1.5 : 1.8);
            }
            if (m.bodyGroup.userData.runeCircle) {
              m.bodyGroup.userData.runeCircle.rotation.y = -this.elapsedAnim * 0.9;
            }
            const isCast = !!(s.cast && s.cast.active);
            const sway = Math.sin(this.elapsedAnim * (isCast ? 7.0 : 2.0)) * (isCast ? 0.38 : 0.08);
            if (m.bodyGroup.userData.leftArm) m.bodyGroup.userData.leftArm.rotation.x = isCast ? -0.5 + sway : sway;
            if (m.bodyGroup.userData.rightArm) m.bodyGroup.userData.rightArm.rotation.x = isCast ? -0.5 - sway : -sway;
          } else if (m.kind === 'furbolg') {
            if (m.bodyGroup.userData.orb) {
              const pOrb = 1 + Math.sin(this.elapsedAnim * 5.2) * 0.2;
              m.bodyGroup.userData.orb.scale.setScalar(pOrb);
              m.bodyGroup.userData.orb.rotation.y = this.elapsedAnim * 2.4;
            }
            const isCast = !!(s.cast && s.cast.active);
            const sway = Math.sin(this.elapsedAnim * (isCast ? 7.2 : 2.2)) * (isCast ? 0.36 : 0.09);
            if (m.bodyGroup.userData.leftArm) m.bodyGroup.userData.leftArm.rotation.x = isCast ? -0.42 + sway : sway;
            if (m.bodyGroup.userData.rightArm) m.bodyGroup.userData.rightArm.rotation.x = isCast ? -0.42 - sway : -sway;
          } else if (m.kind === 'fel') {
            const isMeta = !!(state.activeBossAuras && state.activeBossAuras.some((ba) => ba[2] === a.id && ba[3] === 'Metamorphosis'));
            if (m.bodyGroup.userData.metaGroup) {
              m.bodyGroup.userData.metaGroup.visible = isMeta && !s.dead;
              if (isMeta) {
                const mf = Math.sin(this.elapsedAnim * 6.2) * 0.36;
                if (m.bodyGroup.userData.metaLeftWing) m.bodyGroup.userData.metaLeftWing.rotation.z = -mf;
                if (m.bodyGroup.userData.metaRightWing) m.bodyGroup.userData.metaRightWing.rotation.z = mf;
              }
            }
            const targetScale = isMeta ? 1.22 : 1.0;
            m.bodyGroup.scale.setScalar(targetScale);
            const gSway = Math.sin(this.elapsedAnim * (isMeta ? 5.5 : 3.0)) * 0.25;
            if (m.bodyGroup.userData.leftGlaive) m.bodyGroup.userData.leftGlaive.rotation.x = gSway;
            if (m.bodyGroup.userData.rightGlaive) m.bodyGroup.userData.rightGlaive.rotation.x = -gSway;
          }
          // Collapse boss only when dead (kill or mid-fight council boss death)
          if (s.dead) {
            m.bodyGroup.rotation.x = Math.PI / 2.2;
            m.bodyGroup.position.y = -1.2;
          } else {
            m.bodyGroup.rotation.x = 0;
            if (!m.isStorm) m.bodyGroup.position.y = Math.sin(this.elapsedAnim * 2.0 + a.id) * 0.08;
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

      const bossBusy = this.opts.telegraphs && ((state.activeTelegraphs && state.activeTelegraphs.length > 0) || !!state.activeChargedShot);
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
          beam.material.opacity = bossBusy ? (isFriendly ? 0.36 : 0.28) : (isFriendly ? 0.56 : 0.46);
          this._placeBeam(beam, ps.renderX, 1.25, ps.renderZ, ts.renderX, ts.isBoss ? 2.4 + ts.renderY : 1.25, ts.renderZ, bossBusy ? 0.072 : 0.09);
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
        const bs = state.actors.get(cs.srcId != null ? cs.srcId : this.archerBossId);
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

      // 6. Render pooled timed VFX, FFXIV-style coaching telegraphs & 9-class player skill VFX
      this._resetSpellPools();
      this._renderVFX(state);
      this._renderTelegraphs(state);
      this._hideUnusedSpellPools();
      this._renderPlayerVFX(state);

      // 7. Camera controls (WASD pan + follow + OrbitControls)
      this._updateCamera(state, dt);

      // 8. Render WebGL + 2D screen overlay
      this.renderer.render(this.scene, this.camera);
      this._renderOverlay2D(state);
    }

    _resetSpellPools() {
      this._fx = { pi: 0, bi: 0, ai: 0, mi: 0, cli: 0, rki: 0, spi: 0, cfi: 0, sli: 0 };
    }

    _hideUnusedSpellPools() {
      const f = this._fx;
      for (let i = f.pi; i < this.pillarPool.length; i++) this.pillarPool[i].g.visible = false;
      for (let i = f.bi; i < this.boltPool.length; i++) this.boltPool[i].visible = false;
      for (let i = f.ai; i < this.arrowPool.length; i++) this.arrowPool[i].g.visible = false;
      for (let i = f.mi; i < this.mushroomPool.length; i++) this.mushroomPool[i].g.visible = false;
      for (let i = f.cli; i < this.cloudPool.length; i++) this.cloudPool[i].visible = false;
      for (let i = f.rki; i < this.boulderPool.length; i++) this.boulderPool[i].visible = false;
      for (let i = f.spi; i < this.spikePool.length; i++) this.spikePool[i].visible = false;
      for (let i = f.cfi; i < this.coneFxPool.length; i++) this.coneFxPool[i].visible = false;
      for (let i = f.sli; i < this.slashPool.length; i++) this.slashPool[i].visible = false;
    }

    _putPillar(x, z, r, outCol, inCol, op) {
      if (this._fx.pi >= this.pillarPool.length) return;
      const p = this.pillarPool[this._fx.pi++];
      p.g.visible = true;
      p.g.position.set(x, 13, z);
      p.g.scale.set(r, 1, r);
      p.outer.material.color.setHex(outCol);
      p.outer.material.opacity = op * 0.6;
      p.inner.material.color.setHex(inCol);
      p.inner.material.opacity = op;
    }

    _putBolt(x0, y0, z0, x1, y1, z1, jitter, col, op, seedPhase = 0) {
      if (this._fx.bi >= this.boltPool.length) return;
      const m = this.boltPool[this._fx.bi++];
      m.visible = true;
      const arr = m.geometry.attributes.position.array;
      const steps = 5;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const env = i === 0 || i === steps ? 0 : Math.sin(u * Math.PI);
        const w = this.elapsedAnim * 24 + seedPhase + i * 2.3;
        arr[i * 3] = x0 + (x1 - x0) * u + Math.sin(w) * jitter * env;
        arr[i * 3 + 1] = y0 + (y1 - y0) * u + Math.cos(w * 1.37) * jitter * 0.65 * env;
        arr[i * 3 + 2] = z0 + (z1 - z0) * u + Math.sin(w * 1.71 + 1.1) * jitter * env;
      }
      m.geometry.attributes.position.needsUpdate = true;
      m.material.color.setHex(col);
      m.material.opacity = op;
    }

    _putArrow(x0, y0, z0, x1, y1, z1, scale, shaftCol, tipCol, op) {
      if (this._fx.ai >= this.arrowPool.length) return;
      this._vA.set(x0, y0, z0);
      this._vB.set(x1, y1, z1);
      this._vDir.subVectors(this._vB, this._vA);
      const len = this._vDir.length();
      if (len < 0.05) return;
      const a = this.arrowPool[this._fx.ai++];
      a.g.visible = true;
      a.g.position.copy(this._vB);
      a.g.scale.setScalar(scale);
      a.g.quaternion.setFromUnitVectors(this._vUp, this._vDir.divideScalar(len));
      a.shaftMat.color.setHex(shaftCol);
      a.shaftMat.opacity = op;
      a.tipMat.color.setHex(tipCol);
      a.tipMat.opacity = op;
    }

    _putMushroom(x, z, scale, capCol = 0x9333ea) {
      if (this._fx.mi >= this.mushroomPool.length) return;
      const m = this.mushroomPool[this._fx.mi++];
      m.g.visible = true;
      m.g.position.set(x, 0, z);
      m.g.scale.setScalar(scale);
      m.capMat.color.setHex(capCol);
    }

    _putCloud(x, y, z, r, col, op) {
      if (this._fx.cli >= this.cloudPool.length) return;
      const m = this.cloudPool[this._fx.cli++];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.setScalar(r);
      m.material.color.setHex(col);
      m.material.opacity = op;
    }

    _putBoulder(x, y, z, r, rot) {
      if (this._fx.rki >= this.boulderPool.length) return;
      const m = this.boulderPool[this._fx.rki++];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.setScalar(r);
      m.rotation.set(rot, rot * 1.4, rot * 0.7);
    }

    _putSpike(x, y, z, sx, sy, rz, rx, col = 0x57534e) {
      if (this._fx.spi >= this.spikePool.length) return;
      const m = this.spikePool[this._fx.spi++];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sx);
      m.rotation.set(rx, 0, rz);
      m.material.color.setHex(col);
    }

    _putConeFx(x, y, z, rx, ry, rz, sx, sy, col, op) {
      if (this._fx.cfi >= this.coneFxPool.length) return;
      const m = this.coneFxPool[this._fx.cfi++];
      m.visible = true;
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.scale.set(sx, sy, sx);
      m.material.color.setHex(col);
      m.material.opacity = op;
    }

    _putSlash(x, y, z, rx, ry, rz, r, col, op) {
      if (this._fx.sli >= this.slashPool.length) return;
      const m = this.slashPool[this._fx.sli++];
      m.visible = true;
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.scale.setScalar(r);
      m.material.color.setHex(col);
      m.material.opacity = op;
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
      const abTable = this.data.ab;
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
        const [vt, kind, sid, tid, vx, vz, aidx] = v;
        const age = t - vt;
        const ss = state.actors.get(sid);
        const ts = state.actors.get(tid);
        const abName = aidx != null ? (abTable[aidx] || '') : '';

        if (kind === 1 && ss && ts && age <= 0.42) {
          // Boss Shoot: real flying silver-gold 3D arrow + faint trail
          const u = age / 0.42;
          const x = ss.renderX + (ts.renderX - ss.renderX) * u;
          const z = ss.renderZ + (ts.renderZ - ss.renderZ) * u;
          const y = 3.8 + (1.6 - 3.8) * u;
          this._putArrow(ss.renderX, 3.8, ss.renderZ, x, y, z, 1.0, 0xe2e8f0, 0xfef08a, 1 - u * 0.35);
          putLine(ss.renderX, 3.8, ss.renderZ, x, y, z, 0xfef08a, (1 - u) * 0.45);
        } else if (kind === 3 && ss && ts && age <= 0.78) {
          // Charged Shot: blazing oversized crimson-gold 3D sniper arrow + shockwaves
          const u = age / 0.78;
          const flyU = Math.min(1, u / 0.28);
          const ax = ss.renderX + (ts.renderX - ss.renderX) * flyU;
          const az = ss.renderZ + (ts.renderZ - ss.renderZ) * flyU;
          const ay = 3.8 + (1.5 - 3.8) * flyU;
          this._putArrow(ss.renderX, 3.8, ss.renderZ, ax, ay, az, 1.85, 0xfef08a, 0xff1e42, 1 - u * 0.6);
          putLine(ss.renderX, 3.8, ss.renderZ, ts.renderX, 1.5, ts.renderZ, 0xff4d6d, 1 - u);
          putRing(ts.renderX, ts.renderZ, 1.5 + u * 6.5, 0xff4d6d, 1 - u);
          putDisc(ts.renderX, ts.renderZ, 1.2 + u * 4.5, 0xffd166, (1 - u) * 0.42);
        } else if (kind === 4 && age <= 2.4) {
          // Rain of Arrows: 12 real 3D silver-cyan feathered arrows falling into the 7 yd pool
          const u = age / 2.4;
          const fade = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
          putDisc(vx, vz, 6.4, 0x64dfdf, fade * 0.26);
          putRing(vx, vz, 6.8, 0x99f6e4, fade * 0.75);
          for (let k = 0; k < 12; k++) {
            const ang = k * 0.5236 + Math.floor(age * 2.5) * 0.4;
            const rr = 1.1 + (k % 3) * 1.95;
            const ax = vx + Math.cos(ang) * rr;
            const az = vz + Math.sin(ang) * rr;
            const fall = ((age * 3.2 + k * 0.19) % 1);
            const ay = fall < 0.72 ? 15 * (1 - fall / 0.72) : 0.1;
            this._putArrow(ax + 2.6, ay + 11.5, az + 2.6, ax, ay, az, 0.82, 0xcbd5e1, 0x64dfdf, fade * 0.9);
          }
        } else if (kind === 5 && age <= 1.2) {
          // Storm Leap: 6 jagged radial 3D blue-white lightning bolts + shockwave
          const u = age / 1.2;
          putRing(vx, vz, 2.0 + u * 10.5, 0x4cc9f0, 1 - u);
          putDisc(vx, vz, 2.0 + u * 7.5, 0x38bdf8, (1 - u) * 0.34);
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + vt;
            const len = 3.0 + u * 6.5;
            this._putBolt(vx, 1.8, vz, vx + Math.cos(ang) * len, 0.35, vz + Math.sin(ang) * len, 1.15, k % 2 === 0 ? 0xffffff : 0x7dd3fc, 1 - u, k * 1.7);
          }
        } else if (kind === 6 && ss && ts && age <= 0.55) {
          // Suppress legacy generic player orb when upgraded 9-class VFX system is active
          if (state.activePlayerCasts || this.opts.playerVfxMode === 'off') continue;
          const u = age / 0.55;
          const col = CLASS_COLORS[ss.cls] || 0xffffff;
          const x = ss.renderX + (ts.renderX - ss.renderX) * u;
          const z = ss.renderZ + (ts.renderZ - ss.renderZ) * u;
          const y = 1.7 + (3.2 - 1.7) * u + Math.sin(u * Math.PI) * 0.6;
          putOrb(x, y, z, 0.85, col, 1 - u * 0.3);
        } else if (kind === 7 && ss && ts && age <= 0.55) {
          // Suppress legacy generic heal line when upgraded 9-class VFX system is active
          if (state.activePlayerCasts || this.opts.playerVfxMode === 'off') continue;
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
        } else if (kind === 9 && age <= 1.25) {
          // Ruination: dark crimson-purple ground pulse + shadow lightning
          const u = age / 1.25;
          putDisc(vx, vz, 3.0 + u * 18, 0x581c87, (1 - u) * 0.22);
          putRing(vx, vz, 3.0 + u * 24, 0xbe123c, (1 - u) * 0.75);
          for (let k = 0; k < 4; k++) {
            const ang = (k / 4) * Math.PI * 2 + vt;
            const r = 4 + u * 16;
            this._putBolt(vx, 3.2, vz, vx + Math.cos(ang) * r, 0.3, vz + Math.sin(ang) * r, 1.4, 0xe879f9, 1 - u, k * 2.1);
          }
        } else if (kind === 10 && ts && age <= 0.72) {
          // Rupture: 3 parallel crimson talon-rake slash arcs across tank
          const u = age / 0.72;
          for (let k = -1; k <= 1; k++) {
            this._putSlash(ts.renderX + k * 0.45, 1.6 + k * 0.3, ts.renderZ, 0.55, (ss ? Math.PI / 2 + ss.facing : 0) + u * 1.4, 0.4, 1.85, 0xef4444, 1 - u);
          }
          putRing(ts.renderX, ts.renderZ, 1.2 + u * 2.8, 0xff595e, 1 - u);
        } else if (kind >= 11 && kind <= 15 && age <= 1.35) {
          // Specific recognisable 3D boss skill effects
          const u = age / 1.35;
          const fade = 1 - u;
          if (abName === "Heaven's Wrath") {
            // Massive celestial cyan-gold vertical sky pillar + 4 sky-lightning bolts
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 3.8 * (1 - u * 0.35), 0x38bdf8, 0xfef08a, fade * 0.85);
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + vt;
              this._putBolt(bx + Math.cos(ang) * 2.2, 22, bz + Math.sin(ang) * 2.2, bx + Math.cos(ang) * 14 * u, 0.3, bz + Math.sin(ang) * 14 * u, 1.8, k % 2 === 0 ? 0x7dd3fc : 0xfef08a, fade, k);
            }
          } else if (abName === 'Entangling Roots') {
            const rx = ts ? ts.renderX : vx, rz = ts ? ts.renderZ : vz;
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + 0.3;
              this._putConeFx(rx + Math.cos(ang) * 0.9, 0, rz + Math.sin(ang) * 0.9, 0.35, -ang, 0, 1.0, 1.1, k % 2 === 0 ? 0x15803d : 0x65a30d, fade);
            }
          } else if (abName === 'Force of Nature') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 2.0 + u * 8.0, 0x34d399, fade * 0.8);
            for (let k = 0; k < 3; k++) {
              const ang = (k / 3) * Math.PI * 2 + vt;
              this._putConeFx(bx + Math.cos(ang) * 4.5, 0, bz + Math.sin(ang) * 4.5, 0, 0, 0, 1.8, 1.45 * Math.min(1, u * 3), 0x22c55e, fade);
            }
          } else if (abName === 'Wild Slash') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.2, 2.2, bz + Math.sin(-bf) * 3.2, 0.15, Math.PI / 2 + bf + (u - 0.5) * 1.3, 0.15, 5.2, 0x34d399, fade);
          } else if (abName === 'Spore Explosion') {
            // 6 billowing chartreuse & violet spore cloud puffs
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 1.0 + u * 5.8;
              this._putCloud(vx + Math.cos(ang) * rr, 1.0 + u * 4.5 + (k % 2) * 0.9, vz + Math.sin(ang) * rr, 1.2 + u * 1.4, k % 2 === 0 ? 0xa3e635 : 0xa855f7, fade * 0.65);
            }
          } else if (abName === 'Rotting Breath') {
            // 9 billowing toxic plague clouds fanning along the 12 yd frontal cone
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            for (let k = 0; k < 9; k++) {
              const fan = ((k % 3) - 1) * 0.36;
              const ang = -bf + fan;
              const dist = 2.4 + (k / 8) * 10.5 * Math.min(1, u * 1.6);
              this._putCloud(bx + Math.cos(ang) * dist, 1.8 + u * 2.2 + (k % 3) * 0.5, bz + Math.sin(ang) * dist, 1.0 + (k / 8) * 1.5, k % 2 === 0 ? 0x84cc16 : 0x4d7c0f, fade * 0.62);
            }
          } else if (abName === 'Mycosis') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putMushroom(bx + 2.2, bz + 2.2, 0.9 + u * 0.4, 0x7e22ce);
            this._putCloud(bx, 3.2 + u * 2.5, bz, 2.2 + u * 2.0, 0xa3e635, fade * 0.45);
          } else if (abName === 'Putrid Strike') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putSlash(tx, 2.0, tz, 0.85, (ss ? Math.PI / 2 + ss.facing : 0), 0.7, 2.8, 0xef4444, fade);
            this._putCloud(tx, 1.5 + u * 1.8, tz, 1.4, 0x84cc16, fade * 0.55);
          } else if (abName === 'Boulder Toss') {
            // 5 outward-flying shattered granite chunks on impact
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + vt;
              const rr = 0.8 + u * 5.2;
              const ry = Math.max(0.4, 4 * u * (1 - u) * 3.8);
              this._putBoulder(vx + Math.cos(ang) * rr, ry, vz + Math.sin(ang) * rr, 0.65 * fade + 0.15, age * 5 + k);
            }
          } else if (abName === 'Avalanche Wave') {
            // 10 jagged stone spikes erupting around the expanding shockwave
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const wr = 3.0 + u * 28.0;
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * Math.PI * 2 + vt * 0.5;
              this._putSpike(bx + Math.cos(ang) * wr, 0.8 * fade, bz + Math.sin(ang) * wr, 1.1, 1.4 * fade + 0.2, 0.15, 0, 0x78716c);
            }
          } else if (abName === 'Arcane Bloom') {
            // 6 flying arcane crystal bursts across the 8 yd circle
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 1.2 + u * 6.5;
              this._putCloud(vx + Math.cos(ang) * rr, 1.2 + u * 3.0, vz + Math.sin(ang) * rr, 0.9 * fade + 0.3, k % 2 === 0 ? 0xd946ef : 0x67e8f9, fade * 0.72);
            }
          } else if (abName === 'Phasic Rend') {
            // 3 vertical magenta-violet dimensional rift pillars
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            for (let k = 0; k < 3; k++) {
              const ang = (k / 3) * Math.PI * 2 + vt;
              this._putPillar(bx + Math.cos(ang) * 5.0, bz + Math.sin(ang) * 5.0, 1.35 * fade + 0.3, 0xc084fc, 0xf5d0fe, fade * 0.75);
            }
          } else if (abName === 'Fel Fire' || abName === 'Fel Kindling') {
            // 5 flickering neon-green 3D fel-flame tongues
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + age * 2.0;
              const rr = k === 0 ? 0 : 2.2 + (k % 2) * 1.4;
              const fl = 0.8 + Math.sin(this.elapsedAnim * 14 + k) * 0.3;
              this._putConeFx(vx + Math.cos(ang) * rr, 0, vz + Math.sin(ang) * rr, 0, ang, 0, 1.4, 1.5 * fl * fade + 0.3, k % 2 === 0 ? 0x22c55e : 0x86efac, fade * 0.88);
            }
          } else if (abName === 'Chaotic Attack' || abName === 'Chaos Brand') {
            // Crossed X-shaped fel-green + fiery orange warglaive slash arcs
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 2.8, 2.2, bz + Math.sin(-bf) * 2.8, 0.5, Math.PI / 2 + bf, 0.55, 4.4, 0x4ade80, fade);
            this._putSlash(bx + Math.cos(-bf) * 2.8, 2.2, bz + Math.sin(-bf) * 2.8, 0.5, Math.PI / 2 + bf, -0.55, 4.4, 0xf97316, fade);
          } else if (abName === 'Curse of the Mountain') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            for (let k = 0; k < 3; k++) {
              const ang = (k / 3) * Math.PI * 2;
              this._putSpike(tx + Math.cos(ang) * 1.3, 0.6 * fade, tz + Math.sin(ang) * 1.3, 0.7, 1.0 * fade + 0.2, 0.25, 0, 0x7e22ce);
            }
          } else if (abName === 'Glaive') {
            // Spinning horizontal 3-bladed silver-violet moonglaive
            const gx = ts ? ts.renderX : vx, gz = ts ? ts.renderZ : vz;
            this._putSlash(gx, 1.8, gz, 0, this.elapsedAnim * 12, 0, 2.4, 0xc084fc, fade);
            this._putSlash(gx, 1.8, gz, 0, this.elapsedAnim * 12 + Math.PI, 0, 2.4, 0xe2e8f0, fade);
          } else if (abName === 'Poison Spear') {
            const px = ts ? ts.renderX : vx, pz = ts ? ts.renderZ : vz;
            this._putArrow(px + 3, 9.0 * (1 - Math.min(1, u * 2.2)) + 0.5, pz + 3, px, 0.4, pz, 1.45, 0x4ade80, 0xa3e635, fade);
            this._putCloud(px, 1.2 + u * 1.5, pz, 1.8 * u + 0.5, 0x22c55e, fade * 0.55);
          } else if (abName === 'Blizzard') {
            // Falling 3D frost-cyan ice shards + swirling freezing mist in 8 yd disc
            putDisc(vx, vz, 7.6, 0x38bdf8, fade * 0.2);
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2 + vt * 0.7;
              const rr = 1.5 + (k % 3) * 2.1;
              const sx = vx + Math.cos(ang) * rr, sz = vz + Math.sin(ang) * rr;
              const fall = ((age * 2.6 + k * 0.23) % 1);
              const sy = fall < 0.75 ? 12 * (1 - fall / 0.75) : 0.1;
              this._putArrow(sx + 1.4, sy + 9.0, sz + 1.4, sx, sy, sz, 0.85, 0xbae6fd, 0x38bdf8, fade * 0.9);
            }
            this._putCloud(vx, 1.3 + u * 1.2, vz, 2.2, 0x7dd3fc, fade * 0.35);
          } else if (abName === 'Stalagmite Upheaval') {
            // 6 jagged pale-blue ice stalagmites erupting inside 6.5 yd circle
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = k === 0 ? 0.5 : 2.6 + (k % 2) * 1.8;
              this._putSpike(tx + Math.cos(ang) * rr, 0.7 * Math.min(1, u * 3) * fade, tz + Math.sin(ang) * rr, 1.05, 1.75 * fade + 0.3, (k % 2 - 0.5) * 0.22, 0, k % 2 === 0 ? 0x7dd3fc : 0x94a3b8);
            }
          } else if (abName === 'Rime Slam' || abName === 'Furious Smash') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.4, 2.0, bz + Math.sin(-bf) * 3.4, 0.2, Math.PI / 2 + bf + (u - 0.5) * 1.1, 0.1, 5.4, abName === 'Rime Slam' ? 0x38bdf8 : 0xf97316, fade);
            this._putCloud(bx + Math.cos(-bf) * 4.0, 1.6 + u * 1.5, bz + Math.sin(-bf) * 4.0, 1.6 + u, abName === 'Rime Slam' ? 0xbae6fd : 0xfb923c, fade * 0.48);
          } else if (abName === 'Snowlder Toss') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + vt;
              const rr = 0.8 + u * 4.8;
              const ry = Math.max(0.35, 4 * u * (1 - u) * 3.2);
              this._putBoulder(tx + Math.cos(ang) * rr, ry, tz + Math.sin(ang) * rr, 0.65 * fade + 0.15, age * 5 + k);
            }
          } else if (abName === 'Frigid Squall' || abName === 'Snowdrift') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 2.5 + u * 24, 0x67e8f9, fade * 0.78);
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + age * 2.5;
              this._putPillar(bx + Math.cos(ang) * (4 + u * 12), bz + Math.sin(ang) * (4 + u * 12), 0.9 * fade + 0.25, 0x38bdf8, 0xe0f2fe, fade * 0.55);
            }
          } else if (abName === 'Ruinous Blight') {
            // Toxic violet-green blight clouds + necrotic lightning arcs across raid
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putDisc(bx, bz, 3.0 + u * 18, 0x6b21a8, fade * 0.22);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 3.0 + u * 14.0;
              this._putCloud(bx + Math.cos(ang) * rr, 1.5 + u * 2.4, bz + Math.sin(ang) * rr, 1.5 + u, k % 2 === 0 ? 0x9333ea : 0x84cc16, fade * 0.52);
            }
          } else if (abName === 'Dreadful Pierce') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(tx, 2.0, tz, 0.7, Math.PI / 2 + bf, 0.45, 3.2, 0xc084fc, fade);
            this._putSlash(tx, 2.0, tz, 0.7, Math.PI / 2 + bf, -0.45, 3.2, 0xef4444, fade);
          } else if (abName === 'Fixate') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putLine(bx, 2.5, bz, tx, 1.6, tz, 0xf87171, fade);
            putRing(tx, tz, 1.8 + Math.sin(age * 10) * 0.4, 0xff4d6d, fade);
          } else if (abName === 'Coiled Gallows') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putPillar(tx, tz, 1.5, 0xe879f9, 0xf8fafc, fade * 0.72);
            putRing(tx, tz, 4.5 * (1 - u * 0.3), 0xc084fc, fade);
          } else if (abName === 'Geode Pulse' || abName === 'Amethyst Expulsion' || abName === 'Amethyst Attunement') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const wr = 3.0 + u * (abName === 'Amethyst Attunement' ? 8.0 : 25.0);
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * Math.PI * 2 + vt * 0.6;
              this._putSpike(bx + Math.cos(ang) * wr, 0.85 * fade, bz + Math.sin(ang) * wr, 1.0, 1.8 * fade + 0.25, 0.12, 0, k % 2 === 0 ? 0xa855f7 : 0xe879f9);
            }
            if (abName === 'Amethyst Attunement') {
              this._putPillar(bx, bz, 2.2, 0xa855f7, 0xf5d0fe, fade * 0.75);
            }
          } else if (abName === 'Crystal Breaker') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.6, 2.2, bz + Math.sin(-bf) * 3.6, 0.2, Math.PI / 2 + bf, 0.2, 6.2, 0xd946ef, fade);
            for (let k = 0; k < 4; k++) {
              const ang = -bf + (k - 1.5) * 0.35;
              this._putSpike(bx + Math.cos(ang) * (2.5 + u * 6.5), 0.7 * fade, bz + Math.sin(ang) * (2.5 + u * 6.5), 0.85, 1.4 * fade + 0.2, 0.2, 0, 0xc084fc);
            }
          } else if (abName === 'Unstable Amethyst') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.6 + u * 5.2, 0xd946ef, fade);
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + vt;
              this._putSpike(tx + Math.cos(ang) * (1.2 + u * 4.0), 0.7 * fade, tz + Math.sin(ang) * (1.2 + u * 4.0), 0.8, 1.5 * fade + 0.2, 0.25, 0, 0xa855f7);
            }
          } else if (abName === 'Chain Lightning') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putBolt(bx, 4.4, bz, tx, 1.8, tz, 1.25, 0x7dd3fc, fade, vt);
            for (let k = 0; k < 3; k++) {
              const ang = (k / 3) * Math.PI * 2 + vt;
              this._putBolt(tx, 1.8, tz, tx + Math.cos(ang) * (2.5 + u * 4.5), 1.4, tz + Math.sin(ang) * (2.5 + u * 4.5), 0.9, 0xe0f2fe, fade * 0.85, k + vt);
            }
          } else if (abName === 'Flame Nova') {
            putRing(vx, vz, 1.8 + u * 6.8, 0xf97316, fade);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 1.6 + u * 5.6;
              this._putConeFx(vx + Math.cos(ang) * rr, 0, vz + Math.sin(ang) * rr, 0, ang, 0, 1.25, 1.75 * fade + 0.25, k % 2 === 0 ? 0xf97316 : 0xfacc15, fade * 0.9);
            }
          } else if (abName === 'Crushing Waters') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putPillar(tx, tz, 1.8 * (1 - u * 0.25), 0x0ea5e9, 0xbae6fd, fade * 0.65);
            this._putCloud(tx, 1.8 + u * 1.4, tz, 1.4 + u, 0x38bdf8, fade * 0.45);
          } else if (abName === 'Summon Totem' || abName === 'Furious Assault' || abName === 'Call of the Earth' || abName === 'Totemic Resurgence') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const colMap = { 'Summon Totem': 0xa855f7, 'Furious Assault': 0x38bdf8, 'Call of the Earth': 0xf59e0b, 'Totemic Resurgence': 0xc084fc };
            this._putPillar(bx, bz, 1.6 + u * 1.2, colMap[abName], 0xffffff, fade * 0.65);
            if (abName === 'Call of the Earth') {
              for (let k = 0; k < 5; k++) {
                const ang = (k / 5) * Math.PI * 2 + vt;
                this._putSpike(bx + Math.cos(ang) * (3.0 + u * 4.5), 0.75 * fade, bz + Math.sin(ang) * (3.0 + u * 4.5), 0.9, 1.5 * fade + 0.2, 0.18, 0, 0x78716c);
              }
            }
          } else if (abName === 'Merciless Flood') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 28.0, 0x2dd4bf, fade * 0.85);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 3.0 + u * 18.0;
              this._putPillar(bx + Math.cos(ang) * rr, bz + Math.sin(ang) * rr, 1.15 * fade + 0.25, 0x0d9488, 0x99f6e4, fade * 0.55);
            }
          } else if (abName === 'Power Overwhelming') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 2.2 + u * 1.8, 0xf43f5e, 0xfef08a, fade * 0.78);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putBolt(bx, 4.2, bz, bx + Math.cos(ang) * (4.0 + u * 18.0), 1.0, bz + Math.sin(ang) * (4.0 + u * 18.0), 1.4, k % 2 === 0 ? 0xf43f5e : 0x2dd4bf, fade, k + vt);
            }
          } else if (abName === 'Hydraulic Press') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(tx, 2.2, tz, 0.25, Math.PI / 2 + bf, 0.1, 3.8, 0x38bdf8, fade);
            this._putSlash(tx, 1.3, tz, 0.25, Math.PI / 2 + bf + Math.PI, -0.1, 3.4, 0x2dd4bf, fade);
            this._putCloud(tx, 1.6 + u * 1.2, tz, 1.5 + u, 0x67e8f9, fade * 0.45);
          } else if (abName === 'Violent Swell') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putPillar(tx, tz, 2.1 * (1 - u * 0.3), 0x06b6d4, 0xe0f2fe, fade * 0.75);
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + vt;
              this._putCloud(tx + Math.cos(ang) * (1.5 + u * 4.8), 1.2 + u * 2.5, tz + Math.sin(ang) * (1.5 + u * 4.8), 1.1, 0x67e8f9, fade * 0.55);
            }
          } else if (abName === 'Summon Tears' || abName === 'Fel Drenched') {
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + vt;
              const rr = 1.4 + u * 3.8;
              this._putCloud(vx + Math.cos(ang) * rr, 1.0 + u * 1.8, vz + Math.sin(ang) * rr, 1.0, 0x4ade80, fade * 0.55);
              this._putConeFx(vx + Math.cos(ang) * rr, 0, vz + Math.sin(ang) * rr, 0, ang, 0, 0.85, 1.2 * fade + 0.2, 0x22c55e, fade * 0.8);
            }
          } else if (abName === 'Gruesome Wail') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 26.0, 0x2dd4bf, fade * 0.85);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putCloud(bx + Math.cos(ang) * (2.5 + u * 16.0), 1.6 + u * 1.4, bz + Math.sin(ang) * (2.5 + u * 16.0), 1.2, 0x5eead4, fade * 0.52);
            }
          } else if (abName === 'Writhing Agony') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.4 + u * 4.8, 0x4ade80, fade * 0.82);
            this._putCloud(tx, 1.4 + u * 1.2, tz, 1.15, 0x0f766e, fade * 0.52);
          } else if (abName === 'Mournful Blow') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.2, 2.2, bz + Math.sin(-bf) * 3.2, 0.25, Math.PI / 2 + bf, 0.15, 5.8, 0x2dd4bf, fade);
          } else if (abName === 'Beseech the Mists' || abName === 'Renewing Fog') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 2.0 + u * 1.6, abName === 'Renewing Fog' ? 0x84cc16 : 0x38bdf8, 0xccfbf1, fade * 0.62);
          } else if (abName === 'Boiling Scream') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 27.0, 0xf97316, fade * 0.88);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              const rr = 2.6 + u * 16.0;
              this._putCloud(bx + Math.cos(ang) * rr, 1.5 + u * 2.0, bz + Math.sin(ang) * rr, 1.25, k % 2 === 0 ? 0xf97316 : 0xfef08a, fade * 0.55);
            }
          } else if (abName === 'Rotting Spit' || abName === 'Reeking Miasma') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const col = abName === 'Rotting Spit' ? 0x84cc16 : 0xa855f7;
            putRing(tx, tz, 1.4 + u * 5.2, col, fade * 0.82);
            this._putCloud(tx, 1.3 + u * 1.3, tz, 1.25, col, fade * 0.52);
          } else if (abName === 'Vicious Bite') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(tx, 2.1, tz, 0.25, Math.PI / 2 + bf, 0.25, 4.2, 0xef4444, fade);
            this._putSlash(tx, 1.4, tz, 0.25, Math.PI / 2 + bf, -0.25, 3.8, 0xf97316, fade);
          } else if (abName === 'Unstable Possession') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 2.1 + u * 1.5, 0xfb7185, 0xfef08a, fade * 0.72);
          } else if (abName === 'Shrouding Bolt' && ss && ts) {
            this._putBolt(ss.renderX, 4.4, ss.renderZ, ts.renderX, 1.8, ts.renderZ, 1.65, 0xef4444, fade, vt);
            putRing(ts.renderX, ts.renderZ, 1.4 + u * 5.5, 0xa855f7, fade * 0.88);
          } else if (abName === 'Haunt') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 27.0, 0xa855f7, fade * 0.88);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putBolt(bx, 4.0, bz, bx + Math.cos(ang) * (4.0 + u * 16.0), 1.4, bz + Math.sin(ang) * (4.0 + u * 16.0), 1.15, k % 2 === 0 ? 0xc084fc : 0x67e8f9, fade * 0.75, k + vt);
            }
          } else if (abName === 'Shadow Vent' || abName === 'Tortured Mind') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const col = abName === 'Shadow Vent' ? 0xc084fc : 0x38bdf8;
            this._putPillar(tx, tz, 1.6 * (1 - u * 0.35), col, 0xe9d5ff, fade * 0.72);
          } else if (abName === 'Soul Tether' || abName === 'Aura of Fear') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 1.8 + u * 1.4, 0x67e8f9, 0xd8b4fe, fade * 0.6);
          } else if (abName === 'Lunar Cascade') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 29.0, 0x60a5fa, fade * 0.9);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putPillar(bx + Math.cos(ang) * (3.5 + u * 18.0), bz + Math.sin(ang) * (3.5 + u * 18.0), 1.15 * fade + 0.25, 0x38bdf8, 0xe0f2fe, fade * 0.62);
            }
          } else if (abName === 'Starfall') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putPillar(tx, tz, 1.85 * (1 - u * 0.25), 0x38bdf8, 0xfef08a, fade * 0.8);
            putRing(tx, tz, 1.4 + u * 6.0, 0x93c5fd, fade * 0.85);
          } else if (abName === 'Lunar Mark' || abName === 'Umbral Mark' || abName === 'Lunar Expulsion' || abName === 'Umbral Expulsion') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const isUmbral = abName.startsWith('Umbral');
            putRing(tx, tz, 1.5 + u * 5.8, isUmbral ? 0xa855f7 : 0x93c5fd, fade * 0.86);
            this._putCloud(tx, 1.6 + u * 1.4, tz, 1.15, isUmbral ? 0x7e22ce : 0x60a5fa, fade * 0.55);
          } else if (abName === 'Collapsing Star' || abName === 'Singularity' || abName === 'Gravity Well') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const col = abName === 'Collapsing Star' ? 0xf59e0b : 0x7e22ce;
            this._putPillar(tx, tz, 2.0 * (1 - u * 0.3), col, 0xe9d5ff, fade * 0.72);
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + vt * 2.2;
              this._putSpike(tx + Math.cos(ang) * (1.2 + (1 - u) * 4.5), 0.7 * fade, tz + Math.sin(ang) * (1.2 + (1 - u) * 4.5), 0.7, 1.4 * fade + 0.2, 0.2, 0, col);
            }
          } else if (abName === 'Lunar Fire' || abName === 'Lunar Venting') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            this._putPillar(tx, tz, 1.6 * (1 - u * 0.25), 0xef4444, 0xfef08a, fade * 0.75);
          } else if (abName === 'Astral Bulwark') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 2.4, 0x93c5fd, 0xfde68a, fade * 0.55);
          } else if (abName === 'Debilitate') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.4 + u * 5.0, 0xa855f7, fade * 0.82);
            this._putCloud(tx, 1.6 + u * 1.1, tz, 1.05, 0x7e22ce, fade * 0.5);
          } else if (abName === 'Lunar Rage') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 27.0, 0x38bdf8, fade * 0.88);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putPillar(bx + Math.cos(ang) * (3.0 + u * 16.0), bz + Math.sin(ang) * (3.0 + u * 16.0), 1.05 * fade + 0.2, 0x38bdf8, 0xe0f2fe, fade * 0.58);
            }
          } else if (abName === 'Lucent Beam' && ss && ts) {
            this._putBolt(ss.renderX, 4.2, ss.renderZ, ts.renderX, 1.8, ts.renderZ, 1.45, 0x67e8f9, fade, vt);
            putRing(ts.renderX, ts.renderZ, 1.3 + u * 4.5, 0x38bdf8, fade * 0.82);
          } else if (abName === 'Strength of the Moon' || abName === 'Berserk') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const col = abName === 'Berserk' ? 0xef4444 : 0x93c5fd;
            this._putPillar(bx, bz, 2.0 + u * 1.4, col, 0xfef08a, fade * 0.65);
          } else if (abName === 'Passion Nova') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 26.0, 0xec4899, fade * 0.9);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putCloud(bx + Math.cos(ang) * (2.5 + u * 16.0), 1.5 + u * 1.8, bz + Math.sin(ang) * (2.5 + u * 16.0), 1.2, k % 2 === 0 ? 0xf472b6 : 0xf43f5e, fade * 0.56);
            }
          } else if (abName === 'Ravish') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.4, 2.3, bz + Math.sin(-bf) * 3.4, 0.25, Math.PI / 2 + bf, 0.22, 6.2, 0xf43f5e, fade);
            this._putSlash(bx + Math.cos(-bf) * 3.4, 1.5, bz + Math.sin(-bf) * 3.4, 0.25, Math.PI / 2 + bf, -0.22, 5.4, 0xec4899, fade * 0.85);
          } else if (abName === 'Out With a Bang') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.6 + u * 6.0, 0xf97316, fade * 0.9);
            this._putPillar(tx, tz, 1.9 * (1 - u * 0.3), 0xf97316, 0xfef08a, fade * 0.72);
          } else if (abName === 'Wicked Discharge') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.4 + u * 5.0, 0xa855f7, fade * 0.84);
            this._putCloud(tx, 1.5 + u * 1.2, tz, 1.15, 0x7e22ce, fade * 0.52);
          } else if (abName === 'Primal Attraction' || abName === 'Love Crazed') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            this._putPillar(bx, bz, 2.0 + u * 1.5, 0xf472b6, 0xfbcfe8, fade * 0.65);
          } else if (abName === 'Arcane Orb') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.8 + u * 8.0, 0x38bdf8, fade * 0.9);
            this._putPillar(tx, tz, 1.55 * (1 - u * 0.25), 0x818cf8, 0x67e8f9, fade * 0.65);
            this._putCloud(tx, 2.0 + u * 1.0, tz, 1.65, 0x38bdf8, fade * 0.52);
          } else if (abName === 'Runic Tempest') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 26.0, 0x818cf8, fade * 0.9);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt * 1.2;
              this._putPillar(bx + Math.cos(ang) * (3.0 + u * 15.0), bz + Math.sin(ang) * (3.0 + u * 15.0), 1.0 * fade + 0.2, 0x818cf8, 0x67e8f9, fade * 0.58);
            }
          } else if (abName === 'Arcane Cascade' || abName === 'Overflowing Mana') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const col = abName === 'Arcane Cascade' ? 0xc084fc : 0x67e8f9;
            putRing(tx, tz, 1.5 + u * 6.5, col, fade * 0.85);
            this._putCloud(tx, 1.6 + u * 1.2, tz, 1.25, col, fade * 0.5);
          } else if (abName === 'Inexorable Advance') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            this._putSlash(bx + Math.cos(-bf) * 3.8, 2.4, bz + Math.sin(-bf) * 3.8, 0.22, Math.PI / 2 + bf, 0.18, 6.8, 0xf472b6, fade);
            this._putSlash(bx + Math.cos(-bf) * 3.8, 1.5, bz + Math.sin(-bf) * 3.8, 0.22, Math.PI / 2 + bf, -0.18, 6.0, 0x818cf8, fade * 0.86);
          } else if (abName === 'Time Stop' || abName === 'Open Portal') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const col = abName === 'Time Stop' ? 0xfbbf24 : 0xa78bfa;
            putRing(bx, bz, 2.5 + u * (abName === 'Time Stop' ? 28.0 : 9.0), col, fade * 0.9);
            this._putPillar(bx, bz, 2.3 * (1 - u * 0.2), col, 0xe0e7ff, fade * 0.72);
          } else if (abName === 'Shadow Barrage') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            if (ss && ts) {
              this._putBolt(bx, 3.8, bz, ts.renderX, 1.8, ts.renderZ, 1.55, 0xef4444, fade, vt);
            }
            this._putSlash(bx + Math.cos(-bf) * 4.5, 2.5, bz + Math.sin(-bf) * 4.5, 0.25, Math.PI / 2 + bf, 0.2, 7.6, 0xef4444, fade);
            this._putSlash(bx + Math.cos(-bf) * 4.5, 1.6, bz + Math.sin(-bf) * 4.5, 0.25, Math.PI / 2 + bf, -0.2, 6.8, 0xa855f7, fade * 0.88);
            this._putCloud(bx + Math.cos(-bf) * 6.0, 1.8, bz + Math.sin(-bf) * 6.0, 1.4, 0x4c1d95, fade * 0.55);
          } else if (abName === 'Mark of the Raven') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            putRing(tx, tz, 1.5 + u * 6.0, 0xa855f7, fade * 0.88);
            this._putPillar(tx, tz, 1.75 * (1 - u * 0.25), 0x7e22ce, 0xe879f9, fade * 0.68);
          } else if (abName === 'Fan of Knives') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 1.8 + u * 8.5, 0xf97316, fade * 0.88);
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2 + u * 0.4;
              const d0 = 1.6 + u * 3.0, d1 = d0 + 4.8;
              this._putArrow(bx + Math.cos(ang) * d0, 1.9, bz + Math.sin(ang) * d0, bx + Math.cos(ang) * d1, 1.7, bz + Math.sin(ang) * d1, 1.0, 0xf97316, 0xfef08a, fade);
            }
          } else if (abName === 'Shadow Strike' || abName === 'Forceful Kick') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            const bf = ss ? ss.facing : 0;
            const col = abName === 'Shadow Strike' ? 0xf43f5e : 0xfbbf24;
            this._putSlash(bx + Math.cos(-bf) * 3.4, 2.2, bz + Math.sin(-bf) * 3.4, 0.24, Math.PI / 2 + bf, 0.2, 6.0, col, fade);
          } else if (abName === 'Enveloping Shadows') {
            const bx = ss ? ss.renderX : vx, bz = ss ? ss.renderZ : vz;
            putRing(bx, bz, 3.0 + u * 29.0, 0x9333ea, fade * 0.9);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + vt;
              this._putCloud(bx + Math.cos(ang) * (3.0 + u * 18.0), 1.8 + u * 1.6, bz + Math.sin(ang) * (3.0 + u * 18.0), 1.75, 0x3b0764, fade * 0.58);
            }
          } else if (abName === 'Shadow Pool' || abName === 'Blink') {
            const tx = ts ? ts.renderX : vx, tz = ts ? ts.renderZ : vz;
            const col = abName === 'Shadow Pool' ? 0xc084fc : 0x38bdf8;
            putRing(tx, tz, 1.4 + u * 6.0, col, fade * 0.84);
            putDisc(tx, tz, 1.2 + u * 5.2, col, fade * 0.28);
            this._putCloud(tx, 1.2 + u * 1.4, tz, 1.35, 0x4c1d95, fade * 0.52);
          } else {
            const cols = { 11: 0xf59e0b, 12: 0x34d399, 13: 0xa3e635, 14: 0xc084fc, 15: 0xff595e };
            const maxR = kind === 13 ? 4.8 : (kind === 11 ? 9.5 : 6.8);
            putRing(vx, vz, 1.5 + u * maxR, cols[kind], fade * 0.85);
            putDisc(vx, vz, 1.2 + u * (maxR * 0.75), cols[kind], fade * 0.22);
          }
        }
      }

      // Ricochet: visible glowing dark-violet Black Arrow sequentially bouncing across chain targets
      for (const rc of state.activeRicochet) {
        const [rt, targets] = rc;
        const age = t - rt;
        if (age < 0 || age > 1.15) continue;
        const fade = 1 - age / 1.15;
        const bs = state.actors.get(this.archerBossId);
        const pts = [];
        if (bs) pts.push({ x: bs.renderX, y: 3.6, z: bs.renderZ });
        for (const tid of targets) {
          const ts = state.actors.get(tid);
          if (ts) pts.push({ x: ts.renderX, y: 1.8, z: ts.renderZ });
        }
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          putLine(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, 0xc77dff, fade * 0.92);
          putRing(p1.x, p1.z, 1.4, 0xc77dff, fade * 0.78);
        }
        if (pts.length >= 2) {
          const segs = pts.length - 1;
          const posF = Math.min(segs - 0.001, (age / 0.85) * segs);
          const si = Math.floor(posF);
          const su = posF - si;
          const a = pts[si], b = pts[si + 1];
          const cx = a.x + (b.x - a.x) * su;
          const cy = a.y + (b.y - a.y) * su + Math.sin(su * Math.PI) * 1.4;
          const cz = a.z + (b.z - a.z) * su;
          this._putArrow(a.x, a.y, a.z, cx, cy, cz, 1.25, 0x3b0764, 0xe879f9, fade);
        }
      }

      hideAll();
    }

    _renderTelegraphs(state) {
      let ci = 0, coi = 0, li = 0, wi = 0, wri = 0, bai = 0, sti = 0, sbi = 0;
      this._activeZoneLabels = [];
      this._gotHitIds = new Set();
      this._bossSkillTargets2D = new Map();
      const markedTargets = new Set();
      const inDanger = new Set();
      const t = state.t;

      const hideAll = () => {
        for (; ci < this.teleCircles.length; ci++) this.teleCircles[ci].g.visible = false;
        for (; coi < this.teleCones.length; coi++) this.teleCones[coi].g.visible = false;
        for (; li < this.teleLines.length; li++) this.teleLines[li].g.visible = false;
        for (; wi < this.teleWaves.length; wi++) this.teleWaves[wi].g.visible = false;
        for (; wri < this.warnRings.length; wri++) this.warnRings[wri].visible = false;
        for (; bai < this.bossAuraPool.length; bai++) this.bossAuraPool[bai].g.visible = false;
        for (; sti < this.bossSkillTargets.length; sti++) this.bossSkillTargets[sti].g.visible = false;
        for (; sbi < this.bossSkillBeams.length; sbi++) this.bossSkillBeams[sbi].visible = false;
      };

      const markSkillTarget = (playerId, colHex, colCss, abName, charging, prog, fade, remSec, srcState) => {
        if (playerId == null || playerId <= 0) return;
        const ps = state.actors.get(playerId);
        if (!ps || ps.isBoss || ps.dead) return;
        if (markedTargets.has(playerId)) return;
        markedTargets.add(playerId);
        const urgentFlash = charging && remSec <= 0.35 && (Math.floor(this.elapsedAnim * 18) % 2 === 0);
        const dispHex = urgentFlash ? 0xffffff : colHex;

        if (sti < this.bossSkillTargets.length) {
          const st = this.bossSkillTargets[sti++];
          st.g.visible = true;
          st.g.position.set(ps.renderX, 0, ps.renderZ);
          const pulse = 1.0 + Math.sin(this.elapsedAnim * 16 + playerId) * 0.12;
          st.ring.scale.set(pulse, pulse, 1);
          st.ring.material.color.setHex(dispHex);
          st.ring.material.opacity = fade * 0.96;
          st.cross.rotation.z = this.elapsedAnim * 2.4 + playerId;
          st.cross.material.color.setHex(dispHex);
          st.cross.material.opacity = fade * 0.92;
          st.beacon.material.color.setHex(colHex);
          st.beacon.material.opacity = (charging ? (0.26 + prog * 0.28) : 0.32) * fade;
          st.arrow.position.y = 5.4 + Math.sin(this.elapsedAnim * 12 + playerId) * 0.45;
          st.arrow.rotation.y = this.elapsedAnim * 2.6 + playerId;
          st.arrow.material.color.setHex(dispHex);
          st.arrow.material.opacity = fade * 0.98;
        }

        if (srcState && !srcState.dead && sbi < this.bossSkillBeams.length) {
          const dx = ps.renderX - srcState.renderX;
          const dz = ps.renderZ - srcState.renderZ;
          if (Math.hypot(dx, dz) > 1.5) {
            const beam = this.bossSkillBeams[sbi++];
            beam.material.color.setHex(dispHex);
            beam.material.opacity = fade * (charging ? 0.88 : 0.65);
            this._placeBeam(
              beam,
              srcState.renderX, 3.6 + (srcState.renderY || 0), srcState.renderZ,
              ps.renderX, 2.0, ps.renderZ,
              charging ? (0.24 + prog * 0.11) : 0.20
            );
          }
        }

        this._bossSkillTargets2D.set(playerId, {
          abName,
          color: colCss,
          rem: Math.max(0, remSec),
          charging,
          isUrgent: charging && remSec <= 1.0,
        });
      };

      // Persistent boss aura rings (Lightning Aura, Thorns Aura, Prismatic Aegis, Metamorphosis) + Elune's Grace moonbeam
      if (this.opts.telegraphs) {
        for (const bid of this.bossIds) {
          const bs = state.actors.get(bid);
          if (bs && bs.shielded && !bs.dead) {
            this._putPillar(bs.renderX, bs.renderZ, 2.2, 0xe2e8f0, 0xf8fafc, 0.24);
          }
        }
        if (state.activeLeap && this.stormBossId != null && this.bossSet.has(this.stormBossId)) {
          const leap = state.activeLeap;
          const bs = state.actors.get(this.stormBossId);
          if (bs) this._putBolt(leap[2], 3.5, leap[3], bs.renderX, bs.renderY + 2.5, bs.renderZ, 1.1, 0x7dd3fc, 0.9, 1.0);
        }
      }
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
            for (let k = 0; k < 4; k++) {
              const ang = this.elapsedAnim * 2.2 + (k * Math.PI) / 2;
              this._putCloud(bs.renderX + Math.cos(ang) * (rad * 0.75), 3.6 + Math.sin(ang * 2) * 0.6, bs.renderZ + Math.sin(ang) * (rad * 0.75), 0.52, k % 2 === 0 ? 0xe879f9 : 0x67e8f9, 0.85);
            }
          } else if (name === 'Lightning Aura') {
            for (let k = 0; k < 5; k++) {
              const ang = (k / 5) * Math.PI * 2 + this.elapsedAnim * 1.7;
              this._putBolt(bs.renderX, 3.6, bs.renderZ, bs.renderX + Math.cos(ang) * rad, 0.45, bs.renderZ + Math.sin(ang) * rad, 0.95, k % 2 === 0 ? 0x38bdf8 : 0xe0f2fe, 0.75, k * 1.3);
            }
          } else if (name === 'Thorns Aura') {
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * Math.PI * 2 + this.elapsedAnim * 0.25;
              this._putConeFx(bs.renderX + Math.cos(ang) * rad, 0, bs.renderZ + Math.sin(ang) * rad, 0.55, -ang + Math.PI / 2, 0, 0.75, 0.65, k % 2 === 0 ? 0x4ade80 : 0x854d0e, 0.85);
            }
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
        this._tfx = { ci, coi, li, wi, sti, sbi };
        hideAll();
        return;
      }

      // Highlight Charged Shot target explicitly even if telegraph list doesn't duplicate it
      if (state.activeChargedShot) {
        const cs = state.activeChargedShot;
        const cSrc = state.actors.get(cs.srcId != null ? cs.srcId : this.archerBossId);
        const cProg = Math.max(0.04, Math.min(1, (t - cs.tStart) / Math.max(0.1, cs.tEnd - cs.tStart)));
        markSkillTarget(cs.tgtId, 0xff2a4b, '#ff2a4b', 'Charged Shot', true, cProg, 1, cs.tEnd - t, cSrc);
      }

      const playersList = this.data.actors.filter((a) => !a.isBoss);
      const actorByIdLocal = new Map(this.data.actors.map((x) => [x.id, x]));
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
        const remSec = Math.max(0, th - t);

        // Follow target slightly during cast if single-target AoE (like Rain of Arrows/Boulder Toss)
        const ss = sid > 0 ? state.actors.get(sid) : null;
        const ts = tid > 0 ? state.actors.get(tid) : null;
        const tMeta = tid > 0 ? actorByIdLocal.get(tid) : null;
        const tgtShort = (ts && !ts.isBoss && tMeta) ? tMeta.name.split(' ')[0] : '';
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
          item.g.position.set(x, 0.13, z);
          item.base.scale.set(rad, 1, rad);
          item.base.material.color.setHex(colHex);
          item.base.material.opacity = fade * (charging ? 0.24 : 0.16);
          item.inner.scale.set(rad * prog, 1, rad * prog);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.72 : (charging ? 0.30 + prog * 0.34 : 0.22));
          item.outer.scale.set(rad, 1, rad);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * (charging ? 0.98 : 0.76);
          item.wall.scale.set(rad, charging ? (0.9 + prog * 1.15) : (1.5 * fade + 0.2), rad);
          item.wall.material.color.setHex(colHex);
          item.wall.material.opacity = fade * (charging ? 0.36 : 0.24);
          item.center.scale.set(Math.max(1, rad * 0.22), 1, Math.max(1, rad * 0.22));
          item.center.material.color.setHex(flash ? 0xffffff : colHex);
          item.center.material.opacity = fade * (charging ? 0.92 : 0.55);

          if (charging) {
            if (abName === 'Spore Explosion') {
              const pulse = 0.55 + prog * 0.9 + Math.sin(this.elapsedAnim * 16) * 0.08;
              this._putMushroom(x, z, pulse, 0x9333ea);
            } else if (abName === 'Boulder Toss' || abName === 'Snowlder Toss') {
              const thrower = state.actors.get(sid > 0 ? sid : (abName === 'Boulder Toss' ? this.golemBossId : this.yetiBossId));
              const sx = thrower ? thrower.renderX : x;
              const sz = thrower ? thrower.renderZ : (z - 14);
              const rx = sx + (x - sx) * prog;
              const rz = sz + (z - sz) * prog;
              const ry = 5.2 * (1 - prog) + 4 * prog * (1 - prog) * 11.0 + 0.5;
              this._putBoulder(rx, ry, rz, 0.95, prog * 8.5);
            } else if (abName === 'Arcane Bloom' || abName === 'Unstable Amethyst') {
              this._putCloud(x, 2.2, z, 0.6 + prog * 1.15, abName === 'Unstable Amethyst' ? 0xa855f7 : 0xd946ef, 0.68);
            }
            for (const p of playersList) {
              const ps = state.actors.get(p.id);
              if (ps && !ps.dead && Math.hypot(ps.renderX - x, ps.renderZ - z) <= rad) inDanger.add(p.id);
            }
          }
          if (tid > 0 && ts && !ts.isBoss) {
            markSkillTarget(tid, colHex, colCss, abName, charging, prog, fade, remSec, ss);
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 9 && abName !== 'Spore Explosion') {
            const tgtPart = tgtShort ? ` → ${tgtShort}` : '';
            this._activeZoneLabels.push({
              x, y: 0.45, z,
              text: charging ? `${abName}${tgtPart} · ${rad}yd · ${remSec.toFixed(1)}s` : `${abName}${tgtPart}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: !charging && hitIds.length ? '#f87171' : colCss,
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 1) {
          // 90-deg frontal cone with razor-sharp radial edges & curved 3D wall
          if (coi >= this.teleCones.length) continue;
          const item = this.teleCones[coi++];
          item.g.visible = true;
          item.g.position.set(bx, 0.14, bz);
          item.g.rotation.y = Math.PI / 2 + bf;
          item.base.scale.set(rad, 1, rad);
          item.base.material.color.setHex(colHex);
          item.base.material.opacity = fade * 0.26;
          item.inner.scale.set(rad * prog, 1, rad * prog);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.72 : (charging ? 0.30 + prog * 0.32 : 0.24));
          item.outer.scale.set(rad, 1, rad);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * 0.98;
          item.edgeL.scale.set(1, 1, rad);
          item.edgeR.scale.set(1, 1, rad);
          item.edgeL.material.color.setHex(colHex);
          item.edgeL.material.opacity = fade * 0.98;
          item.wall.scale.set(rad, 1.35 * (charging ? (0.65 + prog * 0.55) : fade + 0.15), rad);
          item.wall.material.color.setHex(colHex);
          item.wall.material.opacity = fade * (charging ? 0.36 : 0.22);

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
          if (tid > 0 && ts && !ts.isBoss) {
            markSkillTarget(tid, colHex, colCss, abName, charging, prog, fade, remSec, ss);
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 9) {
            const tgtPart = tgtShort ? ` → ${tgtShort}` : '';
            this._activeZoneLabels.push({
              x: bx + Math.cos(-bf) * (rad * 0.6), y: 0.45, z: bz + Math.sin(-bf) * (rad * 0.6),
              text: charging ? `${abName}${tgtPart} · ${rad}yd cone · ${remSec.toFixed(1)}s` : `${abName}${tgtPart}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: !charging && hitIds.length ? '#f87171' : colCss,
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 2 && ss && ts) {
          // Ground sniper line with glowing rails + elevated 3D laser beam (e.g. Charged Shot)
          if (li >= this.teleLines.length) continue;
          const dx = ts.renderX - bx, dz = ts.renderZ - bz;
          const len = Math.hypot(dx, dz);
          if (len < 0.5) continue;
          const item = this.teleLines[li++];
          item.g.visible = true;
          item.g.position.set((bx + ts.renderX) / 2, 0.15, (bz + ts.renderZ) / 2);
          item.g.rotation.y = Math.atan2(dx, dz);
          item.outer.scale.set(1, 1, len);
          item.outer.material.color.setHex(colHex);
          item.outer.material.opacity = fade * 0.34;
          item.inner.scale.set(Math.max(0.45, 1.0 - prog * 0.35), 1, len * prog);
          item.inner.material.color.setHex(colHex);
          item.inner.material.opacity = fade * (flash ? 0.9 : 0.62);
          item.railL.scale.set(1, 1, len);
          item.railR.scale.set(1, 1, len);
          item.railL.material.color.setHex(flash ? 0xffffff : colHex);
          item.railL.material.opacity = fade * 0.98;
          item.beam.scale.set(1, 1, len);
          item.beam.material.color.setHex(flash ? 0xffffff : (charging && remSec <= 0.8 ? 0xffd166 : colHex));
          item.beam.material.opacity = fade * (charging ? 0.72 + prog * 0.2 : 0.5);
          if (charging) {
            inDanger.add(tid);
            if (abName === 'Charged Shot') {
              this._putCloud(bx + Math.sin(Math.atan2(dx, dz)) * 1.6, 3.85, bz + Math.cos(Math.atan2(dx, dz)) * 1.6, 0.38 + prog * 0.85, prog > 0.78 ? 0xff1e42 : 0xffd166, 0.72);
            }
          }
          if (tid > 0 && !ts.isBoss) {
            markSkillTarget(tid, colHex, colCss, abName, charging, prog, fade, remSec, ss);
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 9 && len >= 6) {
            const tgtPart = tgtShort ? ` → ${tgtShort}` : '';
            this._activeZoneLabels.push({
              x: (bx + ts.renderX) / 2, y: 0.55, z: (bz + ts.renderZ) / 2,
              text: charging ? `${abName}${tgtPart} · ${remSec.toFixed(1)}s` : `${abName}${tgtPart}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
              color: '#f87171',
              isHit: !charging && hitIds.length > 0,
            });
          }
        } else if (shape === 3) {
          // Expanding raid-wide wave with 3D vertical energy wall & max-reach boundary ring
          if (wi >= this.teleWaves.length) continue;
          const item = this.teleWaves[wi++];
          item.g.visible = true;
          item.g.position.set(bx, 0.14, bz);
          const curR = Math.max(1.5, charging ? rad * prog : rad * (0.3 + (1 - fade) * 0.9));
          item.ring.scale.set(curR, 1, curR);
          item.ring.material.color.setHex(colHex);
          item.ring.material.opacity = fade * (charging ? 0.92 : 0.72);
          item.wall.scale.set(curR, charging ? (1.2 + prog * 1.8) : (2.2 * fade + 0.25), curR);
          item.wall.material.color.setHex(colHex);
          item.wall.material.opacity = fade * (charging ? 0.34 : 0.22);
          item.boundary.scale.set(rad, 1, rad);
          item.boundary.material.color.setHex(colHex);
          item.boundary.material.opacity = fade * 0.44;
          if (charging && abName === "Heaven's Wrath") {
            this._putPillar(bx, bz, 0.75 + prog * 1.2, 0x38bdf8, 0xfef08a, 0.28 + prog * 0.22);
          } else if (charging && (abName === 'Geode Pulse' || abName === 'Amethyst Expulsion')) {
            this._putPillar(bx, bz, 0.9 + prog * 1.4, 0xa855f7, 0xf5d0fe, 0.26 + prog * 0.24);
          } else if (charging && abName === 'Frigid Squall') {
            this._putPillar(bx, bz, 0.9 + prog * 1.3, 0x38bdf8, 0xe0f2fe, 0.24 + prog * 0.22);
          } else if (charging && abName === 'Power Overwhelming') {
            this._putPillar(bx, bz, 1.0 + prog * 1.7, 0xf43f5e, 0xfef08a, 0.28 + prog * 0.26);
          } else if (charging && abName === 'Merciless Flood') {
            this._putPillar(bx, bz, 0.9 + prog * 1.5, 0x2dd4bf, 0x99f6e4, 0.24 + prog * 0.24);
          } else if (charging && abName === 'Totemic Resurgence') {
            this._putPillar(bx, bz, 0.9 + prog * 1.3, 0xc084fc, 0xf5d0fe, 0.24 + prog * 0.2);
          } else if (charging && abName === 'Boiling Scream') {
            this._putPillar(bx, bz, 1.0 + prog * 1.6, 0xf97316, 0xfef08a, 0.28 + prog * 0.24);
          } else if (charging && abName === 'Gruesome Wail') {
            this._putPillar(bx, bz, 0.9 + prog * 1.4, 0x2dd4bf, 0xccfbf1, 0.26 + prog * 0.22);
          } else if (charging && abName === 'Haunt') {
            this._putPillar(bx, bz, 1.0 + prog * 1.5, 0xa855f7, 0x67e8f9, 0.28 + prog * 0.24);
          } else if (charging && abName === 'Lunar Cascade') {
            this._putPillar(bx, bz, 1.0 + prog * 1.7, 0x60a5fa, 0xe0f2fe, 0.28 + prog * 0.26);
          } else if (charging && abName === 'Lunar Rage') {
            this._putPillar(bx, bz, 0.95 + prog * 1.6, 0x38bdf8, 0xfef08a, 0.28 + prog * 0.24);
          } else if (charging && abName === 'Passion Nova') {
            this._putPillar(bx, bz, 1.0 + prog * 1.7, 0xec4899, 0xfbcfe8, 0.28 + prog * 0.26);
          } else if (charging && abName === 'Runic Tempest') {
            this._putPillar(bx, bz, 1.0 + prog * 1.6, 0x818cf8, 0x67e8f9, 0.28 + prog * 0.26);
          } else if (charging && abName === 'Time Stop') {
            this._putPillar(bx, bz, 1.0 + prog * 1.8, 0xfbbf24, 0xfef08a, 0.3 + prog * 0.28);
          } else if (charging && abName === 'Enveloping Shadows') {
            this._putPillar(bx, bz, 1.0 + prog * 1.7, 0x9333ea, 0xd8b4fe, 0.28 + prog * 0.26);
          } else if (charging && abName === 'Shadow Barrage') {
            this._putPillar(bx, bz, 1.0 + prog * 1.7, 0xef4444, 0xe879f9, 0.3 + prog * 0.28);
          } else if (charging && abName === 'Arcane Orb') {
            this._putPillar(bx, bz, 0.9 + prog * 1.4, 0x38bdf8, 0xe0f2fe, 0.26 + prog * 0.24);
          }
          if (this.opts.zoneLabels && this._activeZoneLabels.length < 9) {
            this._activeZoneLabels.push({
              x: bx, y: 0.55, z: bz + Math.min(rad * 0.45, 12),
              text: charging ? `${abName} (RAID AoE) · ${remSec.toFixed(1)}s` : `${abName}${hitIds.length ? ` · ${hitIds.length} HIT` : ''}`,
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
            item.g.position.set(ps.renderX, 0.125, ps.renderZ);
            item.base.scale.set(rad, 1, rad);
            item.base.material.color.setHex(colHex);
            item.base.material.opacity = fade * 0.18;
            item.inner.scale.set(rad * prog, 1, rad * prog);
            item.inner.material.color.setHex(colHex);
            item.inner.material.opacity = fade * 0.22;
            item.outer.scale.set(rad, 1, rad);
            item.outer.material.color.setHex(colHex);
            item.outer.material.opacity = fade * 0.92;
            item.wall.scale.set(rad, 0.85, rad);
            item.wall.material.color.setHex(colHex);
            item.wall.material.opacity = fade * 0.22;
            item.center.scale.set(0.9, 1, 0.9);
            item.center.material.color.setHex(colHex);
            item.center.material.opacity = fade * 0.8;
            markSkillTarget(ptid, colHex, colCss, abName, charging, prog, fade, remSec, ss);
          }
          if (abName === 'Chain Lightning' && !charging && ss && targets.length > 0) {
            let lx = ss.renderX, ly = 4.2, lz = ss.renderZ;
            for (const ptid of targets.slice(0, 5)) {
              const ps = state.actors.get(ptid);
              if (!ps || ps.dead) continue;
              this._putBolt(lx, ly, lz, ps.renderX, 1.7, ps.renderZ, 0.95, 0x7dd3fc, fade, ptid);
              lx = ps.renderX; ly = 1.7; lz = ps.renderZ;
            }
          }
        }

        // Track real GOT HIT players right after impact
        if (!charging && t - th <= 1.35 && hitIds) {
          for (const pid of hitIds) this._gotHitIds.add(pid);
        }
      }

      // Visualise key active player debuffs in 3D (Entangling Roots vines, Mycosis mushroom/spores, Ruination shadow bolts)
      for (const p of playersList) {
        const ps = state.actors.get(p.id);
        if (!ps || ps.dead || !ps.auras || ps.auras.length === 0) continue;
        for (const au of ps.auras) {
          const nm = typeof au === 'string' ? au : au.name;
          if (nm === 'Entangling Roots') {
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + 0.4;
              this._putConeFx(ps.renderX + Math.cos(ang) * 0.85, 0, ps.renderZ + Math.sin(ang) * 0.85, 0.35, -ang, 0, 0.85, 0.95, k % 2 === 0 ? 0x15803d : 0x65a30d, 0.9);
            }
          } else if (nm === 'Mycosis') {
            const pSc = 0.48 + Math.sin(this.elapsedAnim * 6 + p.id) * 0.08;
            this._putMushroom(ps.renderX + 0.9, ps.renderZ + 0.7, pSc, 0x7e22ce);
            this._putCloud(ps.renderX, 2.2, ps.renderZ, 0.95, 0xa3e635, 0.38);
          } else if (nm === 'Ruination') {
            const ang = this.elapsedAnim * 3 + p.id;
            this._putBolt(ps.renderX, 1.8, ps.renderZ, ps.renderX + Math.cos(ang) * 1.8, 0.25, ps.renderZ + Math.sin(ang) * 1.8, 0.45, 0xe879f9, 0.85, p.id);
          } else if (nm === 'Unstable Amethyst') {
            this._putSpike(ps.renderX, 1.3, ps.renderZ, 0.45, 0.75, 0.2, 0, 0xd946ef);
          } else if (nm === 'Coiled Gallows') {
            this._putPillar(ps.renderX, ps.renderZ, 0.85, 0xe879f9, 0xf8fafc, 0.35);
          } else if (nm === 'Ruinous Blight') {
            this._putCloud(ps.renderX, 2.0, ps.renderZ, 0.8, 0x9333ea, 0.35);
          } else if (nm === 'Fixate') {
            const ang = this.elapsedAnim * 5 + p.id;
            this._putArrow(ps.renderX + Math.cos(ang) * 1.5, 2.8, ps.renderZ + Math.sin(ang) * 1.5, ps.renderX, 2.0, ps.renderZ, 0.65, 0xf87171, 0xff1e42, 0.9);
          } else if (nm === 'Crushing Waters') {
            this._putPillar(ps.renderX, ps.renderZ, 0.95, 0x0ea5e9, 0xbae6fd, 0.36);
          } else if (nm === 'Power Overwhelming') {
            const ang = this.elapsedAnim * 4 + p.id;
            this._putBolt(ps.renderX, 1.9, ps.renderZ, ps.renderX + Math.cos(ang) * 1.7, 0.4, ps.renderZ + Math.sin(ang) * 1.7, 0.45, 0xf43f5e, 0.85, p.id);
          }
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

      this._tfx = { ci, coi, li, wi, sti, sbi };
      hideAll();
    }

    _renderPlayerVFX(state) {
      let oi = 0, ai = 0, bi = 0, sli = 0, ri = 0, di = 0, pi = 0, bui = 0, li = 0;
      const hideAll = () => {
        for (; oi < this.pOrbPool.length; oi++) this.pOrbPool[oi].visible = false;
        for (; ai < this.pArrowPool.length; ai++) this.pArrowPool[ai].g.visible = false;
        for (; bi < this.pBoltPool.length; bi++) this.pBoltPool[bi].visible = false;
        for (; sli < this.pSlashPool.length; sli++) this.pSlashPool[sli].visible = false;
        for (; ri < this.pRingPool.length; ri++) this.pRingPool[ri].visible = false;
        for (; di < this.pDiscPool.length; di++) this.pDiscPool[di].visible = false;
        for (; pi < this.pPillarPool.length; pi++) this.pPillarPool[pi].visible = false;
        for (; bui < this.pBubblePool.length; bui++) this.pBubblePool[bui].visible = false;
        for (; li < this.pLinePool.length; li++) this.pLinePool[li].visible = false;
      };
      this._pfx = { oi: 0, ai: 0, bi: 0, sli: 0, ri: 0, di: 0, pi: 0, bui: 0, li: 0 };

      if (!this.opts.telegraphs || this.opts.playerVfxMode === 'off' || !state.activePlayerCasts) {
        hideAll();
        return;
      }

      const pOrb = (x, y, z, r, col, op) => {
        if (oi >= this.pOrbPool.length) return;
        const m = this.pOrbPool[oi++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.setScalar(r);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pArrow = (x0, y0, z0, x1, y1, z1, sc, shaftCol, tipCol, op) => {
        if (ai >= this.pArrowPool.length) return;
        this._vA.set(x0, y0, z0);
        this._vB.set(x1, y1, z1);
        this._vDir.subVectors(this._vB, this._vA);
        const len = this._vDir.length();
        if (len < 0.05) return;
        const a = this.pArrowPool[ai++];
        a.g.visible = true;
        a.g.position.copy(this._vB);
        a.g.scale.setScalar(sc);
        a.g.quaternion.setFromUnitVectors(this._vUp, this._vDir.divideScalar(len));
        a.shaftMat.color.setHex(shaftCol);
        a.shaftMat.opacity = op;
        a.tipMat.color.setHex(tipCol);
        a.tipMat.opacity = op;
      };
      const pBolt = (x0, y0, z0, x1, y1, z1, jitter, col, op, seed) => {
        if (bi >= this.pBoltPool.length) return;
        const m = this.pBoltPool[bi++];
        m.visible = true;
        const arr = m.geometry.attributes.position.array;
        for (let k = 0; k <= 5; k++) {
          const u = k / 5;
          const env = k === 0 || k === 5 ? 0 : Math.sin(u * Math.PI);
          const w = this.elapsedAnim * 26 + seed + k * 2.1;
          arr[k * 3] = x0 + (x1 - x0) * u + Math.sin(w) * jitter * env;
          arr[k * 3 + 1] = y0 + (y1 - y0) * u + Math.cos(w * 1.4) * jitter * 0.5 * env;
          arr[k * 3 + 2] = z0 + (z1 - z0) * u + Math.sin(w * 1.7 + 1.0) * jitter * env;
        }
        m.geometry.attributes.position.needsUpdate = true;
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pSlash = (x, y, z, rx, ry, rz, sc, col, op) => {
        if (sli >= this.pSlashPool.length) return;
        const m = this.pSlashPool[sli++];
        m.visible = true;
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, rz);
        m.scale.setScalar(sc);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pRing = (x, z, r, col, op, y = 0.08) => {
        if (ri >= this.pRingPool.length) return;
        const m = this.pRingPool[ri++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.set(r, r, 1);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pDisc = (x, z, r, col, op, y = 0.065) => {
        if (di >= this.pDiscPool.length) return;
        const m = this.pDiscPool[di++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.set(r, r, 1);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pPillar = (x, z, r, col, op, hScale = 1.0) => {
        if (pi >= this.pPillarPool.length) return;
        const m = this.pPillarPool[pi++];
        m.visible = true;
        m.position.set(x, 5.5 * hScale, z);
        m.scale.set(r, hScale, r);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pBubble = (x, y, z, sc, col, op) => {
        if (bui >= this.pBubblePool.length) return;
        const m = this.pBubblePool[bui++];
        m.visible = true;
        m.position.set(x, y, z);
        m.scale.setScalar(sc);
        m.material.color.setHex(col);
        m.material.opacity = op;
      };
      const pLine = (x0, y0, z0, x1, y1, z1, col, op) => {
        if (li >= this.pLinePool.length) return;
        const m = this.pLinePool[li++];
        m.visible = true;
        const arr = m.geometry.attributes.position.array;
        arr[0] = x0; arr[1] = y0; arr[2] = z0;
        arr[3] = x1; arr[4] = y1; arr[5] = z1;
        m.geometry.attributes.position.needsUpdate = true;
        m.material.color.setHex(col);
        m.material.opacity = op;
      };

      const t = state.t;
      const abTable = this.data.ab;
      const selOnly = this.opts.playerVfxMode === 'selected';

      for (const item of state.activePlayerCasts) {
        const [ts, te, sid, tid, abi, cls] = item;
        const isSel = sid === this.selectedId;
        if (selOnly && !isSel) continue;
        const ss = state.actors.get(sid);
        if (!ss || ss.dead) continue;
        const tsAct = (tid > 0 ? state.actors.get(tid) : null) || (ss.targetId != null && ss.targetId !== sid ? state.actors.get(ss.targetId) : null);
        const ab = abTable[abi] || '';
        const casting = t < te;
        const age = Math.max(0, t - te);
        const castProg = casting ? Math.max(0, Math.min(1, (t - ts) / Math.max(0.08, te - ts))) : 1;
        const uFast = Math.min(1, age / 0.78);
        const fade = casting ? 0.85 : Math.max(0, 1 - uFast);
        const opMul = isSel ? 1.0 : 0.56;
        const scMul = isSel ? 1.15 : 0.9;
        const sx = ss.renderX, sz = ss.renderZ;
        const tx = tsAct ? tsAct.renderX : sx;
        const tz = tsAct ? tsAct.renderZ : sz;
        const ty = tsAct && tsAct.isBoss ? 3.1 : 1.7;
        const dirAng = tsAct && (Math.hypot(tx - sx, tz - sz) > 0.2) ? Math.atan2(tx - sx, tz - sz) : (Math.PI / 2 + ss.facing);

        // Long-duration defensive / ground / totem spells (up to 4.2s)
        if (ab === 'Consecration' && !casting && age <= 4.2) {
          const cf = age < 0.25 ? age / 0.25 : Math.max(0, 1 - (age - 0.25) / 3.95);
          pDisc(sx, sz, 5.2, 0xfacc15, 0.2 * cf * opMul);
          pRing(sx, sz, 5.5, 0xfef08a, 0.65 * cf * opMul);
          continue;
        }
        if (ab === 'Power Word: Shield' && !casting && age <= 4.0) {
          const bf = Math.max(0, 1 - age / 4.0);
          pBubble(tx, 1.6, tz, 1.18 * scMul, 0xfef08a, (0.22 + 0.14 * bf) * opMul);
          continue;
        }
        if (ab === 'Ice Barrier' && !casting && age <= 4.0) {
          const bf = Math.max(0, 1 - age / 4.0);
          pBubble(sx, 1.6, sz, 1.2 * scMul, 0x38bdf8, (0.24 + 0.14 * bf) * opMul);
          continue;
        }
        if (ab === 'Holy Shield' && !casting && age <= 3.5) {
          const bf = Math.max(0, 1 - age / 3.5);
          pBubble(sx, 1.65, sz, 1.25 * scMul, 0xfbbf24, (0.2 + 0.12 * bf) * opMul);
          continue;
        }
        if (ab.endsWith('Totem') && !casting && age <= 4.0) {
          const tf = Math.max(0, 1 - age / 4.0);
          const col = ab.includes('Fire') || ab.includes('Searing') || ab.includes('Magma') ? 0xf97316 : (ab.includes('Healing') || ab.includes('Mana') ? 0x38bdf8 : 0x22c55e);
          pPillar(sx + 1.2, sz + 0.8, 0.34, col, 0.55 * tf * opMul, 0.26);
          pRing(sx + 1.2, sz + 0.8, 1.2, col, 0.5 * tf * opMul);
          continue;
        }

        if (age > 0.78) continue;

        // Class-specific 3D spell effects
        if (cls === 'Mage') {
          if (ab === 'Blink') {
            pRing(sx, sz, (1.2 + uFast * 3.8) * scMul, 0x67e8f9, 0.85 * fade * opMul);
          } else if ((ab === 'Frostbolt' || ab === 'Ice Lance') && tsAct) {
            if (casting) {
              pOrb(sx, 1.9, sz, (0.45 + castProg * 0.45) * scMul, 0x38bdf8, 0.78 * opMul);
            } else {
              const fly = Math.min(1, uFast / 0.55);
              const px = sx + (tx - sx) * fly, pz = sz + (tz - sz) * fly, py = 1.8 + (ty - 1.8) * fly;
              pArrow(sx, 1.8, sz, px, py, pz, 0.78 * scMul, 0x38bdf8, 0xe0f2fe, 0.9 * fade * opMul);
              if (uFast > 0.45) pRing(tx, tz, 1.4 + (uFast - 0.45) * 3.5, 0x7dd3fc, 0.65 * fade * opMul);
            }
          } else if ((ab === 'Pyroblast' || ab === 'Scorch' || ab === 'Fire Blast' || ab === 'Fireball') && tsAct) {
            const isPyro = ab === 'Pyroblast';
            if (casting) {
              pOrb(sx, 2.0, sz, (isPyro ? 0.75 : 0.45) + castProg * (isPyro ? 0.8 : 0.35), isPyro ? 0xff4d4d : 0xf97316, 0.82 * opMul);
            } else {
              const fly = Math.min(1, uFast / 0.58);
              const px = sx + (tx - sx) * fly, pz = sz + (tz - sz) * fly, py = 1.9 + (ty - 1.9) * fly + Math.sin(fly * Math.PI) * (isPyro ? 1.5 : 0.6);
              pOrb(px, py, pz, (isPyro ? 1.7 : 0.95) * scMul, isPyro ? 0xff3b3b : 0xf97316, 0.92 * fade * opMul);
              if (isPyro) pOrb(px - (tx - sx) * 0.06, py - 0.15, pz - (tz - sz) * 0.06, 1.1 * scMul, 0xfacc15, 0.65 * fade * opMul);
              if (uFast > 0.5) pRing(tx, tz, (isPyro ? 2.4 : 1.3) + (uFast - 0.5) * 5.0, 0xf97316, 0.72 * fade * opMul);
            }
          } else if (tsAct && !casting) {
            pOrb(sx + (tx - sx) * Math.min(1, uFast / 0.6), 1.9, sz + (tz - sz) * Math.min(1, uFast / 0.6), 0.75 * scMul, 0x3fc7eb, 0.7 * fade * opMul);
          }
        } else if (cls === 'Hunter' && tsAct) {
          if (casting) {
            pOrb(sx, 1.9, sz, 0.38 * scMul, ab.includes('Aimed') || ab.includes('Sniper') ? 0xfde047 : 0xaad372, 0.65 * opMul);
          } else {
            const fly = Math.min(1, uFast / 0.45);
            const px = sx + (tx - sx) * fly, pz = sz + (tz - sz) * fly, py = 1.85 + (ty - 1.85) * fly;
            if (ab === 'Multi-Shot') {
              const nx = Math.cos(dirAng), nz = -Math.sin(dirAng);
              for (const off of [-0.95, 0, 0.95]) {
                pArrow(sx, 1.85, sz, px + nx * off, py, pz + nz * off, 0.72 * scMul, 0xcbd5e1, 0x67e8f9, 0.85 * fade * opMul);
              }
            } else {
              const isBig = ab === 'Aimed Shot' || ab === 'Sniper Shot';
              const tipCol = ab === 'Arcane Shot' ? 0xc084fc : (ab === 'Serpent Sting' ? 0x4ade80 : (isBig ? 0xfde047 : 0xaad372));
              pArrow(sx, 1.85, sz, px, py, pz, (isBig ? 1.3 : 0.85) * scMul, 0xe2e8f0, tipCol, 0.9 * fade * opMul);
              if (isBig) pLine(sx, 1.85, sz, px, py, pz, 0xfde047, 0.45 * fade * opMul);
              if (uFast > 0.4 && (ab === 'Arcane Shot' || ab === 'Serpent Sting')) {
                pRing(tx, tz, 1.2 + (uFast - 0.4) * 3.0, tipCol, 0.62 * fade * opMul);
              }
            }
          }
        } else if (cls === 'Warlock' && tsAct) {
          if (ab === 'Wrack' || ab === 'Siphon Life' || ab === 'Drain Soul') {
            pBolt(sx, 1.85, sz, tx, ty, tz, 0.65, ab === 'Siphon Life' ? 0x4ade80 : 0xa855f7, 0.82 * fade * opMul, sid);
          } else if (ab === 'Shadow Bolt' || ab === 'Incinerate') {
            const isFire = ab === 'Incinerate';
            if (casting) pOrb(sx, 1.9, sz, (0.42 + castProg * 0.45) * scMul, isFire ? 0xf97316 : 0x9333ea, 0.78 * opMul);
            else {
              const fly = Math.min(1, uFast / 0.55);
              pOrb(sx + (tx - sx) * fly, 1.8 + (ty - 1.8) * fly, sz + (tz - sz) * fly, 0.95 * scMul, isFire ? 0xf97316 : 0x9333ea, 0.9 * fade * opMul);
              if (uFast > 0.48) pRing(tx, tz, 1.4 + (uFast - 0.48) * 3.2, isFire ? 0xf97316 : 0xa855f7, 0.65 * fade * opMul);
            }
          } else if (!casting) {
            pRing(tx, tz, (1.3 + uFast * 2.8) * scMul, 0x9333ea, 0.68 * fade * opMul);
          }
        } else if (cls === 'Priest') {
          if (ab === 'Mind Flay' && tsAct) {
            pBolt(sx, 1.9, sz, tx, ty, tz, 0.55, 0xa855f7, 0.82 * fade * opMul, sid + 3);
          } else if (ab === 'Penance' && tsAct) {
            const isAlly = !tsAct.isBoss;
            const col = isAlly ? 0xfef08a : 0xc084fc;
            pBolt(sx, 2.0, sz, tx, ty, tz, 0.4, col, 0.88 * fade * opMul, sid + 7);
            const pulseU = (this.elapsedAnim * 4) % 1;
            pOrb(sx + (tx - sx) * pulseU, 2.0 + (ty - 2.0) * pulseU, sz + (tz - sz) * pulseU, 0.55 * scMul, col, 0.85 * fade * opMul);
          } else if (ab === 'Mind Blast' || ab === 'Shadow Word: Pain' || ab === 'Shadow Word: Death') {
            if (!casting && tsAct) {
              pRing(tx, tz, (1.2 + uFast * 3.2) * scMul, 0xa855f7, 0.72 * fade * opMul);
              pOrb(tx, ty, tz, 0.85 * fade * scMul, 0x7e22ce, 0.72 * fade * opMul);
            }
          } else if (!casting && tsAct) {
            // Flash Heal, Greater Heal, Renew, Circle of Healing, Prayer of Healing
            pLine(sx, 2.0, sz, tx, 1.7, tz, 0xfde68a, 0.58 * fade * opMul);
            pRing(tx, tz, (0.9 + uFast * 2.2) * scMul, 0x6ee7b7, 0.68 * fade * opMul, 0.1 + uFast * 1.4);
          }
        } else if (cls === 'Shaman' && tsAct) {
          if (ab === 'Lightning Bolt' || ab === 'Chain Lightning') {
            if (casting) pOrb(sx, 2.0, sz, (0.35 + castProg * 0.4) * scMul, 0x7dd3fc, 0.75 * opMul);
            else {
              pBolt(sx, 2.0, sz, tx, ty, tz, 0.9, 0x7dd3fc, 0.9 * fade * opMul, sid + ts);
              if (ab === 'Chain Lightning') {
                pBolt(tx, ty, tz, tx + 2.8, ty - 0.5, tz + 2.2, 0.7, 0xe0f2fe, 0.75 * fade * opMul, sid + 11);
              }
            }
          } else if (ab === 'Chain Heal' || ab === 'Lesser Healing Wave' || ab === 'Healing Wave' || ab === 'Riptide') {
            if (!casting) {
              const isChain = ab === 'Chain Heal';
              pLine(sx, 1.9, sz, tx, 1.65, tz, isChain ? 0xfde047 : 0x2dd4bf, 0.68 * fade * opMul);
              pRing(tx, tz, (1.0 + uFast * 2.4) * scMul, isChain ? 0x34d399 : 0x2dd4bf, 0.68 * fade * opMul);
            }
          } else if (!casting) {
            pRing(tx, tz, (1.2 + uFast * 3.0) * scMul, ab.includes('Flame') ? 0xf97316 : 0x38bdf8, 0.72 * fade * opMul);
          }
        } else if (cls === 'Paladin') {
          if (ab === 'Judgement' || ab === 'Holy Shock') {
            if (!casting && tsAct) {
              pPillar(tx, tz, 0.85 * scMul, 0xfef08a, 0.55 * fade * opMul, 0.9);
              pRing(tx, tz, (1.2 + uFast * 2.8) * scMul, 0xfacc15, 0.78 * fade * opMul);
            }
          } else if (ab === 'Holy Strike' || ab === 'Crusader Strike') {
            if (!casting) {
              pSlash(sx + Math.sin(dirAng) * 1.4, 1.5, sz + Math.cos(dirAng) * 1.4, 0.25, dirAng + (uFast - 0.5) * 1.1, 0.15, 1.75 * scMul, 0xfde047, 0.82 * fade * opMul);
            }
          } else if (!casting && tsAct && !tsAct.isBoss) {
            pLine(sx, 1.9, sz, tx, 1.7, tz, 0xfef08a, 0.62 * fade * opMul);
            pRing(tx, tz, (0.9 + uFast * 2.0) * scMul, 0xfacc15, 0.68 * fade * opMul);
          }
        } else if (cls === 'Warrior' && !casting) {
          if (ab === 'Whirlwind') {
            const spin = this.elapsedAnim * 16 + sid;
            pSlash(sx, 1.5, sz, 0, spin, 0, 2.6 * scMul, 0xe2e8f0, 0.8 * fade * opMul);
            pSlash(sx, 1.5, sz, 0, spin + Math.PI, 0, 2.6 * scMul, 0x94a3b8, 0.72 * fade * opMul);
            pRing(sx, sz, 3.0 * scMul, 0xcbd5e1, 0.55 * fade * opMul);
          } else if (ab === 'Thunder Clap') {
            pRing(sx, sz, (1.5 + uFast * 5.2) * scMul, 0x93c5fd, 0.78 * fade * opMul);
          } else if (ab === 'Execute' || ab === 'Bloodthirst' || ab === 'Mortal Strike') {
            pSlash(sx + Math.sin(dirAng) * 1.6, 1.65, sz + Math.cos(dirAng) * 1.6, 0.35, dirAng + (uFast - 0.5) * 1.3, 0.25, 2.3 * scMul, 0xef4444, 0.86 * fade * opMul);
          } else {
            pSlash(sx + Math.sin(dirAng) * 1.4, 1.5, sz + Math.cos(dirAng) * 1.4, 0.2, dirAng + (uFast - 0.5) * 0.9, 0.1, 1.65 * scMul, 0xe2e8f0, 0.7 * fade * opMul);
          }
        } else if (cls === 'Rogue' && !casting) {
          if (ab === 'Eviscerate' || ab === 'Rupture' || ab === 'Death Mark' || ab === 'Envenom') {
            pSlash(sx + Math.sin(dirAng) * 1.5, 1.6, sz + Math.cos(dirAng) * 1.5, 0.5, dirAng, 0.65, 1.95 * scMul, 0xef4444, 0.88 * fade * opMul);
            pSlash(sx + Math.sin(dirAng) * 1.5, 1.6, sz + Math.cos(dirAng) * 1.5, 0.5, dirAng, -0.65, 1.95 * scMul, 0xfde047, 0.82 * fade * opMul);
          } else {
            pSlash(sx + Math.sin(dirAng) * 1.35, 1.55, sz + Math.cos(dirAng) * 1.35, 0.25, dirAng + (uFast - 0.5) * 1.3, 0.2, 1.5 * scMul, 0xfff468, 0.76 * fade * opMul);
          }
        } else if (cls === 'Druid' && !casting) {
          if (ab === 'Starfire' || ab === 'Moonfire') {
            pPillar(tx, tz, 0.85 * scMul, ab === 'Starfire' ? 0xfef08a : 0x93c5fd, 0.58 * fade * opMul, 0.95);
          } else if (ab === 'Wrath' && tsAct) {
            const fly = Math.min(1, uFast / 0.5);
            pOrb(sx + (tx - sx) * fly, 1.8 + (ty - 1.8) * fly, sz + (tz - sz) * fly, 0.85 * scMul, 0x84cc16, 0.82 * fade * opMul);
          } else if (ab === 'Rejuvenation' || ab === 'Regrowth' || ab === 'Healing Touch' || ab === 'Swiftmend' || ab === 'Lifebloom') {
            pLine(sx, 1.9, sz, tx, 1.65, tz, 0x34d399, 0.58 * fade * opMul);
            pRing(tx, tz, (0.9 + uFast * 2.2) * scMul, 0x34d399, 0.72 * fade * opMul, 0.1 + uFast * 1.2);
          } else if (ab === 'Remove Curse' || ab === 'Faerie Fire' || ab === 'Innervate') {
            pRing(tx, tz, (1.1 + uFast * 2.6) * scMul, ab === 'Remove Curse' ? 0x34d399 : 0xc084fc, 0.7 * fade * opMul);
          } else {
            // Swipe, Claw, Maul, Lacerate, Shred, Mangle, Primal Bite
            pSlash(sx + Math.sin(dirAng) * 1.4, 1.65, sz + Math.cos(dirAng) * 1.4, 0.35, dirAng + (uFast - 0.5) * 1.0, 0.25, 1.85 * scMul, 0xff7c0a, 0.82 * fade * opMul);
            pSlash(sx + Math.sin(dirAng) * 1.4, 1.25, sz + Math.cos(dirAng) * 1.4, 0.35, dirAng + (uFast - 0.5) * 1.0, -0.2, 1.65 * scMul, 0xfbbf24, 0.72 * fade * opMul);
          }
        } else if (!casting && tsAct) {
          pOrb(sx + (tx - sx) * Math.min(1, uFast / 0.55), 1.8, sz + (tz - sz) * Math.min(1, uFast / 0.55), 0.65 * scMul, CLASS_COLORS[cls] || 0xffffff, 0.6 * fade * opMul);
        }
      }

      this._pfx = { oi, ai, bi, sli, ri, di, pi, bui, li };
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

      // Collision-aware rectangle packer so boss skill badges & zone labels never overlap
      const placedPills = [];
      const overlapsPlaced = (x, y, w, h) => placedPills.some((r) => !(x + w + 2 < r.x || x > r.x + r.w + 2 || y + h + 2 < r.y || y > r.y + r.h + 2));

      // Top-layer pass: Bold high-contrast Boss Skill Target callout badges (never covered by nameplates)
      if (this.opts.telegraphs && this._bossSkillTargets2D && this._bossSkillTargets2D.size > 0) {
        ctx.font = '900 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const seenSkillCount = new Map();
        for (const [pid, info] of this._bossSkillTargets2D.entries()) {
          const s = state.actors.get(pid);
          if (!s || s.dead) continue;
          const cnt = seenSkillCount.get(info.abName) || 0;
          if (cnt >= 3) continue; // Keep multi-target spread clean (3D beacons still mark everyone)
          seenSkillCount.set(info.abName, cnt + 1);
          const pt = this._project(s.renderX, s.renderY + 3.2, s.renderZ);
          if (!pt || pt.x < -80 || pt.x > this.viewW + 80 || pt.y < -40 || pt.y > this.viewH + 40) continue;
          const hasHit = this.opts.warnRings && this._gotHitIds && this._gotHitIds.has(pid);
          const baseOffset = (s.auras && s.auras.length ? 42 : 24) + (hasHit ? 14 : 0);
          const txt = info.charging
            ? `▼ ${info.abName.toUpperCase()} ${info.rem.toFixed(1)}s`
            : `▼ ${info.abName.toUpperCase()}`;
          const tw = ctx.measureText(txt).width;
          const pw = tw + 12;
          const ph = 17;
          const px = pt.x - pw / 2;
          let py = pt.y - baseOffset - ph;
          for (let tries = 0; tries < 5 && overlapsPlaced(px, py, pw, ph); tries++) {
            py -= ph + 3;
          }
          placedPills.push({ x: px, y: py, w: pw, h: ph });
          const blinkWhite = info.isUrgent && (Math.floor(this.elapsedAnim * 12) % 2 === 0);
          ctx.fillStyle = 'rgba(12, 10, 18, 0.95)';
          ctx.fillRect(px, py, pw, ph);
          ctx.strokeStyle = blinkWhite ? '#ffffff' : info.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(px, py, pw, ph);
          ctx.fillStyle = blinkWhite ? '#ffffff' : (info.isUrgent ? '#fecaca' : '#fef08a');
          ctx.fillText(txt, pt.x, py + ph / 2 + 0.5);
        }
      }

      // Danger zone ground labels (high-contrast with left colour bar, bold border & de-overlap)
      if (this.opts.zoneLabels && this._activeZoneLabels && this._activeZoneLabels.length > 0) {
        ctx.font = '800 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const zl of this._activeZoneLabels) {
          const pt = this._project(zl.x, zl.y, zl.z);
          if (!pt || pt.x < -80 || pt.x > this.viewW + 80 || pt.y < -30 || pt.y > this.viewH + 30) continue;
          const tw = ctx.measureText(zl.text).width;
          const pw = tw + 15;
          const ph = 18;
          const px = pt.x - pw / 2;
          let py = pt.y - ph / 2;
          for (let tries = 0; tries < 4 && overlapsPlaced(px, py, pw, ph); tries++) {
            py += ph + 3;
          }
          placedPills.push({ x: px, y: py, w: pw, h: ph });
          ctx.fillStyle = 'rgba(8, 11, 18, 0.93)';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = zl.color;
          ctx.fillRect(px, py, 3, ph);
          ctx.strokeStyle = zl.color;
          ctx.lineWidth = zl.isHit ? 2 : 1.8;
          ctx.strokeRect(px, py, pw, ph);
          ctx.fillStyle = zl.isHit ? '#fecaca' : '#ffffff';
          ctx.fillText(zl.text, pt.x + 1.5, py + ph / 2 + 0.5);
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
