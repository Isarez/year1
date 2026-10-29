const { test } = require('@playwright/test');
const { clickEnterHouse } = require('./helpers');
const OUT = process.env.SHOT + '/' + (process.env.CH_OUT || 'chars') + '.png';
const LIST = JSON.parse(process.env.CH_LIST || '[]');
test('charsheet', async ({ page }) => {
  test.setTimeout(300000);
  await page.addInitScript(() => {
    localStorage.setItem('p1quiz_children', JSON.stringify([{id:'c',name:'c',emoji:'🎃',birthDate:'2018-06-01',grade:'p3'}]));
    localStorage.setItem('p1quiz_active_child','c'); window.__TUT_OFF=true; localStorage.setItem('p1quiz_music','off');
    localStorage.setItem('p1quiz_house_c', JSON.stringify({v:1,mapV:4,tut:{skip:true},festSeen:{'halloween-2026':1},char:{gender:0,hair:0,hairC:0,eyes:1,eyeC:0,shirt:5,bottom:0,shoes:0},decor:{in:[],out:[]}}));
  });
  await page.goto('/?fest=' + (process.env.CH_FEST || 'halloween'));
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, { timeout: 60000 });
  await page.evaluate(() => {
    const T = window.THREE, cv = document.createElement('canvas'); cv.width = cv.height = 300;
    const rd = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); rd.setSize(300, 300, false);
    const sc = new T.Scene(); sc.background = new T.Color(0xfff8ec);
    sc.add(new T.AmbientLight(0xffffff, .85)); const dl = new T.DirectionalLight(0xffffff, .75); dl.position.set(4, 8, 6); sc.add(dl);
    const grid = new T.GridHelper(4, 8, 0xd8c8a8, 0xe8dcc4); sc.add(grid);
    const cam = new T.PerspectiveCamera(30, 1, .01, 100);
    window.__chShot = (cfg, ang, head, it) => {
      const g = it && it.owl ? window.__houseDbg.buildOwlModel() : it && it.pet ? window.__houseDbg.buildPetAt(it.pet, it.col || 0, {collar: it.collar, dirty:false})
                             : window.__houseDbg.buildChar(Object.assign(window.__houseDbg.defaultChar(), cfg)); sc.add(g);
      const bb = new T.Box3().setFromObject(g), c = bb.getCenter(new T.Vector3());
      const tgt = head ? new T.Vector3(0, bb.max.y - .4, 0) : c, r = it && it.owl ? 1.0 : it && it.pet ? .55 : head ? 1.05 : 1.6;
      cam.position.set(tgt.x + Math.sin(ang) * r * 2.6, tgt.y + r * .5, tgt.z + Math.cos(ang) * r * 2.6); cam.lookAt(tgt);
      rd.render(sc, cam); const u = cv.toDataURL(); sc.remove(g); return u;
    };
  });
  await page.evaluate(list => {
    const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;background:#FFF8EC;z-index:99999;display:flex;flex-wrap:wrap;gap:6px;padding:6px;align-content:flex-start';
    list.forEach(it => { const d = document.createElement('div'); d.style.cssText = 'width:200px;font:700 12px sans-serif;text-align:center';
      const im = document.createElement('img'); im.src = window.__chShot(it.cfg || {}, it.ang == null ? .5 : it.ang, it.head, it); im.style.cssText = 'width:200px;height:200px';
      d.appendChild(im); d.appendChild(document.createTextNode(it.label)); w.appendChild(d); });
    document.body.appendChild(w);
  }, LIST);
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT });
});
