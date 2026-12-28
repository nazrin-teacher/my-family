/* When I Grow Up! – the games. Each game: items() → rounds; round(ctx) → one round (ready → demo → waiting → feedback). */
'use strict';
const V = id => ({ f: 'vf', m: 'vm', t: 'vt', s: 'vs' }[role(id).v] || 'vf');
const firstRole = pool => { const r = role(S.role); return r && r.kind === 'job' && pool.some(x => x.id === r.id) ? r.id : pick(pool).id; };
const roundTargets = (pool, n) => { const f = firstRole(pool); return [f, ...shuffle(pool.map(r => r.id).filter(x => x !== f))].slice(0, n); };
const hasPropImg = id => !!(role(id) && role(id).hasProp);
function bigChar(ctx, id, o = {}) {
  const e = chEl(id, { card: true, bg: true, cls: 'breathe', label: false });
  Object.assign(e.style, { left: (o.x ?? 150) + 'px', top: (o.y ?? 30) + 'px', width: (o.w ?? 600) + 'px', height: (o.h ?? 620) + 'px' });
  ctx.area.append(e); return e;
}
function pillBtn(ctx, html, style, cls = 'gold') { const b = h(`<button class="pill ${cls}" style="position:absolute;${style}">${html}</button>`); ctx.area.append(b); return b; }
function iconBtn(ctx, icon, style, label) {
  const b = h(`<button class="ib" aria-label="${label}" style="position:absolute;width:150px;height:150px;border-radius:40px;background:var(--cream);box-shadow:0 8px 0 #c9b98f;${style}">${svg(icon)}</button>`);
  b.querySelector('svg').style.cssText = 'width:96px;height:96px;stroke:var(--ink)'; if (!S.pics) b.style.opacity = .3;
  ctx.area.append(b); return b;
}
function tapOnce(el, glow = true) { return new Promise(res => { if (glow) el.classList.add('glow-me'); el.animate && !S.reduce && el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 1400, iterations: Infinity }); el.onclick = () => { el.onclick = null; el.getAnimations && el.getAnimations().forEach(a => a.cancel()); res(); }; }); }
/* clothes that the original picture does not show get their own picture card */
function costCard(ctx, id, style) { if (!role(id).costimg) return; const c = h(`<div class="propcard"><img src="img/prop/${role(id).costimg}.webp" alt="${role(id).cost}" draggable="false"></div>`); Object.assign(c.style, { position: 'absolute', inset: 'auto' }, style); ctx.area.append(c); }
const lineCue = (id, k) => id + '.' + k;

/* ================= BUILD A LINE ================= */
GAMES.buildline = {
  title: 'Build My Line', group: 'line', icon: 'grow', face: 'pilot',
  tip: { prompt: 'Listen, then show me. We build the line one piece at a time.', gesture: 'role', prop: 'role', nonverbal: 'Pointing to the picture, lifting the prop or doing the gesture completes the step.' },
  items() {
    const id = S.role, r = role(id);
    if (r.kind === 'job') return ['find', 'a', 'want', 'l1', 'prop', 'act', 'intro', 'cost'].flatMap(k => k === 'cost' && r.t ? [...r.t.map((x, n) => ({ id, k: 'line', cue: `${id}.line${n + 1}` })), { id, k }] : [{ id, k }]);
    if (id === 'teacher') return [...D.TEACHER.opening.map((t, n) => `opening${n + 1}`), ...D.TEACHER.clothes.map((t, n) => `clothes${n + 1}`), ...D.TEACHER.closing.map((t, n) => `closing${n + 1}`)].map(c => ({ id, k: 'line', cue: 'teacher.' + c }));
    return ['dreams', 'work', 'bye'].map(c => ({ id: 'all', k: 'line', cue: 'all.' + c }));
  },
  assets: it => [`img/char/${it.id}.webp`, `img/bg/${it.id}.webp`],
  async round(ctx) {
    const { id, k } = ctx.item, r = role(id);
    if (k === 'find') {
      const others = distractors(id, jobs().map(x => x.id), nChoices() - 1);
      const wrap = optionsRow(ctx, shuffle([id, ...others]), x => chEl(x, { card: true, bg: true }));
      const say = () => play('g.word.' + id, { kind: 'ins' });
      ctx.replay = say; await ins('Listen.'); if (!ctx.alive()) return; await say();
      await choose(ctx, { wrap, target: id, nameCue: x => 'g.this.' + x, targetCue: say });
      if (!ctx.alive()) return; await play(id + '.a', { kind: 'frag', owner: wrap.querySelector('.good .ch') }); return ctx.done();
    }
    const chE = bigChar(ctx, id === 'all' ? 'all' : id);
    if (k === 'line') {
      const say = () => play(ctx.item.cue, { kind: 'cue', owner: chE }); ctx.replay = say;
      const b = iconBtn(ctx, 'play', 'left:830px;top:120px', 'Play the line'); await tapOnce(b); if (!ctx.alive()) return;
      await say(); if (!ctx.alive()) return;
      await turn(ctx, { cue: ctx.item.cue, cueKind: 'cue', owner: id, chE }); return ctx.done();
    }
    const steps = {
      a: { icon: 'point', label: 'Tap the character', pre: [id + '.a'], cue: id + '.a' },
      want: { icon: 'bubble', label: 'Dream bubble', pre: [id + '.want'], cue: id + '.want' },
      l1: { icon: 'grow', label: 'Grow up', pre: [id + '.l1'], cue: id + '.l1', lift: true },
      prop: { icon: 'box', label: 'Find the prop', pre: [id + '.prop', id + '.l2'], cue: id + '.l2', prop: true },
      act: { icon: 'act', label: 'Do the action', pre: [id + '.act', id + '.l3'], cue: id + '.l3', lift: true },
      intro: { icon: 'star', label: 'Whole line', pre: [id + '.intro'], cue: id + '.intro', kind: 'cue' },
      cost: { icon: 'person', label: 'My costume', pre: [id + '.c', ...(handoffText(id) ? [handoffCue(id)] : [])], cue: id + '.c', kind: 'cue' }
    }[k];
    let target;
    if (k === 'a') { target = h('<button class="hot" aria-label="Character" style="inset:0;border-radius:30px"></button>'); chE.append(target); target.classList.add('glow'); }
    else if (k === 'prop' && r.box) { target = hotspot(chE, id); target.classList.add('glow'); }
    else target = iconBtn(ctx, steps.icon, 'left:830px;top:120px', steps.label);
    if (k === 'prop' && !r.box && hasPropImg(id)) { const pc = propEl(id); Object.assign(pc.style, { position: 'absolute', inset: 'auto', left: '785px', top: '300px', width: '245px', height: '290px' }); ctx.area.append(pc); }
    if (k === 'cost') { const nx = nextOf(id); if (nx) { const n = chEl(nx, { card: true, label: false }); Object.assign(n.style, { left: '800px', top: '320px', width: '210px', height: '260px', opacity: .9 }); ctx.area.append(n); } }
    if (k === 'cost') costCard(ctx, id, { left: '1175px', top: '490px', width: '180px', height: '200px' });
    const run = async () => { for (const c of steps.pre) { if (!ctx.alive()) return; if (steps.lift && c === steps.cue) { chE.classList.remove('lift'); void chE.offsetWidth; chE.classList.add('lift'); } await play(c, { kind: c.endsWith('.intro') || c.endsWith('.c') || c.includes('.h') ? 'cue' : 'frag', owner: chE }); await wait(250); } };
    ctx.replay = run;
    await ins(k === 'prop' ? 'Find it!' : 'Look!'); if (!ctx.alive()) return;
    await tapOnce(target); if (!ctx.alive()) return; target.classList && target.classList.remove('glow');
    await run(); if (!ctx.alive()) return;
    await turn(ctx, { cue: steps.cue, cueKind: steps.kind || 'frag', owner: id, chE });
    ctx.done();
  }
};

/* ================= DISCOVER ================= */
GAMES.listentouch = {
  title: 'Listen & Touch', group: 'discover', icon: 'ear', face: 'doctor',
  tip: { prompt: 'Listen. Touch the picture.', gesture: 'Cup your ear, then point.', prop: '—', nonverbal: 'Looking at a picture while an adult touches it counts.' },
  items: () => roundTargets(jobs(), 6).map(t => ({ t })),
  assets: it => [`img/char/${it.t}.webp`, `img/bg/${it.t}.webp`, audioSrc('g.word.' + it.t)],
  async round(ctx) {
    const t = ctx.item.t, wrap = optionsRow(ctx, shuffle([t, ...distractors(t, jobs().map(x => x.id), nChoices() - 1)]), x => chEl(x, { card: true, bg: true }));
    const say = () => play('g.word.' + t, { kind: 'ins' }); ctx.replay = say;
    await ins('Listen.'); if (!ctx.alive()) return; await say();
    const o = await choose(ctx, { wrap, target: t, nameCue: x => 'g.this.' + x, targetCue: say }); if (!ctx.alive()) return;
    await play(t + '.a', { kind: 'frag', owner: o.querySelector('.ch') }); ctx.done();
  }
};

GAMES.flashlight = {
  title: 'Flashlight', group: 'discover', icon: 'light', face: 'firefighter', dim: true,
  tip: { prompt: 'It is dark! Move the light. Who is it?', gesture: 'Hold an imaginary torch.', prop: 'A real torch (optional).', nonverbal: 'Tapping the dark stage to move the light is a turn.' },
  items: () => roundTargets(jobs(), 5).map(t => ({ t })),
  async round(ctx) {
    const t = ctx.item.t, ids = shuffle([t, ...distractors(t, jobs().map(x => x.id), 2)]);
    const wrap = h('<div style="position:absolute;inset:0"></div>'); ctx.area.append(wrap);
    ids.forEach((id, k) => { const b = h(`<button class="opt" data-id="${id}" style="position:absolute;left:${170 + k * 440}px;top:${120 + (k % 2) * 40}px;width:380px;height:470px;pointer-events:none"></button>`); b.append(chEl(id, { card: true, bg: true })); wrap.append(b); });
    const dark = h('<div style="position:absolute;inset:0;pointer-events:none;transition:background .3s"></div>'); ctx.area.append(dark);
    let lx = 800, ly = 360; const R = 230;
    const paint = () => { dark.style.background = `radial-gradient(circle ${R}px at ${lx}px ${ly}px, rgba(255,240,180,.08) 0, rgba(255,240,180,.04) ${R - 40}px, rgba(6,4,22,.95) ${R}px)`;
      wrap.querySelectorAll('.opt').forEach(o => { const cx = o.offsetLeft + o.offsetWidth / 2, cy = o.offsetTop + o.offsetHeight / 2; o.style.pointerEvents = Math.hypot(cx - lx, cy - ly) < R + 60 ? 'auto' : 'none'; }); };
    paint();
    const pad = h('<div style="position:absolute;inset:0" aria-hidden="true"></div>'); ctx.area.insertBefore(pad, wrap);
    const move = e => { const s = ctx.area.getBoundingClientRect(), k = s.width / 1600; lx = (e.clientX - s.left) / k; ly = (e.clientY - s.top) / k; paint(); };
    pad.onpointerdown = move; wrap.onpointerdown = e => { if (e.target === wrap) move(e); };
    wrap.querySelectorAll('.opt').forEach(o => o.addEventListener('pointerdown', e => { const cx = o.offsetLeft + o.offsetWidth / 2, cy = o.offsetTop + o.offsetHeight / 2; if (Math.hypot(cx - lx, cy - ly) > R - 20) { lx = cx; ly = cy; paint(); e.preventDefault(); e.stopPropagation(); o.dataset.skip = 1; } }, true));
    wrap.querySelectorAll('.opt').forEach(o => o.addEventListener('click', e => { if (o.dataset.skip) { delete o.dataset.skip; e.stopImmediatePropagation(); } }, true));
    const say = () => play('g.word.' + t, { kind: 'ins' }); ctx.replay = say;
    await ins('Use the flashlight!'); if (!ctx.alive()) return; await say();
    const o = await choose(ctx, { wrap, target: t, nameCue: x => 'g.this.' + x, targetCue: async () => { const g = wrap.querySelector(`[data-id="${t}"]`); lx = g.offsetLeft + g.offsetWidth / 2; ly = g.offsetTop + g.offsetHeight / 2; paint(); await say(); } });
    if (!ctx.alive()) return; dark.style.background = 'transparent'; await play(t + '.l1', { kind: 'frag', owner: o.querySelector('.ch') }); ctx.done();
  }
};

GAMES.missing = {
  title: "What's Missing?", group: 'discover', icon: 'missing', face: 'vet',
  tip: { prompt: 'Look! Close your eyes! … Open your eyes! What\'s missing?', gesture: 'Cover your eyes, then open them wide.', prop: '—', nonverbal: 'Pointing to the missing friend counts.' },
  items: () => Array.from({ length: 4 }, () => ({ set: shuffle(jobs().map(x => x.id)).slice(0, 3) })),
  async round(ctx) {
    const set = ctx.item.set, gone = pick(set), row = h('<div style="position:absolute;left:150px;right:150px;top:30px;height:360px;display:flex;justify-content:center;gap:40px"></div>'); ctx.area.append(row);
    const els = set.map(id => { const b = h(`<button class="opt" data-n="${id}" style="width:300px;height:340px;flex-basis:300px"></button>`); b.append(chEl(id, { card: true, bg: true })); row.append(b); b.onclick = () => play(id + '.a', { kind: 'frag', owner: b.querySelector('.ch') }); return b; });
    ctx.replay = () => ins("What's missing?");
    await ins('Look!'); if (!ctx.alive()) return;
    const close = pillBtn(ctx, `${svg('missing')} Close your eyes!`, 'left:560px;top:450px'); await tapOnce(close, false); close.remove(); if (!ctx.alive()) return;
    await ins('Close your eyes!'); const c = $('#curtain'); c.classList.add('shut'); fx('whoosh'); await wait(S.reduce ? 200 : 1400); if (!ctx.alive()) { c.classList.remove('shut'); return; }
    const g = els[set.indexOf(gone)]; g.style.visibility = 'hidden';
    c.classList.remove('shut'); await ins('Open your eyes!'); if (!ctx.alive()) return;
    g.style.visibility = 'visible'; g.innerHTML = ''; g.style.border = '6px dashed var(--gold)'; g.style.borderRadius = '34px'; g.append(h(`<div style="display:grid;place-items:center;height:100%">${svg('q').replace('<svg', '<svg style="width:140px;height:140px;stroke:var(--gold);fill:none;stroke-width:2"')}</div>`));
    const opts = shuffle([gone, ...distractors(gone, jobs().map(x => x.id).filter(x => !set.includes(x)), nChoices() - 1)]);
    const wrap = optionsRow(ctx, opts, x => chEl(x, { card: true, bg: true }), { top: 420, w: 240, hgt: 260 }); wrap.style.height = '270px';
    await ins("What's missing?"); if (!ctx.alive()) return;
    const o = await choose(ctx, { wrap, target: gone, nameCue: x => 'g.this.' + x }); if (!ctx.alive()) return;
    g.innerHTML = ''; g.append(chEl(gone, { card: true, bg: true })); g.style.border = '';
    await play(gone + '.a', { kind: 'frag', owner: g.querySelector('.ch') }); ctx.done();
  }
};

GAMES.memory = {
  title: 'Memory Game', group: 'discover', icon: 'cards', face: 'chef',
  tip: { prompt: 'Find a pair: the friend and the thing they have.', gesture: 'Turn a card with your hand.', prop: '—', nonverbal: 'Choosing a card with a pointing finger counts.' },
  items: () => { const f = firstRole(withProp()), set = [f]; for (const x of shuffle(withProp().map(r => r.id))) if (!set.includes(x) && !set.some(y => sameProp(x, y))) set.push(x); return [{ set: set.slice(0, S.choices >= 3 ? 4 : 3) }]; },
  async round(ctx) {
    const set = ctx.item.set, deck = shuffle([...set.map(id => ({ id, t: 'c' })), ...set.map(id => ({ id, t: 'p' }))]);
    const cols = deck.length > 6 ? 4 : 3, W = cols === 4 ? 250 : 270, H = 300;
    const g = h(`<div style="position:absolute;left:0;right:0;top:20px;display:grid;justify-content:center;grid-template-columns:repeat(${cols},${W}px);gap:22px"></div>`); ctx.area.append(g);
    let open = [], busy = false, got = 0;
    ctx.replay = () => ins('Find a pair!');
    deck.forEach(d => {
      const b = h(`<button class="opt" style="width:${W}px;height:${H}px;perspective:900px"><div class="flip" style="position:absolute;inset:0;transition:transform .45s;transform-style:preserve-3d"><div style="position:absolute;inset:0;backface-visibility:hidden;border-radius:30px;background:linear-gradient(135deg,#5a1e8c,#2b1f6e);border:5px solid var(--gold);display:grid;place-items:center">${svg('star').replace('<svg', '<svg style="width:90px;height:90px;fill:var(--gold)"')}</div><div class="face" style="position:absolute;inset:0;backface-visibility:hidden;transform:rotateY(180deg)"></div></div></button>`);
      b.querySelector('.face').append(d.t === 'c' ? chEl(d.id, { card: true, bg: true, label: false }) : propEl(d.id));
      const fl = b.querySelector('.flip'), show = on => fl.style.transform = on ? 'rotateY(180deg)' : '';
      b.onclick = async () => {
        if (busy || b.dataset.open || !ctx.alive()) return; b.dataset.open = 1; show(true); fx('pop'); open.push({ b, d, show });
        play(d.t === 'c' ? d.id + '.a' : d.id + '.prop', { kind: 'frag' });
        if (open.length < 2) return;
        busy = true; const [x, y] = open; open = [];
        if (x.d.id === y.d.id) { await wait(700); if (!ctx.alive()) return; x.b.classList.add('good'); y.b.classList.add('good'); fx('chime'); await play(x.d.id + '.l2', { kind: 'frag' }); if (!ctx.alive()) return; busy = false; if (++got === set.length) ctx.done(); }
        else { await wait(1300); if (!ctx.alive()) return; x.show(false); y.show(false); delete x.b.dataset.open; delete y.b.dataset.open; busy = false; }
      };
      g.append(b);
    });
    await ins('Find a pair!');
  }
};

/* ================= PROPS AND CLOTHES ================= */
GAMES.whose = {
  title: 'Whose Is It?', group: 'props', icon: 'q', face: 'lawyer',
  tip: { prompt: 'Whose is it? Show me!', gesture: 'Open hands, shrug, then point.', prop: 'Real class props in a box (optional).', nonverbal: 'Holding the real prop next to the right picture counts.' },
  items: () => roundTargets(withProp(), 5).map(t => ({ t })),
  async round(ctx) {
    const t = ctx.item.t, pc = propEl(t); Object.assign(pc.style, { position: 'absolute', inset: 'auto', left: '130px', top: '80px', width: '420px', height: '460px' }); ctx.area.append(pc);
    const wrap = optionsRow(ctx, shuffle([t, ...distractors(t, propOthers(t), nChoices() - 1)]), x => chEl(x, { card: true, bg: true }), { w: 300, hgt: 420 });
    wrap.style.left = '600px'; wrap.style.right = '110px'; wrap.style.gap = '26px'; wrap.style.top = '40px';
    const say = () => play(t + '.prop', { kind: 'frag' }); ctx.replay = say;
    await ins('Whose is it?'); if (!ctx.alive()) return; await say();
    const o = await choose(ctx, { wrap, target: t, nameCue: x => 'g.this.' + x }); if (!ctx.alive()) return;
    if (!S.reduce) pc.animate([{ transform: 'none' }, { transform: 'rotate(-6deg) scale(1.05)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], 700);
    await play(t + '.l2', { kind: 'frag', owner: o.querySelector('.ch') }); ctx.done();
  }
};

GAMES.packbag = {
  title: 'Pack My Bag', group: 'props', icon: 'bag', face: 'astronaut',
  tip: { prompt: 'Listen. Pack the bag!', gesture: 'Pretend to zip a bag.', prop: 'A real bag (optional).', nonverbal: 'Tapping or dragging the right thing into the bag counts.' },
  items: () => roundTargets(withProp(), 5).map(t => ({ t })),
  async round(ctx) {
    const t = ctx.item.t, chE = bigChar(ctx, t, { x: 130, y: 40, w: 440, h: 560 });
    const wrap = h('<div style="position:absolute;left:640px;right:110px;top:30px;height:330px;display:flex;justify-content:center;gap:26px"></div>'); ctx.area.append(wrap);
    shuffle([t, ...distractors(t, propOthers(t), nChoices() - 1)]).forEach(id => { const b = h(`<button class="opt" data-id="${id}" style="width:250px;height:300px;flex-basis:250px;touch-action:none"></button>`); b.append(propEl(id)); wrap.append(b); });
    const bag = h(`<div style="position:absolute;left:880px;top:420px;width:300px;height:250px;border-radius:30px 30px 60px 60px;background:linear-gradient(#b4562a,#7d3414);box-shadow:inset 0 -14px 0 rgba(0,0,0,.2),0 10px 0 rgba(0,0,0,.25);display:grid;place-items:center">${svg('bag').replace('<svg', '<svg style="width:120px;height:120px;stroke:#ffe0b8;fill:none;stroke-width:1.6"')}</div>`); ctx.area.append(bag);
    wrap.querySelectorAll('.opt').forEach(o => {   /* drag to the bag, or simply tap */
      let st = null;
      o.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, m: false }; o.setPointerCapture && o.setPointerCapture(e.pointerId); });
      o.addEventListener('pointermove', e => { if (!st) return; const s = ctx.area.getBoundingClientRect().width / 1600, dx = (e.clientX - st.x) / s, dy = (e.clientY - st.y) / s; if (Math.hypot(dx, dy) > 12) st.m = true; if (st.m) { o.style.transform = `translate(${dx}px,${dy}px)`; o.style.zIndex = 9; } });
      o.addEventListener('pointerup', e => { if (!st) return; const m = st.m; st = null; o.style.transform = ''; o.style.zIndex = ''; if (m) { o._drag = true; setTimeout(() => o._drag = false, 60); const b = bag.getBoundingClientRect(); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom && o.onclick) o.onclick(); } });
      o.addEventListener('click', e => { if (o._drag) { e.stopImmediatePropagation(); } }, true);
    });
    const say = () => play(t + '.l2', { kind: 'frag', owner: chE }); ctx.replay = say;
    await ins('Listen.'); if (!ctx.alive()) return; await say(); if (!ctx.alive()) return; await ins('Pack the bag!');
    const o = await choose(ctx, { wrap, target: t, nameCue: x => x + '.prop', targetCue: say }); if (!ctx.alive()) return;
    if (!S.reduce) { const a = o.getBoundingClientRect(), b = bag.getBoundingClientRect(), s = a.width / 250; o.animate([{ transform: 'none' }, { transform: `translate(${(b.left - a.left) / s}px,${(b.top - a.top) / s}px) scale(.3)`, opacity: 0 }], { duration: 600, fill: 'forwards' }); bag.animate([{ transform: 'none' }, { transform: 'scaleY(.9) scaleX(1.06)', offset: .7 }, { transform: 'none' }], { duration: 500, delay: 550 }); }
    await wait(700); if (!ctx.alive()) return;
    await play(t + '.l2', { kind: 'frag', owner: chE }); ctx.done();
  }
};

/* ================= BUILD A LINE (more) ================= */
GAMES.train = {
  title: 'Sentence Train', group: 'line', icon: 'train', face: 'engineer',
  tip: { prompt: 'Put the cars in order: When I grow up – I want to be – a …', gesture: 'Grow up tall, make a dream bubble, point to yourself.', prop: '—', nonverbal: 'Tapping the cars in order counts.' },
  items: () => roundTargets(jobs(), 4).map(t => ({ t })),
  async round(ctx) {
    const t = ctx.item.t, v = V(t);
    const parts = [{ k: 'grow', cue: v + '.grow', ic: 'grow' }, { k: 'want', cue: v + '.iwant', ic: 'bubble' }, { k: 'job', cue: t + '.a', ch: t }];
    const track = h('<div style="position:absolute;left:120px;right:120px;top:120px;height:300px;transition:transform 1.6s ease-in"></div>'); ctx.area.append(track);
    track.append(h(`<div style="position:absolute;left:0;top:40px;width:220px;height:220px;border-radius:30px 80px 20px 20px;background:linear-gradient(#e0473c,#a32a22);display:grid;place-items:center;box-shadow:0 8px 0 rgba(0,0,0,.25)">${svg('train').replace('<svg', '<svg style="width:120px;height:120px;stroke:#fff;fill:none;stroke-width:1.6"')}</div>`));
    const slots = parts.map((p, k) => { const s = h(`<div style="position:absolute;left:${250 + k * 290}px;top:40px;width:270px;height:220px;border-radius:26px;border:5px dashed rgba(255,255,255,.35)"></div>`); track.append(s); return s; });
    ctx.area.append(h('<div style="position:absolute;left:100px;right:100px;top:400px;height:10px;border-radius:5px;background:#8a6a3a"></div>'));
    const yard = h('<div style="position:absolute;left:0;right:0;top:450px;display:flex;justify-content:center;gap:40px"></div>'); ctx.area.append(yard);
    const cars = shuffle(parts).map(p => { const b = h(`<button class="opt" data-k="${p.k}" style="width:270px;height:220px;flex-basis:270px;border-radius:26px;background:var(--cream);display:grid;place-items:center;overflow:hidden"></button>`);
      if (p.ch) { const c = chEl(p.ch, { label: false }); c.style.inset = '0'; b.append(c); } else b.innerHTML = svg(p.ic).replace('<svg', '<svg style="width:130px;height:130px;stroke:var(--ink);fill:none;stroke-width:2"');
      yard.append(b); return b; });
    let step = 0, miss = 0;
    ctx.replay = () => play(parts[step] ? parts[step].cue : t + '.l1', { kind: 'frag' });
    await ins('Put the cars in order!'); if (!ctx.alive()) return;
    await new Promise(res => cars.forEach(b => b.onclick = async () => {
      if (!ctx.alive() || b.dataset.done) return; const p = parts[step];
      if (b.dataset.k === p.k) { b.dataset.done = 1; miss = 0; cars.forEach(x => x.classList.remove('hint')); slots[step].append(b); Object.assign(b.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' }); fx('pop'); step++; await play(p.cue, { kind: 'frag' }); if (step === parts.length) res(); }
      else { fx('soft'); miss++; const right = cars.find(x => x.dataset.k === p.k); right.classList.add('hint'); if (miss > 1) await play(p.cue, { kind: 'frag' }); }
    }));
    if (!ctx.alive()) return;
    if (!S.reduce) { track.style.transform = 'translateX(80px)'; await wait(500); track.style.transform = ''; }
    await play(t + '.l1', { kind: 'frag' }); ctx.done();
  }
};

GAMES.finish = {
  title: 'Finish My Sentence', group: 'line', icon: 'speak', face: 'scientist',
  tip: { prompt: 'When I grow up, I want to be a … ? Who is it?', gesture: 'Open hand: “your turn to finish”.', prop: '—', nonverbal: 'Pointing to the picture finishes the sentence.' },
  items: () => roundTargets(jobs(), 5).map(t => ({ t })),
  async round(ctx) {
    const t = ctx.item.t, card = bigChar(ctx, t, { x: 130, y: 40, w: 440, h: 560 }); const img = card.querySelector('img.c'); img.style.filter = 'brightness(0) opacity(.85)';
    const wrap = optionsRow(ctx, shuffle([t, ...distractors(t, jobs().map(x => x.id), nChoices() - 1)]), x => chEl(x, { card: true }), { w: 290, hgt: 400 });
    wrap.style.left = '620px'; wrap.style.right = '110px'; wrap.style.gap = '26px'; wrap.style.top = '60px';
    const say = () => play(V(t) + '.stem', { kind: 'frag', owner: card }); ctx.replay = say;
    await ins('Finish the sentence!'); if (!ctx.alive()) return; await say();
    await choose(ctx, { wrap, target: t, nameCue: x => 'g.this.' + x, targetCue: () => play('g.word.' + t, { kind: 'ins' }) }); if (!ctx.alive()) return;
    img.style.transition = 'filter .6s'; img.style.filter = '';
    await play(t + '.l1', { kind: 'frag', owner: card }); ctx.done();
  }
};

/* ================= PERFORM ================= */
GAMES.turtle = {
  title: 'Turtle or Rabbit', group: 'perform', icon: 'turtle', face: 'vet',
  tip: { prompt: 'Slow like a turtle, or fast like a rabbit? Say it with me.', gesture: 'Turtle: slow arms. Rabbit: quick hops.', prop: '—', nonverbal: 'Choosing turtle or rabbit and moving at that speed counts.' },
  items() { const id = role(S.role).kind === 'job' ? S.role : 'pilot'; return ['l1', 'l2', 'l3', 'c'].map(k => ({ id, k })); },
  async round(ctx) {
    const { id, k } = ctx.item, chE = bigChar(ctx, id, { x: 130, y: 40, w: 480, h: 580 });
    const tb = pillBtn(ctx, `${svg('turtle')} Turtle`, 'left:700px;top:60px;height:130px;font-size:40px', 'cyan'), rb = pillBtn(ctx, `${svg('rabbit')} Rabbit`, 'left:700px;top:230px;height:130px;font-size:40px');
    [tb, rb].forEach(b => b.querySelector('svg').style.cssText = 'width:80px;height:80px');
    let take = S.pace;
    const say = () => play(lineCue(id, k), { kind: k === 'c' ? 'cue' : 'frag', owner: chE, take }); ctx.replay = say;
    const choosePace = async tk => { take = tk; tb.classList.toggle('sel', tk === 'L'); rb.classList.toggle('sel', tk === 'N'); await ins(tk === 'L' ? 'Slow, like a turtle.' : 'Fast, like a rabbit.'); if (ctx.alive()) await say(); };
    let started = false; const startTurn = async () => { if (started) return; started = true; await turn(ctx, { cue: lineCue(id, k), cueKind: k === 'c' ? 'cue' : 'frag', owner: id, chE }); ctx.done(); };
    tb.onclick = async () => { await choosePace('L'); if (ctx.alive()) startTurn(); };
    rb.onclick = async () => { await choosePace('N'); if (ctx.alive()) startTurn(); };
    await ins('Listen.'); if (ctx.alive()) await say();
  }
};

GAMES.spin = {
  title: 'Spin & Act', group: 'perform', icon: 'wheel', face: 'singer',
  tip: { prompt: 'Spin the wheel! Act it out!', gesture: 'role', prop: 'role', nonverbal: 'Doing the gesture is a full turn.' },
  items: () => Array.from({ length: 5 }, (_, n) => ({ n })),
  async round(ctx) {
    const set = shuffle(jobs().map(x => x.id)).slice(0, 6), t = pick(set), N = set.length;
    const wh = h(`<div style="position:absolute;left:210px;top:40px;width:560px;height:560px;border-radius:50%;background:conic-gradient(${set.map((_, k) => `${k % 2 ? '#3b2b8c' : '#5a1e8c'} ${k * 360 / N}deg ${(k + 1) * 360 / N}deg`).join(',')});border:10px solid var(--gold);box-shadow:0 0 40px rgba(247,197,72,.5);transition:transform 2.6s cubic-bezier(.2,.8,.2,1.04)"></div>`);
    set.forEach((id, k) => { const a = (k + .5) * 360 / N; const f = h(`<div style="position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px;border-radius:50%;background:#271c66 url(img/char/${id}.webp) center 12%/190% no-repeat;border:4px solid #fff;transform:rotate(${a}deg) translateY(-185px) rotate(${-a}deg)"></div>`); wh.append(f); });
    ctx.area.append(wh); ctx.area.append(h('<div style="position:absolute;left:470px;top:12px;width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-top:44px solid var(--gold)"></div>'));
    const sp = pillBtn(ctx, `${svg('wheel')} Spin the wheel!`, 'left:860px;top:240px;height:120px;font-size:38px');
    ctx.replay = () => ins('Spin the wheel!');
    await ins('Spin the wheel!'); if (!ctx.alive()) return;
    await tapOnce(sp, false); sp.remove(); if (!ctx.alive()) return;
    const k = set.indexOf(t), a = 360 * 4 - (k + .5) * 360 / N; wh.style.transform = `rotate(${a}deg)`; fx('whoosh');
    await wait(S.reduce ? 100 : 2700); if (!ctx.alive()) return;
    const chE = bigChar(ctx, t, { x: 850, y: 30, w: 340, h: 560 }); fx('pop');
    await play(t + '.a', { kind: 'frag', owner: chE }); if (!ctx.alive()) return;
    ctx.replay = () => play(t + '.intro', { kind: 'cue', owner: chE });
    await turn(ctx, { cue: t + '.intro', cueKind: 'cue', owner: t, chE, extra: b => { b.style.top = '30px'; b.style.right = '110px'; b.style.width = '280px'; b.style.gap = '14px'; b.style.gridTemplateColumns = '1fr'; b.querySelectorAll('.mode').forEach(m => { m.style.height = '128px'; m.style.flexDirection = 'row'; m.style.gap = '12px'; }); } });
    ctx.done();
  }
};

GAMES.mic = {
  title: 'Magic Microphone', group: 'perform', icon: 'mic', face: 'singer',
  tip: { prompt: 'Take the microphone! Say your line, or pass it on.', gesture: 'Hold a fist like a microphone.', prop: 'A toy microphone (optional).', nonverbal: 'Holding the microphone while the line plays counts. Passing is fine.' },
  items: () => D.INTRO.filter(id => S.photo || id !== 'photographer').map(id => ({ id })),
  async round(ctx) {
    const id = ctx.item.id, chE = bigChar(ctx, id, { x: 130, y: 40, w: 480, h: 580 });
    const mic = h(`<button class="ib" aria-label="Microphone" style="position:absolute;left:690px;top:70px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9cc7,#d6337a);box-shadow:0 0 40px rgba(240,106,160,.7)">${svg('mic')}</button>`); mic.querySelector('svg').style.cssText = 'width:110px;height:110px;stroke:#fff'; ctx.area.append(mic);
    const say = () => play(id + '.intro', { kind: 'cue', owner: chE }); ctx.replay = say;
    await ins('Take the microphone!'); if (!ctx.alive()) return;
    await tapOnce(mic, false); if (!ctx.alive()) return;
    if (!S.reduce) mic.animate([{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.1)' }, { transform: 'none' }], 600);
    await say(); if (!ctx.alive()) return;
    await turn(ctx, { cue: id + '.intro', cueKind: 'cue', owner: id, chE }); ctx.done();
  }
};

/* ================= REHEARSE ================= */
function myLines(id) {
  const r = role(id);
  if (r.kind === 'job') return [{ name: 'My job', cues: [id + '.intro'], frags: [id + '.a', id + '.want', id + '.prop', id + '.act'] }, ...(r.t ? [{ name: 'Start the costume scene', cues: r.t.map((x, n) => `${id}.line${n + 1}`), frags: [] }] : []), { name: 'My costume', cues: [id + '.c', ...(handoffText(id) ? [handoffCue(id)] : [])], frags: [id + '.cost'] }];
  if (id === 'teacher') return [['Opening', 'opening', 5], ['Costumes', 'clothes', 3], ['Closing', 'closing', 3]].map(([n, k, c]) => ({ name: n, cues: Array.from({ length: c }, (_, i) => `teacher.${k}${i + 1}`), frags: k === 'opening' ? ['teacher.a', 'teacher.prop'] : k === 'clothes' ? ['teacher.cost'] : [] }));
  return [['dreams'], ['work'], ['bye']].map(([k]) => ({ name: 'Chorus', cues: ['all.' + k], frags: [] }));
}
GAMES.myrole = {
  title: 'My Role', group: 'rehearse', icon: 'person', face: 'teacher',
  tip: { prompt: 'This is your line. Tap “My line” as often as you like.', gesture: 'role', prop: 'role', nonverbal: 'Pressing “My line” and lifting the prop is a full stage turn.' },
  items: () => myLines(S.role).map((x, n) => ({ id: S.role, n })),
  async round(ctx) {
    const { id, n } = ctx.item, part = myLines(id)[n], chE = bigChar(ctx, id, { x: 130, y: 30, w: 520, h: 600 });
    const card = h(`<button class="pill gold" style="position:absolute;left:720px;top:40px;width:560px;height:180px;border-radius:40px;font-size:54px;justify-content:center">${svg('star')} My line</button>`); card.querySelector('svg').style.cssText = 'width:84px;height:84px;fill:var(--ink);stroke:none'; ctx.area.append(card);
    const playAll = async () => { for (const c of part.cues) { if (!ctx.alive()) return; await play(c, { kind: 'cue', owner: chE }); await wait(300); } };
    ctx.replay = playAll; card.onclick = playAll;
    const fr = h('<div style="position:absolute;left:720px;top:250px;width:760px;display:flex;flex-wrap:wrap;gap:14px"></div>'); ctx.area.append(fr);
    part.frags.forEach(f => { const m = D.CUES[f]; if (!m) return; const b = h(`<button class="pill" style="height:76px;font-size:28px;border:4px dashed var(--gold-d)">${svg('cards')}</button>`); b.append(document.createTextNode(m[2])); b.onclick = () => play(f, { kind: 'frag', owner: chE }); fr.append(b); });
    await playAll(); if (!ctx.alive()) return;
    await turn(ctx, { cue: part.cues[0], cueKind: 'cue', owner: id, chE, extra: b => { b.style.top = '470px'; b.style.right = '120px'; b.style.width = '760px'; b.style.gridTemplateColumns = 'repeat(4,1fr)'; b.querySelectorAll('.mode').forEach(m => m.style.height = '150px'); } });
    ctx.done();
  }
};

GAMES.passturn = {
  title: 'Pass the Turn', group: 'rehearse', icon: 'pass', face: 'police',
  tip: { prompt: 'What are you wearing? … Pass the turn!', gesture: 'Open palm toward the next friend.', prop: 'Costume pieces.', nonverbal: 'Turning to the next friend with an open palm passes the turn.' },
  items: () => ['presenter', 'teacher', ...chain()].map(id => ({ id })),
  async round(ctx) {
    const id = ctx.item.id, list = chain(), nx = nextOf(id);
    const chE = bigChar(ctx, id, { x: 130, y: 30, w: 500, h: 600 });
    const cues = id === 'teacher' ? ['teacher.clothes1', 'teacher.clothes2', 'teacher.clothes3'] : [...(role(id).t || []).map((x, n) => `${id}.line${n + 1}`), id + '.c', ...(nx ? [handoffCue(id)] : [])];
    const say = async () => { for (const c of cues) { if (!ctx.alive()) return; await play(c, { kind: 'cue', owner: chE }); await wait(300); } }; ctx.replay = say;
    await say(); if (!ctx.alive()) return;
    if (!nx) return ctx.done();
    const wrap = optionsRow(ctx, shuffle([nx, ...distractors(nx, list.filter(x => x !== id), nChoices() - 1)]), x => chEl(x, { card: true, bg: true }), { w: 290, hgt: 400 });
    wrap.style.left = '680px'; wrap.style.right = '110px'; wrap.style.gap = '24px'; wrap.style.top = '60px';
    await ins('Who is next?'); if (!ctx.alive()) return;
    const o = await choose(ctx, { wrap, target: nx, nameCue: x => 'g.this.' + x, targetCue: () => play(cues[cues.length - 1], { kind: 'cue', owner: chE }) }); if (!ctx.alive()) return;
    await play(nx + '.a', { kind: 'frag', owner: o.querySelector('.ch') }); ctx.done();
  }
};

GAMES.bigshow = {
  title: 'The Big Show', group: 'rehearse', icon: 'stage', face: 'presenter', dim: false,
  tip: { prompt: 'Whole-class rehearsal. Each actor stands up when the light is on them. Press Next for the next line.', gesture: 'Bow together at the end.', prop: 'All costumes and props.', nonverbal: 'Standing in the light with the prop, or doing the gesture, is a full stage turn.' },
  items: () => showList().map((c, i) => ({ i })),
  async round(ctx) {
    const c = showList()[ctx.item.i], [owner, cue] = c, realCue = owner === 'dentist' && cue === 'dentist.h' ? handoffCue('dentist') : cue;
    const chE = chEl(owner, { card: true, bg: true, cls: 'breathe', label: false }); Object.assign(chE.style, { left: '330px', top: '20px', width: '940px', height: '620px' }); ctx.area.append(chE);
    if (cue === owner + '.c') costCard(ctx, owner, { left: '130px', top: '300px', width: '240px', height: '300px' });
    const nm = h(`<div class="seatchip" style="left:auto;right:120px;top:30px;background:rgba(18,12,51,.7)">${svg('star').replace('<svg', '<svg style="width:30px;height:30px;fill:var(--gold)"')} ${role(owner).name}</div>`); ctx.area.append(nm);
    const say = () => play(realCue, { kind: 'cue', owner: chE }); ctx.replay = say;
    if (ctx.item.i === 0) {   /* opening reveal */
      const c2 = $('#curtain'); c2.classList.add('shut'); await wait(200); if (!ctx.alive()) { c2.classList.remove('shut'); return; }
      const go = pillBtn(ctx, `${svg('play')} Start the show`, 'left:600px;top:330px;height:140px;font-size:46px;z-index:40'); go.classList.add('showgo'); $('#stage').append(go);   /* above the closed curtain */
      await tapOnce(go, false); go.remove();
      if (!ctx.alive()) { c2.classList.remove('shut'); return; }
      c2.querySelectorAll('i').forEach(x => x.style.transitionDuration = S.reduce ? '0s' : '1.6s'); c2.classList.remove('shut'); fx('chime');
      await ins("Let's start the show!"); c2.querySelectorAll('i').forEach(x => x.style.transitionDuration = ''); if (!ctx.alive()) return;
    }
    await say(); ctx.done('line', true);
  }
};
