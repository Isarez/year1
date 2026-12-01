/* config สำหรับ "สคริปต์รีวิวด้วยตา" (tests/_*.spec.js) — ชุดเทสหลักข้ามไฟล์ขึ้นต้นด้วย _ (testIgnore)
   เรียก: XM_OUT=/tmp/xm npx playwright test --config=tools/pw-review.config.js tests/_xmshot.spec.js
   ⚠ ใช้พอร์ต 8899 ตัวเดียวกับชุดเทสหลัก — อย่ารันพร้อมชุดเทสหลัก/worktree อื่นที่ใช้พอร์ตเดียวกัน */
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
module.exports = defineConfig({
  testDir: path.join(__dirname, '..', 'tests'),
  testMatch: /_.*\.spec\.js$/,
  timeout: 300_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:8899', viewport: { width: 1280, height: 900 } },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } }],
  webServer: { command: 'python3 -m http.server 8899', cwd: path.join(__dirname, '..'), url: 'http://127.0.0.1:8899/version',
               reuseExistingServer: true, timeout: 30_000 },
});
