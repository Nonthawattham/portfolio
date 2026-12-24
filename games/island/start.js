/* Copyright (c) 2026 Nonthawat Thamwiset. All rights reserved. See LICENSE.
   Runs before the game: gives the demo its own save, skips to the animal choice for new players,
   and adds touch controls that press the game's own keys. */
(() => {
  const q = new URLSearchParams(location.search);
  if (!q.get('save')) q.set('save', 'portfolio');
  const id = (kind) => `island-${kind}:${q.get('save')}`;
  let store = null;
  try { store = window.localStorage; store.getItem('x'); } catch { store = null; }
  if (!q.get('open') && !store?.getItem(id('family'))) q.set('open', 'species');
  history.replaceState(null, '', `?${q}`);

  // The copyright line shows on the loading screen and menus, not over the island.
  setInterval(() => {
    const g = window.__game;
    document.documentElement.classList.toggle('playing', !!g?.isBooted && g.scene.isActive('Game'));
  }, 300);

  if (!matchMedia('(pointer: coarse)').matches) return;
  document.documentElement.classList.add('touch');
  // Attacks are mouse buttons by default. On touch they move to J and K so the on-screen buttons can press them.
  try {
    const s = JSON.parse(store.getItem(id('settings')) || '{}');
    if (!s.keys) {
      const keys = { up: 87, left: 65, down: 83, right: 68, run: 16, eat: 69, quick: 74, heavy: 75, special: 32, call: 81, sniff: 67, rest: 82, nest: 70, heir: 71, map: 77, growth: 9 };
      store.setItem(id('settings'), JSON.stringify({ v: 1, ...s, size: s.size ?? 2, keys }));
    }
  } catch { /* no storage: movement and the special attack still work */ }

  const $ = (n) => document.getElementById(n);
  const held = new Set();
  function key(code, on) {
    if (on === held.has(code)) return;
    if (on) held.add(code); else held.delete(code);
    const e = new Event(on ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'keyCode', { value: code });
    window.dispatchEvent(e);
  }

  const stick = $('stick');
  function steer(e) {
    const r = stick.getBoundingClientRect();
    let x = e.clientX - r.left - r.width / 2;
    let y = e.clientY - r.top - r.height / 2;
    const far = Math.hypot(x, y);
    const max = r.width / 2;
    if (far > max) { x *= max / far; y *= max / far; }
    $('knob').style.transform = `translate(${x}px, ${y}px)`;
    const side = (v) => far > 14 && v > Math.min(far, max) * 0.38;
    key(39, side(x)); key(37, side(-x)); key(40, side(y)); key(38, side(-y));
    key(16, far > max * 0.8); // pushed to the edge = run
  }
  const stop = () => { [37, 38, 39, 40, 16].forEach((c) => key(c, false)); $('knob').style.transform = ''; };
  stick.addEventListener('pointerdown', (e) => { stick.setPointerCapture(e.pointerId); steer(e); });
  stick.addEventListener('pointermove', (e) => { if (stick.hasPointerCapture(e.pointerId)) steer(e); });
  stick.addEventListener('lostpointercapture', stop);

  const buttons = [...document.querySelectorAll('#pad button')];
  const letGo = (b) => { b.classList.remove('held'); key(Number(b.dataset.key), false); };
  buttons.forEach((b) => {
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); b.classList.add('held'); key(Number(b.dataset.key), true); });
    b.addEventListener('lostpointercapture', () => letGo(b));
  });
  const releaseAll = () => { stop(); buttons.forEach(letGo); };
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', releaseAll);

  // The pad belongs to the island itself, not to the menus or the death screen.
  setInterval(() => {
    const g = window.__game;
    const on = !!g?.isBooted && g.scene.isActive('Game') && !g.scene.getScene('Hud')?.deathShown;
    if (on === $('pad').classList.contains('on')) return;
    if (!on) releaseAll();
    $('pad').classList.toggle('on', on);
  }, 200);
})();
