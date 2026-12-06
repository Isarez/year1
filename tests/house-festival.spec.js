/* ============================================================
   🎉 ระบบเทศกาล + ฮาโลวีน (ข้อ 58 ของ QUEST-DESIGN.md)

   กติกาที่ชุดนี้คุมไว้ (ห้ามย้อน):
     - **ไม่มีไฟล์เทศกาล / ไฟล์พัง / นอกช่วงวัน = เมืองปกติทุกอย่าง** (กติกาเหล็กข้อ 1)
     - ของที่เด็กเป็นเจ้าของได้อยู่ไฟล์หลักถาวร — ซื้อแล้ว **ใช้ได้ตลอดไปแม้เทศกาลจบ** (กติกาเหล็กข้อ 3)
     - นอกเทศกาล ของเทศกาลที่ยังไม่มี **ไม่ขาย ไม่โชว์** และซื้อผ่านทางตรงก็ไม่ได้
     - บังคับกลางคืนตอนเทศกาล **ห้ามบันทึกธีมลงเครื่อง** (ค่านี้ใช้ร่วมทั้งแอป + หน้าครู)
     - ช่วงวันเทศกาลห้ามทับกัน · `?fest=` บังคับได้เฉพาะ localhost
     - ของประดับต้องวางบนช่องเดินได้ของเมืองปกติ และบล็อกแล้วห้ามตัดทางไปที่ไหนขาด
     - ของเทศกาลไม่นับรวมช่องสมุดสะสม · ปลาเทศกาลห้ามถูกสั่งในเควสต์
   ============================================================ */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { clickEnterHouse } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const CHILD = { id: 'fest', name: 'เทศกาล', emoji: '🎃', birthDate: '2018-06-01', grade: 'p3' };
const HKEY = 'p1quiz_house_' + CHILD.id;
const CHAR = { gender: 0, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 };

/* เปิดเมืองด้วย query ที่กำหนด (`?fest=halloween` / `?fest=none`) · `extra` = ทับข้อมูลบ้าน */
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
        { v: 1, mapV: 4, tut: { skip: true }, char: ch, decor: { in: [], out: [] } }, ex || {})));
    }
  }, [CHILD, HKEY, CHAR, extra || null, (opt && opt.theme) || 'day']);
  await page.goto('/' + q);
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, { timeout: 60000 });
  return errs;
}

/* ---------------------------------------------------------------- */

test('FS1: ปฏิทิน — ฮาโลวีน 1 ต.ค.–2 พ.ย. · ห้ามทับกัน · ข้ามปีคิดถูก', async ({ page }) => {
  await page.goto('/?fest=none');
  const r = await page.evaluate(() => {
    const F = window.OwlFestival;
    const d = (m, dd) => new Date(2026, m - 1, dd);
    const hits = {};
    for (let t = new Date(2028, 0, 1); t.getFullYear() === 2028; t.setDate(t.getDate() + 1)) {
      const on = F.list.filter(f => F.inRange(f.id, t)).map(f => f.id);
      if (on.length > 1) hits[t.toDateString()] = on;
    }
    return {
      sep30: F.today(d(9, 30)), oct1: F.today(d(10, 1)), oct31: F.today(d(10, 31)),
      nov2: F.today(d(11, 2)), nov3: F.today(d(11, 3)), overlaps: hits,
      files: F.list.map(f => f.file),
    };
  });
  expect(r.sep30).toBeNull();
  expect(r.oct1).toBe('halloween');
  expect(r.oct31).toBe('halloween');
  expect(r.nov2).toBe('halloween');
  expect(r.nov3).toBeNull();
  expect(r.overlaps, 'ห้ามมี 2 เทศกาลเปิดวันเดียวกัน').toEqual({});
  r.files.forEach(f => expect(fs.existsSync(path.join(ROOT, f)), 'ไฟล์เทศกาลต้องมีจริง: ' + f).toBe(true));
});

test('FS2: `?fest=` บังคับได้เฉพาะ localhost — production อ่านแค่วันที่เครื่อง', async ({ page }) => {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  await page.route('https://owlkids.net/**', route => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ body: fs.readFileSync(file), contentType: MIME[path.extname(file)] || 'application/octet-stream' });
  });
  await page.goto('https://owlkids.net/?fest=halloween');
  const prod = await page.evaluate(() => ({ t: window.OwlFestival.today(), real: window.OwlFestival.today(new Date()) }));
  expect(prod.t, 'production ต้องไม่ฟัง ?fest=').toBe(prod.real);
  await page.goto('/?fest=halloween');
  expect(await page.evaluate(() => window.OwlFestival.today())).toBe('halloween');
});

test('FS3: ไม่มีเทศกาล = เมืองปกติ · ของเทศกาลไม่ขาย/ไม่โชว์ · ซื้อทางตรงก็ไม่ได้', async ({ page }) => {
  const errs = await house(page, '?fest=none');
  const r = await page.evaluate(() => {
    const S = window.HouseShop;
    window.OwlCoins.add(5000);
    return {
      id: window.HouseEvent.id(),
      night: document.body.classList.contains('night-mode'),
      fit: S.fitVisible('hat', 18), fitOld: S.fitVisible('hat', 3),
      buyFurn: S.buyFurn('hw-jack-lantern'), buyFit: S.buyFit('hat', 18, 'x'), buyPet: S.buyPet('bat'),
      owned: S.furnCount('hw-jack-lantern'), sky: document.getElementById('house-view').style.background,
      playlist: window.HouseMusic.playlist() === window.HouseMusic.TRACKS,
    };
  });
  expect(r.id).toBeNull();
  expect(r.night, 'นอกเทศกาลต้องไม่บังคับกลางคืน').toBe(false);
  expect(r.fit, 'ชุดเทศกาลที่ยังไม่มีต้องไม่โชว์').toBe(false);
  expect(r.fitOld, 'ชุดปกติยังโชว์เหมือนเดิม').toBe(true);
  expect(r.buyFurn || r.buyFit || r.buyPet, 'นอกเทศกาลห้ามซื้อของเทศกาลได้').toBe(false);
  expect(r.owned).toBe(0);
  expect(r.sky).toBe('');
  expect(r.playlist, 'นอกเทศกาลต้องเป็นเพลงฟาร์มเดิม').toBe(true);
  expect(errs).toEqual([]);
});

test('FS4: ไฟล์เทศกาลหาย / พัง ⇒ เข้าเมืองได้ปกติ ไม่มีทางตัน', async ({ page }) => {
  /* ① ไฟล์หาย (404) */
  await page.route('**/js/events/halloween.js*', r => r.fulfill({ status: 404, body: '' }));
  const e1 = await house(page, '?fest=halloween');
  expect(await page.evaluate(() => window.HouseEvent.id()), 'ไฟล์หาย = ไม่มีเทศกาล').toBeNull();
  expect(e1).toEqual([]);
});
test('FS4b: ไฟล์เทศกาลโยน error ในตัววาด ⇒ เมืองยังขึ้นครบ', async ({ page }) => {
  await page.route('**/js/events/halloween.js*', r => r.fulfill({ contentType: 'text/javascript', body:
    "HouseEvent.register({id:'halloween', night:true, props:[{k:'x',x:32,z:34,b:1}]," +
    "prop(){ throw new Error('boom'); }, npc(){ throw new Error('boom'); }, music(){ throw new Error('boom'); }," +
    "seekKid(){ throw new Error('boom'); }, greet(){ throw new Error('boom'); }});" }));
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => ({ id: window.HouseEvent.id(), ready: window.__houseDbg.ready(),
    tracks: window.HouseMusic.playlist() === window.HouseMusic.TRACKS }));
  expect(r.id).toBe('halloween');
  expect(r.ready).toBe(true);
  expect(r.tracks, 'เพลงเทศกาลพัง = ถอยไปเพลงฟาร์ม').toBe(true);
  expect(errs.filter(e => !/\[festival\]/.test(e))).toEqual([]);
});

test('FS5: เปิดฮาโลวีน — กลางคืน (ไม่บันทึก) · ออกจากเมืองคืนธีมเดิม · ขายของเทศกาล · เพลงเทศกาล', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(async () => {
    const S = window.HouseShop;
    window.OwlCoins.add(5000);
    const o = {
      id: window.HouseEvent.id(),
      night: document.body.classList.contains('night-mode'),
      saved: localStorage.getItem('p1quiz_theme'),
      fit: S.fitVisible('hat', 18),
      buyFurn: S.buyFurn('hw-jack-lantern'), buyFit: S.buyFit('hat', 18, 'x'),
      tracks: window.HouseMusic.playlist().map(t => t.name),
    };
    /* เด็กกดสลับเป็นกลางวันในเมือง — ต้องไม่บันทึก */
    document.getElementById('theme-toggle').click();
    o.afterToggle = { night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme') };
    window.__houseDbg.exit();
    await new Promise(r2 => setTimeout(r2, 300));
    o.afterExit = { night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme') };
    return o;
  });
  expect(r.id).toBe('halloween');
  expect(r.night, 'เทศกาลฮาโลวีนต้องเป็นกลางคืน').toBe(true);
  expect(r.saved, 'ห้ามบันทึกธีมกลางคืนลงเครื่อง').toBe('day');
  expect(r.fit).toBe(true);
  expect(r.buyFurn, 'ช่วงเทศกาลต้องซื้อของเทศกาลได้').toBe(true);
  expect(r.buyFit).toBe(true);
  expect(r.tracks.length, 'ต้องมีเพลงเทศกาล').toBeGreaterThan(0);
  expect(r.tracks).not.toContain('เช้าสดใสที่ฟาร์ม');
  expect(r.afterToggle.night, 'เด็กสลับเป็นกลางวันได้').toBe(false);
  expect(r.afterToggle.saved, 'สลับในเมืองช่วงเทศกาลห้ามบันทึก').toBe('day');
  /* ⚠ ช่วงเทศกาลธีมทั้งแอปก็เป็นกลางคืนด้วย (js/app-festival.js · ข้อ 58.13) ⇒ ออกจากเมืองยังเป็นธีมของแอป
     สิ่งที่ต้องคุมคือ **ห้ามบันทึกทับ** ค่าที่ผู้ใช้เลือกไว้ */
  expect(r.afterExit.saved, 'ออกจากเมืองแล้วค่าที่บันทึกต้องยังเป็นของผู้ใช้').toBe('day');
  expect(errs).toEqual([]);
});

test('FS6: ของเทศกาลที่ซื้อแล้ว ใช้ได้ตลอดไปแม้เทศกาลจบ (วาง · ใส่ · เลี้ยง · ให้อาหาร)', async ({ page }) => {
  const errs = await house(page, '?fest=none', {
    econVer: 5,
    unlocked: ['hw-jack-lantern', 'fit:hat:18', 'fit:hold:19', 'pet:bat', 'pet:bat:0', 'pet:bat:1', 'collar:pumpkin'],
    owned: { 'hw-jack-lantern': 1 },
    char: Object.assign({}, CHAR, { hat: 18, hold: 19 }),
    decor: { in: [], out: [{ id: 'hw-jack-lantern', x: 18, z: 35, rot: 0, col: 0 }] },
    pet: { type: 'bat', name: 'ฟักทอง', color: 1 },
  });
  const r = await page.evaluate(() => {
    const S = window.HouseShop, C = window.HousePetCare;
    return {
      id: window.HouseEvent.id(),
      fitVis: S.fitVisible('hat', 18), holdVis: S.fitVisible('hold', 19),
      furn: S.furnCount('hw-jack-lantern'), collar: S.ownsCollar('pumpkin'),
      petType: (window.__houseDbg.petPos && window.__houseDbg.petPos()) ? 'ok' : 'none',
      food: C.foodForPet('bat'),
      foodSold: C.FOOD.some(f => f.id === 'fruit' && !f.ev),
    };
  });
  expect(r.id).toBeNull();
  expect(r.fitVis, 'หมวกเทศกาลที่ซื้อแล้วต้องยังโชว์ในหน้าแต่งตัว').toBe(true);
  expect(r.holdVis).toBe(true);
  expect(r.furn, 'ของตกแต่งเทศกาลต้องยังเป็นของเด็ก').toBe(1);
  expect(r.collar).toBe(true);
  expect(r.petType, 'ค้างคาวต้องยังอยู่ในฉาก').toBe('ok');
  expect(r.food, 'ค้างคาวต้องมีอาหารของตัวเอง').toBe('fruit');
  expect(r.foodSold, '🔒 อาหารค้างคาวต้องขายตลอดปี (ไม่งั้นหิว→ป่วย = ทางตัน)').toBe(true);
  expect(errs).toEqual([]);
});

test('FS7: ของเทศกาลทุกชิ้นสร้าง 3D ได้ + มีไอคอน SVG + มีราคา', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const D = window.__houseDbg, S = window.HouseShop, I = window.HouseIcons;
    const bad = [];
    const furn = D.furn().items.filter(it => it.ev);
    furn.forEach(it => {
      try { const g = D.buildFurn(it.id); if (!g.children.length) bad.push('empty ' + it.id); } catch (e) { bad.push(it.id + ' ' + e.message); }
      if (!I.has('furn-' + it.id)) bad.push('icon furn-' + it.id);
      if (!(S.priceFurn(it.id) > 0)) bad.push('price ' + it.id);
    });
    Object.keys(S.FIT_EV).forEach(k => {
      const [row, i] = k.split(':');
      try { D.buildChar(Object.assign(D.defaultChar(), { [row]: +i })); } catch (e) { bad.push(k + ' ' + e.message); }
    });
    try { const p = D.buildPetAt('bat', 0); if (!p.children.length) bad.push('bat empty'); } catch (e) { bad.push('bat ' + e.message); }
    ['pet-bat', 'food-fruit', 'collar-pumpkin', 'collar-batwing', 'seed-lantern-pumpkin',
     'fish-ghostfish', 'fish-pumpkinfish', 'fish-purplesquid', 'fish-batfish']
      .forEach(id => { if (!I.has(id)) bad.push('icon ' + id); });
    return { bad, n: furn.length };
  });
  expect(r.n).toBeGreaterThanOrEqual(10);
  expect(r.bad).toEqual([]);
  expect(errs).toEqual([]);
});

test('FS8: ของประดับอยู่บนช่องเดินได้ของเมืองปกติ และไม่ตัดทางไปที่ไหนขาด', async ({ page, browser }) => {
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await house(p2, '?fest=none');
  const base = await p2.evaluate(() => ({ g: window.__houseDbg.grid().map(r => r.slice()) }));
  await ctx2.close();
  await house(page, '?fest=halloween');
  const r = await page.evaluate(() => ({ props: window.HouseEvent.get('props', []),
    npcs: window.__houseDbg.npcDefs().map(d => d.id) }));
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
  expect(r.props.length).toBeGreaterThan(10);
  const g2 = g.map(row => row.slice());
  r.props.forEach(p => {
    expect(g[p.z][p.x], 'ของประดับต้องอยู่บนช่องเดินได้ของเมืองปกติ: ' + p.x + ',' + p.z).toBe(0);
    if (p.b) g2[p.z][p.x] = 3;
  });
  const a = flood(g), b2 = flood(g2);
  const lost = [...a].filter(k => !b2.has(k) && !r.props.some(p => p.b && (p.x + ',' + p.z) === k));
  expect(lost, 'บล็อกของประดับแล้วห้ามมีช่องที่เดินไปไม่ถึง').toEqual([]);
});

test('FS9: ชาวบ้านแต่งชุด · ซ่อนแอบเป็นผีน้อย (ตัว 3D กับหน้าใน HUD ตรงกัน)', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent;
    const ids = window.__houseDbg.npcDefs().map(d => d.id);
    let dressed = 0;
    ids.forEach(id => { const o = E.call('npc', null, id, {}, {}); if (o && o.fest) dressed++; });
    const face = E.call('seekFace', '', 0);
    return { dressed, n: ids.length, face: /^<svg[\s>]/.test(face), ghost: !!E.call('seekKid', null, 0) };
  });
  expect(r.dressed, 'Q10: ชาวบ้านทุกคนต้องแต่งชุด').toBe(r.n);
  expect(r.face).toBe(true);
  expect(r.ghost).toBe(true);
  expect(errs).toEqual([]);
});

test('FS10: เควสต์ขอขนม (festvisit) — แจกเฉพาะช่วงเทศกาล · ไปคุยครบแล้วพร้อมส่ง', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(async () => {
    const Q = window.HouseQuests, D = window.__houseDbg;
    const it = (Q.testRun({ mech: 'festvisit', gid: 'p3', seed: 3 }).items || [])[0] || {};
    window.HouseQuestUI.playTest({ mech: 'festvisit', gid: 'p3', seed: 3, title: '🧪 ขอขนม' });
    await new Promise(r2 => setTimeout(r2, 400));
    document.querySelector('#house-qz .hqz-yes').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(r2 => setTimeout(r2, 500));
    const wc = D.walkCatch();
    const arrow = D.qArrow();
    wc.need.forEach(row => window.HouseWorld.questCaught('talk', row.id));
    await new Promise(r2 => setTimeout(r2, 300));
    return { kinds: (it.need || []).map(x => x.k), n: (it.need || []).length, arrow: !!(arrow && arrow.target),
             done: D.walkCatch().done, fishOrder: Q.testRun({ mech: 'fishcatch', gid: 'p6', seed: 9 }).items[0].need.map(x => x.id) };
  });
  expect(r.n, 'ป.3 ต้องไปคุย 4 คน').toBe(4);
  expect(new Set(r.kinds)).toEqual(new Set(['talk']));
  expect(r.arrow, 'ต้องมีลูกศรพาไปหาคนในรายชื่อ').toBe(true);
  expect(r.done, 'คุยครบแล้วต้องพร้อมกลับไปส่ง').toBe(true);
  ['ghostfish', 'pumpkinfish', 'purplesquid', 'batfish'].forEach(f =>
    expect(r.fishOrder, 'ปลาเทศกาลห้ามถูกสั่งในเควสต์').not.toContain(f));
  expect(errs).toEqual([]);
});
test('FS10b: นอกเทศกาล festvisit ไม่ถูกแจก (ถอยเป็นงานนับของ)', async ({ page }) => {
  await house(page, '?fest=none');
  const r = await page.evaluate(() => {
    const it = (window.HouseQuests.testRun({ mech: 'festvisit', gid: 'p3', seed: 3 }).items || [])[0] || {};
    return { kind: it.kind || '', talk: (it.need || []).some(x => x.k === 'talk') };
  });
  expect(r.talk).toBe(false);
});

test('FS11: สมุดสะสม — ของเทศกาลไม่นับรวมช่อง (ปลา 48 · ผัก 6 เท่าเดิม)', async ({ page }) => {
  await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const c = window.HouseBook.counts();
    return { fish: c.fish.total, crop: c.crop.total };
  });
  expect(r.fish).toBe(48);
  expect(r.crop).toBe(6);
});

test('FS12: ป้ายร้านเทศกาล · ม่านม่วง · สีพื้น · ชุดเครื่องแบบคงเดิม · เงาทายว่าใครใส่ชุดเทศกาล', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent, S = window.HouseShop;
    const shops = S.festShops();
    const defs = window.__houseDbg.npcDefs();
    return {
      shops,
      fog: !!(E.get('fog')), ground: !!E.get('ground'),
      uni: E.call('npc', null, 'x', {cross:true, shirt:0xffffff}, {}),
      doc: E.call('npc', null, 'x', {hat:'police'}, {}),
      normal: E.call('npc', null, 'npc-kid-1', {}, {}),
      shadow: E.call('npcShadow', '', {head:'witch', type:'witch'}),
      swap: ['sun', 'field', 'bed'].map(k => !!E.call('swap', null, k, {x:3, z:4, x0:1, x1:2, z0:1, z1:2, i:0})),
      lamp: !!E.call('lamp', null, {x:2, z:2}),
      lampKey: typeof E.get('lamp'), lampColor: E.get('lampColor'),
      street: window.__houseDbg.streetLamp(),
    };
  });
  ['mall-furniture', 'mall-fashion', 'shop-pet', 'shop-garden'].forEach(id =>
    expect(r.shops, 'ร้านที่มีของฮาโลวีนขายต้องติดป้าย: ' + id).toContain(id));
  expect(r.shops, 'ร้านที่ไม่มีของเทศกาลห้ามติดป้าย').not.toContain('shop-mart');
  expect(r.fog && r.ground).toBe(true);
  expect(r.uni.shirt, '🔒 หมอ/พยาบาลต้องคงสีชุดเดิม').toBeUndefined();
  expect(r.doc.shirt, '🔒 ตำรวจต้องคงสีชุดเดิม').toBeUndefined();
  expect(typeof r.normal.shirt, 'ชาวบ้านทั่วไปเปลี่ยนสีเสื้อ').toBe('number');
  expect(r.shadow).toMatch(/^<path/);
  expect(r.swap).toEqual([true, true, true]);
  expect(r.lamp).toBe(true);
  /* 🎃 สีไฟเสา: `lamp` = ฟังก์ชันของแต่งเสา · สีอยู่คีย์ `lampColor` (เดิมชื่อซ้ำกัน สีไม่เคยมาถึงฉาก) */
  expect(r.lampKey).toBe('function');
  expect(r.street.bulb, 'สีโคมของเทศกาลต้องมาถึงเสาไฟจริง').toBe(r.lampColor.bulb);
  expect(r.street.light, 'สีดวงไฟของเทศกาลต้องมาถึงเสาไฟจริง').toBe(r.lampColor.light);
  expect(r.street.bulb, 'ต้องไม่ใช่สีโคมปกติ').not.toBe(0xfff59d);
  expect(errs).toEqual([]);
});
test('FS12b: นอกเทศกาล ไม่มีป้ายร้าน ไม่มีหมอก', async ({ page }) => {
  await house(page, '?fest=none');
  const r = await page.evaluate(() => ({ shops: window.HouseShop.festShops() }));
  expect(r.shops).toEqual([]);
});

test('FS13: ป่า/พุ่ม/ดอกไม้/หิ่งห้อย/ค้างคาวแทนนก · ผีเพื่อนซ่อนแอบต่างจากผีประดับ', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent;
    const sw = ['tree', 'tree-round', 'pine', 'bush', 'mushroom']
      .map(id => !!E.call('swap', null, 'wild', {id, x:3, z:4, col:0}));
    const other = ['hedge', 'pot', 'flower', 'sprig'].map(k => !!E.call('swap', null, k, {x:3, z:4, i:1}));
    const fly = E.call('butterfly', null, 0);
    const bird = E.call('critter', null, 'bird');
    /* สีตัวผี: ผีประดับ = ขาว · ผีเพื่อน = สีเข้มพอจะไม่ซีดเป็นขาว + มีหมวก (ชิ้นมากกว่า) */
    const colorOf = g => { let c = null; g.traverse(o => { if (!c && o.isMesh && o.geometry.type === 'SphereGeometry') c = o.material.color.getHex(); }); return c; };
    const seek = [0, 1, 2, 3, 4].map(i => colorOf(E.call('seekKid', null, i)));
    const deco = colorOf(E.call('prop', null, 'ghost'));
    return { sw, other, flyWings: !!(fly && fly.userData.wings && fly.userData.wings.length === 2),
             bird: !!(bird && bird.group && bird.wings.length === 2), seek, deco,
             leaf: E.get('leafColors', []).length };
  });
  expect(r.sw).toEqual([true, true, true, true, true]);
  expect(r.other).toEqual([true, true, true, true]);
  expect(r.flyWings, 'หิ่งห้อยต้องมีปีก 2 ข้าง (ท่าบินเดิมของผีเสื้อใช้ต่อ)').toBe(true);
  expect(r.bird).toBe(true);
  expect(r.leaf).toBeGreaterThan(0);
  r.seek.forEach(c => expect(c, '🔒 ผีเพื่อนซ่อนแอบห้ามสีเดียวกับผีประดับ').not.toBe(r.deco));
  expect(new Set(r.seek).size, 'ผีเพื่อนแต่ละตัวต้องคนละสี').toBe(5);
  expect(errs).toEqual([]);
});

test('FS14: ท็อฟฟี่ · แลกของ · popup ต้อนรับครั้งเดียว · แม่มดใจดี · ป่าไม่ขยับ', async ({ page, browser }) => {
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await house(p2, '?fest=none');
  const base = await p2.evaluate(() => window.__houseDbg.grid().map(r => r.slice()));
  await ctx2.close();
  const errs = await house(page, '?fest=halloween', { festCur: { halloween: 100 } });
  await page.waitForFunction(() => window.HouseFestUI && window.HouseFestUI.isOpen(), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const D = window.__houseDbg, K = window.HouseFestKit, UI = window.HouseFestUI, S = window.HouseShop;
    const o = { welcome: UI.isOpen(), seen: (K.load().festSeen || []).length };
    UI.close();
    o.w0 = K.wallet().n;
    o.a3 = D.festAward(3, 'quiz');                 /* 3 ดาว = 4 */
    o.aV = D.festAward(2, 'festvisit');            /* 2 ดาว = 3 + โบนัส 5 */
    o.aR = D.festAward(3, 'quiz', true, false, 3); /* เล่นซ้ำไม่ดีขึ้น = 0 */
    o.w1 = K.wallet().n;
    /* แลก "โคมผีน้อยเรืองแสง" (50) ผ่านหน้าจอจริง: แตะการ์ด → ยืนยัน */
    UI.openExchange();
    const cards = [...document.querySelectorAll('.hfe-ex')];
    const lamp = cards.find(c => /โคมผีน้อย/.test(c.textContent));
    lamp.click();
    document.querySelector('.hfe-confirm .hfe-go').click();
    o.w2 = K.wallet().n;
    o.owned = S.furnCount('hw-ghost-lamp');
    o.coinShop = S.buyFurn('hw-ghost-lamp');      /* 🔒 ของแลกห้ามซื้อด้วยเหรียญ */
    o.hud = !document.getElementById('hfe-cur').hidden && document.getElementById('hfe-cur-n').textContent;
    o.witch = D.npcDefs().some(d => d.id === 'fest-witch');
    o.grid = D.grid().map(r => r.slice());
    o.pages = UI.pages().map(p => p.title);
    return o;
  });
  expect(r.welcome, 'เข้าเมืองครั้งแรกของเทศกาลต้องมี popup ต้อนรับ').toBe(true);
  expect(r.seen).toBe(1);
  expect([r.a3, r.aV, r.aR]).toEqual([4, 8, 0]);
  expect(r.w1).toBe(r.w0 + 12);
  expect(r.w2, 'แลกแล้วต้องหักท็อฟฟี่').toBe(r.w1 - 50);
  expect(r.owned).toBe(1);
  expect(r.coinShop).toBe(false);
  expect(r.hud).toBe(String(r.w2));
  expect(r.witch).toBe(true);
  expect(r.pages[0], 'หน้าแรกต้องเป็นไฮไลต์').toBe('ไฮไลต์เทศกาล');
  expect(r.pages.length).toBeGreaterThanOrEqual(5);
  /* 🌲 ช่องที่บล็อกในเมืองปกติ (ต้นไม้/ตึก/ของฉาก) ต้องยังบล็อกช่วงเทศกาล = ป่าไม่ขยับ */
  const moved = [];
  base.forEach((row, z) => row.forEach((v, x) => { if (v === 3 && r.grid[z][x] !== 3) moved.push(x + ',' + z); }));
  expect(moved, 'เทศกาลห้ามทำให้ต้นไม้/ของฉากเดิมย้ายที่').toEqual([]);
  expect(r.grid[40][22], 'แม่มดใจดีต้องบล็อกช่องตัวเอง').toBe(3);
  expect(errs).toEqual([]);
});
test('FS14b: popup ต้อนรับโผล่ครั้งเดียว (เข้าเมืองรอบสองต้องไม่เด้งซ้ำ)', async ({ page }) => {
  await house(page, '?fest=halloween', { festSeen: ['halloween-' + new Date().getFullYear()] });
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => window.HouseFestUI.isOpen())).toBe(false);
});
test('FS15: ธีมทั้งแอป — ช่วงเทศกาลกลางคืน+ค้างคาว+ของประดับ (ไม่บันทึกธีม) · นอกเทศกาลไม่มีอะไรเปลี่ยน', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('p1quiz_theme', 'day'); localStorage.setItem('p1quiz_music', 'off'); });
  await page.goto('/?fest=halloween');
  await page.waitForFunction(() => document.body.classList.contains('fest-halloween'), null, { timeout: 10000 });
  await page.waitForTimeout(2500);
  const on = await page.evaluate(() => ({
    night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme'),
    bats: document.querySelectorAll('.bg-floater.fest-bat').length, decor: document.querySelectorAll('.fd').length,
    layer: !!document.getElementById('fest-app-decor'),
    stars: document.querySelectorAll('#bg-decor .bg-floater:not(.fest-bat)').length,
    hats: ['#child-select-view .cs-mascot', '#home-view .hero-mascot', '.brand'].map(s => !!document.querySelector(s + ' > .fd-hat')),
    csHat: (() => { const e = document.querySelector('.cs-mascot > .fd-hat'); const c = e && getComputedStyle(e); return c ? [c.width, c.height, c.left, c.top].join(' ') : ''; })(),
    pe: [...document.querySelectorAll('.fd, #fest-app-decor')].every(e => getComputedStyle(e).pointerEvents === 'none'),
  }));
  expect(on.night, 'ช่วงเทศกาลค่าเริ่มต้นต้องเป็นกลางคืน').toBe(true);
  expect(on.saved, 'ห้ามบันทึกธีมทับ').toBe('day');
  expect(on.bats, 'ดาวลอยต้องเป็นค้างคาว').toBeGreaterThan(0);
  expect(on.stars, 'ดาวที่เกิดก่อนไฟล์เทศกาลโหลดเสร็จต้องถูกเก็บ (กลางคืน = ค้างคาวล้วน)').toBe(0);
  expect(on.hats, 'หมวกแม่มด: นกฮูกกลางจอหน้าแรก + หน้าทำโจทย์ + โลโก้แถบบน').toEqual([true, true, true]);
  expect(on.csHat, 'ค่าหมวกนกฮูกกลางจอที่ผู้ใช้กำหนด').toBe('80px 58px -3px -40px');
  expect(on.decor).toBeGreaterThan(3);
  expect(on.pe, 'ของประดับทุกชิ้นต้องกดทะลุได้').toBe(true);
  await page.goto('/?fest=none');
  await page.waitForTimeout(1500);
  const off = await page.evaluate(() => ({ cls: document.body.className, decor: document.querySelectorAll('.fd').length,
    night: document.body.classList.contains('night-mode') }));
  expect(off.cls).not.toContain('fest-');
  expect(off.decor).toBe(0);
  expect(off.night).toBe(false);
});

test('FS16: แฟรงกี้มาสคอตเดินทั่วเมือง · นกฮูกใส่หมวก · ฉากหลังตัวละครหน้าแรก · รูปสัตว์ตามสีขน', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const E = window.HouseEvent, d = window.__houseDbg.npcDefs().find(n => n.id === 'fest-frank');
    return { has: !!d, model: !!E.call('npcModel', null, 'fest-frank'), other: E.call('npcModel', null, 'npc-baker'),
      lines: (E.get('npcs', []).find(n => n.id === 'fest-frank') || {lines:[]}).lines.length, icon: window.HouseIcons.has('fest-frank'),
      look: !!E.get('dioLook', null), dio: typeof E.get('diorama', null) === 'function',
      roam: !!((E.get('npcs', []).find(n => n.id === 'fest-frank') || {}).roam),
      owlHat: typeof E.get('owlMascot', null) === 'function',
      dogW: (window.HouseIcons.petTint('dog', 0xf8f6ff, null, 40) || '').indexOf('#f8f6ff') > 0,
      catEye: (window.HouseIcons.petTint('cat', 0x2d2833, 0xf08a24, 40) || '').indexOf('#f08a24') > 0 };
  });
  expect(r.has).toBe(true);
  expect(r.model, 'แฟรงกี้ต้องมีโมเดลของตัวเอง').toBe(true);
  expect(r.other, 'คนอื่นต้องได้ null = ตัวชาวบ้านปกติ').toBe(null);
  expect(r.lines).toBeGreaterThanOrEqual(5);
  expect(r.icon, 'ไอคอนในฟองคำพูดต้องเป็น SVG').toBe(true);
  expect(r.look && r.dio).toBe(true);
  expect(r.roam, 'แฟรงกี้ต้องเดินเล่นทั่วเมือง').toBe(true);
  expect(r.owlHat, 'นกฮูกมาสคอตใส่หมวกแม่มดช่วงเทศกาล').toBe(true);
  expect(r.dogW && r.catEye, 'รูปหมา/แมวใน popup ต้องเป็นสีตามที่เขียน').toBe(true);
  await page.evaluate(() => window.HouseQuestUI.talk('fest-frank'));
  await expect(page.locator('#house-npc-bubble')).toContainText('แฟรงกี้');
  expect(errs).toEqual([]);
});

test('FS15b: ธีมสว่างช่วงเทศกาล = ลูกโป่งฟักทองลอย (ต้องมีขนาดจริง ไม่ใช่หายไป)', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('p1quiz_music', 'off'); });
  await page.goto('/?fest=halloween');
  await page.waitForFunction(() => document.body.classList.contains('fest-halloween'), null, { timeout: 10000 });
  await page.click('#theme-toggle');
  await page.waitForTimeout(4000);
  const r = await page.evaluate(() => {
    const pk = [...document.querySelectorAll('#bg-decor .bg-floater.fest-pk')];
    return { night: document.body.classList.contains('night-mode'), n: pk.length,
      sized: pk.filter(e => { const b = e.querySelector('svg').getBoundingClientRect(); return b.width > 5 && b.height > 5; }).length };
  });
  expect(r.night).toBe(false);
  expect(r.n, 'กลางวันต้องมีลูกโป่งฟักทอง').toBeGreaterThan(0);
  expect(r.sized, 'ลูกโป่งต้องมีขนาดจริง').toBe(r.n);
});

test('FS17: ปุ่มเทศกาลเปิดหน้า welcome ก่อนเสมอ (เหมือนเข้าครั้งแรก) · ‹ จากหน้ารายละเอียดแรกกลับหน้า welcome', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  /* popup ต้อนรับครั้งแรกเด้งเอง (หน่วงนิดหน่อย) — รอแล้วปิดด้วยปุ่ม "ไว้ทีหลัง" ก่อน */
  await page.locator('#hfe-body .hfe-later').click({ timeout: 15000 });
  await expect(page.locator('#hfe-modal')).toBeHidden();
  await page.locator('#hfe-btn').click();
  await expect(page.locator('#hfe-body.hfe-welcome')).toBeVisible();
  await page.locator('#hfe-body .hfe-go').click();
  await expect(page.locator('#hfe-body.hfe-details')).toBeVisible();
  await page.locator('#hfe-body .hfe-arrow').first().click();
  await expect(page.locator('#hfe-body.hfe-welcome')).toBeVisible();
  expect(errs).toEqual([]);
});

test('FS18: หน้าทำโจทย์ — ปุ่มติดตั้ง/สมุดสติกเกอร์ต้องไม่บังฟักทองมุมล่าง · หมวกนกฮูกอยู่กลางตัว · มีผีน้อย 2 ตัว', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{ id: 'q', name: 'ควิซ', emoji: '🎃', birthDate: '2018-06-01', grade: 'p3' }]));
    localStorage.setItem('p1quiz_music', 'off');
  });
  await page.goto('/?fest=halloween');
  await page.waitForFunction(() => document.body.classList.contains('fest-halloween'), null, { timeout: 10000 });
  await page.locator('#child-select-view .child-card').first().click();
  await page.locator('.h2-mode-quiz').first().click({ timeout: 20000 });
  await expect(page.locator('#home-view')).toBeVisible();
  await page.addStyleTag({ content: '.hero-mascot{animation:none !important}' });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const R = s => { const e = document.querySelector(s); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null;
      const b = e.getBoundingClientRect(); return b.width && b.height ? b : null; };
    const hit = (a, b) => !!(a && b) && !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    const btns = [R('#install-toggle'), R('#sticker-tally-btn')];
    const pk = ['.fdl-pk-l', '.fdl-pk-l2', '.fdl-pk-r', '.fdl-skel'].map(s => {
      const e = document.querySelector(s); if (!e || getComputedStyle(e).display === 'none') return null; return e.getBoundingClientRect(); });
    const img = document.querySelector('.hero-mascot img').getBoundingClientRect(), hat = document.querySelector('.hero-mascot > .fd-hat').getBoundingClientRect();

    return { btns: btns.map(Boolean), hits: pk.map(p => btns.some(b => hit(p, b))),
      off: Math.abs((hat.left + hat.width / 2) - (img.left + img.width / 2)), ghosts: document.querySelectorAll('.fdl-ghost, .fdl-ghost2').length };
  });
  expect(r.btns, 'ต้องเจอทั้ง 2 ปุ่ม').toEqual([true, true]);
  expect(r.hits, 'ฟักทอง/โครงกระดูกห้ามอยู่ใต้ปุ่ม').toEqual([false, false, false, false]);
  expect(r.off, 'หมวกต้องอยู่กลางตัวนกฮูก').toBeLessThan(3);
  expect(r.ghosts).toBe(2);
});

test('FS19: ป้ายเทศกาลในหน้าเลือกเฟอร์นิเจอร์ · ปลดล็อกทั้งหมดได้ปลอกคอ/ของเล่น · ของแลกท็อฟฟี่อยู่หน้าแลกของที่เดียว', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.locator('#hfe-body .hfe-later').click({ timeout: 15000 });
  const r = await page.evaluate(() => {
    const S = window.HouseShop;
    const n = S.devUnlockAll('pet');
    const fitPage = window.HouseFestUI.pages().find(p => p.title === 'ชุดแต่งตัว');
    const names = fitPage ? fitPage.grid.map(g => g.name).join('|') : '';
    return { collars: S.PET_COLLARS.filter(c => !c.free).every(c => S.ownsCollar(c.id)), n,
      ghost: /หมวกผีน้อย/.test(names), wand: /ไม้กายสิทธิ์ฟักทอง/.test(names),
      tabs: window.__houseDbg.furn().cats.out.map(c => c.id) };
  });
  expect(r.collars, 'ปลดล็อกทั้งหมดต้องได้ปลอกคอทุกอัน (รวมของเทศกาล)').toBe(true);
  /* กลับด้าน 2026-09-19: ผู้ใช้สั่งเอาของแลกท็อฟฟี่ออกจากหน้าชุดแต่งตัว (อยู่หน้า "แลกของ" ที่เดียว) */
  expect(r.ghost || r.wand, 'หน้าชุดแต่งตัวห้ามมีของแลกท็อฟฟี่').toBe(false);
  await page.evaluate(() => window.HouseShop.grantFree('hw-candy-house'));
  await page.locator('#house-decorate-btn').dispatchEvent('click');
  await expect.poll(() => page.evaluate(() => window.__houseDbg.editing())).toBe(true);
  await page.locator('#house-edit-tabs .he-tab').nth(r.tabs.indexOf('decorout')).dispatchEvent('click');
  const fest = await page.evaluate(() => [...document.querySelectorAll('#house-edit-items .he-item')]
    .map(b => ({ n: b.querySelector('.he-item-name').textContent, f: !!b.querySelector('.hs-fest svg') })));
  expect(fest.find(x => x.n === 'บ้านขนมหวาน'), 'ของเทศกาลต้องติดป้าย').toEqual({ n: 'บ้านขนมหวาน', f: true });
  expect(fest.filter(x => x.f).every(x => x.n !== 'ม้านั่ง'), 'ของปกติห้ามติดป้าย').toBe(true);
  expect(errs).toEqual([]);
});

test('FS20: popup ความสูงคงที่ทุกหน้า · welcome บอกช่วงวัน · ของประดับหน้าหลักไม่ติดเข้าเมือง · ของประดับไม่ขวางทาง', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.locator('#hfe-body .hfe-go').waitFor({ timeout: 15000 });
  const r = await page.evaluate(() => {
    const U = window.HouseFestUI, card = () => Math.round(document.querySelector('.hfe-card').getBoundingClientRect().height);
    const hs = [card()];
    const dates = (document.querySelector('.hfe-dates') || {}).textContent || '';
    const title = document.querySelector('.hfe-title').textContent;
    U.pages().forEach((_, i) => { U.openDetails(i); hs.push(card()); });
    U.close();
    const props = window.HouseEvent.get('props', []);
    return { hs, dates, title, decor: getComputedStyle(document.getElementById('fest-app-decor')).display,
      old: props.filter(p => (p.x === 20 && p.z === 12) || (p.x === 26 && p.z === 12)).length };
  });
  expect(new Set(r.hs).size, 'ทุกหน้าต้องสูงเท่ากัน: ' + r.hs.join(',')).toBe(1);
  expect(r.title).toContain('เดือนแห่งฮาโลวีน');
  expect(r.dates).toMatch(/^เล่นและแลกของได้ตั้งแต่วันที่ 1 ต\.ค\. – 2 พ\.ย\./);
  expect(r.decor, 'ฟักทอง/ผี/โครงกระดูกหน้าหลักห้ามโผล่ในเมือง').toBe('none');
  expect(r.old, 'ผีน้อย 26,12 / หุ่นไล่กา 20,12 ขวางทาง ต้องย้ายแล้ว').toBe(0);
  expect(errs).toEqual([]);
});

/* ============================================================
   🍬 FS21-FS24 — คนแจกงานประจำช่วงเทศกาล (แม่มดใจดี + น้องแคนดี้ · 2026-09-22)

   ทั้งคู่แจก "ไปขอขนมตามบ้าน" (`festvisit`) คนละชุดต่อวัน ผ่าน hook ทั่วไป 2 ตัว:
     `mech`   ใน def ของ NPC = งานประจำตัว (workPool คืนงานนี้ตัวเดียว)
     `always` = มีงานทุกวันโดยไม่ต้องรอสุ่มติด (rollNpcs เติมนอกโควตา NPC_PER_DAY)
   ⚠ ทั้งสองเป็นกลไกทั่วไป **ห้ามเปลี่ยนไปเช็คชื่อเทศกาลในแกนหลัก** (กติกาเหล็กข้อ 2 ของข้อ 58)
   ============================================================ */

test('FS21: ช่วงเทศกาล — แม่มดกับน้องแคนดี้มีงานทุกวัน และเป็นงาน "ไปขอขนมตามบ้าน"', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const q = window.HouseQuests, ids = q.state().npcIds || [];
    return {
      ids,
      fest: ids.filter(id => /^fest-/.test(id))
              .map(id => ({ id, mech: (q.specForNpc(id) || {}).mech })),
      names: (window.__houseDbg.npcDefs ? window.__houseDbg.npcDefs() : [])
               .filter(d => /^fest-/.test(d.id)).map(d => d.id),
    };
  });
  expect(r.fest.map(x => x.id).sort(), 'ทั้งคู่ต้องมีงานทุกวัน')
    .toEqual(['fest-kid', 'fest-witch']);
  r.fest.forEach(x => expect(x.mech, x.id + ' ต้องแจกงานไปขอขนมตามบ้าน').toBe('festvisit'));
  expect(errs).toEqual([]);
});

/* 🔒 กติกาเหล็ก: ของเทศกาลห้ามเบียดของเดิม — ชาวบ้านต้องยังได้โควตาเต็ม 8 คนเท่าเดิม */
test('FS22: คนแจกงานเทศกาลเติม "นอกโควตา" — ชาวบ้านยังได้ครบ 8 คนเท่าเดิม', async ({ page }) => {
  await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const q = window.HouseQuests, ids = q.state().npcIds || [];
    return { total: ids.length, normal: ids.filter(id => !/^fest-/.test(id)).length,
             per: q.NPC_PER_DAY, goal: q.goalSets() };
  });
  expect(r.normal, 'ชาวบ้านต้องได้โควตาเต็มเท่าเดิม').toBe(r.per);
  expect(r.total, 'รวมแล้วต้องมีคนเทศกาลเพิ่มมาอีก 2 คน').toBe(r.per + 2);
  expect(r.goal, 'เป้าหมายรายวันต้องนับคนที่มีงานจริง ไม่ใช่ค่าตายตัว').toBeGreaterThan(r.per);
});

/* 🔒 กติกาเหล็กข้อ 1: นอกเทศกาล = เมืองปกติทุกอย่าง — ห้ามมีคนเทศกาลค้างอยู่ในระบบเควสต์เลย */
test('FS23: นอกเทศกาล — ไม่มีคนเทศกาลในเมืองและจำนวนงานกลับเป็นเท่าเดิมเป๊ะ', async ({ page }) => {
  const errs = await house(page, '?fest=none');
  const r = await page.evaluate(() => {
    const q = window.HouseQuests, ids = q.state().npcIds || [];
    return { ids, fest: ids.filter(id => /^fest-/.test(id)).length,
             per: q.NPC_PER_DAY, goal: q.goalSets(),
             sum: q.daySummary().items.length };
  });
  expect(r.fest, 'นอกเทศกาลต้องไม่มีคนเทศกาลในรายชื่อคนมีงาน').toBe(0);
  expect(r.ids.length, 'จำนวนคนมีงานต้องกลับเป็นโควตาเดิมเป๊ะ').toBe(r.per);
  expect(r.sum, 'งานทั้งวัน = กระดาน 5 + ครอบครัว 1 + NPC 8').toBe(5 + 1 + r.per);
  expect(errs).toEqual([]);
});

/* 🚶 แม่มด (22,40) · รถเข็นขนม (23,40) · น้องแคนดี้ (24,40) — รถเข็นอยู่ตรงกลางระหว่างสองคน
   ทั้งสามบล็อกช่องตัวเองได้ แต่ห้ามตัดทางเดินไปไหนขาด (แถว z=41 ต้องยังโล่งให้เดินผ่าน) */
test('FS24: น้องแคนดี้ยืนอีกฝั่งของรถเข็นโดยไม่ตัดทางเดิน', async ({ page }) => {
  await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const g = window.__houseDbg.grid();
    const walk = (x, z) => !!(g[z] && g[z][x] === 0);
    /* flood fill จากหน้าบ้านเด็ก — ต้องเดินอ้อมผ่านแถว z=41 ไปถึงอีกฝั่งของแผงได้ */
    const seen = {}, st = [[20, 41]];
    while (st.length) {
      const [x, z] = st.pop(), k = x + ',' + z;
      if (seen[k] || !walk(x, z)) continue;
      seen[k] = 1;
      st.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
    }
    return { kid: g[40] && g[40][24], witch: g[40] && g[40][22], cart: g[40] && g[40][23],
             reachEast: !!seen['26,40'], reachWest: !!seen['19,40'], n: Object.keys(seen).length };
  });
  expect(r.kid, 'น้องแคนดี้ต้องยืนอีกฝั่งของรถเข็น (24,40) และบล็อกช่องตัวเอง').toBe(3);
  expect(r.cart, 'รถเข็นขนมอยู่ตรงกลาง (23,40)').toBe(3);
  expect(r.witch, 'แม่มดยังยืนที่เดิม (22,40)').toBe(3);
  expect(r.reachEast, 'ต้องเดินอ้อมไปฝั่งตะวันออกของแผงได้').toBe(true);
  expect(r.reachWest, 'ต้องเดินอ้อมไปฝั่งตะวันตกได้').toBe(true);
  expect(r.n, 'พื้นที่เดินได้ต้องเชื่อมถึงกันเป็นผืนใหญ่ ไม่ใช่ถูกขังในกระเปาะ').toBeGreaterThan(200);
});

/* 🎛️ FS25-FS27 — คนที่ทำได้หลายอย่างต้องให้เด็กเลือกเอง + ป้ายเหนือหัวของงานเทศกาล
   (ผู้ใช้แจ้ง 2026-09-22: แม่มดมีทั้งงานกับแลกของ แต่ถ้ายังไม่ทำเควสต์จะแลกท็อฟฟี่ไม่ได้เลย) */

test('FS25: แม่มดมี 2 อย่าง (รับงาน · แลกของ) — ต้องขึ้นเมนูให้เลือก ไม่ใช่ตัดสินใจแทน', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.evaluate(() => window.HouseQuestUI.talk('fest-witch'));
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  const r = await page.evaluate(() => ({
    sub: (document.getElementById('hqz-sub') || {}).textContent || '',
    btns: Array.from(document.querySelectorAll('#hqz-stage .hqz-act')).map(b => b.textContent),
  }));
  expect(r.sub, 'ต้องเป็นการ์ดถามว่าจะทำอะไร').toContain('อยากทำอะไรดี');
  expect(r.btns.some(t => /รับงาน|เล่นอีกรอบ/.test(t)), 'ต้องมีปุ่มรับงาน').toBe(true);
  expect(r.btns.some(t => /แลกของ/.test(t)), 'ต้องมีปุ่มแลกของ — ไม่ต้องรอทำเควสต์ให้จบก่อน').toBe(true);
  /* ทางออกคือปุ่ม "ปิด" ของการ์ดเอง — ห้ามมีปุ่มซ้ำความหมายในเวที (ดู FS31) */
  expect(await page.evaluate(() => !!document.getElementById('hqz-close')),
         'ต้องมีปุ่มปิดเป็นทางถอย').toBe(true);

  /* กดแลกของแล้วต้องเปิดแผงแลกได้จริง ทั้งที่ยังไม่ได้แตะเควสต์เลย */
  await page.evaluate(() => {
    const b = Array.from(document.querySelectorAll('#hqz-stage .hqz-act')).find(x => /แลกของ/.test(x.textContent));
    if (b) b.click();
  });
  await expect(page.locator('#hfe-modal')).toBeVisible({ timeout: 10000 });
  expect(errs).toEqual([]);
});

/* 🍬 น้องแคนดี้มีอย่างเดียว (แจกงาน) ⇒ ต้องยื่นงานให้เลย ห้ามมีเมนูมาคั่นให้กดเพิ่ม */
test('FS26: คนที่ทำได้อย่างเดียว — ยื่นงานให้เลย ไม่มีเมนูมาคั่น', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.evaluate(() => window.HouseQuestUI.talk('fest-kid'));
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  const r = await page.evaluate(() => ({
    sub:  (document.getElementById('hqz-sub') || {}).textContent || '',
    btns: Array.from(document.querySelectorAll('#hqz-stage .hqz-btn')).map(b => b.textContent),
  }));
  expect(r.sub, 'ต้องเป็นการ์ดยื่นงานตรงๆ').not.toContain('อยากทำอะไรดี');
  expect(r.btns.some(t => /รับงาน/.test(t)), 'ต้องมีปุ่มรับงาน').toBe(true);
  expect(errs).toEqual([]);
});

/* 🎃 ป้ายเหนือหัว: คนแจกงานเทศกาลใช้รูปเทศกาล ไม่ใช่เครื่องหมาย ! เหมือนงานปกติ
   และคนที่ต้องไปขอขนมต้องมีป้ายรูปขนม ไม่งั้นเด็กต้องไล่แตะทีละคนทั้งเมือง */
test('FS27: ป้ายเหนือหัว — คนแจกงานเทศกาลเป็นรูปเทศกาล · คนให้ขนมเป็นรูปขนม', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const before = await page.evaluate(() => ({
    witch: window.__houseDbg.npcMark('fest-witch'),
    kid:   window.__houseDbg.npcMark('fest-kid'),
    marks: window.__houseDbg.npcMarks().length,
  }));
  expect(before.witch, 'แม่มดต้องขึ้นป้ายรูปเทศกาล').toBe('@🎃');
  expect(before.kid,   'น้องแคนดี้ต้องขึ้นป้ายรูปเทศกาล').toBe('@🎃');

  /* รับงานไปขอขนมจากน้องแคนดี้ แล้วคนในรายชื่อต้องขึ้นป้ายรูปขนมทันที */
  await page.evaluate(() => window.HouseQuestUI.talk('fest-kid'));
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  /* รับงาน → การ์ดเปลี่ยนเป็นปุ่มเริ่มเดิน ("ไปขอขนมกัน!") ⇒ ต้องกดปุ่มเขียวต่อจนงานเดินเริ่มจริง */
  for (let i = 0; i < 3; i++) {
    const started = await page.evaluate(() => {
      const w = window.__houseDbg.walkQuest();
      if (w && w.need && w.need.length) return true;
      const b = document.querySelector('#hqz-stage .hqz-yes');
      if (b) b.click();
      return false;
    });
    if (started) break;
    await page.waitForTimeout(600);
  }
  await page.waitForFunction(() => {
    const w = window.__houseDbg.walkQuest();
    return !!(w && w.need && w.need.length);
  }, null, { timeout: 15000 });
  const after = await page.evaluate(() => {
    const w = window.__houseDbg.walkQuest();
    const ids = (w.need || []).filter(r => r.k === 'talk').map(r => r.id);
    return { ids, marks: ids.map(id => window.__houseDbg.npcMark(id)),
             built: window.__houseDbg.npcMarks() };
  });
  expect(after.ids.length, 'งานต้องสั่งให้ไปหาคนหลายคน').toBeGreaterThan(1);
  after.marks.forEach((m, i) => expect(m, after.ids[i] + ' ต้องขึ้นป้ายรูปขนม').toBe('@🍬'));
  after.ids.forEach(id => expect(after.built, 'ต้องสร้างป้ายจริงให้ ' + id).toContain(id));
  expect(errs).toEqual([]);
});

/* 🍬 FS28 — เดินไปถึงคนให้ขนมแล้วต้องเด้งการ์ดบอกให้ชัด (toast มุมจอเล็กไป เด็กเห็นไม่ทัน)
   และป้ายเหนือหัวคนนั้นต้องดับทันที ไม่งั้นเด็กเดินกลับมาหาซ้ำ */
test('FS28: ได้ขนมจากเพื่อนบ้าน — เด้งการ์ดบอก + บอกว่าเหลืออีกกี่คน + ป้ายคนนั้นดับ', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.evaluate(() => window.HouseQuestUI.talk('fest-kid'));
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  for (let i = 0; i < 3; i++) {
    const started = await page.evaluate(() => {
      const w = window.__houseDbg.walkQuest();
      if (w && w.need && w.need.length) return true;
      const b = document.querySelector('#hqz-stage .hqz-yes');
      if (b) b.click();
      return false;
    });
    if (started) break;
    await page.waitForTimeout(600);
  }
  const first = await page.evaluate(() =>
    (window.__houseDbg.walkQuest().need.filter(r => r.k === 'talk')[0] || {}).id);
  expect(first, 'งานต้องมีคนให้ไปหา').toBeTruthy();

  await page.evaluate(id => window.HouseQuestUI.talk(id), first);
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  const r = await page.evaluate(id => ({
    sub:  (document.getElementById('hqz-sub') || {}).textContent || '',
    text: (document.getElementById('hqz-stage') || {}).textContent || '',
    mark: window.__houseDbg.npcMark(id),
  }), first);
  expect(r.sub, 'ต้องเป็นการ์ดบอกว่าได้ของแล้ว').toContain('ได้ของแล้ว');
  expect(r.text, 'ต้องบอกว่าได้ขนมจากใคร').toMatch(/ขนม|ของ/);
  expect(r.text, 'ต้องบอกความคืบหน้าว่าเหลืออีกกี่คน หรือครบแล้ว').toMatch(/เหลืออีก|ครบแล้ว/);
  expect(r.mark, 'คนที่ให้ขนมไปแล้ว ป้ายต้องดับ').not.toBe('@🍬');
  expect(errs).toEqual([]);
});

/* 🛒 FS29 — กลไกเมนูเลือกต้องใช้กับ NPC ทั่วไปด้วย ไม่ใช่เฉพาะคนของเทศกาล (ผู้ใช้สั่ง)
   คนดูแลร้าน 4 คนในเมืองมีทั้ง "บทงาน" และ "ร้าน" ⇒ วันที่เขามีงาน เด็กต้องยังเข้าร้านได้
   ⚠ โค้ดเดิม return หลังยื่นงาน ⇒ วันนั้นเข้าร้านนั้นไม่ได้เลยทั้งวัน (ทางตันแบบเดียวกับแม่มด) */
test('FS29: คนดูแลร้านที่มีงานวันนี้ — ต้องเลือกได้ทั้งรับงานและเข้าร้าน', async ({ page }) => {
  /* ⚠ คนที่ติดป้ายงานสุ่มรายวัน ⇒ ต้อง seed รายชื่อเองให้แน่นอน ไม่งั้นเทสจะผ่าน/ข้ามตามวันที่รัน
     (`q2.d` = คีย์วันของ engine เควสต์ · ตรงกับวันนี้แล้วระบบจะไม่สุ่มชุดใหม่ทับ) */
  const WHO = 'npc-toy';
  const errs = await house(page, '?fest=none', {
    q2: { d: (() => { const d = new Date();
                      return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })(),
          npcIds: [WHO], npc: {}, board: { q: [], done: [], st: {}, claimed: false },
          fam: { who: '', m: '', st: '', stars: 0 }, sb: {}, earned: 0 },
  });
  const who = await page.evaluate(w => {
    const d = window.__houseDbg.npcDef(w);
    const ids = window.HouseQuests.state().npcIds || [];
    return (d && d.shop && ids.indexOf(w) >= 0) ? w : '';
  }, WHO);
  expect(who, 'คนที่ seed ไว้ต้องเป็นคนดูแลร้านและมีงานวันนี้').toBe(WHO);
  await page.evaluate(id => window.HouseQuestUI.talk(id), who);
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  const btns = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#hqz-stage .hqz-act')).map(b => b.textContent));
  expect(btns.some(t => /รับงาน|เล่นอีกรอบ/.test(t)), 'ต้องมีปุ่มรับงาน').toBe(true);
  expect(btns.some(t => /เข้าร้าน/.test(t)), 'ต้องเข้าร้านได้ ไม่ต้องรอทำงานให้เสร็จก่อน').toBe(true);
  expect(errs).toEqual([]);
});

/* 🎨 FS30 — ป้ายเควสเทศกาลต้องใช้สีชุดเดียวกับป้ายร้านของเทศกาลนั้น (ผู้ใช้สั่ง 2026-09-22)
   เด็กจะได้เห็นสีเดียวกันทั้งป้ายเหนือหัวคนและป้ายลอยเหนือร้าน รู้ว่าเป็นเรื่องเดียวกัน
   ⚠ วัดจากพิกเซลจริงบนพื้นผิวที่วาด ไม่ใช่เทียบค่าคงที่ในโค้ด */
test('FS30: ขอบป้ายเควสเทศกาล = สีขอบป้ายร้านของเทศกาลนั้น', async ({ page }) => {
  await house(page, '?fest=halloween');
  const r = await page.evaluate(() => ({
    sign:  window.HouseEvent.get('shopSign', null),
    witch: window.__houseDbg.npcMarkStyle('fest-witch'),
  }));
  expect(r.sign && r.sign.edge, 'ไฟล์เทศกาลต้องบอกสีป้ายร้านมา').toBeTruthy();
  expect(r.witch, 'แม่มดต้องมีป้ายเหนือหัว').toBeTruthy();
  expect(r.witch.edge.toLowerCase(), 'ขอบป้ายต้องเป็นสีเดียวกับขอบป้ายร้าน')
    .toBe(String(r.sign.edge).toLowerCase());
  expect(r.witch.bg.toLowerCase(), 'พื้นป้ายต้องเป็นสีเดียวกับพื้นป้ายร้าน')
    .toBe(String(r.sign.bg).toLowerCase());
});

/* 🎛️ FS31 — หน้าตาเมนูเลือก action (ผู้ใช้สั่งปรับ 2026-09-22)
   🔒 ทุกตัวเลือกต้องหน้าตาเท่ากัน · ไม่มีปุ่มซ้ำกับปุ่ม "ปิด" ของการ์ด · มีคำอธิบายทุกใบ */
test('FS31: เมนูเลือก action — ทุกใบเท่ากัน · ไม่มีปุ่มซ้ำทางออก · มีไอคอน SVG และคำอธิบาย', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  await page.evaluate(() => window.HouseQuestUI.talk('fest-witch'));
  await expect(page.locator('#house-qz')).toBeVisible({ timeout: 10000 });
  const r = await page.evaluate(() => {
    const acts = Array.from(document.querySelectorAll('#hqz-stage .hqz-act'));
    const cs = acts.map(a => getComputedStyle(a));
    return {
      n: acts.length,
      bg:  cs.map(c => c.backgroundColor + '|' + c.borderTopColor),
      svg: acts.map(a => !!a.querySelector('.hqz-act-ic svg')),
      desc: acts.map(a => ((a.querySelector('.hqz-act-tx span') || {}).textContent || '').trim()),
      /* ปุ่มกลมแบบเดิมต้องไม่เหลือในเวที และต้องไม่มีคำว่า "ไว้ก่อน" ซ้ำกับปุ่มปิด */
      oldBtns: document.querySelectorAll('#hqz-stage .hqz-btn').length,
      later: /ไว้ก่อน/.test((document.getElementById('hqz-stage') || {}).textContent || ''),
      close: !!document.getElementById('hqz-close'),
      w: acts.map(a => Math.round(a.getBoundingClientRect().width)),
      h: acts.map(a => Math.round(a.getBoundingClientRect().height)),
    };
  });
  expect(r.n, 'แม่มดต้องมี 2 ตัวเลือก').toBe(2);
  expect(new Set(r.bg).size, 'ทุกใบต้องสีเดียวกัน — ค่ามันเท่ากันจริงๆ').toBe(1);
  expect(new Set(r.w).size, 'ทุกใบต้องกว้างเท่ากัน').toBe(1);
  expect(r.svg.every(Boolean), 'ไอคอนต้องเป็น SVG ทุกใบ (กติกาโปรเจค)').toBe(true);
  expect(r.desc.every(t => t.length > 3), 'ทุกใบต้องมีคำอธิบายว่าพาไปไหน').toBe(true);
  expect(r.desc.some(t => /ขอขนม/.test(t)), 'งานเทศกาลต้องใช้ชื่อที่เด็กเข้าใจ ไม่ใช่ชื่อกลไกในระบบ').toBe(true);
  expect(r.oldBtns, 'ต้องไม่เหลือปุ่มกลมแบบเดิมในเวที').toBe(0);
  expect(r.later, 'ห้ามมีปุ่ม "ไว้ก่อน" — ซ้ำกับปุ่มปิดของการ์ด').toBe(false);
  expect(r.close, 'ต้องยังมีปุ่มปิดเป็นทางออกเดียว').toBe(true);
  expect(errs).toEqual([]);
});

/* 🍬 FS32 — หน้าแลกของต้องบอกสถานะตั้งแต่ยังไม่กด และเรียงของที่แลกได้ขึ้นก่อน */
test('FS32: หน้าแลกของ — ป้ายบอกสถานะทุกใบ · ของที่แลกได้อยู่บนสุด · กล่องไม่เหลือที่ว่างครึ่งล่าง', async ({ page }) => {
  const errs = await house(page, '?fest=halloween', { festCur: { halloween: 120 } });
  await page.evaluate(() => window.HouseFestUI.openExchange());
  await expect(page.locator('#hfe-modal')).toBeVisible({ timeout: 10000 });
  const r = await page.evaluate(() => {
    const cells = Array.from(document.querySelectorAll('.hfe-ex'));
    const card = document.querySelector('.hfe-card');
    const body = document.querySelector('.hfe-body');
    return {
      n: cells.length,
      can:  cells.map(c => c.classList.contains('hfe-can')),
      tags: cells.map(c => ((c.querySelector('.hfe-tag') || {}).textContent || '').trim()),
      cardH: Math.round(card.getBoundingClientRect().height),
      bodyH: Math.round(body.getBoundingClientRect().height),
    };
  });
  expect(r.n, 'ต้องมีของให้แลก').toBeGreaterThan(4);
  expect(r.tags.every(t => t.length > 0), 'ทุกใบต้องมีป้ายบอกสถานะ ไม่ต้องกดก่อนถึงจะรู้').toBe(true);
  expect(r.tags.some(t => /แลกได้/.test(t)), 'มี 120 ท็อฟฟี่ ⇒ ต้องมีของที่แลกได้').toBe(true);
  expect(r.tags.some(t => /ขาดอีก/.test(t)), 'ของแพงต้องบอกว่าขาดอีกเท่าไร').toBe(true);
  /* ของที่แลกได้ต้องอยู่ต้นลิสต์ทั้งหมด — ไม่มีใบที่แลกได้โผล่หลังใบที่แลกไม่ได้ */
  const firstFalse = r.can.indexOf(false);
  if (firstFalse >= 0) expect(r.can.slice(firstFalse).every(v => !v),
    'ของที่แลกได้ต้องอยู่บนสุดทั้งหมด').toBe(true);
  expect(r.cardH - r.bodyH, 'กล่องต้องพอดีเนื้อหา ไม่เหลือที่ว่างก้อนใหญ่').toBeLessThan(80);
  expect(errs).toEqual([]);
});

/* 🔒 FS33 — งานของเทศกาลต้องรับจาก "คนของเทศกาล" เท่านั้น (ผู้ใช้สั่ง 2026-09-23)
   เดิม `festvisit` อยู่ในพูลพื้นฐานที่ทุกคนแจกได้ ⇒ ชาวบ้านทั่วเมืองและกระดานเควสต์
   ก็สุ่มแจกงานขอขนมได้ เด็กเลยไม่รู้ว่าต้องไปหาใคร */
test('FS33: งานขอขนมตามบ้าน — รับได้จากแม่มดกับน้องแคนดี้เท่านั้น', async ({ page }) => {
  const errs = await house(page, '?fest=halloween');
  const r = await page.evaluate(() => {
    const q = window.HouseQuests;
    const ids = q.questableIds();
    /* กวาดทุกคนในเมือง × ทุกระดับชั้น — พูลของใครก็ตามที่ไม่ใช่คนของเทศกาล ห้ามมี festvisit */
    const grades = ['prep-p1', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
    const g0 = activeChild.grade;
    const leak = [];
    ids.forEach(id => {
      const d = window.__houseDbg.npcDef(id);
      if (d && d.mech === 'festvisit') return;          /* คนของเทศกาล — ต้องแจกได้ */
      grades.forEach(g => {
        activeChild.grade = g;
        const sp = q.specForNpc(id);
        if (sp && sp.mech === 'festvisit') leak.push(id + '@' + g);
      });
    });
    activeChild.grade = g0;
    /* กระดานเควสต์ก็ต้องไม่มี */
    const board = q.daySummary().items.filter(x => x.src === 'board' && x.mech === 'festvisit').length;
    const fest = ids.filter(id => {
      const d = window.__houseDbg.npcDef(id);
      return d && d.mech === 'festvisit';
    });
    return { leak: leak.slice(0, 5), n: leak.length, board, fest };
  });
  expect(r.n, 'ชาวบ้านทั่วเมืองห้ามแจกงานเทศกาล: ' + r.leak.join(', ')).toBe(0);
  expect(r.board, 'กระดานเควสต์ก็ห้ามแจกงานเทศกาล').toBe(0);
  expect(r.fest.sort(), 'คนของเทศกาลต้องยังแจกได้ตามเดิม').toEqual(['fest-kid', 'fest-witch']);
  expect(errs).toEqual([]);
});

/* ---------------------------------------------------------------- */
/* 🏷️ ป้ายเทศกาลต้องเป็นของ "เทศกาลของชิ้นนั้น" (ผู้ใช้แจ้ง 2026-12-06: ช่วงคริสต์มาส ของฮาโลวีน/ลอยกระทง
   ในร้านขึ้นป้ายต้นคริสต์มาสหมด) · ป้ายทุกเทศกาลอยู่ที่ปฏิทินกลาง ภาพต้องตรงกับ `badge` ในไฟล์เทศกาล */
test('FS34: ป้ายของทุกเทศกาลในปฏิทินกลาง = ป้ายในไฟล์เทศกาลนั้น', async () => {
  const vm = require('vm');
  const loc = { hostname: 'owlkids.net', protocol: 'https:', search: '' };
  const cal = { window: {}, location: loc, URLSearchParams, Date };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/shared/festivals.js'), 'utf8'), cal);
  const F = cal.window.OwlFestival;
  const ids = F.list.map(f => f.id);
  expect(ids.length).toBeGreaterThanOrEqual(3);
  for (const id of ids) {
    let got = null;
    const HE = { register(sp) { got = sp.badge; return true; } };
    const fest = Object.assign({}, F, { phase: () => null });
    const win = { OwlFestival: fest, HouseEvent: HE, addEventListener() {} };
    const doc = { createElement: () => ({ getContext: () => null, style: {} }), body: { classList: { contains: () => false } }, querySelector: () => null };
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/events/' + id + '.js'), 'utf8'),
      { window: win, document: doc, THREE: {}, HouseEvent: HE, OwlFestival: fest, location: loc, Math, Date, Object, Array, String, Number, JSON });
    expect(typeof got, 'ไฟล์เทศกาล ' + id + ' ต้องมี badge').toBe('string');
    expect(F.badge(id), 'ป้ายในปฏิทินกลางของ ' + id + ' ต้องตรงกับไฟล์เทศกาล (แก้ป้ายต้องแก้ทั้ง 2 ที่)').toBe(got);
    expect(F.name(id).length).toBeGreaterThan(0);
  }
});

test('FS35: ช่วงคริสต์มาส — ของฮาโลวีน/ลอยกระทงที่มีแล้วติดป้ายเทศกาลตัวเอง · ซื้อของเทศกาลอื่นไม่ได้', async ({ page }) => {
  const errs = await house(page, '?fest=xmas', {
    econVer: 5,
    unlocked: ['hw-cauldron', 'pet:bat', 'pet:bat:0', 'pet:bat:1', 'collar:pumpkin', 'fit:hat:18', 'fit:pattern:20'],
    owned: { 'hw-cauldron': 1 },
    decor: { in: [], out: [{ id: 'hw-cauldron', x: 18, z: 35, rot: 0, col: 0 }] },
    pet: { type: 'bat', name: 'ฟักทอง', color: 1 },
  });
  await page.locator('#hfe-body .hfe-later').click({ timeout: 15000 }).catch(() => {});
  /* 1) การ์ดในร้านสัตว์เลี้ยง — ไล่ทุกแท็บ เก็บป้ายของทุกใบ */
  const shop = await page.evaluate(() => {
    const S = window.HouseShop, F = window.OwlFestival;
    const norm = h => { const t = document.createElement('span'); t.innerHTML = h; return t.innerHTML; };   /* เบราว์เซอร์จัดรูป SVG ใหม่ตอนใส่ */
    window.OwlCoins.add(5000);
    S.open('shop-pet');
    const cards = [];
    const tabs = () => [...document.querySelectorAll('#house-shop-tabs button')];
    const grab = () => document.querySelectorAll('#house-shop-items .hs-card').forEach(c => {
      const f = c.querySelector('.hs-fest');
      cards.push({ n: (c.querySelector('.hs-name') || {}).textContent || '', sw: !!c.querySelector('.hs-sw'),
        own: c.classList.contains('hs-owned'), ev: f ? f.dataset.ev : '', ok: f ? !!(F.badge && f.innerHTML === norm(F.badge(f.dataset.ev))) : true,
        xmasArt: f ? f.innerHTML === norm(window.HouseEvent.get('badge', '')) : false });
    });
    const n = tabs().length;
    for (let i = 0; i < n; i++) {
      tabs()[i].click(); grab();
      const bat = [...document.querySelectorAll('#house-shop-items .hs-card')].find(c => /ค้างคาว/.test(c.textContent));
      if (bat) { bat.click(); grab(); }           /* แตะค้างคาว = กางสีขนของค้างคาว */
    }
    S.close();
    return cards;
  });
  const badge = re => shop.filter(c => re.test(c.n)).map(c => c.ev);
  expect(badge(/ค้างคาว/).length, 'ค้างคาวที่มีแล้วต้องยังโชว์ในร้าน').toBeGreaterThan(0);
  expect(shop.filter(c => /ค้างคาว|จี้ฟักทอง/.test(c.n) && c.xmasArt).length, 'ของฮาโลวีนห้ามใช้ภาพป้ายคริสต์มาส').toBe(0);
  expect([...new Set(badge(/ค้างคาว/))], 'ค้างคาว = ของฮาโลวีน ห้ามขึ้นป้ายคริสต์มาส').toEqual(['halloween']);
  expect([...new Set(badge(/จี้ฟักทอง/))]).toEqual(['halloween']);
  expect([...new Set(badge(/กวางเรนเดียร์/))], 'ของคริสต์มาสยังติดป้ายคริสต์มาส').toEqual(['xmas']);
  expect(shop.filter(c => !c.ok), 'ภาพป้ายต้องเป็นของเทศกาลที่ระบุ').toEqual([]);
  const batCols = shop.filter(c => c.sw && c.ev === 'halloween');
  expect(batCols.length, 'สีขนค้างคาวที่มีแล้วต้องติดป้ายฮาโลวีน').toBeGreaterThan(0);
  expect(batCols.every(c => c.own), 'สีขนค้างคาวที่ยังไม่มี ห้ามขายนอกฮาโลวีน').toBe(true);

  /* 2) ซื้อทางตรงก็ไม่ได้ (ของฮาโลวีน/ลอยกระทง) · ของคริสต์มาสยังซื้อได้ */
  const buy = await page.evaluate(() => {
    const S = window.HouseShop, c0 = window.OwlCoins.get();
    const cols = S.petTypes().find(p => p.id === 'bat').colors.length;
    const r = {
      col: S.buyPetColor('bat', cols - 1), collar: S.buyCollar('batwing'),
      furn: S.buyFurn('hw-cauldron'), fit: S.buyFit('hat', 19, 'x'), lk: S.buyFit('pattern', 21, 'x'),
      spent: c0 - window.OwlCoins.get(),
    };
    r.xm = S.buyFurn('xm-gifts');
    return r;
  });
  expect(buy).toMatchObject({ col: false, collar: false, furn: false, fit: false, lk: false, spent: 0 });
  expect(buy.xm, 'ของคริสต์มาสต้องยังซื้อได้ตอนคริสต์มาส').toBeTruthy();

  /* 3) แผงตกแต่ง — ของฮาโลวีนที่มีแล้วติดป้ายฮาโลวีน (เดิมติดเฉพาะของเทศกาลที่เปิดอยู่) */
  const tabsOut = await page.evaluate(() => window.__houseDbg.furn().cats.out.map(c => c.id));
  await page.locator('#house-decorate-btn').dispatchEvent('click');
  await expect.poll(() => page.evaluate(() => window.__houseDbg.editing())).toBe(true);
  await page.locator('#house-edit-tabs .he-tab').nth(tabsOut.indexOf('decorout')).dispatchEvent('click');
  const ed = await page.evaluate(() => [...document.querySelectorAll('#house-edit-items .he-item')]
    .map(b => ({ n: b.querySelector('.he-item-name').textContent, ev: (b.querySelector('.hs-fest') || { dataset: {} }).dataset.ev || '' })));
  expect(ed.find(x => x.n === 'หม้อแม่มดน้อย'), 'ของฮาโลวีนในแผงตกแต่งต้องติดป้ายฮาโลวีน').toEqual({ n: 'หม้อแม่มดน้อย', ev: 'halloween' });
  expect(errs).toEqual([]);
});
