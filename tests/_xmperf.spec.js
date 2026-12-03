/* 🛠️ สคริปต์วัดประสิทธิภาพ (ไม่ใช่เทส · ขึ้นต้นด้วย _ จึงไม่อยู่ในชุดเทสหลัก) — draw call + สามเหลี่ยมของเมืองช่วงคริสต์มาส
   เรียก: XM_OUT=<โฟลเดอร์> XM_PH=xmas|ny XM_LABEL=before|after PW_PORT=89xx \
          npx playwright test --config=tools/pw-review.config.js tests/_xmperf.spec.js
   วัดที่จุดเดียวกันทุกรอบ (ลานกลาง · ตลาด · ห้าง · หมู่บ้านซานต้า) เก็บ 40 เฟรมแล้วหา median */
const { test } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
test('xm perf', async ({ page }) => {
  test.setTimeout(290000);
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'xm', name:'หิมะ', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'xm');
    window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_xm', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['xmas-2026', 'xmas-2027'],
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:0,bottom:0,shoes:0,pattern:23,hat:25,hold:25}, decor:{in:[], out:[]}})); }
  });
  const ph = process.env.XM_PH || 'xmas';
  const fest = process.env.XM_FEST === 'none' ? 'none' : 'xmas';
  await page.goto('/?fest=' + fest + '&phase=' + ph);
  await page.locator('#child-select-view .child-card').first().waitFor({timeout: 30000});
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 120000});
  await page.waitForTimeout(4000);
  /* XM_PTS='[[x,z,"ชื่อ"],…]' = วัดจุดอื่น (เช่น ริมทะเล/แม่น้ำ/บ่อ ของข้อ 60.10) */
  const pts = process.env.XM_PTS ? JSON.parse(process.env.XM_PTS)
    : [[40, 44, 'plaza'], [14, 58, 'market'], [3, 48, 'mall'], [22, 42, 'santa']];
  const res = {};
  for (const [x, z, name] of pts) {
    await page.evaluate(([x, z]) => window.__houseDbg.tp(x, z), [x, z]);
    await page.waitForTimeout(2500);
    res[name] = await page.evaluate(() => new Promise(done => {
      const c = [], t = [];
      let fly = 0;
      const tick = () => {
        const r = window.__houseDbg.renderInfo();
        if (r) { c.push(r.calls); t.push(r.tri); }
        if (window.XmasFX && window.XmasFX.flying && window.XmasFX.flying()) fly++;   /* เฟรมที่เลื่อนกำลังบิน (+~12 draw call ชั่วคราว) */
        if (c.length >= 40) {
          const med = a => a.slice().sort((p, q) => p - q)[a.length >> 1];
          done({calls: med(c), tri: med(t), callsMin: Math.min(...c), callsMax: Math.max(...c), flyFrames: fly});
        } else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }));
  }
  const file = path.join(OUT, 'perf-' + fest + '-' + ph + '-' + (process.env.XM_LABEL || 'x') + '.json');
  fs.writeFileSync(file, JSON.stringify(res, null, 1));
  console.log(file, JSON.stringify(res));
});
