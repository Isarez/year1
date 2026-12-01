/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส) — กวางเรนเดียร์ 4 สี + ปลอกคอฮอลลี่ · ชุดคริสต์มาสใหม่ทั้ง 2 เพศ
   เรียก: XM_OUT=<โฟลเดอร์> npx playwright test --config=tools/pw-review.config.js tests/_xmlook.spec.js */
const { test } = require('@playwright/test');
const path = require('path');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
const CHILD = { id: 'xml', name: 'หิมะ', emoji: '⛄', birthDate: '2018-06-01', grade: 'p3' };

test('xmas look review', async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(([c]) => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_house_' + c.id, JSON.stringify({ v: 1, mapV: 4, tut: { skip: true },
      festSeen: ['xmas-2026', 'xmas-2027'], char: { gender: 1, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 },
      decor: { in: [], out: [] } }));
  }, [CHILD]);
  for (let i = 0; i < 3; i++) {
    await page.goto('/?fest=xmas&phase=xmas');
    if (await page.locator('#child-select-view .child-card').first().waitFor({ timeout: 20000 }).then(() => true).catch(() => false)) break;
  }
  /* หน้าแรก: สายไฟประดับใต้แถบบน (จอกว้าง + จอแคบ) */
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, 'home-wide.png') });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, 'home-narrow.png') });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, { timeout: 60000 });
  const card = page.locator('#house-prev-card');
  const shot = async (name) => { await page.waitForTimeout(900); await card.screenshot({ path: path.join(OUT, name + '.png') }); };
  for (let c = 0; c < 4; c++) {
    await page.evaluate(c => window.HouseFestKit.preview(window.__houseDbg.buildPetAt('reindeer', c, { collar: { s: 'holly', c: 0 } })), c);
    await shot('pet-' + c);
  }
  const looks = [
    { hat: 25, pattern: 23, bag: 16, hold: 25 },
    { hat: 26, pattern: 24, hold: 26 },
    { hat: 27, pattern: 23, hold: 25 },
  ];
  for (const g of [0, 1]) for (let j = 0; j < looks.length; j++) {
    await page.evaluate(([g, lk]) => {
      const D = window.__houseDbg, cfg = Object.assign(D.defaultChar(), { gender: g, hair: 2 }, lk);
      window.HouseFestKit.preview(D.buildChar(cfg), { keepAxis: true });
    }, [g, looks[j]]);
    await shot('look-g' + g + '-' + j);
  }
});
