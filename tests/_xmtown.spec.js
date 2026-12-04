/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส · ขึ้นต้นด้วย _) — ถ่ายเมืองช่วงคริสต์มาสทีละจุด
   เรียก: XM_OUT=<โฟลเดอร์> XM_PH=xmas|ny|winter XM_SHOTS='[[x,z,"ชื่อ",{step,fx,zoom}],…]' [XM_VW=820 XM_VH=1180] PW_PORT=89xx \
          npx playwright test --config=tools/pw-review.config.js tests/_xmtown.spec.js
   ตัวเลือกต่อจุด: step = กรอชั้นบรรยากาศ (วินาที) ก่อนถ่าย · fx = 'sleigh'|'fw' สั่งเลื่อนบิน/พลุก่อนกรอ · zoom = ซูมกล้อง
   เครื่องเทสวาด ~3 fps ⇒ ของที่ขยับ (เลื่อนบิน/พลุ) ต้องกรอเวลาเอง ไม่งั้นถ่ายไม่ทัน */
const { test } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
const VW = +process.env.XM_VW || 0, VH = +process.env.XM_VH || 0;
if (VW && VH) test.use({ viewport: { width: VW, height: VH } });
test('xm town', async ({ page }) => {
  test.setTimeout(295000);
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e)));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'xm', name:'หิมะ', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'xm');
    window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_xm', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['xmas-2026', 'xmas-2027', 'halloween-2026', 'halloween-2027'],
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:0,bottom:0,shoes:0,pattern:23,hat:25,hold:25}, decor:{in:[], out:[]}})); }
  });
  const ph = process.env.XM_PH || 'xmas';
  const tag = process.env.XM_TAG || ph;
  await page.goto('/?fest=' + (process.env.XM_FEST || 'xmas') + '&phase=' + ph);
  await page.locator('#child-select-view .child-card').first().waitFor({timeout: 30000});
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 120000});
  await page.waitForTimeout(5000);
  const shots = JSON.parse(process.env.XM_SHOTS || '[[40,44,"plaza"]]');
  const info = {};
  for (const [x, z, name, o] of shots) {
    const opt = o || {};
    await page.evaluate(([x, z, zm]) => { window.__houseDbg.tp(x, z); if (zm && window.__houseDbg.zoomTo) window.__houseDbg.zoomTo(zm); if (window.__houseDbg.camSnap) window.__houseDbg.camSnap(); }, [x, z, opt.zoom || 0]);
    await page.waitForTimeout(2500);
    if (opt.fx || opt.step) {
      await page.evaluate(([fx, st]) => {
        const F = window.XmasFX;
        if (fx === 'sleigh' && F && F.sleigh) F.sleigh(true);
        if (fx === 'fw' && F && F.fireworks) F.fireworks(6);
        if (st) window.__houseDbg.festAmbientStep(st, .05);
      }, [opt.fx || '', opt.step || 0]);
      await page.waitForTimeout(700);
    }
    info[name] = await page.evaluate(() => ({night: document.body.classList.contains('night-mode'), r: window.__houseDbg.renderInfo()}));
    await page.screenshot(Object.assign({path: path.join(OUT, tag + '-' + name + '.png')}, opt.clip ? {clip: {x: opt.clip[0], y: opt.clip[1], width: opt.clip[2], height: opt.clip[3]}} : {}));
  }
  fs.writeFileSync(path.join(OUT, 'info-' + tag + '.json'), JSON.stringify({info, errs}, null, 1));
});
