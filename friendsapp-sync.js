/* ===== Bhai Log: Google sign-in, who may open the app, stop screen, app icon =====
   Settings come from friends-config.js. The ADMIN (config "admin" email) decides who can use the app.
   spaces/<space>/members/<email>  { name, status: 'active' | 'stopped' | 'removed', stopText, stopPhoto }
   spaces/<space>/app/settings     { icon192, icon512, iconMask, iconV, stopText, stopPhoto }
   The real protection is in the Firestore rules (friends-firestore-rules.txt); this file only draws the screens. */
(() => {
  'use strict';
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const $ = s => document.querySelector(s);
  const listeners = [], setListeners = [];
  let SYNC = null, auth = null, db = null, user = null, me = '', ready = false, member = null, memberSeen = false, settings = {}, unMember = null, unSet = null, allowed = false;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };
  const low = x => String(x || '').trim().toLowerCase();

  const OLW = window.OLW = {
    configured: false, db: null, user: null,
    get signedIn() { return allowed && !!user; },
    get email() { return me; },
    get admin() { return !!me && me === low(SYNC && SYNC.admin); },
    get adminEmail() { return low(SYNC && SYNC.admin); },
    get member() { return member; },
    get settings() { return settings; },
    onAuth(cb) { listeners.push(cb); if (ready) { try { cb(allowed ? user : null); } catch (e) { console.warn(e); } } },
    onSettings(cb) { setListeners.push(cb); },
    space() { return db.collection('spaces').doc(SYNC.space); },
    err(e) { cloudErr(e); },
    applyIcon,
    async reauth() {
      if (!auth) return false; const before = me || low(ls.get('bl_me')); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'login' });
      const r = await auth.signInWithPopup(p), mail = low((r && r.user && r.user.email) || (auth.currentUser && auth.currentUser.email));
      return !!mail && (!before || mail === before);
    },
    signOut() { if (auth) auth.signOut(); }
  };
  const fire = () => listeners.forEach(cb => { try { cb(allowed ? user : null); } catch (e) { console.warn(e); } });

  function say(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (t.hidden = true), 3500); }
  function cloudErr(e) {
    console.warn('sync', e);
    if (e && e.code === 'permission-denied') say('Not allowed. Check the Firestore rules.');
    else if (e && e.code === 'unavailable') return; else say('Sync problem. Check your internet.');
  }
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.append(s); });
  const cfgOK = c => !!(c && c.firebase && c.firebase.apiKey && c.firebase.projectId);
  const okImg = (v, n) => typeof v === 'string' && v.length < n && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);

  /* ---------- one full screen: loading / sign in / stopped ---------- */
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function gate() { let g = $('#olwGate'); if (!g) { g = el('div'); g.id = 'olwGate'; document.body.append(g); } return g; }
  function closeAll() { document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) { } }); ['#sheetWrap', '#lightbox', '#ttPlayer'].forEach(s => { const e = $(s); if (e) e.hidden = true; }); const p = $('#ttPlayer'); if (p) p.replaceChildren(); }
  function card(...kids) { document.documentElement.classList.remove('bl-blocked'); const g = gate(), c = el('div', 'gate-card'); c.append(...kids); g.className = ''; g.replaceChildren(c); g.hidden = false; }
  const logo = () => Object.assign(el('img', 'gate-logo'), { src: okImg(settings.icon192, 200000) ? settings.icon192 : 'friendsapp-icon-192.png', alt: '' });
  function showMsg(title, text, extra) { card(logo(), el('h1', '', title), el('p', 'gate-sub', text), ...(extra || [])); }
  function showSignIn(msg) {
    const b = el('button', 'btn gate-btn', 'Sign in with Google'); b.onclick = signIn;
    showMsg('Bhai Log', 'Apne Google account se sign in karein.', [b, el('p', 'gate-msg', msg || '')]);
  }
  /* the stop screen: ONLY the admin's photo and words, nothing of the app */
  function showStop(data) {
    closeAll(); const g = gate(); document.documentElement.classList.add('bl-blocked'); g.className = 'stop'; g.hidden = false;
    const img = el('img', 'stop-photo'); img.alt = ''; img.src = okImg(data.photo, 900000) ? data.photo : 'friendsapp-icon-512.png';
    const kids = [img]; if (data.text) kids.push(el('p', 'stop-text', data.text));
    if (data.other) { const o = el('button', 'stop-alt', 'Use another account'); o.onclick = () => OLW.signOut(); kids.push(o); }
    g.replaceChildren(...kids);
  }
  const stopData = () => ({ photo: (member && member.stopPhoto) || settings.stopPhoto || '', text: (member && member.stopText) || settings.stopText || (member ? 'Yeh app abhi band hai.' : 'Aap is app mein shamil nahi hain. Admin se kahein.'), other: !member });

  /* ---------- decide what may be shown ---------- */
  function decide() {
    if (!user) return;
    const ok = OLW.admin || !!(member && member.status === 'active');
    if (ok) {
      ls.set('bl_stop', null); gate().hidden = true; document.documentElement.classList.remove('bl-blocked');
      if (!allowed) { allowed = true; fire(); }
    } else {
      if (!memberSeen) return;
      const d = stopData(); if (allowed) { allowed = false; fire(); }
      document.documentElement.classList.add('bl-blocked');
      try { ls.set('bl_stop', JSON.stringify(d)); } catch (e) { }
      showStop(d);
      if (member && member.status === 'removed') window.dispatchEvent(new Event('bl-wipe'));
    }
  }
  function unlisten() { [unMember, unSet].forEach(f => { if (f) try { f(); } catch (e) { } }); unMember = unSet = null; }
  function onUser(u) {
    unlisten(); ready = true;
    if (!u) { const was = allowed; user = null; OLW.user = null; me = ''; member = null; memberSeen = false; settings = {}; allowed = false; ls.set('bl_stop', null); ls.set('bl_ok', null); if (was) window.dispatchEvent(new Event('bl-wipe')); closeAll(); showSignIn(); fire(); return; }
    const mail = low(u.email); if (ls.get('bl_me') && ls.get('bl_me') !== mail) window.dispatchEvent(new Event('bl-wipe'));
    user = u; OLW.user = u; me = mail; ls.set('bl_me', mail); member = null; memberSeen = false; allowed = false;
    if (OLW.admin) {
      const ref = OLW.space().collection('members').doc(me);
      ref.get().then(d => { if (!d.exists) return ref.set({ name: u.displayName || mail.split('@')[0], status: 'active' }); }).catch(cloudErr);
    } else if (!ls.get('bl_stop')) showMsg('Bhai Log', 'Ek second...');
    unSet = OLW.space().collection('app').doc('settings').onSnapshot(d => { settings = (d.exists && d.data()) || {}; applyIcon(settings); setListeners.forEach(f => { try { f(settings); } catch (e) { } }); if (!allowed) decide(); }, () => { });
    unMember = OLW.space().collection('members').doc(me).onSnapshot(d => {
      member = d.exists ? d.data() : null; memberSeen = true; ls.set('bl_ok', member && member.status === 'active' ? '1' : null); decide(); if (allowed) setListeners.forEach(f => { try { f(settings); } catch (e) { } });
    }, e => { member = null; memberSeen = true; if (e && e.code === 'permission-denied') decide(); else cloudErr(e); });
    decide();
  }
  async function signIn() {
    if (!auth) return; const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await auth.signInWithPopup(p); } catch (e) {
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) { try { await auth.signInWithRedirect(p); } catch (e2) { showSignIn('Sign-in failed. Please try again.'); } }
      else if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') showSignIn('Sign-in failed' + (e && e.code ? ' (' + e.code + ')' : '') + '.' + (e && e.code === 'auth/unauthorized-domain' ? ' Add this website address in Firebase > Authentication > Settings > Authorized domains.' : ''));
    }
  }

  /* ---------- app icon chosen by the admin ---------- */
  let iconV = null;
  async function applyIcon(s) {
    const v = String((s && s.iconV) || ''); if (v === iconV) return; iconV = v;
    const has = okImg(s.icon192, 200000) && okImg(s.icon512, 500000) && okImg(s.iconMask, 500000);
    try {
      if ('caches' in window) {
        const c = await caches.open('bl-icon');
        if (has) {
          const put = async (n, d) => c.put(n, new Response(await (await fetch(d)).blob(), { headers: { 'Content-Type': d.slice(5, d.indexOf(';')) } }));
          await put('icon-192', s.icon192); await put('icon-512', s.icon512); await put('icon-mask', s.iconMask); await c.put('icon-v', new Response(v));
        } else for (const n of ['icon-192', 'icon-512', 'icon-mask', 'icon-v']) await c.delete(n);
      }
    } catch (e) { console.warn('icon', e); }
    const a = document.querySelector('link[rel=icon]'), b = document.querySelector('link[rel="apple-touch-icon"]'), m = document.querySelector('link[rel=manifest]');
    if (a) a.href = has ? s.icon192 : 'friendsapp-icon-192.png'; if (b) b.href = has ? s.icon512 : 'friendsapp-apple-touch-icon.png';
    if (m && v) m.href = 'friendsapp.webmanifest?v=' + encodeURIComponent(v);
  }

  /* ---------- Firebase ---------- */
  async function start() {
    for (const p of ['friends-config.js', '../friends-config.js']) { if (window.FRIENDS_SYNC) break; try { await loadScript(p); } catch (e) { } }
    SYNC = Object.assign({ firebase: {}, space: 'friends-zone', admin: '' }, window.FRIENDS_SYNC || {});
    OLW.configured = cfgOK(SYNC) && !!low(SYNC.admin);
    if (!OLW.configured) { ready = true; showMsg('Bhai Log', 'App abhi set up nahi hui. friends-config.js mein Firebase details aur admin ki Gmail likh kar upload karein.'); fire(); return; }
    try {
      await loadScript(FB + 'firebase-app-compat.js'); await loadScript(FB + 'firebase-auth-compat.js'); await loadScript(FB + 'firebase-firestore-compat.js');
      if (!firebase.apps.length) firebase.initializeApp(SYNC.firebase);
      auth = firebase.auth(); db = firebase.firestore(); OLW.db = db;
      auth.getRedirectResult().catch(() => { });
      auth.onAuthStateChanged(onUser);
    } catch (e) {   // no internet: someone who was allowed last time may read the saved messages, nobody else
      ready = true;
      if (ls.get('bl_ok') && !ls.get('bl_stop')) { gate().hidden = true; say('No internet: saved messages are shown.'); }
      else if (!ls.get('bl_stop')) showMsg('Bhai Log', 'Internet nahi hai. Connect karke dobara kholein.');
      fire();
    }
  }

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__olwInstall = e; const b = $('#menuInstall'); if (b) b.hidden = false; window.dispatchEvent(new Event('olw-install-ready')); });
  window.addEventListener('appinstalled', () => { window.__olwInstall = null; const b = $('#menuInstall'); if (b) b.hidden = true; });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', () => { navigator.serviceWorker.register('friendsapp-sw.js', { scope: './friendsapp.html' }).catch(() => { }); });

  /* first paint: never flash the chat; a stopped phone shows the stop screen at once, even offline */
  function first() { let s = null; try { s = JSON.parse(ls.get('bl_stop') || 'null'); } catch (e) { } if (s) showStop(s); else showMsg('Bhai Log', 'Ek second...'); }
  if (document.body) first(); else document.addEventListener('DOMContentLoaded', first);
  start();
})();
