/* 🛠️ สคริปต์รีวิวด้วยตา (ไม่ใช่เทส) — แผ่นรวมโมเดล 3D + ไอคอนของลอยกระทง */
const { test } = require('@playwright/test');
const path = require('path');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.LK_OUT || '/tmp';
test('lk sheet', async ({ page }) => {
  test.setTimeout(170000);

  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'s', name:'s', emoji:'🦉', birthDate:'2018-06-01'}]));
    localStorage.setItem('p1quiz_active_child', 's'); window.__TUT_OFF = true; localStorage.setItem('p1quiz_music', 'off');
    localStorage.setItem('p1quiz_house_s', JSON.stringify({v:1, mapV:4, tut:{skip:true}, festSeen:['loykrathong-2026'],
      char:{gender:0,hair:0,hairC:0,eyes:1,eyeC:0,shirt:5,bottom:0,shoes:0}, decor:{in:[], out:[]}}));
  });
  await page.goto('/?fest=loykrathong');
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, {timeout: 90000});
  const ids = JSON.parse(process.env.LK_IDS || 'null');
  await page.evaluate((ids) => {
    const T = window.THREE, cv = document.createElement('canvas'); cv.width = cv.height = 240;
    const rd = new T.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: true}); rd.setSize(240, 240, false);
    const sc = new T.Scene(); sc.background = new T.Color(0xdff1fb);
    sc.add(new T.HemisphereLight(0xfff6e0, 0xcde8b0, .62)); const dl = new T.DirectionalLight(0xffffff, .68); dl.position.set(3, 6, 5); sc.add(dl);
    const cam = new T.PerspectiveCamera(30, 1, .01, 100);
    const shot = id => {
      const g = window.HouseFestKit.buildFurn(id); if(!g) return '';
      sc.add(g); const bb = new T.Box3().setFromObject(g), c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3());
      const r = Math.max(s.x, s.y, s.z) * 1.15;
      cam.position.set(c.x + r * 1.6, c.y + r * 1.25, c.z + r * 1.6); cam.lookAt(c);
      rd.render(sc, cam); const u = cv.toDataURL(); sc.remove(g); return u;
    };
    const all = window.HouseFestKit.furnItems().filter(f => /^lk-/.test(f.id)).map(f => f.id);
    const list = ids || all.filter((id, i) => !/^lk-kt-/.test(id) || i % 3 === 0 || /leaf-pink/.test(id));
    const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;background:#FFF8EC;z-index:99999;display:flex;flex-wrap:wrap;gap:4px;padding:4px;align-content:flex-start;overflow:auto';
    list.forEach(id => { const d = document.createElement('div'); d.style.cssText = 'width:150px;font:700 10px sans-serif;text-align:center';
      const im = document.createElement('img'); im.src = shot(id); im.style.cssText = 'width:150px;height:150px'; d.appendChild(im);
      const ic = document.createElement('div'); ic.innerHTML = window.HouseIcons.html('furn-' + id, 56) || '(no icon)'; d.appendChild(ic);
      d.appendChild(document.createTextNode(id.replace('lk-kt-', ''))); w.appendChild(d); });
    /* ไอคอนชุดแต่งตัว */
    const K = window.HouseFestKit;
    [['pattern', 20], ['pattern', 21], ['pattern', 22], ['hat', 22], ['hat', 23], ['hat', 24], ['hold', 21], ['hold', 22], ['hold', 23], ['hold', 24]].forEach(([r, i]) => {
      const d = document.createElement('div'); d.style.cssText = 'width:110px;font:700 10px sans-serif;text-align:center;background:#fff;border-radius:10px';
      d.innerHTML = '<div style="display:flex;justify-content:center">' + K.outfitIcon(r, i).replace('<svg', '<svg width="48" height="48"')
        + (r === 'pattern' && typeof window.__houseDbg.outfitIconG === 'function' ? window.__houseDbg.outfitIconG(r, i) : '') + '</div>' + r + ' ' + i;
      w.appendChild(d); });
    document.body.appendChild(w);
  }, ids);
  await page.waitForTimeout(500);
  await page.screenshot({path: path.join(OUT, process.env.LK_NAME || 'sheet') + '.png'});
});
