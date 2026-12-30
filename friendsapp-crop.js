/* ===== Photo adjust: crop, move, resize, rotate, flip =====
   BLCrop(img, { aspect, round }) -> Promise<canvas | null>. aspect = width / height (0 = free). */
(() => {
  'use strict';
  const MIN = 48;                                   // smallest crop box, in screen px
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  window.BLCrop = (img, o = {}) => new Promise(resolve => {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const k = Math.min(1, 2400 / Math.max(iw, ih));
    let src = canvas(iw * k, ih * k); src.getContext('2d').drawImage(img, 0, 0, src.width, src.height);
    let aspect = o.aspect || 0, box = { x: 0, y: 0, w: 0, h: 0 }, view = { w: 0, h: 0 };

    const dlg = el('dialog', 'crop'), stage = el('div', 'crop-stage'), wrap = el('div', 'crop-wrap');
    const frame = el('div', 'crop-box' + (o.round ? ' round' : ''));
    ['nw', 'ne', 'sw', 'se'].forEach(c => { const h = el('i', 'crop-h ' + c); h.dataset.c = c; frame.append(h); });
    const size = el('input'); size.type = 'range'; size.min = 10; size.max = 100; size.setAttribute('aria-label', 'Crop size');

    const paint = () => {
      Object.assign(frame.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
      const max = maxBox(); size.value = Math.round(box.w / max.w * 100);
    };
    const maxBox = () => { const a = aspect || box.w / box.h || view.w / view.h; return view.w / view.h > a ? { w: view.h * a, h: view.h } : { w: view.w, h: view.w / a }; };
    const reset = () => {
      const a = aspect || view.w / view.h;
      box = view.w / view.h > a ? { w: view.h * a, h: view.h } : { w: view.w, h: view.w / a };
      box.x = (view.w - box.w) / 2; box.y = (view.h - box.h) / 2; paint();
    };
    const layout = () => {
      const s = Math.min((stage.clientWidth - 24) / src.width, (stage.clientHeight - 24) / src.height);   // 24 = stage padding
      view = { w: src.width * s, h: src.height * s };
      src.style.width = wrap.style.width = view.w + 'px'; src.style.height = wrap.style.height = view.h + 'px';
      wrap.replaceChildren(src, frame); reset();
    };
    // new width around the same centre (slider, pinch, mouse wheel)
    const resize = w => {
      const max = maxBox(), ratio = box.w / box.h, cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      w = clamp(w, Math.min(max.w, Math.max(MIN, MIN * ratio)), max.w);
      box.w = w; box.h = w / ratio; box.x = clamp(cx - box.w / 2, 0, view.w - box.w); box.y = clamp(cy - box.h / 2, 0, view.h - box.h); paint();
    };

    /* drag box = move, drag corner = resize, two fingers = bigger / smaller */
    const pts = new Map(); let drag = null, pinch = null;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    stage.addEventListener('pointerdown', e => {
      e.preventDefault(); stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { drag = null; pinch = { d: dist() || 1, w: box.w }; return; }
      drag = { x: e.clientX, y: e.clientY, box: { ...box }, c: e.target.dataset.c || '' };
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { resize(pinch.w * dist() / pinch.d); return; }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, b = drag.box;
      if (!drag.c) { box.x = clamp(b.x + dx, 0, view.w - box.w); box.y = clamp(b.y + dy, 0, view.h - box.h); paint(); return; }
      const left = drag.c[1] === 'w', top = drag.c[0] === 'n';
      const ax = left ? b.x + b.w : b.x, ay = top ? b.y + b.h : b.y;           // opposite corner stays put
      const mw = left ? ax : view.w - ax, mh = top ? ay : view.h - ay;
      let w = clamp(b.w + (left ? -dx : dx), Math.min(MIN, mw), mw), h = clamp(b.h + (top ? -dy : dy), Math.min(MIN, mh), mh);
      if (aspect) { w = Math.min(Math.max(w, h * aspect), mw, mh * aspect); h = w / aspect; }
      box = { x: left ? ax - w : ax, y: top ? ay - h : ay, w, h }; paint();
    });
    const up = e => { pts.delete(e.pointerId); pinch = null; drag = null; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { e.preventDefault(); resize(box.w * (e.deltaY < 0 ? 1.06 : .94)); }, { passive: false });
    size.oninput = () => resize(maxBox().w * size.value / 100);

    const turn = (w, h, draw) => { const c = canvas(w, h), x = c.getContext('2d'); draw(x); x.drawImage(src, 0, 0); src = c; layout(); };
    const rotate = () => turn(src.height, src.width, x => { x.translate(src.height, 0); x.rotate(Math.PI / 2); });
    const flip = () => turn(src.width, src.height, x => { x.translate(src.width, 0); x.scale(-1, 1); });

    let done = false;
    const finish = out => { if (done) return; done = true; removeEventListener('resize', layout); dlg.close(); dlg.remove(); resolve(out); };
    const result = () => {
      const s = src.width / view.w, c = canvas(box.w * s, box.h * s);
      c.getContext('2d').drawImage(src, box.x * s, box.y * s, box.w * s, box.h * s, 0, 0, c.width, c.height);
      return c;
    };
    const btn = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.onclick = fn; return b; };
    const bar = el('div', 'chips crop-bar');
    if (!o.round && !o.aspectLock) {
      const list = [['Free', 0], ['Square', 1], ['4:5', .8], ['16:9', 16 / 9], ['Screen', innerWidth / innerHeight]];
      if (o.aspect && !list.some(x => x[1] === o.aspect)) list.push(['Fit', o.aspect]);
      list.forEach(([n, a]) => { const c = btn(n, 'chip' + (a === aspect ? ' on' : ''), () => { aspect = a; bar.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); reset(); }); bar.append(c); });
    }
    const tools = el('div', 'crop-tools'); tools.append(el('span', '', 'Size'), size);
    const acts = el('div', 'chips crop-bar'); acts.append(btn('⟳ Rotate', 'chip', rotate), btn('⇋ Flip', 'chip', flip), btn('Reset', 'chip', reset));
    const row = el('div', 'btnrow'); row.append(btn('Cancel', 'btn ghost', () => finish(null)), btn('Done', 'btn crop-ok', () => finish(result())));
    stage.append(wrap); dlg.append(el('h3', '', 'Adjust photo'), stage, bar, tools, acts, row);
    dlg.addEventListener('cancel', e => { e.preventDefault(); finish(null); });
    document.body.append(dlg); dlg.showModal(); layout(); addEventListener('resize', layout);
  });
})();
