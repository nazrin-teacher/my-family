/* When I Grow Up! – core: stage, settings, one audio controller, activity runner, shared game parts. */
'use strict';
const D = window.SHOWDATA;
const $ = s => document.querySelector(s);
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- icons (simple line drawings) ---------------- */
const IC = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h5v-6h3v6h5V10"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4.5V9h4.5"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  turtle: '<path d="M3.5 15.5c0-4.2 3.8-7.5 8.5-7.5s8.5 3.3 8.5 7.5z"/><path d="M8 9.2l1.6 6.3M16 9.2l-1.6 6.3M3.5 15.5h17M6.5 15.5v2.5M17.5 15.5v2.5M20.5 13.5h1.5"/>',
  rabbit: '<path d="M9.5 10.5C8 8 7.5 5 8.5 3c1.5 1 2.5 4 2.5 7M14.5 10.5c1-3 1.5-5.5.5-7.5-1.5 1-2.5 4-2.5 7.5"/><circle cx="12" cy="15.5" r="5"/><path d="M10.3 14.5h.01M13.7 14.5h.01M11 17.5h2"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  tips: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  ear: '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 3.3-3.2 4.2-3.2 7.3a3 3 0 0 1-5.6 1.4"/><path d="M9.5 10a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3"/>',
  point: '<path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0v4c0 3.6-2.4 6.5-6 6.5-2.5 0-3.8-1-5.2-3L4.3 14a1.5 1.5 0 0 1 2.3-1.9L9 14.5"/>',
  act: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9.5l7-1.5 7 1.5M12 8v6l-3.5 7M12 14l3.5 7"/>',
  speak: '<path d="M5 6.5h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-8l-4.5 3.5V16.5H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  bubble: '<path d="M12 4c4.7 0 8.5 3 8.5 6.8s-3.8 6.7-8.5 6.7c-1 0-2-.1-2.9-.4L5 19l1-3.6c-1.6-1.2-2.5-2.8-2.5-4.6C3.5 7 7.3 4 12 4z"/>',
  grow: '<path d="M12 21V8M7.5 12.5 12 8l4.5 4.5"/><path d="M6 4h12"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/>',
  bag: '<path d="M5 8.5h14l-1 11.5H6z"/><path d="M9 8.5V6.5a3 3 0 0 1 6 0v2"/>',
  train: '<rect x="4" y="5" width="16" height="11" rx="2.5"/><path d="M4 11h16M8 16l-2 4M16 16l2 4M8.5 13.5h.01M15.5 13.5h.01"/>',
  light: '<path d="M9 3h6l-1 6h-4z"/><path d="M10 9l-4 12h12L14 9"/>',
  cards: '<rect x="3.5" y="6" width="10" height="14" rx="2"/><path d="M8 6V5a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H13.5"/>',
  q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5M12 17h.01"/>',
  stage: '<path d="M3 4h18M4 4v14M20 4v14M3 18h18"/><path d="M4 4c2 4 4 6 7 7M20 4c-2 4-4 6-7 7"/>',
  pass: '<path d="M4 12h12M12 7l5 5-5 5"/><circle cx="20" cy="12" r="1.5"/>',
  box: '<path d="M3.5 8 12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8 12 12l8.5-4M12 12v8"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', seat: '<path d="M6 11V5h12v6M5 11h14v4H5zM7 15v5M17 15v5"/>',
  person: '<circle cx="12" cy="7" r="3.5"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  missing: '<rect x="3" y="5" width="7" height="14" rx="2"/><rect x="14" y="5" width="7" height="14" rx="2" stroke-dasharray="2 2"/>'
};
const svg = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------------- settings (anonymous; no names, no recordings) ---------------- */
const KEY = 'wigu:v1';
const DEF = { pace: 'L', voice: 1, fx: .5, muted: false, choices: 2, photo: true, pics: true, reduce: false, names: false, role: 'pilot', seat: 0, rest: [], stars: 0 };
let S = Object.assign({}, DEF);
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (S.role === 'student') S.role = 'presenter';   /* old saved choice */
if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && localStorage.getItem(KEY) == null) S.reduce = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------------- roles ---------------- */
const EXTRA = {
  teacher: { id: 'teacher', name: 'Teacher', a: 'a', v: 't', kind: 'teacher', g: D.TEACHER.g, box: D.TEACHER.box, hasProp: true, prop: 'books', cost: 'glasses' },
  all: { id: 'all', name: 'All Students', v: 'all', kind: 'all', g: D.ALL.g }
};
const RM = {}; D.ROLES.forEach(r => RM[r.id] = r); Object.assign(RM, EXTRA);
const role = id => RM[id];
const jobs = () => D.ROLES.filter(r => S.photo || !r.extra);   /* 19 job roles; with Teacher that makes the 20 children */
const withProp = () => jobs().filter(r => r.hasProp);
const chain = () => D.CHAIN.filter(id => S.photo || id !== 'photographer');
const showList = () => D.SHOW.filter(c => S.photo || c[0] !== 'photographer');
const nextOf = id => id === 'presenter' ? 'teacher' : id === 'teacher' ? chain()[0] : chain()[chain().indexOf(id) + 1];   /* who speaks next in the clothes scene */
const sameProp = (x, y) => x !== y && role(x).prop === role(y).prop;   /* Singer and TV Presenter both have a microphone */
const propOthers = t => withProp().map(r => r.id).filter(x => !sameProp(x, t));
const handoffCue = id => (id === 'dentist' && !S.photo) ? 'dentist.h_alt' : id + '.h';
const handoffText = id => (id === 'dentist' && !S.photo) ? role('dentist').h_alt : role(id).h;

function chEl(id, o = {}) {
  const r = role(id);
  const e = h(`<div class="ch ${o.card ? 'card' : ''} ${o.bg ? 'bg' : ''} ${o.cls || ''}" data-role="${id}"></div>`);
  if (o.bg) e.style.backgroundImage = `url(img/bg/${id === 'all' ? 'presenter' : id}.webp)`;
  if (id === 'all') {
    ['doctor', 'pilot', 'chef', 'singer', 'vet'].forEach((x, k) => { const i = h(`<img class="c" src="img/char/${x}.webp" alt="">`); Object.assign(i.style, { width: '44%', left: (k * 14) + '%', right: 'auto' }); e.append(i); });
  } else e.append(h(`<img class="c" src="img/char/${id}.webp" alt="${r ? r.name : ''}" draggable="false">`));
  if (o.label !== false && r) e.append(h(`<span class="lbl">${r.name}</span>`));
  return e;
}
function propEl(id) { return h(`<div class="propcard"><img src="img/prop/${id}.webp" alt="" draggable="false"></div>`); }
/* hotspot over the prop in a character element (box is relative to the square cutout, drawn bottom-centred) */
function hotspot(chE, id) {
  const r = role(id); if (!r || !r.box) return null;
  const W = chE.offsetWidth, H = chE.offsetHeight, side = Math.min(W, H), ox = (W - side) / 2, oy = H - side;
  const [x0, y0, x1, y1] = r.box;
  const e = h('<button class="hot" aria-label="Prop"></button>');
  Object.assign(e.style, { left: ox + x0 * side + 'px', top: oy + y0 * side + 'px', width: (x1 - x0) * side + 'px', height: (y1 - y0) * side + 'px' });
  chE.append(e); return e;
}

/* ---------------- stage scaling ---------------- */
function fit() { const bh = $('#bar').offsetHeight; document.documentElement.style.setProperty('--barh', bh + 'px'); const s = Math.min(innerWidth / 1600, (innerHeight - bh) / 900); $('#stage').style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener('resize', fit);

/* ---------------- effects (original, made in the browser) ---------------- */
let AC = null, fxGain = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); fxGain = AC.createGain(); fxGain.connect(AC.destination); } catch (e) {} } return AC; }
function fx(kind) {
  if (S.muted || A.busy || !ac()) return;
  if (AC.state === 'suspended') AC.resume();
  fxGain.gain.value = S.fx * .5; const t = AC.currentTime;
  const tone = (f, at, d, type = 'sine', v = .5) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(v, t + at + .02); g.gain.exponentialRampToValueAtTime(.001, t + at + d); o.connect(g); g.connect(fxGain); o.start(t + at); o.stop(t + at + d + .05); };
  if (kind === 'chime') { tone(784, 0, .5); tone(1046, .09, .6); tone(1318, .18, .7, 'sine', .35); }
  else if (kind === 'soft') { tone(440, 0, .25, 'triangle', .25); }
  else if (kind === 'pop') { tone(660, 0, .12, 'triangle', .35); }
  else if (kind === 'whoosh') { const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .35, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; const g = AC.createGain(); g.gain.value = .25; n.buffer = b; n.connect(f); f.connect(g); g.connect(fxGain); n.start(); }
}

/* ---------------- the one audio controller ---------------- */
const A = { el: new Audio(), tok: 0, busy: false, last: null, owner: null, paused: false };
A.el.preload = 'auto';
function cueKey(base, take) {
  const C = D.CUES;
  if (C[base + '_' + take]) return base + '_' + take;
  if (C[base + '_L']) return base + '_L';
  if (C[base + '_N']) return base + '_N';
  return C[base] ? base : null;
}
function capShow(text, kind) {
  const c = $('#cap'); if (!text) { c.className = ''; c.innerHTML = ''; return; }
  const tag = kind === 'cue' ? svg('star') : kind === 'frag' ? svg('cards') : '';
  c.innerHTML = (tag ? `<span class="tag">${tag}</span>` : '') + `<span class="t"></span>`; c.querySelector('.t').textContent = text;
  c.className = 'show ' + (kind || '');
}
function stopAudio() {
  A.tok++; A.busy = false;
  try { A.el.pause(); } catch (e) {}
  A.el.onended = A.el.onerror = null;
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (A.owner) A.owner.classList.remove('speaking'); A.owner = null;
  $('#cap').classList.remove('playing');
  const f = document.querySelector('.fail'); if (f) f.remove();
  if (A._res) { const r = A._res; A._res = null; r({ stopped: true }); }
}
/* play a cue. kind: 'cue' (stage line), 'frag' (practice fragment), 'ins' (instruction, no caption). owner: element that is speaking. */
function play(base, o = {}) {
  stopAudio();
  const my = A.tok, key = cueKey(base, o.take || S.pace), meta = key ? D.CUES[key] : null;
  const text = o.text || (meta ? meta[2] : '');
  if (o.kind && o.kind !== 'ins') capShow(text, o.kind);
  A.last = { base, o };
  return new Promise(res => {
    A._res = res;
    const finish = v => { if (my !== A.tok) return; A.busy = false; if (A.owner) A.owner.classList.remove('speaking'); A.owner = null; $('#cap').classList.remove('playing'); A._res = null; res(v || {}); };
    if (o.owner && o.owner.classList) { A.owner = o.owner; o.owner.classList.add('speaking'); }
    if (o.kind && o.kind !== 'ins') $('#cap').classList.add('playing');
    A.busy = true;
    if (S.muted) { setTimeout(() => finish({ muted: true }), Math.max(900, (meta ? meta[1] : 1.2) * 1000)); return; }
    if (!meta) { failBox(text, base, o, finish, my); return; }
    A.el.onended = () => finish();
    A.el.onerror = () => { if (my === A.tok) failBox(text, base, o, finish, my); };
    A.el.src = 'audio/' + meta[0]; A.el.volume = S.voice;
    const p = A.el.play(); if (p && p.catch) p.catch(err => { if (my !== A.tok) return; if (err && err.name === 'NotAllowedError') { A.busy = false; finish({ blocked: true }); } else failBox(text, base, o, finish, my); });
  });
}
/* audio could not play: show the exact line, Retry, Teacher reads, and (if the device has one) a clearly labelled en-US preview voice */
function failBox(text, base, o, finish, my) {
  if (my !== A.tok) return; A.busy = false;
  const old = document.querySelector('.fail'); if (old) old.remove();
  const enUS = window.speechSynthesis ? speechSynthesis.getVoices().find(v => /^en[-_]US/i.test(v.lang)) : null;
  const b = h(`<div class="fail" role="alertdialog"><div class="lab">Audio is not available for this line</div><p></p><div class="row">
    <button class="pill gold rt">${svg('replay')} Retry</button><button class="pill tr">${svg('person')} Teacher reads</button>${enUS ? `<button class="pill cyan pv">${svg('sound')} Preview voice (device, en-US)</button>` : ''}</div></div>`);
  b.querySelector('p').textContent = text || base;
  $('#stage').append(b);
  b.querySelector('.rt').onclick = () => { b.remove(); play(base, o).then(finish); };
  b.querySelector('.tr').onclick = () => { b.remove(); finish({ teacher: true }); };
  const pv = b.querySelector('.pv'); if (pv) pv.onclick = () => { b.remove(); const u = new SpeechSynthesisUtterance(text); u.voice = enUS; u.lang = enUS.lang; u.rate = S.pace === 'L' ? .8 : .95; u.onend = () => finish({ preview: true }); speechSynthesis.speak(u); };
}
const ins = (t, o = {}) => play('g.' + t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), Object.assign({ kind: 'ins' }, o));

/* pause safely when the tab goes to the background; resume from a visible button */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && A.busy && !A.el.paused) {
    A.el.pause(); A.paused = true;
    const p = h(`<div class="pause"><button class="pill gold" style="height:140px;font-size:48px;padding:0 60px">${svg('play')} Resume</button></div>`);
    $('#stage').append(p); p.querySelector('button').onclick = () => { p.remove(); A.paused = false; A.el.play().catch(() => {}); };
  }
});

/* ---------------- runner: one explicit activity state at a time ---------------- */
let RUN = 0, TIMERS = [], CUR = null;
const later = (fn, ms) => { const r = RUN; const t = setTimeout(() => { if (r === RUN) fn(); }, ms); TIMERS.push(t); return t; };
const wait = ms => new Promise(res => later(res, ms));
function teardown() {
  RUN++; stopAudio(); TIMERS.forEach(clearTimeout); TIMERS = [];
  capShow(null); $('#area').innerHTML = ''; $('#area').className = '';
  ['.panel', '.fail', '.pause', '.showgo'].forEach(s => document.querySelectorAll(s).forEach(e => { if (!e.classList.contains('keep')) e.remove(); }));
  const n = $('#bNext'); n.className = 'big'; n.onclick = null; n.style.opacity = ''; $('#bNext2').classList.remove('ready');
  $('#curtain').classList.remove('shut');
}
async function curtain() {
  const c = $('#curtain'); if (S.reduce) return;
  fx('whoosh'); c.classList.add('shut'); await new Promise(r => setTimeout(r, 360)); c.classList.remove('shut');
}
function setTitle(t, dots) {
  $('#title').textContent = t;
  const d = $('#dots'); d.innerHTML = '';
  if (dots) for (let i = 0; i < dots.n; i++) d.append(h(`<i class="${i < dots.i ? 'on' : i === dots.i ? 'cur' : ''}"></i>`));
}
function paintStars(pop) { $('#stars').innerHTML = svg('star') + `<span>${S.stars}</span>`; if (pop && !S.reduce) $('#stars').animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], 400); }
const GOT = new Set();
function star(key) { if (GOT.has(key)) return; GOT.add(key); S.stars++; save(); paintStars(true); }

const GAMES = {};
function preload(srcs) { (srcs || []).forEach(s => { if (/\.mp3$/.test(s)) { const a = new Audio(); a.preload = 'auto'; a.src = s; } else { const i = new Image(); i.src = s; } }); }
function audioSrc(base) { const k = cueKey(base, S.pace); return k ? 'audio/' + D.CUES[k][0] : null; }

async function openGame(id, opts = {}) {
  const g = GAMES[id]; if (!g) return;
  teardown(); const r0 = RUN; await curtain(); if (r0 !== RUN) return;
  const items = g.items(opts);
  CUR = { id, g, items, i: Math.min(opts.i || 0, items.length - 1), opts };
  runRound();
}
function runRound() {
  const { g, items, i, id } = CUR;
  teardown();
  const r = RUN, area = $('#area');
  setTitle(g.title, items.length > 1 ? { n: items.length, i } : null);
  area.append(h('<div class="bulbs"></div>'));
  if (g.dim !== false) area.classList.add('dim');
  const next = $('#bNext'); next.innerHTML = svg('next'); next.classList.add('show'); next.style.opacity = .45;
  next.onclick = () => goNext();
  const ctx = {
    r, area, item: items[i], i, n: items.length,
    alive: () => r === RUN,
    replay: null,
    done: async (key, quiet) => {    /* round finished: one star per round, praise only after the line has ended */
      if (r !== RUN) return;
      star(id + '|' + JSON.stringify(items[i]) + '|' + (key || ''));
      if (!quiet) await praise(ctx);
      if (r !== RUN) return;
      next.style.opacity = 1; next.classList.add('ready'); $('#bNext2').classList.add('ready');
      if (i === items.length - 1) next.innerHTML = svg('check');
    }
  };
  CUR.ctx = ctx;
  if (items[i + 1] && g.assets) preload(g.assets(items[i + 1]));
  g.round(ctx).catch(e => console.error(e));
}
function goNext() {
  if (!CUR) return;
  if (CUR.i < CUR.items.length - 1) { CUR.i++; runRound(); }
  else finishGame();
}
function goPrev() {
  if (CUR && CUR.i > 0) { CUR.i--; runRound(); }
  else home();
}
async function finishGame() {
  const g = CUR.g; teardown(); setTitle(g.title);
  const area = $('#area'); area.append(h('<div class="bulbs"></div>'));
  const box = h(`<div class="row" style="top:300px;flex-direction:column;align-items:center;gap:40px">
    <div style="font-family:var(--head);font-weight:800;font-size:96px;color:var(--gold);text-shadow:0 6px 0 #7a4a00">${svg('star').replace('<svg', '<svg style="width:110px;height:110px;fill:var(--gold);vertical-align:-14px"')} Well done!</div>
    <div class="row" style="position:static"><button class="pill gold again">${svg('replay')} Again</button><button class="pill hm">${svg('home')} Home</button></div></div>`);
  area.append(box);
  box.querySelector('.again').onclick = () => openGame(CUR.id, CUR.opts);
  box.querySelector('.hm').onclick = home;
  const r = RUN; await ins('Great job!'); if (r !== RUN) return;
}
async function praise(ctx) {
  if (!ctx.alive()) return;
  fx('chime');
  const p = h(`<div class="praise">${svg('star')} Well done!</div>`); ctx.area.append(p);
  await ins(pick(['Well done!', 'Great job!']));
}

/* ---------------- shared game parts ---------------- */
function finger(parent, x, y) { const f = h(`<div class="finger" style="left:${x}px;top:${y}px"><svg viewBox="0 0 24 24"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0v4c0 3.6-2.4 6.5-6 6.5-2.5 0-3.8-1-5.2-3L4.3 14a1.5 1.5 0 0 1 2.3-1.9L9 14.5" fill="#fff" stroke="#1D1838" stroke-width="1.4"/></svg></div>`); parent.append(f); return f; }

/* choose: options are DOM elements with data-id; resolves on a match.
   unexpected choice → name the chosen picture gently, glow the target; second time → demonstrate. Choices never move. */
function choose(ctx, { wrap, target, nameCue, targetCue }) {
  return new Promise(res => {
    let misses = 0, busy = false;
    wrap.querySelectorAll('[data-id]').forEach(o => {
      o.onclick = async () => {
        if (busy || !ctx.alive()) return;
        const id = o.dataset.id;
        if (id === target) {
          busy = true; wrap.querySelectorAll('[data-id]').forEach(x => x.classList.remove('hint', 'demo', 'picked'));
          o.classList.add('good'); fx('chime'); await ins('You found it!'); if (!ctx.alive()) return; res(o); return;
        }
        busy = true; misses++; fx('soft'); o.classList.add('picked');
        if (nameCue) await play(nameCue(id), { kind: 'ins' });
        if (!ctx.alive()) return;
        const t = wrap.querySelector(`[data-id="${target}"]`);
        if (misses === 1) { t.classList.add('hint'); await ins('Here is a hint.'); }
        else { t.classList.remove('demo'); void t.offsetWidth; t.classList.add('hint', 'demo'); const b = t.getBoundingClientRect(), s = ctx.area.getBoundingClientRect(), k = s.width / 1600; finger(ctx.area, (b.left - s.left) / k + b.width / k / 2 - 20, (b.top - s.top) / k + b.height / k / 2); if (targetCue) await targetCue(); }
        busy = false; o.classList.remove('picked');
      };
    });
  });
}
function optionsRow(ctx, ids, make, o = {}) {
  const wrap = h(`<div class="choices ${S.names ? 'show-names' : ''}"></div>`);
  if (o.top != null) wrap.style.top = o.top + 'px';
  ids.forEach(id => { const b = h(`<button class="opt" data-id="${id}" aria-label="${role(id) ? role(id).name : id}"></button>`); if (o.w) { b.style.width = o.w + 'px'; b.style.height = o.hgt + 'px'; b.style.flexBasis = o.w + 'px'; } b.append(make(id)); wrap.append(b); });
  ctx.area.append(wrap); return wrap;
}
const distractors = (target, pool, n) => shuffle(pool.filter(x => x !== target)).slice(0, n);
const nChoices = () => Math.max(2, Math.min(4, S.choices));

/* turn: Listen, Point, Act or Speak – equal ways to take a turn, identical feedback. No microphone, nothing recorded. */
function turn(ctx, { cue, cueKind = 'frag', owner, chE, extra }) {
  return new Promise(res => {
    const box = h(`<div class="modes" role="group" aria-label="Your turn">
      <button class="mode m1" data-m="listen">${svg('ear')}Listen</button>
      <button class="mode m2" data-m="point">${svg('point')}Point</button>
      <button class="mode m3" data-m="act">${svg('act')}Act</button>
      <button class="mode m4" data-m="speak">${svg('speak')}Speak</button></div>`);
    ctx.area.append(box);
    let busy = false;
    const end = async m => { box.querySelectorAll('.mode').forEach(b => b.disabled = true); box.querySelector(`[data-m=${m}]`).classList.add('done'); res(m); };
    const doneBtn = (m) => { const d = h(`<button class="pill gold" style="position:absolute;right:205px;top:520px">${svg('check')} Done</button>`); ctx.area.append(d); d.onclick = () => { d.remove(); end(m); }; };
    box.querySelectorAll('.mode').forEach(b => b.onclick = async () => {
      if (busy || !ctx.alive()) return; busy = true; const m = b.dataset.m;
      box.querySelectorAll('.mode').forEach(x => x.style.opacity = x === b ? 1 : .45);
      if (m === 'listen') { await play(cue, { kind: cueKind, owner: chE }); if (ctx.alive()) end(m); }
      else if (m === 'point') {
        let tgt = chE && owner ? hotspot(chE, owner) : null; if (!tgt && chE) { tgt = h('<button class="hot" aria-label="Character" style="inset:0"></button>'); chE.append(tgt); }
        if (!tgt) { await play(cue, { kind: cueKind, owner: chE }); if (ctx.alive()) end(m); return; }
        tgt.classList.add('glow'); await ins('Show me!');
        tgt.onclick = async () => { tgt.onclick = null; tgt.classList.remove('glow'); await play(cue, { kind: cueKind, owner: chE }); if (ctx.alive()) end(m); };
      }
      else if (m === 'act') { if (chE) { chE.classList.remove('lift'); void chE.offsetWidth; chE.classList.add('lift'); } await ins('Act it out!'); if (ctx.alive()) doneBtn(m); }
      else { await ins('Your turn!'); if (ctx.alive()) { const mic = h(`<div style="position:absolute;right:420px;top:523px;width:90px;height:90px;border-radius:50%;background:var(--pink);display:grid;place-items:center">${svg('mic').replace('<svg', '<svg style="width:54px;height:54px;stroke:#fff;fill:none;stroke-width:2.2"')}</div>`); ctx.area.append(mic); doneBtn(m); } }
    });
    if (extra) extra(box);
  });
}

/* ---------------- screens ---------------- */
const GROUPS = [['discover', 'Discover'], ['props', 'Props and clothes'], ['line', 'Build a line'], ['perform', 'Perform'], ['rehearse', 'Rehearse']];
async function home() {
  teardown(); CUR = null; setTitle('When I Grow Up!');
  const area = $('#area'); area.append(h('<div class="bulbs"></div>'));
  const r = role(S.role);
  const hm = h(`<div class="home">
    <div class="hero" style="background-image:url(img/cover.webp)">
      <button class="myrole" aria-label="My role">${r ? `<span class="face" style="background-image:url(img/char/${r.id}.webp)"></span>` : ''}<span>${r ? r.name : 'Choose a role'}</span></button>
      <button class="pill gold go">${svg('play')} Start</button></div></div>`);
  GROUPS.forEach(([gid, gname]) => {
    const list = Object.entries(GAMES).filter(([, g]) => g.group === gid); if (!list.length) return;
    const sec = h(`<div class="grp"><h2><i></i>${gname}</h2><div class="tiles"></div></div>`);
    list.forEach(([id, g]) => { const t = h(`<button class="tile"><b>${g.title}</b><span class="ic">${svg(g.icon)}</span><img src="img/char/${g.face || 'pilot'}.webp" alt=""></button>`); t.onclick = () => openGame(id); sec.querySelector('.tiles').append(t); });
    hm.append(sec);
  });
  area.append(hm);
  hm.querySelector('.myrole').onclick = rolePicker;
  hm.querySelector('.go').onclick = () => openGame('buildline');
}
function rolePicker() {
  teardown(); CUR = null; setTitle('My role');
  const area = $('#area'); area.append(h('<div class="bulbs"></div>'));
  const g = h('<div class="roles"></div>');
  [...D.ROLES.map(r => r.id), 'teacher'].forEach(id => {
    const r = role(id); const b = h(`<button class="rchip ${S.role === id ? 'sel' : ''} ${r.extra && !S.photo ? 'off' : ''}"><img src="img/char/${id}.webp" alt=""><b>${r.name}</b></button>`);
    b.onclick = async () => { S.role = id; save(); g.querySelectorAll('.rchip').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); await play('g.word.' + id, { kind: 'frag', text: r.name }); };
    g.append(b);
  });
  area.append(g);
  const n = $('#bNext'); n.innerHTML = svg('check'); n.className = 'big show ready'; n.onclick = home;
}

/* ---------------- teacher panel and tips ---------------- */
function closePanels() { document.querySelectorAll('.panel').forEach(p => p.remove()); }
function panel() {
  if (document.querySelector('.panel.tp')) { closePanels(); return; }
  closePanels();
  const p = h(`<div class="panel tp keep" role="dialog" aria-label="Teacher panel"><button class="x" aria-label="Close">${svg('x')}</button><h3>Teacher panel</h3>
   <h4>Voice pace</h4><div class="seg" data-k="pace"><button data-v="L">Slow</button><button data-v="N">Natural</button></div>
   <h4>Picture choices</h4><div class="seg" data-k="choices"><button data-v="2">2</button><button data-v="3">3</button><button data-v="4">4</button></div>
   <h4>Photographer</h4><div class="seg" data-k="photo"><button data-v="true">On</button><button data-v="false">Off</button></div>
   <h4>Picture prompts</h4><div class="seg" data-k="pics"><button data-v="true">Show</button><button data-v="false">Fade</button></div>
   <h4>Name labels under pictures</h4><div class="seg" data-k="names"><button data-v="false">Off</button><button data-v="true">On</button></div>
   <h4>Motion</h4><div class="seg" data-k="reduce"><button data-v="false">Full</button><button data-v="true">Reduced</button></div>
   <h4>Voice volume</h4><input type="range" min="0" max="1" step=".05" data-r="voice">
   <h4>Effects volume</h4><input type="range" min="0" max="1" step=".05" data-r="fx">
   <h4>Seats (anonymous turn-taking)</h4><div class="seats"></div><div class="seg" style="margin-top:10px"><button class="nx">Next seat</button><button class="rs">Rest / return</button><button class="cl">Clear</button></div>
   <h4>Jump to a role</h4><div class="seg jr"></div>
   <h4>Jump to a show line</h4><div class="cuelist"></div>
   <h4>About the voices</h4><p class="note">All voice clips are synthetic (US English; Kokoro TTS, and Qwen3-TTS for the TV Presenter) and are not yet reviewed by a proficient speaker.</p></div>`);
  document.body.append(p);
  p.querySelector('.x').onclick = closePanels;
  const paint = () => {
    p.querySelectorAll('.seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.classList.toggle('on', String(S[sg.dataset.k]) === b.dataset.v)));
    const st = p.querySelector('.seats'); st.innerHTML = '';
    for (let i = 1; i <= 20; i++) { const b = h(`<button class="${S.seat === i ? 'cur' : ''} ${S.rest.includes(i) ? 'rest' : ''}">${i}</button>`); b.onclick = () => { S.seat = i; save(); paint(); seatChip(); }; st.append(b); }
    paintBar();
  };
  p.querySelectorAll('.seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.onclick = () => {
    const k = sg.dataset.k, v = b.dataset.v; S[k] = v === 'true' ? true : v === 'false' ? false : (k === 'choices' ? +v : v); save(); paint();
    if (k === 'reduce') document.body.classList.toggle('reduce', S.reduce);
  }));
  p.querySelectorAll('[data-r]').forEach(rg => { rg.value = S[rg.dataset.r]; rg.oninput = () => { S[rg.dataset.r] = +rg.value; save(); A.el.volume = S.voice; }; });
  p.querySelector('.nx').onclick = () => { for (let k = 1; k <= 20; k++) { const c = ((S.seat || 0) + k - 1) % 20 + 1; if (!S.rest.includes(c)) { S.seat = c; break; } } save(); paint(); seatChip(); };
  p.querySelector('.rs').onclick = () => { if (!S.seat) return; S.rest = S.rest.includes(S.seat) ? S.rest.filter(x => x !== S.seat) : S.rest.concat(S.seat); save(); paint(); };
  p.querySelector('.cl').onclick = () => { S.seat = 0; S.rest = []; save(); paint(); seatChip(); };
  const jr = p.querySelector('.jr');
  [...jobs().map(r => r.id), 'teacher'].forEach(id => { const b = h(`<button>${role(id).name}</button>`); b.onclick = () => { S.role = id; save(); closePanels(); openGame('myrole'); }; jr.append(b); });
  const cl = p.querySelector('.cuelist');
  showList().forEach((c, i) => { const b = h(`<button><b>${role(c[0]).name}</b></button>`); b.append(document.createTextNode(c[0] === 'dentist' && c[1] === 'dentist.h' ? handoffText('dentist') : c[2])); b.onclick = () => { closePanels(); openGame('bigshow', { i }); }; cl.append(b); });
  paint();
}
function tips() {
  if (document.querySelector('.panel.tt')) { closePanels(); return; }
  closePanels();
  const g = CUR ? CUR.g : null, t = g && g.tip ? g.tip : { prompt: 'Choose a game. Start with Build My Line for one role.', gesture: '—', prop: '—', nonverbal: 'Pointing, acting or listening all count as a turn.' };
  const r = role(S.role);
  const p = h(`<div class="panel tt keep" role="dialog" aria-label="Teacher tips"><button class="x" aria-label="Close">${svg('x')}</button><h3>Teacher tips${g ? ': ' + g.title : ''}</h3>
    <dl class="tips"><dt>Say to the class</dt><dd>${t.prompt}</dd><dt>Gesture</dt><dd>${t.gesture === 'role' && r ? r.g : t.gesture}</dd><dt>Prop</dt><dd>${t.prop === 'role' && r ? (r.prop || '—') : t.prop}</dd><dt>Non-speaking turn that counts</dt><dd>${t.nonverbal}</dd></dl>
    ${r ? `<h4>Current role: ${r.name}</h4><p class="note">Gesture: ${r.g}</p>` : ''}</div>`);
  document.body.append(p); p.querySelector('.x').onclick = closePanels;
}
function seatChip() {
  let c = document.querySelector('.seatchip');
  if (!S.seat) { if (c) c.remove(); return; }
  if (!c) { c = h('<div class="seatchip"></div>'); $('#stage').append(c); }
  c.innerHTML = svg('seat').replace('<svg', '<svg style="width:34px;height:34px;fill:none;stroke:#fff;stroke-width:2.2"') + ' Seat ' + S.seat;
}
function paintBar() {
  const p = $('#bPace'); p.innerHTML = svg(S.pace === 'L' ? 'turtle' : 'rabbit'); p.setAttribute('aria-label', S.pace === 'L' ? 'Pace: slow' : 'Pace: natural');
  const s = $('#bSound'); s.innerHTML = svg(S.muted ? 'mute' : 'sound'); s.classList.toggle('on', S.muted); s.setAttribute('aria-label', S.muted ? 'Sound off' : 'Sound on');
}

/* ---------------- boot ---------------- */
function boot() {
  [['#bHome', 'home'], ['#bPrev', 'prev'], ['#bReplay', 'replay'], ['#bStop', 'stop'], ['#bFull', 'full'], ['#bTips', 'tips'], ['#bPanel', 'gear']].forEach(([s, n]) => $(s).innerHTML = svg(n));
  $('#bHome').onclick = home;
  $('#bPrev').onclick = goPrev;
  $('#bNext2').innerHTML = svg('next'); $('#bNext2').onclick = () => { const n = $('#bNext'); if (n.onclick) n.onclick(); };
  $('#rotate').innerHTML = svg('replay').replace('<svg', '<svg style="width:34px;height:34px;fill:none;stroke:#1D1838;stroke-width:2.4"') + ' Turn the tablet or phone sideways';
  $('#bReplay').onclick = () => { if (CUR && CUR.ctx && CUR.ctx.replay) CUR.ctx.replay(); else if (A.last) play(A.last.base, A.last.o); };
  $('#bStop').onclick = stopAudio;
  $('#bPace').onclick = () => { S.pace = S.pace === 'L' ? 'N' : 'L'; save(); paintBar(); };
  $('#bSound').onclick = () => { S.muted = !S.muted; save(); if (S.muted) stopAudio(); paintBar(); };
  $('#bFull').onclick = () => { const d = document; if (!d.fullscreenElement) (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => {})).call(d.documentElement); else (d.exitFullscreen || d.webkitExitFullscreen).call(d); };
  $('#bTips').onclick = tips;
  $('#bPanel').onclick = panel;
  document.body.classList.toggle('reduce', S.reduce);
  addEventListener('keydown', e => { if (e.key === 'Escape') closePanels(); if (e.key === 'ArrowRight' && !e.target.closest('input')) { const n = $('#bNext'); if (n.classList.contains('show')) n.click(); } });
  if (window.speechSynthesis) speechSynthesis.getVoices();
  fit(); paintBar(); paintStars(); seatChip(); home();
}
document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0));
