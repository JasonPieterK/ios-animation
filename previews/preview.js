/* Interactive motion preview. Reads window.SPEC. Spring math matches Compose (mass 1).
   Grey wireframe only: the MOTION is the reference, not the look. */
(function () {
  const BARE = window.SPEC.stage === 'bare';
  const W = BARE ? 420 : 393, H = BARE ? 300 : 852, KB = 290;
  const MINI = /[?&]mini/.test(location.search);
  if (MINI) document.body.classList.add('mini');
  if (BARE) document.body.classList.add('bare');
  { const m = document.getElementById('mark'); if (m) m.className = 'mark m-' + window.SPEC.code.slice(0, 3); }
  const $ = (s) => document.querySelector(s);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const el = (cls, css, parent) => { const e = document.createElement('div'); e.className = cls; if (css) Object.assign(e.style, css); if (parent) parent.appendChild(e); return e; };
  const SPEC = window.SPEC, V = SPEC.values;

  // ---------- motion core ----------
  const sp = { x: 0, v: 0, t: 0, manual: false };
  let tween = null, slowOn = false;
  const springOf = () => V.spring || V.openSpring || { dampingRatio: 1, stiffness: 400 };
  function step(dt) {
    const s = springOf(), c = 2 * s.dampingRatio * Math.sqrt(s.stiffness), n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) { sp.v += (-s.stiffness * (sp.x - sp.t) - c * sp.v) * h; sp.x += sp.v * h; }
  }
  const isOpen = () => sp.t > 0.5;
  function setTarget(t, vel) {
    sp.t = t; sp.manual = false; if (vel !== undefined) sp.v = vel;
    if (!t && V.closeTweenMs) tween = { from: sp.x, t0: performance.now(), ms: V.closeTweenMs * (slowOn ? 5 : 1) }; else tween = null;
    $('#toggle').textContent = t ? 'Close' : 'Open';
  }
  const open = (v) => setTarget(1, v), close = (v) => setTarget(0, v);
  // pointer drag with velocity. onMove(dx,dy), onEnd(vx,vy) in px/s
  function drag(node, onStart, onMove, onEnd) {
    let id = null, x0, y0, t0, lx, ly, lt, vx = 0, vy = 0, moved = false;
    node.addEventListener('pointerdown', (e) => { id = e.pointerId; x0 = lx = e.clientX; y0 = ly = e.clientY; t0 = lt = performance.now(); vx = vy = 0; moved = false; onStart && onStart(e); });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved && Math.hypot(dx, dy) > 6) { moved = true; node.setPointerCapture && node.setPointerCapture(id); }
      if (!moved) return; const now = performance.now(), dt = Math.max(1, now - lt) / 1000;
      vx = lerp(vx, (e.clientX - lx) / dt, 0.5); vy = lerp(vy, (e.clientY - ly) / dt, 0.5); lx = e.clientX; ly = e.clientY; lt = now;
      onMove(dx, dy);
    });
    const up = (e) => { if (e.pointerId !== id) return; id = null; if (moved) { onEnd(vx, vy); node._dragged = true; setTimeout(() => node._dragged = false, 0); } };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    node.addEventListener('click', (e) => { if (node._dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  const click = (n, f) => { n.classList.add('u'); n.addEventListener('click', f); };

  // ---------- phone + wireframe bits ----------
  const phone = $('#phone');
  if (!BARE) phone.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;border-radius:52px;background:#000;box-shadow:0 0 0 9px #1c1c1e,0 24px 60px #0004;touch-action:none`;
  const rows = (parent, n, top, onclick) => { for (let i = 0; i < n; i++) { const r = el('', { position: 'absolute', left: '16px', right: '16px', top: top + i * 64 + 'px', height: '52px', borderRadius: '14px', background: '#ebe9e5', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 12px' }, parent); el('', { width: '28px', height: '28px', borderRadius: '50%', background: '#d6d3cd' }, r); el('', { height: '10px', width: (90 + (i * 37) % 120) + 'px', borderRadius: '6px', background: '#d6d3cd' }, r); if (onclick) click(r, () => onclick(i)); } };
  const btn = (parent, css, txt, f) => { const b = el('', Object.assign({ position: 'absolute', background: '#fff', borderRadius: '999px', font: '600 15px system-ui', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#222', boxShadow: '0 0 0 1px #0001' }, css), parent); b.textContent = txt || ''; if (f) click(b, f); return b; };
  const header = (parent, title, left, right) => {
    el('', { position: 'absolute', top: '64px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222', pointerEvents: 'none' }, parent).textContent = title;
    return { l: left && btn(parent, { left: '16px', top: '56px', width: '38px', height: '38px' }, left.t, left.f), r: right && btn(parent, { right: '16px', top: '56px', width: '38px', height: '38px' }, right.t, right.f) };
  };
  const page = (parent, css) => el('', Object.assign({ position: 'absolute', inset: 0, background: BARE ? 'transparent' : '#fbfaf8', overflow: 'hidden' }, css), parent);
  const cta = (parent, label, f) => btn(parent, { left: '16px', right: '16px', bottom: '30px', height: '50px', background: '#222', color: '#fff', borderRadius: '16px' }, label, f);
  const keyboard = (parent) => {
    const k = el('', { position: 'absolute', left: 0, right: 0, bottom: 0, height: KB + 'px', background: '#d1d3d9', borderRadius: '24px 24px 0 0', padding: '12px 4px' }, parent);
    [10, 9, 7].forEach((n, r) => { const row = el('', { display: 'flex', justifyContent: 'center', gap: '5px', marginBottom: '12px' }, k); for (let i = 0; i < n; i++) el('', { width: '33px', height: '44px', borderRadius: '6px', background: '#fff' }, row); });
    el('', { height: '44px', margin: '0 4px', borderRadius: '6px', background: '#fff' }, k); return k;
  };
  const sheetBody = (s, title, doneBtn) => {
    el('', { position: 'absolute', top: '8px', left: '50%', width: '36px', height: '5px', marginLeft: '-18px', borderRadius: '9px', background: '#0003' }, s);
    btn(s, { left: '16px', top: '22px', width: '38px', height: '38px' }, '✕', () => close());
    if (doneBtn) btn(s, { right: '16px', top: '22px', height: '38px', padding: '0 16px' }, 'Done', () => close());
    el('', { position: 'absolute', top: '31px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222', pointerEvents: 'none' }, s).textContent = title;
    for (let i = 0; i < 4; i++) { const c = el('u', { position: 'absolute', left: '16px', right: '16px', top: 80 + i * 78 + 'px', height: '64px', borderRadius: '20px', background: '#fff', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px' }, s); el('', { width: '26px', height: '26px', borderRadius: '8px', background: '#e4e2de' }, c); el('', { width: (80 + i * 30) + 'px', height: '10px', borderRadius: '6px', background: '#e4e2de' }, c); }
  };

  // ---------- scenes ----------
  const scenes = {};
  function sheetScene(kind) {
    return () => {
      const root = el('', { position: 'absolute', inset: 0, background: '#000' }, phone);
      const pg = page(root, { transformOrigin: '50% 50%' });
      const label = { scaled: 'Settings', inset: 'Usage', docked: 'Activity', page: 'Subscriptions' }[kind];
      header(pg, 'Home', null, { t: '⋯', f: () => {} });
      rows(pg, 8, 120);
      cta(pg, 'Open ' + label, () => open());
      const scrim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, pg);
      scrim.addEventListener('click', () => close());
      const h = V.heightFraction * H, travel = h + V.bottomInsetDp + 30, docked = V.sideInsetDp === 0 && V.bottomInsetDp === 0;
      const r = (V.sheetCornerDp ?? V.topCornerDp) + 'px';
      const s = el('', { position: 'absolute', left: V.sideInsetDp + 'px', right: V.sideInsetDp + 'px', bottom: V.bottomInsetDp + 'px', height: h + 'px', background: '#f6f5f3', borderRadius: docked ? `${r} ${r} 0 0` : r, boxShadow: docked ? '0 -4px 30px #0002' : '0 12px 40px #0004' }, phone);
      sheetBody(s, label, kind === 'scaled');
      let p0 = 0;
      drag(s, () => { p0 = sp.x; }, (dx, dy) => { sp.manual = true; tween = null; sp.x = clamp(p0 - dy / travel); sp.v = 0; },
        (vx, vy) => { const down = vy > V.dismiss.velocityDpPerSec || (sp.x < 1 - V.dismiss.fractionThreshold && vy > -V.dismiss.velocityDpPerSec); down ? close(-vy / travel) : open(-vy / travel); });
      return (p) => {
        pg.style.transform = `scale(${lerp(1, V.backgroundScale, p)})`; pg.style.borderRadius = V.backgroundCornerDp * p + 'px';
        scrim.style.opacity = V.scrimAlpha * p; scrim.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        s.style.transform = `translateY(${(1 - p) * travel}px)`; s.style.visibility = p < 0.002 ? 'hidden' : 'visible';
      };
    };
  }
  scenes['01-floating-sheet-scaled'] = sheetScene('scaled');
  scenes['02-floating-sheet-inset'] = sheetScene('inset');
  scenes['04-docked-sheet-full-height'] = sheetScene('docked');
  scenes['21-page-sheet-scaled-back'] = sheetScene('page');

  scenes['03-context-menu-morph'] = () => {
    const pg = page(phone); header(pg, 'Chat', { t: '‹', f: () => {} }, { t: '⋯', f: () => (isOpen() ? close() : open()) }); rows(pg, 9, 120);
    const out = el('', { position: 'absolute', inset: 0, display: 'none' }, phone); out.addEventListener('click', () => close());
    const m = el('', { position: 'absolute', top: '104px', right: '16px', width: V.widthDp + 'px', background: 'rgba(255,255,255,.96)', borderRadius: V.cornerDp + 'px', boxShadow: '0 12px 40px #0004', padding: '6px 0', transformOrigin: '100% 0', overflow: 'hidden' }, phone);
    const inner = el('', { transformOrigin: '100% 0' }, m);
    ['Pin', 'Rename', 'Share', 'Add item', 'Archive', 'Send feedback'].forEach((t, i) => {
      const r = el('u', { height: V.rowHeightDp + 'px', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 16px', font: V.labelSp + 'px system-ui', color: '#222', borderTop: i === 4 || i === 5 ? '1px solid #0001' : 'none' }, inner);
      el('', { width: V.iconDp + 'px', height: V.iconDp + 'px', borderRadius: '5px', background: '#0003' }, r); r.append(t); r.addEventListener('click', () => close());
    });
    return (p) => { m.style.opacity = clamp(p * 2.5); m.style.pointerEvents = p > 0.5 ? 'auto' : 'none'; out.style.display = p > 0.5 ? 'block' : 'none';
      m.style.transform = `scale(${lerp(V.startScale, 1, p)})`; inner.style.transform = `scale(${lerp(V.contentStartScale, 1, p)})`; inner.style.filter = `blur(${(1 - clamp(p)) * V.blurStartDp}px)`; m.style.visibility = p < 0.002 ? 'hidden' : 'visible'; };
  };

  scenes['05-push-navigation-slide'] = () => {
    const root = el('', { position: 'absolute', inset: 0, background: '#000' }, phone);
    const a = page(root); header(a, 'Sessions', null, null); rows(a, 9, 120, () => open());
    const dim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, a);
    const d = page(phone, { boxShadow: '-6px 0 24px #0003' }); header(d, 'Session', { t: '‹', f: () => close() }, null);
    for (let i = 0; i < 4; i++) el('', { position: 'absolute', left: '16px', right: i % 2 ? '70px' : '16px', top: 120 + i * 56 + 'px', height: '40px', borderRadius: '12px', background: '#ebe9e5' }, d);
    const edge = el('', { position: 'absolute', left: 0, top: 0, bottom: 0, width: '24px' }, d); let p0 = 1;
    drag(edge, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 - dx / W); sp.v = 0; }, (vx) => { (sp.x < 0.5 || vx > V.popVelocityDpPerSec) ? close(-vx / W) : open(-vx / W); });
    return (p) => { a.style.transform = `translateX(${-V.rootParallax * W * p}px)`; dim.style.opacity = V.rootDim * p;
      d.style.transform = `translateX(${(1 - p) * W}px)`; const r = p < 0.999 ? V.detailCornerDp + 'px' : '0'; d.style.borderRadius = `${r} 0 0 ${r}`;
      d.style.visibility = p < 0.002 ? 'hidden' : 'visible'; d.style.boxShadow = p < 0.999 ? '-6px 0 24px #0003' : 'none'; };
  };

  scenes['06-sidebar-reveal'] = () => {
    const back = el('', { position: 'absolute', inset: 0, background: '#f1f0ed' }, phone);
    const sc = el('', { position: 'absolute', inset: 0 }, back);
    el('', { position: 'absolute', top: '62px', left: '20px', font: '600 22px system-ui', color: '#222' }, sc).textContent = 'Menu';
    ['Projects', 'Code', 'Artifacts', 'Scheduled'].forEach((t, i) => { const r = el('u', { position: 'absolute', left: '12px', width: '270px', top: 120 + i * 56 + 'px', height: '46px', borderRadius: '12px', background: i === 1 ? '#e2dfd9' : 'transparent', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 12px', font: '16px system-ui' }, sc); el('', { width: '20px', height: '20px', borderRadius: '5px', background: '#0003' }, r); r.append(t); r.addEventListener('click', () => close()); });
    const dim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, sc);
    const pg = page(phone, { boxShadow: '-6px 0 24px #0003' }); header(pg, 'Home', { t: '☰', f: () => (isOpen() ? close() : open()) }, null); rows(pg, 9, 120);
    const cover = el('', { position: 'absolute', inset: 0, display: 'none' }, pg); cover.addEventListener('click', () => close());
    const travel = V.pageOffsetFraction * W; let p0 = 0;
    drag(pg, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 + dx / travel); sp.v = 0; }, (vx) => { (vx > V.flingVelocityDpPerSec || (sp.x > 0.5 && vx > -V.flingVelocityDpPerSec)) ? open(vx / travel) : close(vx / travel); });
    return (p) => { pg.style.transform = `translateX(${p * travel}px)`; const r = V.pageCornerDp * clamp(p) + 'px'; pg.style.borderRadius = `${r} 0 0 ${r}`; pg.style.boxShadow = p > 0.002 ? '-6px 0 24px #0003' : 'none';
      sc.style.transform = `translateX(${-V.sidebarParallax * W * (1 - p)}px)`; dim.style.opacity = V.sidebarDim * (1 - p); cover.style.display = p > 0.5 ? 'block' : 'none'; };
  };


  scenes['08-sidebar-scaled-card'] = () => {
    const back = el('', { position: 'absolute', inset: 0, background: V.sidebarColor }, phone);
    el('', { position: 'absolute', top: '62px', left: '20px', font: '600 20px system-ui', color: '#eee' }, back).textContent = 'Workspace';
    const list = el('', { position: 'absolute', inset: 0 }, back);
    ['Everything', 'analytics', 'cloveai', 'otter', 'New channel'].forEach((t, i) => { const r = el('u', { position: 'absolute', left: '12px', width: '280px', top: 120 + i * 54 + 'px', height: '44px', borderRadius: '12px', background: i === 0 ? '#2a2a2a' : 'transparent', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 12px', font: '16px system-ui', color: '#eee' }, list); el('', { width: '20px', height: '20px', borderRadius: '5px', background: '#ffffff44' }, r); r.append(t); r.addEventListener('click', () => close()); });
    const pg = page(phone, { background: '#151515', transformOrigin: '0 50%' }); header(pg, 'Chat', { t: '☰', f: () => (isOpen() ? close() : open()) }, null);
    pg.querySelectorAll('div').forEach((d) => { if (d.style.color === 'rgb(34, 34, 34)') d.style.color = '#eee'; });
    rows(pg, 8, 120); pg.querySelectorAll('div').forEach((d) => { if (d.style.background === 'rgb(235, 233, 229)') d.style.background = '#262626'; });
    const cover = el('', { position: 'absolute', inset: 0, display: 'none' }, pg); cover.addEventListener('click', () => close());
    const travel = V.pageOffsetFraction * W; let p0 = 0;
    drag(pg, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 + dx / travel); sp.v = 0; }, (vx) => { (vx > V.flingVelocityDpPerSec || (sp.x > 0.5 && vx > -V.flingVelocityDpPerSec)) ? open(vx / travel) : close(vx / travel); });
    return (p) => { pg.style.transform = `translateX(${p * travel}px) scale(${lerp(1, V.pageScale, p)})`; pg.style.borderRadius = V.pageCornerDp * clamp(p) + 'px';
      pg.style.boxShadow = p > 0.001 ? `0 0 0 ${V.borderDp}px #ffffff1f` : 'none';
      list.style.opacity = clamp((p - V.contentFadeStart) / (1 - V.contentFadeStart)); list.style.transform = `translateX(${-V.contentSlideDp * (1 - p)}px)`; cover.style.display = p > 0.5 ? 'block' : 'none'; };
  };

  scenes['07-search-bar-expand'] = () => {
    const pg = page(phone); header(pg, 'Sessions', null, null); rows(pg, 7, 120);
    const kb = keyboard(phone), bar = el('', { position: 'absolute', left: '16px', right: '16px', height: V.circleDp + 'px' }, phone);
    const field = btn(bar, { left: 0, top: 0, height: V.circleDp + 'px', justifyContent: 'flex-start', paddingLeft: '13px', overflow: 'hidden', whiteSpace: 'nowrap' }, '', () => { if (!isOpen()) open(); });
    el('', { width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #222', flex: 'none' }, field);
    const txt = el('', { marginLeft: '8px', font: '15px system-ui', color: '#0008' }, field); txt.textContent = 'Filter sessions';
    const x = btn(bar, { right: 0, top: 0, width: V.circleDp + 'px', height: V.circleDp + 'px' }, '✕', () => close());
    const pill = btn(bar, { right: 0, top: 0, height: V.circleDp + 'px', padding: '0 18px', background: '#1c1c1e', color: '#fff' }, '+ New session', () => {});
    return (p) => { kb.style.transform = `translateY(${(1 - p) * KB}px)`; bar.style.bottom = (24 + p * (KB - 12)) + 'px';
      field.style.width = lerp(V.circleDp, W - 32 - V.circleDp - V.gapDp, p) + 'px'; txt.style.opacity = clamp((p - V.fieldTextFadeStart) / (1 - V.fieldTextFadeStart));
      x.style.opacity = p; x.style.pointerEvents = p > 0.5 ? 'auto' : 'none'; x.style.transform = `scale(${V.xStartScale + (1 - V.xStartScale) * p})`;
      pill.style.opacity = clamp((1 - p - V.pillFadeStart) / (1 - V.pillFadeStart)); pill.style.pointerEvents = p < 0.5 ? 'auto' : 'none'; pill.style.transform = `translateX(${V.pillSlideDp * p}px)`; };
  };


  // ---- CTL-01 Toggle Switch · Thumb Slide ----
scenes['09-toggle-switch'] = () => {
  const pg = page(phone);
  const S = 2.3, TW = V.trackWidthDp * S, TH = V.trackHeightDp * S, TD = V.thumbDp * S, IN = V.thumbInsetDp * S, travel = TW - TD - 2 * IN;
  el('', { position: 'absolute', left: 0, right: 0, top: '30px', textAlign: 'center', font: '700 12px system-ui', letterSpacing: '.14em', color: '#555' }, pg).textContent = 'AIRPLANE MODE';
  const track = el('u', { position: 'absolute', left: (W - TW) / 2 + 'px', top: (H - TH) / 2 - 6 + 'px', width: TW + 'px', height: TH + 'px', borderRadius: '999px', background: '#ddd' }, pg);
  const thumb = el('', { position: 'absolute', top: (TH - TD) / 2 + 'px', height: TD + 'px', width: TD + 'px', borderRadius: '999px', background: '#fff', boxShadow: '0 2px 5px #0004', pointerEvents: 'none' }, track);
  el('', { position: 'absolute', left: 0, right: 0, bottom: '30px', textAlign: 'center', font: '12px system-ui', letterSpacing: '.08em', color: '#777' }, pg).textContent = 'TAP OR DRAG THE THUMB';
  let pressed = 0, p0 = 0;
  const mix = (a, b, t) => a.map((c, i) => Math.round(lerp(c, b[i], t)));
  track.addEventListener('pointerdown', () => { pressed = 1; });
  window.addEventListener('pointerup', () => { pressed = 0; });
  track.addEventListener('click', () => (isOpen() ? close() : open()));
  drag(track, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 + dx / travel); sp.v = 0; }, (vx) => { sp.x > V.commitFraction ? open() : close(); });
  let w = 0;
  return (p) => {
    w = lerp(w, pressed ? (V.thumbPressedWidthDp - V.thumbDp) * S : 0, 0.25);
    thumb.style.width = TD + w + 'px';
    thumb.style.left = IN + travel * p - w * clamp(p) + 'px';
    const c = mix([227, 227, 227], [76, 76, 76], clamp(p));
    track.style.background = `rgb(${c})`;
  };
};

  // ---- CTL-02 Segmented Control · Sliding Pill ----
scenes['10-segmented-control'] = () => {
  const pg = page(phone);
  const labels = ['All', 'Unread', 'Starred'], n = labels.length, SW = 360, S = SW / n;
  const H2 = V.heightDp * 1.7, ins = V.pillInsetDp * 1.4;
  el('', { position: 'absolute', left: 0, right: 0, top: '40px', textAlign: 'center', font: '700 12px system-ui', letterSpacing: '.14em', color: '#555' }, pg).textContent = 'INBOX FILTER';
  const bar = el('', { position: 'absolute', left: (W - SW) / 2 + 'px', top: (H - H2) / 2 - 4 + 'px', width: SW + 'px', height: H2 + 'px', borderRadius: V.trackCornerDp * 1.4 + 'px', background: V.trackColor }, pg);
  const pill = el('', { position: 'absolute', top: ins + 'px', left: 0, width: S - 2 * ins + 'px', height: H2 - 2 * ins + 'px', borderRadius: V.pillCornerDp * 1.4 + 'px', background: '#fff', boxShadow: '0 1px 4px #0003', pointerEvents: 'none' }, bar);
  const tx = labels.map((t, i) => { const c = el('u', { position: 'absolute', left: i * S + 'px', width: S + 'px', top: 0, height: H2 + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '600 17px system-ui' }, bar); c.textContent = t; c.addEventListener('click', () => setTarget(i / (n - 1))); return c; });
  el('', { position: 'absolute', left: 0, right: 0, bottom: '40px', textAlign: 'center', font: '12px system-ui', letterSpacing: '.08em', color: '#777' }, pg).textContent = 'TAP A SEGMENT OR DRAG THE PILL';
  let pressed = 0, sc = 1, p0 = 0;
  bar.addEventListener('pointerdown', () => { pressed = 1; }); window.addEventListener('pointerup', () => { pressed = 0; });
  drag(bar, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 + dx / (S * (n - 1))); sp.v = 0; }, () => setTarget(Math.round(sp.x * (n - 1)) / (n - 1)));
  return (p) => {
    sc = lerp(sc, pressed ? V.pillPressedScale : 1, 0.3);
    pill.style.transform = `translateX(${p * (n - 1) * S + ins}px) scale(${sc})`;
    tx.forEach((c, i) => { const near = clamp(1 - Math.abs(p * (n - 1) - i)); c.style.color = `rgb(${lerp(130, 20, near)},${lerp(130, 20, near)},${lerp(130, 20, near)})`; c.style.fontWeight = near > 0.5 ? 700 : 500; });
  };
};

  // ---- LST-01 Pull To Refresh · Rubber Band ----
scenes['11-pull-to-refresh'] = () => {
  const pg = page(phone); header(pg, 'Sessions', null, null);
  const sc = 1, thr = V.thresholdDp * sc, hold = V.holdOffsetDp * sc;
  const spin = el('', { position: 'absolute', left: W / 2 - V.spinnerDp + 'px', top: '100px', width: V.spinnerDp * 2 + 'px', height: V.spinnerDp * 2 + 'px', borderRadius: '50%', border: '3px solid #888', borderRightColor: 'transparent', opacity: 0, pointerEvents: 'none' }, pg);
  const list = el('', { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: '#fbfaf8' }, pg);
  header(list, 'Sessions', null, null); rows(list, 10, 120);
  let refreshing = false, p0 = 0, t0 = 0, timer = null;
  const done = () => { refreshing = false; close(); };
  const release = (raw) => { if (raw >= thr) { refreshing = true; open(); timer = setTimeout(done, 1500); } else close(); };
  drag(list, () => { p0 = sp.x; if (refreshing) return; clearTimeout(timer); }, (dx, dy) => { if (refreshing) return; sp.manual = true; tween = null; sp.x = clamp(Math.max(0, dy) * V.dragResistance / hold, 0, V.maxPullDp / hold); sp.v = 0; },
    () => { if (refreshing) return; release(sp.x * hold); });
  return (p) => {
    const off = p * hold, pull = clamp(off / thr);
    list.style.transform = `translateY(${off}px)`;
    spin.style.opacity = refreshing ? clamp(p) : pull;
    const rot = refreshing ? (performance.now() / V.spinnerPeriodMs * 360) % 360 : pull * 270;
    spin.style.transform = `translateY(${Math.max(0, off / 2 - V.spinnerDp + 20)}px) rotate(${rot}deg)`;
  };
};

  // ---- NAV-04 Large Title · Collapse ----
scenes['12-large-title-collapse'] = () => {
  const pg = page(phone);
  const list = el('', { position: 'absolute', left: 0, right: 0, top: 0, height: '900px' }, pg);
  rows(list, 14, 168);
  const bar = el('', { position: 'absolute', left: 0, right: 0, top: 0, height: '100px', background: 'rgba(251,250,248,.85)', backdropFilter: 'blur(14px)', opacity: 0 }, pg);
  const hair = el('', { position: 'absolute', left: 0, right: 0, top: '99px', height: '1px', background: '#0003' }, bar);
  const inl = el('', { position: 'absolute', top: '64px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222', opacity: 0, pointerEvents: 'none' }, pg); inl.textContent = 'Inbox';
  const big = el('', { position: 'absolute', left: '16px', top: '100px', font: '700 34px system-ui', color: '#222', transformOrigin: '0 100%', pointerEvents: 'none' }, pg); big.textContent = 'Inbox';
  const D = V.collapseDistanceDp; let p0 = 0;
  drag(pg, () => { p0 = sp.x; }, (dx, dy) => { sp.manual = true; sp.x = clamp(p0 - dy / D, -0.6, 1); sp.v = 0; }, (vx, vy) => { sp.x < 0 ? close(0) : (sp.x > V.snapThreshold || vy < -800) ? open(vy / D) : close(vy / D); });
  click(pg, () => {});
  return (p) => { const c = clamp(p), pull = Math.max(0, -p) * D;
    list.style.transform = `translateY(${-c * D + pull * 0.4}px)`;
    big.style.transform = `translateY(${-c * D + pull * 0.4}px) scale(${Math.min(V.stretchMaxScale, 1 + pull * V.stretchPerDp)})`;
    big.style.opacity = 1 - clamp(c / V.largeFadeEndFraction); inl.style.opacity = clamp((c - V.inlineFadeStartFraction) / (1 - V.inlineFadeStartFraction));
    bar.style.opacity = clamp((c * D - (D - V.blurRampDp)) / V.blurRampDp); };
};

  // ---- LST-02 Row · Swipe Actions ----
scenes['13-swipe-actions'] = () => {
  const pg = page(phone); header(pg, 'Messages', null, null);
  const A = V.actionWidthDp, N = V.actionCount, OPEN = V.openOffsetDp, RH = V.rowHeightDp;
  let raw = 0, p0 = 0, flying = false; const rowsEls = [];
  for (let i = 0; i < 6; i++) {
    const box = el('', { position: 'absolute', left: 0, right: 0, top: 120 + i * (RH + 2) + 'px', height: RH + 'px', overflow: 'hidden' }, pg);
    const acts = el('', { position: 'absolute', right: 0, top: 0, bottom: 0, display: 'flex' }, box);
    const a1 = el('u', { background: '#8a8a86', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', font: '600 14px system-ui', overflow: 'hidden' }, acts); a1.textContent = 'Mute';
    const a2 = el('u', { background: '#4a4a48', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', font: '600 14px system-ui', overflow: 'hidden' }, acts); a2.textContent = 'Delete';
    const row = el('', { position: 'absolute', inset: 0, background: '#ebe9e5', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 16px' }, box);
    el('', { width: '34px', height: '34px', borderRadius: '50%', background: '#d6d3cd' }, row); el('', { height: '10px', width: 100 + i * 20 + 'px', borderRadius: '6px', background: '#d6d3cd' }, row);
    rowsEls.push({ box, acts, a1, a2, row, i });
    a1.addEventListener('click', () => close()); a2.addEventListener('click', () => close());
    drag(row, () => { p0 = sp.x; }, (dx) => { sp.manual = true; sp.x = clamp(p0 - dx / OPEN, 0, W / OPEN); sp.v = 0; },
      (vx) => { const px = sp.x * OPEN; if (px >= W * V.fullSwipeFraction) { flying = true; sp.t = W / OPEN; sp.manual = false; setTimeout(() => { flying = false; close(0); }, 500); }
        else if (vx < -V.flingVelocityDpPerSec || (px > OPEN * V.snapFraction && vx < V.flingVelocityDpPerSec)) open(vx / OPEN); else close(vx / OPEN); });
  }
  return (p) => { const off = Math.max(0, p) * OPEN, extra = Math.max(0, off - OPEN);
    rowsEls.forEach((r) => { r.row.style.transform = `translateX(${-off}px)`;
      r.a1.style.width = (A + extra) * (Math.min(off, OPEN) / OPEN) + 'px'; r.a2.style.width = Math.min(off, OPEN) / N + 'px'; r.a1.style.opacity = r.a2.style.opacity = off > 8 ? 1 : 0; }); };
};

  // ---- LST-03 Scroll · Rubber Band ----
scenes['14-rubber-band-overscroll'] = () => {
  const pg = page(phone); header(pg, 'Feed', null, null);
  const list = el('', { position: 'absolute', left: 0, right: 0, top: 0, height: '900px' }, pg);
  rows(list, 8, 120);
  const D = H, C = V.rubberCoefficient, SCALE = 300; // p=1 corresponds to 300 px displayed
  const rb = (x) => (1 - 1 / (x * C / D + 1)) * D;
  let p0x = 0;
  drag(pg, () => { p0x = sp.x; }, (dx, dy) => { sp.manual = true; const raw = Math.max(0, dy); sp.x = rb(raw) / SCALE; sp.v = 0; },
    (vx, vy) => { close(vy / SCALE * 0.5); });
  const hint = el('', { position: 'absolute', left: 0, right: 0, bottom: '30px', textAlign: 'center', font: '13px system-ui', color: '#0007', pointerEvents: 'none' }, pg); hint.textContent = 'Drag down past the top, release';
  return (p) => { list.style.transform = `translateY(${p * SCALE}px)`; };
};

  // ---- NAV-05 Tab Bar · Selection ----
scenes['18-tab-bar-selection'] = () => {
  const N = 4, labels = ['Home', 'Search', 'Library', 'Profile'];
  const pg = page(phone);
  header(pg, 'Home', null, null);
  rows(pg, 8, 120);
  const barH = V.barHeightDp + 34; // content + home indicator area
  const bar = el('', { position: 'absolute', left: 0, right: 0, bottom: 0, height: barH + 'px', background: '#f6f5f3', borderTop: '1px solid #0001' }, phone);
  const tabW = W / N;
  const pill = el('', { position: 'absolute', top: '4px', left: 0, width: V.indicatorWidthDp + 'px', height: V.indicatorHeightDp + 'px', borderRadius: '16px', background: '#0001' }, bar);
  const tabs = labels.map((t, i) => {
    const c = el('', { position: 'absolute', top: 0, left: i * tabW + 'px', width: tabW + 'px', height: V.barHeightDp + 'px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px', font: '10px system-ui', color: '#222' }, bar);
    const ic = el('', { width: V.iconDp + 'px', height: V.iconDp + 'px', borderRadius: '7px', background: '#222' }, c);
    c.append(t); click(c, () => { setTarget(i / (N - 1)); bump(i); });
    c.addEventListener('pointerdown', () => { ic.dataset.press = 1; });
    window.addEventListener('pointerup', () => { ic.dataset.press = 0; });
    return { c, ic, press: 1, pv: 0, b: 1, bv: 0 };
  });
  function bump(i) { tabs[i].b = V.bounceScale; tabs[i].bv = 0; }
  let last = performance.now();
  return (p) => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const pos = p * (N - 1);
    pill.style.transform = `translateX(${pos * tabW + (tabW - V.indicatorWidthDp) / 2}px)`;
    tabs.forEach((t, i) => {
      const e = clamp(1 - Math.abs(pos - i));
      const tgtP = t.ic.dataset.press == 1 ? V.pressScale : 1, ps = V.pressSpring, bs = V.bounceSpring;
      t.pv += (-ps.stiffness * (t.press - tgtP) - 2 * ps.dampingRatio * Math.sqrt(ps.stiffness) * t.pv) * dt; t.press += t.pv * dt;
      t.bv += (-bs.stiffness * (t.b - 1) - 2 * bs.dampingRatio * Math.sqrt(bs.stiffness) * t.bv) * dt; t.b += t.bv * dt;
      t.ic.style.transform = `scale(${t.press * t.b})`;
      t.c.style.opacity = V.unselectedAlpha + (1 - V.unselectedAlpha) * e;
    });
  };
};

  // ---- SHT-04 Sheet · Detents ----
scenes['19-sheet-detents'] = () => {
  const root = el('', { position: 'absolute', inset: 0, background: '#000' }, phone);
  const pg = page(root, { transformOrigin: '50% 50%' });
  header(pg, 'Map', null, null);
  rows(pg, 8, 120);
  const scrim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, pg);
  const mediumH = V.mediumFraction * H, largeH = H - V.largeTopGapDp, travel = largeH - mediumH;
  const r = V.sheetCornerDp + 'px';
  const s = el('', { position: 'absolute', left: 0, right: 0, bottom: 0, height: largeH + 'px', background: '#f6f5f3', borderRadius: `${r} ${r} 0 0`, boxShadow: '0 -4px 30px #0002', overflow: 'hidden' }, phone);
  const g = el('', { position: 'absolute', top: V.grabberTopDp + 'px', left: '50%', width: V.grabberWidthDp + 'px', height: V.grabberHeightDp + 'px', marginLeft: -V.grabberWidthDp / 2 + 'px', borderRadius: '9px', background: '#0003' }, s);
  click(g, () => (isOpen() ? close() : open()));
  el('', { position: 'absolute', top: '26px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222', pointerEvents: 'none' }, s).textContent = 'Details';
  const body = el('', { position: 'absolute', left: 0, right: 0, top: '60px', bottom: 0 }, s);
  for (let i = 0; i < 9; i++) { const c = el('', { position: 'absolute', left: '16px', right: '16px', top: i * 78 + 'px', height: '64px', borderRadius: '20px', background: '#fff', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px' }, body); el('', { width: '26px', height: '26px', borderRadius: '8px', background: '#e4e2de' }, c); el('', { width: 80 + (i % 4) * 30 + 'px', height: '10px', borderRadius: '6px', background: '#e4e2de' }, c); }
  let p0 = 0;
  drag(s, () => { p0 = sp.x; }, (dx, dy) => { sp.manual = true; sp.x = clamp(p0 - dy / travel); sp.v = 0; },
    (vx, vy) => { const proj = sp.x - vy * V.projectionMs / 1000 / travel; const up = vy < -V.flingVelocityDpPerSec, down = vy > V.flingVelocityDpPerSec; (up || (!down && proj > 0.5)) ? open(-vy / travel) : close(-vy / travel); });
  return (p) => {
    pg.style.transform = `scale(${lerp(1, V.backgroundScale, p)})`; pg.style.borderRadius = V.backgroundCornerDp * p + 'px';
    scrim.style.opacity = V.scrimAlpha * p;
    s.style.transform = `translateY(${(1 - p) * travel}px)`;
    body.style.bottom = (1 - p) * travel + 'px';
  };
};

  // ---- CTL-03 Picker · Wheel ----
scenes['20-picker-wheel'] = () => {
  const N = 24, R = V.rowHeightDp, cy = 150;
  const pg = page(phone);
  el('', { position: 'absolute', top: '16px', left: 0, right: 0, textAlign: 'center', font: '700 12px system-ui', letterSpacing: '.14em', color: '#555' }, pg).textContent = 'PICK AN HOUR';
  const box = el('', { position: 'absolute', left: '110px', right: '110px', top: cy - R * V.visibleRows / 2 + 'px', height: R * V.visibleRows + 'px', overflow: 'hidden', perspective: V.cameraDistanceDp + 'px', background: '#fff', borderRadius: '20px' }, pg);
  el('', { position: 'absolute', left: '8px', right: '8px', top: R * Math.floor(V.visibleRows / 2) + 'px', height: R + 'px', borderRadius: V.selectionCornerDp + 'px', background: '#0001' }, box);
  const ang = V.rowAngleDeg * Math.PI / 180, radius = R / ang;
  const items = [];
  for (let i = 0; i < N; i++) {
    const r = el('u', { position: 'absolute', left: 0, right: 0, top: R * Math.floor(V.visibleRows / 2) + 'px', height: R + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '20px system-ui', color: '#222' }, box);
    r.textContent = String(i).padStart(2, '0');
    r.addEventListener('click', () => setTarget(i / (N - 1)));
    items.push(r);
  }
  const out = el('', { position: 'absolute', top: cy + R * V.visibleRows / 2 + 12 + 'px', left: 0, right: 0, textAlign: 'center', font: '600 15px system-ui', color: '#222' }, pg);
  let p0 = 0; const span = R * (N - 1);
  drag(box, () => { p0 = sp.x; }, (dx, dy) => { sp.manual = true; sp.x = clamp(p0 - dy / span); sp.v = 0; },
    (vx, vy) => { const proj = sp.x * (N - 1) - vy / R * V.flingProjectionMs / 1000; const t = clamp(Math.round(proj) / (N - 1)); setTarget(t, -vy / span); });
  return (p) => {
    const pos = p * (N - 1);
    out.textContent = 'Selected: ' + String(clamp(Math.round(pos), 0, N - 1)).padStart(2, '0');
    items.forEach((r, i) => {
      const d = i - pos, a = clamp(d * ang, -Math.PI / 2, Math.PI / 2);
      r.style.transform = `translateY(${radius * Math.sin(a)}px) rotateX(${-a * 180 / Math.PI}deg) scale(${Math.max(0.2, Math.cos(a))})`;
      r.style.opacity = clamp(1 - V.alphaFalloffPerRow * Math.abs(d));
    });
  };
};

  // ---- OVL-02 Alert · Dialog ----
scenes['15-alert-dialog'] = () => {
  const pg = page(phone); header(pg, 'Chats', null, null); rows(pg, 7, 120);
  btn(pg, { left: '16px', bottom: '40px', width: '140px', height: '40px' }, 'Delete chat', () => open());
  const dim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, phone);
  const card = el('', { position: 'absolute', left: '50%', top: '50%', width: V.widthDp + 'px', marginLeft: -V.widthDp / 2 + 'px', marginTop: '-80px', background: '#f2f2f2', borderRadius: V.cornerDp + 'px', overflow: 'hidden', opacity: 0, pointerEvents: 'none', boxShadow: '0 8px 30px #0003' }, phone);
  const tx = el('', { padding: V.paddingDp + 'px', textAlign: 'center' }, card);
  el('', { height: '12px', width: '120px', margin: '0 auto 8px', borderRadius: '6px', background: '#bbb' }, tx);
  el('', { height: '9px', width: '170px', margin: '0 auto 5px', borderRadius: '5px', background: '#d2d2d2' }, tx);
  el('', { height: '9px', width: '130px', margin: '0 auto', borderRadius: '5px', background: '#d2d2d2' }, tx);
  const row = el('', { display: 'flex', height: V.buttonHeightDp + 'px', borderTop: '0.5px solid #0003' }, card);
  ['Cancel', 'Delete'].forEach((t, i) => {
    const b = el('', { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', font: '600 15px system-ui', color: '#555', borderLeft: i ? '0.5px solid #0003' : 'none' }, row); b.textContent = t;
    click(b, () => close());
    b.addEventListener('pointerdown', () => { b.style.background = `rgba(0,0,0,${V.pressedFillAlpha})`; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { b.style.background = 'transparent'; }));
  });
  return (p) => {
    const c = clamp(p);
    dim.style.opacity = V.dimAlpha * c;
    card.style.opacity = c; card.style.transform = `scale(${lerp(V.scaleFrom, 1, p)})`;
    card.style.pointerEvents = p > 0.5 ? 'auto' : 'none'; dim.style.pointerEvents = p > 0.02 ? 'auto' : 'none'; // dim swallows taps, does not dismiss
  };
};

  // ---- OVL-03 Action · Sheet ----
scenes['16-action-sheet'] = () => {
  const pg = page(phone); header(pg, 'Chat', null, null); rows(pg, 7, 120);
  btn(pg, { left: '16px', bottom: '40px', width: '120px', height: '40px' }, 'Attach +', () => open());
  const dim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, phone);
  dim.addEventListener('click', () => close());
  const n = 3, h = V.rowHeightDp, total = n * h + V.groupGapDp + h + V.bottomMarginDp * 2;
  const wrap = el('', { position: 'absolute', left: V.sideMarginDp + 'px', right: V.sideMarginDp + 'px', bottom: V.bottomMarginDp + 'px' }, phone);
  const g1 = el('', { background: '#f2f2f2', borderRadius: V.cornerDp + 'px', overflow: 'hidden' }, wrap);
  ['Photos', 'Camera', 'Delete'].forEach((t, i) => {
    const r = el('', { height: h + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '16px system-ui', color: i === 2 ? '#c33' : '#555', borderTop: i ? V.dividerDp + 'px solid #0003' : 'none' }, g1); r.textContent = t; click(r, () => close());
  });
  const g2 = el('', { background: '#fff', borderRadius: V.cornerDp + 'px', marginTop: V.groupGapDp + 'px', height: h + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '600 16px system-ui', color: '#555' }, wrap); g2.textContent = 'Cancel'; click(g2, () => close());
  let p0 = 0;
  drag(wrap, () => { p0 = sp.x; }, (dx, dy) => { sp.manual = true; sp.x = clamp(p0 - dy / total, 0, 1.05); sp.v = 0; },
    (vx, vy) => { (vy > V.dismissFlingDpPerSec || sp.x < 0.5) ? close(-vy / total) : open(-vy / total); });
  return (p) => {
    dim.style.opacity = V.dimAlpha * clamp(p); dim.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
    wrap.style.transform = `translateY(${(1 - p) * total}px)`;
  };
};

  // ---- OVL-04 Banner · Notification ----
scenes['17-banner-notification'] = () => {
  const pg = page(phone); header(pg, 'Inbox', null, null); rows(pg, 8, 120);
  btn(pg, { left: '16px', bottom: '40px', width: '150px', height: '40px' }, 'Send banner', () => { clearTimeout(tm); open(); });
  const H0 = V.heightDp, travel = H0 + V.topMarginDp + 48 + 44;
  const b = el('', { position: 'absolute', left: V.sideMarginDp + 'px', right: V.sideMarginDp + 'px', top: 44 + V.topMarginDp + 'px', height: H0 + 'px', background: '#f2f2f2', borderRadius: V.cornerDp + 'px', boxShadow: '0 6px 20px #0003', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 14px', opacity: 0 }, phone);
  el('', { width: '36px', height: '36px', borderRadius: '9px', background: '#d0d0d0', flex: 'none' }, b);
  const col = el('', { flex: 1 }, b);
  el('', { height: '11px', width: '90px', borderRadius: '6px', background: '#aaa', marginBottom: '8px' }, col);
  el('', { height: '9px', width: '150px', borderRadius: '5px', background: '#ccc' }, col);
  click(b, () => close());
  let tm = 0, p0 = 0, held = false;
  drag(b, () => { p0 = sp.x; held = true; clearTimeout(tm); },
    (dx, dy) => { sp.manual = true; sp.x = dy > 0 ? p0 - dy * V.pullDownResistance / travel : p0 - dy / travel; sp.v = 0; },
    (vx, vy) => { held = false; ((1 - sp.x) * travel > V.swipeDismissDp || vy < -V.swipeFlingDpPerSec) ? close(vy / travel) : open(); });
  let armed = false;
  return (p) => {
    b.style.transform = `translateY(${-(1 - p) * travel}px)`; b.style.opacity = clamp(p / 0.4);
    if (p > 0.97 && sp.t === 1 && !armed && !held) { armed = true; tm = setTimeout(() => { armed = false; close(); }, V.autoDismissMs); }
    if (p < 0.5) armed = false;
  };
};

// ---- TAB-01 Tab Bar · Shrinks On Scroll ----
scenes['22-tab-bar-shrink-on-scroll'] = () => {
  const pg = page(phone);
  const CARD = 150, GAP = 16, N = 14, TOP = 136, total = TOP + N * (CARD + GAP) + 160, maxOff = total - H;
  const list = el('', { position: 'absolute', left: 0, right: 0, top: 0, height: total + 'px' }, pg);
  header(list, 'Explore', null, null);
  for (let i = 0; i < N; i++) {
    const c = el('', { position: 'absolute', left: '16px', right: '16px', top: TOP + i * (CARD + GAP) + 'px', height: CARD + 'px', borderRadius: '22px', background: i % 2 ? '#e4e2de' : '#ebe9e5' }, list);
    el('', { position: 'absolute', left: '16px', bottom: '34px', height: '12px', width: 120 + (i * 41) % 90 + 'px', borderRadius: '6px', background: '#d0cdc7' }, c);
    el('', { position: 'absolute', left: '16px', bottom: '14px', height: '8px', width: '90px', borderRadius: '5px', background: '#dcd9d3' }, c);
  }
  // fade strip under the bar
  const BH = V.barHeightDp, CD = V.searchCircleDp, SI = V.sideInsetDp, GP = V.gapDp, BI = V.bottomInsetDp;
  const full = W - SI * 2 - CD - GP, labels = ['Explore', 'Saved', 'Trips', 'You'], N_T = labels.length;
  let sel = 0;
  const wrap = el('', { position: 'absolute', left: SI + 'px', right: SI + 'px', bottom: BI + 'px', height: BH + 'px', pointerEvents: 'none' }, phone);
  const pill = el('', { position: 'absolute', left: 0, top: 0, height: BH + 'px', width: full + 'px', borderRadius: BH / 2 + 'px', background: 'rgba(255,255,255,.92)', boxShadow: '0 6px 24px #0002, 0 0 0 1px #0001', overflow: 'hidden', pointerEvents: 'auto' }, wrap);
  const tint = el('', { position: 'absolute', inset: 0, background: '#cfe0ea', opacity: 0 }, pill);
  const row = el('', { position: 'absolute', left: 0, top: 0, width: full + 'px', height: BH + 'px', display: 'flex' }, pill);
  const tabW = full / N_T;
  const tabs = labels.map((t, i) => {
    const c = el('', { flex: 1, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', font: '11px system-ui', color: '#333', cursor: 'pointer' }, row);
    const hl = el('', { position: 'absolute', width: '58px', height: BH - 10 + 'px', borderRadius: '999px', background: '#0001', top: '5px', left: '50%', marginLeft: '-29px', opacity: 0 }, c);
    el('', { width: V.iconDp + 'px', height: V.iconDp + 'px', borderRadius: '6px', background: i === 0 ? '#b8532f' : '#333', position: 'relative' }, c);
    const lab = el('', { position: 'relative' }, c); lab.textContent = t;
    c.addEventListener('click', () => { sel = i; tabs.forEach((x, k) => { x.hl.style.opacity = k === sel ? 1 : 0; x.ic.style.background = k === sel ? '#b8532f' : '#333'; }); });
    return { c, hl, lab, ic: c.children[1] };
  });
  tabs[0].hl.style.opacity = 1;
  const act = el('u', { position: 'absolute', right: 0, top: 0, width: CD + 'px', height: CD + 'px', borderRadius: '50%', background: 'rgba(255,255,255,.92)', boxShadow: '0 6px 24px #0002, 0 0 0 1px #0001', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto' }, wrap);
  el('', { width: '20px', height: '20px', borderRadius: '50%', border: '2.5px solid #222' }, act);
  const hint = el('', { position: 'absolute', left: 0, right: 0, top: '112px', textAlign: 'center', font: '12px system-ui', color: '#0007', pointerEvents: 'none' }, list); hint.textContent = 'Scroll down: bar shrinks. Scroll up: expands.';

  // scroll model: drag / wheel / momentum; direction + distance decide the target, spring plays it
  let off = 0, off0 = 0, last = 0, acc = 0, vel = 0, userDriven = false, autoBase = 0, dragging = false, tPrev = performance.now();
  const setOff = (v) => {
    v = clamp(v, 0, maxOff); const d = v - last; last = off = v;
    if (v <= 0) { acc = 0; if (sp.t !== 0) { userDriven = true; close(); } return; }
    if (d === 0) return;
    if (acc !== 0 && (d > 0) !== (acc > 0)) acc = 0;
    acc += d;
    if (acc >= V.collapseDistanceDp && sp.t !== 1) { userDriven = true; open(); }
    else if (acc <= -V.expandDistanceDp && sp.t !== 0) { userDriven = true; close(); }
  };
  drag(pg, () => { off0 = off; dragging = true; vel = 0; acc = 0; userDriven = true; },
    (dx, dy) => { const prev = off; setOff(off0 - dy); const now = performance.now(); vel = lerp(vel, (off - prev) / Math.max(0.001, (now - tPrev) / 1000), 0.4); tPrev = now; },
    (vx, vy) => { dragging = false; vel = -vy; });
  phone.addEventListener('wheel', (e) => { e.preventDefault(); userDriven = true; vel = 0; setOff(off + e.deltaY); }, { passive: false });
  ['#toggle', '#replay'].forEach((s) => $(s).addEventListener('click', () => { userDriven = false; autoBase = off - sp.x * 160; vel = 0; }, true));
  return (p) => {
    const now = performance.now(), dt = Math.min(0.05, (now - tPrev) / 1000); tPrev = now;
    if (!dragging && userDriven && Math.abs(vel) > 8) { setOff(off + vel * dt); vel *= Math.pow(0.05, dt); }
    if (!userDriven) { off = clamp(autoBase + clamp(p) * 160, 0, maxOff); last = off; acc = 0; }
    list.style.transform = `translateY(${-off}px)`;
    const q = Math.min(1.2, Math.max(-0.1, p)), w = lerp(full, BH, q);
    pill.style.width = w + 'px';
    tint.style.opacity = clamp(p);
    tabs.forEach((t, i) => {
      t.lab.style.opacity = clamp(1 - p / V.labelFadeEndFraction);
      t.c.style.opacity = i === sel ? 1 : clamp(1 - p / V.othersFadeEndFraction);
      t.c.style.transform = i === sel ? `translateX(${(BH / 2 - (i + 0.5) * tabW) * p}px) translateY(${7 * p}px)` : 'none';
      t.hl.style.opacity = i === sel ? 1 - clamp(p) : 0;
    });
  };
};

scenes['23-swipe-back-anywhere'] = () => {
    const a = page(phone); header(a, 'Lessons', null, null); rows(a, 9, 120, () => open());
    const dim = el('', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, a);
    const d = page(phone, { boxShadow: `-6px 0 ${V.shadowDp}px rgba(0,0,0,${V.shadowAlpha})` });
    const body = el('', { position: 'absolute', left: 0, right: 0, top: 0, height: '900px' }, d); // scrollable content
    el('', { position: 'absolute', left: 0, right: 0, top: 0, height: '300px', background: '#d6d3cd' }, body);
    for (let i = 0; i < 8; i++) el('', { position: 'absolute', left: '16px', right: i % 2 ? '70px' : '16px', top: 320 + i * 56 + 'px', height: '40px', borderRadius: '12px', background: '#ebe9e5' }, body);
    header(d, '', { t: '‹', f: () => close() }, null);
    // fixed tab bar stays put while the screens move
    const tab = el('', { position: 'absolute', left: '16px', right: '16px', bottom: '24px', height: '58px', borderRadius: '29px', background: '#fffe', boxShadow: '0 0 0 1px #0001, 0 6px 20px #0002', display: 'flex', justifyContent: 'space-around', alignItems: 'center', pointerEvents: 'none', zIndex: 5 }, phone);
    for (let i = 0; i < 4; i++) el('', { width: '22px', height: '22px', borderRadius: '6px', background: i === 0 ? '#555' : '#c9c6c0' }, tab);
    let p0 = 1, mode = 0, sy = 0, sy0 = 0; // mode 0 undecided, 1 swipe-back, 2 vertical scroll
    drag(d, () => { p0 = sp.x; mode = 0; sy0 = sy; },
      (dx, dy) => {
        if (mode === 0) { if (Math.hypot(dx, dy) < V.intentSlopDp) return; mode = (dx > 0 && dx > V.intentRatio * Math.abs(dy)) ? 1 : 2; }
        if (mode === 1) { sp.manual = true; sp.x = clamp(p0 - dx * V.followRatio / W); sp.v = 0; }
        else { sy = clamp(sy0 + dy, -(900 - H + 120), 0); body.style.transform = `translateY(${sy}px)`; }
      },
      (vx) => { if (mode !== 1) return; (sp.x < V.dismiss.fractionThreshold || vx > V.dismiss.velocityDpPerSec) ? close(-vx / W) : open(-vx / W); });
    return (p) => { const q = 1 - p;
      a.style.transform = `translateX(${-V.underlayParallax * W * p}px)`; dim.style.opacity = V.underlayDim * p;
      d.style.transform = `translateX(${q * W}px)`; d.style.visibility = p < 0.002 ? 'hidden' : 'visible';
      d.style.boxShadow = p < 0.999 ? `-6px 0 ${V.shadowDp}px rgba(0,0,0,${V.shadowAlpha})` : 'none'; };
  };

  const update = scenes[SPEC.id]();
  // status bar clock on top (no dynamic island)
  if (!BARE) el('', { position: 'absolute', top: '20px', left: '34px', font: '600 15px system-ui', color: '#111', zIndex: 51, pointerEvents: 'none' }, phone).textContent = '9:41';

  // ---------- loop + controls ----------
  const scrub = $('#scrub'), out = $('#readout'); let last = performance.now(), scrubbing = false;
  $('#toggle').onclick = () => (isOpen() ? close() : open());
  $('#replay').onclick = () => { sp.x = 0; sp.v = 0; tween = null; open(); };
  $('#slow').onchange = (e) => { slowOn = e.target.checked; };
  scrub.oninput = () => { scrubbing = true; sp.x = +scrub.value; sp.v = 0; tween = null; };
  scrub.onchange = () => { scrubbing = false; sp.t = sp.x > 0.5 ? 1 : 0; $('#toggle').textContent = sp.t ? 'Close' : 'Open'; };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) * (slowOn ? 0.2 : 1); last = now;
    if (!scrubbing && !sp.manual) {
      if (tween) { const u = clamp((now - tween.t0) / tween.ms); sp.x = tween.from * (1 - u * u); sp.v = 0; if (u >= 1) tween = null; } else step(dt);
      scrub.value = clamp(sp.x);
    }
    update(sp.x); out.textContent = 'p ' + sp.x.toFixed(3); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (MINI) setInterval(() => (isOpen() ? close() : open()), 1800);

  $('#copyprompt').onclick = (e) => { try { navigator.clipboard.writeText($('#prompt').textContent); e.target.textContent = 'Copied'; } catch (_) { e.target.textContent = 'Select and copy'; } setTimeout(() => e.target.textContent = 'Copy prompt', 1400); };
  const cur = JSON.parse(JSON.stringify(V)), panel = $('#params');
  (function walk(o, path, ref) { for (const k in o) { if (typeof o[k] === 'number') { const row = document.createElement('label'); row.innerHTML = `<span>${path}${k}</span>`; const i = document.createElement('input'); i.type = 'number'; i.step = 'any'; i.value = o[k]; i.oninput = () => { const n = parseFloat(i.value); if (!isNaN(n)) { o[k] = n; ref[k] = n; } }; row.appendChild(i); panel.appendChild(row); } else if (o[k] && typeof o[k] === 'object') walk(o[k], path + k + '.', ref[k]); } })(V, '', cur);
  $('#copy').onclick = (e) => { try { navigator.clipboard.writeText(JSON.stringify(cur, null, 2)); e.target.textContent = 'Copied'; } catch (_) { e.target.textContent = 'Select and copy'; } setTimeout(() => e.target.textContent = 'Copy values JSON', 1400); };
})();
