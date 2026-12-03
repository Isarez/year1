/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส) — ถ่ายหน้าแรก/ตัวนับถอยหลัง/หน้าหมวด ของทุกเทศกาลเทียบกัน
   เรียก: CMP_OUT=<โฟลเดอร์> npx playwright test --config=tools/pw-review.config.js tests/_festcmp.spec.js */
const { test } = require('@playwright/test');
const path = require('path');
const OUT = process.env.CMP_OUT || '/tmp';
const CASES = JSON.parse(process.env.CMP_CASES || JSON.stringify([
  ['hw', '?fest=halloween'], ['lk', '?fest=loykrathong'], ['xm', '?fest=xmas&phase=xmas'], ['ny', '?fest=xmas&phase=ny'],
  ['hw-soon', '?fest=soon:halloween'], ['lk-soon', '?fest=soon:loykrathong'], ['xm-soon', '?fest=soon:xmas'],
]));
const VIEWS = [[1280, 900, 'wide'], [820, 1180, 'tab']];
for (const [name, q] of CASES) for (const [w, h, vn] of VIEWS) {
  test(name + '-' + vn, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.addInitScript(() => {
      localStorage.setItem('p1quiz_children', JSON.stringify([{ id: 'cmp', name: 'น้องฟ้า', emoji: '🦉', birthDate: '2019-06-01' }, { id: 'cmp2', name: 'น้องต้น', emoji: '🐻', birthDate: '2018-02-01' }]));
      localStorage.setItem('p1quiz_music', 'off'); window.__TUT_OFF = true;
    });
    await page.goto('/' + q);
    await page.locator('#child-select-view .child-card').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: path.join(OUT, name + '-' + vn + '-home.png') });
    await page.waitForTimeout(1700);
    await page.screenshot({ path: path.join(OUT, name + '-' + vn + '-home2.png') });
  });
}
