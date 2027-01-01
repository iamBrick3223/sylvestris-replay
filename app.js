/* app.js: Multi-fight replay engine, lazy loader, Web Audio SFX, YouTube sync, and dark fantasy WoW HUD */
(function () {
  'use strict';

  const INDEX = window.REPLAY_INDEX;
  const { CLASS_HEX, AURA_HEX, DEBUFF_META, CAT_CSS } = window.WOW_COLORS;
  if (!INDEX || !INDEX.raids || INDEX.raids.length === 0) {
    document.body.innerHTML = '<div style="padding:32px;color:#fff;font-family:sans-serif">Failed to load fights/index.js.</div>';
    return;
  }

  // Build lookup tables for Raid -> Date -> Fight
  const raidByZone = new Map();
  const dateByReport = new Map();
  const fightByKey = new Map();
  const glmBestByBoss = new Map();
  for (const r of INDEX.raids) {
    raidByZone.set(Number(r.zoneId), r);
    for (const d of r.dates) {
      dateByReport.set(d.reportCode, { raid: r, dateEntry: d });
      for (const f of d.fights) {
        fightByKey.set(f.key, { raid: r, dateEntry: d, fight: f, isReference: false });
        const cur = glmBestByBoss.get(f.bossId);
        if (!cur) {
          glmBestByBoss.set(f.bossId, f);
        } else if (f.kill && (!cur.kill || f.duration < cur.duration)) {
          glmBestByBoss.set(f.bossId, f);
        } else if (!cur.kill && !f.kill && f.bossPct < cur.bossPct) {
          glmBestByBoss.set(f.bossId, f);
        }
      }
    }
  }

  // Reference kills from other guilds (grouped by zoneId)
  const references = INDEX.references || [];
  const refByZone = new Map();
  const refDateGroups = new Map();
  for (const ref of references) {
    const z = Number(ref.zoneId);
    const groupKey = `ref-${z}`;
    let grp = refDateGroups.get(groupKey);
    if (!grp) {
      grp = {
        raid: { zoneId: 'ref', name: '★ Reference Kills', shortName: ref.raidShort },
        dateEntry: { date: ref.raidName, reportCode: groupKey, fights: [] },
      };
      refDateGroups.set(groupKey, grp);
      refByZone.set(z, grp);
    }
    grp.dateEntry.fights.push(ref);
    fightByKey.set(ref.key, { raid: grp.raid, dateEntry: grp.dateEntry, fight: ref, isReference: true });
  }

  // Conditionally load Popover polyfill only if unsupported
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    const sc = document.createElement('script');
    sc.src = 'https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js';
    sc.defer = true;
    document.head.appendChild(sc);
  }

  // Fallback for <dialog closedby="any"> where unsupported (Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    }
  }

  // Fight cache & JSONP loader keyed by `${reportCode}-${fightId}` (works over both file:// and https://)
  const fightCache = new Map();
  const pendingLoads = new Map();
  window.__registerReplayFight = (key, data) => {
    key = String(key);
    fightCache.set(key, data);
    const waiters = pendingLoads.get(key);
    if (waiters) {
      pendingLoads.delete(key);
      for (const fn of waiters) fn(data);
    }
  };

  function fetchFightData(key) {
    key = String(key);
    if (fightCache.has(key)) return Promise.resolve(fightCache.get(key));
    const rec = fightByKey.get(key);
    if (!rec) return Promise.reject(new Error('Unknown fight ' + key));
    if (pendingLoads.has(key)) {
      return new Promise((resolve) => pendingLoads.get(key).push(resolve));
    }
    return new Promise((resolve, reject) => {
      pendingLoads.set(key, [resolve]);
      const sc = document.createElement('script');
      sc.src = rec.fight.file;
      sc.onerror = () => {
        pendingLoads.delete(key);
        reject(new Error('Failed to load ' + rec.fight.file));
      };
      document.head.appendChild(sc);
    });
  }

  // Format helpers
  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return String(m).padStart(2, '0') + ':' + rem.toFixed(1).padStart(4, '0');
  }
  function fmtTimeShort(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }
  function fmtHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }
  function fmtNum(n) { return Math.round(n).toLocaleString('en-GB'); }
  function fmtCompact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return String(Math.round(n));
  }
  function escHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Binary search interpolators
  function samplePos(arr, t) {
    const stride = 4;
    const n = arr.length / stride;
    if (n === 0) return { x: 0, z: 0, f: 0 };
    if (t <= arr[0]) return { x: arr[1], z: arr[2], f: arr[3] };
    const last = (n - 1) * stride;
    if (t >= arr[last]) return { x: arr[last + 1], z: arr[last + 2], f: arr[last + 3] };
    let lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid * stride] <= t) lo = mid; else hi = mid;
    }
    const i0 = lo * stride, i1 = hi * stride;
    const t0 = arr[i0], t1 = arr[i1];
    const u = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
    const f0 = arr[i0 + 3], f1 = arr[i1 + 3];
    const df = Math.atan2(Math.sin(f1 - f0), Math.cos(f1 - f0));
    return {
      x: arr[i0 + 1] + (arr[i1 + 1] - arr[i0 + 1]) * u,
      z: arr[i0 + 2] + (arr[i1 + 2] - arr[i0 + 2]) * u,
      f: f0 + df * u,
    };
  }
  function sampleHp(arr, t, fallback) {
    const stride = 2;
    const n = arr.length / stride;
    if (n === 0) return fallback;
    if (t <= arr[0]) return arr[1];
    const last = (n - 1) * stride;
    if (t >= arr[last]) return arr[last + 1];
    let lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid * stride] <= t) lo = mid; else hi = mid;
    }
    return arr[lo * stride + 1];
  }
  function sampleRes(arr, t, defType, defMax) {
    const stride = 4;
    const n = arr.length / stride;
    if (n === 0) return { amt: 0, max: defMax, type: defType };
    if (t <= arr[0]) return { amt: arr[1], max: arr[2] || defMax, type: arr[3] };
    const last = (n - 1) * stride;
    if (t >= arr[last]) return { amt: arr[last + 1], max: arr[last + 2] || defMax, type: arr[last + 3] };
    let lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid * stride] <= t) lo = mid; else hi = mid;
    }
    const i0 = lo * stride;
    return { amt: arr[i0 + 1], max: arr[i0 + 2] || defMax, type: arr[i0 + 3] };
  }
  function sampleTarget(arr, t) {
    if (!arr || arr.length === 0) return null;
    const stride = 2;
    const n = arr.length / stride;
    if (t < arr[0]) return arr[1];
    let lo = 0, hi = n - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (arr[mid * stride] <= t) lo = mid; else hi = mid - 1;
    }
    return arr[lo * stride + 1];
  }

  // Synthesised Web Audio cues
  class SoundEngine {
    constructor() { this.ctx = null; this.muted = false; }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    tone(freq, dur, type = 'sine', gainVal = 0.055, endFreq = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq != null) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    playCastWarn() { this.tone(220, 0.32, 'triangle', 0.05, 310); }
    playDeath() { this.tone(180, 0.48, 'sawtooth', 0.045, 82); }
    playRez() {
      this.tone(440, 0.22, 'sine', 0.055);
      setTimeout(() => this.tone(554, 0.22, 'sine', 0.055), 85);
      setTimeout(() => this.tone(659, 0.35, 'sine', 0.055), 170);
    }
    playLeap() { this.tone(320, 0.2, 'triangle', 0.04, 110); }
    playPhase() {
      this.tone(196, 0.26, 'triangle', 0.055);
      setTimeout(() => this.tone(294, 0.38, 'triangle', 0.055), 120);
    }
  }
  const sfx = new SoundEngine();

  // DOM refs
  const els = {
    hud: document.getElementById('hud'),
    unhideBtn: document.getElementById('unhide-hud-btn'),
    hideBtn: document.getElementById('hide-hud-btn'),
    raidSelect: document.getElementById('raid-select'),
    dateSelect: document.getElementById('date-select'),
    fightSelect: document.getElementById('fight-select'),
    raidMetaBadge: document.getElementById('raid-meta-badge'),
    topBrand: document.querySelector('.top-brand'),
    refBadge: document.getElementById('ref-badge'),
    refBanner: document.getElementById('ref-banner'),
    refBannerText: document.getElementById('ref-banner-text'),
    refBackBtn: document.getElementById('ref-back-btn'),
    resultBadge: document.getElementById('result-badge'),
    wclLink: document.getElementById('wcl-link'),
    phaseBadge: document.getElementById('phase-badge'),
    camSlot3: document.querySelector('.cam-btn[data-slot="3"]'),
    camSlot4: document.querySelector('.cam-btn[data-slot="4"]'),
    camSlot5: document.querySelector('.cam-btn[data-slot="5"]'),
    bossFrames: document.getElementById('boss-frames'),
    coachBtn: document.getElementById('coach-btn'),
    coachBanner: document.getElementById('coach-banner'),
    coachBadge: document.getElementById('coach-badge'),
    coachTitle: document.getElementById('coach-title'),
    coachRem: document.getElementById('coach-rem'),
    coachTipEn: document.getElementById('coach-tip-en'),
    coachTipZh: document.getElementById('coach-tip-zh'),
    coachResumeBtn: document.getElementById('coach-resume-btn'),
    coachOffBtn: document.getElementById('coach-off-btn'),
    targetsToggleBtn: document.getElementById('targets-toggle-btn'),
    raidGrid: document.getElementById('raid-grid'),
    aliveCount: document.getElementById('alive-count'),
    inspTitle: document.getElementById('insp-title'),
    inspSub: document.getElementById('insp-sub'),
    inspFollowBtn: document.getElementById('insp-follow-btn'),
    inspHpFill: document.getElementById('insp-hp-fill'),
    inspHpVal: document.getElementById('insp-hp-val'),
    inspResRow: document.getElementById('insp-res-row'),
    inspResLabel: document.getElementById('insp-res-label'),
    inspResFill: document.getElementById('insp-res-fill'),
    inspResVal: document.getElementById('insp-res-val'),
    inspTargetBtn: document.getElementById('insp-target-btn'),
    inspCastTrack: document.querySelector('.insp-cast-track'),
    inspCastFill: document.getElementById('insp-cast-fill'),
    inspCastText: document.getElementById('insp-cast-text'),
    inspCastTime: document.getElementById('insp-cast-time'),
    inspDps: document.getElementById('insp-dps'),
    inspHps: document.getElementById('insp-hps'),
    inspDtps: document.getElementById('insp-dtps'),
    inspPos: document.getElementById('insp-pos'),
    inspAuras: document.getElementById('insp-auras'),
    inspRecent: document.getElementById('insp-recent'),
    dbmList: document.getElementById('dbm-list'),
    meterList: document.getElementById('meter-list'),
    combatLog: document.getElementById('combat-log'),
    deathsList: document.getElementById('deaths-list'),
    skillsList: document.getElementById('skills-list'),
    hitsList: document.getElementById('hits-list'),
    tabDeathsBtn: document.getElementById('tab-deaths-btn'),
    tabHitsBtn: document.getElementById('tab-hits-btn'),
    tabRefBtn: document.getElementById('tab-ref-btn'),
    refList: document.getElementById('ref-list'),
    timelineSlider: document.getElementById('timeline-slider'),
    timelinePhases: document.getElementById('timeline-phases'),
    timelineMarkers: document.getElementById('timeline-markers'),
    timeNow: document.getElementById('time-now'),
    timeTotal: document.getElementById('time-total'),
    playBtn: document.getElementById('play-btn'),
    stepBackBtn: document.getElementById('step-back-btn'),
    stepFwdBtn: document.getElementById('step-fwd-btn'),
    calloutToast: document.getElementById('callout-toast'),
    calloutBadge: document.getElementById('callout-badge'),
    calloutTitle: document.getElementById('callout-title'),
    calloutText: document.getElementById('callout-text'),
    calloutClose: document.getElementById('callout-close'),
    deathDialog: document.getElementById('death-dialog'),
    deathDialogTitle: document.getElementById('death-dialog-title'),
    deathDialogSub: document.getElementById('death-dialog-sub'),
    deathRecapBody: document.getElementById('death-recap-body'),
    deathJumpBtn: document.getElementById('death-jump-btn'),
    ytDock: document.getElementById('yt-dock'),
    ytToggleBtn: document.getElementById('yt-toggle-btn'),
    ytCloseBtn: document.getElementById('yt-close-btn'),
    ytOffsetVal: document.getElementById('yt-offset-val'),
    ytExtLink: document.getElementById('yt-ext-link'),
    muteBtn: document.getElementById('mute-btn'),
  };

  // Cascading Raid -> Date -> Fight dropdown selectors (atomic replaceChildren)
  function populateRaidSelect() {
    const opts = INDEX.raids.map((r) => {
      const opt = document.createElement('option');
      opt.value = String(r.zoneId);
      opt.textContent = r.name;
      return opt;
    });
    if (references.length > 0) {
      const refOpt = document.createElement('option');
      refOpt.value = 'ref';
      refOpt.textContent = `★ Ref Kills (${references.length})`;
      opts.push(refOpt);
    }
    els.raidSelect.replaceChildren(...opts);
  }

  function populateDateSelect(zoneVal) {
    if (String(zoneVal) === 'ref') {
      const opts = [];
      for (const [z, grp] of refByZone.entries()) {
        const opt = document.createElement('option');
        opt.value = `ref-${z}`;
        opt.textContent = `${grp.raid.shortName} · ${grp.dateEntry.fights.length} ref`;
        opts.push(opt);
      }
      els.dateSelect.replaceChildren(...opts);
      return opts[0] ? opts[0].value : null;
    }
    const raid = raidByZone.get(Number(zoneVal)) || INDEX.raids[0];
    const opts = raid.dates.map((d) => {
      const opt = document.createElement('option');
      opt.value = d.reportCode;
      opt.textContent = `${d.dateLabel || d.date} · ${d.pullCount}p`;
      return opt;
    });
    els.dateSelect.replaceChildren(...opts);
    return raid.dates[0] ? raid.dates[0].reportCode : null;
  }

  function populateFightSelect(groupKey) {
    const rec = dateByReport.get(groupKey) || refDateGroups.get(groupKey);
    if (!rec) return null;
    const grouped = new Map();
    for (const f of rec.dateEntry.fights) {
      if (!grouped.has(f.bossName)) grouped.set(f.bossName, []);
      grouped.get(f.bossName).push(f);
    }
    const groups = [];
    for (const [bossName, list] of grouped.entries()) {
      const og = document.createElement('optgroup');
      og.label = bossName;
      for (const f of list) {
        const opt = document.createElement('option');
        opt.value = f.key;
        const tag = f.kill ? 'DOWN' : `WIPE ${f.bossPct.toFixed(1)}%`;
        if (f.isReference) {
          opt.textContent = `[REF · ${f.guild}] #${f.id} · ${tag} · ${f.durText}`;
        } else {
          opt.textContent = `#${f.id} · ${tag} · ${f.durText} (${f.deathCount} deaths)`;
        }
        og.appendChild(opt);
      }
      groups.push(og);
    }
    els.fightSelect.replaceChildren(...groups);
    const list = rec.dateEntry.fights;
    const lastKill = list.findLast((f) => f.kill);
    return (lastKill || list[list.length - 1] || {}).key || null;
  }

  populateRaidSelect();

  // Dynamic per-fight state
  let DATA = null;
  let DUR = 1;
  let actorById = new Map();
  let players = [];
  let bosses = [];
  let sortedCastsById = new Map();
  let deathWindows = new Map();
  let rfCards = new Map();
  let bossUI = new Map();

  let currentTime = 0;
  let prevTime = 0;
  let isPlaying = false;
  let speed = 1;
  let selectedId = 2;
  let followId = null;
  let activeMetric = 'dmg';
  let activeLogCat = 'all';
  let logSelectedOnly = false;
  let showCallouts = true;
  let coachMode = false;
  let lastCoachIdx = -1;
  let calloutHideTimer = null;
  let lastCalloutIdx = -1;
  let lastUiUpdate = 0;
  let videoOffset = 9442;
  let ytPlayer = null;
  let ytReady = false;
  let ytOpen = false;
  let activeDeathRecap = null;
  let lastState = null;
  let lastGlmFightKey = INDEX.defaultKey;

  const scene = new window.ReplayScene(
    document.getElementById('webgl-canvas'),
    document.getElementById('overlay-canvas'),
    null,
    (aid) => selectActor(aid, false)
  );

  function actorName(id) {
    const a = actorById.get(id);
    return a ? a.name : (id === -1 ? 'Environment' : 'Unit ' + id);
  }
  function actorSpan(id) {
    const a = actorById.get(id);
    if (!a) return '<span class="muted">Environment</span>';
    const col = a.isBoss ? (a.accent || '#e2b8ff') : (CLASS_HEX[a.cls] || '#fff');
    return '<span style="color:' + col + ';font-weight:600">' + escHtml(a.name.split(' ')[0]) + '</span>';
  }
  function isDeadAt(id, t) {
    const list = deathWindows.get(id);
    if (!list) return false;
    for (const [d0, d1] of list) {
      if (t >= d0 && t < d1) return true;
    }
    return false;
  }

  function sampleCast(casts, t) {
    if (!casts || casts.length === 0 || t < casts[0][0]) return null;
    let lo = 0, hi = casts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (casts[mid][0] <= t) lo = mid; else hi = mid - 1;
    }
    for (let i = lo; i >= Math.max(0, lo - 4); i--) {
      const [ts, te, tgtId, abi] = casts[i];
      if (te - ts >= 0.25 && t >= ts && t <= te) {
        return { active: true, name: DATA.ab[abi] || 'Skill', tgtId, tStart: ts, tEnd: te, progress: (t - ts) / Math.max(0.05, te - ts), age: 0 };
      }
    }
    const [ts, te, tgtId, abi] = casts[lo];
    const age = t - te;
    if (age >= 0 && age <= 1.5) {
      return { active: false, name: DATA.ab[abi] || 'Skill', tgtId, tStart: ts, tEnd: te, progress: 1, age };
    }
    return null;
  }

  function getRecentCasts(casts, t, limit) {
    if (!casts || casts.length === 0 || t < casts[0][0]) return [];
    let lo = 0, hi = casts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (casts[mid][0] <= t) lo = mid; else hi = mid - 1;
    }
    const out = [];
    for (let i = lo; i >= 0 && out.length < limit; i--) out.push(casts[i]);
    return out;
  }

  function buildBossFramesDOM() {
    bossUI.clear();
    if (DATA.meta.sharedHp && bosses.length === 2) {
      const [bL, bR] = bosses;
      els.bossFrames.innerHTML =
        `<div class="boss-shared-bar-wrap">` +
          `<div class="boss-pair-labels">` +
            `<button type="button" class="boss-chip active" id="bc-${bL.id}"><span class="boss-dot" style="background:${bL.accent || '#c77dff'}"></span><span>${escHtml(bL.name)}</span><span class="boss-state-tag" id="bs-${bL.id}">Active</span></button>` +
            `<div class="boss-shared-nums"><span id="bhp-txt"></span><strong id="bhp-pct">100.0%</strong></div>` +
            `<button type="button" class="boss-chip" id="bc-${bR.id}"><span class="boss-state-tag" id="bs-${bR.id}">Active</span><span>${escHtml(bR.name)}</span><span class="boss-dot" style="background:${bR.accent || '#4cc9f0'}"></span></button>` +
          `</div>` +
          `<div class="boss-hp-track"><div class="boss-hp-fill" id="bhp-fill" style="width:100%"></div></div>` +
          `<div class="boss-pair-details">` +
            `<div class="boss-detail-col"><button type="button" class="boss-tgt-btn" id="bt-${bL.id}">→ -</button><div class="boss-mini-cast" id="bm-${bL.id}"><div class="boss-mini-fill" id="bf-${bL.id}"></div><span class="boss-mini-text" id="bx-${bL.id}">Idle</span></div></div>` +
            `<div class="boss-detail-col right"><div class="boss-mini-cast" id="bm-${bR.id}"><div class="boss-mini-fill" id="bf-${bR.id}"></div><span class="boss-mini-text" id="bx-${bR.id}">Idle</span></div><button type="button" class="boss-tgt-btn" id="bt-${bR.id}">→ -</button></div>` +
          `</div>` +
        `</div>`;
      bossUI.set('shared', {
        txt: document.getElementById('bhp-txt'),
        pct: document.getElementById('bhp-pct'),
        fill: document.getElementById('bhp-fill'),
      });
      for (const b of bosses) {
        const chip = document.getElementById('bc-' + b.id);
        const tgt = document.getElementById('bt-' + b.id);
        chip.addEventListener('click', () => selectActor(b.id, true));
        tgt.addEventListener('click', () => {
          const tid = lastState && lastState.actors.get(b.id) ? lastState.actors.get(b.id).targetId : null;
          if (tid != null) selectActor(tid, true);
        });
        bossUI.set(b.id, {
          chip,
          state: document.getElementById('bs-' + b.id),
          tgt,
          castWrap: document.getElementById('bm-' + b.id),
          castFill: document.getElementById('bf-' + b.id),
          castText: document.getElementById('bx-' + b.id),
        });
      }
    } else {
      const colsCls = bosses.length >= 3 ? ' cols-3' : '';
      els.bossFrames.innerHTML = `<div class="boss-multi-grid${colsCls}">` + bosses.map((b) =>
        `<div class="boss-card-mini">` +
          `<div class="boss-pair-labels">` +
            `<button type="button" class="boss-chip active" id="bc-${b.id}"><span class="boss-dot" style="background:${b.accent || '#ef4444'}"></span><span>${escHtml(bosses.length >= 3 ? b.name : b.name)}</span></button>` +
            `<div class="boss-shared-nums">${bosses.length === 1 ? `<span id="bhp-txt-${b.id}"></span>` : ''}<strong id="bhp-pct-${b.id}">100%</strong></div>` +
          `</div>` +
          `<div class="boss-hp-track"><div class="boss-hp-fill" id="bhp-fill-${b.id}" style="width:100%"></div></div>` +
          `<div class="boss-detail-col">` +
            `<button type="button" class="boss-tgt-btn" id="bt-${b.id}">→ -</button>` +
            `<div class="boss-mini-cast" id="bm-${b.id}"><div class="boss-mini-fill" id="bf-${b.id}"></div><span class="boss-mini-text" id="bx-${b.id}">Idle</span></div>` +
          `</div>` +
        `</div>`
      ).join('') + `</div>`;
      for (const b of bosses) {
        const chip = document.getElementById('bc-' + b.id);
        const tgt = document.getElementById('bt-' + b.id);
        chip.addEventListener('click', () => selectActor(b.id, true));
        tgt.addEventListener('click', () => {
          const tid = lastState && lastState.actors.get(b.id) ? lastState.actors.get(b.id).targetId : null;
          if (tid != null) selectActor(tid, true);
        });
        bossUI.set(b.id, {
          chip,
          txt: document.getElementById('bhp-txt-' + b.id),
          pct: document.getElementById('bhp-pct-' + b.id),
          fill: document.getElementById('bhp-fill-' + b.id),
          tgt,
          castWrap: document.getElementById('bm-' + b.id),
          castFill: document.getElementById('bf-' + b.id),
          castText: document.getElementById('bx-' + b.id),
        });
      }
    }
  }

  function activateFight(data) {
    setPlaying(false);
    DATA = data;
    DUR = data.meta.duration;
    actorById = new Map(data.actors.map((a) => [a.id, a]));
    players = data.actors.filter((a) => !a.isBoss);
    bosses = data.actors.filter((a) => a.isBoss);
    videoOffset = data.meta.videoOffsetSec || 0;

    sortedCastsById = new Map();
    for (const a of data.actors) {
      const raw = a.casts || [];
      const list = [];
      for (let i = 0; i < raw.length; i += 4) list.push([raw[i], raw[i + 1], raw[i + 2], raw[i + 3]]);
      list.sort((x, y) => x[0] - y[0]);
      sortedCastsById.set(a.id, list);
    }

    deathWindows = new Map();
    for (const d of data.deaths) {
      const rez = data.rezzes.find((r) => r[2] === d.targetId && r[0] > d.t);
      const list = deathWindows.get(d.targetId) || [];
      list.push([d.t, rez ? rez[0] : DUR + 10]);
      deathWindows.set(d.targetId, list);
    }

    // Sync Raid -> Date -> Fight dropdowns & Header metadata
    const isRef = !!data.meta.isReference;
    const fightKey = data.meta.key || `${data.meta.reportCode}-${data.meta.id}`;
    if (!isRef && data.meta.key) lastGlmFightKey = data.meta.key;
    let needFightPopulate = false;
    if (isRef) {
      if (els.raidSelect.value !== 'ref') {
        els.raidSelect.value = 'ref';
        populateDateSelect('ref');
        needFightPopulate = true;
      }
      const refGroupKey = `ref-${data.meta.zoneId}`;
      if (els.dateSelect.value !== refGroupKey) {
        els.dateSelect.value = refGroupKey;
        needFightPopulate = true;
      }
      if (needFightPopulate || !Array.from(els.fightSelect.options).some((o) => o.value === fightKey)) {
        populateFightSelect(refGroupKey);
      }
    } else {
      const zoneIdStr = String(data.meta.zoneId || '');
      if (zoneIdStr && els.raidSelect.value !== zoneIdStr) {
        els.raidSelect.value = zoneIdStr;
        populateDateSelect(zoneIdStr);
        needFightPopulate = true;
      }
      if (data.meta.reportCode && els.dateSelect.value !== data.meta.reportCode) {
        els.dateSelect.value = data.meta.reportCode;
        needFightPopulate = true;
      }
      if (needFightPopulate || !Array.from(els.fightSelect.options).some((o) => o.value === fightKey)) {
        populateFightSelect(data.meta.reportCode);
      }
    }
    els.fightSelect.value = fightKey;
    els.topBrand.classList.toggle('is-reference', isRef);
    document.body.classList.toggle('watching-ref', isRef);
    els.refBadge.hidden = !isRef;
    els.refBanner.hidden = !isRef;
    if (isRef) {
      const regionTxt = data.meta.refRegion ? ` (${data.meta.refRegion})` : '';
      els.refBannerText.textContent = `${data.meta.guild}${regionTxt} · ${data.meta.short} · ${fmtTimeShort(DUR)} · ${data.deaths.length} deaths`;
    }
    els.raidMetaBadge.textContent = isRef
      ? `${data.meta.guild || 'REF'} · ${data.meta.raidSize || 10}N`
      : `${data.meta.guild || 'GLM'} · ${data.meta.raidShort || data.meta.raidName || 'Raid'}`;
    els.resultBadge.textContent = data.meta.kill ? 'DOWN' : `WIPE ${data.meta.bossPct.toFixed(1)}%`;
    els.resultBadge.className = 'result-badge ' + (data.meta.kill ? 'down' : 'wipe');
    const wclSuffix = data.meta.wclTab ? `&type=${encodeURIComponent(data.meta.wclTab)}` : '';
    els.wclLink.href = `https://forever.warcraftlogs.com/reports/${data.meta.reportCode}?fight=${data.meta.id}${wclSuffix}`;
    els.wclLink.textContent = `WCL #${data.meta.id}`;
    els.tabDeathsBtn.textContent = `Deaths (${data.deaths.length})`;
    els.tabHitsBtn.textContent = `Hits`;
    els.coachBanner.hidden = true;
    lastCoachIdx = -1;
    renderSkillGuide(data);
    renderAvoidable(data);
    renderReferences(data);
    const titlePrefix = isRef ? `[REF · ${data.meta.guild}] ` : '';
    document.title = `${titlePrefix}${data.meta.short} (${data.meta.statusText}) · ${data.meta.raidName || 'Raid'} · GLM 3D Replay`;

    // Update URL params without reloading
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('report', data.meta.reportCode);
      u.searchParams.set('fight', String(data.meta.id));
      window.history.replaceState(null, '', u.toString());
    } catch (_) {}

    // Adaptive YouTube Video button (only shown when this raid night has a synced video)
    const hasVideo = !!data.meta.videoId;
    els.ytToggleBtn.hidden = !hasVideo;
    if (!hasVideo && ytOpen) setYtOpen(false);
    else if (hasVideo && ytReady && ytPlayer && typeof ytPlayer.getVideoData === 'function') {
      const vd = ytPlayer.getVideoData();
      if (vd && vd.video_id && vd.video_id !== data.meta.videoId && ytPlayer.cueVideoById) {
        ytPlayer.cueVideoById(data.meta.videoId, videoOffset);
      }
    }

    // Dynamic camera preset buttons 3 / 4 / 5 per roster
    const p3 = players.find((p) => p.name === 'So Gun' && p.role === 'tank') || players.find((p) => p.role === 'tank') || players[0];
    const p4 = players.find((p) => p.name === 'Curry Supersaiyan' && p.id !== (p3 && p3.id))
      || players.find((p) => p.role === 'tank' && p.id !== (p3 && p3.id))
      || players.find((p) => p.role === 'healer' && p.id !== (p3 && p3.id))
      || players.find((p) => p.id !== (p3 && p3.id));
    const p5 = players.find((p) => p.name === 'Arleo Oo' && p.id !== (p3 && p3.id) && p.id !== (p4 && p4.id))
      || players.find((p) => p.role === 'healer' && p.id !== (p3 && p3.id) && p.id !== (p4 && p4.id))
      || players.find((p) => p.id !== (p3 && p3.id) && p.id !== (p4 && p4.id));
    for (const [btn, plr, slotNum] of [[els.camSlot3, p3, 3], [els.camSlot4, p4, 4], [els.camSlot5, p5, 5]]) {
      if (!btn) continue;
      if (plr) {
        btn.hidden = false;
        btn.dataset.cam = String(plr.id);
        btn.title = `Follow ${plr.name} (${plr.role.toUpperCase()}) (${slotNum})`;
      } else {
        btn.hidden = true;
      }
    }

    // Build dynamic boss frames
    buildBossFramesDOM();

    // Build raid frames
    els.raidGrid.innerHTML = '';
    rfCards.clear();
    const roleGlyph = { tank: '🛡', healer: '+', dps: '' };
    for (const p of players) {
      const col = CLASS_HEX[p.cls] || '#ccc';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'rf-card';
      card.title = `${p.name} (${p.spec} ${p.cls}), click to inspect`;
      card.innerHTML =
        `<div class="rf-hp-bg"><div class="rf-hp-fill" style="background:${col}"></div>` +
        `<div class="rf-hp-overlay"><span class="rf-role">${roleGlyph[p.role] || ''}</span><span class="rf-name">${escHtml(p.name.split(' ')[0])}</span><span class="rf-pct">100%</span></div>` +
        `<div class="rf-debuffs"></div></div>` +
        `<div class="rf-res-track"><div class="rf-res-fill mana"></div></div>` +
        `<div class="rf-cast-strip"><div class="rf-cast-fill"></div><span class="rf-cast-text"></span></div>`;
      card.addEventListener('click', () => selectActor(p.id, true));
      els.raidGrid.appendChild(card);
      rfCards.set(p.id, {
        card,
        hpFill: card.querySelector('.rf-hp-fill'),
        pct: card.querySelector('.rf-pct'),
        resFill: card.querySelector('.rf-res-fill'),
        debuffs: card.querySelector('.rf-debuffs'),
        castFill: card.querySelector('.rf-cast-fill'),
        castText: card.querySelector('.rf-cast-text'),
      });
    }

    // Build timeline phase segments
    els.timeTotal.textContent = fmtTime(DUR);
    els.timelineSlider.max = DUR;
    els.timelineSlider.style.setProperty('--attr-min', '0');
    els.timelineSlider.style.setProperty('--attr-max', String(DUR));
    els.timelinePhases.innerHTML = '';
    const phases = data.phases && data.phases.length ? data.phases : [{ t: 0, name: 'Phase 1' }];
    for (let i = 0; i < phases.length; i++) {
      const t0 = phases[i].t;
      const t1 = i + 1 < phases.length ? phases[i + 1].t : DUR;
      const w = Math.max(2, ((t1 - t0) / DUR) * 100);
      const seg = document.createElement('div');
      seg.className = 'tp-seg p' + ((i % 3) + 1);
      seg.style.width = w + '%';
      seg.innerHTML = `<span>P${i + 1}</span>`;
      els.timelinePhases.appendChild(seg);
    }

    // Build timeline death & rez pins
    els.timelineMarkers.innerHTML = '';
    for (const d of data.deaths) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tm-pin death';
      btn.style.left = (d.t / DUR) * 100 + '%';
      btn.textContent = '×';
      btn.title = `${fmtTimeShort(d.t)} ${actorName(d.targetId)} died to ${d.ability} (click for recap)`;
      btn.addEventListener('click', (e) => { e.stopPropagation(); openDeathRecap(d); });
      els.timelineMarkers.appendChild(btn);
    }
    for (const r of data.rezzes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tm-pin rez';
      btn.style.left = (r[0] / DUR) * 100 + '%';
      btn.textContent = '+';
      btn.title = `${fmtTimeShort(r[0])} ${actorName(r[1])} rez on ${actorName(r[2])}`;
      btn.addEventListener('click', (e) => { e.stopPropagation(); seekTo(Math.max(0, r[0] - 2)); });
      els.timelineMarkers.appendChild(btn);
    }

    // Build Deaths tab
    els.deathsList.innerHTML = '';
    const deathEvents = [
      ...data.deaths.map((d) => ({ kind: 'death', t: d.t, d })),
      ...data.rezzes.map((r) => ({ kind: 'rez', t: r[0], r })),
    ].sort((a, b) => a.t - b.t);
    if (deathEvents.length === 0) {
      els.deathsList.innerHTML = '<div class="muted" style="padding:8px;font-size:11.5px">Zero deaths on this pull!</div>';
    } else {
      for (const item of deathEvents) {
        const btn = document.createElement('button');
        btn.type = 'button';
        if (item.kind === 'death') {
          const d = item.d;
          const killer = d.killerName || actorName(d.killerId);
          btn.className = 'death-card';
          btn.innerHTML = `<div class="dc-top">${actorSpan(d.targetId)}<span>${fmtTime(d.t)}</span></div><div class="dc-sub">Killed by <strong>${escHtml(d.ability)}</strong> (${escHtml(killer)})</div>`;
          btn.addEventListener('click', () => openDeathRecap(d));
        } else {
          const [rt, sid, tid, abi] = item.r;
          btn.className = 'death-card rez-card';
          btn.innerHTML = `<div class="dc-top">${actorSpan(tid)}<span>${fmtTime(rt)}</span></div><div class="dc-sub"><strong>${escHtml(data.ab[abi] || 'Rez')}</strong> by ${escHtml(actorName(sid))}</div>`;
          btn.addEventListener('click', () => seekTo(Math.max(0, rt - 3)));
        }
        els.deathsList.appendChild(btn);
      }
    }

    // Reset selection & 3D scene
    const mainTank = players.find((p) => p.role === 'tank') || players[0] || data.actors[0];
    selectedId = mainTank ? mainTank.id : 1;
    followId = null;
    els.calloutToast.hidden = true;
    scene.loadFight(data);
    scene.setSelected(selectedId);
    updateCamButtons('overview');
    updateYtOffsetLabel();
    seekTo(0);
  }

  function renderSkillGuide(data) {
    const list = data.skillGuide || [];
    const catLabels = ['MOVE / FRONTAL', 'DODGE AoE', 'SPREAD / POOL', 'DISPEL / REFLECT'];
    const cycleMap = new Map();
    if (list.length === 0) {
      els.skillsList.innerHTML = '<div class="muted" style="padding:8px">No boss skills recorded.</div>';
      return;
    }
    els.skillsList.innerHTML = list.map((sk, idx) => {
      const col = CAT_CSS[sk.cat] || '#f59e0b';
      const killsHtml = sk.kills > 0 ? `<span class="skill-kills">☠ ${sk.kills} kill${sk.kills > 1 ? 's' : ''}</span>` : '';
      const hasTimes = sk.castTimes && sk.castTimes.length > 0;
      return `<div class="skill-card" style="border-left-color:${col}">` +
        `<div class="skill-top">` +
          `<span class="skill-name">${escHtml(sk.name)}</span>` +
          (hasTimes ? `<button type="button" class="skill-jump-btn" data-sk-idx="${idx}">Jump 1/${sk.castTimes.length}</button>` : '') +
        `</div>` +
        `<div class="skill-meta">` +
          `<span style="color:${col};font-weight:700">${catLabels[sk.cat] || 'SKILL'}</span>` +
          `<span>${escHtml(sk.castText)} · ${escHtml(sk.shapeText)}</span>` +
          `<span>${sk.hits} hits · ${fmtCompact(sk.dmg)}</span>` +
          killsHtml +
        `</div>` +
        `<div class="skill-tip-en">${escHtml(sk.tipEn)}</div>` +
        `<div class="skill-tip-zh">${escHtml(sk.tipZh)}</div>` +
      `</div>`;
    }).join('');
    for (const btn of els.skillsList.querySelectorAll('.skill-jump-btn')) {
      btn.addEventListener('click', () => {
        const sk = list[Number(btn.dataset.skIdx)];
        if (!sk || !sk.castTimes.length) return;
        const ci = cycleMap.get(sk.name) || 0;
        const ts = sk.castTimes[ci % sk.castTimes.length];
        cycleMap.set(sk.name, ci + 1);
        btn.textContent = `Jump ${((ci + 1) % sk.castTimes.length) + 1}/${sk.castTimes.length}`;
        setPlaying(false);
        seekTo(Math.max(0, ts - 1.0));
        showCoachBanner(sk.name, 1.0, sk.tipEn, sk.tipZh, sk.cat, false);
      });
    }
  }

  function renderAvoidable(data) {
    const list = data.avoidable || [];
    const cycleMap = new Map();
    if (list.length === 0) {
      els.hitsList.innerHTML = '<div class="muted" style="padding:8px">No avoidable hits recorded!</div>';
      return;
    }
    els.hitsList.innerHTML = list.map((row) => {
      const kHtml = row.kills > 0 ? `<span style="color:#f87171"> · ☠${row.kills}</span>` : '';
      const pills = row.bySkill.map(([abi, cnt, dmg, times]) => {
        const nm = data.ab[abi] || 'Skill';
        const key = `${row.pid}:${abi}`;
        return `<button type="button" class="avoid-pill" data-av-key="${key}" data-pid="${row.pid}" data-times="${times.join(',')}" title="Click to jump to hit">${escHtml(nm)} ×${cnt} (${fmtCompact(dmg)})</button>`;
      }).join('');
      return `<div class="avoid-card">` +
        `<div class="avoid-top">${actorSpan(row.pid)}<span>${row.hits} hits · ${fmtCompact(row.dmg)}${kHtml}</span></div>` +
        `<div class="avoid-pills">${pills}</div>` +
      `</div>`;
    }).join('');
    for (const btn of els.hitsList.querySelectorAll('.avoid-pill')) {
      btn.addEventListener('click', () => {
        const pid = Number(btn.dataset.pid);
        const times = btn.dataset.times.split(',').map(Number).filter((x) => !Number.isNaN(x));
        if (!times.length) return;
        const key = btn.dataset.avKey;
        const ci = cycleMap.get(key) || 0;
        const ts = times[ci % times.length];
        cycleMap.set(key, ci + 1);
        selectActor(pid, true);
        setPlaying(false);
        seekTo(Math.max(0, ts - 1.5));
      });
    }
  }

  function returnToGlm() {
    const bossId = DATA && DATA.meta ? DATA.meta.bossId : null;
    const glmBest = bossId != null ? glmBestByBoss.get(bossId) : null;
    const targetKey = (glmBest && glmBest.key) || lastGlmFightKey || INDEX.defaultKey;
    if (targetKey && fightByKey.has(targetKey)) loadFightByKey(targetKey);
  }

  function renderReferences(data) {
    const curBossId = data && data.meta ? data.meta.bossId : null;
    const curKey = data && data.meta ? data.meta.key : null;
    const hasMatch = references.some((r) => r.bossId === curBossId);
    if (els.tabRefBtn) {
      els.tabRefBtn.textContent = hasMatch ? '★ Ref' : 'Ref';
      els.tabRefBtn.classList.toggle('has-ref-match', hasMatch);
    }
    if (!els.refList) return;
    if (references.length === 0) {
      els.refList.innerHTML = '<div class="muted" style="padding:8px;font-size:11.5px">No reference kills added yet.</div>';
      return;
    }
    const sorted = references.slice().sort((a, b) => {
      const am = a.bossId === curBossId ? 0 : 1;
      const bm = b.bossId === curBossId ? 0 : 1;
      if (am !== bm) return am - bm;
      return a.duration - b.duration;
    });
    const intro = '<div class="ref-intro">Watch how other guilds clear the same boss in 3D, with comp and kill-speed comparisons against GLM.</div>';
    const cards = sorted.map((r) => {
      const isMatch = r.bossId === curBossId;
      const isWatching = r.key === curKey;
      const statusTxt = r.kill ? 'DOWN' : `WIPE ${r.bossPct.toFixed(1)}%`;
      const regTxt = r.region ? ` · ${escHtml(r.region)}` : '';
      const compTxt = r.compText ? ` · ${escHtml(r.compText)}` : '';
      const glmBest = glmBestByBoss.get(r.bossId);
      let cmpHtml = '';
      if (glmBest) {
        if (glmBest.kill) {
          const diff = Math.round(glmBest.duration - r.duration);
          const diffStr = diff > 0
            ? ` · ${fmtTimeShort(diff)} faster`
            : (diff < 0 ? ` · ${fmtTimeShort(-diff)} slower` : ' · tied speed');
          cmpHtml = `<div class="ref-compare">vs GLM best: Down ${escHtml(glmBest.durText)} (${glmBest.deathCount} death${glmBest.deathCount === 1 ? '' : 's'})${diffStr}</div>`;
        } else {
          cmpHtml = `<div class="ref-compare">vs GLM best: Wipe ${glmBest.bossPct.toFixed(1)}% (${escHtml(glmBest.durText)})</div>`;
        }
      }
      const wclSuffix = r.wclTab ? `&type=${encodeURIComponent(r.wclTab)}` : '';
      const wclUrl = `https://forever.warcraftlogs.com/reports/${encodeURIComponent(r.reportCode)}?fight=${r.id}${wclSuffix}`;
      const pill = isWatching
        ? '<span class="ref-match-pill watching">WATCHING</span>'
        : (isMatch ? '<span class="ref-match-pill">MATCHES BOSS</span>' : '');
      const actions = isWatching
        ? `<button type="button" class="ref-watch-btn" disabled>Watching</button><button type="button" class="ref-watch-btn back-glm" data-ref-back="1">← Back to GLM</button>`
        : `<button type="button" class="ref-watch-btn" data-ref-key="${escHtml(r.key)}">Watch 3D Replay</button>`;
      return `<div class="ref-card${isMatch ? ' match' : ''}${isWatching ? ' watching' : ''}">` +
        `<div class="ref-card-head"><span class="ref-badge">REF</span><span class="ref-guild">${escHtml(r.guild)}${regTxt}</span>${pill}</div>` +
        `<div class="ref-boss-line">${escHtml(r.short)} · ${escHtml(r.raidShort)} · ${escHtml(r.date)}</div>` +
        `<div class="ref-stats-row">${statusTxt} · ${escHtml(r.durText)} · ${r.deathCount} death${r.deathCount === 1 ? '' : 's'}${compTxt}</div>` +
        cmpHtml +
        (r.note ? `<div class="ref-note">${escHtml(r.note)}</div>` : '') +
        `<div class="ref-card-actions">${actions}<a class="ref-wcl-btn" href="${wclUrl}" target="_blank" rel="noopener noreferrer">WCL ↗</a></div>` +
      `</div>`;
    }).join('');
    els.refList.innerHTML = intro + cards;
    for (const btn of els.refList.querySelectorAll('[data-ref-key]')) {
      btn.addEventListener('click', () => loadFightByKey(btn.dataset.refKey));
    }
    for (const btn of els.refList.querySelectorAll('[data-ref-back]')) {
      btn.addEventListener('click', () => returnToGlm());
    }
  }

  function showCoachBanner(name, remSec, tipEn, tipZh, cat, isAutoPause) {
    const col = CAT_CSS[cat] || '#fbbf24';
    els.coachBanner.hidden = false;
    els.coachBanner.style.borderColor = col;
    els.coachBadge.textContent = isAutoPause ? 'COACH PAUSE' : 'SKILL TIP';
    els.coachBadge.style.color = col;
    els.coachTitle.textContent = name;
    els.coachRem.textContent = remSec > 0 ? `${remSec.toFixed(1)}s to impact` : 'Impact';
    els.coachTipEn.textContent = tipEn;
    els.coachTipZh.textContent = tipZh;
  }

  async function loadFightByKey(key) {
    const rec = fightByKey.get(String(key));
    const disp = rec ? `#${rec.fight.id} (${rec.raid.shortName})` : key;
    els.bossFrames.innerHTML = '<div class="boss-loading">Loading ' + escHtml(disp) + '…</div>';
    try {
      const data = await fetchFightData(key);
      activateFight(data);
    } catch (err) {
      els.bossFrames.innerHTML = '<div class="boss-loading" style="color:#f87171">' + escHtml(err.message) + '</div>';
    }
  }

  els.raidSelect.addEventListener('change', (e) => {
    const groupKey = populateDateSelect(e.target.value);
    const fkey = groupKey ? populateFightSelect(groupKey) : null;
    if (fkey) loadFightByKey(fkey);
  });
  els.dateSelect.addEventListener('change', (e) => {
    const fkey = populateFightSelect(e.target.value);
    if (fkey) loadFightByKey(fkey);
  });
  els.fightSelect.addEventListener('change', (e) => loadFightByKey(e.target.value));
  if (els.refBackBtn) els.refBackBtn.addEventListener('click', () => returnToGlm());

  function openDeathRecap(d) {
    activeDeathRecap = d;
    els.deathDialogTitle.textContent = `Death Recap: ${actorName(d.targetId)} (${fmtTime(d.t)})`;
    els.deathDialogSub.textContent = `Fatal blow: ${d.ability} by ${d.killerName || actorName(d.killerId)}`;
    const rows = (d.recap || []).slice().reverse();
    els.deathRecapBody.innerHTML = rows.map((r, idx) => {
      const [et, kind, sid, abi, amt, ok, hpAfter] = r;
      const abName = DATA.ab[abi] || 'Unknown';
      const rel = (et - d.t).toFixed(2) + 's';
      const cls = kind === 'd' ? (idx === 0 ? 'row-dmg row-fatal' : 'row-dmg') : kind === 'h' ? 'row-heal' : 'row-abs';
      const sign = kind === 'd' ? '−' : kind === 'h' ? '+' : '';
      const amtStr = amt > 0 ? `${sign}${fmtNum(amt)}${ok > 0 ? ` (${fmtNum(ok)} OK)` : ''}` : (kind === 'a' ? 'Debuff' : '0');
      return `<tr class="${cls}"><td>${rel}</td><td>${escHtml(actorName(sid))}</td><td>${escHtml(abName)}</td><td class="num amt">${amtStr}</td><td class="num">${fmtNum(hpAfter)}</td></tr>`;
    }).join('');
    if (!els.deathDialog.open) els.deathDialog.showModal();
  }

  els.deathJumpBtn.addEventListener('click', () => {
    if (activeDeathRecap) {
      selectActor(activeDeathRecap.targetId, true);
      seekTo(Math.max(0, activeDeathRecap.t - 5));
      els.deathDialog.close();
    }
  });
  els.deathDialog.addEventListener('close', () => { els.deathDialog.returnValue = ''; });

  function selectActor(id, alsoFocus) {
    if (!actorById.has(id)) return;
    selectedId = id;
    scene.setSelected(id);
    if (alsoFocus) {
      followId = id;
      scene.setFollow(id);
      updateCamButtons(String(id));
    }
    els.inspFollowBtn.setAttribute('aria-pressed', String(followId === id));
    if (lastState) updateUI(lastState, true);
  }

  function updateCamButtons(activeKey) {
    for (const b of document.querySelectorAll('.cam-btn')) {
      b.classList.toggle('active', b.dataset.cam === activeKey);
    }
  }

  function showCallout(c) {
    if (!showCallouts) return;
    els.calloutToast.hidden = false;
    els.calloutToast.className = 'callout-toast kind-' + (c.kind || 'info');
    els.calloutBadge.textContent = (c.kind || 'info').toUpperCase();
    els.calloutTitle.textContent = c.title;
    els.calloutText.textContent = c.text;
    clearTimeout(calloutHideTimer);
    calloutHideTimer = setTimeout(() => { els.calloutToast.hidden = true; }, 5500);
  }
  els.calloutClose.addEventListener('click', () => { els.calloutToast.hidden = true; });

  // YouTube IFrame API sync
  function updateYtOffsetLabel() {
    els.ytOffsetVal.textContent = fmtHMS(videoOffset);
    const vid = (DATA && DATA.meta.videoId) || 'oz-zM1LpyiI';
    els.ytExtLink.href = `https://www.youtube.com/watch?v=${vid}&t=${Math.max(0, Math.floor(videoOffset + currentTime))}s`;
  }
  function ensureYtLoaded() {
    if (ytPlayer || document.getElementById('yt-api-script')) return;
    window.onYouTubeIframeAPIReady = () => {
      ytPlayer = new window.YT.Player('yt-player', {
        videoId: (DATA && DATA.meta.videoId) || 'oz-zM1LpyiI',
        playerVars: { start: Math.floor(videoOffset + currentTime), rel: 0, modestbranding: 1, playsinline: 1 },
        events: { onReady: () => { ytReady = true; syncYt(true); } },
      });
    };
    const s = document.createElement('script');
    s.id = 'yt-api-script';
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }
  function syncYt(forceSeek) {
    if (!ytOpen || !ytReady || !ytPlayer || typeof ytPlayer.seekTo !== 'function') return;
    const target = Math.max(0, videoOffset + currentTime);
    const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : target;
    if (forceSeek || Math.abs(cur - target) > 1.8) ytPlayer.seekTo(target, true);
    const ytRate = speed <= 0.25 ? 0.25 : speed <= 0.5 ? 0.5 : speed <= 1 ? 1 : 2;
    if (ytPlayer.setPlaybackRate) ytPlayer.setPlaybackRate(ytRate);
    if (isPlaying && ytPlayer.getPlayerState && ytPlayer.getPlayerState() !== 1) ytPlayer.playVideo();
    else if (!isPlaying && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1) ytPlayer.pauseVideo();
  }
  function setYtOpen(open) {
    ytOpen = open;
    els.ytDock.hidden = !open;
    els.ytToggleBtn.setAttribute('aria-pressed', String(open));
    if (open) { ensureYtLoaded(); syncYt(true); }
    else if (ytReady && ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
  }
  els.ytToggleBtn.addEventListener('click', () => setYtOpen(!ytOpen));
  els.ytCloseBtn.addEventListener('click', () => setYtOpen(false));
  for (const btn of document.querySelectorAll('.nudge-btn')) {
    btn.addEventListener('click', () => {
      videoOffset = Math.max(0, videoOffset + Number(btn.dataset.nudge));
      updateYtOffsetLabel();
      syncYt(true);
    });
  }

  function syncSlider() {
    els.timelineSlider.value = currentTime.toFixed(2);
    els.timelineSlider.style.setProperty('--control-value', String(currentTime));
    els.timelineSlider.setAttribute('aria-valuetext', `${fmtTime(currentTime)} of ${fmtTime(DUR)}`);
    els.timeNow.textContent = fmtTime(currentTime);
  }
  function seekTo(t) {
    if (!DATA) return;
    currentTime = Math.max(0, Math.min(DUR, t));
    prevTime = currentTime;
    scene.clearFCT();
    lastCalloutIdx = -1;
    for (let i = 0; i < DATA.callouts.length; i++) {
      if (DATA.callouts[i].t <= currentTime) lastCalloutIdx = i;
    }
    lastCoachIdx = -1;
    const cs = DATA.coachStops || [];
    for (let i = 0; i < cs.length; i++) {
      if (cs[i][0] <= currentTime) lastCoachIdx = i;
    }
    syncSlider();
    lastState = evaluateState(currentTime);
    updateUI(lastState, true);
    updateYtOffsetLabel();
    syncYt(true);
  }
  function setPlaying(play) {
    sfx.unlock();
    isPlaying = play;
    els.playBtn.textContent = play ? '❚❚' : '▶';
    els.playBtn.setAttribute('aria-label', play ? 'Pause' : 'Play');
    if (play) els.coachBanner.hidden = true;
    if (play && currentTime >= DUR - 0.05) seekTo(0);
    syncYt(false);
  }

  els.playBtn.addEventListener('click', () => setPlaying(!isPlaying));
  els.stepBackBtn.addEventListener('click', () => seekTo(currentTime - 5));
  els.stepFwdBtn.addEventListener('click', () => seekTo(currentTime + 5));
  els.timelineSlider.addEventListener('input', () => seekTo(parseFloat(els.timelineSlider.value) || 0));

  for (const b of document.querySelectorAll('.spd-btn')) {
    b.addEventListener('click', () => {
      speed = parseFloat(b.dataset.speed);
      for (const x of document.querySelectorAll('.spd-btn')) x.classList.toggle('active', x === b);
      syncYt(false);
    });
  }
  for (const b of document.querySelectorAll('.cam-btn')) {
    b.addEventListener('click', () => {
      if (!DATA) return;
      const k = b.dataset.cam;
      if (k !== 'overview' && k !== 'boss' && !actorById.has(Number(k))) return;
      scene.setCameraPreset(k, lastState);
      followId = (k === 'overview' || k === 'boss') ? null : Number(k);
      if (followId != null) selectedId = followId;
      els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));
      updateCamButtons(k);
      if (lastState) updateUI(lastState, true);
    });
  }
  els.inspFollowBtn.addEventListener('click', () => {
    if (followId === selectedId) { followId = null; scene.setFollow(null); }
    else { followId = selectedId; scene.setFollow(selectedId); }
    els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));
  });
  els.inspTargetBtn.addEventListener('click', () => {
    const tid = lastState && lastState.actors.get(selectedId) ? lastState.actors.get(selectedId).targetId : null;
    if (tid != null && tid !== selectedId) selectActor(tid, true);
  });
  document.getElementById('range-ring-select').addEventListener('change', (e) => scene.setOption('rangeRingYd', Number(e.target.value)));
  const playerVfxSel = document.getElementById('opt-player-vfx');
  if (playerVfxSel) {
    playerVfxSel.addEventListener('change', (e) => scene.setOption('playerVfxMode', e.target.value));
  }

  const optMap = [
    ['opt-nameplates', 'nameplates'],
    ['opt-debuffs', 'debuffIcons'],
    ['opt-skills', 'skillTags'],
    ['opt-all-targets', 'allTargets'],
    ['opt-aggro', 'aggro'],
    ['opt-fct', 'fct'],
    ['opt-telegraphs', 'telegraphs'],
    ['opt-zone-labels', 'zoneLabels'],
    ['opt-warn-rings', 'warnRings'],
    ['opt-hitboxes', 'hitboxes'],
    ['opt-grid', 'grid'],
  ];
  for (const [elId, key] of optMap) {
    document.getElementById(elId).addEventListener('change', (e) => {
      scene.setOption(key, e.target.checked);
      if (key === 'allTargets') els.targetsToggleBtn.setAttribute('aria-pressed', String(e.target.checked));
    });
  }
  function toggleCoach() {
    coachMode = !coachMode;
    els.coachBtn.setAttribute('aria-pressed', String(coachMode));
    if (!coachMode) els.coachBanner.hidden = true;
  }
  els.coachBtn.addEventListener('click', toggleCoach);
  els.coachResumeBtn.addEventListener('click', () => { els.coachBanner.hidden = true; setPlaying(true); });
  els.coachOffBtn.addEventListener('click', () => { coachMode = false; els.coachBtn.setAttribute('aria-pressed', 'false'); els.coachBanner.hidden = true; });
  els.targetsToggleBtn.addEventListener('click', () => {
    const chk = document.getElementById('opt-all-targets');
    chk.checked = !chk.checked;
    scene.setOption('allTargets', chk.checked);
    els.targetsToggleBtn.setAttribute('aria-pressed', String(chk.checked));
  });
  document.getElementById('opt-callouts').addEventListener('change', (e) => {
    showCallouts = e.target.checked;
    if (!showCallouts) els.calloutToast.hidden = true;
  });

  function toggleMute() {
    sfx.muted = !sfx.muted;
    els.muteBtn.setAttribute('aria-pressed', String(sfx.muted));
    els.muteBtn.textContent = sfx.muted ? 'Muted' : 'SFX';
  }
  els.muteBtn.addEventListener('click', toggleMute);
  function setHudHidden(hidden) {
    els.hud.classList.toggle('hidden-hud', hidden);
    els.unhideBtn.hidden = !hidden;
  }
  els.hideBtn.addEventListener('click', () => setHudHidden(true));
  els.unhideBtn.addEventListener('click', () => setHudHidden(false));

  for (const b of document.querySelectorAll('.collapse-btn[data-collapse]')) {
    b.addEventListener('click', () => {
      document.getElementById(b.dataset.collapse).classList.add('collapsed');
      document.getElementById(b.dataset.collapse === 'hud-left' ? 'reopen-left' : 'reopen-right').hidden = false;
    });
  }
  document.getElementById('reopen-left').addEventListener('click', (e) => { document.getElementById('hud-left').classList.remove('collapsed'); e.currentTarget.hidden = true; });
  document.getElementById('reopen-right').addEventListener('click', (e) => { document.getElementById('hud-right').classList.remove('collapsed'); e.currentTarget.hidden = true; });

  for (const tb of document.querySelectorAll('.tab-btn')) {
    tb.addEventListener('click', () => {
      const tab = tb.dataset.tab;
      for (const x of document.querySelectorAll('.tab-btn')) {
        const on = x === tb;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
      }
      for (const p of document.querySelectorAll('.tab-pane')) {
        const on = p.id === 'pane-' + tab;
        p.hidden = !on;
        p.classList.toggle('active', on);
      }
      if (lastState) updateUI(lastState, true);
    });
  }
  for (const p of document.querySelectorAll('[data-metric]')) {
    p.addEventListener('click', () => {
      activeMetric = p.dataset.metric;
      for (const x of document.querySelectorAll('[data-metric]')) x.classList.toggle('active', x === p);
      if (lastState) updateUI(lastState, true);
    });
  }
  for (const p of document.querySelectorAll('[data-logcat]')) {
    p.addEventListener('click', () => {
      activeLogCat = p.dataset.logcat;
      for (const x of document.querySelectorAll('[data-logcat]')) x.classList.toggle('active', x === p);
      if (lastState) updateUI(lastState, true);
    });
  }
  document.getElementById('log-selected-only').addEventListener('change', (e) => {
    logSelectedOnly = e.target.checked;
    if (lastState) updateUI(lastState, true);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
    if (els.deathDialog.open) return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!isPlaying); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); seekTo(currentTime - 5); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); seekTo(currentTime + 5); }
    else if (e.code === 'KeyH') setHudHidden(!els.hud.classList.contains('hidden-hud'));
    else if (e.code === 'KeyC') toggleCoach();
    else if (e.code === 'KeyM') toggleMute();
    else if (e.key === '1') document.querySelector('.cam-btn[data-cam="overview"]').click();
    else if (e.key === '2') document.querySelector('.cam-btn[data-cam="boss"]').click();
    else if (e.key === '3' && els.camSlot3 && !els.camSlot3.hidden) els.camSlot3.click();
    else if (e.key === '4' && els.camSlot4 && !els.camSlot4.hidden) els.camSlot4.click();
    else if (e.key === '5' && els.camSlot5 && !els.camSlot5.hidden) els.camSlot5.click();
  });

  function evaluateState(t) {
    const actorsMap = new Map();
    const aurasByActor = new Map();
    for (const au of DATA.auras) {
      if (t >= au[0] && t <= au[1]) {
        const nm = DATA.ab[au[3]];
        const rem = Math.max(0, au[1] - t);
        const dur = Math.max(0.2, au[1] - au[0]);
        let list = aurasByActor.get(au[2]);
        if (!list) { list = []; aurasByActor.set(au[2], list); }
        const existing = list.find((x) => x.name === nm);
        if (!existing) list.push({ name: nm, rem, dur, isBuff: !!au[4] });
        else if (rem > existing.rem) { existing.rem = rem; existing.dur = dur; }
      }
    }

    for (const a of DATA.actors) {
      const p = samplePos(a.pos, t);
      const bossDead = a.isBoss && a.deathT != null && t >= a.deathT - 0.08;
      const dead = a.isBoss ? bossDead : isDeadAt(a.id, t);
      const hp = dead ? 0 : sampleHp(a.hp, t, a.maxHp);
      const res = a.isBoss ? { amt: 0, max: 0, type: 1 } : sampleRes(a.res, t, a.resType, a.maxRes);
      const au = aurasByActor.get(a.id) || [];
      actorsMap.set(a.id, {
        id: a.id,
        cls: a.cls,
        isBoss: a.isBoss,
        x: p.x,
        z: p.z,
        renderX: p.x,
        renderY: 0,
        renderZ: p.z,
        facing: p.f,
        hp,
        maxHp: a.maxHp,
        res,
        dead,
        targetId: sampleTarget(a.targets, t),
        cast: sampleCast(sortedCastsById.get(a.id), t),
        auras: au.filter((x) => x.name !== "Elune's Grace" && x.name !== 'Lightning Aura'),
        shielded: au.some((x) => x.name === "Elune's Grace"),
        lightningAura: au.some((x) => x.name === 'Lightning Aura'),
      });
    }

    let activeLeap = null;
    for (const sl of DATA.stormLeaps) {
      if (t >= sl[0] && t <= sl[1]) { activeLeap = sl; break; }
    }

    let activeChargedShot = null;
    const csIdx = DATA.ab.indexOf('Charged Shot');
    if (csIdx >= 0) {
      for (const bc of DATA.bossCasts) {
        if (bc[4] === csIdx && bc[3] > 0 && bc[1] - bc[0] >= 0.4 && t >= bc[0] && t <= bc[1]) {
          activeChargedShot = { tStart: bc[0], tEnd: bc[1], srcId: bc[2], tgtId: bc[3] };
          break;
        }
      }
    }

    const activeVfx = [];
    const vArr = DATA.vfx;
    let lo = 0, hi = vArr.length;
    const minT = t - 3.3;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (vArr[mid][0] < minT) lo = mid + 1; else hi = mid;
    }
    for (let i = lo; i < vArr.length && vArr[i][0] <= t; i++) activeVfx.push(vArr[i]);
    const activeRicochet = DATA.ricochet.filter((r) => t >= r[0] && t <= r[0] + 1.15);

    const activeTelegraphs = [];
    const tArr = DATA.telegraphs || [];
    for (let i = 0; i < tArr.length; i++) {
      const tg = tArr[i];
      if (tg[0] > t) break;
      if (t <= tg[2]) activeTelegraphs.push(tg);
    }
    const activeBossAuras = (DATA.bossAuras || []).filter((ba) => t >= ba[0] && t <= ba[1]);

    // Active / recent player casts for upgraded 9-class 3D skill VFX (no fight recompilation required)
    const LONG_PLAYER_VFX = new Set([
      'Consecration', 'Power Word: Shield', 'Ice Barrier', 'Holy Shield',
      'Searing Totem', 'Healing Stream Totem', 'Mana Spring Totem',
    ]);
    const activePlayerCasts = [];
    for (const p of players) {
      const ps = actorsMap.get(p.id);
      if (!ps || ps.dead) continue;
      const casts = sortedCastsById.get(p.id);
      if (!casts || casts.length === 0 || t < casts[0][0]) continue;
      let loC = 0, hiC = casts.length - 1;
      while (loC < hiC) {
        const mid = (loC + hiC + 1) >> 1;
        if (casts[mid][0] <= t) loC = mid; else hiC = mid - 1;
      }
      let added = 0;
      for (let i = loC; i >= 0 && loC - i < 6 && added < 2; i--) {
        const [ts, te, tgtId, abi] = casts[i];
        if (t - te > 4.5) break;
        const nm = DATA.ab[abi] || '';
        const keepSec = LONG_PLAYER_VFX.has(nm) ? 4.2 : 0.78;
        if (t >= ts && t <= te + keepSec) {
          activePlayerCasts.push([ts, te, p.id, tgtId, abi, p.cls]);
          added++;
        }
      }
    }

    let phase = 1;
    for (let i = 0; i < DATA.phases.length; i++) {
      if (t >= DATA.phases[i].t) phase = i + 1;
    }

    return { t, actors: actorsMap, activeLeap, activeChargedShot, activeVfx, activeRicochet, activeTelegraphs, activeBossAuras, activePlayerCasts, phase };
  }

  function getMeterTotal(metric, pid, t) {
    const arr = DATA.meters[metric][String(pid)];
    if (!arr) return 0;
    const idx = Math.min(arr.length - 1, Math.max(0, Math.floor(t / DATA.meters.step)));
    return arr[idx] || 0;
  }

  function processCrossedEvents(t0, t1) {
    if (t1 <= t0 || t1 - t0 > 1.0) return;
    if (coachMode && DATA.coachStops) {
      for (let i = 0; i < DATA.coachStops.length; i++) {
        const [ts, th, aidx, tipEn, tipZh, cat] = DATA.coachStops[i];
        if (ts > t0 && ts <= t1 && i !== lastCoachIdx) {
          lastCoachIdx = i;
          setPlaying(false);
          sfx.playCastWarn();
          showCoachBanner(DATA.ab[aidx] || 'Boss Skill', Math.max(0.1, th - t1), tipEn, tipZh, cat, true);
          break;
        }
      }
    }
    for (let i = 0; i < DATA.callouts.length; i++) {
      const c = DATA.callouts[i];
      if (c.t > t0 && c.t <= t1 && i !== lastCalloutIdx) {
        lastCalloutIdx = i;
        showCallout(c);
        if (c.kind === 'phase') sfx.playPhase();
        else if (c.kind === 'death') sfx.playDeath();
        else if (c.kind === 'rez' || c.kind === 'kill') sfx.playRez();
      }
    }
    const csIdx = DATA.ab.indexOf('Charged Shot');
    if (csIdx >= 0) {
      for (const bc of DATA.bossCasts) {
        if (bc[4] === csIdx && bc[0] > t0 && bc[0] <= t1 && bc[1] - bc[0] > 1.0) sfx.playCastWarn();
      }
    }
    for (const sl of DATA.stormLeaps) {
      if (sl[0] > t0 && sl[0] <= t1) sfx.playLeap();
    }
    if (scene.opts.fct) {
      const log = DATA.combatLog;
      let lo = 0, hi = log.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (log[mid][0] <= t0) lo = mid + 1; else hi = mid;
      }
      for (let i = lo; i < log.length && log[i][0] <= t1; i++) {
        const [, cat, , tid, , amt, ht] = log[i];
        if (cat === 1 && amt > 0) scene.spawnFCT(tid, '−' + fmtNum(amt), amt >= 4000 ? '#ff4d6d' : '#fca5a5', amt >= 3000);
        else if (cat === 2) scene.spawnFCT(tid, 'DEAD', '#ff595e', true);
        else if (cat === 3) scene.spawnFCT(tid, 'REZ!', '#34d399', true);
        else if (cat === 6 && amt >= 1100) scene.spawnFCT(tid, fmtNum(amt) + (ht === 2 ? '!' : ''), ht === 2 ? '#fde047' : '#ffffff', ht === 2);
        else if (cat === 7 && amt >= 1000) scene.spawnFCT(tid, '+' + fmtNum(amt), '#6ee7b7', ht === 2);
      }
    }
  }

  function updateUI(state, force) {
    if (!DATA || !state) return;
    const now = performance.now();
    if (!force && now - lastUiUpdate < 110) return;
    lastUiUpdate = now;
    const t = state.t;

    els.phaseBadge.textContent = 'Phase ' + state.phase;
    els.phaseBadge.className = 'phase-badge phase-' + Math.min(3, state.phase);

    // Boss frames
    if (DATA.meta.sharedHp && bosses.length === 2) {
      const sA = state.actors.get(bosses[0].id);
      const sB = state.actors.get(bosses[1].id);
      const hp = (sA.dead || sB.dead) ? 0 : Math.min(sA.hp, sB.hp);
      const max = Math.max(sA.maxHp, sB.maxHp);
      const sh = bossUI.get('shared');
      if (sh) {
        sh.txt.textContent = `${fmtNum(hp)} / ${fmtNum(max)}`;
        sh.pct.textContent = Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100)).toFixed(1) + '%';
        sh.fill.style.width = Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100)) + '%';
      }
    }
    for (const b of bosses) {
      const bs = state.actors.get(b.id);
      const ui = bossUI.get(b.id);
      if (!bs || !ui) continue;
      if (ui.fill) {
        const pct = Math.max(0, Math.min(100, (bs.hp / Math.max(1, b.maxHp)) * 100));
        ui.fill.style.width = pct + '%';
        if (ui.pct) ui.pct.textContent = bs.dead ? 'DEAD' : pct.toFixed(bosses.length >= 3 ? 0 : 1) + '%';
        if (ui.txt) ui.txt.textContent = `${fmtNum(bs.hp)} / ${fmtNum(b.maxHp)}`;
      }
      if (ui.state) {
        ui.chip.className = 'boss-chip' + (bs.shielded || bs.dead ? ' shielded' : ' active') + (bs.lightningAura ? ' aura' : '');
        ui.state.textContent = bs.dead ? 'Dead' : (bs.shielded ? "Elune's Grace" : (bs.lightningAura ? 'Lightning Aura' : 'Active'));
      } else {
        ui.chip.className = 'boss-chip' + (bs.dead ? ' shielded' : ' active');
      }
      if (bs.dead || bs.shielded) {
        ui.tgt.textContent = '→ -';
        ui.tgt.style.color = '#64748b';
        ui.castWrap.classList.remove('casting');
        ui.castFill.style.width = '0%';
        ui.castText.textContent = bs.dead ? 'Defeated' : "Elune's Grace";
      } else {
        const ta = bs.targetId != null ? actorById.get(bs.targetId) : null;
        ui.tgt.textContent = ta ? '→ ' + ta.name.split(' ')[0] : '→ -';
        ui.tgt.style.color = ta ? (CLASS_HEX[ta.cls] || '#fff') : '#94a3b8';
        const c = bs.cast;
        if (c && c.active) {
          ui.castWrap.classList.add('casting');
          ui.castFill.style.width = Math.max(4, Math.min(100, c.progress * 100)) + '%';
          ui.castFill.style.background = c.name === 'Charged Shot' ? 'linear-gradient(90deg, #b91c1c, #f59e0b)' : 'linear-gradient(90deg, #6d28d9, #c084fc)';
          ui.castText.textContent = `${c.name} (${Math.max(0, c.tEnd - t).toFixed(1)}s)`;
        } else if (c) {
          ui.castWrap.classList.remove('casting');
          ui.castFill.style.width = '100%';
          ui.castFill.style.background = 'rgba(255,255,255,0.1)';
          ui.castText.textContent = c.name;
        } else {
          ui.castWrap.classList.remove('casting');
          ui.castFill.style.width = '0%';
          ui.castText.textContent = 'Melee / Auto';
        }
      }
    }

    // Raid frames
    let alive = 0;
    for (const p of players) {
      const s = state.actors.get(p.id);
      const ui = rfCards.get(p.id);
      if (!s || !ui) continue;
      if (!s.dead) alive++;
      const hpPct = Math.max(0, Math.min(100, (s.hp / Math.max(1, s.maxHp)) * 100));
      ui.hpFill.style.width = hpPct + '%';
      ui.pct.textContent = s.dead ? 'DEAD' : Math.round(hpPct) + '%';
      ui.card.classList.toggle('dead', s.dead);
      ui.card.classList.toggle('selected', p.id === selectedId);
      const rPct = s.dead ? 0 : Math.max(0, Math.min(100, (s.res.amt / Math.max(1, s.res.max)) * 100));
      ui.resFill.style.width = rPct + '%';
      ui.resFill.className = 'rf-res-fill ' + (s.res.type === 1 ? 'rage' : s.res.type === 3 ? 'energy' : 'mana');
      if (s.auras.length > 0 && !s.dead) {
        ui.debuffs.innerHTML = s.auras.slice(0, 3).map((au) => {
          const dm = DEBUFF_META[au.name] || { border: AURA_HEX[au.name] || '#ef4444', bg: '#2b0d14', code: '!' };
          return `<span class="rf-db-dot" style="border-color:${dm.border};background:${dm.bg}" title="${escHtml(au.name)} (${au.rem.toFixed(1)}s)">${dm.code}</span>`;
        }).join('');
      } else if (ui.debuffs.childElementCount > 0) ui.debuffs.innerHTML = '';
      if (!s.dead && s.cast) {
        ui.castFill.style.width = s.cast.active ? (Math.max(5, Math.min(100, s.cast.progress * 100)) + '%') : '0%';
        ui.castText.textContent = s.cast.name;
        ui.castText.style.opacity = s.cast.active ? '1' : String(Math.max(0.35, 1 - s.cast.age / 1.5));
      } else {
        ui.castFill.style.width = '0%';
        ui.castText.textContent = '';
      }
    }
    els.aliveCount.textContent = `${alive}/${players.length}`;

    // Inspector
    const selA = actorById.get(selectedId);
    const selS = state.actors.get(selectedId);
    if (selA && selS) {
      els.inspTitle.textContent = selA.name;
      els.inspTitle.style.color = selA.isBoss ? (selA.accent || '#e2b8ff') : (CLASS_HEX[selA.cls] || '#fff');
      els.inspSub.textContent = selA.isBoss
        ? `Boss · ${selS.dead ? 'Defeated' : (selS.shielded ? 'Shielded' : 'Active')}`
        : `${selA.cls} · ${selA.spec} · ${selA.role.toUpperCase()}${selS.dead ? ' · DEAD' : ''}`;
      els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));
      els.inspHpFill.style.width = Math.max(0, Math.min(100, (selS.hp / Math.max(1, selS.maxHp)) * 100)) + '%';
      els.inspHpVal.textContent = `${fmtCompact(selS.hp)} / ${fmtCompact(selS.maxHp)}`;

      if (selA.isBoss) {
        els.inspResRow.hidden = true;
        els.inspDps.textContent = '-';
        els.inspHps.textContent = '-';
        els.inspDtps.textContent = fmtNum(selS.maxHp / Math.max(1, DUR));
      } else {
        els.inspResRow.hidden = false;
        const rName = selS.res.type === 1 ? 'RG' : selS.res.type === 3 ? 'EN' : 'MP';
        const rCls = selS.res.type === 1 ? 'rage' : selS.res.type === 3 ? 'energy' : 'mana';
        const dispAmt = selS.res.type === 1 ? Math.round(selS.res.amt / 10) : selS.res.amt;
        const dispMax = selS.res.type === 1 ? Math.round(selS.res.max / 10) : selS.res.max;
        els.inspResLabel.textContent = rName;
        els.inspResFill.className = 'insp-bar-fill ' + rCls;
        els.inspResFill.style.width = Math.max(0, Math.min(100, (selS.res.amt / Math.max(1, selS.res.max)) * 100)) + '%';
        els.inspResVal.textContent = `${fmtNum(dispAmt)} / ${fmtNum(dispMax)}`;
        const elapsed = Math.max(1, t);
        els.inspDps.textContent = fmtNum(getMeterTotal('dmg', selA.id, t) / elapsed);
        els.inspHps.textContent = fmtNum(getMeterTotal('heal', selA.id, t) / elapsed);
        els.inspDtps.textContent = fmtNum(getMeterTotal('taken', selA.id, t) / elapsed);
      }
      els.inspPos.textContent = `${selS.renderX.toFixed(1)}, ${selS.renderZ.toFixed(1)}`;

      const tAct = selS.targetId != null ? actorById.get(selS.targetId) : null;
      if (tAct && !selS.dead && !selS.shielded) {
        const isFriendly = !selA.isBoss && !tAct.isBoss;
        els.inspTargetBtn.textContent = tAct.name + (isFriendly ? ' (Ally)' : '');
        els.inspTargetBtn.style.color = isFriendly ? '#4ade80' : '#f87171';
      } else {
        els.inspTargetBtn.textContent = 'None';
        els.inspTargetBtn.style.color = '#73849c';
      }

      const sc = selS.cast;
      if (sc && sc.active && !selS.dead) {
        els.inspCastTrack.classList.add('casting');
        els.inspCastFill.style.width = Math.max(4, Math.min(100, sc.progress * 100)) + '%';
        els.inspCastFill.style.opacity = '0.65';
        els.inspCastText.textContent = sc.name;
        els.inspCastTime.textContent = Math.max(0, sc.tEnd - t).toFixed(1) + 's';
      } else if (sc && !selS.dead) {
        els.inspCastTrack.classList.remove('casting');
        els.inspCastFill.style.width = '100%';
        els.inspCastFill.style.opacity = '0.2';
        els.inspCastText.textContent = sc.name;
        els.inspCastTime.textContent = 'Used';
      } else {
        els.inspCastTrack.classList.remove('casting');
        els.inspCastFill.style.width = '0%';
        els.inspCastText.textContent = selS.dead ? 'Dead' : 'Idle';
        els.inspCastTime.textContent = '';
      }

      const recent = getRecentCasts(sortedCastsById.get(selA.id), t, 5);
      els.inspRecent.innerHTML = recent.length > 0
        ? recent.map(([ts, , ctgt, abi]) => {
            const nm = escHtml(DATA.ab[abi] || 'Skill');
            const tn = ctgt > 0 ? actorName(ctgt).split(' ')[0] : '';
            return `<button type="button" class="recent-row" data-jump="${ts}"><span class="recent-skill">${nm}</span><span class="recent-tgt">${tn ? '→ ' + escHtml(tn) : ''} ${fmtTimeShort(ts)}</span></button>`;
          }).join('')
        : '<span class="muted">No skills cast yet</span>';
      for (const rb of els.inspRecent.querySelectorAll('.recent-row')) {
        rb.addEventListener('click', () => seekTo(Number(rb.dataset.jump)));
      }

      const auraList = [
        ...(selS.shielded ? [{ name: "Elune's Grace", rem: 0 }] : []),
        ...(selS.lightningAura ? [{ name: 'Lightning Aura', rem: 0 }] : []),
        ...selS.auras,
      ];
      els.inspAuras.innerHTML = auraList.length > 0
        ? auraList.map((au) => {
            const col = AURA_HEX[au.name] || '#ef4444';
            const remTxt = au.rem > 0 ? ` · ${au.rem.toFixed(1)}s` : '';
            return `<span class="aura-tag" style="background:${col}33;border-color:${col}">${escHtml(au.name)}${remTxt}</span>`;
          }).join('')
        : '<span class="muted">None</span>';
    }

    // DBM timers
    const upcoming = [];
    for (const [name, info] of Object.entries(DATA.dbm)) {
      const next = info.times.find((tt) => tt > t);
      if (next != null && next - t <= 42) upcoming.push({ name, color: info.color, rem: next - t });
    }
    upcoming.sort((a, b) => a.rem - b.rem);
    els.dbmList.innerHTML = upcoming.length > 0
      ? upcoming.slice(0, 6).map((u) => {
          const pct = Math.max(4, Math.min(100, (1 - u.rem / 30) * 100));
          return `<div class="dbm-row${u.rem <= 3.5 ? ' urgent' : ''}"><div class="dbm-fill" style="width:${pct}%;background:${u.color}"></div><div class="dbm-text"><span>${escHtml(u.name)}</span><span>${u.rem.toFixed(1)}s</span></div></div>`;
        }).join('')
      : '<div class="muted" style="font-size:11px;padding:4px">No major abilities remaining</div>';

    // Meters
    if (!document.getElementById('pane-meters').hidden) {
      const elapsed = Math.max(1, t);
      const rows = players.map((p) => {
        const tot = getMeterTotal(activeMetric, p.id, t);
        return { p, tot, rate: tot / elapsed };
      }).sort((a, b) => b.tot - a.tot);
      const top = Math.max(1, rows[0] ? rows[0].tot : 1);
      els.meterList.innerHTML = rows.slice(0, 14).map((r, i) => {
        const pct = (r.tot / top) * 100;
        const col = CLASS_HEX[r.p.cls] || '#999';
        return `<div class="meter-row" data-meter-id="${r.p.id}"><div class="meter-fill" style="width:${pct}%;background:${col}"></div><div class="meter-text"><span>${i + 1}. ${escHtml(r.p.name.split(' ')[0])}</span><span>${fmtCompact(r.tot)} (${Math.round(r.rate)})</span></div></div>`;
      }).join('');
      for (const mr of els.meterList.querySelectorAll('.meter-row')) {
        mr.addEventListener('click', () => selectActor(Number(mr.dataset.meterId), true));
      }
    }

    // Combat log
    if (!document.getElementById('pane-log').hidden) {
      const log = DATA.combatLog;
      let lo = 0, hi = log.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (log[mid][0] <= t) lo = mid + 1; else hi = mid;
      }
      const picked = [];
      for (let i = lo - 1; i >= 0 && picked.length < 70; i--) {
        const ev = log[i];
        const [, cat, sid, tid] = ev;
        if (logSelectedOnly && sid !== selectedId && tid !== selectedId) continue;
        if (activeLogCat === 'boss' && !(cat === 0 || cat === 1 || cat === 8)) continue;
        if (activeLogCat === 'deaths' && !(cat === 2 || cat === 3)) continue;
        if (activeLogCat === 'dmg' && !(cat === 1 || cat === 6)) continue;
        if (activeLogCat === 'heal' && cat !== 7) continue;
        picked.push(ev);
      }
      els.combatLog.innerHTML = picked.map((ev) => {
        const [et, cat, sid, tid, abi, amt, ht] = ev;
        const ab = escHtml(DATA.ab[abi] || '');
        const ts = `<span class="lt">[${fmtTime(et)}]</span>`;
        if (cat === 8) return `<div class="log-line cat-phase">${ts}${ab}</div>`;
        if (cat === 2) return `<div class="log-line cat-death">${ts}☠ ${actorSpan(tid)} died to <strong>${ab}</strong></div>`;
        if (cat === 3) return `<div class="log-line cat-rez">${ts}✦ ${actorSpan(sid)} rezzed ${actorSpan(tid)} (${ab})</div>`;
        if (cat === 0) return `<div class="log-line cat-boss">${ts}${actorSpan(sid)} casts <strong>${ab}</strong>${tid > 0 ? ' → ' + actorSpan(tid) : ''}</div>`;
        if (cat === 1) return `<div class="log-line">${ts}${actorSpan(sid)} ${ab} → ${actorSpan(tid)} <span class="log-amt-dmg">−${fmtNum(amt)}</span></div>`;
        if (cat === 6) return `<div class="log-line">${ts}${actorSpan(sid)} ${ab} <span class="log-amt-pdmg">${fmtNum(amt)}${ht === 2 ? '*' : ''}</span></div>`;
        if (cat === 7) return `<div class="log-line">${ts}${actorSpan(sid)} ${ab} → ${actorSpan(tid)} <span class="log-amt-heal">+${fmtNum(amt)}</span></div>`;
        if (cat === 5) return `<div class="log-line">${ts}${actorSpan(sid)} dispels ${ab} on ${actorSpan(tid)}</div>`;
        return `<div class="log-line">${ts}${actorSpan(tid)} ${ab}</div>`;
      }).join('') || '<div class="muted" style="padding:6px">No events yet at this timestamp.</div>';
    }
  }

  // Main animation loop
  let lastFrameMs = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastFrameMs) / 1000, 0.1);
    lastFrameMs = now;
    if (DATA && isPlaying) {
      prevTime = currentTime;
      currentTime += dt * speed;
      if (currentTime >= DUR) {
        currentTime = DUR;
        setPlaying(false);
      }
      processCrossedEvents(prevTime, currentTime);
      syncSlider();
      lastState = evaluateState(currentTime);
      updateUI(lastState, false);
    }
    if (DATA && lastState) scene.render(lastState, isPlaying);
  }
  requestAnimationFrame(tick);

  // Initial load from ?report=&fight= query params (default: latest Hyjal kill)
  let initKey = INDEX.defaultKey;
  if (!fightByKey.has(initKey)) {
    const firstFight = INDEX.raids[0]?.dates[0]?.fights[0];
    initKey = firstFight ? firstFight.key : '';
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const qRep = params.get('report');
    const qFight = params.get('fight');
    if (qRep && qFight && fightByKey.has(`${qRep}-${qFight}`)) {
      initKey = `${qRep}-${qFight}`;
    } else if (qFight) {
      for (const k of fightByKey.keys()) {
        if (k.endsWith('-' + qFight)) { initKey = k; break; }
      }
    }
  } catch (_) {}
  const initRec = fightByKey.get(initKey);
  if (initRec) {
    if (initRec.isReference) {
      els.raidSelect.value = 'ref';
      populateDateSelect('ref');
      const refGroupKey = `ref-${initRec.fight.zoneId}`;
      els.dateSelect.value = refGroupKey;
      populateFightSelect(refGroupKey);
    } else {
      els.raidSelect.value = String(initRec.raid.zoneId);
      populateDateSelect(initRec.raid.zoneId);
      els.dateSelect.value = initRec.dateEntry.reportCode;
      populateFightSelect(initRec.dateEntry.reportCode);
    }
    els.fightSelect.value = initKey;
    loadFightByKey(initKey);
  }
})();
