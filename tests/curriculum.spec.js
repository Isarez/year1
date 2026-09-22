const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* กติกาข้อมูลที่ต้องจริงเสมอ — เทสนี้แทนสคริปต์ตรวจที่เคยรันมือ */
test('ข้อมูลหมวดถูกต้องตามกติกาโปรเจค', async ({ page }) => {
  await openApp(page);
  /* 📚 คลังโจทย์โหลดตามระดับชั้น (OwlQBank) — เทสนี้ตรวจทุกชั้น จึงต้องดึงมาให้ครบก่อน */
  await page.evaluate(() => window.OwlQBank.loadAll());
  const r = await page.evaluate(() => {
    const problems = [];
    const ids = CATS.map(c => c.id);
    ids.filter((v, i) => ids.indexOf(v) !== i).forEach(d => problems.push('id ซ้ำ: ' + d));
    // emoji ของหมวดต้องไม่ซ้ำ "ภายในระดับชั้นเดียวกัน" (สมุดสติกเกอร์แยกตามชั้น)
    const byGrade = {};
    CATS.forEach(c => { const g = c.grade || 'prep'; (byGrade[g] = byGrade[g] || []).push(c); });
    Object.entries(byGrade).forEach(([g, list]) => {
      const em = list.map(c => c.emoji);
      [...new Set(em.filter((v, i) => em.indexOf(v) !== i))].forEach(d => problems.push(g + ' emoji ซ้ำ: ' + d));
    });
    // ล็อกต้องชี้หมวดที่มีอยู่จริงและไม่เป็นวงจร
    Object.entries(CAT_REQUIRES).forEach(([k, v]) => {
      if (!ids.includes(k)) problems.push('CAT_REQUIRES มี id ที่ไม่มีอยู่: ' + k);
      if (!ids.includes(v)) problems.push(k + ' ต้องการ ' + v + ' ที่ไม่มีอยู่');
      const seen = new Set(); let cur = k, n = 0;
      while (CAT_REQUIRES[cur] && n++ < 60) {
        if (seen.has(cur)) { problems.push('วงจรล็อกที่ ' + k); break; }
        seen.add(cur); cur = CAT_REQUIRES[cur];
      }
    });
    // คลังโจทย์ต้องพอกับ poolPick และมีคำอธิบายครบ
    CATS.filter(c => c.questions).forEach(c => {
      if (c.poolPick && c.questions.length < c.poolPick) problems.push(c.id + ' คลังน้อยกว่า poolPick');
      c.questions.forEach(q => {
        if (new Set(q.choices).size !== q.choices.length) problems.push(c.id + ' ตัวเลือกซ้ำ: ' + q.q.slice(0, 30));
        if (!q.explain) problems.push(c.id + ' ไม่มีคำอธิบาย: ' + q.q.slice(0, 30));
        if (q.correct == null || q.correct < 0 || q.correct >= q.choices.length)
          problems.push(c.id + ' index คำตอบผิด: ' + q.q.slice(0, 30));
      });
    });
    return problems;
  });
  expect(r, r.join('\n')).toEqual([]);
});

test('icon ของทุกหมวดต้องโหลดได้จริง', async ({ page, baseURL }) => {
  await openApp(page);
  const icons = await page.evaluate(() => [...new Set(CATS.map(c => c.icon))]);
  const missing = [];
  for (const ic of icons) {
    const res = await page.request.head(baseURL + '/' + ic);
    if (res.status() !== 200) missing.push(ic + ' → ' + res.status());
  }
  expect(missing, missing.join('\n')).toEqual([]);
});

/* 📚 คลังโจทย์แยกไฟล์รายชั้น (OwlQBank) — ไฟล์ js/qbank/<ชื่อไฟล์>.js ต้องลงทะเบียนด้วย **id ระดับชั้น**
   ไม่ใช่ชื่อไฟล์ ⚠ prep.js เคยเรียก attach('prep') ทั้งที่ชั้นชื่อ 'prep-p1' ⇒ ready() ไม่เคยเป็นจริง
   แล้ว startQuiz() วน load→startQuiz ไม่รู้จบ = **หน้าทำโจทย์ชั้นเตรียม ป.1 ค้างทั้งหน้า**
   โดยไม่มี error ให้จับ และเทสอื่นเห็นเป็นแค่ "timeout" (เจอ 2026-09-22) */
test('คลังโจทย์ทุกระดับชั้น: โหลดแล้ว ready() ต้องเป็นจริง และหมวดต้องได้โจทย์จริง', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(async () => {
    await window.OwlQBank.loadAll();
    return window.OwlQBank.grades().map(g => ({
      g, ready: window.OwlQBank.ready(g),
      qs: CATS.filter(c => (c.grade || 'prep-p1') === g)
              .reduce((n, c) => n + ((c.questions && c.questions.length) || 0), 0),
    }));
  });
  const bad = r.filter(x => !x.ready).map(x => x.g);
  expect(bad, 'ชั้นที่โหลดคลังแล้วแต่ ready() ยังเป็นเท็จ (ลงทะเบียนผิด id): ' + bad.join(',')).toEqual([]);
  r.forEach(x => expect(x.qs, 'ชั้น ' + x.g + ' ต้องมีโจทย์ในคลัง').toBeGreaterThan(500));
});

/* หน้าทำโจทย์ต้องเปิดได้จริงทุกชั้น แม้คลังของชั้นนั้นยังไม่ถูกโหลด (เด็กกดเร็วกว่าที่โหลดเสร็จ)
   ⚠ ตัวนี้คือตะแกรงจับ "หน้าค้าง" — ถ้า startQuiz วนซ้ำ หน้าจะไม่ตอบสนองแล้วเทสนี้ timeout */
test('เปิดควิซของชั้นที่คลังยังไม่โหลด: ต้องเข้าเกมได้ ไม่ค้าง', async ({ page }) => {
  /* ⏱ ตั้งใจให้โหลดคลังจริงทีละชั้นครบ 7 ไฟล์ (~3.8 MB) — เกิน 60 วิมาตรฐานเมื่อเครื่องมีงานอื่น */
  test.setTimeout(180000);
  await openApp(page);
  const first = await page.evaluate(() => {
    const out = {};
    window.OwlQBank.grades().forEach(g => {
      const c = CATS.find(x => (x.grade || 'prep-p1') === g && !x.mode && !x.type);
      if (c) out[g] = c.id;
    });
    return out;
  });
  for (const [g, id] of Object.entries(first)) {
    await page.evaluate(i => window.startQuiz(i), id);
    await page.waitForFunction(() => !document.getElementById('quiz-view').hidden, null, { timeout: 15000 });
    const n = await page.locator('#choice-grid .choice-btn').count();
    expect(n, 'ชั้น ' + g + ' (' + id + ') ต้องมีปุ่มตัวเลือกบนจอ').toBeGreaterThan(1);
  }
});
