'use strict';
/* Module explorer: three systems, one drawn sample screen per module.
   Everything here was written for this site. No client names, code, screens or data. */
(() => {
  const x = (th, en = th) => ({ th, en });
  const ok = (th, en) => ({ th, en, tone: 'good' });
  const bad = (th, en) => ({ th, en, tone: 'bad' });

  const SYSTEMS = [
    {
      color: 'blue',
      name: x('ระบบบริการการศึกษา', 'Student information system'),
      org: x('มหาวิทยาลัยรัฐ', 'Public university'),
      modules: [
        {
          name: x('กองทุนกู้ยืม', 'Student loans'),
          text: x('ทำรายงานให้การเงินดูว่าผู้กู้แต่ละคนชำระค่าเทอมแล้วหรือยัง และแยกบิลที่ยังค้างจริงออกจากบิลที่ไม่ต้องตาม',
            'I built a finance report showing whether each borrower\'s tuition is paid, and separated bills that are truly outstanding from those that need no follow-up.'),
          head: [x('ผู้กู้', 'Borrower'), x('ค่าเทอม', 'Tuition'), x('สถานะ', 'Status')],
          rows: [
            [x('นักศึกษา ก', 'Student A'), x('12,000'), ok('ชำระแล้ว', 'Paid')],
            [x('นักศึกษา ข', 'Student B'), x('12,000'), bad('ค้างชำระ', 'Outstanding')],
            [x('นักศึกษา ค', 'Student C'), x('9,500'), ok('ชำระแล้ว', 'Paid')],
          ],
        },
        {
          name: x('พันธะหอสมุด', 'Library clearance'),
          text: x('นักศึกษาที่ค้างหนังสือหรือค่าปรับยังจบไม่ได้ เจ้าหน้าที่หอสมุดตรวจและปลดพันธะในระบบ แล้วผลไปขึ้นที่หน้าตรวจเกณฑ์จบ',
            'Students with overdue books or fines cannot graduate yet. Library staff review and clear them here, and the result shows up in the graduation check.'),
          head: [x('นักศึกษา', 'Student'), x('รายการค้าง', 'Items owed'), x('พันธะ', 'Clearance')],
          rows: [
            [x('นักศึกษา ก', 'Student A'), x('ไม่มี', 'None'), ok('ผ่าน', 'Clear')],
            [x('นักศึกษา ข', 'Student B'), x('หนังสือ 1 เล่ม', '1 book'), bad('ยังไม่ผ่าน', 'Not clear')],
            [x('นักศึกษา ค', 'Student C'), x('ค่าปรับ 40 บาท', '40 baht fine'), bad('ยังไม่ผ่าน', 'Not clear')],
          ],
        },
        {
          name: x('ประกันอุบัติเหตุ', 'Accident insurance'),
          text: x('ทำโมดูลใหม่ตามข้อกำหนด ให้นักศึกษาแจ้งอุบัติเหตุและเจ้าหน้าที่ติดตามเรื่องได้ ตอนนี้ทดสอบครบบนเครื่องทดสอบแล้ว ยังไม่เปิดใช้จริง',
            'A new module built to the project requirements. Students report an accident and staff follow the case. It is fully tested on staging and not live yet.'),
          head: [x('เรื่อง', 'Case'), x('อยู่ที่', 'With'), x('สถานะ', 'Status')],
          rows: [
            [x('หกล้มในสนามกีฬา', 'Fall on the sports field'), x('เจ้าหน้าที่', 'Staff'), ok('รับเรื่องแล้ว', 'Received')],
            [x('รถจักรยานยนต์ล้ม', 'Motorcycle fall'), x('นักศึกษา', 'Student'), bad('รอเอกสาร', 'Needs documents')],
          ],
        },
        {
          name: x('แดชบอร์ดผู้บริหาร', 'Executive dashboard'),
          text: x('แก้ตัวเลขแต่ละหน้าที่ไม่ตรงกันให้นับจากสถานะเดียวกัน บอกที่มาของตัวเลขบนหน้าจอ และเก็บข้อมูลไว้ดูย้อนหลัง',
            'Pages disagreed on the same number, so I made them count from one status, labelled where each figure comes from, and stored snapshots for looking back.'),
          unit: x('จำนวนนักศึกษาแยกตามชั้นปี', 'Students by year'),
          bars: [[x('ปี 1', 'Year 1'), 420], [x('ปี 2', 'Year 2'), 380], [x('ปี 3', 'Year 3'), 355], [x('ปี 4', 'Year 4'), 340]],
        },
      ],
    },
    {
      color: 'pink',
      name: x('ระบบการเรียนแพทย์', 'Medical education system'),
      org: x('คณะแพทยศาสตร์', 'Faculty of medicine'),
      modules: [
        {
          name: x('แบบประเมิน', 'Evaluations'),
          text: x('ดูแลแบบประเมินรายวิชาและอาจารย์ รวมถึงแก้ความคิดเห็นภาษาไทยที่หายตอนส่งข้อมูลข้ามระบบที่ใช้รหัสอักษรคนละแบบ',
            'I look after course and teacher evaluations. One fix stopped Thai comments being lost between two systems with different text encodings.'),
          head: [x('หัวข้อ', 'Item'), x('คะแนนเฉลี่ย', 'Average'), x('ความคิดเห็น', 'Comments')],
          rows: [
            [x('เนื้อหาวิชา', 'Course content'), x('4.52'), x('12')],
            [x('การสอน', 'Teaching'), x('4.61'), x('18')],
            [x('สิ่งอำนวยความสะดวก', 'Facilities'), x('4.10'), x('7')],
          ],
        },
        {
          name: x('คะแนนและเกรด', 'Scores and grades'),
          text: x('แก้การตัดสินผลให้ถูกทั้งเกรดตัวอักษร เกรดผ่านหรือไม่ผ่าน และรายวิชาที่ยังรอผล โดยหน้าเว็บกับไฟล์ Excel แสดงตรงกัน',
            'I fixed result logic for letter grades, pass/fail grades and courses still awaiting a result, and made the web page and the Excel export agree.'),
          head: [x('รายวิชา', 'Course'), x('เกรด', 'Grade'), x('ผล', 'Result')],
          rows: [
            [x('กายวิภาคศาสตร์', 'Anatomy'), x('B+'), ok('ผ่าน', 'Pass')],
            [x('ฝึกปฏิบัติ', 'Clinical practice'), x('S'), ok('ผ่าน', 'Pass')],
            [x('โครงงานวิจัย', 'Research project'), x('I'), x('รอผล', 'Pending')],
          ],
        },
        {
          name: x('สอบประมวลความรู้', 'Comprehensive exam'),
          text: x('แก้การนำเข้าผลสอบ การประกาศผล และรายงานคะแนนของการสอบหลายรูปแบบ เทียบกับเกณฑ์ผ่านของแต่ละส่วน',
            'I worked on importing results, publishing them, and score reports that compare several exam formats with the pass mark for each part.'),
          head: [x('ส่วนที่สอบ', 'Part'), x('คะแนน / เกณฑ์', 'Score / pass mark'), x('ผล', 'Result')],
          rows: [
            [x('ปรนัย (MCQ)', 'Multiple choice'), x('72 / 60'), ok('ผ่าน', 'Pass')],
            [x('อัตนัย (MEQ)', 'Written cases'), x('64 / 60'), ok('ผ่าน', 'Pass')],
            [x('ปฏิบัติ (OSCE)', 'Clinical stations'), x('55 / 58'), bad('ไม่ผ่าน', 'Fail')],
          ],
        },
        {
          name: x('รับสมัครนักศึกษา', 'Admissions'),
          text: x('ดูแลใบสมัคร แฟ้มผลงาน เอกสาร และจดหมายรับรอง และทำให้กรรมการต่างหลักสูตรเปิดอ่านใบสมัครที่ได้รับมอบหมายได้',
            'I look after applications, portfolios, documents and recommendation letters. I also let reviewers from another programme read the applications assigned to them.'),
          head: [x('ใบสมัคร', 'Application'), x('เอกสาร', 'Documents'), x('สถานะ', 'Status')],
          rows: [
            [x('ผู้สมัคร ก', 'Applicant A'), x('5 / 5'), ok('ครบ', 'Complete')],
            [x('ผู้สมัคร ข', 'Applicant B'), x('4 / 5'), bad('ขาดจดหมายรับรอง', 'Letter missing')],
          ],
        },
      ],
    },
    {
      color: 'yellow',
      name: x('ระบบเรียนออนไลน์', 'E-learning platform'),
      org: x('หน่วยงานภาครัฐ', 'Public-sector organisation'),
      modules: [
        {
          name: x('เข้าเรียนและติดตามผล', 'Lessons and progress'),
          text: x('ร่วมพัฒนาหน้าเข้าเรียนกับทีม แสดงบทเรียน ความคืบหน้า และแบบทดสอบ โดยหน้าเว็บคุยกับระบบหลังบ้านผ่าน API',
            'I worked with the team on the study page: lessons, progress and quizzes, with the site talking to the back end through an API.'),
          unit: x('ความคืบหน้าของผู้เรียน (%)', 'Learner progress (%)'),
          bars: [[x('บทที่ 1', 'Lesson 1'), 100], [x('บทที่ 2', 'Lesson 2'), 100], [x('บทที่ 3', 'Lesson 3'), 45], [x('แบบทดสอบ', 'Quiz'), 0]],
        },
        {
          name: x('แฟ้มผลงาน', 'Learner portfolio'),
          text: x('ทำหน้าให้ผู้เรียนอัปโหลดผลงานและรวมเกียรติบัตรไว้ที่เดียว',
            'A page where learners upload their work and keep their certificates in one place.'),
          head: [x('ผลงาน', 'Item'), x('ไฟล์', 'File'), x('ประเภท', 'Type')],
          rows: [
            [x('รายงานวิเคราะห์ข้อมูล', 'Data analysis report'), x('PDF'), x('ผลงาน', 'Work')],
            [x('การใช้ข้อมูลเบื้องต้น', 'Data basics'), x('PDF'), x('เกียรติบัตร', 'Certificate')],
          ],
        },
        {
          name: x('เชื่อมระบบ HRD', 'HRD connection'),
          text: x('ทดสอบและไล่หาปัญหาการส่งข้อมูลหลักสูตรและผลการเรียน ระหว่างระบบเรียนออนไลน์กับระบบพัฒนาบุคลากร',
            'I test and troubleshoot the exchange of courses and results between the learning platform and the staff development system.'),
          head: [x('ข้อมูล', 'Data'), x('ทิศทาง', 'Direction'), x('ผล', 'Result')],
          rows: [
            [x('หลักสูตร', 'Courses'), x('HRD ไป E-Learning', 'HRD to E-Learning'), ok('สำเร็จ', 'Sent')],
            [x('ผลการเรียน', 'Results'), x('E-Learning ไป HRD', 'E-Learning to HRD'), ok('สำเร็จ', 'Sent')],
          ],
        },
      ],
    },
  ];

  const both = (v) => (v.th === v.en ? v.th : t(v.th, v.en));
  const cell = (v) => (v.tone ? `<b class="${v.tone}">${both(v)}</b>` : both(v));

  function screen(m) {
    if (m.bars) {
      const max = Math.max(...m.bars.map((b) => b[1]));
      const bar = ([label, n]) => `<div><dt>${both(label)}</dt><dd><i style="width:${(n / max) * 100}%"></i><span>${n}</span></dd></div>`;
      return `<p class="unit-label">${both(m.unit)}</p><dl class="bars">${m.bars.map(bar).join('')}</dl>`;
    }
    const head = m.head.map((h) => `<th scope="col">${both(h)}</th>`).join('');
    const rows = m.rows.map((r) => `<tr>${r.map((c) => `<td>${cell(c)}</td>`).join('')}</tr>`).join('');
    return `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  const tabsEl = $('sys-tabs');
  const panel = $('sys-panel');
  let sys = 0;
  let mod = 0;

  function draw() {
    const s = SYSTEMS[sys];
    const m = s.modules[mod];
    [...tabsEl.children].forEach((b, i) => {
      b.setAttribute('aria-selected', String(i === sys));
      b.tabIndex = i === sys ? 0 : -1;
    });
    panel.className = s.color;
    panel.setAttribute('aria-labelledby', `sys-${sys}`);
    const list = s.modules.map((v, i) =>
      `<button type="button" data-mod="${i}" aria-pressed="${i === mod}">${both(v.name)}</button>`).join('');
    panel.innerHTML = `<div class="mod-list">${list}</div>
      <div class="mod-view"><h3>${both(m.name)}</h3><p>${both(m.text)}</p><div class="mod-screen">${screen(m)}</div></div>`;
  }

  tabsEl.innerHTML = SYSTEMS.map((s, i) =>
    `<button type="button" role="tab" id="sys-${i}" class="${s.color}" aria-controls="sys-panel"><b>${both(s.name)}</b><span class="org">${both(s.org)}</span></button>`).join('');

  const pick = (i) => { sys = i; mod = 0; draw(); };
  tabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) pick([...tabsEl.children].indexOf(b));
  });
  tabsEl.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: SYSTEMS.length - 1 }[e.key];
    if (!step) return;
    pick((sys + step) % SYSTEMS.length);
    tabsEl.children[sys].focus();
  });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mod]');
    if (!b) return;
    mod = Number(b.dataset.mod);
    draw();
    panel.querySelector(`[data-mod="${mod}"]`).focus({ preventScroll: true });
  });
  draw();
})();
