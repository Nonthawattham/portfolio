'use strict';
/* A small working system: enrolment, online course and graduation share one student record.
   The medicine tab is a second, staff-side system for exam results.
   It runs entirely in the browser and was written for this site. No client code or data. */
(() => {
  const KEY = 'demo-system-1';
  const x = (th, en = th) => ({ th, en });
  const both = (v) => (v.th === v.en ? v.th : t(v.th, v.en));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const baht = (n) => n.toLocaleString('en-US');

  /* ---------- Reference data ---------- */
  const MAX_CREDITS = 9;
  const FEE = 1000;
  const EARNED = 127;
  const NEEDED = 130;
  const ONLINE = 'GE301';
  const DAYS = [x('จ.', 'Mon'), x('อ.', 'Tue'), x('พ.', 'Wed'), x('พฤ.', 'Thu'), x('ศ.', 'Fri')];
  const COURSES = [
    { id: 'GE301', name: x('การใช้ข้อมูลในการทำงาน', 'Using data at work'), credits: 3, seats: [31, 60] },
    { id: 'CS402', name: x('โครงงานคอมพิวเตอร์', 'Computer project'), credits: 3, seats: [18, 30], day: 0, from: 9, to: 12 },
    { id: 'CS410', name: x('ความปลอดภัยของเว็บ', 'Web security'), credits: 3, seats: [22, 40], day: 0, from: 10, to: 13 },
    { id: 'EN201', name: x('ภาษาอังกฤษธุรกิจ', 'Business English'), credits: 2, seats: [40, 40], day: 1, from: 9, to: 11 },
    { id: 'CS415', name: x('ฐานข้อมูลขั้นสูง', 'Advanced databases'), credits: 3, seats: [12, 30], day: 2, from: 13, to: 16 },
    { id: 'CS420', name: x('การเรียนรู้ของเครื่อง', 'Machine learning'), credits: 3, seats: [9, 30], day: 3, from: 9, to: 12, needs: x('สถิติ', 'Statistics') },
    { id: 'PE101', name: x('แบดมินตัน', 'Badminton'), credits: 1, seats: [20, 30], day: 4, from: 9, to: 11 },
  ];
  const course = (id) => COURSES.find((c) => c.id === id);

  const LESSON_SECONDS = 9;
  const LESSONS = [
    { name: x('อ่านตารางข้อมูล', 'Reading a data table'), slides: [
      x('หนึ่งแถวคือหนึ่งเรื่อง เช่น นักศึกษา 1 คน', 'One row is one thing, such as one student.'),
      x('หนึ่งคอลัมน์เก็บข้อมูลชนิดเดียว', 'One column holds one kind of value.'),
      x('ทุกแถวต้องมีรหัสที่ไม่ซ้ำกัน', 'Every row needs an ID that is never repeated.'),
    ] },
    { name: x('ทำไมตัวเลขไม่ตรงกัน', 'Why two totals disagree'), slides: [
      x('สองรายงานอาจนับคนละสถานะ', 'Two reports may count different statuses.'),
      x('ถามก่อนว่านับใคร และนับ ณ วันไหน', 'First ask who is counted, and on which date.'),
      x('เขียนที่มาไว้ข้างตัวเลขเสมอ', 'Always write the source next to the number.'),
    ] },
    { name: x('ดูแลข้อมูลส่วนบุคคล', 'Looking after personal data'), slides: [
      x('เก็บเท่าที่จำเป็นต้องใช้', 'Collect only what you need.'),
      x('ให้แต่ละคนเปิดได้เฉพาะข้อมูลของตัวเอง', 'Let people open only their own records.'),
      x('ปิดชื่อและรหัสก่อนส่งไฟล์ต่อ', 'Hide names and IDs before passing a file on.'),
    ] },
  ];
  // The first option is the right one. The page rotates the order on each attempt.
  const QUIZ = [
    { q: x('อะไรทำให้แยกแต่ละแถวออกจากกันได้', 'What tells one row from another?'), a: [
      x('รหัสที่ไม่ซ้ำกัน', 'An ID that is never repeated'), x('สีของแถว', 'The colour of the row'), x('ลำดับที่พิมพ์', 'The order it was typed')] },
    { q: x('ตัวเลขสองรายงานไม่ตรงกัน ควรดูอะไรก่อน', 'Two reports disagree. What do you check first?'), a: [
      x('นับใคร และนับ ณ วันไหน', 'Who is counted, and on which date'), x('รายงานไหนสวยกว่า', 'Which report looks better'), x('รายงานไหนตัวเลขมากกว่า', 'Which total is bigger')] },
    { q: x('ก่อนส่งไฟล์ให้คนอื่น ควรทำอะไร', 'What should you do before sharing a file?'), a: [
      x('ปิดชื่อและรหัส', 'Hide names and IDs'), x('เปลี่ยนชื่อไฟล์', 'Rename the file'), x('ส่งหลายๆ รอบ', 'Send it several times')] },
  ];
  const PASS_SCORE = 2;

  // Comprehensive exam: a separate, staff-side system with its own students.
  const PARTS = [x('ปรนัย', 'MCQ'), x('อัตนัย', 'MEQ'), x('ปฏิบัติ', 'OSCE')];
  const EXAMINEES = [x('นศพ. ก', 'Student A'), x('นศพ. ข', 'Student B'), x('นศพ. ค', 'Student C'), x('นศพ. ง', 'Student D')];
  const SAMPLE = [['72', '64', '70'], ['81', '', '66'], ['108', '75', '61'], ['68', '71', '57.99']];
  const RESULT = {
    pass: x('ผ่าน', 'Pass'), fail: x('ไม่ผ่าน', 'Fail'), wait: x('รอผล', 'Pending'), error: x('คะแนนผิด', 'Invalid'),
  };

  /* ---------- State ---------- */
  const fresh = () => ({
    tab: 'enrol', enrol: {}, bills: 0, watched: [0, 0, 0], lesson: 0,
    attempts: 0, score: null, passed: false, graded: false,
    book: true, step: 0, returnTo: null, history: [], trace: [], msg: null,
    med: { stage: 'start', scores: [], cuts: ['60', '60', '58'], published: null, who: 0, round: 1 },
  });
  let s = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.trace)) s = { ...s, ...saved, msg: null };
  } catch (e) { /* no saved copy, or storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* lasts for this visit */ } };

  const GRADUATED = 4;
  const picked = (...states) => COURSES.filter((c) => states.includes(s.enrol[c.id]));
  const sum = (list) => list.reduce((n, c) => n + c.credits, 0);
  const credits = () => EARNED + (s.graded ? course(ONLINE).credits : 0);
  const watchedAll = () => s.watched.every((n) => n >= LESSON_SECONDS);

  const say = (th, en, bad = false) => { s.msg = { th, en, bad }; };
  const note = (th, en) => s.history.push(x(th, en));
  /** One entry in the "behind the scenes" column. params are shown as the bound values. */
  function trace(title, checks, sql, params = []) {
    s.trace.unshift({ title, checks, sql, params });
    s.trace.length = Math.min(s.trace.length, 12);
  }
  const pass = (th, en) => ({ th, en, ok: true });
  const fail = (th, en) => ({ th, en, ok: false });

  /* ---------- Enrolment rules ---------- */
  function checkAdd(c) {
    const out = [];
    const mine = picked('cart', 'billed', 'paid');
    if (c.seats[0] >= c.seats[1]) return [fail(`ที่นั่งเต็ม ${c.seats.join('/')}`, `Section full, ${c.seats.join('/')}`)];
    out.push(pass('ยังมีที่นั่ง', 'Seats available'));
    if (c.needs) return [...out, fail(`ยังไม่ผ่านวิชาบังคับก่อน: ${c.needs.th}`, `Prerequisite not passed: ${c.needs.en}`)];
    out.push(pass('วิชาบังคับก่อนครบ', 'Prerequisites met'));
    const clash = mine.find((m) => m.day !== undefined && m.day === c.day && m.from < c.to && c.from < m.to);
    if (clash) return [...out, fail(`เวลาชนกับ ${clash.id}`, `Time clashes with ${clash.id}`)];
    out.push(pass('เวลาเรียนไม่ชน', 'No time clash'));
    const total = sum(mine) + c.credits;
    if (total > MAX_CREDITS) return [...out, fail(`เกิน ${MAX_CREDITS} หน่วยกิต (จะเป็น ${total})`, `Over ${MAX_CREDITS} credits (would be ${total})`)];
    return [...out, pass(`รวม ${total} จากไม่เกิน ${MAX_CREDITS} หน่วยกิต`, `${total} of at most ${MAX_CREDITS} credits`)];
  }

  function criteria() {
    const owed = picked('billed');
    return [
      { key: 'credits', name: x('หน่วยกิตสะสม', 'Credits earned'), value: x(`${credits()} จาก ${NEEDED}`, `${credits()} of ${NEEDED}`), ok: credits() >= NEEDED },
      { key: 'gpa', name: x('เกรดเฉลี่ย ขั้นต่ำ 2.00', 'GPA, minimum 2.00'), value: x('3.12'), ok: true },
      { key: 'fee', name: x('ค่าเทอมค้าง', 'Unpaid tuition'), value: owed.length ? x(`${baht(sum(owed) * FEE)} บาท`, `${baht(sum(owed) * FEE)} baht`) : x('ไม่มี', 'None'), ok: !owed.length },
      { key: 'book', name: x('หนังสือค้างหอสมุด', 'Overdue library books'), value: s.book ? x('1 เล่ม', '1 book') : x('ไม่มี', 'None'), ok: !s.book },
    ];
  }

  /* ---------- Exam results ---------- */
  const inRange = (v) => /^\d{1,3}(\.\d{1,2})?$/.test(v) && Number(v) <= 100;
  /** A blank score is "pending", never "fail". Scores are compared as entered, without rounding. */
  function partResult(v, cut) {
    if (v === '') return 'wait';
    if (!inRange(v) || !inRange(cut)) return 'error';
    return Number(v) >= Number(cut) ? 'pass' : 'fail';
  }
  function overall(row, cuts) {
    const all = row.map((v, i) => partResult(v, cuts[i]));
    return ['error', 'fail', 'wait'].find((r) => all.includes(r)) || 'pass';
  }
  const medErrors = () => s.med.cuts.filter((c) => !inRange(c)).length
    + s.med.scores.flat().filter((v) => v !== '' && !inRange(v)).length;
  const medCount = (scores, r) => scores.filter((row) => overall(row, s.med.cuts) === r).length;

  /* ---------- Actions ---------- */
  const ACTIONS = {
    medImport() {
      s.med = { ...fresh().med, stage: 'entry', scores: SAMPLE.map((r) => [...r]) };
      say('นำเข้าแล้ว 4 คน พบคะแนนผิด 1 ช่อง แก้ก่อนประกาศ', '4 students imported. 1 score is invalid and must be fixed.', true);
      trace(x('นำเข้าคะแนน', 'Import scores'), [
        pass('รหัสนักศึกษาตรงกับรายชื่อผู้สอบทุกคน', 'Every student ID is on the exam list'),
        fail('มีคะแนนเกิน 100', 'One score is over 100'),
        pass('ช่องว่างเก็บเป็นค่าว่าง ไม่ใช่ 0', 'A blank is stored as empty, not as 0'),
      ], 'INSERT INTO exam_score (exam_id, std_id, part_id, score)\nVALUES (?, ?, ?, ?)', [1, 'B', 2, null]);
    },
    medPublish() {
      if (medErrors()) return;
      const { scores, cuts, published } = s.med;
      const again = !!published;
      s.med.published = scores.map((r) => [...r]);
      s.med.stage = 'published';
      const n = medCount(scores, 'pass');
      say(`ประกาศผลแล้ว ผ่าน ${n} จาก ${scores.length} คน`, `Published. ${n} of ${scores.length} passed.`);
      trace(again ? x('ประกาศผลสอบแก้ตัว', 'Publish the retake') : x('ประกาศผลสอบ', 'Publish results'), [
        pass('ไม่มีคะแนนนอกช่วง 0 ถึง 100', 'No score outside 0 to 100'),
        pass(`เทียบเกณฑ์ ${cuts.join(' / ')} โดยไม่ปัดเศษ`, `Compared with ${cuts.join(' / ')}, no rounding`),
        pass(`รอผล ${medCount(scores, 'wait')} คน ไม่นับเป็นไม่ผ่าน`, `${medCount(scores, 'wait')} pending, not counted as failed`),
      ], 'BEGIN TRANSACTION;\nUPDATE exam_result SET is_current = 0\nWHERE exam_id = ?;\nINSERT INTO exam_result (exam_id, round_no, std_id, result, is_current)\nSELECT exam_id, ?, std_id, result, 1\nFROM vw_exam_summary WHERE exam_id = ?;\nCOMMIT', [1, s.med.round, 1]);
    },
    medView(i) {
      s.med.who = Number(i);
      trace(x(`${EXAMINEES[i].th} เปิดดูผล`, `${EXAMINEES[i].en} opens the result`), [
        pass('ผลประกาศแล้ว', 'Results are published'), pass('เปิดได้เฉพาะผลของตัวเอง', 'Can open only their own result'),
      ], 'SELECT part_id, score, result FROM vw_my_exam_result\nWHERE exam_id = ? AND std_id = ?', [1, 'ABCD'[i]]);
    },
    medRetake() {
      s.med.stage = 'entry';
      s.med.round += 1;
      say('เปิดให้กรอกเฉพาะส่วนที่ยังไม่ผ่าน ส่วนที่ผ่านแล้วล็อกไว้', 'Only parts not yet passed are open. Passed parts stay locked.');
      trace(x('เปิดสอบแก้ตัว', 'Open the retake'), [pass('เลือกเฉพาะส่วนที่ไม่ผ่านหรือรอผล', 'Only failed or pending parts selected')],
        'INSERT INTO exam_retake (exam_id, std_id, part_id, round_no)\nSELECT exam_id, std_id, part_id, ?\nFROM vw_exam_part_result\nWHERE exam_id = ? AND result IN (?, ?)', [s.med.round, 1, 'fail', 'pending']);
    },
    add(id) {
      const c = course(id);
      if (s.enrol[id]) return;
      const checks = checkAdd(c);
      const bad = checks.find((k) => !k.ok);
      if (bad) {
        say(`เพิ่ม ${id} ไม่ได้: ${bad.th}`, `Cannot add ${id}. ${bad.en}`, true);
        trace(x(`ขอเพิ่ม ${id}`, `Add ${id}`), checks, 'ROLLBACK TRANSACTION');
        return;
      }
      s.enrol[id] = 'cart';
      say(`เพิ่ม ${id} แล้ว`, `${id} added`);
      trace(x(`ขอเพิ่ม ${id}`, `Add ${id}`), checks,
        'INSERT INTO enrolment (std_id, course_id, status)\nVALUES (?, ?, ?)', ['0000000001', id, 'cart']);
    },
    drop(id) {
      const was = s.enrol[id];
      if (!was || (id === ONLINE && s.passed)) return;
      delete s.enrol[id];
      say(was === 'paid' ? `ถอน ${id} แล้ว ระบบตั้งเรื่องคืนเงินให้` : `เอา ${id} ออกแล้ว`,
        was === 'paid' ? `${id} dropped and a refund was opened` : `${id} removed`);
      trace(x(`ถอน ${id}`, `Drop ${id}`), [pass('ยังอยู่ในช่วงเพิ่มถอน', 'Add/drop period is open')],
        'UPDATE enrolment SET status = ?\nWHERE std_id = ? AND course_id = ?', [was === 'paid' ? 'refund' : 'dropped', '0000000001', id]);
    },
    confirm() {
      const list = picked('cart');
      if (!list.length) return;
      list.forEach((c) => { s.enrol[c.id] = 'billed'; });
      s.bills += 1;
      say('ยืนยันแล้ว ระบบออกใบแจ้งหนี้ให้', 'Confirmed. A bill has been issued.');
      trace(x('ยืนยันลงทะเบียน', 'Confirm enrolment'), [pass('ตรวจทุกวิชาซ้ำก่อนบันทึก', 'All courses checked again before saving')],
        'INSERT INTO bill (bill_no, std_id, amount)\nVALUES (?, ?, ?)', [`B-000${s.bills}`, '0000000001', sum(list) * FEE]);
    },
    pay() {
      const list = picked('billed');
      if (!list.length) return;
      list.forEach((c) => { s.enrol[c.id] = 'paid'; });
      say('ชำระเงินจำลองแล้ว ไม่มีการตัดเงินจริง', 'Demo payment done. No real money moved.');
      trace(x('ชำระเงิน', 'Pay the bill'), [pass('ยอดตรงกับใบแจ้งหนี้', 'Amount matches the bill')],
        'UPDATE bill SET paid_at = GETDATE()\nWHERE bill_no = ? AND paid_at IS NULL', [`B-000${s.bills}`]);
    },
    lesson(i) { stop(); s.lesson = Number(i); },
    play() { if (playing) stop(); else start(); },
    skip() {
      say('ข้ามไม่ได้ ระบบนับเฉพาะเวลาที่ดูจริง', 'No skipping. Only time actually watched counts.', true);
      trace(x('ลากไปท้ายคลิป', 'Skip to the end'), [fail('เวลาที่ดูจริงน้อยกว่าความยาวคลิป', 'Time watched is shorter than the clip')],
        'SELECT watched_sec FROM lesson_progress\nWHERE std_id = ? AND lesson_id = ?', ['0000000001', s.lesson + 1]);
    },
    quiz(_, form) {
      const answers = new FormData(form);
      s.score = QUIZ.filter((_q, i) => answers.get(`q${i}`) === '0').length;
      s.attempts += 1;
      s.passed = s.score >= PASS_SCORE;
      const got = `${s.score}/${QUIZ.length}`;
      if (s.passed) say(`สอบผ่าน ${got}`, `Passed, ${got}`);
      else say(`ได้ ${got} ต้องได้อย่างน้อย ${PASS_SCORE} ลองใหม่ได้`, `You got ${got} and need ${PASS_SCORE}. Try again.`, true);
      trace(x('ส่งคำตอบ', 'Submit the quiz'), [
        pass('ดูครบทุกบท', 'All lessons watched'),
        (s.passed ? pass : fail)(`คะแนน ${got} เกณฑ์ ${PASS_SCORE}`, `Score ${got}, pass mark ${PASS_SCORE}`),
      ], 'INSERT INTO quiz_attempt (std_id, attempt_no, score)\nVALUES (?, ?, ?)', ['0000000001', s.attempts, s.score]);
    },
    evaluate(_, form) {
      const f = new FormData(form);
      s.graded = true;
      say('บันทึกแล้ว หน่วยกิตเข้าทะเบียนเรียบร้อย', 'Saved. The credits are now on your record.');
      trace(x('ส่งแบบประเมิน', 'Submit the evaluation'), [
        pass('ตอบครบก่อนเห็นผล', 'Answered before the result is shown'),
        pass('ส่งผลเรียนเข้าทะเบียน', 'Result sent to student records'),
      ], 'INSERT INTO evaluation (course_id, content, teaching, comment)\nVALUES (?, ?, ?, ?);\nUPDATE enrolment SET grade = ?\nWHERE std_id = ? AND course_id = ?',
      [ONLINE, f.get('e0'), f.get('e1'), f.get('comment').trim() || null, 'S', '0000000001', ONLINE]);
    },
    submit() {
      s.step = 1;
      say('ยื่นคำร้องแล้ว', 'Request submitted');
      note('นักศึกษายื่นคำร้อง', 'Student submitted the request');
      trace(x('ยื่นคำร้องขอจบ', 'Submit graduation request'), [
        pass('อยู่ในช่วงเปิดรับคำร้อง', 'Request period is open'), pass('ไม่มีคำร้องค้างอยู่', 'No other open request'),
      ], 'INSERT INTO grad_request (std_id, step_no)\nVALUES (?, ?)', ['0000000001', 1]);
    },
    records() { move(2, 'งานทะเบียนตรวจประวัติผ่าน', 'Registrar passed the student record'); },
    sendBack() {
      const why = criteria().filter((c) => !c.ok);
      s.returnTo = 2;
      move(0, `ส่งกลับ: ${why.map((c) => c.name.th).join(', ')}`, `Sent back: ${why.map((c) => c.name.en).join(', ')}`);
    },
    returnBook() {
      s.book = false;
      say('คืนหนังสือแล้ว พันธะหอสมุดถูกปลด', 'Book returned and library hold cleared');
      trace(x('คืนหนังสือ', 'Return the book'), [pass('ไม่มีรายการค้างอื่น', 'Nothing else is owed')],
        'UPDATE library_hold SET cleared_at = GETDATE()\nWHERE std_id = ? AND cleared_at IS NULL', ['0000000001']);
    },
    resubmit() { s.returnTo = null; move(2, 'นักศึกษายื่นใหม่ กลับไปขั้นเดิม', 'Student resubmitted, back to the same step'); },
    criteria() {
      if (criteria().every((c) => c.ok)) move(3, 'ผ่านเกณฑ์ครบทุกข้อ', 'All criteria met');
    },
    rollback() { move(2, 'ผู้อนุมัติย้อนไปขั้นตรวจเกณฑ์', 'Approver moved it back to criteria'); },
    approve() {
      if (criteria().every((c) => c.ok)) move(GRADUATED, 'อนุมัติสำเร็จการศึกษา', 'Graduation approved');
    },
    print() { window.print(); },
    go(tab) { stop(); s.tab = tab; },
    restart() { stop(); s = fresh(); },
  };
  function move(step, th, en) {
    const from = s.step;
    s.step = step;
    say(th, en);
    note(th, en);
    trace(x(th, en), [pass('ผู้กดมีสิทธิ์ในขั้นนี้', 'User is allowed to act on this step'), pass('คำร้องยังอยู่ขั้นเดิม ไม่มีคนกดก่อน', 'Nobody else moved the request first')],
      'UPDATE grad_request SET step_no = ?\nWHERE std_id = ? AND step_no = ?;\nINSERT INTO grad_history (std_id, from_step, to_step)\nVALUES (?, ?, ?)',
      [step, '0000000001', from, '0000000001', from, step]);
  }

  /* ---------- Lesson player ---------- */
  let playing = null;
  function stop() { clearInterval(playing); playing = null; }
  function start() {
    let last = performance.now();
    playing = setInterval(() => {
      const now = performance.now();
      const i = s.lesson;
      s.watched[i] = Math.min(LESSON_SECONDS, s.watched[i] + (now - last) / 1000);
      last = now;
      if (s.watched[i] < LESSON_SECONDS) { paintPlayer(); return; }
      stop();
      say(`ดูบทที่ ${i + 1} ครบแล้ว`, `Lesson ${i + 1} complete`);
      trace(x(`ดูบทที่ ${i + 1} จบ`, `Finish lesson ${i + 1}`), [pass('เวลาที่ดูจริงครบความยาวคลิป', 'Time watched covers the whole clip')],
        'UPDATE lesson_progress SET watched_sec = ?, done = 1\nWHERE std_id = ? AND lesson_id = ?', [LESSON_SECONDS, '0000000001', i + 1]);
      if (i < LESSONS.length - 1) s.lesson = i + 1;
      const inPlayer = $('player')?.contains(document.activeElement);
      render();
      // The button that had focus was replaced: move on to the next lesson, or to the quiz.
      if (inPlayer) $('app-view').querySelector('[data-do="play"]:not(:disabled), [data-form] input')?.focus({ preventScroll: true });
    }, 100);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !playing) return;
    stop();
    say('หยุดให้แล้ว เพราะคุณสลับไปแท็บอื่น', 'Paused because you switched to another tab', true);
    render();
  });
  function paintPlayer() {
    const el = $('player');
    if (!el) return;
    const sec = s.watched[s.lesson];
    const slides = LESSONS[s.lesson].slides;
    const n = Math.min(slides.length - 1, Math.floor((sec / LESSON_SECONDS) * slides.length));
    if (el.dataset.n !== String(n)) { el.querySelector('.slide').innerHTML = both(slides[n]); el.dataset.n = n; }
    el.querySelector('.track i').style.width = `${(sec / LESSON_SECONDS) * 100}%`;
  }

  /* ---------- Views ---------- */
  const btn = (action, label, { cls = '', arg = '', off = false } = {}) =>
    `<button type="button" data-do="${action}" data-arg="${arg}" class="${cls}"${off ? ' disabled' : ''}>${both(label)}</button>`;
  const hour = (h) => `${String(h).padStart(2, '0')}:00`;

  function enrolView() {
    const mine = picked('cart', 'billed', 'paid');
    const cart = picked('cart');
    const billed = picked('billed');
    const label = { cart: x('เลือกไว้', 'Selected'), billed: x('รอชำระ', 'To pay'), paid: x('ลงแล้ว', 'Enrolled') };
    const rows = COURSES.map((c) => {
      const st = s.enrol[c.id];
      const when = c.day === undefined ? both(x('เรียนออนไลน์', 'Online')) : `${both(DAYS[c.day])} ${hour(c.from)}-${hour(c.to)}`;
      const done = c.id === ONLINE && s.passed;
      let act = btn('add', x('เพิ่ม', 'Add'), { arg: c.id });
      if (st) act = done ? '' : btn('drop', st === 'paid' ? x('ถอน', 'Drop') : x('เอาออก', 'Remove'), { arg: c.id });
      if (s.step === GRADUATED) act = '';
      return `<li class="${st ? 'on' : ''}"><div><b>${c.id} ${both(c.name)}</b>
        <span>${when}, ${both(x(`${c.credits} หน่วยกิต`, `${c.credits} credit${c.credits > 1 ? 's' : ''}`))}, ${both(x('ที่นั่ง', 'seats'))} ${c.seats.join('/')}</span></div>
        ${st ? `<em>${both(done ? x('เรียนจบแล้ว', 'Completed') : label[st])}</em>` : ''}${act}</li>`;
    }).join('');
    const timed = mine.filter((c) => c.day !== undefined);
    const table = timed.length ? `<h4>${both(x('ตารางเรียน', 'Timetable'))}</h4><div class="week">${DAYS.map((d, i) =>
      `<b style="grid-area:${i + 1}/1">${both(d)}</b>`).join('')}${timed.map((c) =>
      `<span style="grid-area:${c.day + 1}/${c.from - 7}/auto/${c.to - 7}">${c.id}<small>${c.from}-${c.to}</small></span>`).join('')}</div>` : '';
    let foot = `<p>${both(x('เลือกวิชาได้เลย ลองเพิ่มวิชาที่เวลาชนหรือเต็มดูก็ได้', 'Pick courses. Try one that clashes or is full.'))}</p>`;
    if (cart.length) foot = `<p>${both(x('เลือกไว้', 'Selected'))} ${sum(cart)} ${both(x('หน่วยกิต', 'credits'))}, ${baht(sum(cart) * FEE)} ${both(x('บาท', 'baht'))}</p>${btn('confirm', x('ยืนยันลงทะเบียน', 'Confirm enrolment'), { cls: 'go' })}`;
    else if (billed.length) foot = `<p>${both(x('ใบแจ้งหนี้', 'Bill'))} B-000${s.bills}, ${baht(sum(billed) * FEE)} ${both(x('บาท', 'baht'))}</p>${btn('pay', x('ชำระเงิน (จำลอง)', 'Pay (demo)'), { cls: 'go' })}`;
    else if (s.enrol[ONLINE] && !s.graded) foot = `<p>${both(x('ลงทะเบียนเรียบร้อย วิชา GE301 เข้าเรียนได้ทันที', 'You are enrolled. GE301 is ready to study now.'))}</p>${btn('go', x('ไปเรียน GE301', 'Study GE301'), { cls: 'go', arg: 'learn' })}`;
    else if (mine.length) foot = `<p>${both(x('ลงทะเบียนเรียบร้อย', 'You are enrolled.'))}</p>`;
    return `<h3>${both(x('ลงทะเบียนเรียน', 'Course enrolment'))}</h3><div class="act">${foot}</div><ul class="courses">${rows}</ul>${table}`;
  }

  function learnView() {
    const title = `<h3>GE301 ${both(course(ONLINE).name)}</h3>`;
    if (s.enrol[ONLINE] !== 'paid') {
      return `${title}<p>${both(x('ยังเข้าเรียนไม่ได้ ต้องลงทะเบียนและชำระเงินวิชานี้ก่อน', 'You cannot open this course yet. Enrol and pay for it first.'))}</p>
        <div class="act">${btn('go', x('ไปหน้าลงทะเบียน', 'Go to enrolment'), { cls: 'go', arg: 'enrol' })}</div>`;
    }
    if (s.graded) {
      return `${title}<div class="certificate"><p>${both(x('ใบประกาศตัวอย่าง', 'Sample certificate'))}</p>
        <h4>${both(x('นางสาวตัวอย่าง ใจดี', 'Ms. Sample Jaidee'))}</h4>
        <p>${both(x('เรียนครบและสอบผ่านวิชา การใช้ข้อมูลในการทำงาน', 'finished the course and passed the exam in Using data at work'))}</p>
        <p>${both(x('ผลการเรียน S, 3 หน่วยกิต', 'Grade S, 3 credits'))}</p></div>
        <div class="act"><p>${both(x(`หน่วยกิตสะสมเป็น ${credits()} แล้ว`, `Your credits are now ${credits()}.`))}</p>${s.step === GRADUATED ? '' : btn('go', x('ไปยื่นขอจบ', 'Go to graduation'), { cls: 'go', arg: 'grad' })}</div>`;
    }
    if (s.passed) {
      const scale = (n, label) => `<fieldset><legend>${both(label)}</legend><div class="scale">${[1, 2, 3, 4, 5].map((v) =>
        `<label><input type="radio" name="e${n}" value="${v}" required>${v}</label>`).join('')}</div></fieldset>`;
      return `${title}<p>${both(x('สอบผ่านแล้ว ทำแบบประเมินก่อนดูผล (1 น้อยสุด 5 มากสุด)', 'You passed. Fill in the evaluation to see your result (1 lowest, 5 highest).'))}</p>
        <form data-form="evaluate">${scale(0, x('เนื้อหาวิชา', 'Course content'))}${scale(1, x('การสอน', 'Teaching'))}
        <label class="comment">${both(x('ความคิดเห็น (ไม่บังคับ)', 'Comment (optional)'))}<textarea name="comment" rows="2" maxlength="120"></textarea></label>
        <div class="act"><button class="go">${both(x('ส่งแบบประเมิน', 'Submit evaluation'))}</button></div></form>`;
    }
    const list = LESSONS.map((l, i) => {
      const open = i === 0 || s.watched[i - 1] >= LESSON_SECONDS;
      const done = s.watched[i] >= LESSON_SECONDS;
      return `<li><button type="button" data-do="lesson" data-arg="${i}" aria-pressed="${i === s.lesson}"${open ? '' : ' disabled'}>${i + 1}. ${both(l.name)}</button><em class="${open ? '' : 'off'}">${both(done ? x('ครบ', 'Done') : open ? x('เรียนได้', 'Open') : x('ล็อก', 'Locked'))}</em></li>`;
    }).join('');
    const finished = s.watched[s.lesson] >= LESSON_SECONDS;
    const player = `<div id="player" class="player"><p class="slide"></p><div class="track"><i></i></div>
      <div class="ctl">${btn('play', finished ? x('ดูครบแล้ว', 'Watched') : playing ? x('หยุด', 'Pause') : x('เล่น', 'Play'), { off: finished })}${finished ? '' : btn('skip', x('ข้ามไปท้ายคลิป', 'Skip to end'))}</div></div>`;
    let exam = `<p>${both(x('ดูครบ 3 บท (บทละ 9 วินาที) แล้วข้อสอบจะเปิด', 'Watch all three lessons (9 seconds each) to open the quiz.'))}</p>`;
    if (watchedAll()) {
      exam = `<form data-form="quiz"><h4>${both(x('แบบทดสอบ ต้องถูก 2 จาก 3 ข้อ', 'Quiz: 2 of 3 to pass'))}</h4>${QUIZ.map((q, i) => {
        const order = q.a.map((_a, k) => (k + i + 1 + s.attempts) % q.a.length);
        return `<fieldset><legend>${i + 1}. ${both(q.q)}</legend>${order.map((k) =>
          `<label><input type="radio" name="q${i}" value="${k}" required>${both(q.a[k])}</label>`).join('')}</fieldset>`;
      }).join('')}<div class="act"><button class="go">${both(x('ส่งคำตอบ', 'Submit answers'))}</button></div></form>`;
    }
    return `${title}<ol class="lessons">${list}</ol>${watchedAll() ? '' : player}${exam}`;
  }

  const GRAD_STEPS = [x('ยื่นคำร้อง', 'Submit'), x('ตรวจประวัติ', 'Records'), x('ตรวจเกณฑ์', 'Criteria'), x('อนุมัติ', 'Approval')];
  const steps = (list, now) => `<ol class="steps">${list.map((l, i) =>
    `<li class="${i < now ? 'done' : i === now ? 'now' : ''}"${i === now ? ' aria-current="step"' : ''}>${both(l)}</li>`).join('')}</ol>`;

  function gradView() {
    const list = criteria();
    const failed = list.filter((c) => !c.ok);
    const table = `<ul class="checks">${list.map((c) =>
      `<li class="${c.ok ? '' : 'bad'}"><span>${both(c.name)}</span><b>${both(c.value)}</b></li>`).join('')}</ul>`;
    const fixes = {
      credits: btn('go', s.enrol[ONLINE] === 'paid' ? x('ไปเรียน GE301 ให้จบ', 'Finish GE301') : x('ลงทะเบียนเพิ่ม', 'Enrol in a course'), { arg: s.enrol[ONLINE] === 'paid' ? 'learn' : 'enrol' }),
      fee: btn('go', x('ไปชำระค่าเทอม', 'Pay tuition'), { arg: 'enrol' }),
      book: btn('returnBook', x('คืนหนังสือ', 'Return the book')),
    };
    let body;
    if (s.step === 0 && s.returnTo !== null) {
      body = `<h4>${both(x('คุณเป็นนักศึกษา คำร้องถูกส่งกลับ', 'You are the student. It was sent back.'))}</h4>
        <p>${both(failed.length ? x('แก้ข้อที่ยังไม่ผ่านให้ครบแล้วยื่นใหม่ คำร้องจะกลับไปขั้นเดิม ไม่ต้องเริ่มใหม่', 'Fix what is missing and resubmit. It returns to the same step, not the start.') : x('แก้ครบแล้ว ยื่นใหม่ได้', 'Everything is fixed. You can resubmit.'))}</p>${table}
        <div class="act">${failed.map((c) => fixes[c.key]).join('')}${btn('resubmit', x('ยื่นใหม่', 'Resubmit'), { cls: 'go', off: failed.length > 0 })}</div>`;
    } else if (s.step === 0) {
      body = `<h4>${both(x('คุณเป็นนักศึกษา', 'You are the student'))}</h4>
        <p>${both(x('ยื่นคำร้องได้เลย แล้วลองสวมบทเจ้าหน้าที่ทีละขั้น', 'Submit the request, then play each office in turn.'))}</p>
        <div class="act">${btn('submit', x('ยื่นคำร้องขอจบ', 'Submit request'), { cls: 'go' })}</div>`;
    } else if (s.step === 1) {
      body = `<h4>${both(x('คุณเป็นงานทะเบียน', 'You are the registrar'))}</h4>
        <p>${both(x('ชื่อ วันเกิด และวุฒิเดิมตรงกับหลักฐาน', 'Name, date of birth and prior education match the evidence.'))}</p>
        <div class="act">${btn('records', x('ประวัติถูกต้อง', 'Pass record'), { cls: 'go' })}</div>`;
    } else if (s.step === 2) {
      body = `<h4>${both(x('คุณเป็นเจ้าหน้าที่ ระบบตรวจเกณฑ์ให้แล้ว', 'You are staff. The system has checked the criteria.'))}</h4>${table}
        <div class="act">${btn('criteria', x('ผ่านเกณฑ์', 'Pass criteria'), { cls: 'go', off: failed.length > 0 })}${failed.length ? btn('sendBack', x('ส่งกลับแก้ไข', 'Send back')) : ''}</div>`;
    } else if (s.step === 3) {
      body = `<h4>${both(x('คุณเป็นผู้อนุมัติ', 'You are the approver'))}</h4>${table}
        <div class="act">${btn('approve', x('อนุมัติ', 'Approve'), { cls: 'go' })}${btn('rollback', x('ย้อนขั้นตอน', 'Move back a step'))}</div>`;
    } else {
      body = `<div class="letter" id="letter"><p>${both(x('เอกสารตัวอย่าง ใช้จริงไม่ได้', 'Sample document, not valid'))}</p>
        <h4>${both(x('หนังสือรับรองการสำเร็จการศึกษา', 'Letter of graduation'))}</h4>
        <p>${both(x('ขอรับรองว่า นางสาวตัวอย่าง ใจดี รหัสนักศึกษา 0000000001', 'This certifies that Ms. Sample Jaidee, student ID 0000000001,'))}
        ${both(x(`เรียนครบ ${credits()} หน่วยกิต เกรดเฉลี่ย 3.12 และได้รับอนุมัติให้สำเร็จการศึกษา`, `completed ${credits()} credits with a GPA of 3.12 and has been approved to graduate.`))}</p>
        <div class="stamp">${both(x('อนุมัติจบ', 'Approved'))}</div></div>
        <div class="act">${btn('print', x('พิมพ์หรือบันทึก PDF', 'Print or save as PDF'), { cls: 'go' })}${btn('restart', x('เริ่มใหม่ทั้งหมด', 'Start over'))}</div>`;
    }
    const log = s.history.length ? `<details class="log"><summary>${both(x('ประวัติการดำเนินการ', 'History'))} (${s.history.length})</summary><ol>${s.history.map((h) => `<li>${both(h)}</li>`).join('')}</ol></details>` : '';
    return `<h3>${both(x('คำร้องขอสำเร็จการศึกษา', 'Graduation request'))}</h3>${steps(GRAD_STEPS, s.step)}${body}${log}`;
  }

  const badge = (r) => `<b class="res ${r}">${both(RESULT[r])}</b>`;

  function medView() {
    const { stage, scores, cuts, published, who } = s.med;
    const title = `<h3>${both(x('ผลสอบประมวลความรู้', 'Comprehensive exam results'))}</h3>`;
    if (stage === 'start') {
      return `${title}<p>${both(x('คุณเป็นเจ้าหน้าที่คณะแพทย์ มีไฟล์คะแนนสอบ 3 ส่วนของนักศึกษา 4 คน นำเข้า ตรวจ แล้วประกาศผล',
        'You are staff at a faculty of medicine with a score file: 4 students, 3 exam parts. Import it, check it, then publish.'))}</p>
        <div class="act">${btn('medImport', x('นำเข้าไฟล์ตัวอย่าง', 'Import the sample file'), { cls: 'go' })}</div>`;
    }
    if (stage === 'published') {
      const open = published.some((r) => overall(r, cuts) !== 'pass');
      const row = published[who];
      return `${title}<p>${both(x('ตอนนี้คุณเป็นนักศึกษา เลือกว่าเป็นใคร จะเห็นเฉพาะผลของตัวเอง', 'Now you are a student. Pick one and see only that result.'))}</p>
        <div class="act who">${EXAMINEES.map((e, i) => `<button type="button" data-do="medView" data-arg="${i}" aria-pressed="${i === who}">${both(e)}</button>`).join('')}</div>
        <div class="result"><h4>${both(EXAMINEES[who])} ${badge(overall(row, cuts))}</h4>
        <table><thead><tr><th scope="col">${both(x('ส่วนที่สอบ', 'Part'))}</th><th scope="col">${both(x('คะแนน', 'Score'))}</th><th scope="col">${both(x('เกณฑ์', 'Pass mark'))}</th><th scope="col">${both(x('ผล', 'Result'))}</th></tr></thead>
        <tbody>${PARTS.map((p, i) => `<tr><td>${both(p)}</td><td>${esc(row[i]) || '-'}</td><td>${esc(cuts[i])}</td><td>${badge(partResult(row[i], cuts[i]))}</td></tr>`).join('')}</tbody></table></div>
        <div class="act">${open ? btn('medRetake', x('กลับเป็นเจ้าหน้าที่ เปิดสอบแก้ตัว', 'Back to staff: open the retake'), { cls: 'go' })
          : `<p>${both(x('ผ่านครบทุกคนแล้ว', 'Everyone has passed.'))}</p>${btn('medImport', x('นำเข้าใหม่อีกรอบ', 'Import again'))}`}</div>`;
    }
    const input = (kind, r, c, v, label, off) =>
      `<input type="text" inputmode="decimal" maxlength="6" data-${kind}="${r},${c}" value="${esc(v)}" aria-label="${esc(label)}"${off ? ' disabled' : ''}>`;
    const locked = (r, c) => !!published && partResult(published[r][c], cuts[c]) === 'pass';
    return `${title}<p>${both(published ? x('กรอกคะแนนสอบแก้ตัว ช่องที่ผ่านแล้วแก้ไม่ได้', 'Enter the retake scores. Passed parts cannot be changed.')
      : x('ช่องแดงคือคะแนนผิด ลองแก้คะแนนหรือเกณฑ์ผ่านดู ผลเปลี่ยนทันที', 'Red means invalid. Change a score or a pass mark and the result updates at once.'))}</p>
      <div class="scores"><table><thead><tr><th scope="col">${both(x('นักศึกษา', 'Student'))}</th>${PARTS.map((p) => `<th scope="col">${both(p)}</th>`).join('')}<th scope="col">${both(x('ผล', 'Result'))}</th></tr></thead>
      <tbody><tr class="cut"><th scope="row">${both(x('เกณฑ์ผ่าน', 'Pass mark'))}</th>${cuts.map((v, c) => `<td>${input('cut', 0, c, v, `${PARTS[c].en} pass mark`, !!published)}</td>`).join('')}<td></td></tr>
      ${scores.map((row, r) => `<tr><th scope="row">${both(EXAMINEES[r])}</th>${row.map((v, c) => `<td>${input('score', r, c, v, `${EXAMINEES[r].en} ${PARTS[c].en}`, locked(r, c))}</td>`).join('')}<td data-res="${r}"></td></tr>`).join('')}</tbody></table></div>
      <div class="act">${btn('medPublish', x('ประกาศผล', 'Publish results'), { cls: 'go' })}<p id="med-note"></p></div>`;
  }
  /** Updates results while typing, without redrawing the inputs. */
  function paintScores() {
    const view = $('app-view');
    if (!view.querySelector('.scores')) return;
    const { scores, cuts } = s.med;
    view.querySelectorAll('[data-res]').forEach((td) => { td.innerHTML = badge(overall(scores[td.dataset.res], cuts)); });
    view.querySelectorAll('.scores input').forEach((el) => {
      const [r, c] = (el.dataset.score || el.dataset.cut).split(',');
      const v = el.dataset.score ? scores[r][c] : cuts[c];
      el.setAttribute('aria-invalid', String(el.dataset.score ? v !== '' && !inRange(v) : !inRange(v)));
    });
    const n = medErrors();
    view.querySelector('[data-do="medPublish"]').disabled = n > 0;
    $('med-note').innerHTML = n ? both(x(`ยังประกาศไม่ได้ คะแนนผิด ${n} ช่อง (ต้องเป็น 0 ถึง 100)`, `Cannot publish yet: ${n} invalid (must be 0 to 100)`)) : '';
  }

  const TABS = [
    ['enrol', 'blue', x('ลงทะเบียน', 'Enrolment'), enrolView],
    ['learn', 'yellow', x('เรียนออนไลน์', 'Online course'), learnView],
    ['grad', 'pink', x('ขอจบ', 'Graduation'), gradView],
    ['med', 'green', x('คณะแพทย์', 'Medicine'), medView],
  ];

  function traceView() {
    if (!s.trace.length) return `<p>${both(x('กดอะไรในระบบสักอย่าง ตรงนี้จะบอกว่าระบบตรวจอะไร และรัน SQL อะไร', 'Do anything in the system and this shows what it checks and which SQL it runs.'))}</p>`;
    const again = btn('restart', x('เริ่มใหม่ทั้งหมด', 'Start over'));
    return s.trace.map((e, i) => {
      const vals = e.params.map((p) => (p === null ? 'NULL' : typeof p === 'number' ? p : `'${esc(p)}'`)).join(', ');
      return `<details${i ? '' : ' open'}><summary>${both(e.title)}</summary><ul>${e.checks.map((c) =>
        `<li class="${c.ok ? 'good' : 'bad'}">${both(c)}</li>`).join('')}</ul><pre tabindex="0"><code>${e.sql}</code></pre>${vals ? `<p class="vals">${both(x('ค่าที่ส่ง', 'Values'))}: ${vals}</p>` : ''}</details>`;
    }).join('') + again;
  }

  /** The student card at the top of the page: same record, one button to the next thing to do. */
  let cardHtml = '';
  function cardView() {
    const learnt = s.graded;
    const enrolled = s.enrol[ONLINE] === 'paid';
    const end = s.step === GRADUATED;
    const now = end ? 3 : learnt ? 2 : enrolled ? 1 : 0;
    const next = [
      ['enrol', x('เริ่มลงทะเบียน', 'Start enrolling')], ['learn', x('เข้าเรียน GE301', 'Study GE301')],
      ['grad', s.step ? x('ทำคำร้องต่อ', 'Continue the request') : x('ยื่นขอจบ', 'Request graduation')], ['grad', x('ดูเอกสาร', 'See the document')],
    ][now];
    const html = `<dl class="fields">
        <div><dt>${both(x('ชื่อ', 'Name'))}</dt><dd>${both(x('นางสาวตัวอย่าง ใจดี', 'Ms. Sample Jaidee'))}</dd></div>
        <div><dt>${both(x('รหัสนักศึกษา', 'Student ID'))}</dt><dd>0000000001</dd></div>
        <div><dt>${both(x('หน่วยกิตสะสม', 'Credits'))}</dt><dd>${credits()} / ${NEEDED}</dd></div></dl>
      ${steps(TABS.slice(0, 3).map((v) => v[2]), now)}
      <div class="task-btns">${btn('go', next[1], { cls: 'go', arg: next[0] })}</div>
      ${end ? `<div class="stamp">${both(x('อนุมัติจบ', 'Approved'))}</div>` : ''}`;
    // Redraw only on change, so the stamp lands once.
    if (html !== cardHtml) { $('card').innerHTML = html; cardHtml = html; }
  }

  function render() {
    const tab = TABS.find((v) => v[0] === s.tab) || TABS[0];
    $('app-tabs').innerHTML = TABS.map(([id, color, name]) =>
      `<button type="button" role="tab" id="app-${id}" class="${color}" aria-controls="app-panel" aria-selected="${id === tab[0]}" tabindex="${id === tab[0] ? 0 : -1}" data-do="go" data-arg="${id}"><b>${both(name)}</b></button>`).join('');
    const panel = $('app-panel');
    panel.className = tab[1];
    panel.setAttribute('aria-labelledby', `app-${tab[0]}`);
    const openLog = panel.querySelector('.log')?.open;
    $('app-view').innerHTML = tab[3]();
    if (openLog && $('app-view').querySelector('.log')) $('app-view').querySelector('.log').open = true;
    $('app-msg').className = s.msg?.bad ? 'msg bad' : 'msg';
    $('app-msg').innerHTML = s.msg ? both(s.msg) : '';
    $('app-trace').innerHTML = traceView();
    cardView();
    paintPlayer();
    paintScores();
    save();
  }

  function run(action, arg, form) {
    if (action !== 'print') s.msg = null;
    ACTIONS[action](arg, form);
    render();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('#system [data-do], #card [data-do]');
    if (!b || b.disabled) return;
    const { do: action, arg } = b.dataset;
    const fromCard = !!b.closest('#card');
    run(action, arg);
    if (fromCard) { $('system').scrollIntoView(); $(`app-${s.tab}`).focus({ preventScroll: true }); return; }
    // Rendering replaces the pressed button, so put focus back on it or on the next useful one.
    const view = $('app-view');
    const target = b.getAttribute('role') === 'tab' ? $(`app-${s.tab}`)
      : [...view.querySelectorAll('button:not(:disabled)')].find((n) => n.dataset.arg === arg && arg !== '')
        || view.querySelector(`[data-do="${action}"]:not(:disabled)`) || view.querySelector('.go:not(:disabled)') || view.querySelector('button:not(:disabled)');
    if (target) target.focus({ preventScroll: true });
  });
  $('app-view').addEventListener('input', (e) => {
    const { score, cut } = e.target.dataset;
    if (!score && !cut) return;
    const [r, c] = (score || cut).split(',');
    const v = e.target.value.trim();
    if (score) s.med.scores[r][c] = v; else s.med.cuts[c] = v;
    paintScores();
    save();
  });
  document.addEventListener('submit', (e) => {
    const action = e.target.dataset.form;
    if (!action) return;
    e.preventDefault();
    run(action, '', e.target);
    $('app-panel').scrollIntoView({ block: 'nearest' });
  });
  $('app-tabs').addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: TABS.length - 1 }[e.key];
    if (!by) return;
    const i = TABS.findIndex((v) => v[0] === s.tab);
    run('go', TABS[(i + by) % TABS.length][0]);
    $(`app-${s.tab}`).focus();
  });
  render();
})();
