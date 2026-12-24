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

/* ---------- Graduation request demo ----------
   A small state machine: an office passes the request on or sends it back.
   After a correction, the request returns to the office that sent it back. */
const STEPS = [
  t('ยื่นคำร้อง', 'Submit'),
  t('ตรวจประวัติ', 'Records'),
  t('ตรวจเกณฑ์', 'Criteria'),
  t('อนุมัติ', 'Approval'),
];
const DONE = STEPS.length;
let req;

const reset = () => { req = { step: 0, returnTo: null, bookReturned: false, log: [] }; };
const record = (th, en) => req.log.push(t(th, en));

const ACTIONS = {
  submit() {
    record('นักศึกษายื่นคำร้อง', 'Student submitted the request');
    req.step = 1;
  },
  records() {
    record('งานทะเบียนตรวจประวัติผ่าน', 'Registrar passed the student record');
    req.step = 2;
  },
  sendBack() {
    record('ขั้นตรวจเกณฑ์ส่งกลับ: ค้างหนังสือหอสมุด', 'Criteria check sent it back: library book overdue');
    req.returnTo = req.step;
    req.step = 0;
  },
  resubmit() {
    req.bookReturned = true;
    record('นักศึกษาคืนหนังสือแล้วยื่นใหม่', 'Student returned the book and resubmitted');
    req.step = req.returnTo;
    req.returnTo = null;
  },
  criteria() {
    if (!req.bookReturned) return;
    record('ผ่านเกณฑ์ครบทุกข้อ', 'All criteria met');
    req.step = 3;
  },
  rollback() {
    record('ผู้อนุมัติย้อนกลับไปขั้นตรวจเกณฑ์', 'Approver moved it back to criteria');
    req.step = 2;
  },
  approve() {
    record('อนุมัติสำเร็จการศึกษา', 'Graduation approved');
    req.step = DONE;
  },
  restart: reset,
};

const btn = (action, label, cls = '', disabled = false) =>
  `<button type="button" data-do="${action}" class="${cls}"${disabled ? ' disabled' : ''}>${label}</button>`;

function taskView() {
  if (req.step === 0 && req.returnTo !== null) {
    return `<h3>${t('คุณเป็นนักศึกษา คำร้องถูกส่งกลับ', 'You are the student. It was sent back.')}</h3>
      <p>${t('ค้างหนังสือหอสมุด 1 เล่ม คืนแล้วยื่นใหม่ คำร้องจะกลับไปขั้นที่ส่งมา ไม่ต้องเริ่มใหม่',
        'One library book is overdue. Return it and resubmit. The request goes back to the step that returned it, not to the start.')}</p>
      <div class="task-btns">${btn('resubmit', t('คืนหนังสือและยื่นใหม่', 'Return book and resubmit'), 'go')}</div>`;
  }
  switch (req.step) {
    case 0:
      return `<h3>${t('คุณเป็นนักศึกษา', 'You are the student')}</h3>
        <p>${t('ยื่นคำร้อง แล้วลองสวมบทเจ้าหน้าที่ทีละขั้น', 'Submit the request, then play each office in turn.')}</p>
        <div class="task-btns">${btn('submit', t('ยื่นคำร้อง', 'Submit request'), 'go')}</div>`;
    case 1:
      return `<h3>${t('คุณเป็นงานทะเบียน', 'You are the registrar')}</h3>
        <p>${t('ชื่อ วันเกิด และวุฒิเดิมตรงกับหลักฐาน', 'Name, date of birth and prior education match the evidence.')}</p>
        <div class="task-btns">${btn('records', t('ประวัติถูกต้อง', 'Pass record'), 'go')}</div>`;
    case 2: {
      const ok = req.bookReturned;
      return `<h3>${t('ระบบตรวจเกณฑ์จบให้', 'The system checks the criteria')}</h3>
        <ul class="checks">
          <li><span>${t('หน่วยกิต 132 จาก 130', 'Credits: 132 of 130')}</span><b>${t('ผ่าน', 'Met')}</b></li>
          <li><span>${t('เกรดเฉลี่ย 3.12 ขั้นต่ำ 2.00', 'GPA: 3.12, minimum 2.00')}</span><b>${t('ผ่าน', 'Met')}</b></li>
          <li class="${ok ? '' : 'bad'}"><span>${t('หนังสือค้างหอสมุด', 'Overdue library books')}</span><b>${ok ? t('ไม่มี', 'None') : t('ค้าง 1 เล่ม', '1 overdue')}</b></li>
        </ul>
        <div class="task-btns">${btn('criteria', t('ผ่านเกณฑ์', 'Pass criteria'), 'go', !ok)}${ok ? '' : btn('sendBack', t('ส่งกลับแก้ไข', 'Send back'))}</div>`;
    }
    case 3:
      return `<h3>${t('คุณเป็นผู้อนุมัติ', 'You are the approver')}</h3>
        <p>${t('ผ่านครบทุกขั้นแล้ว เปิดประวัติด้านล่างดูได้ว่าเกิดอะไรขึ้นบ้าง', 'Every step has passed. Open the history below to see what happened.')}</p>
        <div class="task-btns">${btn('approve', t('อนุมัติ', 'Approve'), 'go')}${btn('rollback', t('ย้อนขั้นตอน', 'Move back a step'))}</div>`;
    default:
      return `<h3>${t('คำร้องเสร็จสมบูรณ์', 'The request is complete')}</h3>
        <p>${t('ทุกการกดถูกเก็บไว้ในประวัติแล้ว', 'Every action you took is in the history.')}</p>
        <div class="task-btns">${btn('restart', t('เริ่มใหม่', 'Start again'))}</div>`;
  }
}

function render() {
  $('steps').innerHTML = STEPS.map((label, i) => {
    const cls = i < req.step ? 'done' : i === req.step ? 'now' : '';
    return `<li class="${cls}"${cls === 'now' ? ' aria-current="step"' : ''}>${label}</li>`;
  }).join('');
  $('task').innerHTML = taskView();
  $('stamp').hidden = req.step !== DONE;
  $('log').innerHTML = req.log.map((x) => `<li>${x}</li>`).join('');
  $('log-n').textContent = req.log.length;
}

$('task').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-do]');
  if (!b || b.disabled) return;
  ACTIONS[b.dataset.do]();
  render();
  // The pressed button is gone after a render; hand focus to the next one.
  const next = $('task').querySelector('button:not(:disabled)');
  if (next) next.focus({ preventScroll: true });
});
reset();
render();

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
