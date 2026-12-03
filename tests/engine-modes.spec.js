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

/* ============================================================ 🤖 code · ไล่โปรแกรม + หาบัตรที่ผิด */
/* ตัวจำลองของเทสเอง (ไม่ใช้ codeSimulate ของ engine) — กติกาเดียวกับ applyCodeCommand */
const SIM_SRC = `(function(A, prog, rep, stopAtGoal){
  const D = [[-1,0],[0,1],[1,0],[0,-1]];
  const walls = new Set(A.lv.walls.map(w => w[0] + ',' + w[1]));
  const free = (r, c) => r >= 0 && c >= 0 && r < A.lv.size && c < A.lv.size && !walls.has(r + ',' + c);
  const p = { r: A.start.r, c: A.start.c, d: A.start.dir }; let bumps = 0, reached = false, n = 0;
  for (let k = 0; k < rep && !reached; k++) for (let i = 0; i < prog.length; i++) {
    const cmd = prog[i]; n++;
    if (cmd === 'left') p.d = (p.d + 3) % 4; else if (cmd === 'right') p.d = (p.d + 1) % 4;
    else { const nr = p.r + D[p.d][0], nc = p.c + D[p.d][1];
      if (free(nr, nc)) { p.r = nr; p.c = nc; } else if (cmd === 'forward') bumps++; else p.d = (p.d + 1) % 4; }
    if (stopAtGoal && A.lv.goal && p.r === A.lv.goal.r && p.c === A.lv.goal.c) { reached = true; break; }
  }
  return { r: p.r, c: p.c, bumps, reached, n };
})`;
test.describe('🤖 พาแมวกลับบ้าน · ไล่โปรแกรม (trace) + หาบัตรที่ผิด (bug)', () => {
  test('(ก) ทุกหมวดที่เปิด: คำตอบถูกข้อเดียว (จำลองการเดินเอง)', async ({ page }) => {
    test.setTimeout(120000);
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(SIM => {
      const sim = eval(SIM);
      const bad = [], seen = {};
      const cats = CATS.filter(c => c.mode === 'code' && c.modes2);
      cats.forEach(c => {
        startCodeGame(c.id);
        const g = codeGame, slots = emAltSlots(g.totalLevels);
        seen[c.id] = {};
        for (let k = 0; k < 36; k++) {
          g.emSeed = k % c.modes2.length;
          g.level = slots[k % slots.length];
          renderCodeLevel();
          const A = g.alt, mode = emAltMode(g, g.level);
          if (!A) { bad.push(c.id + ' สร้างด่าน ' + mode + ' ไม่ได้'); continue; }
          seen[c.id][A.mode] = (seen[c.id][A.mode] || 0) + 1;
          if (A.mode !== mode) bad.push(c.id + ' โหมดไม่ตรง');
          const cmds = c.codeCond ? ['forward', 'left', 'right', 'ifwall'] : ['forward', 'left', 'right'];
          if (!c.codeLoop && A.rep !== 1) bad.push(c.id + ' ป.1 ต้องไม่มีทำซ้ำ');
          if (!c.codeCond && A.body.includes('ifwall')) bad.push(c.id + ' หมวดไม่มีเงื่อนไขแต่มีบัตรเงื่อนไข');
          if (A.mode === 'trace') {
            const end = sim(A, A.body, A.rep, false);
            if (end.bumps) bad.push(c.id + ' trace มีการชน');
            const hit = A.marks.filter(m => m.r === end.r && m.c === end.c).length;
            if (hit !== 1) bad.push(c.id + ' trace คำตอบถูก ' + hit + ' ช่อง');
            if (!(A.marks[A.ansIdx].r === end.r && A.marks[A.ansIdx].c === end.c)) bad.push(c.id + ' trace ansIdx ผิด');
            const keys = new Set(A.marks.map(m => m.r + ',' + m.c));
            if (keys.size !== 4) bad.push(c.id + ' ช่องตัวเลือกซ้ำ');
            if (keys.has(A.start.r + ',' + A.start.c)) bad.push(c.id + ' ตัวเลือกทับจุดเริ่ม');
            A.marks.forEach(m => { if (A.lv.walls.some(w => w[0] === m.r && w[1] === m.c)) bad.push(c.id + ' ตัวเลือกทับพุ่มไม้'); });
            const btn = [...document.querySelectorAll('#code-em-choices .em-choice')].map(b => b.textContent);
            if (btn.join('') !== A.marks.map(m => m.e).join('')) bad.push(c.id + ' ปุ่มไม่ตรงของบนกระดาน');
          } else {
            const ok = sim(A, A.body, A.rep, true);
            if (!ok.reached || ok.n !== A.body.length * A.rep) bad.push(c.id + ' bug โปรแกรมที่ถูกไม่ถึงบ้านพอดี');
            if (sim(A, A.buggy, A.rep, true).reached) bad.push(c.id + ' bug โปรแกรมผิดยังถึงบ้าน');
            const fixAt = new Set();
            A.buggy.forEach((c0, q) => cmds.forEach(c2 => {
              if (c2 === c0) return;
              const t = A.buggy.slice(); t[q] = c2;
              if (sim(A, t, A.rep, true).reached) fixAt.add(q);
            }));
            if (fixAt.size !== 1 || !fixAt.has(A.ansIdx)) bad.push(c.id + ' bug แก้ได้หลายตำแหน่ง ' + [...fixAt].join(','));
            const cards = document.querySelectorAll('#code-program .code-prog-card.em-choice').length;
            if (cards !== A.buggy.length || cards < 3) bad.push(c.id + ' bug บัตรให้เลือกไม่ครบ ' + cards);
          }
        }
      });
      return { bad, seen, n: cats.length };
    }, SIM_SRC);
    expect(r.bad, r.bad.slice(0, 10).join('\n')).toEqual([]);
    expect(r.n).toBeGreaterThanOrEqual(13);
    /* ป.1 ได้แค่ไล่โปรแกรม · ป.2 ขึ้นไปได้ทั้ง 2 แบบ */
    expect(Object.keys(r.seen['p1-code'])).toEqual(['trace']);
    expect(Object.keys(r.seen['p2-code1']).sort()).toEqual(['bug', 'trace']);
    expect(Object.keys(r.seen['p6-code']).sort()).toEqual(['bug', 'trace']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });

  test('(ข) เล่นจนจบรอบในหน้าหลัก · ตอบผิดแล้วแมวเดินให้ดู + คำอธิบาย', async ({ page }) => {
    test.setTimeout(120000);
    const errors = await openApp(page, { grade: 'p2' });
    await page.evaluate(() => { startCodeGame('p2-code1'); codeGame.emSeed = 0; codeGame.level = 6; renderCodeLevel(); });
    expect(await page.evaluate(() => codeGame.alt && codeGame.alt.mode)).toBe('trace');
    await page.evaluate(() => {
      const g = codeGame; document.querySelectorAll('#code-em-choices .em-choice')[(g.alt.ansIdx + 1) % 4].click();
    });
    await expect(page.locator('#code-view .em-explain')).toBeVisible({ timeout: 15000 });
    const st = await page.evaluate(() => ({ m: codeGame.mistakes, lv: codeGame.level,
      at: [codeGame.robot.r, codeGame.robot.c], end: [codeGame.alt.end.r, codeGame.alt.end.c] }));
    expect(st.m).toBe(1);
    expect(st.lv).toBe(6);
    expect(st.at, 'แมวต้องเดินไปหยุดที่คำตอบจริงให้เห็น').toEqual(st.end);
    await page.locator('#code-view .em-next-btn').click();
    const res = await playThrough(page, {
      stName: 'codeGame',
      solve: () => {
        const g = codeGame;
        if (g.alt) {
          const sel = g.alt.mode === 'bug' ? '#code-program .em-choice' : '#code-em-choices .em-choice';
          document.querySelectorAll(sel)[g.alt.ansIdx].click();
        } else { g.robot = { r: g.lv.goal.r, c: g.lv.goal.c, dir: 0 }; codeCheckResult(); }
      },
    });
    expect(res.done).toBe(true);
    expect(res.altSeen.sort()).toEqual(['bug', 'trace']);   /* emSeed 0 ⇒ ด่าน 8 = bug · ด่าน 10 = trace */
    expect(errors.filter(IGNORE)).toEqual([]);
  });

  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p2' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p2-code1'); const keep = c.modes2; delete c.modes2;
      const out = [];
      try {
        startCodeGame(c.id);
        for (let lv = 1; lv <= codeGame.totalLevels; lv++) {
          codeGame.level = lv; renderCodeLevel();
          out.push(!!codeGame.alt || !document.getElementById('code-em-q').hidden
            || codeGame.lv !== codeGame.set[(lv - 1) % codeGame.set.length]);
        }
      } finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
  });
});

/* ============================================================ 🔌 circuit · ทำนาย */
test.describe('🔌 ต่อวงจรไฟฟ้า · วงจรไหนไฟติด (lit) + ถอดหลอด (remove)', () => {
  test('(ก) ทุกหมวดที่เปิด: วงจรที่ไฟติดมีวงเดียว · ถอดหลอดถูกข้อเดียว · อนุกรม/ขนานเฉพาะ ป.6', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const bad = [], seen = {};
      /* BFS ของเทสเอง: ไฟวิ่งผ่านชิ้นที่ "เปิดหากัน" ทั้งสองฝั่ง */
      const rot = (m, t) => { for (let i = 0; i < ((t % 4) + 4) % 4; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
      const DIRS = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
      const lit = cells => {
        const st = Object.values(cells).find(c => c.node === 'battery'), bulb = Object.values(cells).find(c => c.node === 'bulb');
        const live = new Set([st.r + ',' + st.c]), q = [st];
        while (q.length) { const c = q.shift(), m = rot(c.sol, c.rot);
          DIRS.forEach(([dr, dc, bit, back]) => { if (!(m & bit)) return;
            const nb = cells[(c.r + dr) + ',' + (c.c + dc)]; if (!nb || live.has(nb.r + ',' + nb.c)) return;
            if (!(rot(nb.sol, nb.rot) & back)) return; live.add(nb.r + ',' + nb.c); q.push(nb); }); }
        return live.has(bulb.r + ',' + bulb.c);
      };
      /* วงจรหลายหลอดของเทสเอง: ไล่ทุกทาง P→N */
      const litBulbs = (edges, removed) => {
        const out = new Set();
        const go = (node, seen, used) => {
          if (node === 'N') { used.forEach(i => out.add(i)); return; }
          edges.forEach(([a, b], i) => { if (i === removed || used.includes(i)) return;
            const nx = a === node ? b : (b === node ? a : null); if (nx == null || seen.includes(nx)) return;
            go(nx, seen.concat([nx]), used.concat([i])); });
        };
        go('P', ['P'], []);
        return out;
      };
      CATS.filter(c => c.mode === 'circuit' && c.modes2).forEach(c => {
        startCircuitGame(c.id);
        const g = circuitGame, slots = emAltSlots(g.totalLevels);
        seen[c.id] = {};
        for (let k = 0; k < 40; k++) {
          g.emSeed = k % c.modes2.length; g.level = slots[k % slots.length]; renderCircuitLevel();
          const A = g.alt;
          if (!A) { bad.push(c.id + ' สร้างด่านไม่ได้'); continue; }
          seen[c.id][A.mode] = 1;
          const btns = document.querySelectorAll('#circuit-em-choices .em-choice');
          if (A.mode === 'lit') {
            const oks = A.opts.map(o => lit(o.cells));
            if (oks.filter(Boolean).length !== 1) bad.push(c.id + ' วงจรไฟติด ' + oks.filter(Boolean).length + ' วง');
            if (!oks[A.ansIdx]) bad.push(c.id + ' ansIdx ไม่ใช่วงที่ไฟติด');
            if (c.circuitMax && A.size > c.circuitMax) bad.push(c.id + ' กระดานใหญ่เกินชั้น');
            if (btns.length !== A.opts.length || btns.length < 3) bad.push(c.id + ' ตัวเลือกไม่ครบ');
            if (document.querySelector('#circuit-em-choices .em-mc-node') && /💡/.test(document.getElementById('circuit-em-choices').textContent))
              bad.push(c.id + ' เฉลยหลอดติดก่อนตอบ');
          } else {
            if (c.grade !== 'p6') bad.push(c.id + ' อนุกรม/ขนานต้องเป็น ป.6 เท่านั้น');
            const T = CIRCUIT_TOPOS[A.topo], L = litBulbs(T.edges, A.removed);
            const hits = A.opts.filter(o => o.length === L.size && o.every(i => L.has(i))).length;
            if (hits !== 1) bad.push(c.id + ' ถอดหลอด: ถูก ' + hits + ' ข้อ');
            const o = A.opts[A.ansIdx];
            if (!(o.length === L.size && o.every(i => L.has(i)))) bad.push(c.id + ' ansIdx ผิด');
            if (new Set(A.labels).size !== 4) bad.push(c.id + ' ข้อความตัวเลือกซ้ำ');
            /* ความหมายอนุกรม/ขนาน */
            if (A.topo === 'series' && L.size !== 0) bad.push('อนุกรม: ถอดแล้วต้องดับหมด');
            if (A.topo === 'parallel' && L.size !== 2) bad.push('ขนาน: ถอดแล้วที่เหลือต้องติด');
          }
        }
      });
      return { bad, seen };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    expect(Object.keys(r.seen['p6-circuit']).sort()).toEqual(['lit', 'remove']);
    expect(Object.keys(r.seen['p1-circuit'])).toEqual(['lit']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ข) เล่นจนจบรอบ · ตอบผิดแล้วเฉลยด้วยภาพ + อธิบาย', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    await page.evaluate(() => { startCircuitGame('p6-circuit'); circuitGame.emSeed = 1; circuitGame.level = 6; renderCircuitLevel(); });
    expect(await page.evaluate(() => circuitGame.alt.mode)).toBe('remove');
    await page.evaluate(() => document.querySelectorAll('#circuit-em-choices .em-choice')[(circuitGame.alt.ansIdx + 1) % 4].click());
    await expect(page.locator('#circuit-view .em-explain')).toBeVisible();
    expect(await page.evaluate(() => !!document.querySelector('#circuit-em-fig svg [stroke-dasharray="5 4"]')), 'ต้องเห็นหลอดที่ถอดออก').toBe(true);
    await page.locator('#circuit-view .em-next-btn').click();
    const res = await playThrough(page, { stName: 'circuitGame', solve: () => {
      const g = circuitGame;
      if (g.alt) document.querySelectorAll('#circuit-em-choices .em-choice')[g.alt.ansIdx].click();
      else { for (const k in g.cells) if (!g.cells[k].fixed) g.cells[k].rot = 0; document.getElementById('circuit-check').click(); }
    } });
    expect(res.done).toBe(true);
    expect(res.altSeen.sort()).toEqual(['lit', 'remove']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p6-circuit'); const keep = c.modes2; delete c.modes2; const out = [];
      try { startCircuitGame(c.id); for (let lv = 1; lv <= 10; lv++) { circuitGame.level = lv; renderCircuitLevel();
        out.push(!!circuitGame.alt || !document.getElementById('circuit-em-q').hidden || !circuitGame.cells); } }
      finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
  });
});

/* ============================================================ 📊 chart · ข้อความไหนจริง */
test.describe('📊 แผนภูมิ · ข้อความไหนจริง/ไม่จริง (truth)', () => {
  test('(ก) ทุกหมวดที่เปิด: ถูกข้อเดียว (คิดความจริงเองจากกราฟ) · "ไม่จริง" เริ่ม ป.3', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const bad = [], neg = {};
      const truth = (s, d) => {
        const v = n => d.find(x => x.n === n).v, all = d.map(x => x.v), sum = all.reduce((a, b) => a + b, 0);
        switch (s.k) {
          case 'max': return v(s.a) === Math.max(...all);
          case 'min': return v(s.a) === Math.min(...all);
          case 'more': return v(s.a) > v(s.b);
          case 'diff': return v(s.a) - v(s.b) === s.v;
          case 'sum': return v(s.a) + v(s.b) === s.v;
          case 'total': return sum === s.v;
          case 'times': return v(s.a) === s.v * v(s.b);
          case 'avg': return sum === s.v * d.length;
        }
        throw new Error('ชนิดข้อความไม่รู้จัก ' + s.k);
      };
      CATS.filter(c => c.mode === 'chart' && c.modes2).forEach(c => {
        startChartGame(c.id);
        const g = chartGame, slots = emAltSlots(g.totalLevels);
        for (let k = 0; k < 60; k++) {
          g.level = slots[k % slots.length]; renderChartLevel();
          const A = g.alt;
          if (!A) { bad.push(c.id + ' สร้างด่านไม่ได้'); continue; }
          if (A.neg) neg[c.id] = 1;
          const want = !A.neg;
          const hits = A.stmts.filter(s => truth(s, g.data) === want).length;
          if (hits !== 1) bad.push(c.id + ' ถูก ' + hits + ' ข้อ');
          if (truth(A.stmts[A.ansIdx], g.data) !== want) bad.push(c.id + ' ansIdx ผิด');
          const txt = [...document.querySelectorAll('#chart-choices .em-choice')].map(b => b.textContent);
          if (txt.length !== 4 || new Set(txt).size !== 4) bad.push(c.id + ' ตัวเลือกไม่ครบ/ซ้ำ');
          if (emGradeNum(c.grade) <= 2 && A.stmts.some(s => ['sum', 'total', 'times', 'avg'].includes(s.k))) bad.push(c.id + ' เกินชั้น');
          if (emGradeNum(c.grade) <= 4 && A.stmts.some(s => ['times', 'avg'].includes(s.k))) bad.push(c.id + ' คูณ/เฉลี่ยก่อน ป.5');
        }
      });
      return { bad, neg };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    expect(r.neg['p1-chart'], 'ป.1-2 ห้ามถาม "ไม่จริง"').toBeFalsy();
    expect(r.neg['p2-chart']).toBeFalsy();
    expect(r.neg['p6-chart'], 'ป.3+ ต้องมีโจทย์ "ไม่จริง" บ้าง').toBeTruthy();
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ข) เล่นจนจบรอบ · ตอบผิดแล้วมีคำอธิบาย', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p4' });
    await page.evaluate(() => { startChartGame('p4-chart'); chartGame.level = 6; renderChartLevel(); });
    await page.evaluate(() => document.querySelectorAll('#chart-choices .em-choice')[(chartGame.alt.ansIdx + 1) % 4].click());
    await expect(page.locator('#chart-view .em-explain')).toBeVisible();
    await page.locator('#chart-view .em-next-btn').click();
    const res = await playThrough(page, { stName: 'chartGame', solve: () => {
      const g = chartGame;
      if (g.alt) document.querySelectorAll('#chart-choices .em-choice')[g.alt.ansIdx].click();
      else [...document.querySelectorAll('#chart-choices .chart-choice')].find(b => b.textContent === g.answer).click();
    } });
    expect(res.done).toBe(true);
    expect(res.altSeen).toEqual(['truth']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p4' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p4-chart'); const keep = c.modes2; delete c.modes2; const out = [];
      try { startChartGame(c.id); for (let lv = 1; lv <= 10; lv++) { chartGame.level = lv; renderChartLevel();
        out.push(!!chartGame.alt || document.getElementById('chart-choices').classList.contains('em-stmt') || !chartGame.answer); } }
      finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
  });
});

/* ============================================================ 🪙 money · น้อยชิ้นที่สุด + ซื้ออะไรได้ */
test.describe('🪙 ร้านค้า · ใช้เงินน้อยชิ้นที่สุด (fewest) + ซื้ออะไรได้ (afford)', () => {
  test('(ก) ทุกหมวดที่เปิด: จำนวนชิ้นน้อยสุดคำนวณตรง · ซื้อได้ถูกข้อเดียว', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const bad = [], seen = {};
      /* หาจำนวนชิ้นน้อยสุดแบบไล่ทุกทาง (DP) — ไม่เชื่อสูตร "ใบใหญ่ก่อน" ของ engine */
      const minPieces = (t, units) => { const dp = Array(t + 1).fill(Infinity); dp[0] = 0;
        for (let x = 1; x <= t; x++) units.forEach(u => { if (u <= x && dp[x - u] + 1 < dp[x]) dp[x] = dp[x - u] + 1; });
        return dp[t]; };
      CATS.filter(c => c.mode === 'money' && c.modes2).forEach(c => {
        startMoneyGame(c.id);
        const g = moneyGame, slots = emAltSlots(g.totalLevels);
        seen[c.id] = {};
        for (let k = 0; k < 40; k++) {
          g.emSeed = k % c.modes2.length; g.level = slots[k % slots.length]; renderMoneyLevel();
          const A = g.alt;
          if (!A) { bad.push(c.id + ' สร้างด่านไม่ได้'); continue; }
          seen[c.id][A.mode] = 1;
          if (A.mode === 'fewest') {
            const units = [...document.querySelectorAll('#money-coins .money-coin-btn')].map(b => parseInt(b.textContent, 10));
            const best = minPieces(g.target, units);
            if (best !== g.fewest.best) bad.push(c.id + ' น้อยสุดไม่ตรง ' + g.target + ': ' + best + ' vs ' + g.fewest.best);
            if (best > 8) bad.push(c.id + ' ต้องหยิบเกิน 8 ชิ้น');
          } else {
            const ok = o => { const s = o.ps.reduce((a, b) => a + b, 0);
              return A.kind === 'change' ? A.budget - s === A.change : s <= A.budget; };
            const hits = A.opts.filter(ok).length;
            if (hits !== 1) bad.push(c.id + ' afford ถูก ' + hits + ' ข้อ (' + A.kind + ')');
            if (!ok(A.opts[A.ansIdx])) bad.push(c.id + ' ansIdx ผิด');
            if (document.querySelectorAll('#money-em-choices .em-choice').length !== 4) bad.push(c.id + ' ตัวเลือกไม่ครบ 4');
            if (c.grade === 'p1' && A.kind !== 'one') bad.push('ป.1 ต้องเป็นของชิ้นเดียว');
          }
        }
      });
      return { bad, seen };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    Object.values(r.seen).forEach(s => expect(Object.keys(s).sort()).toEqual(['afford', 'fewest']));
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ข) น้อยชิ้นที่สุด: ครบราคาแต่ชิ้นเยอะ = พลาด · เล่นจนจบรอบ', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p2' });
    await page.evaluate(() => { startMoneyGame('p2-money'); moneyGame.emSeed = 0; moneyGame.level = 6; renderMoneyLevel(); });
    const r = await page.evaluate(() => {
      const g = moneyGame;
      g.tray = Array(g.target).fill(1); renderMoneyTray();         /* ครบราคาแต่ใช้เหรียญ 1 บาทล้วน */
      document.getElementById('money-pay').click();
      return { m: g.mistakes, lv: g.level, tip: !!document.querySelector('#money-view .em-tip') };
    });
    expect(r.m).toBe(1);
    expect(r.lv).toBe(6);
    expect(r.tip, 'ต้องบอกวิธีคิด').toBe(true);
    const res = await playThrough(page, { stName: 'moneyGame', solve: () => {
      const g = moneyGame;
      if (g.alt && g.alt.mode === 'afford') { document.querySelectorAll('#money-em-choices .em-choice')[g.alt.ansIdx].click(); return; }
      const out = []; let left = g.target;
      g.units.slice().sort((a, b) => b - a).forEach(u => { while (left >= u) { out.push(u); left -= u; } });
      g.tray = out; renderMoneyTray(); document.getElementById('money-pay').click();
    } });
    expect(res.done).toBe(true);
    expect(res.altSeen.sort()).toEqual(['afford', 'fewest']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p2' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p2-money'); const keep = c.modes2; delete c.modes2; const out = [];
      try { startMoneyGame(c.id); for (let lv = 1; lv <= 10; lv++) { moneyGame.level = lv; renderMoneyLevel();
        out.push(!!moneyGame.alt || !!moneyGame.fewest || !document.getElementById('money-em-choices').hidden); } }
      finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
  });
});

/* ============================================================ 🗂️ sort · ทายเกณฑ์ */
test.describe('🗂️ จัดหมวดหมู่ · ทายเกณฑ์จากตะกร้าที่ไม่มีป้าย (rule)', () => {
  test('(ก) ทุกหมวดที่เปิด: ทุกตะกร้ามีตัวอย่าง · ของใหม่มีตะกร้าที่ถูกตะกร้าเดียว · ป้ายถูกซ่อน', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p6' });
    const r = await page.evaluate(() => {
      const bad = []; let n = 0;
      CATS.filter(c => c.mode === 'sort' && c.modes2).forEach(c => {
        n++;
        startSortGame(c.id);
        const g = sortGame, slots = emAltSlots(g.totalLevels);
        for (let k = 0; k < 20; k++) {
          g.level = slots[k % slots.length]; renderSortLevel();
          if (!g.alt || g.alt.mode !== 'rule') { bad.push(c.id + ' ไม่ได้ด่านทายเกณฑ์'); continue; }
          const pool = SORT_POOLS[c.sortSet];
          g.bins.forEach(b => { if (g.items.filter(it => it._ex && it.k === b.k && it.bin === b.k).length < 2) bad.push(c.id + ' ตะกร้า ' + b.k + ' มีตัวอย่างไม่ถึง 2'); });
          const fresh = g.items.filter(it => !it._ex);
          if (fresh.length !== 3) bad.push(c.id + ' ของใหม่ไม่ใช่ 3 ชิ้น');
          fresh.forEach(it => {
            const keys = new Set(pool.items.filter(x => (x.e || x.t) === (it.e || it.t) && (x.n || '') === (it.n || '')).map(x => x.k));
            if (keys.size !== 1) bad.push(c.id + ' ของใหม่ "' + (it.n || it.t) + '" อยู่ได้หลายตะกร้า');
          });
          const labels = [...document.querySelectorAll('#sort-bins .sort-bin-label')].map(x => x.textContent);
          if (labels.some(l => pool.bins.some(b => b.l === l))) bad.push(c.id + ' ป้ายตะกร้าหลุดให้เห็น');
          const exBtn = document.querySelectorAll('#sort-bins .sort-chip-ex').length;
          if (exBtn !== g.items.filter(it => it._ex).length) bad.push(c.id + ' ของตัวอย่างไม่ครบบนจอ');
        }
      });
      return { bad, n };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    expect(r.n).toBeGreaterThanOrEqual(14);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ข) วางผิด = พลาด + บอกวิธีคิด · วางถูก = เฉลยป้าย · เล่นจนจบรอบ', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p3' });
    await page.evaluate(() => { startSortGame('p3-mathsort'); sortGame.level = 6; renderSortLevel(); });
    /* ของตัวอย่างหยิบออกไม่ได้ */
    await page.evaluate(() => document.querySelector('#sort-bins .sort-chip-ex').click());
    expect(await page.evaluate(() => sortGame.items.filter(it => it._ex && it.bin === null).length)).toBe(0);
    /* วางผิดตะกร้า 1 ชิ้น */
    const r = await page.evaluate(() => {
      const g = sortGame;
      g.items.filter(it => !it._ex).forEach((it, i) => { it.bin = i === 0 ? g.bins.find(b => b.k !== it.k).k : it.k; });
      maybeCheckSort();
      return { m: g.mistakes, tip: !!document.querySelector('#sort-view .em-tip') };
    });
    expect(r.m).toBe(1);
    expect(r.tip).toBe(true);
    await page.waitForTimeout(1700);
    await page.evaluate(() => { const g = sortGame; g.items.forEach(it => { it.bin = it.k; }); maybeCheckSort(); });
    const lbl = await page.evaluate(() => [...document.querySelectorAll('#sort-bins .sort-bin-label')].map(x => x.textContent));
    expect(lbl.join('|')).toContain('เลขคู่');
    const res = await playThrough(page, { stName: 'sortGame', solve: () => {
      const g = sortGame; g.items.forEach(it => { it.bin = it.k; }); maybeCheckSort();
    } });
    expect(res.done).toBe(true);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p3' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p3-mathsort'); const keep = c.modes2; delete c.modes2; const out = [];
      try { startSortGame(c.id); for (let lv = 1; lv <= 10; lv++) { sortGame.level = lv; renderSortLevel();
        out.push(!!sortGame.alt || sortGame.items.some(it => it._ex) || !!document.querySelector('.sort-bin-mystery')); } }
      finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
  });
});

/* ============================================================ 🕐 clock · เรือนไหนถูก/ผิด + ย้อนเวลา */
test.describe('🕐 นาฬิกา · เรือนไหนถูก/ผิด (pick/wrong) + ย้อนเวลา (back)', () => {
  test('(ก) ทุกหมวดที่เปิด: เรือนที่ถูก/ผิดมีเรือนเดียว (เทียบมุมเข็มเอง) · ย้อนเวลาไม่เกินชั้น', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p3' });
    const r = await page.evaluate(() => {
      const bad = [], seen = {};
      const ang = (h, m) => [Math.round(((h % 12) * 30 + m * 0.5) % 360 * 2), Math.round((m * 6) % 360 * 2)].join(':');
      const optAng = o => [Math.round(o.hr * 2), Math.round(o.mn * 2)].join(':');
      CATS.filter(c => c.mode === 'clock' && c.modes2).forEach(c => {
        startClockGame(c.id);
        const g = clockGame, slots = emAltSlots(g.totalLevels);
        seen[c.id] = {};
        for (let k = 0; k < 40; k++) {
          g.emSeed = k % c.modes2.length; g.level = slots[k % slots.length]; newClockLevel();
          const A = g.alt;
          if (!A) { bad.push(c.id + ' สร้างด่านไม่ได้'); continue; }
          seen[c.id][A.mode] = 1;
          const btns = document.querySelectorAll('#clock-em-choices .em-choice').length;
          if (A.mode === 'pick') {
            const hits = A.opts.filter(o => optAng(o) === ang(A.target.h, A.target.m)).length;
            if (hits !== 1) bad.push(c.id + ' pick ถูก ' + hits + ' เรือน');
            if (optAng(A.opts[A.ansIdx]) !== ang(A.target.h, A.target.m)) bad.push(c.id + ' pick ansIdx ผิด');
            if (btns !== (c.grade ? 4 : 3)) bad.push(c.id + ' จำนวนเรือนไม่ตรงชั้น ' + btns);
            if (c.clockMode === 1 && ![0, 30].includes(A.target.m)) bad.push(c.id + ' นาฬิกา 1 ต้องเป็นตรง/ครึ่ง');
          } else if (A.mode === 'wrong') {
            const mism = A.opts.filter(o => optAng(o) !== ang(o.h, o.m)).length;
            if (mism !== 1) bad.push(c.id + ' wrong ผิด ' + mism + ' เรือน');
            if (optAng(A.opts[A.ansIdx]) === ang(A.opts[A.ansIdx].h, A.opts[A.ansIdx].m)) bad.push(c.id + ' wrong ansIdx ผิด');
            if (new Set(A.opts.map(o => o.label)).size !== 4) bad.push(c.id + ' ป้ายเวลาซ้ำ');
          } else {
            /* ย้อนเวลา: เป้าหมาย = เวลาตั้งต้น − ระยะ (คิดเองเป็นนาทีของวัน) */
            const s = g.startTime, t = g.target;
            const mins = ((s.h % 12) * 60 + s.m - g.offsetH * 60 - g.offsetM + 720 * 2) % 720;
            if (((t.h % 12) * 60 + t.m) !== mins) bad.push(c.id + ' back คิดผิด');
            if (emGradeNum(c.grade) < 3 && s.m < g.offsetM) bad.push(c.id + ' ย้อนข้ามชั่วโมงก่อน ป.3');
            if (!document.getElementById('clock-em-choices').hidden) bad.push(c.id + ' back ต้องใช้เข็มเดิม');
          }
        }
      });
      return { bad, seen };
    });
    expect(r.bad, r.bad.slice(0, 8).join('\n')).toEqual([]);
    expect(Object.keys(r.seen['skill-clock1'])).toEqual(['pick']);
    expect(Object.keys(r.seen['p1-clock2']).sort()).toEqual(['pick', 'wrong']);
    expect(Object.keys(r.seen['p3-clock'])).toEqual(['back']);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ข) เล่นจนจบรอบ · ตอบผิดแล้วมีคำอธิบาย · ย้อนเวลาผิดแล้วบอกวิธีคิด', async ({ page }) => {
    const errors = await openApp(page, { grade: 'p1' });
    await page.evaluate(() => { startClockGame('p1-clock2'); clockGame.emSeed = 1; clockGame.level = 6; newClockLevel(); });
    expect(await page.evaluate(() => clockGame.alt.mode)).toBe('wrong');
    await page.evaluate(() => document.querySelectorAll('#clock-em-choices .em-choice')[(clockGame.alt.ansIdx + 1) % 4].click());
    await expect(page.locator('#clock-view .em-explain')).toBeVisible();
    await page.locator('#clock-view .em-next-btn').click();
    const res = await playThrough(page, { stName: 'clockGame', solve: () => {
      const g = clockGame;
      if (g.alt && g.alt.mode !== 'back') document.querySelectorAll('#clock-em-choices .em-choice')[g.alt.ansIdx].click();
      else { g.h = g.target.h; g.m = g.target.m; checkClockAnswer(); }
    } });
    expect(res.done).toBe(true);
    /* ย้อนเวลา (หมวด ป.3) — ตอบผิดก่อน */
    await page.evaluate(() => { startClockGame('p3-clock'); clockGame.level = 6; newClockLevel(); });
    const r = await page.evaluate(() => {
      const g = clockGame; g.h = g.target.h % 12 + 1; g.m = g.target.m; checkClockAnswer();
      return { mode: g.alt.mode, m: g.mistakes, tip: !!document.querySelector('#clock-view .em-tip') };
    });
    expect(r).toEqual({ mode: 'back', m: 1, tip: true });
    expect(errors.filter(IGNORE)).toEqual([]);
  });
  test('(ค) หมวดที่ไม่มี modes2 ไม่เจอด่านแบบใหม่', async ({ page }) => {
    await openApp(page, { grade: 'p1' });
    const r = await page.evaluate(() => {
      const c = CATS.find(x => x.id === 'p1-clock2'); const keep = c.modes2; delete c.modes2; const out = [];
      try { startClockGame(c.id); for (let lv = 1; lv <= 10; lv++) { clockGame.level = lv; newClockLevel();
        out.push(!!clockGame.alt || !document.getElementById('clock-em-choices').hidden || !clockGame.target); } }
      finally { c.modes2 = keep; }
      return out;
    });
    expect(r.filter(Boolean)).toEqual([]);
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
  { game: 'circuit', cat: 'p6-circuit', st: 'circuitGame', render: 'renderCircuitLevel', mode: 'remove',
    solve: () => { const g = circuitGame;
      if (g.alt) document.querySelectorAll('#circuit-em-choices .em-choice')[g.alt.ansIdx].click();
      else { for (const k in g.cells) if (!g.cells[k].fixed) g.cells[k].rot = 0; document.getElementById('circuit-check').click(); } } },
  { game: 'circuit', cat: 'p2-circuit', st: 'circuitGame', render: 'renderCircuitLevel', mode: 'lit',
    solve: () => { const g = circuitGame;
      if (g.alt) document.querySelectorAll('#circuit-em-choices .em-choice')[g.alt.ansIdx].click();
      else { for (const k in g.cells) if (!g.cells[k].fixed) g.cells[k].rot = 0; document.getElementById('circuit-check').click(); } } },
  { game: 'chart', cat: 'p5-chart', st: 'chartGame', render: 'renderChartLevel', mode: 'truth',
    solve: () => { const g = chartGame;
      if (g.alt) document.querySelectorAll('#chart-choices .em-choice')[g.alt.ansIdx].click();
      else [...document.querySelectorAll('#chart-choices .chart-choice')].find(b => b.textContent === g.answer).click(); } },
  { game: 'money', cat: 'p3-money', st: 'moneyGame', render: 'renderMoneyLevel', mode: 'afford',
    solve: () => { const g = moneyGame;
      if (g.alt && g.alt.mode === 'afford') { document.querySelectorAll('#money-em-choices .em-choice')[g.alt.ansIdx].click(); return; }
      const out = []; let left = g.target; g.units.slice().sort((a, b) => b - a).forEach(u => { while (left >= u) { out.push(u); left -= u; } });
      g.tray = out; renderMoneyTray(); document.getElementById('money-pay').click(); } },
  { game: 'sort', cat: 'p2-animalsort', st: 'sortGame', render: 'renderSortLevel', mode: 'rule', noChoice: true,
    solve: () => { const g = sortGame; g.items.forEach(it => { it.bin = it.k; }); maybeCheckSort(); } },
  { game: 'clock', cat: 'p1-clock1', st: 'clockGame', render: 'newClockLevel', mode: 'pick',
    solve: () => { const g = clockGame;
      if (g.alt && g.alt.mode !== 'back') document.querySelectorAll('#clock-em-choices .em-choice')[g.alt.ansIdx].click();
      else { g.h = g.target.h; g.m = g.target.m; checkClockAnswer(); } } },
  { game: 'code', cat: 'p3-code1', st: 'codeGame', render: 'renderCodeLevel', mode: 'bug',
    solve: () => { const g = codeGame;
      if (g.alt) document.querySelectorAll(g.alt.mode === 'bug' ? '#code-program .em-choice' : '#code-em-choices .em-choice')[g.alt.ansIdx].click();
      else { g.robot = { r: g.lv.goal.r, c: g.lv.goal.c, dir: 0 }; codeCheckResult(); } } },
  { game: 'code', cat: 'p1-code', st: 'codeGame', render: 'renderCodeLevel', mode: 'trace',
    solve: () => { const g = codeGame;
      if (g.alt) document.querySelectorAll('#code-em-choices .em-choice')[g.alt.ansIdx].click();
      else { g.robot = { r: g.lv.goal.r, c: g.lv.goal.c, dir: 0 }; codeCheckResult(); } } },
  { game: 'balance', cat: 'p3-balance', st: 'balanceGame', render: 'renderBalanceLevel', mode: 'subst',
    solve: () => { const g = balanceGame; document.querySelectorAll('#balance-choices button')[g.q.type === 'subst' ? g.q.ansIdx : g.q.ans].click(); } },
];
for (const M of MOUNTS) {
  test('🏠 ' + M.game + ' · ' + M.mode + ': mount ในการ์ดเควสต์ — พอดีการ์ด และเล่นจนจบได้ผลกลับ', async ({ page }, info) => {
    /* เมือง 3D + เล่นจนจบรอบ (มีอนิเมชันแมวเดิน/เฉลยค้างจอ) ใช้ 20-35 วิ ⇒ เผื่อเวลาให้เครื่องที่โหลดหนัก */
    test.setTimeout(120000);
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
    if (!M.noChoice) expect(fit.n, 'ด่านแบบใหม่ต้องมีปุ่มคำตอบ').toBeGreaterThan(0);
    expect(fit.out, 'ปุ่มต้องไม่ตกขอบการ์ด ' + fit.qz).toEqual([]);
    if (!M.noChoice) {
      /* ตอบผิด 1 ครั้ง → กล่องอธิบาย + ปุ่มไปต่อต้องอยู่ในการ์ดด้วย (การ์ดห้ามมีแถบเลื่อน) */
      await page.evaluate(({ st }) => { const g = eval(st);
        const bs = [...document.querySelectorAll('.og-embedded .em-choice')].filter(b => b.offsetParent);
        bs[(g.alt.ansIdx + 1) % bs.length].click(); }, { st: M.st });
      await expect(page.locator('.og-embedded .em-next-btn')).toBeVisible({ timeout: 15000 });
      if (process.env.EM_SHOTS) await page.screenshot({ path: process.env.EM_SHOTS + '/house-' + M.game + '-' + M.mode + '-wrong-' + info.project.name + '.png' });
      const fit2 = await page.evaluate(() => {
        const qz = document.getElementById('house-qz').getBoundingClientRect();
        const b = document.querySelector('.og-embedded .em-next-btn').getBoundingClientRect();
        const box = document.getElementById('house-qz');
        return { inside: b.bottom <= qz.bottom + 1 && b.top >= qz.top - 1, scroll: box.scrollHeight - box.clientHeight };
      });
      expect(fit2.inside, 'ปุ่มไปข้อต่อไปต้องอยู่ในการ์ด').toBe(true);
      expect(fit2.scroll, 'การ์ดต้องไม่มีแถบเลื่อนหลังมีคำอธิบาย').toBeLessThanOrEqual(2);
      await page.locator('.og-embedded .em-next-btn').click();
    }
    const res = await playThrough(page, { stName: M.st, solve: M.solve, mounted: true });
    expect(res.done, 'ต้องจบรอบแล้วส่งผลกลับการ์ด').toBe(true);
    const done = await page.evaluate(() => window.__emDone);
    expect(done && done.catId).toBe(M.cat);
    expect(await page.evaluate(() => document.getElementById('result-view').hidden), 'ห้ามเปิดหน้าสรุปของหน้าหลัก').toBe(true);
    expect(errors.filter(IGNORE)).toEqual([]);
  });
}
