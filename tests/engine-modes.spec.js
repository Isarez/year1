/* ============================================================
   🧠 ระลอก 4 "หลายวิธีคิด" — ด่านแบบใหม่ที่แทรกในเกม engine เดิม (ฟิลด์หมวด `modes2`)
   ต่อโหมด คุม 3 อย่าง (brief ระลอก 4):
     (ก) สร้างด่านได้ทุกชั้นที่เปิด · **คำตอบถูกมีข้อเดียวและคำนวณตรง** — เทสคิดคำตอบเองจาก state
         ของ engine (ไม่เชื่อ `ansIdx` ที่ engine บอก)
     (ข) เล่นจนจบรอบได้ทั้งหน้าหลัก และตอน mount ในกล่องอื่น (สัญญา OwlGames)
     (ค) หมวดที่ไม่มี `modes2` ต้องไม่เจอด่านแบบใหม่เลย (เล่นเหมือนเดิมเป๊ะ)
   ============================================================ */
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

const IGNORE = e => !/speechSynthesis|AudioContext|play\(\)|Failed to load resource/i.test(e);

/* เล่นให้จบรอบ: ด่านปกติใช้ตัวแก้ของเทส (`solveNormal`) · ด่านแบบใหม่แตะคำตอบที่ถูก
   ⚠ เริ่มจากด่านก่อนช่องแรกเล็กน้อย (ไม่ต้องเล่นครบ 10 ด่านทุกครั้ง) แต่ต้องผ่านทุกช่องของด่านแบบใหม่ */
async function playThrough(page, { stName, solve, from, mounted }) {
  const altSeen = new Set();
  for (let step = 0; step < 40; step++) {
    const st = await page.evaluate(({ stName }) => {
      const g = eval(stName);
      if (!g) return { gone: true };
      return { level: g.level, total: g.totalLevels, alt: emAltMode(g, g.level), locked: !!g.locked };
    }, { stName });
    if (st.gone) break;
    if (st.alt) altSeen.add(st.alt);
    const before = st.level;
    await page.evaluate(solve);
    /* รอให้ด่านเปลี่ยน หรือเกมจบ (state ถูกล้าง / หน้าสรุปขึ้น) */
    await page.waitForFunction(({ stName, before, mounted }) => {
      const g = eval(stName);
      if (mounted) { if (!window.__emDone) return !!(g && g.level !== before); return true; }
      if (!document.getElementById('result-view').hidden) return true;
      return !!(g && g.level !== before);
    }, { stName, before, mounted }, { timeout: 15000 });
    const done = await page.evaluate(({ mounted }) =>
      mounted ? !!window.__emDone : !document.getElementById('result-view').hidden, { mounted });
    if (done) return { done: true, altSeen: [...altSeen] };
  }
  return { done: false, altSeen: [...altSeen] };
}

/* ============================================================ ⚖️ balance · แทนค่า */
test.describe('⚖️ ตาชั่ง · แทนค่า (subst)', () => {
  test('(ก) ทุกชั้นที่เปิด: คำตอบถูกข้อเดียว คำนวณตรง และไม่เกินชั้น', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const bad = [], stat = {};
      const cats = CATS.filter(c => c.mode === 'balance' && c.modes2 && c.modes2.includes('subst'));
      cats.forEach(c => {
        startBalanceGame(c.id);
        const g = balanceGame, slots = emAltSlots(g.totalLevels);
        stat[c.id] = { n: 0, max: 0 };
        for (let k = 0; k < 60; k++) {
          g.level = slots[k % slots.length];
          renderBalanceLevel();
          const Q = g.q;
          if (!Q || Q.type !== 'subst') { bad.push(c.id + ' ด่าน ' + g.level + ' ไม่ใช่ subst'); continue; }
          /* คิดคำตอบเองจากตาชั่ง (ไม่ใช้ตัวแก้ของ engine) */
          const val = {}; val[Q.ask.unit] = 1;
          for (let p = 0; p < 5; p++) Q.clues.forEach(cl => {
            if (val[cl.re] != null && val[cl.le] == null) val[cl.le] = cl.rn * val[cl.re] / cl.ln;
          });
          const ans = Q.ask.n * val[Q.ask.e];
          if (!Number.isInteger(ans)) bad.push(c.id + ' คำตอบไม่ลงตัว ' + ans);
          const btns = [...document.querySelectorAll('#balance-choices .em-choice')].map(b => b.textContent.trim());
          const hits = btns.filter(t => parseInt(t, 10) === ans).length;
          if (btns.length !== 4) bad.push(c.id + ' ตัวเลือกไม่ครบ 4: ' + btns.join('|'));
          if (new Set(btns).size !== btns.length) bad.push(c.id + ' ตัวเลือกซ้ำ ' + btns.join('|'));
          if (hits !== 1) bad.push(c.id + ' คำตอบถูก ' + hits + ' ข้อ (ans ' + ans + ') ' + btns.join('|'));
          if (parseInt(btns[Q.ansIdx], 10) !== ans) bad.push(c.id + ' ansIdx ไม่ตรงคำตอบ');
          /* emoji ของโจทย์กับคำตอบต้องเป็นชุดเดียวกัน (กฎรวมของโปรเจกต์) */
          if (!btns.every(t => t.endsWith(Q.ask.unit))) bad.push(c.id + ' ตัวเลือกไม่ใช่ emoji ชุดเดียวกับโจทย์');
          /* กองบนจานเล็กไม่เกิน 6 ลูก (จานเล็ก) */
          Q.clues.forEach(cl => { if (cl.rn > 6 || cl.ln > 6) bad.push(c.id + ' กองบนจานเกิน 6 ลูก'); });
          stat[c.id].n++; stat[c.id].max = Math.max(stat[c.id].max, ans);
        }
      });
      return { bad, stat, n: cats.length };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    expect(r.n, 'ต้องเปิดอย่างน้อย 5 หมวด (ป.2-6)').toBeGreaterThanOrEqual(5);
    /* ความยากตามชั้น: ป.2 ผลคูณไม่เกิน 6 (นับแทนได้) · ป.3 ไม่เกิน 12 */
    expect(r.stat['p2-balance'].max).toBeLessThanOrEqual(6);
    expect(r.stat['p3-balance'].max).toBeLessThanOrEqual(12);
    expect(errors.filter(IGNORE)).toEqual([]);
  });

  test('(ข) เล่นจนจบรอบในหน้าหลัก · ตอบผิดแล้วมีคำอธิบาย + ปุ่มไปต่อ', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p2' });
    await page.evaluate(() => { startBalanceGame('p2-balance'); balanceGame.level = 5; renderBalanceLevel(); });
    /* ด่าน 6 = ด่านแบบใหม่ช่องแรก — ตอบผิดก่อน 1 ครั้ง */
    await page.evaluate(() => {
      const g = balanceGame; g.level = 6; renderBalanceLevel();
      const wrong = (g.q.ansIdx + 1) % 4;
      document.querySelectorAll('#balance-choices .em-choice')[wrong].click();
    });
    await expect(page.locator('#balance-view .em-explain')).toBeVisible();
    expect(await page.evaluate(() => balanceGame.mistakes)).toBe(1);
    expect(await page.evaluate(() => balanceGame.level)).toBe(6);     /* ไม่เด้งไปเอง — รอเด็กกดไปต่อ */
    await page.locator('#balance-view .em-next-btn').click();
    expect(await page.evaluate(() => balanceGame.level)).toBe(7);
    const res = await playThrough(page, {
      stName: 'balanceGame', from: 7,
      solve: () => {
        const g = balanceGame;
        const btns = document.querySelectorAll('#balance-choices button');
        btns[g.q.type === 'subst' ? g.q.ansIdx : g.q.ans].click();
      },
    });
    expect(res.done, 'ต้องจบรอบเข้าหน้าสรุปได้').toBe(true);
    expect(res.altSeen).toContain('subst');
    expect(await page.locator('#stars-row span').count()).toBe(3);
    expect(errors.filter(IGNORE)).toEqual([]);
  });

  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแทนค่าเลย', async ({ page }) => {
    await openApp(page, { grade: 'p2' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p2-balance');
      const keep = c.modes2; delete c.modes2;
      const seen = [];
      try {
        startBalanceGame(c.id);
        for (let lv = 1; lv <= balanceGame.totalLevels; lv++) {
          balanceGame.level = lv; renderBalanceLevel();
          seen.push(balanceGame.q.type + (document.querySelector('#balance-scene.bal-subst') ? '!' : ''));
        }
      } finally { c.modes2 = keep; }
      return seen;
    });
    expect(r.filter(t => t.startsWith('subst') || t.endsWith('!'))).toEqual([]);
    /* ลำดับเดิม: ด่าน 1-4 นับผลไม้ · 5-7 เทียบเลข · 8-10 เติมเลข */
    expect(r).toEqual(['items', 'items', 'items', 'items', 'nums', 'nums', 'nums', 'eq', 'eq', 'eq']);
  });
});

/* ============================================================ 🏠 mount ในการ์ดเควสต์โหมดบ้าน
   ทุกโหมด: เปิดการ์ดจริง → mount engine ด้วยหมวดที่เปิดโหมดใหม่ → บังคับด่านแบบใหม่
   ⇒ (1) ปุ่มคำตอบ/ปุ่มไปต่ออยู่ในกรอบการ์ด ไม่ตกขอบ (2) เล่นต่อจนจบ → การ์ดได้ผลกลับผ่าน onDone */
const HOUSE_CHILD = { id: 'emh', name: 'ทดสอบโหมด', emoji: '🧠', birthDate: '2016-01-15', grade: 'p6' };
async function openHouse(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(c => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    localStorage.setItem('p1quiz_music', 'off');
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_house_' + c.id, JSON.stringify({
      v: 1, mapV: 4, worldSeeded: true, tut: { skip: true },
      char: { gender: 0, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 },
    }));
  }, HOUSE_CHILD);
  await page.goto('/');
  await page.locator('#child-select-view .child-card').first().click();
  await page.locator('#house-entry-btn').dispatchEvent('click');
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready && window.__houseDbg.ready(),
    null, { timeout: 30000 });
  await page.waitForFunction(() => !!window.HouseQuestUI && !!window.OwlGames, null, { timeout: 30000 });
  return errors;
}
/* [game, หมวด, ตัวแปร state, ฟังก์ชันวาดด่าน, โหมด, ตัวแก้ด่าน (ทั้งปกติและแบบใหม่)] */
const MOUNTS = [
  { game: 'balance', cat: 'p3-balance', st: 'balanceGame', render: 'renderBalanceLevel', mode: 'subst',
    solve: () => { const g = balanceGame; document.querySelectorAll('#balance-choices button')[g.q.type === 'subst' ? g.q.ansIdx : g.q.ans].click(); } },
];
for (const M of MOUNTS) {
  test('🏠 ' + M.game + ' · ' + M.mode + ': mount ในการ์ดเควสต์ — พอดีการ์ด และเล่นจนจบได้ผลกลับ', async ({ page }, info) => {
    const errors = await openHouse(page);
    await page.evaluate(({ game, cat, st, render, mode }) => {
      window.__emDone = null;
      const c = CATS.find(x => x.id === cat);
      const stage = HouseQuestUI.openCard('🧠 ทดสอบ ' + game, c.name);
      OwlGames.mount(game, stage, { catId: cat, onDone: r => { window.__emDone = r; } });
      const g = eval(st);
      const slot = emAltSlots(g.totalLevels).find(s => { g.level = s; return emAltMode(g, s) === mode; });
      g.level = slot; eval(render)();
    }, { game: M.game, cat: M.cat, st: M.st, render: M.render, mode: M.mode });
    await page.waitForTimeout(600);
    if (process.env.EM_SHOTS) await page.screenshot({ path: process.env.EM_SHOTS + '/house-' + M.game + '-' + M.mode + '-' + info.project.name + '.png' });
    /* ทุกปุ่มที่เด็กต้องกดของด่านนี้ต้องอยู่ในกรอบการ์ดที่มองเห็น */
    const fit = await page.evaluate(() => {
      const qz = document.getElementById('house-qz').getBoundingClientRect();
      const out = [];
      document.querySelectorAll('.og-embedded .em-choice, .og-embedded .em-next-btn').forEach(b => {
        const r = b.getBoundingClientRect();
        if (!r.width) return;
        if (r.bottom > qz.bottom + 1 || r.top < qz.top - 1 || r.left < qz.left - 1 || r.right > qz.right + 1)
          out.push((b.textContent || '').trim().slice(0, 20) + ' @' + Math.round(r.top) + '-' + Math.round(r.bottom));
      });
      return { out, n: document.querySelectorAll('.og-embedded .em-choice').length, qz: Math.round(qz.top) + '-' + Math.round(qz.bottom) };
    });
    expect(fit.n, 'ด่านแบบใหม่ต้องมีปุ่มคำตอบ').toBeGreaterThan(0);
    expect(fit.out, 'ปุ่มต้องไม่ตกขอบการ์ด ' + fit.qz).toEqual([]);
    const res = await playThrough(page, { stName: M.st, solve: M.solve, mounted: true });
    expect(res.done, 'ต้องจบรอบแล้วส่งผลกลับการ์ด').toBe(true);
    const done = await page.evaluate(() => window.__emDone);
    expect(done && done.catId).toBe(M.cat);
    expect(await page.evaluate(() => document.getElementById('result-view').hidden), 'ห้ามเปิดหน้าสรุปของหน้าหลัก').toBe(true);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
}
