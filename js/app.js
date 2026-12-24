'use strict';
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
/** Both languages are always in the page; CSS shows the active one. */
const t = (th, en) => `<span class="th">${th}</span><span class="en">${en}</span>`;

/* ---------- Language ---------- */
const TITLES = {
  th: 'นนธวัช ธรรมวิเศษ | โปรแกรมเมอร์ PHP / SQL Server',
  en: 'Nonthawat Thamwiset | PHP / SQL Server programmer',
};
function setLang(lang) {
  root.lang = lang;
  root.dataset.lang = lang;
  document.title = TITLES[lang];
}
$('lang').addEventListener('click', () => {
  const next = root.dataset.lang === 'th' ? 'en' : 'th';
  setLang(next);
  try { localStorage.setItem('lang', next); } catch (e) { /* storage blocked: the choice lasts for this visit */ }
  // Keep a shared ?lang= link in step with the choice, so a reload does not undo it.
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
  }
});
setLang(root.dataset.lang);

/* ---------- Tabs ---------- */
const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
function selectTab(tab) {
  tabs.forEach((x) => {
    const on = x === tab;
    x.setAttribute('aria-selected', String(on));
    x.tabIndex = on ? 0 : -1;
    $(x.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

/* ---------- Playable game ---------- */
// The game (about 1.6 MB) loads only when asked for. Phones open it on its own page, where there is room for touch controls.
$('play-start').addEventListener('click', (e) => {
  if (matchMedia('(pointer: coarse)').matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const frame = document.createElement('iframe');
  frame.src = 'games/island/';
  frame.title = 'Island of a Million Years';
  frame.allow = 'fullscreen';
  frame.addEventListener('load', () => frame.contentWindow.focus());
  $('stage').append(frame);
  $('stage').classList.add('on');
  $('play-stop').hidden = false;
});
$('play-stop').addEventListener('click', () => {
  $('stage').querySelector('iframe')?.remove();
  $('stage').classList.remove('on');
  $('play-stop').hidden = true;
  $('play-start').focus();
});
// Scrolled away = paused.
new IntersectionObserver(([entry]) => {
  const loop = $('stage').querySelector('iframe')?.contentWindow?.__game?.loop;
  if (loop) loop[entry.isIntersecting ? 'wake' : 'sleep']();
}, { threshold: 0.05 }).observe($('stage'));

/* ---------- Thai encoding ---------- */
/** TIS-620 stores U+0E01..U+0E5B at 0xA1..0xFB, one byte each. Returns null if a character has no byte. */
function toTis620(text) {
  const out = [];
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if (c < 0x80) out.push(c);
    else if ((c >= 0x0e01 && c <= 0x0e3a) || (c >= 0x0e3f && c <= 0x0e5b)) out.push(c - 0x0e01 + 0xa1);
    else return null;
  }
  return Uint8Array.from(out);
}
function showEncoding() {
  const text = $('enc-in').value;
  const utf8 = new TextEncoder().encode(text);
  const tis = toTis620(text);
  $('enc-a').textContent = new TextDecoder('windows-874').decode(utf8);
  if (tis) {
    $('enc-b').textContent = new TextDecoder('utf-8').decode(tis);
    $('enc-c').innerHTML = t(`TIS-620 ${tis.length} ไบต์, UTF-8 ${utf8.length} ไบต์`, `TIS-620 ${tis.length} bytes, UTF-8 ${utf8.length} bytes`);
  } else {
    $('enc-b').innerHTML = t('มีตัวอักษรที่ TIS-620 เก็บไม่ได้', 'TIS-620 cannot store one of these characters');
    $('enc-c').innerHTML = t(`UTF-8 ${utf8.length} ไบต์`, `UTF-8 ${utf8.length} bytes`);
  }
}
$('enc-in').addEventListener('input', showEncoding);
showEncoding();
