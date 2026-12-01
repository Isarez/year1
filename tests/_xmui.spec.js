/* 🛠️ สคริปต์รีวิวด้วยตา — ถ่ายหน้าจอกิจกรรมคริสต์มาส (welcome · เมนูซานต้า · ของขวัญ · ต้นไม้ · ปั้น/แต่งตุ๊กตาหิมะ · แผงกิจกรรม · แลกของ)
   เรียก: XM_OUT=<โฟลเดอร์> npx playwright test --config=<config ที่ไม่ ignore ไฟล์ _> tests/_xmui.spec.js */
const { test } = require('@playwright/test');
const path = require('path');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.XM_OUT || '/tmp';
test('xm ui', async ({ page }) => {
  test.setTimeout(280000);
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'xm', name:'หิมะ', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 'xm');
    window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
      localStorage.setItem('p1quiz_house_xm', JSON.stringify({v:1, mapV:4, tut:{skip:true},
        char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:0,bottom:0,shoes:0}, decor:{in:[], out:[]}})); }
  });
  for (let i = 0; i < 3; i++) { await page.goto('/?fest=xmas&phase=xmas');
    if (await page.locator('#child-select-view .child-card').first().waitFor({timeout: 20000}).then(()=>true).catch(()=>false)) break; }
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 120000});
  await page.waitForTimeout(3000);
  const snap = async n => { await page.waitForTimeout(900); await page.screenshot({path: path.join(OUT, 'ui-' + n + '.png')}); };
  /* welcome popup (festSeen not set) */
  await snap('welcome');
  await page.evaluate(() => window.HouseFestUI.close());
  await page.evaluate(() => window.__houseDbg.tp(22, 42));
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const n = window.__houseDbg.npcDef ? null : null; window.HouseQuestUI && window.HouseQuestUI.talk && window.HouseQuestUI.talk('fest-santa'); });
  await snap('santa-menu');
  await page.evaluate(() => window.HouseQuestUI && window.HouseQuestUI.close && window.HouseQuestUI.close());
  await page.evaluate(() => window.XmasPlay._t.openGift()); await snap('gift');
  await page.evaluate(() => window.XmasPlay._t.openTree()); await snap('tree');
  await page.evaluate(() => window.XmasPlay._t.openBuild()); await snap('build');
  for (let i = 0; i < 3; i++) { await page.locator('#xmp-modal .hfe-go').click(); await page.waitForTimeout(300); }
  await snap('built');
  for (let i = 0; i < 6; i++) await page.evaluate(() => window.HouseEvent.call('questDone', null, {npc:'fest-elf', mech:'quiz', stars:3, redo:false}));
  await page.evaluate(() => window.XmasPlay._t.openDress()); await snap('dress');
  await page.evaluate(() => window.XmasPlay._t.close());
  await page.evaluate(() => window.__houseDbg.tp(19, 37));
  await page.waitForTimeout(2500);
  await snap('snowman-home');
  await page.evaluate(() => window.HousePlay.open()); await snap('panel');
  await page.evaluate(() => window.HousePlay.close());
  await page.evaluate(() => window.HouseFestUI.openExchange()); await snap('exchange');
});
