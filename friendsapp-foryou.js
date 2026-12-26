/* ===== Friends Zone - Chat app: FOR YOU =====
   This is the ONLY file you need to change to add new things to the chat app.
   (Styles for new things go in friendsapp-foryou.css.)  Upload both files again after a change.

   What you can add here (all through the small "ChatApp" helper):

   1) STICKER PACKS          ChatApp.addStickerPack({ id, name, icon, items: [ { e:'emoji', t:'caption', c1:'#colour', c2:'#colour' } ] })
                             They appear as new tabs in the emoji / sticker keyboard.
   2) FEATURES (cards in the For You menu)
                             ChatApp.addFeature({ id, icon, title, desc, render(box, app) { ... } })
                             render() fills a panel. Or use open(app) to do something directly.
   3) EVENTS                 ChatApp.on('message', m => ...)   a new message arrived from the other person
                             ChatApp.on('send', m => ...)      I sent a message
                             ChatApp.on('ready', () => ...)    the app has started
   4) HELPERS                app.sendText('hi')  app.sendSticker({e,t,c1,c2})  app.toast('text')  app.ask('Title','Text','Yes') -> true/false
                             app.me / app.peer ('owner' | 'partner')   app.name(role)   app.signedIn
                             app.space()  -> Firestore doc for your shared space (null when signed out), to save shared data
                             app.store.get(key, default) / app.store.set(key, value)  -> saved on this phone
                             app.h('div', {class:'x', text:'hello'}, child1, child2)  -> builds HTML elements
                             app.panel('Title', (box, app) => { ... }, { back: fn })  -> opens a panel
   Colours must be 6-digit like #ff7aa2. Captions: up to 40 characters, no  |  [  ]  characters.
*/
(() => {
  'use strict';
  const app = window.ChatApp; if (!app) return;

  /* ---------- sticker packs ---------- */
  app.addStickerPack({ id: 'buddy', name: 'Dosti', icon: '🤝', items: [
    { e: '🤝', t: 'Dosti zindabad', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '✋', t: 'High five', c1: '#ffe08a', c2: '#f59f00' },
    { e: '👊', t: 'Bro fist', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '🫂', t: 'Group hug', c1: '#ffc9a3', c2: '#f76707' },
    { e: '😎', t: 'Legend', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '🏆', t: 'Champion', c1: '#d0d7ff', c2: '#4c5fd5' },
    { e: '💯', t: 'Pakka', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '🔥', t: 'Full fire', c1: '#ffe08a', c2: '#f59f00' },
    { e: '👑', t: 'King', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '🙌', t: 'Shabash', c1: '#ffc9a3', c2: '#f76707' },
    { e: '🎂', t: 'Happy birthday', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '🎉', t: 'Congrats!', c1: '#d0d7ff', c2: '#4c5fd5' },
    { e: '🍀', t: 'All the best', c1: '#8fd0ff', c2: '#2563eb' }
  ] });
  app.addStickerPack({ id: 'plan', name: 'Plans', icon: '🛵', items: [
    { e: '☕', t: 'Chai time', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '🍕', t: 'Pizza party', c1: '#ffe08a', c2: '#f59f00' },
    { e: '🏏', t: 'Cricket?', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '🎮', t: 'Game on', c1: '#ffc9a3', c2: '#f76707' },
    { e: '🎬', t: 'Movie night', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '🛵', t: 'Chalo', c1: '#d0d7ff', c2: '#4c5fd5' },
    { e: '📍', t: 'Kahan ho?', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '⏰', t: 'Jaldi aao', c1: '#ffe08a', c2: '#f59f00' },
    { e: '📞', t: 'Call kar', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '💸', t: 'Treat do', c1: '#ffc9a3', c2: '#f76707' },
    { e: '📚', t: 'Padhai karo', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '😴', t: 'So raha hon', c1: '#d0d7ff', c2: '#4c5fd5' },
    { e: '🌅', t: 'Good morning', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '🌙', t: 'Good night', c1: '#ffe08a', c2: '#f59f00' }
  ] });
  app.addStickerPack({ id: 'mood', name: 'Masti', icon: '😜', items: [
    { e: '😂', t: 'Hahaha', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '🤣', t: 'Mar gaya', c1: '#ffe08a', c2: '#f59f00' },
    { e: '🙄', t: 'Acha ji', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '🤨', t: 'Sach mein?', c1: '#ffc9a3', c2: '#f76707' },
    { e: '😤', t: 'Hmph!', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '😡', t: 'Gussa', c1: '#d0d7ff', c2: '#4c5fd5' },
    { e: '😢', t: 'Sad', c1: '#8fd0ff', c2: '#2563eb' },
    { e: '🙏', t: 'Sorry yaar', c1: '#ffe08a', c2: '#f59f00' },
    { e: '🤩', t: 'Wow!', c1: '#a7f3d0', c2: '#0f9d76' },
    { e: '🫣', t: 'Oops', c1: '#ffc9a3', c2: '#f76707' },
    { e: '🤡', t: 'Joker', c1: '#c5f6fa', c2: '#0c8599' },
    { e: '💀', t: 'Dead', c1: '#d0d7ff', c2: '#4c5fd5' }
  ] });

  /* ---------- picture stickers: sheets of equal square cells, transparent background ---------- */
  app.addStickerPack({ id: 'pals', name: 'Friends', icon: '👬', kind: 'image', src: 'friendsapp-stk-pals.webp', cols: 4, rows: 4, count: 16,
    names: ['Yaar!', 'Best friends', 'High five!', 'Chai peeni hai?', 'Party time', 'Game on!', 'Hahaha', 'Kahan ho?', 'Chalo ghoomne', 'Sorry yaar', 'Thanks buddy', 'Good morning', 'Good night', 'Happy birthday', 'Bro, serious?', 'Miss you guys'] });
  app.addStickerPack({ id: 'pets', name: 'Cute pals', icon: '🐼', kind: 'image', src: 'friendsapp-stk-pets.webp', cols: 4, rows: 3, count: 12,
    names: ['Hello!', 'Bhook lagi', 'So jao', 'Kya scene hai?', 'Gussa hoon', 'Yay!', 'Chill kar', 'Jaldi aao', 'OK boss', 'Padhai time', 'All the best', 'Bye bye'] });

  /* ---------- feature: quick lines (tap to send) ---------- */
  const LINES = {
    'Roman Urdu': ['Oye yaar, kahan ho?', 'Chai pe milte hain ☕', 'Aaj ka kya scene hai?', 'Jaldi reply kar!', 'Tu best hai yaar', 'Koi tension ho to batana, main hoon'],
    'English': ['What is up, buddy?', 'Are you free this weekend?', 'You are a legend', 'Call me when you can', 'Good morning ☀️', 'Good night, see you tomorrow 🌙']
  };
  app.addFeature({
    id: 'quick-lines', icon: '💬', title: 'Quick lines', desc: 'Tap a line to send it',
    render(box, a) {
      const out = [];
      Object.keys(LINES).forEach(group => {
        out.push(a.h('p', { class: 'hint', text: group }));
        LINES[group].forEach(t => out.push(a.h('button', { type: 'button', class: 'fy-card', onclick: () => { a.sendText(t); a.closePanel(); a.toast('Sent ★'); } }, a.h('span', { class: 'fy-tx' }, a.h('b', { text: t })))));
      });
      return out;
    }
  });
})();
