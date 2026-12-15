/* Interactive motion preview. Reads window.SPEC. Spring math matches Compose (mass 1).
   Grey wireframe only: the MOTION is the reference, not the look. */
(function () {
  const W = 393, H = 852, KB = 290;
  const MINI = /[?&]mini/.test(location.search);
  if (MINI) document.body.classList.add('mini');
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
  phone.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;border-radius:52px;background:#000;box-shadow:0 0 0 9px #1c1c1e,0 24px 60px #0004;touch-action:none`;
  const rows = (parent, n, top, onclick) => { for (let i = 0; i < n; i++) { const r = el('', { position: 'absolute', left: '16px', right: '16px', top: top + i * 64 + 'px', height: '52px', borderRadius: '14px', background: '#ebe9e5', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 12px' }, parent); el('', { width: '28px', height: '28px', borderRadius: '50%', background: '#d6d3cd' }, r); el('', { height: '10px', width: (90 + (i * 37) % 120) + 'px', borderRadius: '6px', background: '#d6d3cd' }, r); if (onclick) click(r, () => onclick(i)); } };
  const btn = (parent, css, txt, f) => { const b = el('', Object.assign({ position: 'absolute', background: '#fff', borderRadius: '999px', font: '600 15px system-ui', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#222', boxShadow: '0 0 0 1px #0001' }, css), parent); b.textContent = txt || ''; if (f) click(b, f); return b; };
  const header = (parent, title, left, right) => {
    el('', { position: 'absolute', top: '64px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222', pointerEvents: 'none' }, parent).textContent = title;
    return { l: left && btn(parent, { left: '16px', top: '56px', width: '38px', height: '38px' }, left.t, left.f), r: right && btn(parent, { right: '16px', top: '56px', width: '38px', height: '38px' }, right.t, right.f) };
  };
  const page = (parent, css) => el('', Object.assign({ position: 'absolute', inset: 0, background: '#fbfaf8', overflow: 'hidden' }, css), parent);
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
      const label = { scaled: 'Settings', inset: 'Usage', docked: 'Activity' }[kind];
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

  const update = scenes[SPEC.id]();
  // status bar + island on top
  el('', { position: 'absolute', top: '14px', left: '50%', width: '118px', height: '34px', marginLeft: '-59px', borderRadius: '20px', background: '#000', zIndex: 50, pointerEvents: 'none' }, phone);
  el('', { position: 'absolute', top: '20px', left: '34px', font: '600 15px system-ui', color: '#111', zIndex: 51, pointerEvents: 'none' }, phone).textContent = '9:41';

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
