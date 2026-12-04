/* ============================================================
   🧩 ระลอก 0 ของงานวิจัยคลังโจทย์ "หลายวิธีคิด" (2026-12-01) — ฝั่ง engine
   ไฟล์ที่คุม: js/quiz-seen.js · js/quiz-extras.js · js/game-quiz.js · js/house.js (การ์ดเควสต์)

     QX1 ตัวสุ่ม "ข้อที่ยังไม่เคยเห็นก่อน" — 4 รอบแรกของหมวด 40 ข้อต้องไม่ซ้ำเลย · ยังเรียงง่าย→ยาก
     QX2 กระจายวิธีคิด (k) ≥ 3 แบบต่อรอบ + ข้อเรื่องเดียวกัน (pid) มาติดกัน
     QX3 ฟิลด์ใหม่วาดได้จริง: passage · grid (emoji ล้วน ห้าม SVG) · bars · numline (ซ่อนเลขใต้ '?')
     QX4 ข้อเดิม (ไม่มีฟิลด์ใหม่) — กล่องเสริมทุกใบซ่อน · มีแค่ปุ่มฟังโจทย์
     QX5 🔒 แถวแพทเทิร์นเป็น emoji จริง ไม่ใช่ SVG (กฎรวม 2026-08-22 · เดิมถูกแปลงเป็น SVG)
     QX6 ปุ่ม 🔊 อ่าน say/เรื่อง+คำถาม · ไม่อ่านตัวเลือก · ไทย/อังกฤษแยกเสียง · ปุ่มใหญ่สำหรับเตรียม–ป.1
     QX7 ประวัติ "เคยเห็น" ไปกับไฟล์ย้ายข้อมูล (export → import) และถูกล้างตอนรีเซ็ตคะแนน
     QX8 การ์ดเควสต์โหมดบ้านวาดฟิลด์ใหม่ด้วยตัววาดเดียวกัน
   ⚠ ไม่แตะคลังจริง (js/qbank/*) — ฉีดหมวดปลอมเข้า CATS ตอนรันเท่านั้น
   ============================================================ */
const { test, expect } = require('@playwright/test');

const CHILD = { id: 'qx-kid', name: 'ทดสอบคลัง', emoji: '🧩', birthDate: '2018-06-01' };

async function boot(page){
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(c => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    localStorage.setItem('p1quiz_music', 'off');
    window.__TUT_OFF = true;
  }, CHILD);
  await page.goto('/');
  await page.waitForFunction(() => typeof CATS !== 'undefined' && !!window.OwlQuizSeen && !!window.OwlQuizExtras);
  await page.evaluate(id => { activateChild(id); }, CHILD.id);
  return errs;
}
/* หมวดปลอม — grade ที่ไม่มีไฟล์คลัง ⇒ OwlQBank.ready() เป็นจริงทันที startQuiz ไม่ต้องรอโหลด */
async function addCat(page, cat){
  await page.evaluate(c => {
    const old = CATS.findIndex(x => x.id === c.id);
    if(old >= 0) CATS.splice(old, 1);
    CATS.push(Object.assign({name:'หมวดทดสอบ', emoji:'🧪', color:'#7EC6F5', light:'#DDF0FC'}, c));
  }, cat);
}
const mkQs = (n, extra) => Array.from({length:n}, (_, i) => Object.assign(
  {q:'ข้อทดสอบที่ ' + i, choices:['ก' + i, 'ข' + i, 'ค' + i, 'ง' + i], correct:0, explain:'อธิบาย ' + i, tier:1 + (i % 4)},
  extra ? extra(i) : {}));
/* เล่น 1 รอบโดยไม่กดตอบ — แสดงทุกข้อ (renderQuestion จดว่าเห็นแล้ว) คืนข้อความโจทย์ตามลำดับ */
function playRound(page, id){
  return page.evaluate(id => {
    startQuiz(id);
    const out = [];
    for(let i = 0; i < state.questions.length; i++){
      state.qIndex = i; renderQuestion();
      out.push({q: state.src[i].q, tier: state.src[i].tier || 1, k: state.src[i].k || '', pid: state.src[i].pid || ''});
    }
    return out;
  }, id);
}

test('QX1: ตัวสุ่มหยิบข้อที่ยังไม่เคยเห็นก่อน — 4 รอบ × 10 ข้อจากคลัง 40 ข้อ ไม่ซ้ำเลย', async ({ page }) => {
  const errs = await boot(page);
  await addCat(page, {id:'zz-seen', grade:'zz', poolPick:10, questions: mkQs(40)});
  const all = [];
  for(let r = 0; r < 4; r++){
    const round = await playRound(page, 'zz-seen');
    expect(round.length).toBe(10);
    /* ยังเรียงง่าย→ยากเหมือนเดิม และเกลี่ย tier ครบ 4 ระดับ */
    const tiers = round.map(x => x.tier);
    expect(tiers).toEqual(tiers.slice().sort((a, b) => a - b));
    expect(new Set(tiers).size).toBe(4);
    all.push(...round.map(x => x.q));
  }
  expect(new Set(all).size, 'รอบ 1-4 ต้องไม่เจอข้อซ้ำ').toBe(40);
  /* รอบที่ 5 = เริ่มรอบใหม่ (คลังหมด) ต้องยังได้ครบ 10 ข้อ */
  const r5 = await playRound(page, 'zz-seen');
  expect(r5.length).toBe(10);
  /* เก็บเป็น bitset ก้อนเล็กใต้คีย์ของเด็กคนนี้ ไม่ใช่รายการ hash */
  const raw = await page.evaluate(id => localStorage.getItem('p1quiz_seen_' + id), CHILD.id);
  const obj = JSON.parse(raw);
  expect(typeof obj.c['zz-seen']).toBe('string');
  expect(raw.length).toBeLessThan(120);
  /* แทรกข้อใหม่กลางอาเรย์ (แบบที่ทีมเขียนโจทย์ทำ) — ช่องของข้อผูกกับ hash เนื้อโจทย์ ไม่ใช่ index
     ⇒ ข้อเดิมที่เห็นแล้วต้องยังนับว่าเห็นแล้วเกือบทั้งหมด (linear probing ขยับได้แค่ข้อในกลุ่มช่องติดกัน)
     ⚠ ใช้ชุดที่จดแบบกำหนดตายตัว (ไม่ใช่จากการสุ่ม) ผลจึงเหมือนเดิมทุกรอบ */
  const kept = await page.evaluate(() => {
    const qs0 = Array.from({length:40}, (_, i) => ({q:'ข้อคงที่ ' + i, choices:['ก', 'ข', 'ค', 'ง' + i], correct:0, explain:'x', tier:1 + (i % 4)}));
    const c = {id:'zz-ins', questions: qs0};
    qs0.filter((_, i) => i % 2 === 0).forEach(q => OwlQuizSeen.mark(c, q));
    const before = qs0.map(q => OwlQuizSeen.isSeen(c, q));
    const qs = qs0.slice();
    qs.splice(7, 0, {q:'ข้อใหม่แทรกกลาง', choices:['1', '2', '3', '4'], correct:0, explain:'x', tier:2});
    qs.splice(30, 0, {q:'ข้อใหม่แทรกกลาง 2', choices:['1', '2', '3', '5'], correct:0, explain:'x', tier:3});
    const c2 = {id:'zz-ins', questions: qs};
    const flips = qs0.filter((q, i) => OwlQuizSeen.isSeen(c2, q) !== before[i]).length;
    const byIndex = qs.filter((q, i) => i < 40 && OwlQuizSeen.isSeen(c2, q) !== (i % 2 === 0)).length;
    return {flips, byIndex, seen: before.filter(Boolean).length};
  });
  expect(kept.seen).toBe(20);
  expect(kept.flips, 'แทรก 2 ข้อ ข้อเดิมต้องเพี้ยนไม่เกิน 2 ข้อ').toBeLessThanOrEqual(2);
  expect(kept.byIndex, 'ถ้าผูกกับ index จะเพี้ยนเยอะ — ตัวเทียบให้เห็นว่า hash ดีกว่า').toBeGreaterThan(kept.flips);
  expect(errs).toEqual([]);
});

test('QX2: 1 รอบได้ ≥ 3 วิธีคิด (k) · ข้อเรื่องเดียวกัน (pid) มาติดกันเรียงตามคลัง', async ({ page }) => {
  const errs = await boot(page);
  /* 34 ข้อเป็น K1 ล้วน + 6 ข้อกระจาย 3 วิธีคิด ⇒ สุ่มธรรมดามักได้แค่ K1 */
  await addCat(page, {id:'zz-k', grade:'zz', poolPick:10,
    questions: mkQs(40, i => ({k: i < 34 ? 'K1' : ['R7', 'A9', 'R16'][i % 3]}))});
  for(let r = 0; r < 4; r++){
    const round = await playRound(page, 'zz-k');
    expect(new Set(round.map(x => x.k)).size, 'รอบที่ ' + (r + 1)).toBeGreaterThanOrEqual(3);
  }
  /* เรื่องอ่าน 2 เรื่อง เรื่องละ 3 ข้อ (tier เดียวกัน) */
  await addCat(page, {id:'zz-pid', grade:'zz', poolPick:6,
    questions: mkQs(12, i => i < 6 ? {pid:'zz-' + Math.floor(i / 3), passage:'เรื่องที่ ' + Math.floor(i / 3), tier:1}
                                   : {tier:2})});
  const round = await playRound(page, 'zz-pid');
  const pids = round.map(x => x.pid);
  const firstAt = {};
  pids.forEach((p, i) => { if(p && firstAt[p] == null) firstAt[p] = i; });
  Object.keys(firstAt).forEach(p => {
    const n = pids.filter(x => x === p).length;
    expect(pids.slice(firstAt[p], firstAt[p] + n).every(x => x === p), 'ข้อของ ' + p + ' ต้องติดกัน').toBe(true);
    const qs = round.filter(x => x.pid === p).map(x => Number(x.q.replace(/\D/g, '')));
    expect(qs).toEqual(qs.slice().sort((a, b) => a - b));
  });
  /* เรื่องอ่านของจริงมีข้อคนละ tier ในเรื่องเดียวกัน (1,2,2) — ทั้งก้อนยังต้องติดกัน และลำดับรวมยังไล่ง่าย→ยาก
     (บั๊กที่เจอตอนรวมคลัง ป.1: ก้อนถูกวางตาม tier ของข้อแรกโดยไม่ดูข้างใน ⇒ ได้ 1,[1,2,2],1,2) */
  await addCat(page, {id:'zz-pidmix', grade:'zz', poolPick:10,
    questions: mkQs(26, i => i < 6 ? {pid:'zm-' + Math.floor(i / 3), passage:'เรื่องที่ ' + Math.floor(i / 3), tier: i % 3 ? 2 : 1}
                                   : {tier: 1 + (i % 3)})});
  for(let r = 0; r < 6; r++){
    const rd = await playRound(page, 'zz-pidmix');
    const tiers = rd.map(x => x.tier);
    expect(tiers, 'รอบที่ ' + (r + 1) + ' ต้องไล่ง่าย→ยาก: ' + tiers.join(',')).toEqual(tiers.slice().sort((a, b) => a - b));
    const ps = rd.map(x => x.pid), first = {};
    ps.forEach((p, i) => { if(p && first[p] == null) first[p] = i; });
    Object.keys(first).forEach(p => {
      const n = ps.filter(x => x === p).length;
      expect(ps.slice(first[p], first[p] + n).every(x => x === p), 'ข้อของ ' + p + ' ต้องติดกัน').toBe(true);
    });
  }
  expect(errs).toEqual([]);
});

test('QX2b: โจทย์ท้าทาย (tier 5) รอบละไม่เกิน 1 ข้อ · อยู่ท้ายรอบ · ไม่โผล่ทุกรอบ · ข้อยังครบ', async ({ page }) => {
  /* ป.6 เก็บโจทย์จำนวนลบ (เกินหลักสูตร) ไว้เป็น tier 5 หมวดละไม่กี่ข้อ — ถ้าเกลี่ยเท่า tier อื่น
     เด็กจะเจอ 2-3 ข้อทุกรอบและเป็นข้อเดิมวนซ้ำ */
  const errs = await boot(page);
  await addCat(page, {id:'zz-chal', grade:'zz', poolPick:10,
    questions: mkQs(64, i => ({tier: i >= 60 ? 5 : 1 + (i % 3), k: ['R1', 'R2', 'R7', 'A1'][i % 4]}))});
  let withChal = 0;
  for(let r = 0; r < 12; r++){
    const rd = await playRound(page, 'zz-chal');
    expect(rd.length, 'รอบที่ ' + (r + 1)).toBe(10);
    const n5 = rd.filter(x => x.tier === 5).length;
    expect(n5, 'รอบที่ ' + (r + 1) + ' ข้อท้าทายเกิน 1').toBeLessThanOrEqual(1);
    if(n5){ withChal++; expect(rd[rd.length - 1].tier, 'ข้อท้าทายต้องอยู่ท้ายรอบ').toBe(5); }
    const ts = rd.map(x => x.tier);
    expect(ts).toEqual(ts.slice().sort((a, b) => a - b));
  }
  expect(withChal, 'ข้อท้าทาย 4 จาก 64 ข้อ ต้องไม่โผล่ทุกรอบ').toBeLessThan(12);
  /* หมวดเล็กที่ข้อปกติไม่พอ — ต้องยังได้ครบจำนวนเสมอ (เติมด้วยข้อท้าทายได้) */
  await addCat(page, {id:'zz-chal2', grade:'zz', poolPick:10,
    questions: mkQs(12, i => ({tier: i >= 7 ? 5 : 1 + (i % 2)}))});
  expect((await playRound(page, 'zz-chal2')).length).toBe(10);
  expect(errs).toEqual([]);
});

const RICH = [
  {q:'ช่อง ❓ ควรเป็นอะไร?', grid:[['🍎','🍌','🍇'],['🍌','🍇','🍎'],['🍇','🍎','❓']],
   choices:['🍌','🍎','🍇','🍉'], correct:0, explain:'แต่ละแถวมีผลไม้ครบ 3 ชนิด', tier:1, k:'R1'},
  {q:'แมวมากกว่าหมากี่ตัว?', bars:{unit:'ตัว', items:[{label:'แมว', v:7, e:'🐱'}, {label:'หมา', v:4, e:'🐶'}, {label:'นก', v:2}]},
   choices:['3', '4', '7', '11'], correct:0, explain:'7 − 4 = 3', tier:1, k:'A6'},
  {q:'ลูกศรชี้เลขอะไร?', numline:{from:0, to:20, step:2, marks:[{v:14, label:'?'}]},
   choices:['14', '12', '16', '7'], correct:0, explain:'นับทีละ 2', tier:1, k:'K3'},
  {q:'ต้นกล้ารู้สึกอย่างไร?', passage:'ต้นกล้าปลูกถั่วไว้หน้าบ้าน\nทุกเช้าเขารดน้ำ วันนี้ถั่วงอกแล้ว', pid:'zz-p-1',
   choices:['ดีใจ', 'เสียใจ', 'โกรธ', 'กลัว'], correct:0, explain:'ถั่วงอกตามที่ตั้งใจ', tier:1, k:'R6a'},
];

test('QX3: ฟิลด์ใหม่วาดได้จริง — เรื่องอ่าน · ตาราง emoji · แผนภูมิแท่ง · เส้นจำนวน', async ({ page }) => {
  const errs = await boot(page);
  await addCat(page, {id:'zz-rich', grade:'p1', poolPick:4, questions: RICH.map(q => Object.assign({}, q, {tier:1}))});
  await page.evaluate(() => window.OwlQBank.load('p1'));
  const seen = await page.evaluate(() => {
    startQuiz('zz-rich');
    const out = {};
    for(let i = 0; i < state.questions.length; i++){
      state.qIndex = i; renderQuestion();
      const q = state.questions[i];
      const kind = q.grid ? 'grid' : q.bars ? 'bars' : q.numline ? 'numline' : 'passage';
      const btns = Array.from(document.querySelectorAll('#choice-grid .choice-btn'));
      out[kind] = {
        passageShown: !document.getElementById('q-passage').hidden,
        passageText: (document.querySelector('#q-passage .q-passage-t') || {}).textContent || '',
        visualShown: !document.getElementById('q-visual').hidden,
        cells: Array.from(document.querySelectorAll('#q-visual .q-grid-cell')).map(c => c.textContent),
        missing: document.querySelectorAll('#q-visual .q-grid-missing').length,
        gridSvg: document.querySelectorAll('#q-visual .q-grid svg').length,
        barPaths: document.querySelectorAll('#q-visual .q-bars-svg path').length,
        svgText: Array.from(document.querySelectorAll('#q-visual svg text')).map(t => t.textContent),
        emojiBtn: btns.every(b => b.classList.contains('choice-emoji')),
        btnText: btns.map(b => b.textContent),
        qText: document.getElementById('q-text').textContent,
      };
    }
    return out;
  });
  /* 📖 เรื่องอ่าน */
  expect(seen.passage.passageShown).toBe(true);
  expect(seen.passage.passageText).toContain('ต้นกล้าปลูกถั่ว');
  expect(seen.passage.visualShown).toBe(false);
  /* 🔲 ตาราง: 9 ช่อง emoji จริง · ช่อง ❓ ไฮไลต์ · ห้ามมี SVG · ปุ่มตัวเลือกตัวใหญ่แบบ emoji */
  expect(seen.grid.cells.length).toBe(9);
  expect(seen.grid.cells[0]).toBe('🍎');
  expect(seen.grid.missing).toBe(1);
  expect(seen.grid.gridSvg).toBe(0);
  expect(seen.grid.emojiBtn).toBe(true);
  expect(seen.grid.passageShown).toBe(false);
  /* 📊 แผนภูมิแท่ง: 3 แท่ง + ตัวเลข + ชื่อ */
  expect(seen.bars.barPaths).toBe(3);
  expect(seen.bars.svgText).toEqual(expect.arrayContaining(['7', '4', '2', 'แมว', 'หมา', 'นก', '🐱']));
  expect(seen.bars.emojiBtn).toBe(false);
  /* 📏 เส้นจำนวน: ป้าย '?' ที่ 14 และ **ห้ามมีเลข 14 ใต้ขีด** (ไม่งั้นเฉลยโผล่) */
  expect(seen.numline.svgText).toContain('?');
  expect(seen.numline.svgText).toContain('12');
  expect(seen.numline.svgText).not.toContain('14');
  expect(errs).toEqual([]);
});

test('QX4: ข้อเดิมที่ไม่มีฟิลด์ใหม่ — กล่องเสริมซ่อนหมด หน้าตาเหมือนเดิม (มีแค่ปุ่มฟังโจทย์เพิ่ม)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => window.OwlQBank.load('p3'));
  const id = await page.evaluate(() => (CATS.find(c => c.grade === 'p3' && !c.type && !c.mode && c.poolPick && c.questions.length) || {}).id);
  expect(id).toBeTruthy();
  const r = await page.evaluate(id => {
    startQuiz(id);
    return {
      passage: document.getElementById('q-passage').hidden,
      visual: document.getElementById('q-visual').hidden,
      speak: !document.getElementById('q-speak-row').hidden,
      big: !!document.querySelector('#q-speak-row .q-speak-big'),
      n: state.questions.length,
    };
  }, id);
  expect(r.passage).toBe(true);
  expect(r.visual).toBe(true);
  expect(r.speak).toBe(true);
  expect(r.big, 'ป.3 ปุ่มฟังโจทย์แบบเล็ก').toBe(false);
  expect(r.n).toBe(10);
  expect(errs).toEqual([]);
});

test('QX5: 🔒 แถวแพทเทิร์นเป็น emoji จริง — ห้ามแปลงเป็น SVG (ปุ่มคำตอบเป็น emoji ต้องเป็นชุดเดียวกัน)', async ({ page }) => {
  /* กลับด้านจากพฤติกรรมเดิม (2026-08-20 แถวนี้ถูกแปลงเป็น SVG ผ่าน OwlIcons.text) ตามกฎรวม 2026-08-22
     "ที่ไหนโจทย์กับคำตอบต้องเป็นของชุดเดียวกัน ให้ใช้ emoji ทั้งคู่" — แบบเดียวกับเกมทายเงา (IM5) */
  const errs = await boot(page);
  await page.evaluate(() => window.OwlQBank.load('prep-p1'));
  const r = await page.evaluate(() => {
    /* หมวดนี้มีข้อแบบอื่นปนแล้ว (ตาราง grid · ข้อความ) ⇒ เริ่มรอบใหม่จนข้อแรกเป็นข้อที่มีแถวแพทเทิร์นจริง */
    for(let i = 0; i < 60; i++){ startQuiz('pattern'); if(state.questions[0] && state.questions[0].pattern) break; }
    const q = state.questions[0];
    const tiles = Array.from(document.querySelectorAll('#q-emoji .pattern-row .pat-tile:not(.pat-missing)'));
    return {
      svg: document.querySelectorAll('#q-emoji .pattern-row svg').length,
      tiles: tiles.map(t => t.textContent),
      pattern: q.pattern,
      emojiBtn: Array.from(document.querySelectorAll('#choice-grid .choice-btn')).every(b => b.classList.contains('choice-emoji')),
    };
  });
  expect(r.pattern && r.pattern.length).toBeGreaterThan(1);
  expect(r.svg).toBe(0);
  expect(r.tiles).toEqual(r.pattern);
  expect(r.emojiBtn).toBe(true);
  expect(errs).toEqual([]);
});

test('QX6: ปุ่ม 🔊 อ่าน say / เรื่อง+คำถาม · ไม่อ่านตัวเลือก · แยกเสียงไทย/อังกฤษ', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(() => {
    const X = window.OwlQuizExtras;
    return {
      say: X.speechText({say:'ฟังคำว่า ปลา', q:'เสียงต้นคืออะไร?', choices:['ป', 'บ', 'ม', 'น']}),
      both: X.speechText({passage:'มะลิไปตลาด', q:'มะลิไปไหน? 🛒', choices:['ตลาด', 'บ้าน', 'วัด', 'โรงเรียน']}),
      segs: X.segments('คำว่า "red apple" แปลว่าอะไร?').map(s => s.lang),
      blank: X.segments(X.cleanText('She ___ to school.')).map(s => s.text).join('|'),
    };
  });
  expect(r.say).toBe('ฟังคำว่า ปลา');
  expect(r.both).toContain('มะลิไปตลาด');
  expect(r.both).toContain('มะลิไปไหน?');
  expect(r.both).not.toContain('โรงเรียน');
  expect(r.both).not.toContain('🛒');
  expect(r.segs).toEqual(['th', 'en', 'th']);
  expect(r.blank).toContain('blank');

  /* กดปุ่มจริงในหน้าทำโจทย์ (หมวด ป.1 = ปุ่มใหญ่) แล้วดักสิ่งที่ส่งเข้า speechSynthesis */
  await addCat(page, {id:'zz-say', grade:'p1', poolPick:1,
    questions:[{q:'คำว่า "cat" ขึ้นต้นด้วยเสียงอะไร?', choices:['ค', 'ก', 'ต', 'บ'], correct:0, explain:'x', tier:1}]});
  await page.evaluate(() => window.OwlQBank.load('p1'));
  const spoken = await page.evaluate(() => {
    const rec = [];
    /* ⚠ utterance เงียบ ' ' ของ primeSpeechOnce() (อุ่นเครื่องครั้งแรก) ไม่นับ */
    try{ speechSynthesis.speak = u => { if(String(u.text).trim()) rec.push({t:u.text, l:u.lang}); }; speechSynthesis.cancel = () => {}; }catch(e){}
    startQuiz('zz-say');
    const b = document.querySelector('#q-speak-row .q-speak-btn');
    const big = !!(b && b.classList.contains('q-speak-big'));
    const svg = !!(b && b.querySelector('svg'));
    if(b) b.click();
    return {rec, big, svg};
  });
  expect(spoken.big).toBe(true);
  expect(spoken.svg, 'ไอคอนปุ่มต้องเป็น SVG').toBe(true);
  expect(spoken.rec.map(x => x.l)).toEqual(['th-TH', 'en-US', 'th-TH']);
  expect(spoken.rec.map(x => x.t).join(' ')).not.toContain('บ');   /* ไม่อ่านตัวเลือก */
  expect(errs).toEqual([]);
});

test('QX7: ประวัติ "เคยเห็น" ไปกับไฟล์ย้ายข้อมูล และถูกล้างตอนรีเซ็ตคะแนน', async ({ page }) => {
  const errs = await boot(page);
  await addCat(page, {id:'zz-x', grade:'zz', poolPick:10, questions: mkQs(40)});
  await playRound(page, 'zz-x');
  /* export → ดักไฟล์ที่ดาวน์โหลด */
  const file = await page.evaluate(async () => {
    let blob = null;
    const oc = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'blob:x'; };
    const ac = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function(){};
    try{ exportChildData(); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ac; }
    return blob ? await blob.text() : '';
  });
  const obj = await page.evaluate(t => {
    const bin = atob(t.trim());
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
  }, file);
  expect(obj.seen && obj.seen.c && typeof obj.seen.c['zz-x']).toBe('string');
  /* import ลงเครื่องใหม่ (ล้างเด็กทิ้งก่อน) แล้วตัวสุ่มต้องจำได้ว่าเห็น 10 ข้อแล้ว */
  const restored = await page.evaluate(async t => {
    localStorage.removeItem('p1quiz_seen_qx-kid');
    children = []; saveChildren();
    OwlQuizSeen.forget();
    importChildData(new File([t], 'owlkids_data'));
    await new Promise(r => setTimeout(r, 400));
    activateChild('qx-kid');
    return OwlQuizSeen.seenCount(CATS.find(c => c.id === 'zz-x'));
  }, file);
  expect(restored).toBe(10);
  /* รีเซ็ตคะแนนของเด็กคนนี้ = ข้อกลับมาเป็น "ยังไม่เคยเห็น" */
  await page.evaluate(() => {
    activateChild('qx-kid');
    document.getElementById('reset-progress-btn').click();
  });
  await Promise.all([
    page.waitForEvent('load'),
    page.evaluate(() => document.getElementById('modal-confirm-btn').click()),
  ]);
  const left = await page.evaluate(() => localStorage.getItem('p1quiz_seen_qx-kid'));
  expect(left).toBeNull();
  expect(errs).toEqual([]);
});

test('QX8: การ์ดเควสต์โหมดบ้านวาดเรื่องอ่าน/ตาราง/ปุ่มฟังโจทย์ด้วยตัววาดเดียวกัน', async ({ page }) => {
  test.setTimeout(120_000);
  const errs = await boot(page);
  /* ฉีดหมวดก่อนเข้าเมือง — คลังของโหมดบ้านแคชรายชั้นตอนเข้าเมือง */
  await page.evaluate(() => window.OwlQBank.load('p2'));
  await addCat(page, {id:'zz-house', grade:'p2', poolPick:4, questions: RICH.map(q => Object.assign({}, q))});
  await page.evaluate(() => {
    const k = 'p1quiz_house_qx-kid';
    localStorage.setItem(k, JSON.stringify({v:1, mapV:3, tut:{skip:true},
      char:{gender:0, hair:0, hairC:0, eyes:1, eyeC:0, shirt:5, bottom:0, shoes:0}}));
  });
  await page.locator('#house-entry-btn').dispatchEvent('click');
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready && window.__houseDbg.ready(), null, { timeout: 60000 });
  await page.waitForFunction(() => !!(window.HouseQuestUI && window.HouseQuests), null, { timeout: 30000 });
  const read = () => page.evaluate(() => ({
    passage: (document.querySelector('#hqz-stage .q-passage-t') || {}).textContent || '',
    cells: document.querySelectorAll('#hqz-stage .q-grid-cell').length,
    gridSvg: document.querySelectorAll('#hqz-stage .q-grid svg').length,
    speak: !!document.querySelector('#hqz-stage .q-speak-btn'),
    emojiCh: Array.from(document.querySelectorAll('#hqz-stage .hqz-choice')).every(b => b.classList.contains('hqz-ch-emoji')),
    bars: document.querySelectorAll('#hqz-stage .q-bars-svg').length,
  }));
  await page.evaluate(() => window.HouseQuestUI.playTest({mech:'quiz', gid:'p2', catId:'zz-house', qIdx:0, title:'🧪'}));
  await page.waitForTimeout(300);
  const g = await read();
  expect(g.cells).toBe(9);
  expect(g.gridSvg).toBe(0);
  expect(g.emojiCh).toBe(true);
  expect(g.speak).toBe(true);
  await page.evaluate(() => window.HouseQuestUI.close());
  await page.evaluate(() => window.HouseQuestUI.playTest({mech:'quiz', gid:'p2', catId:'zz-house', qIdx:3, title:'🧪'}));
  await page.waitForTimeout(300);
  const p = await read();
  expect(p.passage).toContain('ต้นกล้าปลูกถั่ว');
  await page.evaluate(() => window.HouseQuestUI.close());
  await page.evaluate(() => window.HouseQuestUI.playTest({mech:'quiz', gid:'p2', catId:'zz-house', qIdx:1, title:'🧪'}));
  await page.waitForTimeout(300);
  expect((await read()).bars).toBe(1);
  expect(errs).toEqual([]);
});
