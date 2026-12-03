/* 🛠️ สคริปต์รีวิว (ไม่ใช่เทส · ขึ้นต้นด้วย _) — พิสูจน์ว่าเลื่อนซานต้าบิน "ในพิกัดโลก" ไม่ตามตัวเด็ก และไม่กระตุก
   เรียก: XM_OUT=<โฟลเดอร์> XM_TAG=after PW_PORT=89xx npx playwright test --config=tools/pw-review.config.js tests/_xmfly.spec.js
   ทำอะไร: เข้าเมืองช่วงคริสต์มาส → ปล่อยเลื่อน → สั่งเด็กเดินไกล ~10 ช่อง → จดทุกเฟรม (ตำแหน่งโลกของเลื่อน · ตัวเด็ก · จุดบนจอ)
           + ถ่ายภาพเป็นลำดับ 4 ภาพระหว่างเดิน · คำนวณสรุปลง fly-<tag>.json
   ⚠ จุดบนจอคิดจากกล้องออร์โธ: ใช้ซานต้า (ยืนนิ่ง) เป็นจุดอ้างอิงของกล้อง แล้วบวกระยะโลก→จอแบบเชิงเส้น */
const { test } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
const TAG = process.env.XM_TAG || 'x';
test('xm fly', async ({ page }) => {
  test.setTimeout(295000);
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'xm', name:'หิมะ', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'xm');
    window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_xm', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['xmas-2026', 'xmas-2027'],
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:0,bottom:0,shoes:0,pattern:23,hat:25,hold:25}, decor:{in:[], out:[]}})); }
  });
  await page.goto('/?fest=xmas&phase=xmas');
  await page.locator('#child-select-view .child-card').first().waitFor({timeout: 30000});
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 120000});
  await page.waitForTimeout(4000);
  const sx = +(process.env.XM_X || 40), sz = +(process.env.XM_Z || 44);
  /* หาปลายทางที่เดินได้จริง ห่าง 9-14 ก้าว */
  const target = await page.evaluate(([sx, sz]) => {
    const D = window.__houseDbg, W = window.HouseWorld;
    D.tp(sx, sz); D.camSnap();
    /* เดินตามแนว "ลึกเข้าจอ" (1,0,1) ก่อน — ทางบินขนานกับแนวขวาจอ ⇒ ถ้าเลื่อนขยับตามแนวลึกได้ = ตามตัวเด็กแน่นอน */
    const cand = [[sx + 7, sz + 7], [sx - 7, sz - 7], [sx + 6, sz + 6], [sx - 6, sz - 6], [sx + 10, sz], [sx - 10, sz], [sx, sz + 10], [sx, sz - 10]];
    for (const [x, z] of cand) { const n = W.pathLen({x: sx, z: sz}, {x, z}); if (n >= 9 && n <= 16) return [x, z, n]; }
    return null;
  }, [sx, sz]);
  await page.waitForTimeout(1500);
  /* ปล่อยเลื่อน + เดิน แล้วจดทุกเฟรมจนครบ N เฟรม (ถ่ายภาพ 4 ช่วง) */
  await page.evaluate(([tx, tz]) => {
    const F = window.XmasFX, D = window.__houseDbg, W = window.HouseWorld;
    F.sleigh(true);
    window.__flyLog = [];
    const team = () => {
      if (F.flyPos) return F.flyPos();
      const root = D.festAmbient(); if (!root) return null;
      const g = root.children.find(o => o.isGroup && Math.abs(o.scale.x - 1.3) < 1e-6);
      return g && g.visible ? {x: g.position.x, y: g.position.y, z: g.position.z} : null;
    };
    let started = false;
    const tick = () => {
      const s = team();
      if (s && !started) { started = true; W.walkTo(tx, tz); }
      window.__flyLog.push({t: performance.now(), s, c: D.charPos(), r: D.npcScreen('fest-santa'), san: D.npcPos('fest-santa'),
        walk: (D.tile && D.tile()) || null});
      if (window.__flyLog.length < 400) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, target ? [target[0], target[1]] : [sx, sz]);
  for (let i = 0; i < 4; i++) {
    await page.waitForTimeout(i ? 5000 : 1500);
    await page.screenshot({path: path.join(OUT, 'fly-' + TAG + '-' + i + '.png')});
  }
  await page.waitForTimeout(3000);
  const log = await page.evaluate(() => window.__flyLog);
  const vh = 900, vw = 1280;
  /* ระยะโลก → พิกเซล (ออร์โธ · halfH 5.2 ที่ซูม 1) */
  const ppu = vh / (2 * 5.2);
  const CAM = (() => { const l = Math.hypot(1, 1.15, 1); return {x: 1 / l, y: 1.15 / l, z: 1 / l}; })();
  const R = {x: Math.SQRT1_2, y: 0, z: -Math.SQRT1_2};
  const U = (() => { const ux = -CAM.y * CAM.x, uy = 1 - CAM.y * CAM.y, uz = -CAM.y * CAM.z, l = Math.hypot(ux, uy, uz); return {x: ux / l, y: uy / l, z: uz / l}; })();
  const rows = log.filter(e => e.s && e.r && e.san).map(e => {
    const d = {x: e.s.x - e.san.x, y: e.s.y - 1.1, z: e.s.z - e.san.z};
    return {t: e.t, wx: e.s.x, wy: e.s.y, wz: e.s.z, cx: e.c.x, cz: e.c.z,
            px: e.r.x + (d.x * R.x + d.z * R.z) * ppu, py: e.r.y - (d.x * U.x + d.y * U.y + d.z * U.z) * ppu};
  });
  /* สรุป: (1) เลื่อนขยับในโลกตามตัวเด็กไหม — เทียบการขยับของเลื่อนตามแนวตั้งฉากทางบิน กับการขยับของเด็ก
           (2) ความกระตุกบนจอ — ส่วนเบี่ยงของความเร็วบนจอเฟรมต่อเฟรม (px/เฟรม) */
  const sum = {frames: rows.length, target};
  if (rows.length > 4) {
    const a = rows[0], b = rows[rows.length - 1];
    const dir = {x: b.wx - a.wx, z: b.wz - a.wz}; const dl = Math.hypot(dir.x, dir.z) || 1; dir.x /= dl; dir.z /= dl;
    let off = 0, chMove = 0, sv = [], jerk = [];
    for (let i = 1; i < rows.length; i++) {
      const p = rows[i - 1], q = rows[i];
      off = Math.max(off, Math.abs((q.wx - a.wx) * -dir.z + (q.wz - a.wz) * dir.x));   /* ห่างจากเส้นตรงของทางบิน (หน่วยโลก) */
      chMove += Math.hypot(q.cx - p.cx, q.cz - p.cz);
      sv.push(Math.hypot(q.px - p.px, q.py - p.py));
    }
    for (let i = 1; i < sv.length; i++) jerk.push(Math.abs(sv[i] - sv[i - 1]));
    const mean = v => v.reduce((s, x) => s + x, 0) / Math.max(1, v.length);
    /* แนว "ลึกเข้าจอ" (1,0,1)/√2: ทางบินไม่ขยับในแนวนี้เลยทั้งแบบเก่าและใหม่ ⇒ เลื่อนขยับแนวนี้ = ตามตัวเด็ก */
    const dep = o => (o.x + o.z) * Math.SQRT1_2;
    sum.childDepthMove = +dep({x: b.cx - a.cx, z: b.cz - a.cz}).toFixed(3);
    sum.sleighDepthMove = +dep({x: b.wx - a.wx, z: b.wz - a.wz}).toFixed(3);
    sum.childWalked = +chMove.toFixed(2);
    sum.maxOffPathWorld = +off.toFixed(3);
    sum.screenStepMean = +mean(sv).toFixed(2);
    sum.screenStepJerkMean = +mean(jerk).toFixed(2);
    sum.screenStepJerkMax = +Math.max(...jerk).toFixed(2);
    sum.screenStepMin = +Math.min(...sv).toFixed(2);
    sum.screenStepMax = +Math.max(...sv).toFixed(2);
  }
  fs.writeFileSync(path.join(OUT, 'fly-' + TAG + '.json'), JSON.stringify({sum, rows}, null, 1));
  console.log('FLY', TAG, JSON.stringify(sum));
});
