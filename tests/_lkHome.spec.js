/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส) — หน้าเลือกเด็ก/หน้าหมวด ช่วงลอยกระทง (กลางคืน + กลางวัน) */
const { test } = require('@playwright/test');
const path = require('path');
const OUT = process.env.LK_OUT || '/tmp';
for (const theme of ['night', 'day']) {
  test('home ' + theme, async ({ page }) => {
    test.setTimeout(120000);
    await page.addInitScript(() => {
      localStorage.setItem('p1quiz_children', JSON.stringify([{id:'a', name:'น้องมะลิ', emoji:'🦉', birthDate:'2019-06-01'},
                                                             {id:'b', name:'น้องภู', emoji:'🐯', birthDate:'2018-03-01'}]));
      localStorage.setItem('p1quiz_music', 'off');
    });
    await page.goto('/?fest=' + (process.env.LK_FEST || 'loykrathong'));
    await page.waitForTimeout(1500);
    if (theme === 'day') { await page.locator('#theme-toggle').click(); }
    await page.waitForTimeout(9000);
    await page.screenshot({path: path.join(OUT, 'home-' + theme + (process.env.LK_TAG || '') + '.png')});
  });
}
/* ฉากหลังตัวละครตอนกางแถวเด็ก (HouseCharView · hook `diorama`) */
test('home diorama', async ({ page }) => {
  test.setTimeout(150000);
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'a', name:'น้องมะลิ', emoji:'🦉', birthDate:'2019-06-01'}]));
    localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_house_a', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['loykrathong-2026'],
      char:{gender:1,hair:2,hairC:0,eyes:1,eyeC:0,shirt:5,bottom:0,shoes:0,pattern:20,hat:23}, decor:{in:[], out:[]}}));
  });
  await page.goto('/?fest=' + (process.env.LK_FEST || 'loykrathong'));
  await page.locator('#child-select-view .child-card').first().click({timeout: 60000});
  await page.waitForSelector('.h2-panel #h2-canvas', {timeout: 90000});
  await page.waitForTimeout(6000);
  await page.screenshot({path: path.join(OUT, 'home-diorama.png')});
});
