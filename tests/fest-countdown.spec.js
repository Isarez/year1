/* ============================================================
   ⏳ ตัวนับถอยหลังก่อนเทศกาล (ธีมหลัก) — ผู้ใช้สั่ง 2026-09-23

   "ก่อนถึงเทศกาลไม่กี่วัน ให้มีอะไรสักอย่างบนธีมหลักบอกว่าจะมี Event ใหม่
    แล้วหายไปเองตอนเทศกาลเริ่ม · เป็น element เฉพาะของแต่ละเทศกาล
    เผื่ออนาคตเทศกาลอื่นจะมีของตัวเอง"

   กติกาที่ชุดนี้คุมไว้ (ห้ามย้อน):
     - ช่วงนับถอยหลัง **ยังไม่ใช่เทศกาล** — ธีมหลักต้องไม่เปลี่ยนอะไรเลย
       (ไม่บังคับกลางคืน · ของลอยยังเป็นของเดิม · ไม่แปะของประดับตามจุดต่างๆ)
     - ถึงวันเริ่มเทศกาล ตัวนับต้องหายไปเอง แล้วธีมเทศกาลมาแทนทั้งชุด
     - ตัวนับเป็นของไฟล์เทศกาล (`teaser()`) ไม่ใช่ของแกนกลาง — แกนกลางแค่บอกว่า "เหลือกี่วัน"
     - **ชุดเทสอื่นต้องไม่เจอตัวนับ** (เบราว์เซอร์อัตโนมัติ = ไม่มีเทศกาล/ไม่มีตัวนับ)
       ไม่งั้นเทสทั้งโปรเจกต์จะแดงเฉพาะ 7 วันก่อนฮาโลวีนทุกปี
   ============================================================ */
const { test, expect } = require('@playwright/test');

const CHILD = { id: 'cd1', name: 'เทสนับถอยหลัง', emoji: '🦉', birthDate: '2018-06-01' };

async function openApp(page, q) {
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(c => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_theme', 'day');
  }, CHILD);
  await page.goto('/' + (q || ''));
  await page.waitForFunction(() => typeof CATS !== 'undefined' && !!window.OwlAppFest, null, { timeout: 30000 });
  await page.waitForTimeout(600);     /* ไฟล์เทศกาลโหลดแบบ async */
  return errs;
}

test('CD1: ช่วงนับถอยหลัง — มีแม่มดลากป้ายบอกจำนวนวัน และธีมหลักไม่เปลี่ยนอะไรเลย', async ({ page }) => {
  const errs = await openApp(page, '?fest=soon:halloween');
  const r = await page.evaluate(() => {
    const el = document.querySelector('#fest-app-soon .fsn-fly');
    const sign = document.querySelector('#fest-app-soon .fsn-swing');
    return {
      soon: window.OwlAppFest.soon(),
      active: window.OwlAppFest.active(),          /* ยังไม่ใช่เทศกาล */
      id: window.OwlAppFest.id(),
      night: document.body.classList.contains('night-mode'),
      nosave: !!window.OWL_THEME_NOSAVE,
      festOn: document.body.classList.contains('fest-on'),
      decor: !!document.getElementById('fest-app-decor'),
      hats: document.querySelectorAll('.fd-hat, .fd-peek, .fd-pk').length,
      n: document.querySelectorAll('#fest-app-soon .fsn-fly').length,
      txt: sign ? sign.textContent : '',
      svg: !!(el && el.querySelector('svg')),
      pe: el ? getComputedStyle(el).pointerEvents : '',
      sameSvg: !!(el && el.querySelectorAll('svg').length === 1 && el.querySelector('svg .fsn-swing')),
    };
  });
  expect(r.soon, 'ต้องอยู่ในช่วงนับถอยหลัง').toMatchObject({ id: 'halloween' });
  expect(r.soon.days, 'ต้องบอกจำนวนวันที่เหลือ').toBeGreaterThan(0);
  expect(r.n, 'ต้องมีตัวนับชิ้นเดียว').toBe(1);
  expect(r.svg, 'รูปต้องเป็น SVG (กติกาโปรเจค)').toBe(true);
  expect(r.txt, 'ป้ายต้องบอกว่าเหลืออีกกี่วัน')
    .toContain(r.soon.days === 1 ? 'พรุ่งนี้แล้ว' : 'อีก ' + r.soon.days + ' วัน');
  expect(r.sameSvg, 'ป้ายต้องอยู่ใน SVG เดียวกับแม่มด ไม่งั้นแกว่งคนละจังหวะและดูไม่ติดไม้กวาด').toBe(true);
  /* 🔒 ข้อความต้องเป็นภาษาไทย (เด็ก 5 ขวบอ่านอังกฤษไม่ออก) และสื่อว่า "ยังไม่ถึง" ไม่ใช่คำต้อนรับ */
  expect(r.txt, 'ป้ายต้องบอกว่าเป็นงานอะไร เป็นภาษาไทย').toContain('ฮาโลวีน');
  expect(r.txt, 'ต้องสื่อว่างานยังไม่เริ่ม ไม่ใช่คำต้อนรับ').toMatch(/กำลังจะมา|ใกล้/);
  expect(r.txt, 'ห้ามมีข้อความอังกฤษบนป้าย').not.toMatch(/[A-Za-z]{3}/);
  expect(r.pe, 'ของประดับห้ามบังปุ่ม').toBe('none');

  /* 🔒 หัวใจของข้อนี้: ธีมหลักต้องเหมือนเดิมทุกอย่าง */
  expect(r.active, 'ช่วงนับถอยหลังยังไม่ใช่เทศกาล').toBe(false);
  expect(r.id, 'ห้ามรายงานว่าเทศกาลเปิดแล้ว').toBeNull();
  expect(r.festOn, 'ห้ามติดคลาสธีมเทศกาล').toBe(false);
  expect(r.night, 'ห้ามบังคับกลางคืน').toBe(false);
  expect(r.nosave, 'ห้ามล็อกการบันทึกธีม').toBe(false);
  expect(r.decor, 'ห้ามสร้างชั้นของประดับเทศกาล').toBe(false);
  expect(r.hats, 'ห้ามแปะหมวก/ผี/ฟักทองตามจุดต่างๆ').toBe(0);
  expect(errs).toEqual([]);
});

test('CD2: ของลอยพื้นหลังช่วงนับถอยหลังต้องเป็นของธีมหลักเหมือนเดิม', async ({ page }) => {
  await openApp(page, '?fest=soon:halloween');
  const r = await page.evaluate(() => ({
    fl: window.OwlAppFest.floater(false),
    flNight: window.OwlAppFest.floater(true),
    bats: document.querySelectorAll('#bg-decor .fest-bat, #bg-decor .fest-pk').length,
  }));
  expect(r.fl, 'ต้องคืน null = ใช้ลูกโป่ง/ดาวของธีมหลัก').toBeNull();
  expect(r.flNight, 'กลางคืนก็ต้องเป็นดาวปกติ ไม่ใช่ค้างคาว').toBeNull();
  expect(r.bats, 'ห้ามมีค้างคาว/ฟักทองลอยในพื้นหลัง').toBe(0);
});

test('CD3: เทศกาลเริ่มแล้ว — ตัวนับต้องหายไป และธีมเทศกาลมาแทน', async ({ page }) => {
  await openApp(page, '?fest=halloween');
  const r = await page.evaluate(() => ({
    soon: window.OwlAppFest.soon(),
    active: window.OwlAppFest.active(),
    n: document.querySelectorAll('.fsn-fly').length,
    soonCls: document.body.className.indexOf('fest-soon') >= 0,
    festOn: document.body.classList.contains('fest-on'),
  }));
  expect(r.soon, 'อยู่ในเทศกาลแล้ว = ไม่มีตัวนับ').toBeNull();
  expect(r.n, 'ต้องไม่มีแม่มดนับถอยหลังค้างอยู่').toBe(0);
  expect(r.soonCls, 'ต้องไม่ติดคลาสช่วงนับถอยหลัง').toBe(false);
  expect(r.active, 'ต้องเป็นเทศกาลเต็มรูปแบบ').toBe(true);
  expect(r.festOn).toBe(true);
});

/* 🔒 ตัวนับห้ามโผล่ในชุดเทสอื่น ไม่งั้นเทสทั้งโปรเจกต์แดงเฉพาะ 7 วันก่อนฮาโลวีนทุกปี
   (กับดักเดียวกับที่ `today()` กันไว้ด้วย navigator.webdriver มาตั้งแต่ต้น) */
test('CD4: ไม่ได้สั่ง ?fest = ไม่มีทั้งเทศกาลและตัวนับ (กันชุดเทสอื่นแดงตามฤดู)', async ({ page }) => {
  const errs = await openApp(page, '');
  const r = await page.evaluate(() => ({
    today: window.OwlFestival.today(),
    soon: window.OwlAppFest.soon(),
    n: document.querySelectorAll('.fsn-fly').length,
    cls: document.body.className,
  }));
  expect(r.today, 'เบราว์เซอร์อัตโนมัติต้องไม่เจอเทศกาล').toBeNull();
  expect(r.soon, 'และต้องไม่เจอตัวนับด้วย').toBeNull();
  expect(r.n).toBe(0);
  expect(r.cls, 'ห้ามมีคลาสเทศกาลใดๆ').not.toMatch(/fest-/);
  expect(errs).toEqual([]);
});

test('CD5: ?fest=none — ปิดทั้งเทศกาลและตัวนับ', async ({ page }) => {
  await openApp(page, '?fest=none');
  const r = await page.evaluate(() => ({
    soon: window.OwlAppFest.soon(), n: document.querySelectorAll('.fsn-fly').length,
  }));
  expect(r.soon).toBeNull();
  expect(r.n).toBe(0);
});

/* 📅 ตรรกะปฏิทิน — คิดจากวันจริง ไม่ใช่ค่าที่ถูกบังคับ */
test('CD6: ปฏิทิน — นับวันถูกต้อง · โผล่เฉพาะในกรอบ teaser · ข้ามปีได้ · อยู่ในเทศกาลแล้วไม่นับ', async ({ page }) => {
  await openApp(page, '?fest=none');
  const r = await page.evaluate(() => {
    const F = window.OwlFestival, hw = F.info('halloween');
    const at = (y, m, d) => new Date(y, m - 1, d);
    return {
      teaser: hw.teaser,
      d1: F.daysTo(hw, at(2026, 9, 30)),      /* ก่อนเริ่ม 1 วัน */
      d7: F.daysTo(hw, at(2026, 9, 24)),      /* ก่อนเริ่ม 7 วัน */
      cross: F.daysTo(hw, at(2026, 11, 20)),  /* หลังจบแล้ว ⇒ ต้องนับไปปีหน้า */
      soonIn:  F.soon(at(2026, 9, 28)),       /* อยู่ในกรอบ */
      soonFar: F.soon(at(2026, 9, 10)),       /* ไกลเกินกรอบ */
      soonDur: F.soon(at(2026, 10, 15)),      /* อยู่ระหว่างเทศกาล */
      soonEdge: F.soon(at(2026, 10, 1)),      /* วันเริ่มพอดี */
    };
  });
  expect(r.d1).toBe(1);
  expect(r.d7).toBe(7);
  expect(r.cross, 'หลังเทศกาลจบต้องนับไปวันเริ่มของปีถัดไป').toBeGreaterThan(300);
  expect(r.soonIn, 'เหลือ 3 วันต้องอยู่ในกรอบ').toMatchObject({ id: 'halloween', days: 3 });
  expect(r.soonFar, 'ไกลเกิน teaser ต้องยังไม่โผล่').toBeNull();
  expect(r.soonDur, 'ระหว่างเทศกาลต้องไม่มีตัวนับ').toBeNull();
  expect(r.soonEdge, 'วันเริ่มเทศกาลพอดี = ไม่ใช่ช่วงนับถอยหลังแล้ว').toBeNull();
  expect(r.teaser, 'ฮาโลวีนตั้งกรอบนับถอยหลังไว้').toBeGreaterThan(0);
});

/* 🔝 CD7 — ชั้นซ้อนของตัวนับ (ผู้ใช้สั่ง 2026-09-23)
   "เอา element countdown มาไว้หน้าสุดไม่โดน object อื่นทับ และขยับแม่มดลงต่ำกว่าแถบ bar ด้านบน"
   🔒 หน้าเนื้อหา (การ์ด/ปุ่ม) แต่ **ต่ำกว่าแถบบนและ modal ทุกตัว** — มันเป็นของประดับ ห้ามบังของที่ต้องกด */
test('CD7: ตัวนับอยู่หน้าเนื้อหา · ต่ำกว่าแถบบน/กล่องข้อความ · เริ่มใต้แถบบน · ยังกดทะลุได้', async ({ page }) => {
  await openApp(page, '?fest=soon:halloween');
  const r = await page.evaluate(() => {
    const layer = document.getElementById('fest-app-soon');
    const fly = document.querySelector('.fsn-fly');
    const head = document.querySelector('.app-header');
    const z = n => { const v = parseInt(getComputedStyle(n).zIndex, 10); return isNaN(v) ? 0 : v; };
    /* จุดกึ่งกลางการ์ดชื่อเด็ก — ต้องแตะโดนการ์ด ไม่ใช่โดนแม่มด */
    const card = document.querySelector('#child-select-view .child-card');
    const cr = card.getBoundingClientRect();
    const hit = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
    return {
      zLayer: z(layer), zHead: z(head),
      flyTop: Math.round(fly.getBoundingClientRect().top),
      headBottom: Math.round(head.getBoundingClientRect().bottom),
      hitsCard: !!(hit && hit.closest('.child-card')),
      layerPE: getComputedStyle(layer).pointerEvents,
    };
  });
  expect(r.zLayer, 'ต้องอยู่หน้าเนื้อหาหน้า (z-index > 0)').toBeGreaterThan(0);
  expect(r.zLayer, 'แต่ต้องต่ำกว่าแถบบน').toBeLessThan(r.zHead);
  expect(r.flyTop, 'แม่มดต้องเริ่มต่ำกว่าขอบล่างของแถบบน').toBeGreaterThanOrEqual(r.headBottom);
  expect(r.layerPE, 'ทั้งชั้นต้องกดทะลุได้').toBe('none');
  expect(r.hitsCard, 'แตะกลางการ์ดชื่อเด็กต้องโดนการ์ด ไม่ใช่โดนของประดับ').toBe(true);
});

/* 📏 CD8 — ข้อความบนป้ายต้องไม่ล้นแผ่นไม้ ไม่ว่าจะเหลือกี่วัน
   ⚠ วัดจาก getBBox() ของข้อความจริง ไม่ใช่เดาจากจำนวนตัวอักษร (ฟอนต์ไทยกว้างไม่เท่าอังกฤษ)
   ⚠ "พรุ่งนี้แล้ว!" (เหลือ 1 วัน) ยาวกว่า "อีก 7 วัน!" ⇒ ต้องเช็คเคสนั้นด้วย */
test('CD8: ข้อความบนป้ายต้องอยู่ในแผ่นไม้เสมอ (ทั้งแบบนับวันและแบบพรุ่งนี้)', async ({ page }) => {
  await openApp(page, '?fest=soon:halloween');
  const r = await page.evaluate(() => {
    const layer = document.getElementById('fest-app-soon');
    const out = [];
    [1, 7].forEach(d => {
      /* วาดซ้ำด้วยจำนวนวันที่ต้องการลงกล่องชั่วคราว แล้ววัดจากของจริง */
      const box = document.createElement('span');
      box.className = 'fsn-fly'; box.style.cssText = 'left:0;opacity:1;animation:none';
      const inner = document.createElement('span');
      inner.className = 'fsn-in'; inner.style.animation = 'none';
      box.appendChild(inner); layer.appendChild(box);
      window.__festTeaser(inner, d);
      const big = inner.querySelector('.fsn-d').getBBox();
      const sub = inner.querySelector('.fsn-w').getBBox();
      /* ⚠ ต้องเจาะจงกลุ่มป้าย — `querySelector('rect')` ตัวแรกของ SVG คือที่นั่งบนไม้กวาดของแม่มด */
      const plate = inner.querySelector('.fsn-swing rect');
      const px = +plate.getAttribute('x'), pw = +plate.getAttribute('width');
      out.push({ d, big: [big.x, big.x + big.width], sub: [sub.x, sub.x + sub.width],
                 plate: [px, px + pw], txt: inner.querySelector('.fsn-d').textContent });
      box.remove();
    });
    return out;
  });
  r.forEach(x => {
    const pad = 6;      /* เว้นขอบในอย่างน้อยเท่านี้ ไม่ให้ตัวอักษรชนกรอบ */
    expect(x.big[0], 'บรรทัดวัน (' + x.d + ') ล้นซ้าย: ' + x.txt).toBeGreaterThan(x.plate[0] + pad);
    expect(x.big[1], 'บรรทัดวัน (' + x.d + ') ล้นขวา: ' + x.txt).toBeLessThan(x.plate[1] - pad);
    expect(x.sub[0], 'บรรทัดชื่องานล้นซ้าย').toBeGreaterThan(x.plate[0] + pad);
    expect(x.sub[1], 'บรรทัดชื่องานล้นขวา').toBeLessThan(x.plate[1] - pad);
  });
  expect(r[0].txt, 'เหลือ 1 วันต้องบอกว่าพรุ่งนี้ ไม่ใช่ "อีก 1 วัน"').toContain('พรุ่งนี้');
});

/* 🔒 CD9 — เครื่องมือเทสของตัวนับห้ามหลุดขึ้น production (บทเรียน v3.2.3/v3.2.4)
   ยิงจาก hostname จริง 2 ฝั่งด้วย page.route() ⇒ `location.hostname` เป็นของจริง ไม่ใช่การ mock */
test('CD9: hook สำหรับเทสของป้ายนับถอยหลัง ต้องไม่มีบน production', async ({ page }) => {
  const fs = require('fs'), path = require('path');
  const ROOT = path.join(__dirname, '..');
  const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
                 '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json' };
  await page.route('https://owlkids.net/**', route => {
    const u = new URL(route.request().url());
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
      return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ body: fs.readFileSync(file),
                    contentType: MIME[path.extname(file)] || 'application/octet-stream' });
  });
  await page.addInitScript(c => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_music', 'off');
  }, CHILD);
  await page.goto('https://owlkids.net/index.html');
  await page.waitForFunction(() => typeof CATS !== 'undefined' && !!window.OwlAppFest, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({
    host: location.hostname,
    hook: typeof window.__festTeaser,
    /* ?fest= บังคับอะไรไม่ได้บน production — ตัวนับต้องมาจากวันจริงเท่านั้น */
    forced: (() => { try { return window.OwlFestival.today('force-check') === undefined; } catch (e) { return 'err'; } })(),
  }));
  expect(r.host, 'ต้องยิงจาก hostname จริง').toBe('owlkids.net');
  expect(r.hook, 'hook สำหรับเทสต้องไม่มีบน production').toBe('undefined');
});
