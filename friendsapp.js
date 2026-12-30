/* ===== Friends Zone - Chat APP (standalone, WhatsApp style) =====
   Same chat as the Messages page, as its own installable app. Text, photos and reels (TikTok / Instagram / YouTube / Facebook links).
   Messages, photos (from the Gallery or the phone), my profile, a background I can change, and my own on-screen keyboard.
   Google sync: olw-sync.js + friends-config.js (same sign-in as the other pages). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const isHex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
  const pick = (v, list, d) => (list.includes(v) ? v : d);
  { const _rc = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...k) { return _rc.apply(this, k.flat().filter(x => x != null && x !== false)); }; }
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style') el.style.cssText = v; else el.setAttribute(k, v === true ? '' : v); }
    kids.flat().forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : document.createTextNode(c)); });
    return el;
  }
  const ICONS = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', power: '<path d="M12 3.5v8"/><path d="M6.4 6.9a8 8 0 1 0 11.2 0"/>', gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5C9.8 8.5 8 7.4 8 6s1.2-2.4 2.4-1.6S12 8.5 12 8.5zM12 8.5c2.2 0 4-1.1 4-2.5s-1.2-2.4-2.4-1.6S12 8.5 12 8.5z"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>', book: '<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1z"/><path d="M12 6v13"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>', chatb: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
    back: '<path d="m15 6-6 6 6 6"/>', dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    brush: '<path d="M18 3a3 3 0 0 0-4 0L8 9l5 5 5-6a3 3 0 0 0 0-5z"/><path d="M8 9c-3 1-4 3-4 5 0 2 1.5 4 4 4 3 0 5-2 5-4"/>', smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9.5h.01M15 9.5h.01"/>',
    clip: '<path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>', send: '<path d="M4 12 20 4l-4 16-4-6.5z"/><path d="m12 13.5 8-9.5"/>', kb: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', down: '<path d="m6 9 6 6 6-6"/>', reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', check: '<path d="m5 12 5 5L20 7"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    back2: '<path d="M3 12h18M10 5l-7 7 7 7"/>', del: '<path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m13 9 4 6M17 9l-4 6"/>', shift: '<path d="M12 4 4 13h5v7h6v-7h5z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18z"/>',
    heart: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/>', pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>', plus: '<path d="M12 5v14M5 12h14"/>', tick: '<path d="m2 12 4 4 7-8"/>', tick2: '<path d="m2 12 4 4 7-8M10 15l1 1 8-9"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/>', reel: '<rect x="5" y="2.5" width="14" height="19" rx="3.5"/><path d="m10 8.5 5 3.5-5 3.5z"/>'
  };
  const svgI = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const ico = n => { const s = h('span', { class: 'ic' }); s.innerHTML = svgI(n); return s; };
  const icons = (root = document) => $$('[data-i]', root).forEach(el => { if (!el.firstChild) el.innerHTML = svgI(el.dataset.i); });

  /* ---------- toast / dialogs ---------- */
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3000); }
  function openDlg(d) { if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); } }
  function closeDlg(d) { if (d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } }
  function ask(title, text, yes = 'Yes') {
    return new Promise(res => { const d = $('#dlgAsk'); $('#askT').textContent = title; $('#askP').textContent = text || ''; $('#askYes').textContent = yes; const done = v => { closeDlg(d); res(v); }; $('#askYes').onclick = () => done(true); $('#askNo').onclick = () => done(false); d.oncancel = () => res(false); openDlg(d); });
  }

  /* ---------- storage ---------- */
  const DB = {
    db: null, mem: {},
    async open() { try { this.db = await new Promise((res, rej) => { const r = indexedDB.open('frn_chat_v1', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); setTimeout(() => rej(new Error('timeout')), 3000); }); } catch (e) { this.db = null; } },
    get(k) { if (!this.db) return Promise.resolve(this.mem[k]); return new Promise(res => { try { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); } catch (e) { res(undefined); } }); },
    set(k, v) { if (!this.db) { this.mem[k] = v; return Promise.resolve(false); } return new Promise(res => { try { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); t.onabort = () => res(false); } catch (e) { res(false); } }); }
  };

  /* ---------- look: full designs in one click ---------- */
  const DOODLES = { hearts: 'Hearts', flowers: 'Flowers', stars: 'Stars', dots: 'Dots', sprigs: 'Lavender', waves: 'Waves', none: 'Plain' };
  const FONTS = [['Inter', 'Clean'], ['Caveat', 'Handwritten'], ['Kalam', 'Kalam'], ['Dancing Script', 'Dancing'], ['Cormorant Garamond', 'Classic']];
  const HIDE = [['avatar', 'Profile photos'], ['status', 'Online / last seen'], ['dates', 'Day labels (Today, Yesterday)'], ['time', 'Time under messages'], ['ticks', 'Sent / seen ticks'], ['tails', 'Bubble tails'], ['emoji', 'Emoji button'], ['attach', 'Photo button'], ['reel', 'Reel link button'], ['kbtoggle', 'Keyboard switch button'], ['search', 'Search button'], ['react', 'Reactions'], ['names', 'Sender name above messages'], ['stamp', 'Date next to the time'], ['asks', '"Ask something" card'], ['deco', 'Page decoration (flowers, banner)']];
  /* tick / status display styles */
  const TICK_STYLES = [
    { k: 'tick', n: 'Tick System', ex: '✓ / ✓✓ / ✓✓(blue)', desc: 'Classic double tick like WhatsApp' },
    { k: 'text', n: 'Text System', ex: 'Sent / Delivered / Seen', desc: 'Written status below message' },
    { k: 'min',  n: 'Minimal',    ex: '· ·· ··(coloured)', desc: 'Subtle dots, no extra text' },
    { k: 'el',   n: 'Elegant',    ex: '✓ with colour pulse', desc: 'Animated colour change on seen' },
    { k: 'ts',   n: 'Time + Status', ex: '8:42 PM ✓✓',    desc: 'Time with compact status badge' }
  ];
  const P = (n, dark, bg, me, meT, them, themT, head, headT, comp, acc, kb) => ({ n, dark, bg, me, meT, them, themT, head, headT, comp, acc, kb });
  const PRESETS = {
    bhai:     Object.assign(P('Bhai Log', 1, { type: 'gradient', c1: '#111111', c2: '#1b1a17', angle: 160, doodle: 'none', ink: '#f5c518' }, '#f5c518', '#171305', '#262626', '#f4f4f4', '#0b0b0b', '#ffffff', '#141414', '#f5c518', { bg: '#0f0f0f', key: '#2a2a2a', keyT: '#f4f4f4', acc: '#f5c518', shape: 'round' }), { font: 'Inter', size: 16, radius: 18 }),
    neon:     P('Neon Night', 1, { type: 'gradient', c1: '#0b0420', c2: '#190b3d', angle: 150, doodle: 'none', ink: '#22d3ee' }, '#0ea5b7', '#ffffff', '#251a4d', '#f1ecff', '#12082e', '#67e8f9', '#12082e', '#d946ef', { bg: '#10072a', key: '#2a1b57', keyT: '#f1ecff', acc: '#d946ef', shape: 'round' }),
    ocean:    P('Ocean', 0, { type: 'gradient', c1: '#d9f4ff', c2: '#bfe3ef', angle: 160, doodle: 'waves', ink: '#0e7490' }, '#0e7490', '#ffffff', '#ffffff', '#083344', '#155e75', '#ffffff', '#ecfeff', '#0891b2', { bg: '#cfeaf2', key: '#ffffff', keyT: '#083344', acc: '#0891b2', shape: 'pill' }),
    forest:   P('Jungle', 0, { type: 'gradient', c1: '#e7f5e4', c2: '#d3ead0', angle: 150, doodle: 'sprigs', ink: '#2f6b3a' }, '#2f6b3a', '#ffffff', '#ffffff', '#14321b', '#1f4d29', '#ffffff', '#f1f8ef', '#3f8f4f', { bg: '#dcebd8', key: '#ffffff', keyT: '#14321b', acc: '#3f8f4f', shape: 'round' }),
    sunset:   P('Sunset', 0, { type: 'gradient', c1: '#ffe0b8', c2: '#ffc1a8', angle: 170, doodle: 'none', ink: '#d9480f' }, '#e8590c', '#ffffff', '#fff7ed', '#431407', '#c2410c', '#ffffff', '#fff1e6', '#e8590c', { bg: '#ffd9c2', key: '#fff7ed', keyT: '#431407', acc: '#e8590c', shape: 'pill' }),
    red:      P('Red Zone', 1, { type: 'gradient', c1: '#150607', c2: '#2a0b0e', angle: 150, doodle: 'dots', ink: '#ef4444' }, '#dc2626', '#ffffff', '#2b1619', '#fdecec', '#100405', '#ffffff', '#1a080a', '#ef4444', { bg: '#140607', key: '#311a1d', keyT: '#fdecec', acc: '#ef4444', shape: 'square' }),
    love:     Object.assign(P('Friends Blue', 0, { type: 'gradient', c1: '#e8f2ff', c2: '#e6f7f1', angle: 150, doodle: 'stars', ink: '#5b8def' }, '#cfe3ff', '#10294d', '#ffffff', '#10294d', '#2563eb', '#ffffff', '#eef5ff', '#2563eb', { bg: '#dde9fb', key: '#ffffff', keyT: '#10294d', acc: '#2563eb', shape: 'round' }), { font: 'Inter', size: 16, radius: 18 }),
    burgundy: Object.assign(P('Burgundy', 0, { type: 'gradient', c1: '#f5ede8', c2: '#ece0d8', angle: 140, doodle: 'stars', ink: '#223d8b' }, '#1a317b', '#f5e8d4', '#f9f0e6', '#3a1a1a', '#223d8b', '#f5e8d4', '#faf4ee', '#223d8b', { bg: '#f0e0d4', key: '#f9f0e6', keyT: '#3a1a1a', acc: '#223d8b', shape: 'square' }), { font: 'Cormorant Garamond', size: 17, radius: 8 }),
    white:    Object.assign(P('Minimal White', 0, { type: 'color', c1: '#f7f8f9', c2: '#efefef', angle: 180, doodle: 'dots', ink: '#cccccc' }, '#e8e8ea', '#1a252e', '#ffffff', '#1a252e', '#f0f0f2', '#1a252e', '#f8f9fa', '#5566aa', { bg: '#e8e8ea', key: '#ffffff', keyT: '#1a252e', acc: '#5566aa', shape: 'square' }), { font: 'Inter', size: 15, radius: 12 }),
    lavender: Object.assign(P('Lavender Dream', 0, { type: 'doodle', doodle: 'sprigs', c1: '#e6edf6', c2: '#eceef7', ink: '#647fa3' }, '#647fa3', '#ffffff', '#ffffff', '#3b4758', '#5a7495', '#ffffff', '#eef1f6', '#647fa3', { bg: '#e4ebf4', key: '#ffffff', keyT: '#3b4758', acc: '#647fa3', shape: 'round' }), { font: 'Inter', size: 16, radius: 20 }),
    midnight: P('Midnight', 1, { type: 'doodle', doodle: 'stars', c1: '#14202b', c2: '#1d3144', ink: '#a5ccf5' }, '#548ec9', '#ffffff', '#253647', '#e8f1fb', '#192836', '#ffffff', '#192836', '#72ade8', { bg: '#162330', key: '#2c4258', keyT: '#e8f1fb', acc: '#72ade8', shape: 'round' }),
    diary:    Object.assign(P('Diary Style', 0, { type: 'gradient', c1: '#fdf6e3', c2: '#f5edd0', angle: 160, doodle: 'stars', ink: '#c9a96e' }, '#e8d5a3', '#3d2b1f', '#fff8f0', '#3d2b1f', '#c9a96e', '#3d2b1f', '#fdf8f0', '#8b6914', { bg: '#f0e8d4', key: '#fff8f0', keyT: '#3d2b1f', acc: '#8b6914', shape: 'round' }), { font: 'Caveat', size: 18, radius: 6 }),
    glass:    Object.assign(P('Glass Effect', 0, { type: 'gradient', c1: '#c9d6df', c2: '#e2eafc', angle: 135, doodle: 'none', ink: '#8899bb' }, 'rgba(255,255,255,0.55)', '#1a2a4a', 'rgba(255,255,255,0.80)', '#1a2a4a', 'rgba(100,120,180,0.70)', '#ffffff', 'rgba(240,244,255,0.70)', '#5577cc', { bg: '#d6e0f0', key: 'rgba(255,255,255,0.7)', keyT: '#1a2a4a', acc: '#5577cc', shape: 'round' }), { font: 'Inter', size: 15, radius: 20 }),
    pastel:   Object.assign(P('Cute Pastel', 0, { type: 'gradient', c1: '#ffdde1', c2: '#c5e8ff', angle: 150, doodle: 'flowers', ink: '#aabcff' }, '#c4d0ff', '#2d3a5a', '#d4f1ff', '#1a3a5a', '#9bb0ff', '#ffffff', '#f0f3ff', '#7a97ff', { bg: '#e4eaff', key: '#f0f3ff', keyT: '#2d3a5a', acc: '#7a97ff', shape: 'pill' }), { font: 'Kalam', size: 16, radius: 22 }),
    classic:  P('Classic Messenger', 0, { type: 'doodle', doodle: 'dots', c1: '#efe7dc', c2: '#e8dfd1', ink: '#6b8f71' }, '#d9fdd3', '#1f2c34', '#ffffff', '#1f2c34', '#008069', '#ffffff', '#f0f2f5', '#00a884', { bg: '#d3d6db', key: '#ffffff', keyT: '#1f2c34', acc: '#00a884', shape: 'square' }),
    noir:     P('Black and Gold', 1, { type: 'doodle', doodle: 'dots', c1: '#13161a', c2: '#1a1f24', ink: '#d4a84a' }, '#c9a24a', '#1a1710', '#262b30', '#f1e8d2', '#0d1013', '#e8c777', '#0d1013', '#c9a24a', { bg: '#12161a', key: '#262b30', keyT: '#f1e8d2', acc: '#c9a24a', shape: 'square' })
  };
  const KB_SHAPES = { round: 'Rounded', square: 'Square', pill: 'Pill' };
  function lookFrom(key) {
    const p = PRESETS[key] || PRESETS.bhai;
    return { preset: key, bg: Object.assign({ type: 'doodle', doodle: 'stars', c1: '#e6edf6', c2: '#eceef7', ink: '#647fa3', angle: 160, blur: 0, dim: 0, img: '' }, p.bg),
      me: p.me, meT: p.meT, them: p.them, themT: p.themT, head: p.head, headT: p.headT, comp: p.comp, acc: p.acc, dark: !!p.dark, radius: p.radius || 16, font: p.font || 'Inter', size: p.size || 16, hide: [], tickStyle: 'tick',
      kb: { on: true, bg: p.kb.bg, key: p.kb.key, keyT: p.kb.keyT, acc: p.kb.acc, shape: p.kb.shape, h: 'normal', font: 'Inter', numrow: true, vibrate: true, sound: false, layout: 'abc' }, updated: 0 };
  }
  function normLook(x) {
    const d = lookFrom(x && PRESETS[x.preset] ? x.preset : 'bhai'); x = x && typeof x === 'object' ? x : {}; const b = x.bg || {}, k = x.kb || {};
    const col = (v, def) => (isHex(v) ? v : def);
    const img = typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);/.test(b.img) && b.img.length < 900000 ? b.img : '';
    return { preset: d.preset, dark: x.dark != null ? !!x.dark : d.dark,
      bg: { type: pick(b.type, ['doodle', 'color', 'gradient', 'photo'], d.bg.type), doodle: pick(b.doodle, Object.keys(DOODLES), d.bg.doodle), c1: col(b.c1, d.bg.c1), c2: col(b.c2, d.bg.c2), ink: col(b.ink, d.bg.ink), angle: clamp(Math.round(+b.angle || 160), 0, 360), blur: clamp(Math.round(+b.blur || 0), 0, 24), dim: clamp(Math.round(+b.dim || 0), 0, 70), img },
      me: col(x.me, d.me), meT: col(x.meT, d.meT), them: col(x.them, d.them), themT: col(x.themT, d.themT), head: col(x.head, d.head), headT: col(x.headT, d.headT), comp: col(x.comp, d.comp), acc: col(x.acc, d.acc),
      radius: clamp(Math.round(x.radius != null ? +x.radius : d.radius), 2, 26), font: FONTS.some(f => f[0] === x.font) ? x.font : d.font, size: clamp(Math.round(+x.size || d.size), 13, 22), hide: (Array.isArray(x.hide) ? x.hide : []).filter(k2 => HIDE.some(a => a[0] === k2)),
      tickStyle: TICK_STYLES.some(t => t.k === x.tickStyle) ? x.tickStyle : 'tick',
      kb: { on: k.on !== false, bg: col(k.bg, d.kb.bg), key: col(k.key, d.kb.key), keyT: col(k.keyT, d.kb.keyT), acc: col(k.acc, d.kb.acc), shape: pick(k.shape, Object.keys(KB_SHAPES), d.kb.shape), h: pick(k.h, ['compact', 'normal', 'tall'], 'normal'), font: FONTS.some(f => f[0] === k.font) ? k.font : 'Inter', numrow: k.numrow !== false, vibrate: k.vibrate !== false, sound: !!k.sound, layout: pick(k.layout, ['abc', 'urdu'], 'abc') },
      updated: +x.updated || 0 };
  }
  const IMG_OK = (v, n) => typeof v === 'string' && /^data:image\/(jpeg|png|webp);/.test(v) && v.length < n;
  const normProfile = x => { x = x || {}; const hx = v => (isHex(v) ? v : ''); return { name: String(x.name || '').slice(0, 30), about: String(x.about || '').slice(0, 80), avatar: IMG_OK(x.avatar, 150000) ? x.avatar : '', cover: IMG_OK(x.cover, 330000) ? x.cover : '', mood: String(x.mood || '').slice(0, 4), status: String(x.status || '').slice(0, 40), birthday: /^\d{4}-\d{2}-\d{2}$/.test(x.birthday || '') ? x.birthday : '', city: String(x.city || '').slice(0, 30), quote: String(x.quote || '').slice(0, 120), ring: hx(x.ring), ncol: hx(x.ncol), shape: ['circle', 'rounded', 'heart', 'square'].includes(x.shape) ? x.shape : 'circle', mail: String(x.mail || '').slice(0, 80), updated: +x.updated || 0 }; };
  const mailStr = v => String(v || '').toLowerCase().slice(0, 80);
  function normMsg(m) {
    m = m || {}; const r = m.reply && typeof m.reply === 'object' ? { id: String(m.reply.id || ''), by: mailStr(m.reply.by), text: String(m.reply.text || '').slice(0, 120), img: !!m.reply.img } : null;
    const gone = !!m.del;   // "delete for everyone": sirf nishaan reh jata hai, text/photo/reply/reaction saaf
    const react = {}; if (!gone && m.react && typeof m.react === 'object') Object.keys(m.react).slice(0, 60).forEach(k => { const v = String(m.react[k] || '').slice(0, 4); if (v) react[k] = v; });
    return { id: /^[\w-]{3,40}$/.test(m.id || '') ? m.id : uid(), by: mailStr(m.by), t: +m.t || Date.now(), text: gone ? '' : String(m.text || '').slice(0, 4000), img: !gone && typeof m.img === 'string' && /^data:image\/(jpeg|png|webp);/.test(m.img) && m.img.length < 960000 ? m.img : '',
      reply: !gone && r && r.id ? r : null, react, seen: +m.seen || 0, u: +m.u || +m.t || Date.now(), ...(gone ? { del: true } : {}) };
  }

  /* ---------- state ---------- */
  const S = { me: '', msgs: [], look: lookFrom('bhai'), prof: {}, pres: {}, members: {}, chats: [], chat: null, shared: '', synced: false, q: '', reply: null, kbOpen: false, sys: false, starred: new Set(), pinned: [], hid: new Set(), sharedBg: null };
  const profOf = e => S.prof[e] || normProfile();
  const nameOf = e => (S.prof[e] && S.prof[e].name) || (S.members[e] && S.members[e].name) || (e ? e.split('@')[0] : 'Bhai Log');
  const byId = id => S.msgs.find(m => m.id === id);
  const vis = () => S.msgs.filter(m => !S.hid.has(m.id));      // 'delete for me' wale messages sirf is phone se chhup jate hain
  const saveHid = () => { try { localStorage.setItem('frn_hidden_msgs', JSON.stringify([...S.hid])); } catch (e) { } };
  const saveMsgs = () => (S.chat ? DB.set('m:' + S.chat.id, S.msgs) : Promise.resolve());
  const saveLook = () => DB.set('look', S.look);
  const saveProf = () => DB.set('prof', S.prof);
  /* shared background (dono phones par ek jaisa) */
  let sbgUpd = 0, sbgT = 0;
  const normSbg = x => (x && IMG_OK(x.img, 900000) ? { type: 'photo', img: x.img, blur: clamp(Math.round(+x.blur || 0), 0, 24), dim: clamp(Math.round(+x.dim || 0), 0, 70) } : null);
  const saveSbg = () => { };
  const fmtTime = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Karachi' });
  const dayKey = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date(t));
  function dayLabel(t) { const k = dayKey(t), now = Date.now(); if (k === dayKey(now)) return 'Today'; if (k === dayKey(now - 864e5)) return 'Yesterday'; return new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' }); }
  const hides = k => S.look.hide.includes(k);


  /* ---------- avatars and background ---------- */
  function avatarEl(role, cls = '') {
    const p = profOf(role), a = h('span', { class: 'av ' + cls }); a.dataset.r = role; a.dataset.sh = p.shape || 'circle'; if (p.ring) a.style.setProperty('--ring', p.ring);
    if (p.avatar) a.append(h('img', { src: p.avatar, alt: '' })); else a.append(h('b', { text: (nameOf(role)[0] || '★').toUpperCase() }));
    return a;
  }
  const enc = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  function doodleTile(kind, ink) {
    const f = `fill="${ink}"`, s = `stroke="${ink}" fill="none" stroke-width="1.6" stroke-linecap="round"`;
    const shapes = {
      hearts: `<path ${f} d="M20 30s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 28 19c0 6-8 11-8 11z"/><path ${f} transform="translate(60 56) scale(.7)" d="M20 30s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 28 19c0 6-8 11-8 11z"/><circle cx="76" cy="18" r="2" ${f}/><circle cx="14" cy="76" r="2" ${f}/>`,
      flowers: `<g ${f}><circle cx="24" cy="24" r="4"/><circle cx="24" cy="15" r="4.5"/><circle cx="32" cy="20" r="4.5"/><circle cx="32" cy="29" r="4.5"/><circle cx="24" cy="33" r="4.5"/><circle cx="16" cy="29" r="4.5"/><circle cx="16" cy="20" r="4.5"/></g><circle cx="24" cy="24" r="3" fill="#fff" opacity=".7"/><g ${f} transform="translate(56 54) scale(.7)"><circle cx="24" cy="15" r="4.5"/><circle cx="32" cy="20" r="4.5"/><circle cx="32" cy="29" r="4.5"/><circle cx="24" cy="33" r="4.5"/><circle cx="16" cy="29" r="4.5"/><circle cx="16" cy="20" r="4.5"/></g>`,
      stars: `<path ${f} d="M24 10l3 8h8l-6.500 5 2.500 8-7-5-7 5 2.500-8L13 18h8z"/><circle cx="70" cy="22" r="1.800" ${f}/><circle cx="62" cy="64" r="2.200" ${f}/><path ${f} transform="translate(52 50) scale(.5)" d="M24 10l3 8h8l-6.500 5 2.500 8-7-5-7 5 2.500-8L13 18h8z"/><circle cx="14" cy="70" r="1.500" ${f}/>`,
      dots: `<circle cx="18" cy="18" r="3" ${f}/><circle cx="58" cy="38" r="2.200" ${f}/><circle cx="30" cy="62" r="2.600" ${f}/><circle cx="72" cy="72" r="3" ${f}/>`,
      sprigs: `<path ${s} d="M24 70C24 50 28 34 26 16"/><g ${f}><ellipse cx="19" cy="26" rx="5" ry="2.400" transform="rotate(-35 19 26)"/><ellipse cx="31" cy="30" rx="5" ry="2.400" transform="rotate(35 31 30)"/><ellipse cx="20" cy="38" rx="5" ry="2.400" transform="rotate(-35 20 38)"/><ellipse cx="32" cy="43" rx="5" ry="2.400" transform="rotate(35 32 43)"/><ellipse cx="21" cy="51" rx="5" ry="2.400" transform="rotate(-35 21 51)"/></g><circle cx="68" cy="30" r="2" ${f}/><circle cx="62" cy="70" r="2.400" ${f}/>`,
      waves: `<path ${s} d="M6 22q9-8 18 0t18 0t18 0M26 54q9-8 18 0t18 0t18 0"/><circle cx="14" cy="70" r="2" ${f}/>`,
      none: ''
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">${shapes[kind] || ''}</svg>`;
  }
  function applyLook() {
    const L = S.look, a = $('#app'), st = document.documentElement.style;
    /* use shared background if set, else personal look bg */
    const b = (S.sharedBg && S.sharedBg.img) ? S.sharedBg : L.bg;
    const v = { '--me': L.me, '--meT': L.meT, '--them': L.them, '--themT': L.themT, '--head': L.head, '--headT': L.headT, '--comp': L.comp, '--acc': L.acc, '--rad': L.radius + 'px', '--fs': L.size + 'px', '--mf': `"${L.font}", "Inter", system-ui, sans-serif`, '--kbBg': L.kb.bg, '--kbKey': L.kb.key, '--kbT': L.kb.keyT, '--kbAcc': L.kb.acc, '--kbF': `"${L.kb.font}", "Inter", sans-serif` };
    Object.entries(v).forEach(([k, x]) => st.setProperty(k, x));
    a.dataset.dark = L.dark ? '1' : ''; a.dataset.shape = L.kb.shape; a.dataset.kh = L.kb.h; a.dataset.hide = L.hide.join(' ');
    a.dataset.tick = L.tickStyle || 'tick';
    /* background */
    const bg = $('#bg'); bg.replaceChildren();
    const base = h('i', { class: 'bgb' });
    if (b.type === 'color') base.style.background = b.c1;
    else if (b.type === 'gradient' || b.type === 'doodle') base.style.background = `linear-gradient(${b.angle}deg,${b.c1},${b.c2})`;
    else if (b.type === 'photo' && b.img) { base.style.background = `#222 url(${JSON.stringify(b.img)}) center/cover`; if (b.blur) base.style.filter = `blur(${b.blur}px)`; base.style.transform = b.blur ? 'scale(1.08)' : ''; }
    else base.style.background = b.c1;
    bg.append(base);
    if (b.type === 'doodle' && b.doodle !== 'none') bg.append(h('i', { class: 'bgd', style: `background-image:${enc(doodleTile(b.doodle, b.ink))};opacity:${L.dark ? .1 : .16}` }));
    if (b.dim) bg.append(h('i', { class: 'bgdim', style: `background:rgba(0,0,0,${b.dim / 100})` }));
    /* update live preview in customize dialog */
    updateLookPreview();
    const meta = $('meta[name=theme-color]'); if (meta) meta.content = L.head;
    renderHead(); if (typeof renderKb === 'function') renderKb();
    $('#inp').setAttribute('inputmode', L.kb.on && !S.sys ? 'none' : 'text');
  }
  function updateLookPreview() {
    const pv = $('#lkpvBg'); if (!pv) return;
    const L = S.look, b = (S.sharedBg && S.sharedBg.img) ? S.sharedBg : L.bg;
    let bgStr = '';
    if (b.type === 'photo' && b.img) bgStr = `#222 url(${JSON.stringify(b.img)}) center/cover`;
    else if (b.type === 'color') bgStr = b.c1;
    else bgStr = `linear-gradient(${b.angle || 160}deg,${b.c1},${b.c2})`;
    pv.style.background = bgStr;
    pv.style.setProperty('--lkpv-bg', bgStr);
    /* bubble colours in preview */
    $$('.lkpv-me-bub', pv).forEach(el => { el.style.background = L.me; el.style.color = L.meT; el.style.borderRadius = L.radius + 'px'; });
    $$('.lkpv-them-bub', pv).forEach(el => { el.style.background = L.them; el.style.color = L.themT; el.style.borderRadius = L.radius + 'px'; });
    $$('.me-av', pv).forEach(el => el.style.background = L.me);
    $$('.them-av', pv).forEach(el => el.style.background = L.them);
    const tick = $('#lkpvBg .lkpv-tick'); if (tick) tick.style.color = L.acc;
  }

  /* ---------- top bar ---------- */
  function statusText() {
    const c = S.chat; if (!c) return ''; if (isGroup(c)) return c.members.map(e => (e === S.me ? 'You' : nameOf(e))).join(', ');
    if (hides('status') || !S.synced) return S.synced ? '' : 'Not synced yet';
    const t = S.pres[peerOf(c)]; if (!t) return ''; if (Date.now() - t < 100000) return 'online';
    const k = dayKey(t), td = dayKey(Date.now()); return 'last seen ' + (k === td ? 'today' : k === dayKey(Date.now() - 864e5) ? 'yesterday' : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) + ' at ' + fmtTime(t);
  }
  function renderHead() {
    const box = $('#peerBtn'), c = S.chat, st = statusText();
    box.replaceChildren(c && !hides('avatar') ? chatAvatar(c, 'hd') : null, h('span', { class: 'pn' }, h('b', { text: chatTitle(c) }), st ? h('small', { text: st }) : null));
    $('#btnSearch').hidden = hides('search'); renderSide();
  }

  /* ---------- messages ---------- */
  const pend = new Set();
  function tickEl(m) {
    if (hides('ticks') || m.by !== S.me) return null;
    const seen = m.seen > 0, pending = pend.has(m.id), ok = S.synced && !pending;
    const ts = S.look.tickStyle || 'tick';
    const s = h('span', { class: 'tk' + (seen ? ' seen' : '') + (pending ? ' pend' : '') });
    if (ts === 'text') {
      const label = !S.synced ? '' : pending ? 'Sent' : seen ? 'Seen' : 'Delivered';
      s.dataset.st = label; s.innerHTML = svgI(pending ? 'clock' : seen ? 'tick2' : 'tick');
    } else if (ts === 'min') {
      s.innerHTML = seen ? '·· ' : ok ? '·· ' : '·'; if (seen) s.classList.add('seen');
    } else {
      /* tick, el, ts — all use svg ticks */
      s.innerHTML = svgI(!S.synced ? 'tick' : pending ? 'clock' : 'tick2');
    }
    return s;
  }
  function esc(t, q) { if (!q) return document.createTextNode(t); const f = document.createDocumentFragment(), l = t.toLowerCase(), qq = q.toLowerCase(); let i = 0, j; while ((j = l.indexOf(qq, i)) >= 0) { f.append(t.slice(i, j), h('mark', { text: t.slice(j, j + q.length) })); i = j + q.length; } f.append(t.slice(i)); return f; }
  const dateTxt = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' });
  function bubble(m, head) {
    const mine = m.by === S.me, row = h('div', { class: 'row ' + (mine ? 'me' : 'them') + (head ? ' hd' : ''), 'data-id': m.id });
    const b = h('div', { class: 'bub' + (S.starred.has(m.id) ? ' starred' : '') });
    if (m.reply) { const qm = byId(m.reply.id), qgone = (qm && qm.del) || S.hid.has(m.reply.id); b.append(h('button', { type: 'button', class: 'rq', onclick: e => { e.stopPropagation(); if (!qgone) jumpTo(m.reply.id); } }, h('b', { text: m.reply.by === S.me ? 'You' : nameOf(m.reply.by) }), h('span', { text: qgone ? 'This message was deleted' : m.reply.img && !m.reply.text ? 'Photo' : stkPlain(m.reply.text) }))); }
    if (m.img) b.append(h('img', { class: 'mimg', src: m.img, alt: 'Photo', loading: 'lazy', onclick: e => { e.stopPropagation(); openLightbox(m.img); } }));
    if (m.del) b.append(h('span', { class: 'tx del', text: '🚫 This message was deleted' }));
    { const sk = m.text ? stkParse(m.text) : null; if (sk) { b.classList.add('stk'); b.append(stkEl(sk)); } else if (m.text) b.append(h('span', { class: 'tx' }, esc(m.text, S.q))); }
    { const tt = m.text ? rlParse(m.text) : null; if (tt) b.append(rlCard(tt)); }
    b.append(h('span', { class: 'mt' }, hides('time') ? null : h('time', { text: (hides('stamp') ? '' : dateTxt(m.t) + ' • ') + fmtTime(m.t) }), tickEl(m)));
    const rc = hides('react') ? [] : Object.values(m.react).filter(Boolean); if (rc.length) b.append(h('span', { class: 'rc', text: [...new Set(rc)].join('') }));
    const av = hides('avatar') ? null : head ? avatarEl(m.by, 'mini') : h('span', { class: 'av mini sp' });
    const nm = head && !hides('names') ? h('span', { class: 'sn' }, h('b', { text: nameOf(m.by), style: profOf(m.by).ncol ? 'color:' + profOf(m.by).ncol : '' }), h('i', { text: m.by === S.me ? ' (you)' : '' }), isOn(m.by) ? h('em', { class: 'onl', text: 'online' }) : null) : null;
    row.append(av, h('div', { class: 'col' }, nm, b)); bindPress(row, m.id); return row;
  }
  let shown = 200;
  function renderMsgs(keep) {
    const box = $('#msgs'), near = box.scrollHeight - box.scrollTop - box.clientHeight < 120, prev = box.scrollHeight - box.scrollTop;
    let list = vis().sort((a, b) => a.t - b.t); const q = S.q.trim(); if (q) list = list.filter(m => (m.text || '').toLowerCase().includes(q.toLowerCase()));
    const total = list.length; if (total > shown) list = list.slice(total - shown);
    const nodes = []; if (total > shown) nodes.push(h('button', { type: 'button', class: 'more', onclick: () => { shown += 200; renderMsgs(true); } }, 'Show earlier messages'));
    let last = '', lastBy = ''; list.forEach(m => { const k = dayKey(m.t); const nd = k !== last; if (nd && !hides('dates')) nodes.push(h('div', { class: 'day' }, h('span', { text: dayLabel(m.t) }))); last = k; nodes.push(bubble(m, nd || m.by !== lastBy)); lastBy = m.by; });
    if (!list.length) nodes.push(h('div', { class: 'empty' }, h('span', { class: 'big' }, '★'), h('p', { text: q ? 'No messages found.' : S.chat ? 'Say hi 👋' : 'Koi chat kholein' }), h('small', { text: S.chat ? (isGroup(S.chat) ? 'Only members of this group can read this chat.' : 'Only the two of you can read this chat.') : '' })));
    box.replaceChildren(...nodes);
    if (keep) box.scrollTop = box.scrollHeight - prev; else if (near || renderMsgs.first) { box.scrollTop = box.scrollHeight; renderMsgs.first = false; }
    $('#toBottom').hidden = true; markSeen(); renderSide();
  }
  function jumpTo(id) { const el = $(`.row[data-id="${CSS.escape(id)}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1400); } else toast('That message is further up. Tap "Show earlier messages".'); }
  /* Chat khula hai aur nazar ke saamne: baaki pages ka lal nishaan / alert hat jata hai */
  function noteSeen() { if (document.hidden || !S.msgs.length) return; try { localStorage.setItem('frn_chat_seen_t', String(S.msgs.reduce((a, m) => Math.max(a, m.t || 0), 0))); } catch (e) { /* ignore */ } }
  function markSeen() {
    noteSeen();
    if (!S.synced || document.hidden) return; const me = S.me, now = Date.now(), todo = S.msgs.filter(m => m.by !== me && !m.seen);
    todo.forEach(m => { m.seen = now; m.u = now; cloudSeen(m.id, now); }); if (todo.length) saveMsgs();
  }

  /* ---------- sending ---------- */
  async function send() {
    const inp = $('#inp'), text = inp.value.trim(), img = S.attach || ''; if (!text && !img) return; if (!S.chat) { toast('Pehle koi chat kholein'); return; }
    const m = normMsg({ id: uid(), by: S.me, t: Date.now(), text, img, reply: S.reply ? { id: S.reply.id, by: S.reply.by, text: S.reply.text, img: !!S.reply.img } : null });
    S.msgs.push(m); pend.add(m.id); inp.value = ''; S.reply = null; S.attach = ''; autosize(); drawBar(); renderMsgs(); renderMsgs.first = false; $('#msgs').scrollTop = $('#msgs').scrollHeight; await saveMsgs(); cloudPut(m); emitFy('send', m);
  }
  function drawBar() {
    const bar = $('#replyBar'), r = S.reply, at = S.attach; bar.hidden = !r && !at;
    bar.replaceChildren(at ? h('button', { type: 'button', class: 'ap-btn', 'aria-label': 'Adjust photo', onclick: async () => { const v = await adjust(S.attach, { px: 2000, bytes: 700000 }); if (v && S.attach) { S.attach = v; drawBar(); } } }, h('img', { class: 'ap', src: at, alt: '' }), h('span', { text: 'Adjust' })) : null, r ? h('div', { class: 'rp' }, h('b', { text: r.by === S.me ? 'You' : nameOf(r.by) }), h('span', { text: r.img && !r.text ? 'Photo' : stkPlain(r.text) })) : h('div', { class: 'rp' }, h('b', { text: 'Photo ready' }), h('span', { text: 'Add a caption if you like, then send' })), h('button', { type: 'button', class: 'ib sm', 'aria-label': 'Cancel', onclick: () => { S.reply = null; S.attach = ''; drawBar(); } }, ico('close')));
    const has = $('#inp').value.trim() || at; $('#btnSend').classList.toggle('send', !!has); $('#btnSend').replaceChildren(ico(has ? 'send' : 'image')); $('#btnSend').setAttribute('aria-label', has ? 'Send' : 'Add a photo');
  }
  function autosize() { const i = $('#inp'); i.style.height = 'auto'; i.style.height = Math.min(120, i.scrollHeight) + 'px'; }

  /* ---------- press / context menu on a message ---------- */
  function bindPress(row, id) {
    let t = 0, sx = 0, sy = 0; const start = e => { sx = e.clientX; sy = e.clientY; clearTimeout(t); t = setTimeout(() => openSheet(id, row), 480); };
    row.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; start(e); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => row.addEventListener(ev, () => clearTimeout(t)));
    row.addEventListener('pointermove', e => { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) clearTimeout(t); });
    row.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(t); openSheet(id, row); });
    row.addEventListener('dblclick', () => { if (!hides('react')) setReact(id, '👍'); });
  }
  function openSheet(id, row) {
    const m = byId(id); if (!m) return; const sh = $('#sheet'); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { }
    const emo = hides('react') ? null : h('div', { class: 'em' }, ...['👍', '😂', '😮', '😢', '🔥', '🙏'].map(e => h('button', { type: 'button', text: e, onclick: () => { setReact(id, e); closeSheet(); } })));
    const act = (ic, label, fn, cls) => h('button', { type: 'button', class: cls || '', onclick: () => { closeSheet(); fn(); } }, ico(ic), label);
    const isStarred = S.starred.has(id), isPinned = S.pinned.includes(id);
    if (m.del) { sh.replaceChildren(act('trash', 'Delete for me', () => delForMe(id), 'danger')); $('#sheetWrap').hidden = false; return; }
    sh.replaceChildren(emo,
      act('reply', 'Reply', () => { S.reply = { id: m.id, by: m.by, text: m.text.slice(0, 120), img: !!m.img }; drawBar(); $('#inp').focus(); }),
      act('heart', isStarred ? 'Unstar' : 'Star Message', () => toggleStar(id)),
      act('plus', isPinned ? 'Unpin' : 'Pin Message', () => togglePin(id)),
      m.text && !stkParse(m.text) ? act('copy', 'Copy', () => { try { navigator.clipboard.writeText(m.text); toast('Copied'); } catch (e) { toast('Could not copy'); } }) : null,
      act('trash', 'Delete for me', () => delForMe(id), 'danger'),
      m.by === S.me ? act('trash', 'Delete for everyone', () => delForAll(id), 'danger') : null);
    $('#sheetWrap').hidden = false;
  }
  function closeSheet() { $('#sheetWrap').hidden = true; $('#sheet').classList.remove('qs'); }
  async function setReact(id, e) { const m = byId(id); if (!m) return; if (m.react[S.me] === e) delete m.react[S.me]; else m.react[S.me] = e; m.u = Date.now(); await saveMsgs(); renderMsgs(); cloudReact(m); }
  /* Delete for me: sirf mere phone se chhup jata hai (doosre ko koi farq nahi). Apne aur doosre, dono ke messages par. */
  async function delForMe(id) {
    if (!(await ask('Delete for me?', 'It will disappear only from this phone. ' + (byId(id) && byId(id).by === S.me ? 'Others can still see it.' : 'It stays in the chat for others.'), 'Delete for me'))) return;
    S.hid.add(id); saveHid(); S.starred.delete(id); const pi = S.pinned.indexOf(id); if (pi >= 0) S.pinned.splice(pi, 1);
    try { localStorage.setItem('frn_starred', JSON.stringify([...S.starred])); localStorage.setItem('frn_pinned', JSON.stringify(S.pinned)); } catch (e) { }
    renderMsgs(true); updateCounts(); toast('Deleted for you');
  }
  /* Delete for everyone: sirf apna message. Dono phones par "This message was deleted" reh jata hai. */
  async function delForAll(id) {
    const m = byId(id); if (!m || m.by !== S.me || m.del) return;
    if (!(await ask('Delete for everyone?', 'This message will be deleted for everyone in this chat. This cannot be undone.', 'Delete for everyone'))) return;
    m.del = true; m.text = ''; m.img = ''; m.reply = null; m.react = {}; m.u = Date.now();
    S.starred.delete(id); const pi = S.pinned.indexOf(id); if (pi >= 0) S.pinned.splice(pi, 1);
    try { localStorage.setItem('frn_starred', JSON.stringify([...S.starred])); localStorage.setItem('frn_pinned', JSON.stringify(S.pinned)); } catch (e) { }
    await saveMsgs(); renderMsgs(true); updateCounts(); cloudPut(m); toast('Deleted for everyone');
  }
  function toggleStar(id) { if (S.starred.has(id)) S.starred.delete(id); else S.starred.add(id); try { localStorage.setItem('frn_starred', JSON.stringify([...S.starred])); } catch(e){} renderMsgs(true); updateCounts(); toast(S.starred.has(id) ? '★ Starred' : 'Unstarred'); }
  function togglePin(id) { const i = S.pinned.indexOf(id); if (i >= 0) S.pinned.splice(i, 1); else { S.pinned.unshift(id); if (S.pinned.length > 5) S.pinned.pop(); } try { localStorage.setItem('frn_pinned', JSON.stringify(S.pinned)); } catch(e){} renderMsgs(true); updateCounts(); toast(S.pinned.includes(id) ? '📌 Pinned' : 'Unpinned'); }
  function updateCounts() { const sc = $('#starCnt'), pc = $('#pinCnt'); if (sc) sc.textContent = S.starred.size; if (pc) pc.textContent = S.pinned.length; }
  function showStarred() { const list = vis().filter(m => !m.del && S.starred.has(m.id)); const sh = $('#sheet'); sh.replaceChildren(h('p', { class: 'sh-t', text: '★ Starred Messages' }), ...list.map(m => h('button', { type: 'button', class: 'q', text: (m.text ? stkPlain(m.text) : 'Photo') + ' — ' + fmtTime(m.t), onclick: () => { closeSheet(); jumpTo(m.id); } }))); if (!list.length) sh.append(h('p', { class: 'hint', text: 'No starred messages yet. Long-press a message to star it.' })); sh.classList.add('qs'); $('#sheetWrap').hidden = false; }
  function showPinned() { const list = vis().filter(m => !m.del && S.pinned.includes(m.id)); const sh = $('#sheet'); sh.replaceChildren(h('p', { class: 'sh-t', text: '📌 Pinned Messages' }), ...list.map(m => h('button', { type: 'button', class: 'q', text: (m.text ? stkPlain(m.text) : 'Photo') + ' — ' + fmtTime(m.t), onclick: () => { closeSheet(); jumpTo(m.id); } }))); if (!list.length) sh.append(h('p', { class: 'hint', text: 'No pinned messages yet. Long-press a message to pin it.' })); sh.classList.add('qs'); $('#sheetWrap').hidden = false; }
  function showRemoved() { toast('Removed messages feature coming soon.'); }

  /* ---------- reels: TikTok / Instagram / YouTube / Facebook links -> card + player inside the chat ---------- */
  const TT_RE = /https?:\/\/(?:[a-z0-9-]+\.)?tiktok\.com\/[^\s<>"']+/i;
  function ttParse(text) {
    const m = String(text || '').match(TT_RE); if (!m) return null;
    const url = m[0].replace(/[.,!?)\]]+$/, '');
    const id = (url.match(/\/(?:video|photo)\/(\d{8,25})/) || url.match(/[?&]item_id=(\d{8,25})/) || [])[1] || '';
    return { url, id, user: (url.match(/tiktok\.com\/(@[\w.]+)/) || [])[1] || '' };
  }
  const RL_RE = /https?:\/\/(?:[a-z0-9-]+\.)?(?:instagram\.com|youtube\.com|youtu\.be|facebook\.com|fb\.watch)\/[^\s<>"']+/i;
  const RL_NAME = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook' };
  function rlParse(text) {
    const tt = ttParse(text); if (tt) return Object.assign({ kind: 'tiktok' }, tt);
    const m = String(text || '').match(RL_RE); if (!m) return null;
    const url = m[0].replace(/[.,!?)\]]+$/, ''); let u; try { u = new URL(url); } catch (e) { return null; }
    const host = u.hostname.replace(/^(www|m)\./, '').toLowerCase();
    if (host === 'instagram.com') { const mm = u.pathname.match(/^\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]{5,})/); return mm ? { kind: 'instagram', url, id: mm[2], path: mm[1] === 'reels' ? 'reel' : mm[1], user: '' } : null; }
    if (host === 'youtu.be') { const id = u.pathname.slice(1).split('/')[0]; return /^[\w-]{11}$/.test(id) ? { kind: 'youtube', url, id, wide: true, user: '' } : null; }
    if (host === 'youtube.com') {
      let mm = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})/); if (mm) return { kind: 'youtube', url, id: mm[2], wide: mm[1] !== 'shorts', user: '' };
      const v = u.searchParams.get('v'); return v && /^[\w-]{11}$/.test(v) ? { kind: 'youtube', url, id: v, wide: true, user: '' } : null;
    }
    if (host === 'fb.watch' || (host === 'facebook.com' && /\/(reel|reels|watch|videos|share\/[rv])\b/.test(u.pathname + u.search))) return { kind: 'facebook', url, id: '', user: '' };
    return null;
  }
  const ttCache = new Map();
  function ttOembed(url, kind) {
    const key = (kind || 'tiktok') + '|' + url;
    if (!ttCache.has(key)) ttCache.set(key, fetch((kind === 'youtube' ? 'https://www.youtube.com/oembed?format=json&url=' : 'https://www.tiktok.com/oembed?url=') + encodeURIComponent(url)).then(r => (r.ok ? r.json() : null)).catch(() => null));
    return ttCache.get(key);
  }
  function rlCard(info) {
    const th = h('span', { class: 'tt-th' }, h('span', { class: 'tt-pl', text: '▶' })), t1 = h('b', { class: 'tt-t', text: info.kind === 'instagram' ? 'Instagram Reel' : info.kind === 'facebook' ? 'Facebook video' : info.kind === 'youtube' ? 'YouTube video' : 'TikTok video' }), t2 = h('small', { class: 'tt-s', text: info.user || 'Tap to watch here ★' });
    if (info.kind === 'youtube') th.style.backgroundImage = `url("https://i.ytimg.com/vi/${info.id}/hqdefault.jpg")`;
    const card = h('button', { type: 'button', class: 'tt rl-' + info.kind, 'aria-label': 'Play ' + RL_NAME[info.kind] + ' video', onclick: e => { e.stopPropagation(); openReel(info); } }, th, h('span', { class: 'tt-m' }, t1, t2));
    if (info.kind === 'tiktok' || info.kind === 'youtube') ttOembed(info.url, info.kind).then(o => {
      if (!o) return; if (o.title) t1.textContent = String(o.title).slice(0, 90); if (o.author_name) t2.textContent = (info.kind === 'tiktok' ? '@' : '') + String(o.author_name).replace(/^@/, '').slice(0, 40);
      if (typeof o.thumbnail_url === 'string' && /^https:\/\//.test(o.thumbnail_url)) th.style.backgroundImage = `url(${JSON.stringify(o.thumbnail_url)})`;
    });
    return card;
  }
  function closeTikTok() { const w = $('#ttPlayer'); if (w) { w.hidden = true; w.replaceChildren(); } }
  async function openReel(info) {
    let w = $('#ttPlayer');
    if (!w) { w = h('div', { id: 'ttPlayer', hidden: true }); document.body.append(w); w.addEventListener('click', e => { if (e.target === w) closeTikTok(); }); }
    const openLink = h('a', { class: 'tt-open', href: info.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open in ' + RL_NAME[info.kind] });
    const box = h('div', { class: 'tt-box' + (info.wide ? ' wide' : ''), 'data-kind': info.kind }, h('button', { type: 'button', class: 'ib tt-x', 'aria-label': 'Close', onclick: closeTikTok }, ico('close')));
    const body = h('div', { class: 'tt-body' }, h('p', { class: 'tt-note', text: 'Loading video...' }));
    box.append(body, openLink); w.replaceChildren(box); w.hidden = false;
    let src = '';
    if (info.kind === 'tiktok') {
      let id = info.id;
      if (!id) { const o = await ttOembed(info.url, 'tiktok'); const mm = o && String(o.html || '').match(/data-video-id="(\d{8,25})"/); id = mm ? mm[1] : (o && /^\d{8,25}$/.test(String(o.embed_product_id || '')) ? String(o.embed_product_id) : ''); }
      if (id) src = 'https://www.tiktok.com/embed/v2/' + id;
    } else if (info.kind === 'instagram') src = 'https://www.instagram.com/' + info.path + '/' + info.id + '/embed/';
    else if (info.kind === 'youtube') src = 'https://www.youtube.com/embed/' + info.id + '?autoplay=1&playsinline=1&rel=0';
    else if (info.kind === 'facebook') src = 'https://www.facebook.com/plugins/video.php?show_text=false&autoplay=true&href=' + encodeURIComponent(info.url);
    if (w.hidden) return;
    if (!src) { body.replaceChildren(h('p', { class: 'tt-note', text: 'This video cannot play inside the chat. Please open it in ' + RL_NAME[info.kind] + '.' })); return; }
    body.replaceChildren(h('iframe', { class: 'tt-frame', src, allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin', title: RL_NAME[info.kind] + ' video' }));
  }
  /* "Reel" button: paste a link from the clipboard, or type / paste it in a small box */
  async function pasteReel() {
    const inp = $('#inp'); let t = '';
    try { t = ((await navigator.clipboard.readText()) || '').trim(); } catch (e) { /* not allowed on this phone: use the box */ }
    if (t && rlParse(t)) { addReelText(t); return; }
    const d = $('#dlgReel'), f = $('#reelIn'); f.value = ''; $('#reelErr').hidden = true; openDlg(d); setTimeout(() => f.focus(), 60);
  }
  function addReelText(t) { const inp = $('#inp'); inp.value = (inp.value.trim() ? inp.value.trim() + '\n' : '') + t; autosize(); drawBar(); toast('Reel link is ready. Press send ★'); inp.focus({ preventScroll: true }); }
  /* Message alerts (works while the app is open or in the background) */
  function notifyIn(m) {
    try {
      if (!m || !('Notification' in window) || Notification.permission !== 'granted') return;
      const body = m.del ? 'Message deleted' : m.text ? stkPlain(m.text).slice(0, 120) : m.img ? '📷 Photo' : '';
      const n = new Notification(nameOf(m.by) + ' ★', { body, icon: 'friendsapp-icon-192.png', tag: 'friends-chat' }); n.onclick = () => { try { window.focus(); n.close(); } catch (e) { } };
    } catch (e) { /* ignore */ }
  }
  async function alertsToggle() {
    if (!('Notification' in window)) { toast('This browser cannot show alerts.'); return; }
    if (Notification.permission === 'granted') { toast('Alerts are ON. You can turn them off in the browser site settings.'); return; }
    if (Notification.permission === 'denied') { toast('Alerts are blocked. Allow them in the browser site settings.'); return; }
    try { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Alerts are ON ★' : 'Alerts were not allowed.'); } catch (e) { toast('Could not turn alerts on.'); }
  }
  /* Android "Share" menu -> this chat: the link arrives in the URL (?text=...&url=...) or is saved by the page guard while the app is locked */
  function takeShared() {
    let p = null;
    try { const q = new URLSearchParams(location.search); if (q.has('url') || q.has('text') || q.has('title')) { p = { title: q.get('title') || '', text: q.get('text') || '', url: q.get('url') || '' }; history.replaceState(null, '', location.pathname); } } catch (e) { /* ignore */ }
    if (!p) { try { const raw = localStorage.getItem('frn_share_pending'); if (raw) { localStorage.removeItem('frn_share_pending'); const o = JSON.parse(raw); if (o && Date.now() - (+o.t || 0) < 30 * 60 * 1000) p = o; } } catch (e) { /* ignore */ } }
    if (!p) return;
    const parts = []; [p.text, p.title, p.url].forEach(x => { x = String(x || '').trim(); if (x && !parts.some(y => y.includes(x))) parts.push(x); });
    if (!parts.length) return;
    S.shared = parts.join('\n').slice(0, 1500);
  }

  /* ---------- big photo ---------- */
  function openLightbox(src) { const l = $('#lightbox'); l.replaceChildren(h('img', { src, alt: 'Photo' })); l.hidden = false; }


  /* ---------- my own keyboard ---------- */
  const EMO = {
    '😀': '😀😃😄😁😆😅😂🤣😊😇🙂😉😌😍🥰😘😗😙😚😋😛😜🤪😝🤗🤭🤔😐😏😒🙄😬😴😪🥱😷🥺😢😭😤😡🤯😱😳🥵🥶',
    '❤️': '❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💟💋💌🌹🥀🌷🌸💐🌺🌻🌼✨💫⭐🌟🔥💯🎀',
    '👍': '👍👎👌🤌🤏✌️🤞🤟🤘🤙👈👉👆👇☝️👋🤚✋🖖👏🙌🤲🤝🙏💪🫶🫂👀👅👄🧠',
    '🐶': '🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦆🦉🦋🐝🐞🐢🐬🐳🐙🦄🐾🌿🍀🌴🌵',
    '🍕': '🍎🍊🍋🍌🍉🍇🍓🍒🍑🍍🥭🍕🍔🍟🌭🍿🍩🍪🎂🍰🧁🍫🍬🍭☕🍵🥤🍷🍦🍫',
    '✈️': '✈️🚗🚕🚌🏍️🚲⛵🏝️🏔️🌅🌄🌈☀️🌙⭐🌧️⛄🌊🏠🎡🌍🗺️🏖️🌃',
    '🎁': '🎁🎈🎉🎊🎵🎶📷📸🎬📱💻⌚💡🔑🔒📖✏️💍👑🕯️🧸🪞🎧🎤🖼️📝',
    '✅': '✅❌⭕❗❓💯🔔♾️💥💤💢💦💨🎯➕➖✔️➡️⬅️⬆️⬇️🔁🆗🔜'
  };
  const LAYERS = {
    abc: [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']],
    num: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], ['-', '/', ':', ';', '(', ')', '₨', '&', '@', '"'], ['.', ',', '?', '!', "'", '★', '~']],
    urdu: [['ق', 'و', 'ع', 'ر', 'ت', 'ے', 'ء', 'ی', 'ہ', 'پ'], ['ا', 'س', 'د', 'ف', 'گ', 'ح', 'ج', 'ک', 'ل'], ['ز', 'ش', 'چ', 'ط', 'ب', 'ن', 'م', '،']],
    urdu2: [['ً', 'ٌ', 'ٍ', 'َ', 'ُ', 'ِ', 'ّ', 'ْ', 'ٰ', '؟'], ['آ', 'ص', 'ڈ', 'غ', 'ھ', 'خ', 'ض', 'ذ', '۔'], ['ژ', 'ٹ', 'ث', 'ظ', 'ں', 'ۓ', 'ڑ', '!']]
  };
  let audioCtx = null;
  function clickSound() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = 'sine'; o.frequency.value = 520; g.gain.value = .05; o.connect(g); g.connect(audioCtx.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + .05); o.stop(audioCtx.currentTime + .06); } catch (e) { } }
  function insertAt(inp, str) { const s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, e = inp.selectionEnd == null ? s : inp.selectionEnd; inp.value = inp.value.slice(0, s) + str + inp.value.slice(e); const p = s + str.length; try { inp.setSelectionRange(p, p); } catch (er) { } inp.dispatchEvent(new Event('input', { bubbles: true })); }
  function backspace(inp) {
    const s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, e = inp.selectionEnd == null ? s : inp.selectionEnd; let a = s;
    if (s === e) { if (!s) return; const last = Array.from(inp.value.slice(0, s)).pop(); a = s - last.length; }
    inp.value = inp.value.slice(0, a) + inp.value.slice(e); try { inp.setSelectionRange(a, a); } catch (er) { } inp.dispatchEvent(new Event('input', { bubbles: true }));
  }
  /* build a keyboard into `box`. getInp() gives the text box it types into; opts.kb is the keyboard design (so a preview can use unsaved colours). */
  function buildKb(box, getInp, opts = {}) {
    const st = { layer: opts.emoji ? 'emoji' : (S.look.kb.layout === 'urdu' ? 'urdu' : 'abc'), shift: false, caps: false, cat: (opts.stk && PACKS[0]) ? 'stk:' + PACKS[0].id : Object.keys(EMO)[0], rep: null, rep2: null };
    const K = () => (opts.kb ? opts.kb() : S.look.kb);
    function key(label, o = {}) {
      const b = h('button', { type: 'button', class: 'k' + (o.cls ? ' ' + o.cls : ''), 'aria-label': o.aria || label, tabindex: '-1' }); if (o.icon) b.append(ico(o.icon)); else b.textContent = label; if (o.w) b.style.flex = o.w;
      const fire = () => { const k = K(); if (k.vibrate && navigator.vibrate) try { navigator.vibrate(7); } catch (e) { } if (k.sound) clickSound(); o.fn(); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); fire(); if (o.hold) { clearTimeout(st.rep); clearInterval(st.rep2); st.rep = setTimeout(() => { st.rep2 = setInterval(o.fn, 55); }, 380); } });
      const stop = () => { clearTimeout(st.rep); clearInterval(st.rep2); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
      b.addEventListener('click', e => { if (e.detail === 0) o.fn(); }); return b;
    }
    const typeCh = ch => { const inp = getInp(); inp.focus({ preventScroll: true }); insertAt(inp, ch); if (st.shift && !st.caps) { st.shift = false; draw(); } autoCap(); };
    function autoCap() { if (st.layer !== 'abc' || st.caps) return; const inp = getInp(), before = inp.value.slice(0, inp.selectionStart == null ? inp.value.length : inp.selectionStart); const want = /(^|[.!?]\s+|\n)$/.test(before); if (want !== st.shift) { st.shift = want; draw(); } }
    const setLayer = l => { st.layer = l; draw(); };
    function draw() {
      const k = K(); box.dataset.layer = st.layer; const rows = [];
      if (st.layer === 'emoji') {
        const recent = (() => { try { return JSON.parse(localStorage.getItem('frn_chat_recent') || '[]'); } catch (e) { return []; } })();
        const tabs = h('div', { class: 'kb-tabs' }, h('button', { type: 'button', class: 'k fn', tabindex: '-1', 'aria-label': 'Back to letters', onpointerdown: e => { e.preventDefault(); setLayer(k.layout === 'urdu' ? 'urdu' : 'abc'); } }, 'ABC'), ...(recent.length ? [['🕘', '🕘']] : []).concat(opts.kb ? [] : PACKS.map(p => ['stk:' + p.id, p.icon || '⭐'])).concat(Object.keys(EMO).map(c => [c, c])).map(([c, lb]) => h('button', { type: 'button', class: 'k tab' + (st.cat === c ? ' on' : ''), tabindex: '-1', text: lb || c, onpointerdown: e => { e.preventDefault(); st.cat = c; draw(); } })), key('', { icon: 'del', cls: 'fn', fn: () => backspace(getInp()), hold: 1, aria: 'Delete' }));
        const list = st.cat === '🕘' ? recent : Array.from(EMO[st.cat] || '').filter((c, i, a) => c.trim());
        const items = st.cat === '🕘' ? recent : splitEmoji(EMO[st.cat] || '');
        const gridE = h('div', { class: 'kb-emo' }, ...items.map(e => h('button', { type: 'button', class: 'e', tabindex: '-1', text: e, onpointerdown: ev => { ev.preventDefault(); const inp = getInp(); inp.focus({ preventScroll: true }); insertAt(inp, e); try { const r = [e, ...recent.filter(x => x !== e)].slice(0, 24); localStorage.setItem('frn_chat_recent', JSON.stringify(r)); } catch (er) { } if (K().vibrate && navigator.vibrate) try { navigator.vibrate(6); } catch (er) { } } })));
        const pk = st.cat.startsWith('stk:') && !opts.kb ? PACKS.find(p => 'stk:' + p.id === st.cat) : null;
        const grid = pk ? h('div', { class: 'kb-stk' }, ...pk.items.map(s => h('button', { type: 'button', class: 'sk', tabindex: '-1', 'aria-label': 'Send sticker ' + (s.t || s.e), onpointerdown: ev => { ev.preventDefault(); if (K().vibrate && navigator.vibrate) try { navigator.vibrate(8); } catch (er) { } sendSticker(s); } }, stkEl(s)))) : gridE;
        box.replaceChildren(tabs, grid, h('div', { class: 'kb-r' }, key('', { icon: 'globe', cls: 'fn', fn: () => { setLayer('abc'); }, aria: 'Letters' }), key('space', { cls: 'sp', w: '5', fn: () => typeCh(' ') }), key('', { icon: 'back2', cls: 'fn acc', fn: () => typeCh('\n'), aria: 'New line' })));
        return;
      }
      const L = st.layer; const urdu = L === 'urdu' || L === 'urdu2'; const base = LAYERS[L] || LAYERS.abc, up = st.shift || st.caps;
      const letters = r => r.map(c => key(L === 'abc' && up ? c.toUpperCase() : c, { fn: () => typeCh(L === 'abc' && up ? c.toUpperCase() : c) }));
      if (k.numrow && L !== 'num') rows.push(h('div', { class: 'kb-r num' }, ...LAYERS.num[0].map(c => key(c, { fn: () => typeCh(c) }))));
      rows.push(h('div', { class: 'kb-r' }, ...letters(base[0]))); rows.push(h('div', { class: 'kb-r pad' }, ...letters(base[1])));
      const r3 = [];
      if (L === 'abc') r3.push(key('', { icon: 'shift', cls: 'fn' + (st.caps ? ' caps' : st.shift ? ' on' : ''), w: '1.5', aria: 'Shift', fn: () => { if (st.shift && !st.caps) { st.caps = true; } else if (st.caps) { st.caps = false; st.shift = false; } else st.shift = true; draw(); } }));
      else if (urdu) r3.push(key(L === 'urdu' ? 'ٰ◌' : 'ا', { cls: 'fn', w: '1.5', aria: 'More Urdu keys', fn: () => setLayer(L === 'urdu' ? 'urdu2' : 'urdu') }));
      else r3.push(key('', { cls: 'fn', w: '1.5', fn: () => { } }));
      r3.push(...letters(base[2])); r3.push(key('', { icon: 'del', cls: 'fn', w: '1.5', aria: 'Delete', fn: () => { backspace(getInp()); autoCap(); }, hold: 1 })); rows.push(h('div', { class: 'kb-r' }, ...r3));
      rows.push(h('div', { class: 'kb-r bot' }, key(L === 'num' ? 'ABC' : '123', { cls: 'fn', w: '1.4', fn: () => setLayer(L === 'num' ? (k.layout === 'urdu' ? 'urdu' : 'abc') : 'num') }),
        key('', { icon: 'smile', cls: 'fn', w: '1.2', aria: 'Emoji', fn: () => setLayer('emoji') }), key('', { icon: 'globe', cls: 'fn', w: '1.2', aria: 'Switch language', fn: () => { const to = urdu ? 'abc' : 'urdu'; if (!opts.kb) { S.look.kb.layout = to; saveLookSoft(); } setLayer(to); } }),
        key(urdu ? 'فاصلہ' : 'space', { cls: 'sp', w: '4', fn: () => typeCh(' ') }), key(urdu ? '۔' : '.', { cls: 'fn', w: '1', fn: () => typeCh(urdu ? '۔' : '.') }), key('', { icon: 'back2', cls: 'fn acc', w: '1.4', aria: 'New line', fn: () => typeCh('\n') })));
      box.replaceChildren(...rows);
    }
    draw(); setTimeout(autoCap, 0); return { draw, setLayer, st };
  }
  function splitEmoji(s) { try { return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map(x => x.segment).filter(x => x.trim()); } catch (e) { return Array.from(s).filter(x => x.trim() && x !== '️' && x !== '‍'); } }
  let kbCtl = null;
  function renderKb() { const box = $('#kb'); if (!box) return; box.hidden = !S.kbOpen; box.dataset.on = S.look.kb.on ? '1' : ''; if (!S.kbOpen) { document.body.classList.remove('kbopen'); return; } document.body.classList.add('kbopen'); kbCtl = buildKb(box, () => $('#inp'), { emoji: S.kbEmoji }); }
  function setKb(open, emoji) { S.kbOpen = open; S.kbEmoji = !!emoji; renderKb(); if (open) setTimeout(() => { const m = $('#msgs'); m.scrollTop = m.scrollHeight; }, 60); }
  let lookT; function saveLookSoft() { S.look.updated = Date.now(); saveLook(); clearTimeout(lookT); lookT = setTimeout(() => cloudPutLook(), 700); }


  /* ---------- photos: from the phone or from the Gallery ---------- */
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  async function fileImg(file) { const url = URL.createObjectURL(file); try { return await loadImg(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); } }
  function toURL(img, maxPx, q, maxBytes, square) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; let s = Math.min(1, maxPx / (square ? Math.min(iw, ih) : Math.max(iw, ih))), url = '';
    for (let t = 0; t < 8; t++) {
      const c = document.createElement('canvas'), x = c.getContext('2d'); let sx = 0, sy = 0, sw = iw, sh = ih;
      if (square) { const m = Math.min(iw, ih); sx = (iw - m) / 2; sy = (ih - m) / 2; sw = sh = m; c.width = c.height = Math.max(1, Math.round(m * s)); } else { c.width = Math.max(1, Math.round(iw * s)); c.height = Math.max(1, Math.round(ih * s)); }
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', q); if (url.length * .75 <= maxBytes) return url; q -= .1; if (q < .45) { q = .65; s *= .8; }
    }
    return url;
  }
  /* a photo that is already small enough is kept exactly as it is */
  async function fitSrc(src, o) { if (!o.square && /^data:image\/(jpeg|png|webp);/.test(src) && src.length * .75 <= o.bytes) return src; const img = await loadImg(src); return toURL(img, o.px, .9, o.bytes, o.square); }
  function idbGet(name, key) { return new Promise(res => { try { const r = indexedDB.open(name); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('kv')) { db.close(); return res(undefined); } const q = db.transaction('kv').objectStore('kv').get(key); q.onsuccess = () => { res(q.result); db.close(); }; q.onerror = () => { res(undefined); db.close(); }; }; r.onerror = () => res(undefined); } catch (e) { res(undefined); } }); }
  async function galleryList() {
    const out = [], loc = (await idbGet('frn_gallery_v1', 'photos')) || [];
    loc.forEach(p => { if (p && p.type !== 'video' && p.thumb) out.push({ id: p.id, thumb: p.thumb, name: p.name || '', date: p.date || '' }); });
        return out.sort((a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : 0));
  }
  async function gallerySrc(it) {
    const s = await idbGet('frn_gallery_v1', 's:' + it.id); if (s) return s;
    if (window.OLW && OLW.signedIn) { try { const d = await OLW.space().collection('gsrc').doc(it.id).get(); if (d.exists && d.data().src) return d.data().src; } catch (e) { } }
    return it.thumb;
  }
  /* crop screen, then shrink to the size limit. Resolves '' when cancelled. */
  async function adjust(src, o) {
    const img = typeof src === 'string' ? await loadImg(src) : src;
    const c = await BLCrop(img, { aspect: o.square ? 1 : o.aspect || 0, round: o.round, aspectLock: o.square });
    return c ? toURL(c, o.px, .9, o.bytes, false) : '';
  }
  /* opens the picker; resolves with a data URL (already fitted) or '' */
  function pickPhoto(opts) {
    return new Promise(async res => {
      const d = $('#dlgPick'), grid = $('#pickGrid'); let done = false; const fin = v => { if (done) return; done = true; closeDlg(d); res(v); };
      $('#pickTitle').textContent = opts.title || 'Choose a photo'; grid.replaceChildren(h('p', { class: 'hint', text: 'Loading...' })); d.oncancel = () => fin(''); $('#pickClose').onclick = () => fin('');
      const f = $('#filePick'); $('#pickUp').onclick = () => f.click();
      f.onchange = async () => { const file = f.files[0]; f.value = ''; if (!file) return; try { const img = await fileImg(file); const v = await adjust(img, opts); if (v) fin(v); } catch (e) { toast('Could not use that photo.'); } };
      openDlg(d); const list = await galleryList();
      grid.replaceChildren(...list.map(it => h('button', { type: 'button', class: 'pk', 'aria-label': it.name || 'Photo', onclick: async () => { toast('One moment...'); try { const v = await adjust(await gallerySrc(it), opts); if (v) fin(v); } catch (e) { toast('Could not use that photo.'); } } }, h('img', { src: it.thumb, alt: '' }))));
      if (!list.length) grid.replaceChildren(h('p', { class: 'hint', text: 'Upload a photo from your phone with the button above.' }));
    });
  }

  /* ---------- top menu ---------- */
  function toggleMenu(force) { const m = $('#menu'), open = force != null ? force : m.hidden; m.hidden = !open; $('#btnMenu').setAttribute('aria-expanded', open ? 'true' : 'false'); }

  /* ---------- profile ---------- */
  const MOODS = ['😊', '🤝', '🤪', '😴', '😎', '🤗', '😢', '🥳', '🔥', '💭', '🌸', '☕'];
  const daysToBday = b => { if (!b) return null; const [y, m, d] = b.split('-').map(Number), now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let n = new Date(now.getFullYear(), m - 1, d); if (n < t) n = new Date(now.getFullYear() + 1, m - 1, d); return Math.round((n - t) / 864e5); };
  function profCard(role, d, live) {
    const wrap = h('div', { class: 'pcard' }), cov = h('div', { class: 'pcov' }); if (d.cover) cov.style.backgroundImage = `url(${JSON.stringify(d.cover)})`;
    const av = h('span', { class: 'av big' }, d.avatar ? h('img', { src: d.avatar, alt: '' }) : h('b', { text: ((d.name || nameOf(role))[0] || '★').toUpperCase() })); av.dataset.sh = d.shape || 'circle'; if (d.ring) av.style.setProperty('--ring', d.ring);
    const st = live ? '' : statusText(), bd = daysToBday(d.birthday), rows = [];
    if (d.birthday) rows.push(['🎂', 'Birthday', new Date(d.birthday + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + (bd === 0 ? ' - today! 🎉' : bd != null ? ' (in ' + bd + ' day' + (bd === 1 ? '' : 's') + ')' : '')]);
    if (d.city) rows.push(['📍', 'Lives in', d.city]); if (d.mail) rows.push(['✉️', 'ID', d.mail]);
    wrap.append(cov, h('div', { class: 'pmid' }, av, h('h3', { text: d.name || nameOf(role), style: d.ncol ? 'color:' + d.ncol : '' }), (d.mood || d.status) ? h('p', { class: 'pmood', text: (d.mood ? d.mood + ' ' : '') + d.status }) : null, st ? h('p', { class: 'hint', text: st }) : null, h('p', { class: 'ab', text: d.about || 'Hey there! I am using Bhai Log ★' }),
      d.quote ? h('blockquote', { class: 'pq', text: '“' + d.quote + '”' }) : null, rows.length ? h('div', { class: 'pinfo' }, ...rows.map(r => h('div', {}, h('span', { text: r[0] }), h('small', { text: r[1] }), h('b', { text: r[2] })))) : null));
    return wrap;
  }
  function openProfile(role) {
    const mine = role === S.me, p = profOf(role), box = $('#profBody'); const draft = Object.assign({}, p); if (mine && !draft.mail && window.OLW && OLW.user) draft.mail = OLW.user.email || '';
    const draw = () => {
      if (!mine) { box.replaceChildren(profCard(role, p, false), h('div', { class: 'btnrow' }, h('button', { type: 'button', class: 'btn', onclick: () => closeDlg($('#dlgProf')) }, 'Close'))); return; }
      const keep = $('#dlgProf').scrollTop, T = (label, key, ph, max, type) => h('label', { class: 'fl' }, label, h('input', { type: type || 'text', maxlength: String(max || 60), value: draft[key] || '', placeholder: ph || '', oninput: e => { draft[key] = e.target.value; prev(); } }));
      const pv = h('div', { id: 'pprev' }); const prev = () => pv.replaceChildren(profCard(role, draft, true));
      const photo = (title, key, opts) => h('div', { class: 'row2' }, h('button', { type: 'button', class: 'btn soft', onclick: async () => { const v = await pickPhoto(Object.assign({ title }, opts)); if (v) { draft[key] = v; draw(); } } }, ico('image'), (key === 'cover' ? 'Cover photo' : 'Profile photo') + ': Gallery or phone'), draft[key] ? h('button', { type: 'button', class: 'btn soft', onclick: async () => { const v = await adjust(draft[key], opts); if (v) { draft[key] = v; draw(); } } }, 'Adjust') : null, draft[key] ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { draft[key] = ''; draw(); } }, 'Remove') : null);
      prev();
      box.replaceChildren(pv, h('h4', { class: 'psec', text: 'Photos' }), photo('Choose your profile photo', 'avatar', { px: 320, bytes: 90000, square: true, round: true }), photo('Choose a cover photo', 'cover', { px: 1000, bytes: 230000, aspect: 2.5 }),
        h('h4', { class: 'psec', text: 'About you' }), T('Name', 'name', 'Your name', 30), T('About', 'about', 'A few words about you', 80), T('Favourite quote', 'quote', 'A line you like', 120), T('City', 'city', 'Where you live', 30), T('Birthday', 'birthday', '', 10, 'date'),
        h('h4', { class: 'psec', text: 'Mood' }), h('div', { class: 'chips' }, ...MOODS.map(m => h('button', { type: 'button', class: 'chip' + (draft.mood === m ? ' on' : ''), text: m, onclick: () => { draft.mood = draft.mood === m ? '' : m; draw(); } }))), T('Status', 'status', 'What are you up to?', 40),
        h('h4', { class: 'psec', text: 'Style' }), h('div', { class: 'chips' }, ...[['circle', 'Circle'], ['rounded', 'Rounded'], ['heart', 'Heart'], ['square', 'Square']].map(([k, n]) => h('button', { type: 'button', class: 'chip' + (draft.shape === k ? ' on' : ''), text: n, onclick: () => { draft.shape = k; draw(); } }))),
        h('label', { class: 'cr' }, h('span', { text: 'Photo ring colour' }), h('input', { type: 'color', value: draft.ring || '#647fa3', 'aria-label': 'Ring colour', oninput: e => { draft.ring = e.target.value; prev(); } }), draft.ring ? h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { draft.ring = ''; draw(); } }, 'None') : null),
        h('label', { class: 'cr' }, h('span', { text: 'Name colour' }), h('input', { type: 'color', value: draft.ncol || '#1d4170', 'aria-label': 'Name colour', oninput: e => { draft.ncol = e.target.value; prev(); } }), draft.ncol ? h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { draft.ncol = ''; draw(); } }, 'Reset') : null),
        h('div', { class: 'btnrow sticky' }, h('button', { type: 'button', class: 'btn ghost', onclick: () => closeDlg($('#dlgProf')) }, 'Cancel'), h('button', { type: 'button', class: 'btn', onclick: async () => { S.prof[role] = normProfile(Object.assign({}, draft, { updated: Date.now() })); await saveProf(); renderHead(); renderMsgs(true); cloudPutProf(); closeDlg($('#dlgProf')); toast('Saved ★'); } }, 'Save')));
      $('#dlgProf').scrollTop = keep;
    };
    draw(); openDlg($('#dlgProf'));
  }

  /* ---------- customize: designs, bubbles, background, keyboard, show / hide ---------- */
  const LK = { tab: 'themes' };
  function chg(patch, soft) { const L = S.look; Object.keys(patch).forEach(k => { if (k === 'bg' || k === 'kb') L[k] = Object.assign({}, L[k], patch[k]); else L[k] = patch[k]; }); applyLook(); saveLookSoft(); if (!soft) drawLook(); }
  const cl = {
    color: (label, get, set) => h('label', { class: 'cr' }, h('span', { text: label }), h('input', { type: 'color', value: get(), 'aria-label': label, oninput: e => set(e.target.value) })),
    slider: (label, min, max, get, set, fmt) => { const out = h('output', { text: fmt ? fmt(get()) : get() }); return h('label', { class: 'sl' }, h('span', { text: label }), h('input', { type: 'range', min, max, value: get(), 'aria-label': label, oninput: e => { out.textContent = fmt ? fmt(+e.target.value) : e.target.value; set(+e.target.value); } }), out); },
    chips: (items, get, set) => h('div', { class: 'chips' }, ...items.map(([k, n]) => h('button', { type: 'button', class: 'chip' + (get() === k ? ' on' : ''), text: n, onclick: () => set(k) }))),
    tg: (label, get, set) => h('label', { class: 'tg' }, h('input', { type: 'checkbox', checked: get(), onchange: e => set(e.target.checked) }), h('span', { text: label })),
    sec: (t, ...k) => h('section', { class: 'lk-sec' }, h('h4', { text: t }), ...k)
  };
  function drawLook() {
    const L = S.look, B = L.bg, K = L.kb, box = $('#lookBody'), top = box.scrollTop;
    $$('#lookTabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === LK.tab));
    updateLookPreview();
    const kids = [];

    if (LK.tab === 'themes') {
      kids.push(
        h('p', { class: 'hint', text: 'One tap changes everything — bubbles, background, header and keyboard.' }),
        h('div', { class: 'pgrid' }, ...Object.entries(PRESETS).map(([k, p]) => {
          const bgStr = p.bg.type === 'gradient' ? `linear-gradient(${p.bg.angle||160}deg,${p.bg.c1},${p.bg.c2})` : `linear-gradient(160deg,${p.bg.c1},${p.bg.c2})`;
          const card = h('button', { type: 'button', class: 'pc' + (L.preset === k ? ' on' : ''), onclick: () => {
            const keep = { hide: L.hide.slice(), tickStyle: L.tickStyle, kb: { layout: L.kb.layout } };
            S.look = Object.assign(lookFrom(k), { hide: keep.hide, tickStyle: keep.tickStyle, updated: Date.now() });
            S.look.kb.layout = keep.kb.layout; applyLook(); saveLookSoft(); drawLook();
          }});
          const thumb = h('div', { class: 'pc-thumb', style: `background:${bgStr}` });
          thumb.append(
            h('div', { class: 'pc-them', style: `background:${p.them};color:${p.themT};border-radius:10px 10px 10px 2px` }, 'Hello! ★'),
            h('div', { class: 'pc-me', style: `background:${p.me};color:${p.meT};border-radius:10px 10px 2px 10px` }, 'Kahan ho?')
          );
          const foot = h('div', { class: 'pc-foot' }, h('b', { text: p.n }), h('div', { class: 'pc-check' }, L.preset === k ? '✓' : ''));
          card.append(thumb, foot); return card;
        }))
      );

    } else if (LK.tab === 'bg') {
      /* shared background note */
      kids.push(h('div', { class: 'lk-sec', style: 'border:2px solid #b8cef0' },
        h('h4', { text: '🌟 Shared Background' }),
        h('p', { class: 'hint', text: 'This background is shared with everyone in this chat.' }),
        h('div', { class: 'bg-upload-row' },
          h('button', { type: 'button', class: 'btn soft', onclick: async () => {
            const v = await pickPhoto({ title: 'Shared chat background', px: 1280, bytes: 560000, aspect: innerWidth / innerHeight });
            if (v) { S.sharedBg = { type: 'photo', img: v, blur: S.sharedBg ? (S.sharedBg.blur||0) : 0, dim: S.sharedBg ? (S.sharedBg.dim||0) : 0 }; applyLook(); cloudPutSharedBg(); drawLook(); }
          }}, ico('image'), 'Upload Shared Photo'),
          S.sharedBg && S.sharedBg.img ? h('button', { type: 'button', class: 'btn soft', onclick: async () => { const v = await adjust(S.sharedBg.img, { px: 1280, bytes: 560000 }); if (v) { S.sharedBg = Object.assign({}, S.sharedBg, { img: v }); applyLook(); cloudPutSharedBg(); drawLook(); } } }, 'Adjust') : null,
          S.sharedBg && S.sharedBg.img ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { S.sharedBg = null; applyLook(); cloudPutSharedBg(); drawLook(); } }, 'Remove') : null
        ),
        S.sharedBg && S.sharedBg.img ? [
          cl.slider('Blur', 0, 24, () => S.sharedBg.blur||0, v => { S.sharedBg.blur = v; applyLook(); cloudPutSharedBg(); }, v => v + ' px'),
          cl.slider('Darken', 0, 70, () => S.sharedBg.dim||0, v => { S.sharedBg.dim = v; applyLook(); cloudPutSharedBg(); }, v => v + '%')
        ] : h('p', { class: 'hint', text: 'No shared background set. Using your personal theme background.' })
      ));
      /* personal bg */
      kids.push(cl.sec('My Personal Background (only I see this)',
        cl.chips([['doodle','Pattern'],['color','Solid colour'],['gradient','Gradient'],['photo','My Photo']], () => B.type, k => chg({ bg: { type: k } }))
      ));
      if (B.type === 'doodle') kids.push(cl.sec('Pattern', cl.chips(Object.entries(DOODLES), () => B.doodle, k => chg({ bg: { doodle: k } })), cl.color('Pattern colour', () => B.ink, v => chg({ bg: { ink: v } }, 1))));
      if (B.type !== 'photo') kids.push(cl.sec('Colours', cl.color(B.type === 'color' ? 'Colour' : 'Top colour', () => B.c1, v => chg({ bg: { c1: v } }, 1)), B.type === 'color' ? null : cl.color('Bottom colour', () => B.c2, v => chg({ bg: { c2: v } }, 1)), B.type === 'color' ? null : cl.slider('Angle', 0, 360, () => B.angle, v => chg({ bg: { angle: v } }, 1), v => v + '°')));
      else kids.push(cl.sec('My Photo',
        h('div', { class: 'bg-upload-row' }, h('button', { type: 'button', class: 'btn soft', onclick: async () => { const v = await pickPhoto({ title: 'My chat background', px: 1280, bytes: 560000, aspect: innerWidth / innerHeight }); if (v) chg({ bg: { type: 'photo', img: v } }); } }, ico('image'), 'From Gallery or phone'), B.img ? h('button', { type: 'button', class: 'btn soft', onclick: async () => { const v = await adjust(B.img, { px: 1280, bytes: 560000 }); if (v) chg({ bg: { img: v } }); } }, 'Adjust') : null, B.img ? h('button', { type: 'button', class: 'btn ghost', onclick: () => chg({ bg: { img: '' } }) }, 'Remove') : null),
        cl.slider('Blur', 0, 24, () => B.blur, v => chg({ bg: { blur: v } }, 1), v => v + ' px'),
        cl.slider('Darken', 0, 70, () => B.dim, v => chg({ bg: { dim: v } }, 1), v => v + '%')
      ));

    } else if (LK.tab === 'msgs') {
      kids.push(
        cl.sec('Bubbles',
          cl.color('My bubble colour', () => L.me, v => chg({ me: v }, 1)),
          cl.color('My text colour', () => L.meT, v => chg({ meT: v }, 1)),
          cl.color('Their bubble colour', () => L.them, v => chg({ them: v }, 1)),
          cl.color('Their text colour', () => L.themT, v => chg({ themT: v }, 1)),
          cl.slider('Bubble roundness', 2, 26, () => L.radius, v => chg({ radius: v }, 1), v => v + 'px')
        ),
        cl.sec('Header & Input bar',
          cl.color('Top bar colour', () => L.head, v => chg({ head: v }, 1)),
          cl.color('Top bar text', () => L.headT, v => chg({ headT: v }, 1)),
          cl.color('Input bar colour', () => L.comp, v => chg({ comp: v }, 1)),
          cl.color('Accent colour (buttons)', () => L.acc, v => chg({ acc: v }, 1)),
          cl.tg('Dark mode (light text on dark)', () => L.dark, v => chg({ dark: v }))
        ),
        cl.sec('Keyboard',
          cl.tg('Use custom keyboard', () => K.on, v => { chg({ kb: { on: v } }); if (!v) setKb(false); }),
          cl.tg('Number row on top', () => K.numrow, v => chg({ kb: { numrow: v } })),
          cl.chips([['abc','English'],['urdu','Urdu']], () => K.layout, k => chg({ kb: { layout: k } })),
          cl.chips(Object.entries(KB_SHAPES), () => K.shape, k => chg({ kb: { shape: k } })),
          cl.chips([['compact','Small'],['normal','Normal'],['tall','Large']], () => K.h, k => chg({ kb: { h: k } })),
          cl.color('Keyboard background', () => K.bg, v => chg({ kb: { bg: v } }, 1)),
          cl.color('Key colour', () => K.key, v => chg({ kb: { key: v } }, 1)),
          cl.tg('Vibration on key press', () => K.vibrate, v => chg({ kb: { vibrate: v } }, 1))
        )
      );

    } else if (LK.tab === 'status') {
      kids.push(
        h('p', { class: 'hint', text: 'Choose how "sent", "delivered" and "seen" appear under your messages.' }),
        h('div', { class: 'sstyle-grid' }, ...TICK_STYLES.map(ts => {
          const card = h('button', { type: 'button', class: 'sstyle-card' + (L.tickStyle === ts.k ? ' on' : ''), onclick: () => { chg({ tickStyle: ts.k }); } });
          card.append(h('b', { text: ts.n }), h('div', { class: 'sstyle-ex' }, ts.ex), h('small', { class: 'hint', style: 'margin:0', text: ts.desc }));
          return card;
        }))
      );

    } else if (LK.tab === 'fonts') {
      kids.push(
        cl.sec('Message font',
          h('div', { class: 'chips' }, ...FONTS.map(([k, n]) => h('button', { type: 'button', class: 'chip' + (L.font === k ? ' on' : ''), style: `font-family:"${k}",serif`, text: n + ' — Aa', onclick: () => chg({ font: k }) }))),
          cl.slider('Text size', 13, 22, () => L.size, v => chg({ size: v }, 1), v => v + 'px')
        ),
        cl.sec('Keyboard font',
          h('div', { class: 'chips' }, ...FONTS.map(([k, n]) => h('button', { type: 'button', class: 'chip' + (K.font === k ? ' on' : ''), style: `font-family:"${k}",serif`, text: n, onclick: () => chg({ kb: { font: k } }) })))
        )
      );

    } else { /* adv */
      kids.push(
        h('p', { class: 'hint', text: 'Show or hide individual elements of the chat.' }),
        cl.sec('Show / Hide', ...HIDE.map(([k, n]) => cl.tg(n, () => !L.hide.includes(k), on => { const s = new Set(S.look.hide); on ? s.delete(k) : s.add(k); chg({ hide: [...s] }, 1); renderMsgs(true); })))
      );
    }

    box.replaceChildren(...kids.filter(Boolean).flat(2)); box.scrollTop = top;
  }
  function openLook(tab) { LK.tab = tab || LK.tab; drawLook(); openDlg($('#dlgLook')); }


  /* ================= friends: chats, groups, sync ================= */
  const CL = { unsub: [], chat: [], first: false, chatsFirst: true };
  const ok = () => !!(window.OLW && OLW.signedIn && OLW.db);
  const sp = n => OLW.space().collection(n);
  const msgCol = cid => sp('chats').doc(cid).collection('msgs');
  const clean = o => JSON.parse(JSON.stringify(o));
  function cErr(e) { if (window.OLW) OLW.err(e); }
  const dmId = e => [S.me, e].sort().join('~');
  const chatNow = () => S.chat;
  const activeMembers = () => Object.keys(S.members).filter(e => S.members[e].status === 'active');
  const friends = () => activeMembers().filter(e => e !== S.me).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const isGroup = c => !!c && c.type === 'group';
  const peerOf = c => (c && c.type === 'dm' ? c.members.find(e => e !== S.me) || '' : '');
  const chatTitle = c => (!c ? 'Bhai Log' : isGroup(c) ? c.name || 'Group' : nameOf(peerOf(c)));
  const readAt = () => { try { return JSON.parse(localStorage.getItem('frn_read') || '{}'); } catch (e) { return {}; } };
  function setRead(cid, t) { const r = readAt(); if ((r[cid] || 0) >= t) return; r[cid] = t; try { localStorage.setItem('frn_read', JSON.stringify(r)); } catch (e) { } }
  const unread = c => !!(c.last && c.last.by !== S.me && c.lastT > (readAt()[c.id] || 0) && !(S.chat && S.chat.id === c.id && inChat()));
  const wide = () => matchMedia('(min-width: 900px)').matches;
  const inChat = () => wide() || document.body.classList.contains('bl-chat');

  function cloudPut(m, cid = S.chat && S.chat.id) {
    if (!ok() || !cid) return;
    msgCol(cid).doc(m.id).set(clean(m)).then(() => { pend.delete(m.id); renderMsgs(true); }).catch(cErr);
    const c = S.chats.find(x => x.id === cid);
    if (c && m.t >= (c.lastT || 0)) sp('chats').doc(cid).update({ last: { by: m.by, text: m.del ? 'Message deleted' : (m.text ? stkPlain(m.text) : 'Photo').slice(0, 80) }, lastT: m.t }).catch(() => { });
  }
  function cloudSeen(id, ts) { if (!ok() || !S.chat) return; msgCol(S.chat.id).doc(id).update({ seen: ts, u: ts }).catch(() => { }); }
  function cloudReact(m) { if (!ok() || !S.chat) return; msgCol(S.chat.id).doc(m.id).set({ react: clean(m.react), u: m.u }, { merge: true }).catch(cErr); }
  function cloudPutProf() { if (!ok()) return; sp('profiles').doc(S.me).set(clean(S.prof[S.me])).catch(cErr); }
  function cloudPutSharedBg() { if (!S.chat) return; sbgUpd = Date.now(); saveSbg(); clearTimeout(sbgT); const cid = S.chat.id, v = { bg: S.sharedBg || null, updated: sbgUpd }; sbgT = setTimeout(() => { if (ok()) sp('chats').doc(cid).update({ bg: clean(v) }).catch(cErr); }, 700); }
  function cloudPutLook() { if (!ok()) return; sp('looks').doc(S.me).set(clean(S.look)).catch(cErr); }
  function ping() { if (!ok() || document.hidden) return; sp('presence').doc(S.me).set({ t: Date.now() }).catch(() => { }); }

  /* ---------- one chat open ---------- */
  function closeChatListen() { CL.chat.forEach(f => { try { f(); } catch (e) { } }); CL.chat = []; CL.first = false; }
  function listenChat() {
    closeChatListen(); if (!ok() || !S.chat) return; const cid = S.chat.id;
    CL.chat.push(msgCol(cid).onSnapshot(snap => {
      if (!S.chat || S.chat.id !== cid) return; const first = !CL.first; let ch = false, incoming = false;
      snap.docChanges().forEach(c => {
        const d = c.doc, i = S.msgs.findIndex(m => m.id === d.id);
        if (c.type === 'removed') { if (i >= 0) { S.msgs.splice(i, 1); ch = true; } return; }
        if (d.metadata.hasPendingWrites) return; const r = normMsg(Object.assign({}, d.data(), { id: d.id }));
        if (i < 0) { S.msgs.push(r); ch = true; if (r.by !== S.me && !first) { incoming = true; emitFy('message', r); } pend.delete(r.id); } else if ((r.u || 0) >= (S.msgs[i].u || 0)) { S.msgs[i] = r; ch = true; pend.delete(r.id); }
      });
      if (first) { CL.first = true; const ids = new Set(snap.docs.map(d => d.id)); S.msgs.filter(m => m.by === S.me && !ids.has(m.id)).forEach(m => cloudPut(m, cid)); }
      if (ch) { saveMsgs(); renderMsgs(); noteSeen(); if (incoming && document.hidden) document.title = '(1) Bhai Log'; }
    }, cErr));
    const p = peerOf(S.chat); if (p) CL.chat.push(sp('presence').doc(p).onSnapshot(doc => { S.pres[p] = doc.exists ? +doc.data().t || 0 : 0; renderHead(); }, () => { }));
  }
  function applyChatBg(c) {
    const b = c && c.bg, u = b ? +b.updated || 0 : 0;
    if (u !== sbgUpd || !u) { const n = normSbg(b && b.bg); if (u >= sbgUpd || !u) { S.sharedBg = n; sbgUpd = u; applyLook(); } }
  }
  let openToken = 0;
  async function openChat(cid, o = {}) {
    let c = S.chats.find(x => x.id === cid); if (!c) return;
    const tok = ++openToken; closeChatListen(); S.chat = c; S.msgs = []; S.reply = null; S.attach = ''; S.q = ''; sbgUpd = 0; S.sharedBg = null; shown = 200;
    if (!o.quiet) { document.body.classList.add('bl-chat'); if (!wide() && !(history.state && history.state.bl)) history.pushState({ bl: 1 }, ''); }
    const ms = await DB.get('m:' + cid); if (tok !== openToken) return;
    S.msgs = (Array.isArray(ms) ? ms : []).map(normMsg); if (c.lastT) setRead(cid, c.lastT);
    applyChatBg(c); applyLook(); renderMsgs.first = true; renderMsgs(); drawBar(); listenChat(); renderHead(); renderChats();
  }
  function leaveChatView() { document.body.classList.remove('bl-chat'); setKb(false); closeSheet(); toggleMenu(false); renderChats(); }
  function dropChat() { closeChatListen(); S.chat = null; S.msgs = []; S.sharedBg = null; sbgUpd = 0; applyLook(); renderMsgs(); renderHead(); leaveChatView(); }
  async function openDM(email) {
    if (!ok()) return; const id = dmId(email), members = [S.me, email].sort();
    try { await sp('chats').doc(id).set({ type: 'dm', members }, { merge: true }); } catch (e) { cErr(e); return; }
    if (!S.chats.some(c => c.id === id)) S.chats.push({ id, type: 'dm', members, lastT: 0 });
    await openChat(id);
  }

  const canShow = c => isGroup(c) || activeMembers().includes(peerOf(c));
  function openLast() { if (!wide() || S.chat) return; const last = S.chats.filter(canShow).sort((a, b) => (b.lastT || 0) - (a.lastT || 0))[0]; if (last) openChat(last.id, { quiet: true }); }

  /* ---------- the list of chats ---------- */
  function chatAvatar(c, cls) { if (!isGroup(c)) return avatarEl(peerOf(c), cls); const a = h('span', { class: 'av grp ' + cls }, h('b', { text: '👥' })); a.dataset.sh = 'circle'; return a; }
  function chatRows() {
    const mine = S.chats.filter(canShow).sort((a, b) => (b.lastT || 0) - (a.lastT || 0) || chatTitle(a).localeCompare(chatTitle(b)));
    const row = (av, title, sub, fn, extra) => h('button', { type: 'button', class: 'bl-row' + (extra || ''), onclick: fn }, av, h('span', { class: 'bl-tx' }, h('b', { text: title }), h('small', { text: sub })));
    const out = mine.map(c => { const who = c.last ? (c.last.by === S.me ? 'You: ' : isGroup(c) ? nameOf(c.last.by) + ': ' : '') : ''; const r = row(chatAvatar(c, 'cvav'), chatTitle(c), c.last ? who + c.last.text : isGroup(c) ? c.members.length + ' members' : 'Say hi 👋', () => openChat(c.id), S.chat && S.chat.id === c.id ? ' on' : ''); if (unread(c)) r.append(h('i', { class: 'bl-dot', 'aria-label': 'New message' })); return r; });
    const have = new Set(mine.filter(c => c.type === 'dm').map(peerOf)), rest = friends().filter(e => !have.has(e));
    if (rest.length) out.push(h('p', { class: 'bl-h', text: 'Friends' }), ...rest.map(e => row(avatarEl(e, 'cvav'), nameOf(e), 'Tap to chat', () => openDM(e))));
    if (!out.length) out.push(h('p', { class: 'hint', text: OLW && OLW.admin ? 'Abhi koi friend nahi. "Admin" button se friends add karein.' : 'Abhi koi chat nahi.' }));
    return out;
  }
  function renderChats() {
    ['#homeList', '#sideList'].forEach(s => { const box = $(s); if (box) box.replaceChildren(...chatRows()); });
    const adm = !!(window.OLW && OLW.admin); $$('[data-admin]').forEach(b => (b.hidden = !adm));
    const n = S.chats.filter(c => canShow(c) && unread(c)).length; if (document.hidden && n) document.title = '(' + n + ') Bhai Log';
  }

  /* ---------- groups ---------- */
  function memberChecks(picked, list) { return list.map(e => { const cb = h('input', { type: 'checkbox', value: e }); cb.checked = picked.has(e); cb.onchange = () => (cb.checked ? picked.add(e) : picked.delete(e)); return h('label', { class: 'fy-row' }, cb, avatarEl(e, 'mini'), h('span', { text: nameOf(e) })); }); }
  function newGroup() {
    const picked = new Set(), name = h('input', { type: 'text', maxlength: '40', placeholder: 'Group ka naam', id: 'grpName' });
    fyPanel('New group', () => [h('label', { class: 'fl' }, 'Name', name), h('p', { class: 'hint', text: friends().length ? 'Friends chunein:' : 'Pehle admin ko friends add karne honge.' }), ...memberChecks(picked, friends()),
      h('button', { type: 'button', class: 'btn', id: 'grpCreate', onclick: async () => {
        const n = name.value.trim(); if (!n) { toast('Group ka naam likhein'); return; } if (!picked.size) { toast('Kam az kam 1 friend chunein'); return; }
        const id = 'g_' + uid(), doc = { type: 'group', name: n.slice(0, 40), members: [S.me, ...picked].sort(), by: S.me, lastT: Date.now(), last: { by: S.me, text: 'Group created' } };
        try { await sp('chats').doc(id).set(doc); } catch (e) { cErr(e); return; }
        if (!S.chats.some(c => c.id === id)) S.chats.push(Object.assign({ id }, doc)); closeDlg($('#dlgFy')); await openChat(id);
      } }, 'Create group')]);
  }
  function groupInfo(c) {
    const boss = c.by === S.me || OLW.admin, picked = new Set(c.members), name = h('input', { type: 'text', maxlength: '40', value: c.name || '' });
    const gone = async (members) => { try { await sp('chats').doc(c.id).update({ members }); } catch (e) { cErr(e); } };
    fyPanel(c.name || 'Group', () => boss
      ? [h('label', { class: 'fl' }, 'Name', name), h('p', { class: 'hint', text: 'Members (tick hatane se woh group se nikal jayega):' }), ...memberChecks(picked, [...new Set([...friends(), ...c.members.filter(e => e !== S.me)])]),
        h('button', { type: 'button', class: 'btn', onclick: async () => { picked.add(S.me); try { await sp('chats').doc(c.id).update({ name: name.value.trim().slice(0, 40) || c.name, members: [...picked].sort() }); closeDlg($('#dlgFy')); toast('Saved'); } catch (e) { cErr(e); } } }, 'Save'),
        h('button', { type: 'button', class: 'btn ghost', onclick: async () => { if (!(await ask('Delete this group?', 'It disappears for every member.', 'Delete'))) return; closeDlg($('#dlgFy')); try { await sp('chats').doc(c.id).delete(); } catch (e) { cErr(e); } } }, 'Delete group')]
      : [...c.members.map(e => h('div', { class: 'fy-row' }, avatarEl(e, 'mini'), h('span', { text: nameOf(e) + (e === c.by ? ' (made this group)' : '') }))),
        h('button', { type: 'button', class: 'btn ghost', onclick: async () => { if (!(await ask('Leave this group?', '', 'Leave'))) return; closeDlg($('#dlgFy')); await gone(c.members.filter(e => e !== S.me)); } }, 'Leave group')]);
  }
  function openPeer() { const c = S.chat; if (!c) return; if (isGroup(c)) groupInfo(c); else openProfile(peerOf(c)); }

  /* ---------- share from TikTok (or any app): choose who gets it ---------- */
  function sharePick(text) {
    const send = async cidOrMail => { closeSheet(); if (cidOrMail.includes('@') && !cidOrMail.includes('~')) await openDM(cidOrMail); else await openChat(cidOrMail); if (!S.chat) return; await sendRaw(text); toast('Sent ★'); };
    const groups = S.chats.filter(isGroup), sh = $('#sheet');
    sh.replaceChildren(h('p', { class: 'sh-t', text: 'Send to...' }), h('p', { class: 'hint', text: text.slice(0, 90) }), ...groups.map(c => h('button', { type: 'button', class: 'q', text: '👥 ' + chatTitle(c), onclick: () => send(c.id) })), ...friends().map(e => h('button', { type: 'button', class: 'q', text: nameOf(e), onclick: () => send(e) })));
    sh.classList.add('qs'); $('#sheetWrap').hidden = false;
  }
  function sharedReady() { if (!S.shared || !S.membersLoaded || !S.chatsLoaded) return; const t = S.shared; S.shared = ''; sharePick(t); }

  /* ---------- who sees whom (admin) ---------- */
  const others = e => Object.keys(S.members).filter(x => x !== e);
  const sees = (a, b) => !!(S.members[b] && S.members[b].vis && S.members[b].vis.includes(a));
  /* members saved before this feature have no list: give them "everyone", which is how the app behaved until now */
  function fillVis() { Object.keys(S.members).forEach(e => { if (!S.members[e].vis) adminSet(e, { vis: others(e) }); }); }
  /* always both ways: if Ali sees Hamza then Hamza sees Ali */
  async function setPair(a, b, on) {
    const edit = (who, other) => { const s = new Set(S.members[who].vis || []); on ? s.add(other) : s.delete(other); return adminSet(who, { vis: [...s] }); };
    await Promise.all([edit(a, b), edit(b, a)]);
  }
  async function setEveryone(on) { for (const e of Object.keys(S.members)) await adminSet(e, { vis: on ? others(e) : (e === S.me ? others(e) : [S.me]) }); }
  async function addFriend(email, name) {
    const isNew = !S.members[email];
    await adminSet(email, isNew ? { name, status: 'active', vis: [S.me] } : { name, status: 'active' });
    if (isNew) await setPair(email, S.me, true);   // a new friend sees only you until you choose more
  }
  function visPanel(e) {
    const rows = () => others(e).filter(x => S.members[x].status !== 'removed').sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(x => {
      const cb = h('input', { type: 'checkbox', value: x }); cb.checked = sees(e, x);
      cb.onchange = async () => { await setPair(e, x, cb.checked); };
      return h('label', { class: 'fy-row' }, cb, avatarEl(x, 'mini'), h('span', { text: nameOf(x) + (x === S.me ? ' (aap)' : '') }));
    });
    fyPanel(nameOf(e) + ' kis ko dekhe', () => [h('p', { class: 'hint', text: 'Tick wale log ' + nameOf(e) + ' ko nazar aayenge, aur unhein ' + nameOf(e) + ' nazar aayega.' }), ...rows()], { back: adminPanel });
  }

  /* ---------- admin panel ---------- */
  async function adminSet(email, patch) { S.members[email] = Object.assign({ name: '', status: 'active', stopText: '', stopPhoto: '' }, S.members[email], patch); try { await sp('members').doc(email).set(patch, { merge: true }); } catch (e) { cErr(e); } }
  async function appSet(patch) { try { await sp('app').doc('settings').set(patch, { merge: true }); toast('Saved'); } catch (e) { cErr(e); } }
  async function devicePhoto(cb, o) {
    const f = h('input', { type: 'file', accept: 'image/*', style: 'display:none' }); document.body.append(f);
    f.onchange = async () => { const file = f.files[0]; f.remove(); if (!file) return; try { const img = await fileImg(file); const v = await adjust(img, o); if (v) await cb(v, await loadImg(v)); } catch (e) { toast('Could not use that photo.'); } };
    f.click();
  }
  function iconFrom(img, size, k) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), m = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; x.fillStyle = '#111111'; x.fillRect(0, 0, size, size); const s = size * k; x.drawImage(img, (iw - m) / 2, (ih - m) / 2, m, m, (size - s) / 2, (size - s) / 2, s, s); return c.toDataURL(size > 300 ? 'image/jpeg' : 'image/png', .9); }
  function stopEditor(title, cur, save, back) {
    let photo = cur.stopPhoto || ''; const text = h('textarea', { rows: '3', maxlength: '300', id: 'stopText', placeholder: 'Jo text us ko dikhana hai' }); text.value = cur.stopText || '';
    const pv = h('img', { class: 'bl-pv', alt: '' }); const draw = () => { pv.hidden = !photo; if (photo) pv.src = photo; }; draw();
    fyPanel(title, () => [h('p', { class: 'hint', text: 'Jab app band hogi to us ko sirf yeh photo aur text dikhega.' }), pv,
      h('button', { type: 'button', class: 'btn soft', onclick: () => devicePhoto(v => { photo = v; draw(); }, { px: 1200, bytes: 500000 }) }, 'Photo chunein'),
      h('button', { type: 'button', class: 'btn soft', onclick: async () => { if (!photo) { toast('Pehle photo chunein'); return; } const v = await adjust(photo, { px: 1200, bytes: 500000 }); if (v) { photo = v; draw(); } } }, 'Photo adjust karein'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { photo = ''; draw(); } }, 'Photo hata dein'),
      h('label', { class: 'fl' }, 'Text', text),
      h('button', { type: 'button', class: 'btn', onclick: async () => { await save({ stopPhoto: photo, stopText: text.value.trim() }); back(); } }, 'Save')], { back });
  }
  function adminPanel() {
    if (!OLW.admin) return;
    const name = h('input', { type: 'text', maxlength: '30', placeholder: 'Naam', id: 'admName' }), mail = h('input', { type: 'email', maxlength: '80', placeholder: 'friend@gmail.com', id: 'admMail' });
    const list = Object.keys(S.members).filter(e => e !== S.me).sort();
    const card = e => {
      const m = S.members[e], st = m.status || 'active';
      const btn = (label, cls, fn) => h('button', { type: 'button', class: 'btn sm ' + cls, onclick: fn }, label);
      const set = async status => { await adminSet(e, { status }); adminPanel(); };
      return h('div', { class: 'bl-mem', 'data-mail': e }, h('div', { class: 'bl-mem-h' }, avatarEl(e, 'mini'), h('span', {}, h('b', { text: nameOf(e) }), h('small', { text: e })), h('em', { class: 'bl-st ' + st, text: st === 'active' ? 'Chal rahi hai' : st === 'stopped' ? 'Band (stop)' : 'Nikala hua' })),
        h('div', { class: 'bl-mem-b' }, st === 'active' ? btn('Stop', '', () => set('stopped')) : btn(st === 'removed' ? 'Add again' : 'Chalu karein', '', () => set('active')),
          st !== 'removed' ? btn('Remove', 'ghost', async () => { if (await ask('Remove ' + nameOf(e) + '?', 'App us ke phone par band ho jayegi. Aap baad mein dobara add kar sakte hain.', 'Remove')) set('removed'); }) : null,
          btn('Stop screen', 'ghost', () => stopEditor(nameOf(e), m, p => adminSet(e, p), adminPanel)),
          st !== 'removed' ? btn('Kis ko dekhe (' + others(e).filter(x => sees(e, x) && S.members[x].status !== 'removed').length + ')', 'soft bl-vis', () => visPanel(e)) : null));
    };
    fyPanel('Admin', () => [
      h('h4', { class: 'psec', text: 'Friend add karein' }), h('label', { class: 'fl' }, 'Name', name), h('label', { class: 'fl' }, 'Gmail', mail),
      h('button', { type: 'button', class: 'btn', id: 'admAdd', onclick: async () => { const e = mail.value.trim().toLowerCase(); if (!/^[^\s@~\/]+@[^\s@~\/]+\.[^\s@~\/]+$/.test(e)) { toast('Sahi Gmail likhein'); return; } await addFriend(e, name.value.trim() || e.split('@')[0]); toast('Added. Ab chunein woh kis ko dekhe.'); adminPanel(); } }, 'Add'),
      h('h4', { class: 'psec', text: 'Friends (' + list.length + ')' }),
      list.length > 1 ? h('div', { class: 'vis-all' }, h('button', { type: 'button', class: 'btn sm soft', id: 'visAll', onclick: async () => { await setEveryone(true); toast('Sab ek doosre ko dekh sakte hain'); adminPanel(); } }, 'Sab ko sab dikhao'), h('button', { type: 'button', class: 'btn sm ghost', id: 'visNone', onclick: async () => { if (!(await ask('Sab chhupa dein?', 'Har friend ko sirf aap nazar aayenge.', 'Chhupa dein'))) return; await setEveryone(false); adminPanel(); } }, 'Sab chhupao')) : null,
      ...list.map(card),
      list.length > 1 ? h('div', { class: 'btnrow' }, h('button', { type: 'button', class: 'btn ghost', id: 'admStopAll', onclick: async () => { if (!(await ask('Sab ke liye band karein?', 'Sirf aap ki app chalegi.', 'Stop all'))) return; for (const e of list) if (S.members[e].status === 'active') await adminSet(e, { status: 'stopped' }); adminPanel(); } }, 'Stop all'), h('button', { type: 'button', class: 'btn ghost', onclick: async () => { for (const e of list) if (S.members[e].status === 'stopped') await adminSet(e, { status: 'active' }); adminPanel(); } }, 'Sab chalu')) : null,
      h('h4', { class: 'psec', text: 'Stop screen (sab ke liye)' }), h('button', { type: 'button', class: 'btn soft', onclick: () => stopEditor('Stop screen', OLW.settings, appSet, adminPanel) }, 'Photo aur text set karein'),
      h('h4', { class: 'psec', text: 'App icon' }), h('img', { class: 'bl-icon', src: OLW.settings.icon192 || 'friendsapp-icon-192.png', alt: 'App icon' }),
      h('button', { type: 'button', class: 'btn soft', id: 'admIcon', onclick: () => devicePhoto(async (v, img) => { await appSet({ icon192: iconFrom(img, 192, 1), icon512: iconFrom(img, 512, 1), iconMask: iconFrom(img, 512, .82), iconV: String(Date.now()) }); setTimeout(adminPanel, 300); }, { px: 1024, bytes: 600000, square: true }) }, 'Naya icon lagayein'),
      h('button', { type: 'button', class: 'btn ghost', onclick: async () => { await appSet({ icon192: '', icon512: '', iconMask: '', iconV: String(Date.now()) }); setTimeout(adminPanel, 300); } }, 'Bhai Log wala icon wapas'),
      h('p', { class: 'hint', text: 'Jin phones par app pehle se install hai, wahan naya icon kabhi der se badalta hai. Jaldi chahiye to app uninstall karke dobara install karein.' })]);
  }

  /* ---------- one tap: new design ---------- */
  function nextDesign() {
    const keys = Object.keys(PRESETS), k = keys[(keys.indexOf(S.look.preset) + 1) % keys.length], old = S.look;
    S.look = Object.assign(lookFrom(k), { hide: old.hide, tickStyle: old.tickStyle, updated: Date.now() }); applyLook(); renderMsgs(true); saveLookSoft(); toast('🎨 ' + PRESETS[k].n);
  }

  /* ---------- start / stop listening ---------- */
  function stopListen() { closeChatListen(); CL.unsub.forEach(f => { try { f(); } catch (e) { } }); CL.unsub = []; CL.chatsFirst = true; S.membersLoaded = S.chatsLoaded = false; }
  function listen() {
    stopListen();
    const profSubs = new Set();
    const watchProf = e => { if (profSubs.has(e)) return; profSubs.add(e); CL.unsub.push(sp('profiles').doc(e).onSnapshot(doc => {
      if (doc.metadata.hasPendingWrites) return; const mine = e === S.me, cur = S.prof[e] || normProfile();
      if (doc.exists) { const p = normProfile(doc.data()); if (p.updated > (cur.updated || 0)) { S.prof[e] = p; saveProf(); renderHead(); renderMsgs(true); renderChats(); } else if (mine && cur.updated > p.updated) cloudPutProf(); } else if (mine && cur.updated) cloudPutProf();
    }, () => { })); };
    watchProf(S.me);
    // a friend only receives the people they are allowed to see; the admin receives everyone
    const memQ = OLW.admin ? sp('members') : sp('members').where('vis', 'array-contains', S.me);
    CL.unsub.push(memQ.onSnapshot(snap => {
      const all = {}; snap.docs.forEach(d => { const x = d.data() || {}; all[d.id] = { name: String(x.name || '').slice(0, 30), status: x.status || 'active', vis: Array.isArray(x.vis) ? x.vis : null, stopText: String(x.stopText || ''), stopPhoto: x.stopPhoto || '' }; });
      S.members = all; S.membersLoaded = true; Object.keys(all).forEach(watchProf); if (OLW.admin) fillVis(); if (S.chat && !canShow(S.chat)) dropChat(); else if (!S.chat && S.chatsLoaded) openLast(); renderChats(); renderHead(); renderMsgs(true); sharedReady();
    }, cErr));
    CL.unsub.push(sp('chats').where('members', 'array-contains', S.me).onSnapshot(snap => {
      const before = Object.fromEntries(S.chats.map(c => [c.id, c.lastT || 0]));
      S.chats = snap.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(c => Array.isArray(c.members));
      if (!CL.chatsFirst) S.chats.forEach(c => { if (canShow(c) && c.last && c.last.by !== S.me && (c.lastT || 0) > (before[c.id] || 0) && c.last.text !== 'Group created') { const open = S.chat && S.chat.id === c.id && inChat() && !document.hidden; if (!open) { notifyIn({ by: c.last.by, text: c.last.text }); if (!document.hidden) toast(nameOf(c.last.by) + ': ' + c.last.text); } } });
      CL.chatsFirst = false; S.chatsLoaded = true;
      S.chats.forEach(c => c.members.forEach(watchProf));
      if (S.chat) { const c = S.chats.find(x => x.id === S.chat.id); if (!c || !canShow(c)) dropChat(); else { S.chat = c; if (inChat() && c.lastT && !document.hidden) setRead(c.id, c.lastT); applyChatBg(c); renderHead(); } }
      else if (wide()) openLast();
      renderChats(); sharedReady();
    }, cErr));
    CL.unsub.push(sp('looks').doc(S.me).onSnapshot(doc => {
      if (doc.metadata.hasPendingWrites) return; if (doc.exists) { const l = normLook(doc.data()); if (l.updated > (S.look.updated || 0)) { S.look = l; saveLook(); applyLook(); renderMsgs(true); } else if (S.look.updated > l.updated) cloudPutLook(); } else if (S.look.updated) cloudPutLook();
    }, () => { }));
    ping();
  }
  setInterval(() => { ping(); if (S.synced) renderHead(); }, 60000);
  async function wipeLocal() {   // removed from the app, or another account on this device
    stopListen(); S.chats = []; S.chat = null; S.msgs = []; S.members = {}; S.prof = {};
    try { if (DB.db) DB.db.transaction('kv', 'readwrite').objectStore('kv').clear(); DB.mem = {}; ['frn_read', 'frn_starred', 'frn_pinned', 'frn_hidden_msgs'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
    S.starred = new Set(); S.pinned = []; S.hid = new Set(); document.body.classList.remove('bl-chat'); renderChats(); renderMsgs(); renderHead();
  }

  /* ---------- page shell: banner, conversations list, ask card, decoration ---------- */
  const isOn = r => r !== S.me && S.synced && !hides('status') && S.pres[r] && Date.now() - S.pres[r] < 100000;
  const ASKS = ['Aaj ka din kaisa raha, yaar?', 'What made you laugh today?', 'Weekend pe kya plan hai?', 'Chai pe kab mil rahe hain?', 'Aaj tumne kya khaya?', 'What is your favourite memory of our group?', 'Kisi baat se pareshan ho? Batao.', 'If we could go on a trip tomorrow, where would you pick?', 'Aaj kal kaun sa game ya show chal raha hai?', 'Apne bare mein koi nayi baat batao.', 'Sab se funny cheez jo hum ne saath ki?', 'Kal ke liye kya plan hai?', 'Which song are you playing on repeat?', 'Is mahine saath kya karna chahiye?', 'Koi madad chahiye kisi kaam mein?', 'What are you proud of this week?'];
  const SPRIG = (a, b) => { let s = '<svg viewBox="0 0 40 130" aria-hidden="true"><path d="M20 128C20 90 22 50 20 8" stroke="#7d9a6e" stroke-width="2" fill="none"/>'; for (let i = 0; i < 9; i++) { const y = 12 + i * 11, w = 7 - i * .3; s += `<ellipse cx="${14 - w * .3}" cy="${y}" rx="${w}" ry="3.2" transform="rotate(-35 14 ${y})" fill="${a}"/><ellipse cx="${26 + w * .3}" cy="${y + 4}" rx="${w}" ry="3.2" transform="rotate(35 26 ${y + 4})" fill="${b}"/>`; } return s + '</svg>'; };
  function buildDeco() {
    const d = $('#deco'); if (!d || d.firstChild) return;
    [['l0', '#7294bf', '#95b1d6'], ['l1', '#95b1d6', '#aec5e2'], ['r0', '#7294bf', '#95b1d6'], ['r1', '#aec5e2', '#7294bf'], ['bl', '#95b1d6', '#7294bf'], ['br', '#7294bf', '#aec5e2']].forEach(([c, a, b]) => { const s = h('i', { class: 'sp ' + c }); s.innerHTML = SPRIG(a, b); d.append(s); });
  }
  function renderSide() {
    const me = $('#gProf'); if (me && S.me) me.replaceChildren(avatarEl(S.me, 'gpav'));
    const hm = $('#homeMe'); if (hm && S.me) hm.replaceChildren(avatarEl(S.me, 'gpav'));
    renderRPanel(); updateCounts();
  }
  function renderRPanel() {
    const av = $('#rpAvatar'); if (!av) return; const c = S.chat;
    av.replaceChildren(c ? chatAvatar(c, 'rpav') : null);
    $('#rpName').textContent = c ? chatTitle(c) : ''; $('#rpStatus').textContent = c ? statusText() : '';
  }
  function askNow() {
    const sh = $('#sheet'); sh.replaceChildren(h('p', { class: 'sh-t', text: 'Ask something ★' }), ...ASKS.map(q => h('button', { type: 'button', class: 'q', text: q, onclick: () => { closeSheet(); const i = $('#inp'); i.value = q; autosize(); drawBar(); i.focus(); } }))); sh.classList.add('qs'); $('#sheetWrap').hidden = false;
  }


  /* ---------- wiring ---------- */
  async function pickMsgPhoto() { const v = await pickPhoto({ title: 'Send a photo', px: 2000, bytes: 700000 }); if (v) { S.attach = v; drawBar(); $('#inp').focus(); } }
  function bind() {
    const inp = $('#inp');
    $('#back').onclick = () => { if (history.state && history.state.bl) history.back(); else leaveChatView(); };
    addEventListener('popstate', () => { if (document.body.classList.contains('bl-chat')) leaveChatView(); });
    $('#btnTheme').onclick = nextDesign; $('#homeTheme').onclick = nextDesign; $('#homeAdmin').onclick = adminPanel; $('#homeNew').onclick = newGroup; $('#sideAdmin').onclick = adminPanel;
    $('#homeMe').onclick = () => openProfile(S.me); $('#homeLock').onclick = () => menuAct('lock'); $('#homeOut').onclick = () => menuAct('sync');
    $('#gProf').onclick = () => openProfile(S.me); $('#gGear').onclick = () => openLook(); $('#askNow').onclick = askNow;
    $('#gSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#searchBar'); b.hidden = false; $('#qIn').value = S.q = e.target.value; renderMsgs(); $('#qIn').focus(); } });
    $('#peerBtn').onclick = openPeer;
    $('#btnSearch').onclick = () => { const b = $('#searchBar'); b.hidden = !b.hidden; if (!b.hidden) $('#qIn').focus(); else { S.q = ''; $('#qIn').value = ''; renderMsgs(true); } };
    $('#qIn').oninput = e => { S.q = e.target.value; renderMsgs(); }; $('#qClose').onclick = () => { $('#searchBar').hidden = true; S.q = ''; $('#qIn').value = ''; renderMsgs(true); };
    $('#btnBrush').onclick = () => openLook(); $('#lookClose').onclick = () => closeDlg($('#dlgLook'));
    $$('#lookTabs [data-t]').forEach(b => (b.onclick = () => { LK.tab = b.dataset.t; drawLook(); }));
    $('#lookReset').onclick = async () => { if (await ask('Reset the chat look?', 'Colours, background and keyboard go back to Bhai Log.', 'Reset')) { S.look = Object.assign(lookFrom('bhai'), { updated: Date.now() }); applyLook(); saveLookSoft(); drawLook(); } };
    $('#btnMenu').onclick = e => { e.stopPropagation(); toggleMenu(); };
    function menuAct(act) {
      if (act === 'me') openProfile(S.me); else if (act === 'look') openLook(); else if (act === 'wallpaper') openLook('bg'); else if (act === 'search') $('#btnSearch').click();
      else if (act === 'pin') showPinned(); else if (act === 'starred') showStarred(); else if (act === 'ask') askNow(); else if (act === 'home') location.href = 'index.html';
      else if (act === 'notify') alertsToggle(); else if (act === 'install') askInstall(); else if (act === 'foryou') openForYou(); else if (act === 'lock') { if (window.OLWLock) OLWLock.openSettings(); else toast('The lock file (friends-lock.js) is not uploaded yet.'); } else if (act === 'exitset') exitSettings(); else if (act === 'exit') doExit();
      else if (act === 'theme') nextDesign(); else if (act === 'group') newGroup(); else if (act === 'admin') adminPanel();
      else if (act === 'sync') { ask('Sign out?', 'Signed in as ' + (OLW.email || ''), 'Sign out').then(y => { if (y) OLW.signOut(); }); }
    }
    $$('#menu [data-act]').forEach(b => (b.onclick = () => { toggleMenu(false); menuAct(b.dataset.act); }));
    $$('.rp-opt[data-act]').forEach(b => (b.onclick = () => menuAct(b.dataset.act)));
    const on = (sel, fn) => { const e = $(sel); if (e) e.onclick = fn; };
    on('#qaStarred', showStarred); on('#qaPinned', showPinned); on('#qaRemoved', showRemoved); on('#rpRemovedBtn', showRemoved);
    on('#newMsgBtn', newGroup);
    document.addEventListener('click', e => { if (!e.target.closest('#menu,#btnMenu')) toggleMenu(false); });
    $('#profClose').onclick = () => closeDlg($('#dlgProf'));
    inp.addEventListener('input', () => { autosize(); drawBar(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window) && !S.kbOpen) { e.preventDefault(); send(); } });
    inp.addEventListener('focus', () => { if (S.look.kb.on && !S.sys) setKb(true, false); else if (S.kbOpen) setKb(false); });
    inp.addEventListener('click', () => { if (S.look.kb.on && !S.sys && !S.kbOpen) setKb(true, false); });
    $('#btnSend').onclick = () => { if ($('#inp').value.trim() || S.attach) send(); else pickMsgPhoto(); };
    $('#btnAttach').onclick = pickMsgPhoto; $('#btnReel').onclick = pasteReel;
    $('#reelAdd').onclick = () => { const v = $('#reelIn').value.trim(), i = rlParse(v); if (!i) { $('#reelErr').hidden = false; return; } closeDlg($('#dlgReel')); addReelText(i.url); };
    $('#reelIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#reelAdd').click(); } });
    $('#reelNo').onclick = () => closeDlg($('#dlgReel'));
    $('#btnEmoji').onclick = () => { if (S.kbOpen && S.kbEmoji) setKb(false); else setKb(true, true); };
    $('#btnKb').onclick = () => { S.sys = !S.sys; inp.setAttribute('inputmode', S.look.kb.on && !S.sys ? 'none' : 'text'); if (S.sys) { setKb(false); inp.focus(); } else { setKb(true, false); inp.focus({ preventScroll: true }); } toast(S.sys ? 'Phone keyboard' : 'My keyboard'); };
    $('#sheetWrap').onclick = e => { if (e.target === $('#sheetWrap')) closeSheet(); }; $('#lightbox').onclick = () => ($('#lightbox').hidden = true);
    const box = $('#msgs'); box.addEventListener('scroll', () => { $('#toBottom').hidden = box.scrollHeight - box.scrollTop - box.clientHeight < 240; }); $('#toBottom').onclick = () => box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { document.title = 'Bhai Log'; markSeen(); ping(); if (S.chat && inChat() && S.chat.lastT) setRead(S.chat.id, S.chat.lastT); renderChats(); } });
    window.addEventListener('focus', markSeen);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); $('#lightbox').hidden = true; closeTikTok(); } });
    $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) closeDlg(d); }));
    ['#lookBody'].forEach(s => $(s).addEventListener('scroll', () => { }));
  }

  /* ================= extras: stickers, For You (plugin API), exit button, install bar, password lock ================= */
  const fyOn = {}; let fyReady = false;
  const FY = [], PACKS = [];
  function emitFy(ev, data) { (fyOn[ev] || []).forEach(cb => { try { cb(data, API); } catch (e) { console.warn('ForYou', ev, e); } }); }

  /* --- stickers: a sticker is a normal message whose text is [[stk:emoji|caption|#colour1|#colour2]] (so it syncs like any message) --- */
  const STK_RE = /^\[\[stk:([^|\]\[]{1,12})\|([^|\]\[]{0,40})\|(#[0-9a-fA-F]{6})\|(#[0-9a-fA-F]{6})\]\]$/;
  const IMG_RE = /^\[\[stk:@([a-z0-9_-]{1,16})\.(\d{1,3})\]\]$/;   // picture sticker: [[stk:@packid.number]]
  const stkParse = t => { const q = String(t || '').trim(), im = IMG_RE.exec(q); if (im) return { img: true, pack: im[1], i: +im[2], e: '🖼️', t: '', c1: '#ffffff', c2: '#ffffff' }; const m = STK_RE.exec(q); return m ? { e: m[1], t: m[2], c1: m[3], c2: m[4] } : null; };
  const stkToken = s => s.img ? '[[stk:@' + s.pack + '.' + s.i + ']]' : '[[stk:' + s.e + '|' + (s.t || '') + '|' + s.c1 + '|' + s.c2 + ']]';
  const stkPlain = t => { const s = stkParse(t); return s ? s.e + ' Sticker' : t; };
  function stkImgEl(s) {
    const p = PACKS.find(x => x.kind === 'image' && x.id === s.pack); if (!p || s.i >= p.count) return null;
    const col = s.i % p.cols, row = Math.floor(s.i / p.cols), n = h('span', { class: 'stk-img', role: 'img', 'aria-label': (p.names && p.names[s.i]) || 'Sticker' });
    n.style.backgroundImage = 'url(' + JSON.stringify(p.src) + ')'; n.style.backgroundSize = (p.cols * 100) + '% ' + (p.rows * 100) + '%';
    n.style.backgroundPosition = (p.cols > 1 ? col / (p.cols - 1) * 100 : 0) + '% ' + (p.rows > 1 ? row / (p.rows - 1) * 100 : 0) + '%'; return n;
  }
  function stkEl(s) { if (s.img) { const im = stkImgEl(s); if (im) return im; s = { e: '🖼️', t: 'Sticker', c1: '#d1dbff', c2: '#7a98ff' }; } const n = h('span', { class: 'stk-art' }, h('span', { class: 'stk-e', text: s.e }), s.t ? h('span', { class: 'stk-t', text: s.t }) : null); n.style.setProperty('--c1', s.c1); n.style.setProperty('--c2', s.c2); return n; }
  const okTxt = (s, n) => typeof s === 'string' && s.length <= n && !/[|\]\[]/.test(s);
  const cleanStk = s => (s && s.img) ? (/^[a-z0-9_-]{1,16}$/.test(s.pack || '') && Number.isInteger(s.i) && s.i >= 0 && s.i < 1000 ? { img: true, pack: s.pack, i: s.i, e: '🖼️', t: '', c1: '#ffffff', c2: '#ffffff' } : null) : (s && okTxt(s.e, 12) && String(s.e).trim() && okTxt(s.t == null ? '' : s.t, 40) && isHex(s.c1 || '#9eb6ff') && isHex(s.c2 || '#5c83ff')) ? { e: s.e, t: s.t || '', c1: s.c1 || '#9eb6ff', c2: s.c2 || '#5c83ff' } : null;
  async function sendRaw(text) {
    if (!S.chat) { toast('Pehle koi chat kholein'); return null; }
    const m = normMsg({ id: uid(), by: S.me, t: Date.now(), text, img: '', reply: S.reply ? { id: S.reply.id, by: S.reply.by, text: S.reply.text, img: !!S.reply.img } : null });
    S.msgs.push(m); pend.add(m.id); S.reply = null; drawBar(); renderMsgs(); renderMsgs.first = false; const box = $('#msgs'); box.scrollTop = box.scrollHeight;
    await saveMsgs(); cloudPut(m); emitFy('send', m); return m;
  }
  const sendSticker = s => { s = cleanStk(s); return s ? sendRaw(stkToken(s)) : null; };

  /* --- generic panel (used by For You and by features you add) --- */
  function fyPanel(title, build, o = {}) {
    const d = $('#dlgFy'), body = $('#fyBody'); $('#fyTitle').textContent = title; body.replaceChildren();
    const bk = $('#fyBack'); bk.hidden = typeof o.back !== 'function'; bk.onclick = () => o.back && o.back();
    try { const r = build(body, API); if (r) body.append(...[].concat(r).filter(Boolean)); } catch (e) { body.append(h('p', { class: 'hint', text: 'This feature has a problem: ' + (e && e.message || e) })); console.warn('ForYou panel', e); }
    icons(d); openDlg(d);
  }
  function openForYou() {
    fyPanel('For You ★', () => FY.length ? FY.map(f => h('button', { type: 'button', class: 'fy-card', onclick: () => { try { if (f.render) fyPanel(f.title || f.id, f.render, { back: openForYou }); else if (f.open) f.open(API); } catch (e) { toast('Could not open this.'); console.warn(e); } } }, h('span', { class: 'fy-ic', text: f.icon || '✨' }), h('span', { class: 'fy-tx' }, h('b', { text: f.title || f.id }), f.desc ? h('small', { text: f.desc }) : null))) : h('p', { class: 'hint', text: 'Nothing here yet.' }));
  }
  const API = window.ChatApp = {
    version: 1, h, toast, ask,
    get me() { return S.me; }, get peer() { return peerOf(S.chat); }, get signedIn() { return !!S.synced; },
    name: r => nameOf(r),
    space() { try { return window.OLW && OLW.signedIn ? OLW.space() : null; } catch (e) { return null; } },
    store: { get(k, d) { try { const v = localStorage.getItem('frn_fy_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('frn_fy_' + k, JSON.stringify(v)); } catch (e) { } } },
    get stickerPacks() { return PACKS; },
    addFeature(f) { if (!f || !f.id || !(f.open || f.render)) { console.warn('ForYou: a feature needs id + open() or render()'); return; } const i = FY.findIndex(x => x.id === f.id); if (i >= 0) FY[i] = f; else FY.push(f); },
    addStickerPack(p) {
      if (p && p.kind === 'image') {   // picture stickers cut from one sheet: { id, name, icon, kind:'image', src:'sheet.webp', cols, rows, count, names:[] }
        const id = String(p.id || ''), cols = +p.cols, rows = +p.rows, count = Math.min(+p.count || cols * rows, cols * rows), src = String(p.src || '');
        if (!/^[a-z0-9_-]{1,16}$/.test(id) || !(cols > 0 && rows > 0 && count > 0) || !/^(https:\/\/|[\w./-])[^\s"'()\\]*$/.test(src) || /^(javascript|data):/i.test(src)) { console.warn('ForYou: bad picture sticker pack'); return; }
        const q = { id, name: String(p.name || id), icon: String(p.icon || '⭐'), kind: 'image', src, cols, rows, count, names: Array.isArray(p.names) ? p.names.map(String) : [], items: Array.from({ length: count }, (_, i) => ({ img: true, pack: id, i, e: '🖼️', t: '', c1: '#ffffff', c2: '#ffffff' })) };
        const i = PACKS.findIndex(x => x.id === q.id); if (i >= 0) PACKS[i] = q; else PACKS.push(q); if (S.kbOpen && S.kbEmoji) renderKb(); return;
      }
      if (!p || !p.id || !Array.isArray(p.items)) { console.warn('ForYou: a sticker pack needs id + items[]'); return; } const q = { id: String(p.id), name: String(p.name || p.id), icon: String(p.icon || '⭐'), items: p.items.map(cleanStk).filter(Boolean) }; const i = PACKS.findIndex(x => x.id === q.id); if (i >= 0) PACKS[i] = q; else PACKS.push(q); if (S.kbOpen && S.kbEmoji) renderKb(); },
    on(ev, cb) { (fyOn[ev] = fyOn[ev] || []).push(cb); if (ev === 'ready' && fyReady) { try { cb(null, API); } catch (e) { console.warn(e); } } },
    sendText(t) { t = String(t || '').trim(); return t ? sendRaw(t) : null; }, sendSticker,
    panel: fyPanel, closePanel() { closeDlg($('#dlgFy')); }
  };

  /* --- install bar at the top (asks, then confirms) --- */
  const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  function setInst(show) { const bar = $('#instBar'); if (!bar) return; bar.hidden = !show; document.body.classList.toggle('inst-on', !!show); if (show) document.documentElement.style.setProperty('--instH', bar.offsetHeight + 'px'); }
  function instBarMaybe() {
    const bar = $('#instBar'); if (!bar || isStandalone()) return; let skip = ''; try { skip = sessionStorage.getItem('frn_inst_skip') || ''; } catch (e) { }
    if (!skip) setInst(true);
  }
  async function askInstall() {
    if (isStandalone()) { toast('The app is already installed ★'); return; }
    if (!(await ask('Install Bhai Log?', 'It will be added to your home screen like a normal app.', 'Install'))) return;
    const e = window.__olwInstall;
    if (e) { window.__olwInstall = null; try { e.prompt(); const r = await e.userChoice; if (r && r.outcome === 'accepted') { toast('Installing...'); setInst(false); } else toast('Install cancelled. You can install later from the menu.'); } catch (er) { } }
    else if (isIOS()) fyPanel('Install on iPhone', () => [h('p', { class: 'hint', text: '1. Open this page in Safari.' }), h('p', { class: 'hint', text: '2. Tap the Share button (square with an arrow).' }), h('p', { class: 'hint', text: '3. Choose "Add to Home Screen", then "Add".' })]);
    else fyPanel('Install', () => [h('p', { class: 'hint', text: 'Phone (Chrome): upar ⋮ menu > "Add to Home screen" ya "Install app".' }), h('p', { class: 'hint', text: 'PC (Chrome / Edge): address bar ke daen taraf install ka icon dabayein.' }), h('p', { class: 'hint', text: 'iPhone: Safari mein Share > "Add to Home Screen".' })]);
  }

  /* --- exit button: drag it anywhere, tap to exit --- */
  const EX_K = 'frn_exit_btn';
  function exitCfg() { let o = null; try { o = JSON.parse(localStorage.getItem(EX_K) || 'null'); } catch (e) { } o = o || {}; return { show: o.show !== false, x: clamp(isFinite(+o.x) && o.x != null ? +o.x : .97, 0, 1), y: clamp(isFinite(+o.y) && o.y != null ? +o.y : .2, 0, 1) }; }
  function exitSave(p) { try { localStorage.setItem(EX_K, JSON.stringify(Object.assign(exitCfg(), p))); } catch (e) { } }
  function placeExit() { const b = $('#exitBtn'); if (!b) return; const c = exitCfg(); b.hidden = !c.show; if (!c.show) return; const w = b.offsetWidth || 42; b.style.left = Math.round(c.x * Math.max(0, innerWidth - w)) + 'px'; b.style.top = Math.round(c.y * Math.max(0, innerHeight - w)) + 'px'; }
  function bindExit(b) {
    let drag = null;
    b.addEventListener('pointerdown', e => { drag = { sx: e.clientX, sy: e.clientY, bx: b.offsetLeft, by: b.offsetTop, moved: false }; try { b.setPointerCapture(e.pointerId); } catch (er) { } });
    b.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; if (!drag.moved && Math.hypot(dx, dy) < 8) return; drag.moved = true; b.classList.add('drag'); const w = b.offsetWidth; b.style.left = clamp(drag.bx + dx, 0, innerWidth - w) + 'px'; b.style.top = clamp(drag.by + dy, 0, innerHeight - w) + 'px'; });
    const end = e => { if (!drag) return; const d = drag; drag = null; b.classList.remove('drag'); if (d.moved) { const w = b.offsetWidth; exitSave({ x: b.offsetLeft / Math.max(1, innerWidth - w), y: b.offsetTop / Math.max(1, innerHeight - w) }); } else if (e.type === 'pointerup') doExit(); };
    ['pointerup', 'pointercancel'].forEach(ev => b.addEventListener(ev, end));
    b.addEventListener('click', e => { if (e.detail === 0) doExit(); });
  }
  function exitSettings() {
    fyPanel('Exit button', body => {
      const cb = h('input', { type: 'checkbox' }); cb.checked = exitCfg().show; cb.onchange = () => { exitSave({ show: cb.checked }); placeExit(); };
      return [h('label', { class: 'fy-row' }, cb, h('span', { text: 'Show the exit button on the page' })), h('p', { class: 'hint', text: 'Drag the button with your finger to put it anywhere you like. Tap it to exit.' }),
        h('button', { type: 'button', class: 'btn soft', onclick: () => { exitSave({ show: true, x: .97, y: .2 }); cb.checked = true; placeExit(); toast('Exit button is back in the corner'); } }, 'Put it back in the corner'),
        h('button', { type: 'button', class: 'btn', onclick: () => doExit() }, 'Exit now')];
    });
  }
  function doExit() {   // no question asked: one tap and it closes
    try { if (window.OLWLock && OLWLock.isSet()) OLWLock.lockNow(); } catch (e) { }
    closeTikTok(); closeSheet(); setKb(false); document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) { } });
    try { window.close(); } catch (e) { } setTimeout(showBye, 120);
  }
  function showBye() {
    let b = $('#byeScreen');
    if (!b) { b = h('div', { id: 'byeScreen' }, h('div', { class: 'gate-card' }, h('span', { class: 'gate-heart', text: '★' }), h('h1', { text: 'Chat closed' }), h('p', { text: 'See you soon. You can close this window now.' }), h('button', { type: 'button', class: 'btn', onclick: () => { b.hidden = true; } }, 'Open chat again'))); document.body.append(b); }
    b.hidden = false; b.style.pointerEvents = 'none'; setTimeout(() => { b.style.pointerEvents = ''; }, 800);
  }

  function setupExtras() {
    const eb = $('#exitBtn'); if (eb) { eb.innerHTML = svgI('power'); placeExit(); bindExit(eb); addEventListener('resize', placeExit); }
    $('#fyClose').onclick = () => closeDlg($('#dlgFy'));
    $('#instYes').onclick = askInstall; $('#instNo').onclick = () => { try { sessionStorage.setItem('frn_inst_skip', '1'); } catch (e) { } setInst(false); };
    addEventListener('olw-install-ready', () => setTimeout(instBarMaybe, 700)); addEventListener('appinstalled', () => setInst(false));
    instBarMaybe();
    if (window.OLWLock) { OLWLock.onForgot = () => (window.OLW && OLW.reauth ? OLW.reauth() : Promise.resolve(false)); }
  }

  async function init() {
    await DB.open();
    const [lk, pf] = await Promise.all([DB.get('look'), DB.get('prof')]);
    try { S.hid = new Set((JSON.parse(localStorage.getItem('frn_hidden_msgs') || '[]') || []).filter(x => typeof x === 'string')); } catch (e) { }
    try { S.starred = new Set((JSON.parse(localStorage.getItem('frn_starred') || '[]') || []).filter(x => typeof x === 'string')); S.pinned = (JSON.parse(localStorage.getItem('frn_pinned') || '[]') || []).filter(x => typeof x === 'string').slice(0, 5); } catch (e) { /* ignore */ }
    S.look = normLook(lk || undefined); if (pf) Object.keys(pf).forEach(k => (S.prof[k] = normProfile(pf[k])));
    S.sys = !('ontouchstart' in window);
    icons(); buildDeco(); bind(); applyLook(); renderMsgs.first = true; renderMsgs(); drawBar(); takeShared(); setupExtras(); renderChats();
    addEventListener('bl-wipe', wipeLocal);
    window.__chat = { stkParse, doExit, askInstall, rlParse, S, send, setKb, openLook, openProfile, applyLook, normMsg, renderMsgs, drawLook, LK, pickPhoto, saveMsgs, openChat, openDM, adminPanel, newGroup, sharePick, nextDesign };
    if (window.OLW) OLW.onAuth(u => {
      S.synced = !!u;
      if (u) { S.me = OLW.email; listen(); } else { stopListen(); closeTikTok(); document.body.classList.remove('bl-chat'); S.chat = null; S.msgs = []; }
      renderHead(); renderMsgs(true); renderChats();
    });
    fyReady = true; emitFy('ready');
  }
  init();
})();

