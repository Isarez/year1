/* ============================================================
   🎄 เทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 ของ QUEST-DESIGN.md)

   กติกาที่ชุดนี้คุมไว้ (ห้ามย้อน):
     - ปฏิทิน 16 ธ.ค. – 31 ม.ค. ทุกปี · 3 ช่วง (คริสต์มาส/ปีใหม่/หน้าหนาว) · ห้ามทับเทศกาลอื่น
     - คริสต์มาส/หน้าหนาว = กลางวัน · ปีใหม่ = กลางคืน (ไม่บันทึกธีม)
     - ของประดับ/คนเทศกาลที่บล็อกช่องต้องไม่ตัดทาง (ทุกช่องเดินได้ยังไปถึงกันหมด)
     - บ่อเป็นลานน้ำแข็ง: เดินได้ · ไม่มีหญ้าทับ · ตกปลาเหลือแต่ริมทะเล
     - ของขวัญรายวัน: วันละกล่อง · ของพิเศษนับตามจำนวนกล่อง (ไม่ต้องมาทุกวัน)
     - ตุ๊กตาหิมะ: ปั้นได้ตัวเดียว (เพดาน 1) · ของแต่งได้จากเควสต์น้องหิมะ/พี่เอลฟ์เท่านั้น
     - ของเทศกาลทุกชิ้นมีไอคอน SVG · ชุดแต่งตัวต่อท้ายแถว · กวางเรนเดียร์กินผักสด (ขายตลอดปี)
     - (60.10) น้ำทั้งเมืองเป็นน้ำแข็ง (`waterIce`) เฉพาะตอนเทศกาลเปิด · ห้ามลงจากข้างสะพาน · เรือนิ่งบล็อกช่อง
       · ชาวบ้านไม่ลงน้ำแข็ง · ไม่มีเป็ด/ปลาโผล่ · นอกเทศกาลน้ำเป็นน้ำเหมือนเดิมทุกอย่าง
     - (60.10) ปิดตกปลา (`noFishing`): ไม่มีจุดตกปลา · ไม่แจกเควสต์ตกปลา (รวมงานที่ล็อกไว้แล้ว) · ลุงตกปลาพักงาน
       · บทสอนตกปลาเลื่อนไปก่อน (ไม่ค้าง) · สมุดปลา/ขายปลาที่มีอยู่ยังได้
     - (60.10) เลขปีเป็น ค.ศ. ทั้งระบบเทศกาล
   ============================================================ */
const { test, expect } = require('@playwright/test');
const { clickEnterHouse } = require('./helpers');

const CHILD = { id: 'xmt', name: 'คริสต์มาส', emoji: '🎄', birthDate: '2018-06-01', grade: 'p3' };
const HKEY = 'p1quiz_house_' + CHILD.id;
const CHAR = { gender: 1, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 };

async function house(page, q, opt) {
  opt = opt || {};
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(([c, hkey, ch, theme, seed]) => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_theme', theme || 'day');
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(hkey, JSON.stringify(Object.assign({ v: 1, mapV: 4, tut: { skip: true }, festSeen: ['xmas-2026', 'xmas-2027'], char: ch, decor: { in: [], out: [] } }, seed || {})));
    }
  }, [CHILD, HKEY, CHAR, opt.theme || 'day', opt.seed || null]);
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

test.describe('🎄 เทศกาลคริสต์มาส + ปีใหม่', () => {
  test.describe.configure({ timeout: 150000 });

  test('XM1 ปฏิทิน: 16 ธ.ค. – 31 ม.ค. · 3 ช่วง · ไม่ทับเทศกาลอื่น', async ({ page }) => {
    await page.goto('/');
    const r = await page.evaluate(() => {
      const F = window.OwlFestival, out = {};
      const d = s => new Date(s + 'T10:00:00');
      ['2026-12-15', '2026-12-16', '2026-12-26', '2026-12-27', '2027-01-05', '2027-01-06', '2027-01-31', '2027-02-01']
        .forEach(s => { out[s] = [F.today(d(s)), F.today(d(s)) === 'xmas' ? F.phase('xmas', d(s)) : null]; });
      /* ไล่ทุกวัน 2 ปี: วันเดียวต้องมีไม่เกิน 1 เทศกาล */
      let overlap = 0;
      for (let t = new Date('2026-01-01T10:00:00'); t < new Date('2028-01-01T10:00:00'); t.setDate(t.getDate() + 1)) {
        const n = F.list.filter(f => F.inRange(f.id, new Date(t))).length;
        if (n > 1) overlap++;
      }
      out.overlap = overlap;
      out.soon = F.soon(d('2026-12-09'));
      return out;
    });
    expect(r['2026-12-15'][0]).toBe(null);
    expect(r['2026-12-16']).toEqual(['xmas', 'xmas']);
    expect(r['2026-12-26']).toEqual(['xmas', 'xmas']);
    expect(r['2026-12-27']).toEqual(['xmas', 'ny']);
    expect(r['2027-01-05']).toEqual(['xmas', 'ny']);
    expect(r['2027-01-06']).toEqual(['xmas', 'winter']);
    expect(r['2027-01-31']).toEqual(['xmas', 'winter']);
    expect(r['2027-02-01'][0]).toBe(null);
    expect(r.overlap).toBe(0);
    expect(r.soon).toEqual({ id: 'xmas', days: 7 });
  });

  test('XM2 เมือง: ทุกช่องเดินได้ยังไปถึงกันหมด · บ่อเป็นลานน้ำแข็ง · ไม่มี error', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const W = window.HouseWorld, g = W.grid(), D = g.length, Wd = g[0].length;
      const ok = (x, z) => x >= 0 && z >= 0 && x < Wd && z < D && (g[z][x] === 0 || g[z][x] === 2);
      let total = 0; for (let z = 0; z < D; z++) for (let x = 0; x < Wd; x++) if (ok(x, z)) total++;
      const s = W.tile(), seen = new Set([s.z * Wd + s.x]), q = [s];
      while (q.length) { const c = q.shift(); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dz]) => {
        const x = c.x + dx, z = c.z + dz, k = z * Wd + x; if (ok(x, z) && !seen.has(k)) { seen.add(k); q.push({x, z}); } }); }
      return {total, reach: seen.size, ice: W.isIce(6, 17), iceWalk: W.walkable(6, 17),
              fishPond: W.pondFishSpots().filter(sp => W.isPond(sp.water.x, sp.water.z)).length,
              npcs: W.npcDefs().filter(n => /^fest-/.test(n.id)).map(n => n.id).sort(),
              amb: window.__houseDbg.festAmbient ? window.__houseDbg.festAmbient() : null};
    });
    expect(r.reach).toBe(r.total);
    expect(r.ice).toBe(true);
    expect(r.iceWalk).toBe(true);
    expect(r.fishPond).toBe(0);
    expect(r.npcs).toEqual(['fest-elf', 'fest-rudolph', 'fest-santa', 'fest-snowy']);
    expect(errs).toEqual([]);
  });

  test('XM3 ช่วงคริสต์มาสบังคับกลางวัน (แม้เด็กตั้งกลางคืนไว้) · ไม่บันทึกธีม', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas', { theme: 'night' });
    const r = await page.evaluate(() => ({night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme')}));
    expect(r.night).toBe(false);
    expect(r.saved).toBe('night');
  });

  test('XM4 ของขวัญรายวัน: วันละกล่อง · กล่องแรกได้ตุ๊กตาหิมะจิ๋ว', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas');
    await page.evaluate(() => window.XmasPlay._t.openGift());
    await page.locator('#xmp-modal .xmp-gift-btn').click();
    await page.waitForFunction(() => window.XmasPlay._t.state().gift.n === 1, null, { timeout: 8000 });
    const r = await page.evaluate(() => ({n: window.XmasPlay._t.state().gift.n, mini: window.HouseShop.furnCount('xm-snowman-mini')}));
    expect(r).toEqual({n: 1, mini: 1});
    /* เปิดซ้ำวันเดียวกัน = ไม่ได้ของเพิ่ม */
    await page.evaluate(() => window.XmasPlay._t.openGift());
    await expect(page.locator('#xmp-modal .xmp-gift-btn')).toHaveCount(0);
    expect(await page.evaluate(() => window.XmasPlay._t.state().gift.n)).toBe(1);
  });

  test('XM5 ประดับต้นคริสต์มาส: ครบ 4 ลูก/วัน · กดผิดไม่ลงโทษ', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas');
    await page.evaluate(() => window.XmasPlay._t.openTree());
    for (let r = 0; r < 4; r++) {
      /* ไล่กดตัวเลือกจนกว่าจะถูก (ผิดแล้วไม่มีอะไรเสีย) */
      for (let i = 0; i < 3; i++) {
        const before = await page.evaluate(() => window.XmasPlay._t.state().tree.n);
        const opt = page.locator('#xmp-modal .xmp-opt').nth(i);
        if (!(await opt.isEnabled().catch(() => false))) break;
        await opt.click();
        await page.waitForTimeout(150);
        const after = await page.evaluate(() => window.XmasPlay._t.state().tree.n);
        if (after > before) { await page.waitForTimeout(1200); break; }
      }
    }
    const st = await page.evaluate(() => window.XmasPlay._t.state().tree);
    expect(st.n).toBe(4);
    expect(st.day).not.toBe('');
  });

  test('XM6 ตุ๊กตาหิมะ: ปั้นได้ตัวเดียว · ของแต่งจากเควสต์น้องหิมะใส่ให้เอง', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas');
    await page.evaluate(() => window.XmasPlay._t.openBuild());
    for (let i = 0; i < 3; i++) { await page.locator('#xmp-modal .hfe-go').click(); await page.waitForTimeout(200); }
    await page.waitForFunction(() => window.HouseShop.furnCount('xm-snowman') === 1, null, { timeout: 8000 });
    const placed = await page.evaluate(() => (JSON.parse(localStorage.getItem('p1quiz_house_xmt')).decor.out || []).filter(r => r.id === 'xm-snowman').length);
    expect(placed).toBe(1);
    /* เควสต์ของน้องหิมะจบ = ได้ของแต่งชิ้นแรก (จมูกแครอท) และใส่ให้เลย · เล่นซ้ำ (redo) ไม่ได้เพิ่ม */
    await page.evaluate(() => window.HouseEvent.call('questDone', null, {npc:'fest-snowy', mech:'quiz', stars:3, redo:false}));
    await page.evaluate(() => window.HouseEvent.call('questDone', null, {npc:'fest-snowy', mech:'quiz', stars:3, redo:true}));
    await page.evaluate(() => window.HouseEvent.call('questDone', null, {npc:'npc-mart', mech:'quiz', stars:3, redo:false}));
    const sm = await page.evaluate(() => window.XmasPlay._t.snow());
    expect(sm.parts).toEqual(['nose.carrot']);
    expect(sm.wear.nose).toBe('carrot');
    /* เพดาน 1 ตัว — ร้าน/ของฟรีให้เพิ่มไม่ได้ */
    expect(await page.evaluate(() => window.HouseShop.grantFree('xm-snowman'))).toBeFalsy();
  });

  test('XM7 ปาหิมะ: แตะเป้าแล้วนับว่าโดน', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas');
    await page.evaluate(() => window.__houseDbg.tp(16, 47));
    await page.waitForTimeout(600);
    await page.evaluate(() => window.XmasPlay._t.startBall());
    await page.waitForFunction(() => { const g = window.XmasPlay._t.ballGame(); return g && g.up; }, null, { timeout: 20000 });
    const i = await page.evaluate(() => window.XmasPlay._t.ballGame().i - 1);
    await page.evaluate(i => window.HousePlay.tapPick({game:'fest', kind:'snowball', i}), i);
    await page.waitForFunction(() => { const g = window.XmasPlay._t.ballGame(); return g && g.hit === 1; }, null, { timeout: 20000 });
    await page.evaluate(() => window.XmasPlay._t.endBall(true));
    expect(await page.evaluate(() => window.XmasPlay._t.ballGame())).toBe(null);
  });

  test('XM8 ของถาวร: ไอคอน SVG ครบ · วาด 3D ได้ · ชุดต่อท้ายแถว · กวางกินผักสด', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const K = window.HouseFestKit, IC = window.HouseIcons;
      const xm = K.furnItems().filter(f => f.ev === 'xmas');
      const noIcon = xm.filter(f => !IC.has('furn-' + f.id)).map(f => f.id);
      const noBuild = xm.filter(f => { const g = K.buildFurn(f.id); return !g || !g.children.length; }).map(f => f.id);
      const fits = ['hat:25', 'hat:26', 'hat:27', 'pattern:23', 'pattern:24', 'bag:16', 'hold:25', 'hold:26']
        .filter(k => { const [row, i] = k.split(':'); return !K.outfitIcon(row, +i); });
      const pet = K.petTypes().filter(p => p.id === 'reindeer')[0];
      return {n: xm.length, noIcon, noBuild, fits, pet: !!pet, petIcon: IC.has('pet-reindeer'), collar: IC.has('collar-holly'),
              veg: window.HousePetCare.foodForPet('reindeer')};
    });
    expect(r.n).toBeGreaterThanOrEqual(17);
    expect(r.noIcon).toEqual([]);
    expect(r.noBuild).toEqual([]);
    expect(r.fits).toEqual([]);
    expect(r.pet).toBe(true);
    expect(r.petIcon).toBe(true);
    expect(r.collar).toBe(true);
    expect(r.veg).toBe('veg');
    expect(errs).toEqual([]);
  });

  test('XM9 ธีมทั้งแอป: หิมะตก · ช่วงปีใหม่กลางคืน + พลุ', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('p1quiz_theme', 'day'); });
    /* ⚠ เครื่องเทสบางครั้งตัดการเชื่อมต่อตอนโหลดไฟล์รวดเดียว (หน้าว่าง ไม่ใช่บั๊กแอป) ⇒ โหลดใหม่ได้ 3 รอบ */
    for (let i = 0; i < 3; i++) {
      await page.goto('/?fest=xmas&phase=ny');
      const ok = await page.waitForFunction(() => document.body.classList.contains('fest-xmas'), null, { timeout: 15000 })
        .then(() => true).catch(() => false);
      if (ok) break;
    }
    await page.waitForFunction(() => document.querySelectorAll('#bg-decor .fxm-flake').length > 0, null, { timeout: 15000 });
    const r = await page.evaluate(() => ({night: document.body.classList.contains('night-mode'), fw: document.querySelectorAll('.fxm-fw').length,
      hat: document.querySelectorAll('.fd-xmhat').length, saved: localStorage.getItem('p1quiz_theme')}));
    expect(r.night).toBe(true);
    expect(r.fw).toBeGreaterThan(0);
    expect(r.hat).toBeGreaterThan(0);
    expect(r.saved).toBe('day');
  });

  /* ================= 60.10 — น้ำทั้งเมืองเป็นน้ำแข็ง · ปิดตกปลา · ปี ค.ศ. ================= */
  /* จุดอ้างอิงจากผังจริง (js/house-map.js): บ่อ (6,17) · แม่น้ำ x28-29 · คลอง z17-18 · ทะเล (45,6)
     สะพานฟาร์ม (28-29, 11-12) · ท่าไม้ในบ่อ (9-11, 19) */
  const ICE_PTS = { pond: [6, 17], river: [28, 40], canal: [22, 17], sea: [45, 6] };

  test('XM10 น้ำทั้งเมืองเป็นน้ำแข็ง: เดินได้ทุกผืน · สะพาน/ท่าเดิม · ห้ามลงจากข้างสะพาน · เรือนิ่งบล็อกช่อง · ชาวบ้านไม่ลงน้ำแข็ง', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate((pts) => {
      const W = window.HouseWorld, D = window.__houseDbg, g = W.grid();
      const out = {};
      Object.keys(pts).forEach(k => { const [x, z] = pts[k]; out[k] = [W.isIce(x, z), W.walkable(x, z)]; });
      out.bridge = [W.isIce(28, 11), g[11][28]];
      out.pier = [W.isIce(10, 19), g[19][10]];
      out.side = D.stepBlocked(28, 11, 28, 10);      /* ราวสะพาน → น้ำแข็ง = ห้าม */
      out.end = D.stepBlocked(28, 11, 27, 11);       /* ปลายสะพาน → ตลิ่ง = ได้ */
      out.pierStep = D.stepBlocked(10, 19, 10, 18);  /* ท่าไม้ (ไม่มีราว) → น้ำแข็ง = ได้ */
      /* เส้นทางจริงจากน้ำแข็งข้างสะพานไปกลางสะพาน ต้องอ้อมขึ้นตลิ่งก่อน — ไม่มีก้าวไหนข้ามราว */
      const path = [{x: 28, z: 10}].concat(W.path({x: 28, z: 10}, {x: 29, z: 12}));
      out.pathLen = path.length;
      out.badSteps = path.slice(1).filter((t, i) => D.stepBlocked(path[i].x, path[i].z, t.x, t.z)).length;
      const info = D.iceInfo();
      out.water = info.water;
      out.boats = info.boats.length;
      out.boatCells = info.boats.map(([x, z]) => g[z][x]).filter(v => v !== 3).length;
      out.npcOnIce = info.npcOnIce;
      out.critters = D.spawnCritters(24).filter(t => t === 'duck' || t === 'fish');
      return out;
    }, ICE_PTS);
    for (const k of Object.keys(ICE_PTS)) expect(r[k], k + ' ต้องเป็นน้ำแข็งที่เดินได้').toEqual([true, true]);
    expect(r.bridge).toEqual([false, 2]);
    expect(r.pier).toEqual([false, 2]);
    expect(r.side).toBe(true);
    expect(r.end).toBe(false);
    expect(r.pierStep).toBe(false);
    expect(r.pathLen).toBeGreaterThan(2);
    expect(r.badSteps).toBe(0);
    expect(r.water).toBe(true);
    expect(r.boats).toBeGreaterThan(0);
    expect(r.boatCells, 'ช่องที่เรือแช่แข็งทับต้องบล็อก').toBe(0);
    expect(r.npcOnIce, 'ชาวบ้านห้ามยืน/เดินเล่นบนน้ำแข็ง').toEqual([]);
    expect(r.critters, 'น้ำแข็ง = ไม่มีเป็ด/ปลาโผล่').toEqual([]);
    expect(errs).toEqual([]);
  });

  test('XM11 เด็กสเก็ตบนทะเลน้ำแข็งได้จริง (ท่าสเก็ต) · ขอบแผนที่เดินหลุดไม่ได้', async ({ page }) => {
    await house(page, '?fest=xmas&phase=xmas');
    await page.evaluate(() => { window.__houseDbg.tp(45, 6); window.HouseWorld.walkTo(45, 1); });
    await page.waitForFunction(() => window.__houseDbg.iceInfo().skating, null, { timeout: 30000 });
    /* ขอบแผนที่: ช่องนอกกริดเดินไม่ได้ · ปลายทางนอกแผนที่ไม่มีเส้นทาง */
    const r = await page.evaluate(() => {
      const W = window.HouseWorld, OW = W.OUT_W();
      return {out: W.walkable(OW, 3) || W.walkable(45, -1), edge: W.walkable(OW - 1, 3), noPath: W.pathLen({x: 45, z: 6}, {x: 45, z: -1})};
    });
    expect(r.out).toBe(false);
    expect(r.edge).toBe(true);
    expect(r.noPath).toBe(-1);
  });

  test('XM12 นอกเทศกาล: น้ำเป็นน้ำ เดินไม่ได้ · ตกปลาได้ปกติ · ลุงตกปลาอยู่ · เควสต์ตกปลาแจกได้', async ({ page }) => {
    const errs = await house(page, '?fest=none');
    const r = await page.evaluate((pts) => {
      const W = window.HouseWorld, D = window.__houseDbg, Q = window.HouseQuests, g = W.grid();
      const out = {};
      Object.keys(pts).forEach(k => { const [x, z] = pts[k]; out[k] = [W.isIce(x, z), W.walkable(x, z), g[z][x]]; });
      const info = D.iceInfo();
      out.fishing = W.fishingOn(); out.spots = W.pondFishSpots().length; out.waters = info.waters.slice().sort();
      out.boats = info.boats.length;
      out.fisher = W.npcDefs().some(n => n.id === 'npc-fisher');
      out.mech = Q.mechOk('fishcatch');
      out.pool = Q.workPool('npc-fisher2').indexOf('fishcatch') >= 0;
      return out;
    }, ICE_PTS);
    for (const k of Object.keys(ICE_PTS)) expect(r[k], k + ' นอกเทศกาลต้องเป็นน้ำ').toEqual([false, false, 1]);
    expect(r.fishing).toBe(true);
    expect(r.spots).toBe(4);
    expect(r.waters).toEqual(['pond', 'sea']);
    expect(r.boats).toBe(0);
    expect(r.fisher).toBe(true);
    expect(r.mech).toBe(true);
    expect(r.pool).toBe(true);
    expect(errs).toEqual([]);
  });

  test('XM13 ปิดตกปลาช่วงเทศกาล: ไม่มีจุดตก · ไม่แจกงานตกปลา (งานที่ล็อกไว้ก็ถอยไปงานอื่น) · ลุงตกปลาพักงาน · ขายปลา/สมุดยังได้', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas', { seed: { play: { v: 1, fish: { book: ['nil', 'sardine'], bag: { nil: 2 }, today: 0 } } } });
    const r = await page.evaluate(() => {
      const W = window.HouseWorld, Q = window.HouseQuests, P = window.HousePlay;
      const out = {fishing: W.fishingOn(), spots: W.pondFishSpots().length, playSpots: P.fishSpots().length,
                   text: W.fishOffText(), mech: Q.mechOk('fishcatch'),
                   fisher: W.npcDefs().some(n => n.id === 'npc-fisher'), fisher2: W.npcDefs().some(n => n.id === 'npc-fisher2'),
                   pool: Q.workPool('npc-fisher2').indexOf('fishcatch')};
      /* งานตกปลาที่ "ล็อกไว้แล้ว" (รับไว้ก่อนเข้าช่วงนี้) — ต้องถอยไปเป็นงานอื่นที่ทำได้ ไม่ค้าง */
      const s = Q.state();
      const id = s.npcIds[0];
      s.npc[id] = Object.assign({}, s.npc[id] || {}, {m: 'fishcatch'});
      s.board.q[0].m = 'fishcatch';
      out.npcMech = Q.specForNpc(id).mech;
      out.boardMech = Q.specForBoard(0).mech;
      /* ขายปลาที่ตกไว้ก่อนเทศกาลยังได้ */
      const wrap = document.createElement('div');
      P.renderTrade(wrap, 'fish', () => {});
      const btn = wrap.querySelector('button');
      const c0 = window.OwlCoins.get();
      if (btn) btn.click();
      out.sold = window.OwlCoins.get() - c0;
      out.bagLeft = (P.state().fish.bag || {}).nil | 0;
      out.book = P.state().fish.book.length;
      return out;
    });
    expect(r.fishing).toBe(false);
    expect(r.spots).toBe(0);
    expect(r.playSpots).toBe(0);
    expect(r.text).toContain('น้ำแข็ง');
    expect(r.mech).toBe(false);
    expect(r.pool).toBe(-1);
    expect(r.npcMech).not.toBe('fishcatch');
    expect(r.boardMech).not.toBe('fishcatch');
    expect(r.fisher, 'ลุงตกปลาที่ท่าในบ่อพักงานช่วงเทศกาล').toBe(false);
    expect(r.fisher2, 'ลุงชาวประมงยังอยู่ (แจกงานอื่นได้)').toBe(true);
    expect(r.sold).toBeGreaterThan(0);
    expect(r.bagLeft).toBe(0);
    expect(r.book).toBe(2);
    /* แถวตกปลาในแผงกิจกรรม 🎈 ยังอยู่ และบอกเหตุผลแบบเป็นมิตร */
    await page.locator('#house-play-btn').click();
    const rowTxt = await page.locator('#hpl-list .hpl-row', { hasText: 'ตกปลา' }).first().textContent();
    expect(rowTxt).toContain('น้ำแข็ง');
    expect(rowTxt).not.toContain('มองหาป้าย');
    expect(errs).toEqual([]);
  });

  test('XM14 บทสอนตกปลาไม่ติด: ช่วงเทศกาลข้ามไปบทถัดไป (ไม่นับว่าจบ) · นอกเทศกาลกลับมาเรียนต่อ', async ({ page }) => {
    const tut = { ch: 'c3', i: 2, done: ['c1', 'c1b', 'cshop1', 'cshop2', 'c2'], skip: false };
    await house(page, '?fest=xmas&phase=xmas', { seed: { tut } });
    const r = await page.evaluate(() => {
      window.__TUT_OFF = false;
      const T = window.HouseTutor;
      const ok = T.autoStart();
      const st = T.state();
      const done = (T.saved() || {}).done || [];
      T.stop();
      return {ok, ch: st && st.ch, c3done: done.indexOf('c3') >= 0};
    });
    expect(r.ok).toBe(true);
    expect(r.ch, 'ช่วงตกปลาไม่ได้ต้องไปบทถัดไป ไม่ค้างที่ขั้น "ตกปลาให้ได้ 1 ตัว"').toBe('c4');
    expect(r.c3done, 'บทตกปลายังไม่นับว่าจบ — หลังเทศกาลต้องได้เรียน').toBe(false);
  });

  test('XM15 บทสอนตกปลานอกเทศกาล: ค้างอยู่บทไหนกลับมาต่อบทนั้น (พฤติกรรมเดิม)', async ({ page }) => {
    const tut = { ch: 'c3', i: 2, done: ['c1', 'c1b', 'cshop1', 'cshop2', 'c2'], skip: false };
    await house(page, '?fest=none', { seed: { tut } });
    const r = await page.evaluate(() => {
      window.__TUT_OFF = false;
      const T = window.HouseTutor;
      T.autoStart();
      const st = T.state();
      T.stop();
      return {ch: st && st.ch, i: st && st.i};
    });
    expect(r).toEqual({ch: 'c3', i: 2});
  });

  test('XM16 เลขปีเป็น ค.ศ.: ป้ายต้อนรับปีใหม่ + ช่วงวันในกล่องต้อนรับ · ไม่มี +543 ในไฟล์ระบบเทศกาล', async ({ page }) => {
    await house(page, '?fest=xmas&phase=ny');
    const r = await page.evaluate(async () => {
      const now = new Date(), ny = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
      window.HouseFestUI.openWelcome();
      const title = (document.querySelector('.hfe-title') || {}).textContent || '';
      const dates = (document.querySelector('.hfe-dates') || {}).textContent || '';
      window.HouseFestUI.close();
      const src = {};
      for (const f of ['js/events/xmas.js', 'js/events/xmas-play.js', 'js/house-festival-ui.js'])
        src[f] = /\+\s*543/.test(await (await fetch(f)).text());
      return {ny, title, dates, src};
    });
    expect(r.title).toContain(String(r.ny));
    expect(r.title).not.toContain(String(r.ny + 543));
    expect(r.dates).toMatch(/16 ธ\.ค\. 20\d\d – 31 ม\.ค\. 20\d\d/);
    expect(r.src).toEqual({'js/events/xmas.js': false, 'js/events/xmas-play.js': false, 'js/house-festival-ui.js': false});
  });
});
