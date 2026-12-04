/* ============================================================
   🎄 ธีมคริสต์มาส/ปีใหม่ของหน้าแอป (ข้อ 60.8 ของ QUEST-DESIGN.md) — รอบออกแบบใหม่ 2026-12-03

   กติกาที่ชุดนี้คุมไว้ (ผู้ใช้ติมาแล้วทุกข้อ ห้ามย้อน):
     - ป้าย "สวัสดีปีใหม่ <ค.ศ.>" อยู่ **ในกระแสเอกสารเหนือการ์ด** — ไม่ถูกการ์ด/แถบบนบัง ทุกขนาดจอ
     - หมวกซานต้าอยู่ **กึ่งกลางหัวนกฮูก** และปีกหมวกทับยอดหัวพอดี (ไม่เยื้อง/ไม่ลอย) ทุกจุดที่มีนกฮูก
     - ตัวนับถอยหลัง: ป้ายอยู่ใน SVG เดียวกับทีมเลื่อน · ข้อความไทย "กำลังจะมา" · ข้อความอยู่ในแผ่นป้ายเสมอ
     - สายไฟวาดตามความกว้างจอ (ห้ามยืดภาพจนหลอดผอม) · ของประดับทุกชิ้นกดทะลุได้
   ============================================================ */
const { test, expect } = require('@playwright/test');

const KIDS = [{ id: 'xa1', name: 'น้องหิมะ', emoji: '🦉', birthDate: '2019-06-01' }, { id: 'xa2', name: 'น้องดาว', emoji: '🐻', birthDate: '2018-02-01' }];

async function open(page, q, theme) {
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(([kids, th]) => {
    localStorage.setItem('p1quiz_children', JSON.stringify(kids));
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_theme', th);
    window.__TUT_OFF = true;
  }, [KIDS, theme || 'day']);
  /* ⚠ เครื่องเทสบางครั้งตัดการเชื่อมต่อตอนโหลดไฟล์รวดเดียว (หน้าว่าง ไม่ใช่บั๊กแอป) ⇒ โหลดใหม่ได้ 3 รอบ */
  /* ไฟล์ธีมเทศกาลโหลดแบบ async ⇒ ถ้าไฟล์ใดโดนตัดกลางทางก็โหลดหน้าใหม่ทั้งหน้า */
  let ready = false;
  for (let i = 0; i < 3 && !ready; i++) {
    errs.length = 0;
    await page.goto('/' + q).catch(() => {});
    const ok = await page.locator('#child-select-view .child-card').first().waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
    if (!ok) continue;
    ready = await page.waitForFunction(() => !!window.OwlAppFest && (window.OwlAppFest.active() || !!document.querySelector('#fest-app-soon > *')),
      null, { timeout: 10000 }).then(() => true).catch(() => false);
  }
  expect(ready, 'ธีมเทศกาลต้องโหลดขึ้น').toBe(true);
  await page.waitForTimeout(800);
  return errs;
}

/* กล่องปีกหมวก (x 2–62 จาก 70 · y 31–44 จาก 46) เทียบกับรูปนกฮูก — หยุด animation ก่อนวัด */
const HAT_FIT = host => {
  document.getAnimations().forEach(a => a.cancel());
  const im = document.querySelector(host + ' img'), h = document.querySelector(host + ' > .fd-xmhat');
  if (!im || !h) return null;
  const a = im.getBoundingClientRect(), c = h.getBoundingClientRect();
  if (!a.width) return null;
  const bl = c.left + c.width * 2 / 70, br = c.left + c.width * 62 / 70, bt = c.top + c.height * 31 / 46;
  return { dx: (bl + br) / 2 - (a.left + a.width / 2), wRatio: (br - bl) / a.width, topRel: (bt - a.top) / a.height };
};

for (const [w, h] of [[1280, 900], [820, 1180], [390, 844]]) {
  test(`XA1 ปีใหม่ ${w}×${h}: ป้ายสวัสดีปีใหม่อยู่เหนือการ์ด ไม่ถูกบัง · มีพลุ · กลางคืน`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errs = await open(page, '?fest=xmas&phase=ny');
    const r = await page.evaluate(() => {
      const view = document.getElementById('child-select-view');
      const ban = view.querySelector(':scope > .fxm-nyb'), inn = ban && ban.querySelector('.fxm-nyb-in');
      const card = view.querySelector('.cs-inner'), head = document.querySelector('.app-header');
      const R = e => e.getBoundingClientRect();
      /* ตัวการ์ด + หิมะที่เกาะขอบบน ต้องอยู่ใต้ป้ายทั้งแผ่น */
      const tops = [card, ...card.querySelectorAll(':scope > .fd-xmcap')].map(e => R(e).top);
      /* ของประดับมุมการ์ด (ฮอลลี่/เพนกวิน) ต้องไม่ซ้อนกับริบบิ้น (รวมปลายริบบิ้น 2 ข้าง ≈ 1.1em) */
      let hitDeco = [];
      if(inn){
        const b = R(inn), em = parseFloat(getComputedStyle(inn).fontSize) * 1.1;
        card.querySelectorAll(':scope > .fd-xmholly, :scope > .fd-xmpeek').forEach(e => {
          const d = R(e);
          if(d.left < b.right + em && d.right > b.left - em && d.top < b.bottom && d.bottom > b.top) hitDeco.push(e.className);
        });
      }
      return { hitDeco,
        inFlow: !!ban && ban.nextElementSibling === card && getComputedStyle(ban).position !== 'absolute' && getComputedStyle(ban).position !== 'fixed',
        txt: inn ? inn.textContent.replace(/\s+/g, ' ').trim() : '',
        banTop: inn ? R(inn).top : -1, banBot: inn ? R(inn).bottom : 1e9, banL: inn ? R(inn).left : -1, banR: inn ? R(inn).right : 1e9,
        cardTop: Math.min(...tops), headBot: R(head).bottom, vw: innerWidth,
        night: document.body.classList.contains('night-mode'), saved: localStorage.getItem('p1quiz_theme'),
        fw: document.querySelectorAll('#fest-app-decor .fxm-fw').length,
        fwParts: document.querySelectorAll('#fest-app-decor .fxm-fw .fw-p').length,
        pe: [...document.querySelectorAll('.fd, #fest-app-decor, .fxm-nyb')].every(e => getComputedStyle(e).pointerEvents === 'none'),
      };
    });
    const be = (new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear());   /* ปี ค.ศ. (ผู้ใช้สั่ง 2026-12-03) */
    expect(r.inFlow, 'ป้ายต้องอยู่ในกระแสเอกสาร (ลูกของหน้าเลือกเด็ก ก่อนการ์ด) ไม่ใช่ชั้นฉากหลัง').toBe(true);
    expect(r.txt).toContain('สวัสดีปีใหม่');
    expect(r.txt, 'เลขปีเป็น ค.ศ. ของปีใหม่ที่กำลังจะมา').toContain(String(be));
    expect(r.txt, 'ห้ามเป็น พ.ศ. (ผู้ใช้สั่งใช้ ค.ศ. ทั้งระบบ)').not.toContain(String(be + 543));
    expect(r.banTop, 'ป้ายต้องอยู่ใต้แถบบน (ไม่โดนบัง)').toBeGreaterThanOrEqual(r.headBot);
    expect(r.banBot, 'ป้ายต้องจบก่อนขอบบนการ์ด + ของประดับขอบการ์ด').toBeLessThanOrEqual(r.cardTop);
    expect(r.hitDeco, 'ฮอลลี่/เพนกวินมุมการ์ดต้องไม่ซ้อนกับริบบิ้น').toEqual([]);
    expect(r.banL, 'ป้ายต้องอยู่ในจอ').toBeGreaterThanOrEqual(0);
    expect(r.banR, 'ป้ายต้องอยู่ในจอ').toBeLessThanOrEqual(r.vw);
    expect(r.night, 'ปีใหม่ = กลางคืน').toBe(true);
    expect(r.saved, 'ห้ามบันทึกธีมทับ').toBe('day');
    expect(r.fw, 'พลุหลายลูก').toBeGreaterThanOrEqual(3);
    expect(r.fwParts, 'พลุต้องมีวงประกาย ไม่ใช่เส้นไม้ขีด').toBeGreaterThanOrEqual(r.fw * 16);
    expect(r.pe, 'ของประดับทุกชิ้นต้องกดทะลุได้').toBe(true);
    expect(errs).toEqual([]);
  });
}

test('XA2 หมวกซานต้าอยู่กึ่งกลางหัวนกฮูกทุกจุด · ไม่ใหญ่เกินหัว (หน้าแรก · โลโก้ · หน้าทำโจทย์ · นกฮูกมุมขวาล่าง)', async ({ page }) => {
  const errs = await open(page, '?fest=xmas&phase=xmas');
  const a =await page.evaluate(`(${HAT_FIT.toString()})('#child-select-view .cs-mascot')`);
  const b = await page.evaluate(`(${HAT_FIT.toString()})('.brand')`);
  /* เข้าหน้าหมวด */
  await page.reload();
  await page.locator('#child-select-view .child-card').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(600);
  await page.locator('#child-select-view .child-card').first().click();
  const q = page.locator('.h2-mode-quiz');
  if (await q.isVisible().catch(() => false)) await q.click();
  await page.waitForFunction(() => !document.getElementById('home-view').hidden, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  const c = await page.evaluate(`(${HAT_FIT.toString()})('#home-view .hero-mascot')`);
  const d = await page.evaluate(`(${HAT_FIT.toString()})('#mascot')`);
  for (const [nm, f] of [['หน้าแรก', a], ['โลโก้', b], ['หน้าทำโจทย์', c], ['มุมขวาล่าง', d]]) {
    expect(f, 'ต้องมีหมวกที่ ' + nm).not.toBeNull();
    expect(Math.abs(f.dx), 'ปีกหมวกต้องอยู่กึ่งกลางหัว (' + nm + ')').toBeLessThan(2);
    /* 📏 ผู้ใช้แจ้ง 2026-12-03 ว่าหมวกใหญ่เกิน ⇒ ปีกหมวกแคบกว่าหัวเล็กน้อย (~0.8 เท่า) · เดิมเทสบังคับ ≥ 1 เท่า */
    expect(f.wRatio, 'ปีกหมวกต้องไม่กว้างเกินหัวนกฮูก (' + nm + ')').toBeLessThan(.92);
    expect(f.wRatio, 'หมวกต้องไม่เล็กจนดูเป็นจุด (' + nm + ')').toBeGreaterThan(.72);
    expect(f.topRel, 'ปีกหมวกต้องทับยอดหัวพอดี ไม่ลอยเหนือหัว/ไม่ปิดตา (' + nm + ')').toBeGreaterThan(-.04);
    expect(f.topRel).toBeLessThan(.1);
  }
  expect(errs).toEqual([]);
});

test('XA3 ตัวนับถอยหลังคริสต์มาส: ป้ายห้อยใต้ทีมเลื่อน (SVG เดียว) · ข้อความไทยอยู่ในแผ่นป้าย · ธีมหลักไม่เปลี่ยน', async ({ page }) => {
  const errs = await open(page, '?fest=soon:xmas');
  const r = await page.evaluate(() => {
    const fly = document.querySelectorAll('#fest-app-soon .fxm-tz-fly');
    const svg = fly[0] && fly[0].querySelectorAll('svg');
    const layer = document.getElementById('fest-app-soon'), out = [];
    [1, 7].forEach(d => {
      const box = document.createElement('span'); box.className = 'fxm-tz-fly'; box.style.cssText = 'left:0;opacity:1;animation:none';
      const inner = document.createElement('span'); inner.className = 'fxm-tz-in'; inner.style.animation = 'none';
      box.appendChild(inner); layer.appendChild(box); window.__festTeaser(inner, d);
      const big = inner.querySelector('.fxm-tz-d').getBBox(), sub = inner.querySelector('.fxm-tz-w').getBBox();
      const plate = inner.querySelector('.fxm-tz-sign rect'), px = +plate.getAttribute('x'), pw = +plate.getAttribute('width');
      out.push({ d, txt: inner.querySelector('.fxm-tz-sign').textContent, big: [big.x, big.x + big.width], sub: [sub.x, sub.x + sub.width], plate: [px, px + pw] });
      box.remove();
    });
    return { n: fly.length, oneSvg: !!svg && svg.length === 1 && !!svg[0].querySelector('.fxm-tz-sign') && !!svg[0].querySelector('.fxm-rnose'),
             pe: fly[0] ? getComputedStyle(fly[0]).pointerEvents : '', festOn: document.body.classList.contains('fest-on'),
             hats: document.querySelectorAll('.fd-xmhat').length, out };
  });
  expect(r.n, 'ตัวนับชิ้นเดียว').toBe(1);
  expect(r.oneSvg, 'ป้ายต้องอยู่ใน SVG เดียวกับทีมเลื่อน (มีรูดอล์ฟจมูกแดง)').toBe(true);
  expect(r.pe).toBe('none');
  expect(r.festOn, 'ช่วงนับถอยหลังห้ามเปลี่ยนธีมหลัก').toBe(false);
  expect(r.hats, 'ช่วงนับถอยหลังห้ามแปะหมวก').toBe(0);
  r.out.forEach(x => {
    expect(x.txt).toContain(x.d === 1 ? 'พรุ่งนี้แล้ว' : 'อีก 7 วัน');
    expect(x.txt).toContain('คริสต์มาสกำลังจะมา');
    expect(x.txt).not.toMatch(/[A-Za-z]{3}/);
    expect(x.big[0]).toBeGreaterThan(x.plate[0] + 6); expect(x.big[1]).toBeLessThan(x.plate[1] - 6);
    expect(x.sub[0]).toBeGreaterThan(x.plate[0] + 6); expect(x.sub[1]).toBeLessThan(x.plate[1] - 6);
  });
  expect(errs).toEqual([]);
});

test('XA4 สายไฟวาดตามความกว้างจอ (ไม่ยืดหลอด) · ฉากหน้าเลือกเด็กครบ · หน้าหมวดซ่อนฉาก', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await open(page, '?fest=xmas&phase=xmas');
  const r = await page.evaluate(() => {
    const svg = document.querySelector('.fxm-lights svg');
    const vb = svg ? svg.viewBox.baseVal : null;
    const vis = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
    return { w: svg ? svg.getBoundingClientRect().width : 0, vbw: vb ? vb.width : 0, vw: innerWidth,
             scene: ['.fxm-scene', '.fxm-tree', '.fxm-snowman', '.fxm-house', '.fxm-snow1', '.fxm-snow2'].map(vis),
             card: ['.fd-xmcap', '.fd-xmholly', '.fd-xmpeek', '.fd-xmgb'].map(s => !!document.querySelector('#child-select-view .cs-inner > ' + s)) };
  });
  expect(r.w, 'สายไฟต้องยาวพ้นจอ').toBeGreaterThanOrEqual(r.vw);
  expect(Math.abs(r.w - r.vbw), 'ห้ามยืดภาพ (1 หน่วย = 1px)').toBeLessThan(1);
  expect(r.scene, 'ฉากหน้าเลือกเด็ก: ฉาก/ต้นไม้/ตุ๊กตาหิมะ/บ้าน/หิมะ 2 ชั้น').toEqual([true, true, true, true, true, true]);
  expect(r.card, 'การ์ด: หิมะเกาะขอบ/ฮอลลี่/เพนกวิน/ขนมปังขิง').toEqual([true, true, true, true]);
  await page.locator('#child-select-view .child-card').first().click();
  const q = page.locator('.h2-mode-quiz');
  if (await q.isVisible().catch(() => false)) await q.click();
  await page.waitForFunction(() => !document.getElementById('home-view').hidden, null, { timeout: 20000 });
  const off = await page.evaluate(() => getComputedStyle(document.querySelector('.fxm-scene')).display);
  expect(off, 'หน้าหมวดห้ามมีฉากเนินหิมะ (ตัวหนังสือเยอะ)').toBe('none');
  expect(errs).toEqual([]);
});

/* 🎄 ป้าย "สุขสันต์วันคริสต์มาส" (ผู้ใช้สั่ง 2026-12-04) — เฉพาะช่วงคริสต์มาส · โครงเดียวกับป้ายปีใหม่ (อยู่ในกระแสเอกสารเหนือการ์ด) */
for (const [w, h] of [[1280, 900], [820, 1180], [390, 844]]) {
  test(`XA5 คริสต์มาส ${w}×${h}: ป้ายสุขสันต์วันคริสต์มาสอยู่เหนือการ์ด ไม่ถูกบัง · หน้าหนาวไม่มีป้าย`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errs = await open(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const view = document.getElementById('child-select-view');
      const ban = view.querySelector(':scope > .fxm-xmb'), inn = ban && ban.querySelector('.fxm-nyb-in');
      const card = view.querySelector('.cs-inner'), head = document.querySelector('.app-header');
      const R = e => e.getBoundingClientRect();
      const tops = [card, ...card.querySelectorAll(':scope > .fd-xmcap')].map(e => R(e).top);
      return { has: !!inn, inFlow: !!ban && ban.nextElementSibling === card,
        txt: inn ? inn.textContent.trim() : '', banTop: inn ? R(inn).top : -1, banBot: inn ? R(inn).bottom : 1e9,
        banL: inn ? R(inn).left : -1, banR: inn ? R(inn).right : 1e9, cardTop: Math.min(...tops), headBot: R(head).bottom, vw: innerWidth,
        pe: ban ? getComputedStyle(ban).pointerEvents : '' };
    });
    expect(r.has, 'ช่วงคริสต์มาสต้องมีป้าย').toBe(true);
    expect(r.inFlow, 'ป้ายต้องอยู่ในกระแสเอกสาร ก่อนการ์ด').toBe(true);
    expect(r.txt).toContain('สุขสันต์วันคริสต์มาส');
    expect(r.banTop, 'ป้ายต้องอยู่ใต้แถบบน').toBeGreaterThanOrEqual(r.headBot);
    expect(r.banBot, 'ป้ายต้องจบก่อนขอบบนการ์ด').toBeLessThanOrEqual(r.cardTop);
    expect(r.banL).toBeGreaterThanOrEqual(0);
    expect(r.banR).toBeLessThanOrEqual(r.vw);
    expect(r.pe, 'ป้ายต้องกดทะลุได้').toBe('none');
    expect(errs).toEqual([]);
  });
}
test('XA5b ช่วงหน้าหนาว: ไม่มีป้ายคริสต์มาส/ปีใหม่', async ({ page }) => {
  const errs = await open(page, '?fest=xmas&phase=winter');
  expect(await page.locator('#child-select-view > .fxm-nyb').count()).toBe(0);
  expect(errs).toEqual([]);
});
