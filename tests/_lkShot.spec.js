/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส) — ถ่ายเมืองช่วงลอยกระทง + หน้าทำกระทง
   เรียก: npx playwright test --config=<tools config> tests/_lkShot.spec.js
   env: LK_OUT = โฟลเดอร์เก็บภาพ · LK_SHOTS = JSON [[x,z,"ชื่อไฟล์"],...] */
const { test } = require('@playwright/test');
const path = require('path');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.LK_OUT || '/tmp';
test('lk shots', async ({ page }) => {
  test.setTimeout(240000);
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await page.addInitScript((theme) => {
    if (theme) localStorage.setItem('p1quiz_theme', theme);
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'lk', name:'ลอย', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'lk');
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_lk', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['loykrathong-2026'],
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:5,bottom:0,shoes:0,pattern:20,hat:23,hold:21}, decor:{in:[], out:[]}}));
    }
  }, process.env.LK_THEME || '');
  await page.goto('/?fest=' + (process.env.LK_FEST || 'loykrathong'));
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 90000});
  await page.waitForTimeout(+(process.env.LK_WAIT || 20000));   /* ไฟกลางคืนไล่ระดับตาม dt (เครื่องเทส ~3 fps) */
  const shots = JSON.parse(process.env.LK_SHOTS || '[[22,41,"booth"]]');
  for (const [x, z, name] of shots) {
    await page.evaluate(([x, z]) => window.__houseDbg.tp(x, z), [x, z]);
    await page.waitForTimeout(2500);
    await page.screenshot({path: path.join(OUT, name + '.png')});
  }
  if (process.env.LK_UI) {
    await page.evaluate(() => window.HouseFestUI.openWelcome()); await page.waitForTimeout(1200);
    await page.screenshot({path: path.join(OUT, 'ui-welcome.png')});
    const n = await page.evaluate(() => window.HouseFestUI.pages().length);
    for (let i = 0; i < n; i++) {
      await page.evaluate(i => window.HouseFestUI.openDetails(i), i); await page.waitForTimeout(900);
      await page.screenshot({path: path.join(OUT, 'ui-page' + i + '.png')});
    }
    await page.evaluate(() => window.HouseFestKit.addCur(100)); await page.waitForTimeout(300);
    await page.evaluate(() => window.HouseFestUI.openExchange()); await page.waitForTimeout(900);
    await page.screenshot({path: path.join(OUT, 'ui-exchange.png')});
    await page.evaluate(() => window.HouseFestUI.close());
  }
  if (process.env.LK_CRAFT) {
    await page.evaluate(() => window.__houseDbg.tp(23, 41));
    await page.waitForTimeout(800);
    await page.evaluate(() => window.HouseFestUI.openCraft());
    await page.waitForTimeout(1500);
    await page.screenshot({path: path.join(OUT, 'craft1.png')});
    const pick = async (n) => { await page.locator('.hfe-cr-opt').nth(n).click(); await page.waitForTimeout(900); };
    await pick(1); await page.screenshot({path: path.join(OUT, 'craft1b.png')});
    await page.locator('.hfe-next').click(); await page.waitForTimeout(900);
    await pick(0); await page.screenshot({path: path.join(OUT, 'craft2.png')});
    await page.locator('.hfe-next').click(); await page.waitForTimeout(900);
    await page.locator('.hfe-cr-opt').nth(0).click();
    for (let i = 0; i < 3; i++) await page.locator('.hfe-cr-opt').nth(1).click();
    await page.waitForTimeout(900);
    await page.screenshot({path: path.join(OUT, 'craft3.png')});
    await page.locator('.hfe-next').click(); await page.waitForTimeout(900);
    await pick(0); await page.screenshot({path: path.join(OUT, 'craft4.png')});
    await page.locator('.hfe-next').click(); await page.waitForTimeout(1500);
    await page.screenshot({path: path.join(OUT, 'craft5.png')});
    await page.locator('.hfe-later').click(); await page.waitForTimeout(800);
    await page.screenshot({path: path.join(OUT, 'carry.png')});
    await page.evaluate(() => window.__houseDbg.tp(27, 40));
    await page.waitForTimeout(4000);
    await page.screenshot({path: path.join(OUT, 'release.png')});
    await page.locator('.hfe-go').click().catch(() => {});
    await page.waitForTimeout(3000);
    await page.screenshot({path: path.join(OUT, 'drift.png')});
    console.log('STATE', JSON.stringify(await page.evaluate(() => window.HouseFestUI.craftState())));
  }
  console.log('ERRS', JSON.stringify(errs.slice(0, 20)));
});
