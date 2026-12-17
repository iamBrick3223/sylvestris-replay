/* app.js: Replay engine, interpolators, Web Audio SFX, YouTube sync, and dark fantasy WoW HUD */
(function () {
  'use strict';

  const DATA = window.REPLAY_DATA;
  const { CLASS_HEX, AURA_HEX } = window.WOW_COLORS;
  if (!DATA) {
    document.body.innerHTML = '<div style="padding:32px;color:#fff;font-family:sans-serif">Failed to load replay-data.js.</div>';
    return;
  }

  // Conditionally load Popover polyfill only if unsupported (Modern Web Guidance)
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

  const DUR = DATA.meta.duration;
  const actorById = new Map(DATA.actors.map((a) => [a.id, a]));
  const players = DATA.actors.filter((a) => !a.isBoss);
  const bosses = DATA.actors.filter((a) => a.isBoss);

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
  function fmtNum(n) {
    return Math.round(n).toLocaleString('en-GB');
  }
  function fmtCompact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return String(Math.round(n));
  }
  function escHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function actorName(id) {
    const a = actorById.get(id);
    return a ? a.name : (id === -1 ? 'Environment' : 'Unit ' + id);
  }
  function actorSpan(id) {
    const a = actorById.get(id);
    if (!a) return '<span class="muted">Environment</span>';
    const col = a.isBoss ? (a.id === 96 ? '#7dd3fc' : '#e2b8ff') : (CLASS_HEX[a.cls] || '#fff');
    return '<span style="color:' + col + ';font-weight:600">' + escHtml(a.name.split(' ')[0]) + '</span>';
  }

  // Binary search interpolators for flat keyframe arrays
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
    // Shortest-angle facing interpolation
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

  // Pre-sort each actor's casts into [tStart, tEnd, tgtId, abIdx] tuples for reliable binary search
  const sortedCastsById = new Map();
  for (const a of DATA.actors) {
    const raw = a.casts || [];
    const list = [];
    for (let i = 0; i < raw.length; i += 4) {
      list.push([raw[i], raw[i + 1], raw[i + 2], raw[i + 3]]);
    }
    list.sort((x, y) => x[0] - y[0]);
    sortedCastsById.set(a.id, list);
  }

  function sampleCast(casts, t) {
    if (!casts || casts.length === 0) return null;
    // Find last cast with tStart <= t
    let lo = 0, hi = casts.length - 1;
    if (t < casts[0][0]) return null;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (casts[mid][0] <= t) lo = mid; else hi = mid - 1;
    }
    // Check last few entries in case an earlier long cast is still active
    for (let i = lo; i >= Math.max(0, lo - 4); i--) {
      const [ts, te, tgtId, abi] = casts[i];
      if (te - ts >= 0.25 && t >= ts && t <= te) {
        return {
          active: true,
          name: DATA.ab[abi] || 'Skill',
          tgtId,
          tStart: ts,
          tEnd: te,
          progress: (t - ts) / Math.max(0.05, te - ts),
          age: 0,
        };
      }
    }
    // Otherwise return most recent instant/completed skill if within 1.5s
    const [ts, te, tgtId, abi] = casts[lo];
    const age = t - te;
    if (age >= 0 && age <= 1.5) {
      return {
        active: false,
        name: DATA.ab[abi] || 'Skill',
        tgtId,
        tStart: ts,
        tEnd: te,
        progress: 1,
        age,
      };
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
    for (let i = lo; i >= 0 && out.length < limit; i--) {
      out.push(casts[i]);
    }
    return out;
  }

  // Compute death/alive intervals per player (respecting Rebirth at 158.98 on id 22)
  const deathWindows = new Map();
  for (const d of DATA.deaths) {
    const rez = DATA.rezzes.find((r) => r[2] === d.targetId && r[0] > d.t);
    const list = deathWindows.get(d.targetId) || [];
    list.push([d.t, rez ? rez[0] : DUR + 10]);
    deathWindows.set(d.targetId, list);
  }
  function isDeadAt(id, t) {
    const list = deathWindows.get(id);
    if (!list) return false;
    for (const [d0, d1] of list) {
      if (t >= d0 && t < d1) return true;
    }
    return false;
  }

  // Subtle synthesised Web Audio cues
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    tone(freq, dur, type = 'sine', gainVal = 0.06, endFreq = null) {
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
    playCastWarn() { this.tone(220, 0.35, 'triangle', 0.055, 310); }
    playDeath() { this.tone(180, 0.55, 'sawtooth', 0.05, 82); }
    playRez() {
      this.tone(440, 0.25, 'sine', 0.06);
      setTimeout(() => this.tone(554, 0.25, 'sine', 0.06), 90);
      setTimeout(() => this.tone(659, 0.4, 'sine', 0.06), 180);
    }
    playLeap() { this.tone(320, 0.22, 'triangle', 0.045, 110); }
    playPhase() {
      this.tone(196, 0.3, 'triangle', 0.06);
      setTimeout(() => this.tone(294, 0.45, 'triangle', 0.06), 130);
    }
  }
  const sfx = new SoundEngine();

  // Playback state
  let currentTime = 0;
  let prevTime = 0;
  let isPlaying = false;
  let speed = 1;
  let selectedId = 2; // So Gun default
  let followId = null;
  let activeMetric = 'dmg';
  let activeLogCat = 'all';
  let logSelectedOnly = false;
  let showCallouts = true;
  let calloutHideTimer = null;
  let lastCalloutIdx = -1;
  let lastUiUpdate = 0;
  let videoOffset = DATA.meta.videoOffsetSec || 9442;
  let ytPlayer = null;
  let ytReady = false;
  let ytOpen = false;
  let activeDeathRecap = null;

  // Initialize 3D scene
  const scene = new window.ReplayScene(
    document.getElementById('webgl-canvas'),
    document.getElementById('overlay-canvas'),
    DATA,
    (aid) => selectActor(aid, false)
  );

  // Build static DOM parts
  const els = {
    hud: document.getElementById('hud'),
    unhideBtn: document.getElementById('unhide-hud-btn'),
    hideBtn: document.getElementById('hide-hud-btn'),
    phaseBadge: document.getElementById('phase-badge'),
    bossHpText: document.getElementById('boss-hp-text'),
    bossHpPct: document.getElementById('boss-hp-pct'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    bossChip96: document.getElementById('boss-chip-96'),
    bossChip97: document.getElementById('boss-chip-97'),
    bossState96: document.getElementById('boss-state-96'),
    bossState97: document.getElementById('boss-state-97'),
    bossTgt96: document.getElementById('boss-tgt-96'),
    bossTgt97: document.getElementById('boss-tgt-97'),
    bossCast96: document.getElementById('boss-cast-96'),
    bossCast97: document.getElementById('boss-cast-97'),
    bossCastFill96: document.getElementById('boss-cast-fill-96'),
    bossCastFill97: document.getElementById('boss-cast-fill-97'),
    bossCastText96: document.getElementById('boss-cast-text-96'),
    bossCastText97: document.getElementById('boss-cast-text-97'),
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
    inspRecent: document.getElementById('insp-recent'),
    inspDps: document.getElementById('insp-dps'),
    inspHps: document.getElementById('insp-hps'),
    inspDtps: document.getElementById('insp-dtps'),
    inspPos: document.getElementById('insp-pos'),
    inspAuras: document.getElementById('insp-auras'),
    dbmList: document.getElementById('dbm-list'),
    meterList: document.getElementById('meter-list'),
    combatLog: document.getElementById('combat-log'),
    deathsList: document.getElementById('deaths-list'),
    timelineSlider: document.getElementById('timeline-slider'),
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

  els.timeTotal.textContent = fmtTime(DUR);
  els.timelineSlider.max = DUR;
  els.timelineSlider.style.setProperty('--attr-min', '0');
  els.timelineSlider.style.setProperty('--attr-max', String(DUR));

  // Set timeline phase segment widths
  const p1w = (64.47 / DUR) * 100;
  const p2w = ((135.11 - 64.47) / DUR) * 100;
  const p3w = 100 - p1w - p2w;
  document.getElementById('tp-p1').style.width = p1w + '%';
  document.getElementById('tp-p2').style.width = p2w + '%';
  document.getElementById('tp-p3').style.width = p3w + '%';

  // Build timeline death & rez pins
  for (const d of DATA.deaths) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tm-pin death';
    btn.style.left = (d.t / DUR) * 100 + '%';
    btn.textContent = '×';
    btn.title = `${fmtTimeShort(d.t)} ${actorName(d.targetId)} died to ${d.ability} (click for recap)`;
    btn.setAttribute('aria-label', btn.title);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeathRecap(d);
    });
    els.timelineMarkers.appendChild(btn);
  }
  for (const r of DATA.rezzes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tm-pin rez';
    btn.style.left = (r[0] / DUR) * 100 + '%';
    btn.textContent = '+';
    btn.title = `${fmtTimeShort(r[0])} ${actorName(r[1])} Rebirth on ${actorName(r[2])}`;
    btn.setAttribute('aria-label', btn.title);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      seekTo(Math.max(0, r[0] - 2));
    });
    els.timelineMarkers.appendChild(btn);
  }

  // Build 4x5 Raid Frames
  const rfCards = new Map();
  const roleGlyph = { tank: '🛡', healer: '+', dps: '' };
  for (const p of players) {
    const col = CLASS_HEX[p.cls] || '#ccc';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'rf-card';
    card.dataset.actorId = p.id;
    card.title = `${p.name} (${p.spec} ${p.cls}), click to inspect`;
    card.innerHTML =
      `<div class="rf-hp-bg">` +
        `<div class="rf-hp-fill" style="background:${col}"></div>` +
        `<div class="rf-hp-overlay">` +
          `<span class="rf-role">${roleGlyph[p.role] || ''}</span>` +
          `<span class="rf-name">${escHtml(p.name.split(' ')[0])}</span>` +
          `<span class="rf-pct">100%</span>` +
        `</div>` +
        `<div class="rf-debuffs"></div>` +
      `</div>` +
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

  // Build Deaths Tab list
  const deathEvents = [
    ...DATA.deaths.map((d) => ({ kind: 'death', t: d.t, d })),
    ...DATA.rezzes.map((r) => ({ kind: 'rez', t: r[0], r })),
  ].sort((a, b) => a.t - b.t);

  for (const item of deathEvents) {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (item.kind === 'death') {
      const d = item.d;
      btn.className = 'death-card';
      btn.innerHTML =
        `<div class="dc-top">${actorSpan(d.targetId)}<span>${fmtTime(d.t)}</span></div>` +
        `<div class="dc-sub">Killed by <strong>${escHtml(d.ability)}</strong> (${escHtml(actorName(d.killerId))})</div>`;
      btn.addEventListener('click', () => openDeathRecap(d));
    } else {
      const [rt, sid, tid] = item.r;
      btn.className = 'death-card rez-card';
      btn.innerHTML =
        `<div class="dc-top">${actorSpan(tid)}<span>${fmtTime(rt)}</span></div>` +
        `<div class="dc-sub"><strong>Rebirth</strong> cast by ${escHtml(actorName(sid))}</div>`;
      btn.addEventListener('click', () => seekTo(Math.max(0, rt - 3)));
    }
    els.deathsList.appendChild(btn);
  }

  function openDeathRecap(d) {
    activeDeathRecap = d;
    els.deathDialogTitle.textContent = `Death Recap: ${actorName(d.targetId)} (${fmtTime(d.t)})`;
    els.deathDialogSub.textContent = `Fatal blow: ${d.ability} by ${actorName(d.killerId)}`;
    const rows = (d.recap || []).slice().reverse();
    els.deathRecapBody.innerHTML = rows.map((r, idx) => {
      const [et, kind, sid, abi, amt, ok, hpAfter] = r;
      const abName = DATA.ab[abi] || 'Unknown';
      const rel = (et - d.t).toFixed(2) + 's';
      const cls = kind === 'd' ? (idx === 0 ? 'row-dmg row-fatal' : 'row-dmg') : kind === 'h' ? 'row-heal' : 'row-abs';
      const sign = kind === 'd' ? '−' : kind === 'h' ? '+' : '';
      const amtStr = amt > 0 ? `${sign}${fmtNum(amt)}${ok > 0 ? ` (${fmtNum(ok)} OK)` : ''}` : (kind === 'a' ? 'Debuff' : '0');
      return `<tr class="${cls}">` +
        `<td>${rel}</td>` +
        `<td>${escHtml(actorName(sid))}</td>` +
        `<td>${escHtml(abName)}</td>` +
        `<td class="num amt">${amtStr}</td>` +
        `<td class="num">${fmtNum(hpAfter)}</td>` +
      `</tr>`;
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
    selectedId = id;
    scene.setSelected(id);
    if (alsoFocus) {
      followId = id;
      scene.setFollow(id);
      updateCamButtons(String(id));
    }
    els.inspFollowBtn.setAttribute('aria-pressed', String(followId === id));
    updateUI(lastState, true);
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
    calloutHideTimer = setTimeout(() => { els.calloutToast.hidden = true; }, 6500);
  }
  els.calloutClose.addEventListener('click', () => { els.calloutToast.hidden = true; });

  // YouTube IFrame API sync
  function updateYtOffsetLabel() {
    els.ytOffsetVal.textContent = fmtHMS(videoOffset);
    els.ytExtLink.href = `https://www.youtube.com/watch?v=${DATA.meta.videoId}&t=${Math.max(0, Math.floor(videoOffset + currentTime))}s`;
  }
  updateYtOffsetLabel();

  function ensureYtLoaded() {
    if (ytPlayer || document.getElementById('yt-api-script')) return;
    window.onYouTubeIframeAPIReady = () => {
      ytPlayer = new window.YT.Player('yt-player', {
        videoId: DATA.meta.videoId,
        playerVars: {
          start: Math.floor(videoOffset + currentTime),
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            ytReady = true;
            syncYt(true);
          },
        },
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
    if (forceSeek || Math.abs(cur - target) > 1.8) {
      ytPlayer.seekTo(target, true);
    }
    const ytRate = speed <= 0.25 ? 0.25 : speed <= 0.5 ? 0.5 : speed <= 1 ? 1 : 2;
    if (ytPlayer.setPlaybackRate) ytPlayer.setPlaybackRate(ytRate);
    if (isPlaying && ytPlayer.getPlayerState && ytPlayer.getPlayerState() !== 1) {
      ytPlayer.playVideo();
    } else if (!isPlaying && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1) {
      ytPlayer.pauseVideo();
    }
  }

  function setYtOpen(open) {
    ytOpen = open;
    els.ytDock.hidden = !open;
    els.ytToggleBtn.setAttribute('aria-pressed', String(open));
    if (open) {
      ensureYtLoaded();
      syncYt(true);
    } else if (ytReady && ytPlayer && ytPlayer.pauseVideo) {
      ytPlayer.pauseVideo();
    }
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

  // Bind UI controls
  function syncSlider() {
    els.timelineSlider.value = currentTime.toFixed(2);
    els.timelineSlider.style.setProperty('--control-value', String(currentTime));
    els.timelineSlider.setAttribute('aria-valuetext', `${fmtTime(currentTime)} of ${fmtTime(DUR)}`);
    els.timeNow.textContent = fmtTime(currentTime);
  }

  function seekTo(t) {
    currentTime = Math.max(0, Math.min(DUR, t));
    prevTime = currentTime;
    scene.clearFCT();
    lastCalloutIdx = -1;
    for (let i = 0; i < DATA.callouts.length; i++) {
      if (DATA.callouts[i].t <= currentTime) lastCalloutIdx = i;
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
    if (play && currentTime >= DUR - 0.05) seekTo(0);
    syncYt(false);
  }

  els.playBtn.addEventListener('click', () => setPlaying(!isPlaying));
  els.stepBackBtn.addEventListener('click', () => seekTo(currentTime - 5));
  els.stepFwdBtn.addEventListener('click', () => seekTo(currentTime + 5));
  els.timelineSlider.addEventListener('input', () => {
    seekTo(parseFloat(els.timelineSlider.value) || 0);
  });

  for (const b of document.querySelectorAll('.spd-btn')) {
    b.addEventListener('click', () => {
      speed = parseFloat(b.dataset.speed);
      for (const x of document.querySelectorAll('.spd-btn')) x.classList.toggle('active', x === b);
      syncYt(false);
    });
  }

  for (const b of document.querySelectorAll('.cam-btn')) {
    b.addEventListener('click', () => {
      const k = b.dataset.cam;
      scene.setCameraPreset(k, lastState);
      followId = (k === 'overview' || k === 'boss') ? null : Number(k);
      if (followId != null) selectedId = followId;
      els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));
      updateCamButtons(k);
      updateUI(lastState, true);
    });
  }

  for (const b of document.querySelectorAll('[data-select-actor]')) {
    b.addEventListener('click', () => selectActor(Number(b.dataset.selectActor), true));
  }

  els.inspFollowBtn.addEventListener('click', () => {
    if (followId === selectedId) {
      followId = null;
      scene.setFollow(null);
    } else {
      followId = selectedId;
      scene.setFollow(selectedId);
    }
    els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));
  });

  document.getElementById('range-ring-select').addEventListener('change', (e) => {
    scene.setOption('rangeRingYd', Number(e.target.value));
  });

  // Layer toggles
  const optMap = [
    ['opt-nameplates', 'nameplates'],
    ['opt-skills', 'skillTags'],
    ['opt-all-targets', 'allTargets'],
    ['opt-aggro', 'aggro'],
    ['opt-fct', 'fct'],
    ['opt-telegraphs', 'telegraphs'],
    ['opt-hitboxes', 'hitboxes'],
    ['opt-grid', 'grid'],
  ];
  for (const [elId, key] of optMap) {
    document.getElementById(elId).addEventListener('change', (e) => {
      scene.setOption(key, e.target.checked);
      if (key === 'allTargets') els.targetsToggleBtn.setAttribute('aria-pressed', String(e.target.checked));
    });
  }
  els.targetsToggleBtn.addEventListener('click', () => {
    const chk = document.getElementById('opt-all-targets');
    chk.checked = !chk.checked;
    scene.setOption('allTargets', chk.checked);
    els.targetsToggleBtn.setAttribute('aria-pressed', String(chk.checked));
  });
  els.bossTgt96.addEventListener('click', () => {
    const tid = lastState && lastState.actors.get(96) ? lastState.actors.get(96).targetId : null;
    if (tid != null) selectActor(tid, true);
  });
  els.bossTgt97.addEventListener('click', () => {
    const tid = lastState && lastState.actors.get(97) ? lastState.actors.get(97).targetId : null;
    if (tid != null) selectActor(tid, true);
  });
  els.inspTargetBtn.addEventListener('click', () => {
    const tid = lastState && lastState.actors.get(selectedId) ? lastState.actors.get(selectedId).targetId : null;
    if (tid != null && tid !== selectedId) selectActor(tid, true);
  });
  document.getElementById('opt-callouts').addEventListener('change', (e) => {
    showCallouts = e.target.checked;
    if (!showCallouts) els.calloutToast.hidden = true;
  });

  // Mute / Hide HUD / Drawer collapse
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
      const target = document.getElementById(b.dataset.collapse);
      target.classList.add('collapsed');
      document.getElementById(b.dataset.collapse === 'hud-left' ? 'reopen-left' : 'reopen-right').hidden = false;
    });
  }
  document.getElementById('reopen-left').addEventListener('click', (e) => {
    document.getElementById('hud-left').classList.remove('collapsed');
    e.currentTarget.hidden = true;
  });
  document.getElementById('reopen-right').addEventListener('click', (e) => {
    document.getElementById('hud-right').classList.remove('collapsed');
    e.currentTarget.hidden = true;
  });

  // Analytics tabs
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
      updateUI(lastState, true);
    });
  }
  for (const p of document.querySelectorAll('[data-metric]')) {
    p.addEventListener('click', () => {
      activeMetric = p.dataset.metric;
      for (const x of document.querySelectorAll('[data-metric]')) x.classList.toggle('active', x === p);
      updateUI(lastState, true);
    });
  }
  for (const p of document.querySelectorAll('[data-logcat]')) {
    p.addEventListener('click', () => {
      activeLogCat = p.dataset.logcat;
      for (const x of document.querySelectorAll('[data-logcat]')) x.classList.toggle('active', x === p);
      updateUI(lastState, true);
    });
  }
  document.getElementById('log-selected-only').addEventListener('change', (e) => {
    logSelectedOnly = e.target.checked;
    updateUI(lastState, true);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
    if (els.deathDialog.open) return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!isPlaying); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); seekTo(currentTime - 5); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); seekTo(currentTime + 5); }
    else if (e.code === 'KeyH') setHudHidden(!els.hud.classList.contains('hidden-hud'));
    else if (e.code === 'KeyM') toggleMute();
    else if (e.key === '1') document.querySelector('.cam-btn[data-cam="overview"]').click();
    else if (e.key === '2') document.querySelector('.cam-btn[data-cam="boss"]').click();
    else if (e.key === '3') document.querySelector('.cam-btn[data-cam="2"]').click();
    else if (e.key === '4') document.querySelector('.cam-btn[data-cam="19"]').click();
    else if (e.key === '5') document.querySelector('.cam-btn[data-cam="3"]').click();
  });

  // Evaluate complete world state at time t
  function evaluateState(t) {
    const actorsMap = new Map();
    const aurasByActor = new Map();
    for (const au of DATA.auras) {
      if (t >= au[0] && t <= au[1]) {
        const list = aurasByActor.get(au[2]) || [];
        const nm = DATA.ab[au[3]];
        if (!list.includes(nm)) list.push(nm);
        aurasByActor.set(au[2], list);
      }
    }

    for (const a of DATA.actors) {
      const p = samplePos(a.pos, t);
      const hp = a.isBoss
        ? (t >= DUR - 0.08 ? 0 : sampleHp(a.hp, t, a.maxHp))
        : (isDeadAt(a.id, t) ? 0 : sampleHp(a.hp, t, a.maxHp));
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
        dead: !a.isBoss && isDeadAt(a.id, t),
        targetId: sampleTarget(a.targets, t),
        cast: sampleCast(sortedCastsById.get(a.id), t),
        auras: au.filter((n) => n !== "Elune's Grace" && n !== 'Lightning Aura'),
        shielded: au.includes("Elune's Grace"),
        lightningAura: au.includes('Lightning Aura'),
      });
    }

    // Active Storm Leap
    let activeLeap = null;
    for (const sl of DATA.stormLeaps) {
      if (t >= sl[0] && t <= sl[1]) { activeLeap = sl; break; }
    }

    // Active boss cast bar & Charged Shot telegraph
    let activeCast = null;
    let activeChargedShot = null;
    const csIdx = DATA.ab.indexOf('Charged Shot');
    for (const bc of DATA.bossCasts) {
      if (bc[1] - bc[0] >= 0.4 && t >= bc[0] && t <= bc[1]) {
        activeCast = { tStart: bc[0], tEnd: bc[1], srcId: bc[2], tgtId: bc[3], name: DATA.ab[bc[4]] };
        if (bc[4] === csIdx && bc[3] > 0) {
          activeChargedShot = activeCast;
        }
      }
    }

    // Active VFX window (last 3.3s)
    const activeVfx = [];
    const vArr = DATA.vfx;
    // Binary search start of t - 3.3
    let lo = 0, hi = vArr.length;
    const minT = t - 3.3;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (vArr[mid][0] < minT) lo = mid + 1; else hi = mid;
    }
    for (let i = lo; i < vArr.length && vArr[i][0] <= t; i++) {
      activeVfx.push(vArr[i]);
    }

    // Active Ricochet chains
    const activeRicochet = DATA.ricochet.filter((r) => t >= r[0] && t <= r[0] + 1.15);

    // Boss targets (already on each actor state)
    const bossTargets = {
      96: actorsMap.get(96).targetId,
      97: actorsMap.get(97).targetId,
    };

    // Phase
    let phase = 1;
    if (t >= 135.11) phase = 3;
    else if (t >= 64.47) phase = 2;

    return { t, actors: actorsMap, activeLeap, activeCast, activeChargedShot, activeVfx, activeRicochet, bossTargets, phase };
  }

  function getMeterTotal(metric, pid, t) {
    const arr = DATA.meters[metric][String(pid)];
    if (!arr) return 0;
    const idx = Math.min(arr.length - 1, Math.max(0, Math.floor(t / DATA.meters.step)));
    return arr[idx] || 0;
  }

  // Trigger audio cues, FCT, and callouts when advancing forward during playback
  function processCrossedEvents(t0, t1) {
    if (t1 <= t0 || t1 - t0 > 1.0) return;

    // Callouts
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

    // Charged Shot cast warning & Storm Leap SFX
    const csIdx = DATA.ab.indexOf('Charged Shot');
    for (const bc of DATA.bossCasts) {
      if (bc[4] === csIdx && bc[0] > t0 && bc[0] <= t1 && bc[1] - bc[0] > 1.0) {
        sfx.playCastWarn();
      }
    }
    for (const sl of DATA.stormLeaps) {
      if (sl[0] > t0 && sl[0] <= t1) sfx.playLeap();
    }

    // Spawn FCT from combatLog entries crossed
    if (scene.opts.fct) {
      const log = DATA.combatLog;
      let lo = 0, hi = log.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (log[mid][0] <= t0) lo = mid + 1; else hi = mid;
      }
      for (let i = lo; i < log.length && log[i][0] <= t1; i++) {
        const [, cat, , tid, , amt, ht] = log[i];
        if (cat === 1 && amt > 0) {
          scene.spawnFCT(tid, '−' + fmtNum(amt), amt >= 4000 ? '#ff4d6d' : '#fca5a5', amt >= 3000);
        } else if (cat === 2) {
          scene.spawnFCT(tid, 'DEAD', '#ff595e', true);
        } else if (cat === 3) {
          scene.spawnFCT(tid, 'REBIRTH!', '#34d399', true);
        } else if (cat === 6 && amt >= 1100) {
          scene.spawnFCT(tid, fmtNum(amt) + (ht === 2 ? '!' : ''), ht === 2 ? '#fde047' : '#ffffff', ht === 2);
        } else if (cat === 7 && amt >= 1000) {
          scene.spawnFCT(tid, '+' + fmtNum(amt), '#6ee7b7', ht === 2);
        }
      }
    }
  }

  function updateUI(state, force) {
    const now = performance.now();
    if (!force && now - lastUiUpdate < 110) return;
    lastUiUpdate = now;

    const t = state.t;

    // Phase badge
    els.phaseBadge.textContent = 'Phase ' + state.phase;
    els.phaseBadge.className = 'phase-badge phase-' + state.phase;

    // Shared boss HP (use minimum/latest active HP of 96 & 97)
    const s96 = state.actors.get(96);
    const s97 = state.actors.get(97);
    const bossHp = t >= DUR - 0.08 ? 0 : Math.min(s96.hp, s97.hp);
    const bossMax = Math.max(s96.maxHp, s97.maxHp);
    const bossPct = Math.max(0, Math.min(100, (bossHp / bossMax) * 100));
    els.bossHpText.textContent = `${fmtNum(bossHp)} / ${fmtNum(bossMax)}`;
    els.bossHpPct.textContent = bossPct.toFixed(1) + '%';
    els.bossHpFill.style.width = bossPct + '%';

    els.bossChip97.className = 'boss-chip' + (s97.shielded ? ' shielded' : ' active');
    els.bossState97.textContent = s97.shielded ? "Elune's Grace" : 'Active';
    els.bossChip96.className = 'boss-chip' + (s96.shielded ? ' shielded' : ' active') + (s96.lightningAura ? ' aura' : '');
    els.bossState96.textContent = s96.shielded ? "Elune's Grace" : (s96.lightningAura ? 'Lightning Aura' : 'Active');

    // Dual Boss Target + Cast/Skill bars
    function updateBossDetail(bid, bs, tgtEl, wrapEl, fillEl, textEl) {
      if (bs.shielded) {
        tgtEl.textContent = '→ -';
        tgtEl.style.color = '#64748b';
        wrapEl.classList.remove('casting');
        fillEl.style.width = '0%';
        textEl.textContent = "Elune's Grace";
        return;
      }
      const tid = bs.targetId;
      const ta = tid != null ? actorById.get(tid) : null;
      tgtEl.textContent = ta ? '→ ' + ta.name.split(' ')[0] : '→ -';
      tgtEl.style.color = ta ? (CLASS_HEX[ta.cls] || '#fff') : '#94a3b8';

      const c = bs.cast;
      if (c && c.active) {
        wrapEl.classList.add('casting');
        fillEl.style.width = Math.max(4, Math.min(100, c.progress * 100)) + '%';
        fillEl.style.background = c.name === 'Charged Shot'
          ? 'linear-gradient(90deg, #b91c1c, #f59e0b)'
          : (bid === 96 ? 'linear-gradient(90deg, #0284c7, #38bdf8)' : 'linear-gradient(90deg, #6d28d9, #c084fc)');
        textEl.textContent = `${c.name} (${Math.max(0, c.tEnd - t).toFixed(1)}s)`;
      } else if (c) {
        wrapEl.classList.remove('casting');
        fillEl.style.width = '100%';
        fillEl.style.background = 'rgba(255, 255, 255, 0.1)';
        textEl.textContent = c.name;
      } else {
        wrapEl.classList.remove('casting');
        fillEl.style.width = '0%';
        textEl.textContent = bid === 96 ? 'Melee' : 'Auto / Shoot';
      }
    }
    updateBossDetail(97, s97, els.bossTgt97, els.bossCast97, els.bossCastFill97, els.bossCastText97);
    updateBossDetail(96, s96, els.bossTgt96, els.bossCast96, els.bossCastFill96, els.bossCastText96);

    // Raid frames
    let alive = 0;
    for (const p of players) {
      const s = state.actors.get(p.id);
      const ui = rfCards.get(p.id);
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
        ui.debuffs.innerHTML = s.auras.map((nm) => `<span class="rf-db-dot" style="background:${AURA_HEX[nm] || '#fff'}" title="${escHtml(nm)}"></span>`).join('');
      } else if (ui.debuffs.childElementCount > 0) {
        ui.debuffs.innerHTML = '';
      }

      if (!s.dead && s.cast) {
        ui.castFill.style.width = s.cast.active ? (Math.max(5, Math.min(100, s.cast.progress * 100)) + '%') : '0%';
        ui.castText.textContent = s.cast.name;
        ui.castText.style.opacity = s.cast.active ? '1' : String(Math.max(0.35, 1 - s.cast.age / 1.5));
      } else {
        ui.castFill.style.width = '0%';
        ui.castText.textContent = '';
      }
    }
    els.aliveCount.textContent = `${alive}/20`;

    // Selected Unit Inspector
    const selA = actorById.get(selectedId);
    const selS = state.actors.get(selectedId);
    if (selA && selS) {
      els.inspTitle.textContent = selA.name;
      els.inspTitle.style.color = selA.isBoss ? (selA.id === 96 ? '#7dd3fc' : '#e2b8ff') : (CLASS_HEX[selA.cls] || '#fff');
      els.inspSub.textContent = selA.isBoss
        ? `Boss · ${selS.shielded ? "Shielded (Elune's Grace)" : 'Active'}`
        : `${selA.cls} · ${selA.spec} · ${selA.role.toUpperCase()}${selS.dead ? ' · DEAD' : ''}`;
      els.inspFollowBtn.setAttribute('aria-pressed', String(followId === selectedId));

      const hpVal = selA.isBoss ? bossHp : selS.hp;
      const hpMax = selA.isBoss ? bossMax : selS.maxHp;
      els.inspHpFill.style.width = Math.max(0, Math.min(100, (hpVal / Math.max(1, hpMax)) * 100)) + '%';
      els.inspHpVal.textContent = `${fmtCompact(hpVal)} / ${fmtCompact(hpMax)}`;

      if (selA.isBoss) {
        els.inspResRow.hidden = true;
        els.inspDps.textContent = '-';
        els.inspHps.textContent = '-';
        els.inspDtps.textContent = fmtNum(bossMax / Math.max(1, DUR));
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

      // Inspector Target button
      const tAct = selS.targetId != null ? actorById.get(selS.targetId) : null;
      if (tAct && !selS.dead && !selS.shielded) {
        const isFriendly = !selA.isBoss && !tAct.isBoss;
        els.inspTargetBtn.textContent = tAct.name + (isFriendly ? ' (Ally)' : '');
        els.inspTargetBtn.style.color = tAct.isBoss ? (tAct.id === 96 ? '#7dd3fc' : '#e2b8ff') : (CLASS_HEX[tAct.cls] || '#fff');
      } else {
        els.inspTargetBtn.textContent = 'None';
        els.inspTargetBtn.style.color = '#73849c';
      }

      // Inspector live Cast / Last Skill bar
      const sc = selS.cast;
      if (sc && sc.active && !selS.dead) {
        els.inspCastTrack.classList.add('casting');
        els.inspCastFill.style.width = Math.max(4, Math.min(100, sc.progress * 100)) + '%';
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
        els.inspCastFill.style.opacity = '0.65';
        els.inspCastText.textContent = selS.dead ? 'Dead' : 'Idle';
        els.inspCastTime.textContent = '';
      }
      if (sc && sc.active) els.inspCastFill.style.opacity = '0.65';

      // Inspector Recent Skills (last 5)
      const recent = getRecentCasts(sortedCastsById.get(selA.id), t, 5);
      els.inspRecent.innerHTML = recent.length > 0
        ? recent.map(([ts, , ctgt, abi]) => {
            const nm = escHtml(DATA.ab[abi] || 'Skill');
            const tn = ctgt > 0 ? actorName(ctgt).split(' ')[0] : '';
            return `<button type="button" class="recent-row" data-jump="${ts}">` +
              `<span class="recent-skill">${nm}</span>` +
              `<span class="recent-tgt">${tn ? '→ ' + escHtml(tn) : ''} ${fmtTimeShort(ts)}</span>` +
            `</button>`;
          }).join('')
        : '<span class="muted">No skills cast yet</span>';
      for (const rb of els.inspRecent.querySelectorAll('.recent-row')) {
        rb.addEventListener('click', () => seekTo(Number(rb.dataset.jump)));
      }
      const auraList = selS.shielded ? ["Elune's Grace", ...selS.auras] : (selS.lightningAura ? ['Lightning Aura', ...selS.auras] : selS.auras);
      els.inspAuras.innerHTML = auraList.length > 0
        ? auraList.map((nm) => `<span class="aura-tag" style="background:${AURA_HEX[nm] || '#64748b'}33;border-color:${AURA_HEX[nm] || '#64748b'}">${escHtml(nm)}</span>`).join('')
        : '<span class="muted">None</span>';
    }

    // DBM-style upcoming ability timers
    const upcoming = [];
    for (const [name, info] of Object.entries(DATA.dbm)) {
      const next = info.times.find((tt) => tt > t);
      if (next != null && next - t <= 42) {
        upcoming.push({ name, boss: info.boss, color: info.color, rem: next - t });
      }
    }
    upcoming.sort((a, b) => a.rem - b.rem);
    els.dbmList.innerHTML = upcoming.length > 0
      ? upcoming.slice(0, 6).map((u) => {
          const pct = Math.max(4, Math.min(100, (1 - u.rem / 30) * 100));
          return `<div class="dbm-row${u.rem <= 3.5 ? ' urgent' : ''}">` +
            `<div class="dbm-fill" style="width:${pct}%;background:${u.color}"></div>` +
            `<div class="dbm-text"><span>${escHtml(u.name)}</span><span>${u.rem.toFixed(1)}s</span></div>` +
          `</div>`;
        }).join('')
      : '<div class="muted" style="font-size:11px;padding:4px">No major abilities remaining</div>';

    // Meters tab (only render if visible)
    if (!document.getElementById('pane-meters').hidden) {
      const elapsed = Math.max(1, t);
      const rows = players.map((p) => {
        const tot = getMeterTotal(activeMetric, p.id, t);
        return { p, tot, rate: tot / elapsed };
      }).sort((a, b) => b.tot - a.tot);
      const top = Math.max(1, rows[0].tot);
      els.meterList.innerHTML = rows.slice(0, 14).map((r, i) => {
        const pct = (r.tot / top) * 100;
        const col = CLASS_HEX[r.p.cls] || '#999';
        return `<div class="meter-row" data-meter-id="${r.p.id}">` +
          `<div class="meter-fill" style="width:${pct}%;background:${col}"></div>` +
          `<div class="meter-text"><span>${i + 1}. ${escHtml(r.p.name.split(' ')[0])}</span><span>${fmtCompact(r.tot)} (${Math.round(r.rate)})</span></div>` +
        `</div>`;
      }).join('');
      for (const mr of els.meterList.querySelectorAll('.meter-row')) {
        mr.addEventListener('click', () => selectActor(Number(mr.dataset.meterId), true));
      }
    }

    // Combat Log tab (only render if visible)
    if (!document.getElementById('pane-log').hidden) {
      const log = DATA.combatLog;
      // Find last index <= t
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
  let lastState = evaluateState(0);
  syncSlider();
  updateUI(lastState, true);

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastFrameMs) / 1000, 0.1);
    lastFrameMs = now;

    if (isPlaying) {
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

    scene.render(lastState, isPlaying);
  }
  requestAnimationFrame(tick);
})();
