/* Live motion preview. Reads window.SPEC (spec.json). Same spring math as Compose (mass 1).
   Neutral wireframe only: the motion is the reference, not the look. */
(function () {
  const W = 393, H = 852, KB = 290;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (cls, css = {}, parent) => { const e = document.createElement('div'); e.className = cls; Object.assign(e.style, css); if (parent) parent.appendChild(e); return e; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const SPEC = window.SPEC, V = SPEC.values;

  // ---- spring (Compose math: x'' = -k(x-target) - c x') ----
  const sp = { x: 0, v: 0, t: 0 };
  function stepSpring(dt, d, k) {
    const c = 2 * d * Math.sqrt(k), n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) { sp.v += (-k * (sp.x - sp.t) - c * sp.v) * h; sp.x += sp.v * h; }
  }
  let tween = null; // for tween-closed animations (context menu)

  // ---- phone ----
  const phone = $('#phone');
  phone.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;border-radius:48px;background:#000;box-shadow:0 0 0 8px #1c1c1e,0 20px 60px rgba(0,0,0,.35)`;
  const bars = (parent, n, top) => { for (let i = 0; i < n; i++) el('bar', { position: 'absolute', left: '16px', right: i % 2 ? '90px' : '16px', top: top + i * 56 + 'px', height: '40px', borderRadius: '12px', background: '#e4e2de' }, parent); };
  const page = (parent, title, css = {}) => {
    const p = el('page', Object.assign({ position: 'absolute', inset: 0, background: '#fbfaf8', overflow: 'hidden' }, css), parent);
    el('t', { position: 'absolute', top: '56px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222' }, p).textContent = title;
    bars(p, 9, 110); return p;
  };
  const btn = (parent, css, txt) => { const b = el('btn', Object.assign({ position: 'absolute', background: '#fff', borderRadius: '999px', font: '600 15px system-ui', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#222', boxShadow: '0 0 0 1px #0001' }, css), parent); b.textContent = txt || ''; return b; };
  const keyboard = (parent) => { const k = el('kb', { position: 'absolute', left: 0, right: 0, bottom: 0, height: KB + 'px', background: '#d1d3d9', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', font: '13px system-ui', color: '#666', textAlign: 'center', paddingTop: '120px', boxSizing: 'border-box' }, parent); k.textContent = 'keyboard'; return k; };
  const sheetBody = (s, title, handle) => {
    if (handle) el('h', { position: 'absolute', top: '8px', left: '50%', width: '36px', height: '5px', marginLeft: '-18px', borderRadius: '9px', background: '#0003' }, s);
    btn(s, { left: '16px', top: '20px', width: '36px', height: '36px' }, '✕');
    el('t', { position: 'absolute', top: '27px', left: 0, right: 0, textAlign: 'center', font: '600 17px system-ui', color: '#222' }, s).textContent = title;
    for (let i = 0; i < 3; i++) el('c', { position: 'absolute', left: '16px', right: '16px', top: 76 + i * 76 + 'px', height: '64px', borderRadius: '20px', background: '#fff' }, s);
  };

  // ---- scenes: build(), update(p) ----
  const scenes = {};
  function sheetScene(kind) {
    return () => {
      const root = el('root', { position: 'absolute', inset: 0, background: V.behindColor || '#000' }, phone);
      const pg = page(root, 'Page', { transformOrigin: '50% 50%' });
      if (kind === 'inset') { btn(pg, { left: '16px', right: '16px', bottom: '16px', height: '44px' }); keyboard(pg); }
      const scrim = el('scrim', { position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }, pg);
      const h = V.heightFraction * H;
      const docked = V.sideInsetDp === 0 && V.bottomInsetDp === 0;
      const r = (V.sheetCornerDp ?? V.topCornerDp) + 'px';
      const s = el('sheet', { position: 'absolute', left: V.sideInsetDp + 'px', right: V.sideInsetDp + 'px', bottom: V.bottomInsetDp + 'px', height: h + 'px', background: '#f6f5f3', borderRadius: docked ? `${r} ${r} 0 0` : r, boxShadow: docked ? 'none' : '0 12px 40px #0004' }, phone);
      sheetBody(s, kind === 'inset' ? 'Usage' : kind === 'docked' ? 'Activity' : 'Settings', true);
      return (p) => {
        const bs = lerp(1, V.backgroundScale ?? 1, p);
        pg.style.transform = `scale(${bs})`;
        pg.style.borderRadius = (V.backgroundCornerDp || 0) * p + 'px';
        scrim.style.opacity = V.scrimAlpha * p;
        s.style.transform = `translateY(${(1 - p) * (h + V.bottomInsetDp + 30)}px)`;
        const k = pg.querySelector('.kb'); if (k && V.hideKeyboardOnOpen) k.style.transform = `translateY(${p * KB}px)`;
      };
    };
  }
  scenes['01-bottom-sheet-floating-scaled'] = sheetScene('scaled');
  scenes['02-bottom-sheet-floating-inset'] = sheetScene('inset');
  scenes['04-bottom-sheet-docked-full-height'] = sheetScene('docked');

  scenes['03-context-menu-morph'] = () => {
    const pg = page(phone, 'Page');
    btn(pg, { right: '16px', top: '50px', width: '36px', height: '36px' }, '…');
    const m = el('menu', { position: 'absolute', top: '96px', right: '16px', width: V.widthDp + 'px', background: 'rgba(255,255,255,.95)', borderRadius: V.cornerDp + 'px', boxShadow: '0 12px 40px #0004', padding: '6px 0', transformOrigin: '100% 0', overflow: 'hidden' }, phone);
    const inner = el('in', { transformOrigin: '100% 0' }, m);
    ['Pin', 'Rename', 'Share', 'Add item', 'Archive', 'Send feedback'].forEach((t, i) => {
      const r = el('row', { height: V.rowHeightDp + 'px', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 16px', font: V.labelSp + 'px system-ui', color: '#222', borderTop: i === 4 || i === 5 ? '1px solid #0001' : 'none' }, inner);
      el('i', { width: V.iconDp + 'px', height: V.iconDp + 'px', borderRadius: '5px', background: '#0003' }, r); r.append(t);
    });
    return (p) => {
      m.style.opacity = clamp(p * 2.5); m.style.visibility = p < 0.002 ? 'hidden' : 'visible';
      const s = lerp(V.startScale, 1, p); m.style.transform = `scale(${s})`;
      const c = lerp(V.contentStartScale, 1, p); inner.style.transform = `scale(${c})`;
      inner.style.filter = `blur(${(1 - clamp(p)) * V.blurStartDp}px)`;
    };
  };

  scenes['05-navigation-push-slide'] = () => {
    const root = el('root', { position: 'absolute', inset: 0, background: '#000' }, phone);
    const a = page(root, 'Root'); const dim = el('dim', { position: 'absolute', inset: 0, background: '#000', opacity: 0 }, a);
    const d = page(phone, 'Detail', { boxShadow: '-6px 0 24px #0003' });
    return (p) => {
      a.style.transform = `translateX(${-V.rootParallax * W * p}px)`; dim.style.opacity = V.rootDim * p;
      d.style.transform = `translateX(${(1 - p) * W}px)`;
      const r = p < 0.999 ? V.detailCornerDp + 'px' : '0'; d.style.borderRadius = `${r} 0 0 ${r}`;
      d.style.visibility = p < 0.002 ? 'hidden' : 'visible'; d.style.boxShadow = p < 0.999 ? '-6px 0 24px #0003' : 'none';
    };
  };

  scenes['06-side-drawer-reveal'] = () => {
    const back = el('drawer', { position: 'absolute', inset: 0, background: '#f1f0ed' }, phone);
    const dc = el('dc', { position: 'absolute', inset: 0 }, back); dc.innerHTML = ''; bars(dc, 8, 110);
    el('t', { position: 'absolute', top: '56px', left: '16px', font: '600 20px system-ui', color: '#222' }, dc).textContent = 'Drawer';
    const dim = el('dim', { position: 'absolute', inset: 0, background: '#000', opacity: 0 }, dc);
    const pg = page(phone, 'Page', { boxShadow: '-6px 0 24px #0003' });
    return (p) => {
      pg.style.transform = `translateX(${p * V.pageOffsetFraction * W}px)`;
      const r = V.pageCornerDp * clamp(p) + 'px'; pg.style.borderRadius = `${r} 0 0 ${r}`;
      pg.style.boxShadow = p > 0.002 ? '-6px 0 24px #0003' : 'none';
      dc.style.transform = `translateX(${-V.drawerParallax * W * (1 - p)}px)`; dim.style.opacity = V.drawerDim * (1 - p);
    };
  };

  scenes['07-search-bar-expand-keyboard'] = () => {
    const pg = page(phone, 'Page'); const kb = keyboard(phone);
    const bar = el('bar', { position: 'absolute', left: '16px', right: '16px', height: V.circleDp + 'px' }, phone);
    const field = btn(bar, { left: 0, top: 0, height: V.circleDp + 'px', justifyContent: 'flex-start', paddingLeft: '13px', boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap' }, '');
    el('i', { width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #222', flex: 'none', boxSizing: 'border-box' }, field);
    const txt = el('tx', { marginLeft: '8px', font: '15px system-ui', color: '#0008' }, field); txt.textContent = 'Search';
    const x = btn(bar, { right: 0, top: 0, width: V.circleDp + 'px', height: V.circleDp + 'px' }, '✕');
    const pill = btn(bar, { right: 0, top: 0, height: V.circleDp + 'px', padding: '0 18px', background: '#1c1c1e', color: '#fff' }, '+ New');
    return (p) => {
      kb.style.transform = `translateY(${(1 - p) * KB}px)`;
      bar.style.bottom = (12 + p * KB) + 'px';
      field.style.width = lerp(V.circleDp, W - 32 - V.circleDp - V.gapDp, p) + 'px';
      txt.style.opacity = clamp((p - V.fieldTextFadeStart) / (1 - V.fieldTextFadeStart));
      x.style.opacity = p; x.style.transform = `scale(${V.xStartScale + (1 - V.xStartScale) * p})`;
      pill.style.opacity = clamp((1 - p - V.pillFadeStart) / (1 - V.pillFadeStart)); pill.style.transform = `translateX(${V.pillSlideDp * p}px)`;
    };
  };

  // ---- run ----
  const update = scenes[SPEC.id]();
  const toggle = $('#toggle'), slow = $('#slow'), scrub = $('#scrub'), out = $('#readout');
  let scrubbing = false, last = performance.now();
  const springOf = () => V.spring || V.openSpring || { dampingRatio: 1, stiffness: 400 };
  toggle.onclick = () => {
    sp.t = sp.t > 0.5 ? 0 : 1; toggle.textContent = sp.t ? 'Close' : 'Open';
    if (!sp.t && V.closeTweenMs) tween = { from: sp.x, t0: performance.now(), ms: V.closeTweenMs * (slow.checked ? 5 : 1) };
    else tween = null;
  };
  scrub.oninput = () => { scrubbing = true; sp.x = +scrub.value; sp.v = 0; tween = null; };
  scrub.onchange = () => { scrubbing = false; sp.t = sp.x > 0.5 ? 1 : 0; toggle.textContent = sp.t ? 'Close' : 'Open'; };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) * (slow.checked ? 0.2 : 1); last = now;
    if (!scrubbing) {
      if (tween) { const u = clamp((now - tween.t0) / tween.ms); sp.x = tween.from * (1 - u * u); sp.v = 0; if (u >= 1) tween = null; }
      else { const s = springOf(); stepSpring(dt, s.dampingRatio, s.stiffness); }
      scrub.value = clamp(sp.x);
    }
    update(sp.x); out.textContent = 'progress ' + sp.x.toFixed(3);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- live-tunable numbers ----
  const panel = $('#params'), cur = JSON.parse(JSON.stringify(SPEC));
  (function walk(o, path, ref) {
    for (const k in o) {
      if (typeof o[k] === 'number') {
        const row = document.createElement('label'); row.innerHTML = `<span>${path}${k}</span>`;
        const i = document.createElement('input'); i.type = 'number'; i.step = 'any'; i.value = o[k];
        i.oninput = () => { const n = parseFloat(i.value); if (!isNaN(n)) { o[k] = n; ref[k] = n; } };
        row.appendChild(i); panel.appendChild(row);
      } else if (o[k] && typeof o[k] === 'object') walk(o[k], path + k + '.', ref[k]);
    }
  })(V, '', cur.values);
  $('#copy').onclick = () => { navigator.clipboard.writeText(JSON.stringify(cur, null, 2)); $('#copy').textContent = 'Copied'; setTimeout(() => $('#copy').textContent = 'Copy spec.json', 1200); };
})();
