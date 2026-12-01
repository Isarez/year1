/* ============================================================
   🪷 เทศกาลลอยกระทง (ข้อ 59 ของ QUEST-DESIGN.md)

   กติกาที่ชุดนี้คุมไว้ (ห้ามย้อน):
     - ปฏิทิน **รายปี**: 22–28 พ.ย. 2569 เท่านั้น · ปีที่ยังไม่ได้ตั้งวัน = ไม่เปิด (ไม่วนซ้ำวันเดิม) · ห้ามทับเทศกาลอื่น
     - ธีมกลางคืน + **สีเมืองปกติ** (ไม่มีม่าน/ไม่ย้อมพื้น/ไม่ทับแสง) — ผู้ใช้สั่ง
     - ของประดับบนบกอยู่บนช่องเดินได้ของเมืองปกติ · ของบนน้ำอยู่บนน้ำจริง · บล็อกแล้วไม่ตัดทาง
     - กิจกรรมทำกระทง: **ฟรีวันละ 1 ใบ** · ทำเสร็จ = ถือไว้ · ไปถึงท่าน้ำ = ลอยจริง + ได้กระทงแบบเดียวกันเป็นของตกแต่ง + ดอกบัวโบนัส
     - กระทงที่ระลึก **ซื้อด้วยเหรียญไม่ได้** และ **แผงตกแต่งโชว์เฉพาะแบบที่เด็กทำเอง** (ปลดล็อกทั้งหมดก็ไม่แจก) · ถือค้างไว้แล้วเทศกาลจบ = ได้ของให้เลย (ห้ามหาย)
     - ปลายน้ำของท่าลอยกระทงห้ามมีสะพาน (กระทงเคยลอยไปนิดเดียวแล้วติดสะพานหายไป) · ขนมปังต้องเห็นดอกไม้ · ปักธูปเทียนแตะ 1 ขึ้น 1
     - ทำเสร็จแล้วถือกระทงด้วย 2 มือ (ของถือเดิมซ่อนไว้ก่อน) · พวงมาลัยห้ามลากพื้น · ปุ่มหมวดในแผงตกแต่งห้ามหดตามจำนวนของ
     - ชาวบ้านใส่ชุดไทย แต่ **หมอ/พยาบาล/ตำรวจ/นายกฯ/แม่ครัว คงเครื่องแบบ**
     - ชั้นบรรยากาศที่ขยับได้ (โคมลอย/กระทงไหล) ไม่เกิน 10 draw call · ไม่มี PointLight
     - หน้าเลือกเด็ก: แม่น้ำ (เฉพาะหน้านี้) · กลางคืนโคมลอยแทนดาว + กระทง · กลางวันเรือแทนกระทง
       กระทงซ้อนตามระยะ + หลายแบบ · โคมปล่อยขึ้นจากผิวน้ำ (ห้ามใช้ทางบินซิกแซกของค้างคาว)
   ============================================================ */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { clickEnterHouse } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const CHILD = { id: 'lkt', name: 'ลอยกระทง', emoji: '🪷', birthDate: '2018-06-01', grade: 'p3' };
const HKEY = 'p1quiz_house_' + CHILD.id;
const CHAR = { gender: 1, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 };

async function house(page, q, extra, opt) {
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(([c, hkey, ch, ex, theme]) => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_theme', theme || 'day');
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(hkey, JSON.stringify(Object.assign(
        { v: 1, mapV: 4, tut: { skip: true }, festSeen: ['loykrathong-2026'], char: ch, decor: { in: [], out: [] } }, ex || {})));
    }
  }, [CHILD, HKEY, CHAR, extra || null, (opt && opt.theme) || 'day']);
  /* ⚠ เครื่องเทส (python http.server) บางครั้งตัดการเชื่อมต่อตอนโหลดไฟล์รวดเดียว 60 ไฟล์ขณะเครื่องโหลดหนัก
     (ERR_CONNECTION_RESET ⇒ app-core.js ไม่มา ⇒ หน้าเลือกเด็กว่าง — ไม่ใช่บั๊กของแอป · ดูจาก trace จริง)
     ⇒ โหลดหน้าใหม่ได้สูงสุด 3 รอบ และล้าง error ของรอบที่โหลดไม่ครบทิ้ง */
  for (let i = 0; i < 3; i++) {
    errs.length = 0;
    await page.goto('/' + q);
    const ok = await page.locator('#child-select-view .child-card').first()
      .waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
    if (ok) break;
  }
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, { timeout: 60000 });
  return errs;
}

/* ---------------------------------------------------------------- */

test('LK1: ปฏิทินรายปี — 22–28 พ.ย. 2569 เท่านั้น · ปีอื่นไม่เปิด · นับถอยหลัง 7 วัน · ไม่ทับเทศกาลอื่น', async ({ page }) => {
  await page.goto('/?fest=none');
  const r = await page.evaluate(() => {
    const F = window.OwlFestival, d = (y, m, dd) => new Date(y, m - 1, dd);
    const hits = {};
    for (let t = new Date(2026, 0, 1); t.getFullYear() < 2028; t.setDate(t.getDate() + 1)) {
      const on = F.list.filter(f => F.inRange(f.id, t)).map(f => f.id);
      if (on.length > 1) hits[t.toDateString()] = on;
    }
    const lk = F.list.find(f => f.id === 'loykrathong');
    return {
      n21: F.today(d(2026, 11, 21)), n22: F.today(d(2026, 11, 22)), n28: F.today(d(2026, 11, 28)), n29: F.today(d(2026, 11, 29)),
      y27: F.today(d(2027, 11, 24)), y25: F.today(d(2025, 11, 25)),
      soon15: F.soon(d(2026, 11, 15)), soon14: F.soon(d(2026, 11, 14)), soon21: F.soon(d(2026, 11, 21)),
      info: F.info('loykrathong', d(2026, 11, 1)), overlaps: hits,
      files: [lk.file, lk.app, lk.css],
    };
  });
  expect(r.n21).toBeNull();
  expect(r.n22).toBe('loykrathong');
  expect(r.n28).toBe('loykrathong');
  expect(r.n29).toBeNull();
  expect(r.y27, 'ปีที่ยังไม่ได้ตั้งวันต้องไม่เปิดเอง (วันลอยกระทงไม่ตรงกันทุกปี)').toBeNull();
  expect(r.y25).toBeNull();
  expect(r.soon15).toMatchObject({ id: 'loykrathong', days: 7 });
  expect(r.soon14, 'ไกลเกิน 7 วันยังไม่นับถอยหลัง').toBeNull();
  expect(r.soon21).toMatchObject({ id: 'loykrathong', days: 1 });
  expect(r.info).toMatchObject({ from: '11-22', to: '11-28', year: 2026 });
  expect(r.overlaps, 'ห้ามมี 2 เทศกาลเปิดวันเดียวกัน').toEqual({});
  r.files.forEach(f => expect(fs.existsSync(path.join(ROOT, f)), 'ไฟล์ต้องมีจริง: ' + f).toBe(true));
});

test('LK2: เข้าเมือง — กลางคืน (ไม่บันทึก) · สีเมืองปกติ · ดอกบัว · ยายบัว+น้องดาว · ชุดไทยขายห้างแฟชั่น · ไม่มี error', async ({ page }) => {
  const errs = await house(page, '?fest=loykrathong');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent, S = window.HouseShop;
    const defs = window.HouseWorld.npcDefs();     /* ⚠ __houseDbg.npcDefs() คืนแค่ id/ชื่อ */
    const bua = defs.find(d => d.id === 'fest-bua'), dao = defs.find(d => d.id === 'fest-dao');
    return {
      id: E.id(), night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme'),
      fog: E.get('fog', null), ground: E.get('ground', null), light: E.get('light', null), sky: E.get('sky', ''),
      cur: (E.get('currency', {}) || {}).name,
      bua: bua && {x: bua.x, z: bua.z, craft: !!bua.craft, ex: !!bua.exchange},
      dao: dao && {mech: dao.mech},
      fitLK: Object.keys(S.FIT_EV).filter(k => S.FIT_EV[k] === 'loykrathong'),
      shops: S.festShops(),
      hasPrev: !!document.getElementById('house-prev-card'),
    };
  });
  expect(r.id).toBe('loykrathong');
  expect(r.night).toBe(true);
  expect(r.saved, 'บังคับกลางคืนห้ามบันทึกธีม').toBe('day');
  expect(r.fog, '🔒 ผู้ใช้สั่ง: สีทั้งเมืองเป็นปกติ').toBeNull();
  expect(r.ground).toBeNull();
  expect(r.light).toBeNull();
  expect(r.sky).toBe('');
  expect(r.cur).toBe('ดอกบัว');
  expect(r.bua).toEqual({ x: 22, z: 40, craft: true, ex: true });
  expect(r.dao).toEqual({ mech: 'festvisit' });
  expect(r.fitLK.length).toBe(10);
  expect(r.shops).toContain('mall-fashion');
  expect(errs).toEqual([]);
});

test('LK3: ของประดับ — บนบกอยู่บนช่องเดินได้ · บนน้ำอยู่บนน้ำจริง · ท่าลอยกระทงยืนได้+ติดน้ำ · บล็อกแล้วไม่ตัดทาง', async ({ page, browser }) => {
  test.setTimeout(150000);
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await house(p2, '?fest=none');
  const base = await p2.evaluate(() => ({ g: window.__houseDbg.grid().map(r => r.slice()) }));
  await ctx2.close();
  await house(page, '?fest=loykrathong');
  const r = await page.evaluate(() => ({ props: window.HouseEvent.get('props', []),
    spots: (window.HouseEvent.get('craft', {}) || {}).spots || [] }));
  const g = base.g, D = g.length, W = g[0].length;
  const walk = (gg, x, z) => x >= 0 && z >= 0 && x < W && z < D && (gg[z][x] === 0 || gg[z][x] === 2);
  const flood = gg => {
    const seen = new Set(), q = [];
    for (let z = 0; z < D && !q.length; z++) for (let x = 0; x < W; x++) if (walk(gg, x, z)) { q.push([x, z]); seen.add(x + ',' + z); break; }
    while (q.length) { const [x, z] = q.pop();
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dz]) => { const k = (x+dx) + ',' + (z+dz);
        if (!seen.has(k) && walk(gg, x+dx, z+dz)) { seen.add(k); q.push([x+dx, z+dz]); } }); }
    return seen;
  };
  expect(r.props.length).toBeGreaterThan(30);
  const g2 = g.map(row => row.slice());
  r.props.forEach(p => {
    if (p.w) expect(g[p.z][p.x], 'ของบนน้ำต้องอยู่บนน้ำจริง: ' + p.k + ' ' + p.x + ',' + p.z).toBe(1);
    else if (p.b) expect(g[p.z][p.x], 'ของที่บล็อกช่องต้องอยู่บนช่องเดินได้ของเมืองปกติ: ' + p.k + ' ' + p.x + ',' + p.z).toBe(0);
    /* ซุ้มท่าลอยกระทง (ไม่บล็อก) ตั้งบนท่าไม้ได้ — ท่าไม้ในบ่อเป็นช่องเดินได้ชนิด 2 */
    else expect(walk(g, p.x, p.z), 'ของประดับต้องอยู่บนช่องเดินได้: ' + p.k + ' ' + p.x + ',' + p.z).toBe(true);
    if (p.b) g2[p.z][p.x] = 3;
  });
  const a = flood(g), b2 = flood(g2);
  const lost = [...a].filter(k => !b2.has(k) && !r.props.some(p => p.b && (p.x + ',' + p.z) === k));
  expect(lost, 'บล็อกของประดับแล้วห้ามมีช่องที่เดินไปไม่ถึง').toEqual([]);
  expect(r.spots.length).toBe(4);
  r.spots.forEach(s => {
    expect(walk(g2, s.x, s.z), 'ช่องยืนลอยกระทงต้องเดินได้ (ไม่ถูกของประดับบล็อก): ' + s.name).toBe(true);
    expect(g[s.wz][s.wx], 'ช่องวางกระทงต้องเป็นน้ำ: ' + s.name).toBe(1);
    expect(Math.abs(s.wx - s.x) + Math.abs(s.wz - s.z), 'ช่องน้ำต้องติดกับช่องยืน').toBe(1);
    expect(a.has(s.x + ',' + s.z), 'ท่าน้ำต้องเดินไปถึงได้: ' + s.name).toBe(true);
    /* 🔒 ปลายน้ำโล่ง: กระทงลอย ~.35 ช่อง/วิ × 24 วิ ≈ 8-9 ช่อง ⇒ ไล่ 10 ช่องตามทิศไหล ห้ามเจอสะพาน (ชนิด 2)
       ท่าเดิมหน้าซุ้มยายบัว (28,40) ไปชนสะพาน z 36 หลังลอยไปแค่ 3 ช่อง (ผู้ใช้แจ้ง 2026-10-28) */
    let run = 0, x = s.wx, z = s.wz;
    for (let i = 0; i < 10; i++) { x += s.flow[0]; z += s.flow[1]; if (!(g[z] && g[z][x] === 1)) break; run++; }
    expect(run === 10 || !(g[z] && g[z][x] === 2), 'กระทงห้ามลอยไปชนสะพาน: ' + s.name + ' (ลอยได้ ' + run + ' ช่อง)').toBe(true);
    expect(run, 'กระทงต้องลอยออกไปได้ไกลพอ: ' + s.name).toBeGreaterThanOrEqual(5);
  });
});

test('LK4: ของเป็นเจ้าของได้ — กระทง 36 แบบครบทุกชุดตัวเลือก · ของแลก 320 ดอกบัว · ชุดไทยวาดได้ทั้ง 2 เพศ · ไอคอน SVG ครบ', async ({ page }) => {
  const errs = await house(page, '?fest=loykrathong');
  const r = await page.evaluate(() => {
    const D = window.__houseDbg, S = window.HouseShop, I = window.HouseIcons, E = window.HouseEvent, K = window.HouseFestKit;
    const C = E.get('craft', {}), bad = [];
    const items = D.furn().items, byId = {}; items.forEach(it => { byId[it.id] = it; });
    const opts = C.steps.filter(s => s.opts);
    const combos = [{}];
    opts.forEach(s => { const nx = []; combos.forEach(c => s.opts.forEach(o => nx.push(Object.assign({}, c, {[s.key]: o.id})))); combos.splice(0, combos.length, ...nx); });
    combos.forEach(ch => {
      const id = C.item(ch), it = byId[id];
      if (!it) { bad.push('missing ' + id); return; }
      if (!it.craft || !it.noShop || it.ev !== 'loykrathong') bad.push('flags ' + id);
      if (!I.has('furn-' + id)) bad.push('icon ' + id);
      [0, 1, 2, 3, undefined].forEach(st => { const g = K.buildFurn(id, st === undefined ? null : {stage: st}); if (!g || !g.children.length) bad.push('build ' + id + ' ' + st); });
    });
    const kt = items.filter(it => /^lk-kt-/.test(it.id)).length;
    const ex = window.HouseFestUI.exItems();
    const exTotal = ex.reduce((a, e) => a + e.cost, 0);
    ['pattern', 'hat', 'hold'].forEach(row => { const n = (S.FIT_NAMES[row] || []).length;
      /* ⚠ ชุดเทศกาลอื่นต่อท้ายแถวได้ (กติกา "ต่อท้ายเท่านั้น" · คริสต์มาส ข้อ 60) ⇒ เช็คว่าของลอยกระทงยังอยู่ครบ ไม่ใช่ล็อกจำนวนเป๊ะ */
      const N = {pattern: 23, hat: 25, hold: 25}[row]; if (n < N) bad.push('names ' + row + ' ' + n); });
    Object.keys(S.FIT_EV).filter(k => S.FIT_EV[k] === 'loykrathong').forEach(k => {
      const [row, i] = k.split(':');
      [0, 1].forEach(gd => { try { const g = D.buildChar(Object.assign(D.defaultChar(), { gender: gd, [row]: +i }));
        if (!g.children.length) bad.push('char ' + k); } catch (e) { bad.push(k + ' ' + e.message); } });
      if (!K.outfitIcon(row, +i)) bad.push('outfit icon ' + k);
    });
    ['fest-bua', 'fest-dao', 'fest-thai'].forEach(id => { if (!I.has(id)) bad.push('icon ' + id); });
    /* 👆 ปักธูปเทียน: แตะทีละครั้งต้องเห็นเพิ่มทีละชิ้นทันที (ผู้ใช้สั่ง 2026-10-28) · แตะครบ = เท่ากับกระทงเต็ม */
    const nMesh = rec => { let n = 0; K.buildFurn('lk-kt-leaf-pink-lotus', rec).traverse(o => { if (o.isMesh) n++; }); return n; };
    const taps = [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3]].map(([c, i]) => nMesh({stage: 2, taps: {candle: c, incense: i}}));
    /* 🌸 ฐานทุกแบบต้องเตี้ยกว่าชั้นดอกไม้ (y ~.16) — โดมขนมปังเคยสูง .22 กลืนดอกไม้มิด */
    const baseTop = {};
    C.steps[0].opts.forEach(o => { const g = K.buildFurn('lk-kt-' + o.id + '-pink-lotus', {stage: 0});
      baseTop[o.id] = +new THREE.Box3().setFromObject(g.children[0]).max.y.toFixed(3); });
    return { bad, n: combos.length, kt, exTotal, exN: ex.length, taps, full2: nMesh({stage: 2}), baseTop,
             buy: S.buyFurn(C.item(combos[0])), buyLamp: S.buyFurn('lk-lanna-lamp') };
  });
  expect(r.bad).toEqual([]);
  for (let i = 1; i < r.taps.length; i++) expect(r.taps[i], 'แตะปักแล้วต้องเห็นเพิ่มทันที (ครั้งที่ ' + i + ')').toBeGreaterThan(r.taps[i - 1]);
  expect(r.taps[4], 'แตะครบ = หน้าตาเดียวกับกระทงที่ปักครบแล้ว').toBe(r.full2);
  Object.keys(r.baseTop).forEach(b => expect(r.baseTop[b], 'ฐาน ' + b + ' ห้ามสูงจนกลืนดอกไม้').toBeLessThan(0.155));
  expect(r.n).toBe(36);
  expect(r.kt, 'กระทงที่ระลึกในคลังต้องมีพอดีจำนวนชุดตัวเลือก').toBe(36);
  expect(r.exN).toBe(5);
  expect(r.exTotal, '📐 ของแลกรวมถูกจูนไว้ให้พอดีกับเทศกาล 7 วัน').toBe(320);
  expect(r.buy, 'กระทงที่ระลึกซื้อด้วยเหรียญไม่ได้').toBe(false);
  expect(r.buyLamp, 'ของแลกดอกบัวซื้อด้วยเหรียญไม่ได้').toBe(false);
  expect(errs).toEqual([]);
});

test('LK5: ทำกระทง 4 ขั้น → ถือ → ไปถึงท่าน้ำ = ลอยจริง + ได้แบบเดียวกัน + ดอกบัว 8 · วันละ 1 ใบ', async ({ page }) => {
  test.setTimeout(150000);
  const errs = await house(page, '?fest=loykrathong');
  const before = await page.evaluate(() => ({ ready: window.HouseFestUI.craftReady(), cur: window.HouseFestKit.wallet().n }));
  expect(before.ready).toBe(true);
  await page.evaluate(() => window.__houseDbg.tp(22, 42));
  /* ดักพรีวิว: ขั้นปักธูปเทียนต้องส่งจำนวนที่แตะแล้วไปวาดทุกครั้ง (ไม่ใช่รอแตะครบ) */
  await page.evaluate(() => { const K = window.HouseFestKit, o = K.buildFurn; window.__lkRecs = [];
    K.buildFurn = (id, rec) => { window.__lkRecs.push(rec ? JSON.parse(JSON.stringify(rec)) : null); return o(id, rec); }; });
  const lastRec = () => page.evaluate(() => window.__lkRecs[window.__lkRecs.length - 1]);
  await page.evaluate(() => window.HouseFestUI.openCraft());
  const opt = n => page.locator('#hfe-body .hfe-cr-opt').nth(n);
  const next = () => page.locator('#hfe-body .hfe-next').click();
  await expect(page.locator('#hfe-body .hfe-cr-opt')).toHaveCount(3);
  await expect(page.locator('#hfe-body .hfe-next')).toBeDisabled();
  await opt(2).click();                                         /* ขนมปัง */
  await next();
  await opt(3).click();                                         /* ม่วง */
  await next();
  await opt(0).click();                                         /* เทียน 1 */
  expect(await lastRec(), 'ปักเทียนแล้วเห็นเทียนทันที').toMatchObject({ stage: 2, taps: { candle: 1 } });
  for (let i = 0; i < 2; i++) await opt(1).click();
  expect(await lastRec(), 'ธูป 2 ดอก = เห็น 2 ดอก').toMatchObject({ stage: 2, taps: { candle: 1, incense: 2 } });
  await expect(page.locator('#hfe-body .hfe-next'), 'ธูปยังไม่ครบ 3 ดอก ต้องไปต่อไม่ได้').toBeDisabled();
  await opt(1).click();
  await next();
  await opt(1).click();                                         /* พวงมาลัย */
  await next();
  const st1 = await page.evaluate(() => window.HouseFestUI.craftState());
  expect(st1.carry).toMatchObject({ id: 'lk-kt-bread-purple-garland' });
  expect(await page.evaluate(() => window.HouseShop.furnCount('lk-kt-bread-purple-garland')), 'ยังไม่ลอย = ยังไม่ได้ของ').toBe(0);
  await page.locator('#hfe-body .hfe-later').click();
  /* ไปถึงท่าน้ำริมแม่น้ำ (เลยสะพานหน้าซุ้มยายบัว) ⇒ ลอยเอง */
  await page.evaluate(() => window.__houseDbg.tp(27, 33));
  await expect.poll(() => page.evaluate(() => window.HouseFestUI.craftState().n), { timeout: 30000 }).toBe(1);
  const r = await page.evaluate(() => ({ st: window.HouseFestUI.craftState(), own: window.HouseShop.furnCount('lk-kt-bread-purple-garland'),
    cur: window.HouseFestKit.wallet().n, ready: window.HouseFestUI.craftReady() }));
  expect(r.st.carry).toBeNull();
  expect(r.st.made).toContain('lk-kt-bread-purple-garland');
  expect(r.own, 'ลอยแล้วได้กระทงแบบเดียวกันเป็นของตกแต่ง').toBe(1);
  expect(r.cur - before.cur, 'ลอยแล้วได้ดอกบัวโบนัส').toBe(8);
  expect(r.ready, '🔒 ฟรีวันละ 1 ใบ').toBe(false);
  await expect(page.locator('#hfe-body .hfe-cr-gift')).toBeVisible({ timeout: 20000 });
  await page.locator('#hfe-body .hfe-go').click();
  /* ทำซ้ำวันเดียวกันไม่ได้ — การ์ดบอกว่าพรุ่งนี้มาใหม่ + โชว์กระทงที่ทำแล้ว */
  await page.evaluate(() => window.HouseFestUI.openCraft());
  await expect(page.locator('#hfe-body .hfe-cr-opt')).toHaveCount(0);
  await expect(page.locator('#hfe-body .hfe-cell')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('LK6: กระทงที่ระลึกไม่โชว์จนกว่าจะมี · ถือค้างแล้วออกเมือง = ถือต่อ · เทศกาลจบแล้ว = ได้ของให้เลย', async ({ page, browser }) => {
  test.setTimeout(150000);
  /* มีสิทธิ์ 2 แบบ (เหมือนกดปลดล็อกทั้งหมดของเครื่องมือเทส) แต่ "ทำเอง" จริงแค่ 1 แบบ */
  const errs = await house(page, '?fest=loykrathong', { festCraft: { loykrathong: { day: '2000-01-01', n: 0,
    carry: { id: 'lk-kt-leaf-pink-lotus', ch: { b: 'leaf', f: 'pink', t: 'lotus' } }, made: ['lk-kt-trunk-white-flag'] } },
    unlocked: ['lk-kt-bread-yellow-lotus', 'lk-kt-trunk-white-flag'], owned: { 'lk-kt-bread-yellow-lotus': 1, 'lk-kt-trunk-white-flag': 1 } });
  /* ถือค้างจากรอบก่อน ⇒ เข้าเมืองแล้วยังถืออยู่ + ทำใบใหม่ไม่ได้จนกว่าจะไปลอย */
  const r1 = await page.evaluate(() => ({ st: window.HouseFestUI.craftState(), ready: window.HouseFestUI.craftReady(),
    act: window.HouseFestUI.craftAct() }));
  expect(r1.st.carry).toMatchObject({ id: 'lk-kt-leaf-pink-lotus' });
  expect(r1.ready).toBe(false);
  expect(r1.act.desc).toMatch(/ถือ/);
  /* หน้าตกแต่งบ้าน (ในบ้าน · หมวด "ตกแต่ง"): โชว์เฉพาะแบบที่เด็กทำเอง — ที่มีสิทธิ์แต่ไม่ได้ทำ/ยังถืออยู่ ต้องไม่โชว์
     ⚠ ต้องเข้าในบ้าน + เลือกหมวดตกแต่งก่อน (กระทงอยู่ scope `in` · ของเดิมเช็คนอกบ้านซึ่งไม่มีวันเจอกระทงเลย) */
  await page.evaluate(() => window.__houseDbg.enterHouse());
  await expect.poll(() => page.evaluate(() => window.__houseDbg.scene())).toBe('in');
  await page.locator('#house-decorate-btn').dispatchEvent('click');
  await expect.poll(() => page.evaluate(() => window.__houseDbg.editing())).toBe(true);
  const ins = await page.evaluate(() => window.__houseDbg.furn().cats.in.map(c => c.id));
  await page.locator('#house-edit-tabs .he-tab').nth(ins.indexOf('decor')).dispatchEvent('click');
  const shown = await page.evaluate(() =>
    [...document.querySelectorAll('#house-edit-items .he-item-name')].map(e => e.textContent).filter(t => /^กระทง/.test(t)));
  expect(shown).toEqual(['กระทงกาบกล้วย ดอกสีขาว (ธงกระดาษ)']);
  await page.locator('#house-edit-done').dispatchEvent('click');
  expect(errs).toEqual([]);
  /* เทศกาลจบ (เมืองปกติ) ⇒ ของที่ถือค้างต้องไม่หาย */
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  const errs2 = await house(p2, '?fest=none', { festCraft: { loykrathong: { day: '2000-01-01', n: 0,
    carry: { id: 'lk-kt-leaf-pink-lotus', ch: {} }, made: [] } } });
  const r2 = await p2.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('p1quiz_house_lkt'));
    return { own: window.HouseShop.furnCount('lk-kt-leaf-pink-lotus'), carry: d.festCraft.loykrathong.carry };
  });
  expect(r2.own, '🔒 ถือค้างไว้แล้วเทศกาลจบ = ได้ของที่ระลึกให้เลย').toBe(1);
  expect(r2.carry).toBeNull();
  expect(errs2).toEqual([]);
  await ctx2.close();
});

test('LK7: ชั้นบรรยากาศ — โคมลอย+กระทงไหล ≤ 10 draw call · ไม่มี PointLight · นอกเทศกาลไม่มี', async ({ page, browser }) => {
  test.setTimeout(150000);
  const errs = await house(page, '?fest=loykrathong');
  const r = await page.evaluate(() => {
    const amb = window.__houseDbg.festAmbient ? window.__houseDbg.festAmbient() : null;
    if (!amb) return { none: true };
    let meshes = 0, lights = 0, inst = 0;
    amb.traverse(o => { if (o.isMesh) meshes++; if (o.isInstancedMesh) inst++; if (o.isLight) lights++; });
    return { meshes, lights, inst };
  });
  expect(r.none).toBeUndefined();
  expect(r.meshes, '🔒 งบประสิทธิภาพ').toBeLessThanOrEqual(10);
  expect(r.inst).toBe(r.meshes);
  expect(r.lights).toBe(0);
  expect(errs).toEqual([]);
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await house(p2, '?fest=none');
  expect(await p2.evaluate(() => window.__houseDbg.festAmbient ? window.__houseDbg.festAmbient() : 'nohook')).toBeNull();
  await ctx2.close();
});

test('LK8: ชาวบ้านใส่ชุดไทย · เครื่องแบบคงเดิม (หมอ/ตำรวจ) · เงา "ทายว่าใคร" ใส่ชุดตาม', async ({ page }) => {
  const errs = await house(page, '?fest=loykrathong');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent, defs = window.HouseWorld.npcDefs();
    const types = {};
    defs.forEach(d => { const o = E.call('npc', null, d.id, d.look || {}, d); if (o && o.fest) types[d.id] = o.fest.type; });
    return { types, shadow: E.call('npcShadow', '', {type: 'sabai', head: 'flower'}) };
  });
  expect(r.types['npc-doctor']).toBe('uniform');
  expect(r.types['npc-police-town']).toBe('uniform');
  const thai = Object.values(r.types).filter(t => ['sabai', 'lannaF', 'raj', 'pakama', 'mohom'].includes(t));
  expect(thai.length, 'ชาวบ้านส่วนใหญ่ต้องใส่ชุดไทย').toBeGreaterThan(30);
  expect(r.shadow.length).toBeGreaterThan(10);
  expect(errs).toEqual([]);
});

test('LK9: หน้าเลือกเด็ก — แม่น้ำเฉพาะหน้านี้ · กลางคืนโคมลอยแทนดาว+กระทง · กลางวันเรือ · ไม่บันทึกธีม', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{ id: 'h', name: 'น้องน้ำ', emoji: '🦉', birthDate: '2019-01-01' }]));
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_theme', 'day');
  });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('/?fest=loykrathong');
  await page.waitForFunction(() => window.OwlAppFest && window.OwlAppFest.active(), null, { timeout: 15000 });
  /* โคมเกิดตามจังหวะ setInterval ของหน้าหลัก — เครื่องโหลดหนักแล้วดวงแรกมาช้า ⇒ รอจนมีจริง ไม่ใช่รอเวลาตายตัว */
  await page.waitForFunction(() => !!document.querySelector('#bg-decor .bg-floater.flk-lantern'), null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const vis = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return false;
    const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; }, sel);
  const night = await page.evaluate(() => ({ n: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme'),
    lantern: document.querySelectorAll('#bg-decor .bg-floater.flk-lantern').length,
    stars: [...document.querySelectorAll('#bg-decor .bg-floater')].filter(e => !e.classList.contains('flk-lantern')).length,
    flower: !!document.querySelector('#child-select-view .cs-mascot > .fd-lkfl') }));
  expect(night.n).toBe(true);
  expect(night.saved).toBe('day');
  expect(night.lantern).toBeGreaterThan(0);
  expect(night.stars, 'กลางคืนต้องไม่มีดาว (โคมลอยมาแทน)').toBe(0);
  expect(night.flower).toBe(true);
  expect(await vis('.flk-river')).toBe(true);
  expect(await vis('.flk-kt1')).toBe(true);
  expect(await vis('.flk-boat1')).toBe(false);
  /* 🛶 กระทงซ้อนตามระยะ (ใบไกล = สูงบนผืนน้ำ · เล็ก · อยู่หลัง) + หลายแบบ · 🏮 โคมปล่อยขึ้นจากผิวน้ำ (ผู้ใช้แจ้ง 2026-10-28) */
  const home = await page.evaluate(() => {
    const kts = [...document.querySelectorAll('.flk-river .flk-kt')].map(e => { const cs = getComputedStyle(e);
      return { z: +cs.zIndex, b: parseFloat(cs.bottom), w: Math.round(e.getBoundingClientRect().width), svg: e.innerHTML }; });
    const l = document.querySelector('#bg-decor .bg-floater.flk-lantern'), lc = l && getComputedStyle(l);
    return { kts, anim: lc && lc.animationName, lb: lc && parseFloat(lc.bottom),
      rh: document.querySelector('.flk-river').getBoundingClientRect().height,
      decorZ: getComputedStyle(document.getElementById('bg-decor')).zIndex };
  });
  const byNear = home.kts.slice().sort((a, b) => a.b - b.b);
  for (let i = 1; i < byNear.length; i++) {
    expect(byNear[i].z, 'กระทงที่ไกลกว่าต้องซ้อนอยู่หลังใบที่ใกล้กว่า').toBeLessThan(byNear[i - 1].z);
    expect(byNear[i].w, 'กระทงที่ไกลกว่าต้องเล็กกว่า').toBeLessThan(byNear[i - 1].w);
  }
  expect(new Set(home.kts.map(k => k.svg)).size, 'กระทงต้องมีหลายแบบ ไม่ซ้ำกัน').toBe(home.kts.length);
  expect(home.anim, 'โคมลอยต้องใช้ท่าปล่อยโคม ห้ามใช้ทางบินซิกแซกของค้างคาว').toBe('flkLaunch');
  expect(home.lb, 'โคมเกิดบนผิวน้ำ (ในแถบแม่น้ำ)').toBeGreaterThan(0);
  expect(home.lb).toBeLessThan(home.rh);
  expect(home.decorZ, '🔒 โคมต้องอยู่หลังผืนน้ำ (ผู้ใช้สั่งรอบ 2) — ห้ามยกชั้นของลอยขึ้นหน้าแม่น้ำ').toBe('0');
  /* สลับกลางวัน: เรือแทนกระทง */
  await page.locator('#theme-toggle').click();
  await page.waitForTimeout(500);
  expect(await vis('.flk-boat1')).toBe(true);
  expect(await vis('.flk-kt1')).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem('p1quiz_theme')), 'ช่วงเทศกาลสลับธีมได้แต่ไม่บันทึก').toBe('day');
  /* หน้าอื่น (หน้าหมวด): ไม่มีแม่น้ำ */
  await page.locator('#child-select-view .child-card').first().click();
  await page.locator('.h2-mode-quiz, .h2-create').first().click().catch(() => {});
  await page.waitForFunction(() => document.getElementById('child-select-view').hidden, null, { timeout: 15000 }).catch(() => {});
  if (await page.evaluate(() => document.getElementById('child-select-view').hidden)) expect(await vis('.flk-river')).toBe(false);
  expect(errs).toEqual([]);
});

test('LK10: นอกเทศกาล — ไม่มีคนเทศกาล · ชุดไทย/ของลอยกระทงไม่ขาย · ไม่มีกิจกรรมทำกระทง', async ({ page }) => {
  const errs = await house(page, '?fest=none');
  const r = await page.evaluate(() => {
    const S = window.HouseShop, defs = window.__houseDbg.npcDefs().map(d => d.id);
    return { npc: defs.filter(id => /^fest-/.test(id)), buyFit: S.buyFit('pattern', 20, 'x'),
      craft: window.HouseFestUI ? window.HouseFestUI.craftAct() : null };
  });
  expect(r.npc).toEqual([]);
  expect(r.buyFit).toBe(false);
  expect(r.craft).toBeNull();
  expect(errs).toEqual([]);
});

test('LK11: ทำเสร็จแล้วถือกระทงด้วย 2 มือ · ของถือเดิมซ่อนระหว่างถือ · ปล่อยแล้วกลับท่าปกติ · ของถือชุดไทยไม่ลากพื้น', async ({ page }) => {
  test.setTimeout(150000);
  const errs = await house(page, '?fest=loykrathong', { char: Object.assign({}, CHAR, { hold: 23 }),
    festCraft: { loykrathong: { day: '2000-01-01', n: 0, carry: { id: 'lk-kt-bread-pink-lotus', ch: {} }, made: [] } } });
  await page.evaluate(() => window.__houseDbg.tp(22, 42));
  /* ถือค้างจากรอบก่อน ⇒ เข้าเมืองแล้วยกแขน 2 ข้างมาประคองกระทง (ไล่ขึ้นมา ไม่กระโดดเข้าท่า) */
  await expect.poll(() => page.evaluate(() => (window.__houseDbg.carryInfo() || {}).k), { timeout: 30000 }).toBe(1);
  const c = await page.evaluate(() => window.__houseDbg.carryInfo());
  expect(c.carry).toBe(true);
  expect(c.armLx, 'แขนซ้ายยกมาข้างหน้า').toBeLessThan(-0.6);
  expect(c.armRx, 'แขนขวายกมาข้างหน้า').toBeLessThan(-0.6);
  expect(c.armLz, 'แขนซ้ายหุบเข้าหากระทง').toBeGreaterThan(0);
  expect(c.armRz, 'แขนขวาหุบเข้าหากระทง').toBeLessThan(0);
  expect(c.holdVis, 'มือ 2 ข้างไม่ว่าง ⇒ ของถือเดิม (พวงมาลัย) ซ่อนไว้ก่อน').toBe(false);
  /* เดินอยู่ก็ยังถือ 2 มือ (ท่าเดินแกว่งแขนห้ามทับ) */
  await page.evaluate(() => window.HouseWorld.walkTo(22, 36));
  await expect.poll(() => page.evaluate(() => window.HouseWorld.tile().z), { timeout: 30000 }).toBeLessThan(41);
  const w = await page.evaluate(() => window.__houseDbg.carryInfo());
  expect(Math.abs(w.armLx - w.armRx), 'เดินอยู่แขน 2 ข้างต้องอยู่ท่าเดียวกัน (ไม่แกว่งสลับ)').toBeLessThan(0.05);
  /* ไปลอยที่ท่า ⇒ ของหายจากมือ + แขนกลับท่าปกติ + ของถือเดิมกลับมา */
  await page.evaluate(() => window.__houseDbg.tp(27, 33));
  await expect.poll(() => page.evaluate(() => window.HouseFestUI.craftState().n), { timeout: 30000 }).toBe(1);
  await expect.poll(() => page.evaluate(() => { const r = window.__houseDbg.carryInfo(); return !r.carry && r.k === 0 && r.holdVis; }),
    { timeout: 30000 }).toBe(true);
  /* 🌼 ของถือชุดไทยทุกชิ้นต้องลอยเหนือพื้น (พวงมาลัยเคยห้อยยาวลากพื้น · ผู้ใช้แจ้ง 2026-10-28) */
  const bottoms = await page.evaluate(() => {
    const D = window.__houseDbg, out = {};
    [21, 22, 23, 24].forEach(i => { const g = D.buildChar(Object.assign(D.defaultChar(), { hold: i }));
      g.updateMatrixWorld(true);
      out[i] = +new THREE.Box3().setFromObject(g.userData.arms[1].userData.holdItem).min.y.toFixed(3); });
    return out;
  });
  Object.keys(bottoms).forEach(i => expect(bottoms[i], 'ของถือ ' + i + ' ห้ามลากพื้น').toBeGreaterThan(0.03));
  expect(errs).toEqual([]);
});

test('LK12: แผงตกแต่ง — ปุ่มหมวดสูงเท่าเดิมไม่ว่าหมวดนั้นจะมีของกี่ชิ้น · ปลดล็อกทั้งหมดไม่แจกกระทงที่ระลึก', async ({ page }) => {
  test.setTimeout(150000);
  const errs = await house(page, '?fest=loykrathong');
  const r = await page.evaluate(async () => {
    const D = window.__houseDbg, wait = ms => new Promise(res => setTimeout(res, ms));
    window.HouseShop.devUnlockAll('furn');
    D.enterHouse(); await wait(800);
    document.getElementById('house-decorate-btn').click(); await wait(500);
    const ids = D.furn().cats.in.map(c => c.id), tabs = [...document.querySelectorAll('#house-edit-tabs .he-tab')];
    const out = {};
    for (const id of ids) {
      tabs[ids.indexOf(id)].click(); await wait(150);
      const t = document.querySelector('#house-edit-tabs .he-tab.active').getBoundingClientRect();
      out[id] = { h: Math.round(t.height), n: document.querySelectorAll('#house-edit-items .he-item').length,
        kt: [...document.querySelectorAll('#house-edit-items .he-item-name')].filter(e => /^กระทง/.test(e.textContent)).length };
    }
    return { out, own: window.HouseShop.furnCount('lk-kt-leaf-pink-lotus') };
  });
  const hs = Object.values(r.out).map(v => v.h), many = Math.max(...Object.values(r.out).map(v => v.n));
  expect(many, 'ต้องมีหมวดที่ของเยอะจนล้นแผง (ไม่งั้นเทสไม่ได้วัดอะไร)').toBeGreaterThan(20);
  expect(Math.max(...hs) - Math.min(...hs), 'ปุ่มหมวดห้ามหดเมื่อของในหมวดเยอะ: ' + JSON.stringify(r.out)).toBeLessThanOrEqual(1);
  expect(Math.min(...hs), 'ปุ่มหมวดต้องสูงพอให้เด็กแตะ').toBeGreaterThanOrEqual(30);
  expect(r.out.decor.kt, 'ปลดล็อกทั้งหมดต้องไม่แจกกระทงที่ระลึก 36 แบบ').toBe(0);
  expect(r.own).toBe(0);
  expect(errs).toEqual([]);
});
