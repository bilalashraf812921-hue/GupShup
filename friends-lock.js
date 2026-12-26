/* ===== Bhai Log - Password lock (ONE file for ALL pages) =====
   Add this as the FIRST script inside <head> of every page:   <script src="friends-lock.js"></script>
   - If no password is set, nothing changes.
   - If a password is set, every page asks for it when it is opened (also from browser history / a new tab).
   - The password is stored only as a salted hash (PBKDF2). The Chat app shares it with the other phone.
   Note: it is a privacy lock for the screen, not encryption of the data. */
(() => {
  'use strict';
  if (window.OLWLock) return;
  const LS = 'frn_lock_v1', LA = 'frn_lock_after', SS = 'frn_unlocked_v1', SA = 'frn_lock_away', SF = 'frn_lock_fails';
  const ITER = 120000, root = document.documentElement;
  const listeners = []; let state = null, overlay = null, settingsBox = null;
  const subtle = window.crypto && crypto.subtle;
  const sget = (k, d) => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const sset = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } };
  const lget = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lset = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  const b64 = u8 => btoa(String.fromCharCode(...u8));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const clean = o => (o && typeof o === 'object' && +o.t > 0 && (o.off === true || (/^[A-Za-z0-9+/=]{16,64}$/.test(o.salt || '') && /^[A-Za-z0-9+/=]{32,64}$/.test(o.hash || '')))) ? (o.off === true ? { off: true, t: +o.t } : { salt: o.salt, hash: o.hash, iter: Math.min(500000, Math.max(10000, +o.iter || ITER)), t: +o.t }) : null;
  const load = () => { try { state = clean(JSON.parse(lget(LS) || 'null')); } catch (e) { state = null; } };
  const save = () => lset(LS, state ? JSON.stringify(state) : null);
  const isSet = () => !!(state && !state.off && state.hash);
  const afterMin = () => { const v = lget(LA); return v == null ? 1 : +v; };   // -1 = only when the app is closed
  async function derive(pw, salt, iter) {
    const k = await subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return b64(new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, k, 256)));
  }
  async function verify(pw) { if (!isSet()) return true; try { return (await derive(pw, unb64(state.salt), state.iter || ITER)) === state.hash; } catch (e) { return false; } }
  const unlocked = () => sget(SS) === '1';
  const emit = () => listeners.forEach(cb => { try { cb(exportState()); } catch (e) { console.warn(e); } });
  function exportState() { return state ? Object.assign({}, state) : null; }

  /* ---------- look ---------- */
  const CSS = `
html[data-olwlock]{overflow:hidden!important}
html[data-olwlock] body{visibility:hidden!important}
#olwLock,#olwLockSet{position:fixed;inset:0;z-index:2147483000;visibility:visible!important;display:grid;place-items:center;padding:18px;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#122e59;box-sizing:border-box}
#olwLock{background:radial-gradient(circle at 18% 8%,#d9e1f9 0,transparent 52%),radial-gradient(circle at 88% 92%,#d3e2f5 0,transparent 52%),#eef2fb}
#olwLockSet{background:#2a123a80;backdrop-filter:blur(3px)}
.olk-card{width:min(100%,360px);max-height:92vh;overflow:auto;background:#fffffff2;border-radius:26px;box-shadow:0 12px 44px #a77cc54d;padding:26px 22px 20px;text-align:center;box-sizing:border-box}
.olk-heart{font-size:50px;line-height:1;color:#5b8cd0;display:block}
.olk-card h2{margin:8px 0 2px;font-family:"Cormorant Garamond",Georgia,serif;font-size:1.9rem;font-weight:700}
.olk-card h3{margin:0 0 6px;font-family:"Cormorant Garamond",Georgia,serif;font-size:1.5rem}
.olk-card p{margin:6px 0;color:#4b6688;font-size:.9rem;line-height:1.45}
.olk-card input,.olk-card select{width:100%;box-sizing:border-box;margin-top:10px;padding:13px 14px;border:1.5px solid #cdddf0;border-radius:14px;font-size:1rem;background:#fff;color:#152d50;outline:none;font-family:inherit}
.olk-card input:focus,.olk-card select:focus{border-color:#5b8cd0;box-shadow:0 0 0 3px #a35bd02e}
.olk-card button{width:100%;margin-top:12px;padding:13px 14px;border:0;border-radius:14px;font-size:1rem;font-weight:600;font-family:inherit;color:#fff;background:linear-gradient(135deg,#6f9bd8,#5b8dc9)}
.olk-card button.ghost{background:#ecf1f7;color:#3a5c85}
.olk-card button.danger{background:#fbe3e3;color:#b3261e}
.olk-card button:disabled{opacity:.55}
.olk-card .alt{background:none;color:#5f80a6;font-size:.85rem;text-decoration:underline;font-weight:500;margin-top:10px;padding:6px}
.olk-card .err{color:#c0392b;font-size:.86rem;min-height:1.1em;margin-top:8px}
.olk-card .ok{color:#2f8f4e;font-size:.86rem;margin-top:8px}
.olk-card .sec{margin-top:16px;padding-top:12px;border-top:1px solid #dfe9f6;text-align:left}
.olk-card .sec b{font-size:.9rem}
.olk-card .sec label{display:block;font-size:.8rem;color:#5f80a6;margin-top:10px}
@keyframes olkshake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.olk-shake{animation:olkshake .35s}`;
  function injectCss() { if (document.getElementById('olwLockCss')) return; const s = document.createElement('style'); s.id = 'olwLockCss'; s.textContent = CSS; (document.head || root).append(s); }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function field(type, ph, ac) { const i = el('input'); i.type = type; i.placeholder = ph; i.autocomplete = ac || 'off'; i.setAttribute('aria-label', ph); return i; }

  /* ---------- lock screen ---------- */
  function needsLock() { return isSet() && !unlocked(); }
  function showLock() {
    injectCss(); root.setAttribute('data-olwlock', '1'); if (overlay && overlay.isConnected) return;
    overlay = el('div'); overlay.id = 'olwLock'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    const card = el('form', 'olk-card'); card.noValidate = true;
    const pw = field('password', 'Password', 'current-password'), go = el('button', '', 'Unlock'); go.type = 'submit';
    const err = el('div', 'err'), forgot = el('button', 'alt', 'Forgot password?'); forgot.type = 'button';
    card.append(el('span', 'olk-heart', '★'), el('h2', '', 'Bhai Log'), el('p', '', 'Enter the password to open.'), pw, err, go, forgot);
    overlay.append(card); root.append(overlay); setTimeout(() => { try { pw.focus(); } catch (e) { } }, 60);
    card.onsubmit = async e => {
      e.preventDefault(); const wait = (+sget(SF + '_until', 0)) - Date.now(); if (wait > 0) { err.textContent = 'Too many tries. Wait ' + Math.ceil(wait / 1000) + ' seconds.'; return; }
      go.disabled = true; const ok = await verify(pw.value); go.disabled = false;
      if (ok) { sset(SF, null); sset(SF + '_until', null); unlock(); return; }
      const n = (+sget(SF, 0)) + 1; sset(SF, String(n)); if (n >= 5) { sset(SF, '0'); sset(SF + '_until', String(Date.now() + 30000)); err.textContent = 'Too many tries. Wait 30 seconds.'; } else err.textContent = 'Wrong password. Try again.';
      pw.value = ''; card.classList.remove('olk-shake'); void card.offsetWidth; card.classList.add('olk-shake'); pw.focus();
    };
    forgot.onclick = async () => {
      if (typeof api.onForgot !== 'function') { err.textContent = 'To reset it, open the Chat app (friendsapp.html) and tap "Forgot password?".'; return; }
      err.textContent = 'Checking your Google account...'; let ok = false; try { ok = await api.onForgot(); } catch (e) { ok = false; }
      if (ok) { removePassword(); unlock(); setTimeout(() => api.openSettings(), 200); } else err.textContent = 'Could not confirm your Google account.';
    };
  }
  function unlock() { sset(SS, '1'); sset(SA, null); root.removeAttribute('data-olwlock'); if (overlay) { overlay.remove(); overlay = null; } }
  function lockNow() { if (!isSet()) return false; sset(SS, null); showLock(); return true; }

  /* ---------- set / change / remove ---------- */
  async function setPassword(pw) {
    if (!subtle) throw new Error('This browser cannot protect with a password here (needs https).');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    state = { salt: b64(salt), hash: await derive(pw, salt, ITER), iter: ITER, t: Date.now() }; save(); sset(SS, '1'); emit();
  }
  function removePassword() { state = { off: true, t: Date.now() }; save(); emit(); }
  function applyRemote(r) {
    r = clean(r); if (!r) return false; const mine = state ? state.t : 0; if (r.t <= mine) return false;
    state = r; save();
    if (isSet()) { sset(SS, null); showLock(); } else unlock();   // the other phone changed it: ask again with the new one
    return true;
  }

  /* ---------- settings window ---------- */
  function closeSettings() { if (settingsBox) { settingsBox.remove(); settingsBox = null; } }
  function openSettings() {
    injectCss(); closeSettings();
    settingsBox = el('div'); settingsBox.id = 'olwLockSet'; settingsBox.onclick = e => { if (e.target === settingsBox) closeSettings(); };
    const card = el('div', 'olk-card'); settingsBox.append(card);
    const msg = el('div', 'err'), say = (t, good) => { msg.className = good ? 'ok' : 'err'; msg.textContent = t || ''; };
    const close = el('button', 'ghost', 'Close'); close.type = 'button'; close.onclick = closeSettings;
    card.append(el('span', 'olk-heart', '🔒'));
    if (!subtle) { card.append(el('h3', '', 'Password lock'), el('p', '', 'This browser cannot use the lock here. Open the site with https://.'), close); root.append(settingsBox); return; }
    if (!isSet()) {
      const a = field('password', 'New password (4+ characters)', 'new-password'), b = field('password', 'Type it again', 'new-password'), save1 = el('button', '', 'Set password'); save1.type = 'button';
      card.append(el('h3', '', 'Set a password'), el('p', '', 'Every page of Bhai Log will ask for it. It stays on this phone only.'), a, b, msg, save1, close);
      save1.onclick = async () => { if (a.value.length < 4) return say('Use at least 4 characters.'); if (a.value !== b.value) return say('The two passwords are different.'); save1.disabled = true; try { await setPassword(a.value); closeSettings(); openSettings(); setTimeout(() => say('Password is ON ★', true), 30); } catch (e) { say(e.message || 'Could not set the password.'); } save1.disabled = false; };
    } else {
      card.append(el('h3', '', 'Password lock is ON'), el('p', '', 'Pages ask for the password when they are opened.'));
      const sel = el('select'); [['0', 'Every time I leave the app'], ['1', 'After 1 minute away'], ['5', 'After 5 minutes away'], ['30', 'After 30 minutes away'], ['-1', 'Only when the app is closed']].forEach(([v, l]) => { const o = el('option', '', l); o.value = v; if (+v === afterMin()) o.selected = true; sel.append(o); }); sel.onchange = () => lset(LA, sel.value);
      const s0 = el('div', 'sec'); s0.append(el('b', '', 'Lock again'), sel);
      const cur = field('password', 'Current password', 'current-password'), n1 = field('password', 'New password', 'new-password'), n2 = field('password', 'New password again', 'new-password'), chg = el('button', '', 'Change password'); chg.type = 'button';
      const s1 = el('div', 'sec'); s1.append(el('b', '', 'Change password'), cur, n1, n2, chg);
      const cur2 = field('password', 'Current password', 'current-password'), rem = el('button', 'danger', 'Remove password'); rem.type = 'button';
      const s2 = el('div', 'sec'); s2.append(el('b', '', 'Remove password'), cur2, rem);
      const lk = el('button', 'ghost', 'Lock now'); lk.type = 'button'; lk.onclick = () => { closeSettings(); lockNow(); };
      card.append(s0, s1, s2, msg, lk, close);
      chg.onclick = async () => { if (!(await verify(cur.value))) return say('Current password is wrong.'); if (n1.value.length < 4) return say('Use at least 4 characters.'); if (n1.value !== n2.value) return say('The two new passwords are different.'); chg.disabled = true; try { await setPassword(n1.value); cur.value = n1.value = n2.value = ''; say('Password changed ★', true); } catch (e) { say(e.message || 'Could not change it.'); } chg.disabled = false; };
      rem.onclick = async () => { if (!(await verify(cur2.value))) return say('Current password is wrong.'); removePassword(); closeSettings(); openSettings(); setTimeout(() => say('Password removed.', true), 30); };
    }
    root.append(settingsBox);
  }

  /* ---------- auto-lock when the app was in the background ---------- */
  document.addEventListener('visibilitychange', () => {
    if (!isSet()) return;
    if (document.hidden) { sset(SA, String(Date.now())); return; }
    const a = +sget(SA, 0), min = afterMin(); sset(SA, null);
    if (unlocked() && a && min >= 0 && Date.now() - a >= min * 60000) lockNow();
  });
  window.addEventListener('pageshow', e => { load(); if (e.persisted && needsLock()) showLock(); });
  window.addEventListener('storage', e => { if (e.key === LS) { load(); if (needsLock()) showLock(); else if (!isSet()) unlock(); } });

  const api = window.OLWLock = {
    isSet, lockNow, openSettings, exportState, applyRemote, onForgot: null,
    onChange(cb) { listeners.push(cb); },
    get unlocked() { return !isSet() || unlocked(); }
  };

  /* ---------- go: decide before anything is drawn ---------- */
  load();
  if (needsLock()) { injectCss(); root.setAttribute('data-olwlock', '1'); (document.body ? Promise.resolve() : new Promise(r => document.addEventListener('DOMContentLoaded', r))).then(showLock); showLock(); }
})();
