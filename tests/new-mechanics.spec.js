const { test, expect } = require('@playwright/test');
const { openApp, clickEnterHouse } = require('./helpers');

/* 🆕 กลไกเกมใหม่ 5 แบบ · 21 หมวดข้ามระดับชั้น (2026-09-21)
   ทั้ง 5 แบบเป็นโจทย์ 4 ตัวเลือกล้วน จึงทำเป็นหมวด `quiz` ธรรมดา **ไม่ต้องแตะ engine เลย**
   ⇒ ได้ทั้ง "การ์ดในหน้าทำโจทย์" และ "ถูกแจกเป็นเควสต์ในโหมดบ้าน" พร้อมกันฟรีๆ
   เทสไฟล์นี้คือตัวยืนยันว่าทั้ง 2 ทางยังเปิดอยู่จริง ไม่ใช่แค่ข้อมูลนิ่งในไฟล์ */

const MECH = {
  odd:   { name:'หาตัวที่ไม่เข้าพวก', subj:'iq',   cats:['prep-odd', 'p1-odd', 'p2-odd'] },
  est:   { name:'ประมาณค่า',         subj:'math', cats:['prep-est', 'p3-est', 'p4-est', 'p5-est', 'p6-est'] },
  cause: { name:'จับคู่เหตุ-ผล',      subj:'iq',   cats:['prep-cause', 'p1-cause', 'p4-cause', 'p5-cause'] },
  sign:  { name:'เติมเครื่องหมาย',    subj:'math', cats:['p1-sign', 'p2-sign', 'p3-sign', 'p5-sign', 'p6-sign'] },
  spell: { name:'หาคำสะกดผิด',        subj:'thai', cats:['p2-spell', 'p3-spell', 'p4-spell', 'p6-spell'] },
};
const ALL = Object.values(MECH).reduce((a, m) => a.concat(m.cats), []);

test('หมวดกลไกใหม่ครบ 21 หมวด · มีคลังจริง · ตัวเลือก 4 ข้อไม่ซ้ำ · เฉลยอยู่ในช่วง', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(async ids => {
    await window.OwlQBank.loadAll();
    const problems = [];
    const found = [];
    ids.forEach(id => {
      const c = CATS.find(x => x.id === id);
      if (!c) { problems.push(id + ': ไม่มีหมวดนี้ใน CATS'); return; }
      found.push(id);
      if (c.mode || c.type) problems.push(id + ': ต้องเป็นหมวด quiz ธรรมดา (ห้ามมี mode/type)');
      if (!c.poolPick) problems.push(id + ': ต้องมี poolPick');
      if (!c.questions || c.questions.length < 40) problems.push(id + ': คลังน้อยกว่า 40 ข้อ');
      (c.questions || []).forEach((q, i) => {
        const where = id + ' ข้อ ' + (i + 1);
        if (!q) { problems.push(where + ': ช่องว่างในอาเรย์'); return; }
        if (!q.choices || q.choices.length !== 4) problems.push(where + ': ต้องมี 4 ตัวเลือก');
        else if (new Set(q.choices).size !== 4) problems.push(where + ': ตัวเลือกซ้ำกัน');
        if (!(q.correct >= 0 && q.correct < 4)) problems.push(where + ': เฉลยอยู่นอกช่วง');
        if (!q.q) problems.push(where + ': ไม่มีข้อความโจทย์');
        if (!q.explain) problems.push(where + ': ไม่มีคำอธิบายเฉลย');
      });
    });
    return { problems, n: found.length };
  }, ALL);
  expect(r.problems, r.problems.slice(0, 10).join('\n')).toEqual([]);
  expect(r.n).toBe(21);
});

/* ป้าย NEW ✨ ต้องชี้ของใหม่จริง — ตอนหนึ่งเคยติดอยู่ 302 หมวดจาก 341 ⇒ เด็กแยกไม่ออกว่าอะไรใหม่
   (ผู้ใช้สั่งถอดทั้งหมดแล้วใส่เฉพาะหมวดกลไกใหม่ 2026-09-22)
   ⚠ ห้ามถอด/เพิ่มของหมวดไหนโดยไม่ถามผู้ใช้ก่อน — เทสนี้คือตัวล็อกรายชื่อไว้ */
test('ป้าย NEW ✨: ติดเฉพาะ 21 หมวดกลไกใหม่เท่านั้น', async ({ page }) => {
  await openApp(page);
  const news = await page.evaluate(() => CATS.filter(c => c.isNew).map(c => c.id).sort());
  expect(news).toEqual(ALL.slice().sort());
});

test('หมวดกลไกใหม่: เปิดเล่นในหน้าทำโจทย์ได้จริงทุกหมวด และได้ 10 ข้อตาม poolPick', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => window.OwlQBank.loadAll());
  for (const id of ALL) {
    const g = await page.evaluate(i => (CATS.find(c => c.id === i) || {}).grade || 'prep-p1', id);
    await page.evaluate(([i, gr]) => { selectedGrade = gr; window.startQuiz(i); }, [id, g]);
    await page.waitForFunction(() => !document.getElementById('quiz-view').hidden, null, { timeout: 15000 });
    const n = await page.locator('#choice-grid .choice-btn').count();
    expect(n, id + ' ต้องมีปุ่มตัวเลือก 4 ปุ่ม').toBe(4);
    const total = await page.evaluate(() => state.questions.length);
    expect(total, id + ' ต้องสุ่มมา 10 ข้อตาม poolPick').toBe(10);
  }
});

/* 🏠 ของจริงที่ผู้ใช้สั่ง: "หมวดใหม่ให้มาปรับใช้กับโหมดทำโจทย์ด้วย" ⇒ ต้องเดินได้ทั้ง 2 ทาง
   ⚠ ตัวที่พลาดง่ายคือ catSubject() — หมวดที่ไม่เข้ากฎชื่อใดเลยจะตกเป็น 'misc'
     แล้ว NPC ที่มีธีมวิชาเฉพาะจะ **ไม่มีวันหยิบหมวดนั้นไปออกเป็นเควสต์เลย** */
test('โหมดบ้าน: หมวดกลไกใหม่ผ่านตัวกรองเควสต์ และถูกแม็ปวิชาถูกต้อง (ไม่ตกเป็น misc)', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([
      { id: 'nm1', name: 'เทสกลไกใหม่', emoji: '🦉', birthDate: '2018-01-15', grade: 'p2' }]));
    localStorage.setItem('p1quiz_active_child', 'nm1');
    localStorage.setItem('p1quiz_music', 'off');
    window.__TUT_OFF = true;
  });
  await page.goto('/');
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => !!window.HouseQuests, null, { timeout: 30000 });

  const r = await page.evaluate(async want => {
    await window.OwlQBank.loadAll();
    const q = window.HouseQuests, miss = [], wrong = [];
    Object.keys(want).forEach(m => want[m].cats.forEach(id => {
      const gid = (CATS.find(c => c.id === id) || {}).grade || 'prep-p1';
      const hit = q.catalogCats(gid).filter(c => c.id === id)[0];
      if (!hit) { miss.push(id); return; }
      if (hit.subj !== want[m].subj) wrong.push(id + ': ได้วิชา ' + hit.subj + ' ควรเป็น ' + want[m].subj);
    }));
    return { miss, wrong };
  }, MECH);
  expect(r.miss, 'หมวดที่ตกตัวกรองเควสต์ (จะไม่ถูกแจกเลย): ' + r.miss.join(',')).toEqual([]);
  expect(r.wrong, r.wrong.join('\n')).toEqual([]);
});

/* 📚 หน้าคลังคำถาม (เครื่องมือเทส) ต้องกางหมวดใหม่ออกมาให้กดเล่นทีละข้อได้
   ไม่งั้นเวลาจะตรวจโจทย์ที่เพิ่งเขียน ต้องนั่งสุ่มเจอเองในเกม */
test('หน้าคลังคำถาม: กางหมวดกลไกใหม่ครบทุกข้อ และกดเล่นทดสอบได้จริง', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([
      { id: 'nm2', name: 'เทสคลัง', emoji: '🦉', birthDate: '2018-01-15', grade: 'p2' }]));
    localStorage.setItem('p1quiz_active_child', 'nm2');
    localStorage.setItem('p1quiz_music', 'off');
    window.__TUT_OFF = true;
  });
  await page.goto('/');
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => !!window.HouseQuests && !!window.HouseQB, null, { timeout: 30000 });

  const r = await page.evaluate(async ids => {
    await window.OwlQBank.loadAll();
    const q = window.HouseQuests, out = {};
    ids.forEach(id => {
      const gid = (CATS.find(c => c.id === id) || {}).grade || 'prep-p1';
      out[id] = q.catalogQuiz(gid).filter(r2 => r2.catId === id).length;
    });
    return out;
  }, ALL);
  const thin = Object.entries(r).filter(([, n]) => n < 40).map(([k, n]) => k + '=' + n);
  expect(thin, 'หมวดที่กางออกมาไม่ครบ 40 ข้อ: ' + thin.join(',')).toEqual([]);

  /* เล่นทดสอบ 1 หมวด — ต้องขึ้นการ์ดคำถามจริง ไม่ใช่การ์ดเปล่า */
  const ok = await page.evaluate(() => {
    const run = window.HouseQuests.testRun({ mech: 'quiz', gid: 'p2', catId: 'p2-spell' });
    return !!(run && run.items && run.items.length && run.items[0].choices.length === 4);
  });
  expect(ok, 'เล่นทดสอบหมวดกลไกใหม่จากหน้าคลังต้องได้ชุดโจทย์จริง').toBe(true);
});

/* 🎯 ทุกหมวดที่มี poolPick ต้องได้ข้อครบตามที่ตั้งไว้ — ทั้งแอป ไม่ใช่แค่หมวดใหม่
   ⚠ ตัวเกลี่ยตาม tier เคยตัดโควตาแข็งๆ ⇒ tier ที่มีข้อน้อยกว่าโควตาทำให้ได้ไม่ครบแบบเงียบๆ
     (p6-est มี tier 1 แค่ 2 ข้อ ⇒ เด็กได้ 7 ข้อแทน 10) — ไม่มี error ไม่มีอะไรบนจอฟ้องเลย */
test('ทุกหมวดที่มี poolPick: สุ่มมาแล้วต้องได้ข้อครบตามจำนวน และยังไล่ง่าย→ยาก', async ({ page }) => {
  await openApp(page);
  const bad = await page.evaluate(async () => {
    await window.OwlQBank.loadAll();
    const out = [];
    CATS.filter(c => c.poolPick && c.questions && c.questions.length).forEach(c => {
      const want = Math.min(c.poolPick, c.questions.length);
      for (let k = 0; k < 5; k++) {                     /* สุ่มหลายรอบ — ปัญหาอาจโผล่แค่บางรอบ */
        const qs = window.pickQuizQuestions(c);
        if (qs.length !== want) { out.push(c.id + ': ได้ ' + qs.length + '/' + want); break; }
        /* ข้อของเรื่องอ่านเดียวกัน (pid) ต้องมาติดกันทั้งก้อน และในเรื่องเดียวมีข้อคนละ tier ได้
           ⇒ เทียบเป็น "ก้อน" (tier ของก้อน = ข้อที่ง่ายสุดในก้อน) — ข้อเดี่ยวยังต้องไล่ง่าย→ยากเหมือนเดิมเป๊ะ */
        const blocks = [];
        qs.forEach(q => {
          const t = q.tier || 1, last = blocks[blocks.length - 1];
          if (q.pid && last && last.pid === q.pid) last.t = Math.min(last.t, t);
          else blocks.push({pid: q.pid || '', t});
        });
        if (blocks.some((b, i) => i && b.t < blocks[i - 1].t)) { out.push(c.id + ': ไม่ได้เรียงง่าย→ยาก'); break; }
      }
    });
    return out;
  });
  expect(bad, bad.join('\n')).toEqual([]);
});
