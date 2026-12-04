/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส · ไม่ถูกนับในชุดเทสเพราะขึ้นต้นด้วย _) — ถ่ายภาพเทศกาลคริสต์มาส
   เรียก: XM_OUT=<โฟลเดอร์> XM_PH=xmas|ny|winter npx playwright test --config=<config ที่ไม่ ignore ไฟล์ _> tests/_xmshot.spec.js */
const { test } = require('@playwright/test');
const path = require('path');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
test('xm shots', async ({ page }) => {
  test.setTimeout(280000);
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e)));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'xm', name:'หิมะ', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'xm');
    window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_xm', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['xmas-2026'],
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:0,bottom:0,shoes:0,pattern:23,hat:25,hold:25}, decor:{in:[], out:[]}})); }
  });
  const ph = process.env.XM_PH || 'xmas';
  await page.goto('/?fest=xmas&phase=' + ph);
  try { await page.locator('#child-select-view .child-card').first().waitFor({timeout: 30000}); } catch(e){ console.log('ERRS', errs.join(' | ')); throw e; }
  await page.waitForTimeout(3500);
  await page.screenshot({path: path.join(OUT, 'app-' + ph + '.png')});
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 120000});
  await page.waitForTimeout(6000);
  const shots = JSON.parse(process.env.XM_SHOTS || '[[22,42,"santa"],[16,47,"tree"],[7,19,"ice"],[40,44,"plaza"]]');
  for (const [x, z, name] of shots) {
    await page.evaluate(([x, z]) => window.__houseDbg.tp(x, z), [x, z]);
    await page.waitForTimeout(3000);
    await page.screenshot({path: path.join(OUT, ph + '-' + name + '.png')});
  }
  require('fs').writeFileSync(path.join(OUT, 'errs-' + ph + '.txt'), errs.join('\n'));
});
