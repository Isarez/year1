/* ============================================================
   🎄 เมืองช่วงคริสต์มาส รอบ 2 (ข้อ 60.11 ของ QUEST-DESIGN.md)

   กติกาที่ชุดนี้คุมไว้ (ห้ามย้อน):
     - เลื่อนซานต้าบิน "ในพิกัดโลก": วางเส้นทางครั้งเดียวตอนปล่อยรอบ แล้วไม่ตามตัวเด็ก/กล้องอีก
       (ผู้ใช้ติ 2026-12-03 "แซนต้ากระตุก ตำแหน่งเลื่อนตามจอเด็ก") · ขยับทีละเฟรมไม่กระโดด · สั่งบินซ้ำกลางทางไม่รีเซ็ต
     - ต้นไม้/พุ่ม/ดอกไม้ของฉากสลับเป็นแบบหน้าหนาวผ่าน `swap` — ทุกชนิดมีของแทน · merge ได้ (toon ทึบ ไม่มี userData)
       · ไม่ล้นช่องเกินของเดิม · ป่าไม่ขยับ (ช่องที่บล็อกในเมืองปกติยังบล็อกเหมือนเดิม)
     - พื้นหญ้าหน้าหนาว (`ground`) · ไม่แตะสีน้ำ (`water` เป็นงานของอีก branch)
   ============================================================ */
const { test, expect } = require('@playwright/test');
const { clickEnterHouse } = require('./helpers');

const CHILD = { id: 'xmw', name: 'หิมะ', emoji: '⛄', birthDate: '2018-06-01', grade: 'p2' };
const HKEY = 'p1quiz_house_' + CHILD.id;
const CHAR = { gender: 1, hair: 0, hairC: 0, eyes: 1, eyeC: 0, shirt: 5, bottom: 0, shoes: 0 };

async function house(page, q) {
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text());
    if (m.type() === 'warning' && /\[festival\]/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(([c, hkey, ch]) => {
    localStorage.setItem('p1quiz_children', JSON.stringify([c]));
    localStorage.setItem('p1quiz_active_child', c.id);
    window.__TUT_OFF = true;
    localStorage.setItem('p1quiz_music', 'off');
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(hkey, JSON.stringify({ v: 1, mapV: 4, tut: { skip: true }, festSeen: ['xmas-2026', 'xmas-2027'], char: ch, decor: { in: [], out: [] } }));
    }
  }, [CHILD, HKEY, CHAR]);
  for (let i = 0; i < 3; i++) {
    errs.length = 0;
    await page.goto('/' + q);
    const ok = await page.locator('#child-select-view .child-card').first()
      .waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
    if (ok) break;
  }
  await page.locator('#child-select-view .child-card').first().click();
  await clickEnterHouse(page);
  await page.waitForFunction(() => window.__houseDbg && window.__houseDbg.ready(), null, { timeout: 60000 });
  return errs;
}

test.describe('🎄 เมืองช่วงคริสต์มาส รอบ 2', () => {
  test.describe.configure({ timeout: 180000 });

  test('XT1 เลื่อนซานต้าบินในพิกัดโลก: ไม่ตามตัวเด็ก · ไม่กระโดด · สั่งซ้ำกลางทางไม่รีเซ็ต', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const D = window.__houseDbg, F = window.XmasFX;
      D.tp(40, 44); D.camSnap();
      F.sleigh(true);
      D.festAmbientStep(.5, .05);                    /* เริ่มรอบ = วางเส้นทางจากตำแหน่งเด็กตอนนี้ */
      const path = F.flyPath(), p1 = F.flyPos();
      /* เด็กวาร์ปไปไกล (เหมือนเดินเร็วมาก) — เลื่อนต้องบินต่อบนเส้นเดิม */
      D.tp(20, 33);
      const steps = [];
      let prev = F.flyPos();
      for (let i = 0; i < 40; i++) {
        D.festAmbientStep(.05, .05);
        const p = F.flyPos(); if (!p) break;
        steps.push(Math.hypot(p.x - prev.x, p.z - prev.z)); prev = p;
      }
      const p2 = F.flyPos(), path2 = F.flyPath();
      /* จุดบนเส้นตรงที่ u เดียวกัน (แกน x/z ไม่มีโค้ง) */
      const on = p => ({ x: path.x0 + (path.x1 - path.x0) * p.u, z: path.z0 + (path.z1 - path.z0) * p.u });
      const e1 = on(p1), e2 = on(p2);
      F.sleigh(true);                                /* สั่งซ้ำกลางทาง (หากวางครบ) */
      D.festAmbientStep(.05, .05);
      const p3 = F.flyPos();
      return { path, path2, d1: Math.hypot(p1.x - e1.x, p1.z - e1.z), d2: Math.hypot(p2.x - e2.x, p2.z - e2.z),
               u1: p1.u, u2: p2.u, u3: p3 && p3.u, maxStep: Math.max(...steps), minStep: Math.min(...steps),
               speed: path.len / path.dur };
    });
    expect(r.path, 'ต้องวางเส้นทางตอนปล่อยรอบ').toBeTruthy();
    expect(r.path2, 'เด็กวาร์ปแล้วเส้นทางต้องไม่เปลี่ยน').toEqual(r.path);
    expect(r.d1).toBeLessThan(1e-3);
    expect(r.d2, 'ตำแหน่งต้องอยู่บนเส้นทางเดิม ไม่ตามตัวเด็กที่วาร์ปไป').toBeLessThan(1e-3);
    expect(r.u2).toBeGreaterThan(r.u1);
    /* ความเร็วคงที่ ⇒ ระยะต่อก้าว (0.05 วิ) ≈ speed × 0.05 ทุกก้าว ไม่มีก้าวกระโดด */
    expect(r.maxStep).toBeLessThan(r.speed * .05 * 1.25);
    expect(r.minStep).toBeGreaterThan(r.speed * .05 * .75);
    expect(r.u3, 'สั่งบินซ้ำกลางทางต้องบินต่อ ไม่เริ่มใหม่ (ไม่วาร์ป)').toBeGreaterThan(r.u2);
    expect(errs).toEqual([]);
  });

  test('XT2 ต้นไม้/ดอกไม้/พื้นหน้าหนาว: swap ครบทุกชนิด · merge ได้ · ไม่ล้นช่อง · ป่าไม่ขยับ', async ({ page, browser }) => {
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await house(p2, '?fest=none');
    const base = await p2.evaluate(() => window.__houseDbg.grid().map(r => r.slice()));
    await ctx2.close();
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const H = window.HouseEvent, out = {};
      const cases = {
        pine: ['wild', {id: 'pine', x: 7, z: 9, col: 1, rot: 2}], tree: ['wild', {id: 'tree', x: 8, z: 9, col: 0, rot: 1, tall: true}],
        round: ['wild', {id: 'tree-round', x: 9, z: 9, col: 2, rot: 3, tall: true}], bush: ['wild', {id: 'bush', x: 10, z: 9, col: 0, rot: 0}],
        mush: ['wild', {id: 'mushroom', x: 11, z: 9, col: 0, rot: 1}], hedge: ['hedge', {x: 27, z: 44}], pot: ['pot', {x: 26, z: 47}],
        bed: ['bed', {x0: 43, x1: 44, z0: 21, z1: 22, i: 0}], field: ['field', {x: 40, z: 60, kind: 'field', opt: {base: 3, band: 1}}],
        sprig: ['sprig', {x: 31, z: 44, kind: 'sprig', opt: {base: 4, band: 2}}], flower: ['flower', {x: 5, z: 7, i: 3}],
        sun: ['sun', {x: 14, z: 40, kind: 'sun'}], path: ['path', {x: 40, z: 61, kind: 'path'}],
      };
      Object.keys(cases).forEach(n => {
        const [kind, rec] = cases[n];
        const g = H.call('swap', null, kind, rec);
        if (!g || !g.isObject3D) { out[n] = null; return; }
        let ud = 0, bad = 0, meshes = 0;
        g.updateMatrixWorld(true);
        g.traverse(o => {
          if (o !== g && Object.keys(o.userData || {}).length) ud++;
          if (o.isMesh) { meshes++; const m = o.material; if (!m || !m.isMeshToonMaterial || m.transparent || m.map) bad++; }
        });
        const bb = new window.THREE.Box3().setFromObject(g);
        out[n] = { meshes, ud, bad, w: Math.max(Math.abs(bb.min.x), Math.abs(bb.max.x), Math.abs(bb.min.z), Math.abs(bb.max.z)), h: bb.max.y };
      });
      out.ground = H.get('ground', null);
      out.grid = window.__houseDbg.grid().map(r => r.slice());
      out.nearIce = {};
      out.grid.forEach((row, z) => row.forEach((v, x) => {
        if ([[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dz]) => window.HouseWorld.isIce(x + dx, z + dz))) out.nearIce[x + ',' + z] = 1;
      }));
      return out;
    });
    ['pine', 'tree', 'round', 'bush', 'mush', 'hedge', 'pot', 'bed', 'field', 'sprig', 'flower', 'sun', 'path'].forEach(n => {
      expect(r[n], n + ' ต้องมีของแทนแบบหน้าหนาว').toBeTruthy();
      expect(r[n].ud, n + ' ห้ามตั้ง userData (merge ไม่ได้)').toBe(0);
      expect(r[n].bad, n + ' ต้องเป็น toon ทึบล้วน (merge เข้าก้อนฉาก ไม่เพิ่ม draw call)').toBe(0);
    });
    /* ไม่ล้นช่องเกินของเดิม (ระยะไกลสุดจากกลางช่องในแนวนอน · เพดาน ≈ ของเดิมของชนิดนั้น)
       ต้นไม้ใหญ่ ~.9 · พุ่ม .54 · แนวพุ่ม/ทางกลางทุ่ง ~.62 · ไร่ (ทานตะวันเดิม ~.65) · ดอกไม้ในช่อง ≤ ครึ่งช่อง · กระบะ 2×2 ≤ 1.0 */
    const LIM = {pine: .95, tree: .95, round: .95, bush: .6, mush: .45, hedge: .7, pot: .45, field: .56, sprig: .56, flower: .4, sun: .75, path: .7, bed: 1.0};
    Object.keys(LIM).forEach(n => expect(r[n].w, n + ' ล้นช่อง').toBeLessThan(LIM[n]));
    expect(r.ground && typeof r.ground.g1 === 'number' && typeof r.ground.g2 === 'number').toBe(true);
    expect(r.ground.water, 'สีน้ำเป็นงานของอีก branch — ห้ามตั้งที่นี่').toBeUndefined();
    /* ⚠ ช่องที่ปกติเป็น 3 เพราะ "ซอกตันถูกน้ำล้อม" (ขั้นปิดซอกตันใน buildOutGrid) จะเดินถึงได้เมื่อน้ำเป็นน้ำแข็ง (`waterIce` · ข้อ 60.10)
       ⇒ กลายเป็น 0 ได้โดยไม่มีต้นไม้ย้าย (เจอจริงที่ 30,18 ตอนรวม branch) — ยกเว้นเฉพาะช่องที่ติดน้ำแข็ง ช่องอื่นยังห้ามเปลี่ยน */
    const nearIce = r.nearIce || {};
    const moved = [];
    base.forEach((row, z) => row.forEach((v, x) => { if (v === 3 && r.grid[z][x] !== 3 && !nearIce[x + ',' + z]) moved.push(x + ',' + z); }));
    expect(moved, 'เทศกาลห้ามทำให้ต้นไม้/ของฉากเดิมย้ายที่').toEqual([]);
    expect(errs).toEqual([]);
  });

  /* ================= รอบ 3 (ข้อ 60.12 · ผู้ใช้ตัดสิน 2026-12-04) ================= */
  test('XT3 ชายหาด/สระหน้าหนาว (hook beach/pool) + หลังคาหิมะครึ่งบน', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=xmas');
    const r = await page.evaluate(() => {
      const H = window.HouseEvent, T = window.THREE, out = {};
      const audit = (g, skip) => {               /* ทุกชิ้นที่เทศกาลเติม: toon ทึบ · ไม่มี userData (merge ได้) */
        let ud = 0, bad = 0, n = 0;
        g.traverse(o => { if (skip && skip.has(o)) return;
          if (o !== g && Object.keys(o.userData || {}).length) ud++;
          if (o.isMesh) { n++; const m = o.material; if (!m || !m.isMeshToonMaterial || m.transparent || m.map) bad++; } });
        return {n, ud, bad};
      };
      const foot = g => { g.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(g);
        return {w: Math.max(Math.abs(bb.min.x), Math.abs(bb.max.x), Math.abs(bb.min.z), Math.abs(bb.max.z)), h: bb.max.y}; };
      /* ① ร่มหุบ (swap) — ชายหาด + ร่มโต๊ะริมสระ · ของอื่นไม่ swap (ใช้ของเดิม + dress) */
      const ub = H.call('swap', null, 'beach', {kind: 'umbrella', x: 40, z: 12, alt: true});
      const up = H.call('swap', null, 'pool', {kind: 'umbrella', x: 52, z: 55});
      out.ub = ub && ub.isObject3D ? Object.assign(audit(ub), foot(ub)) : null;
      out.up = up && up.isObject3D ? Object.assign(audit(up), foot(up)) : null;
      out.otherSwap = ['palm', 'chair', 'canoe', 'ring'].map(kd => H.call('swap', null, 'beach', {kind: kd, x: 41, z: 13, alt: false}));
      /* ② dress บนโครงแบบต้นมะพร้าว (ทางใบ = กลุ่มลูก · ใบ = ลูกกลมสีใบมะพร้าว) — หิมะเป็นลูกของใบ + ไฟพันต้น */
      const mk = (geo, col) => new T.Mesh(geo, new T.MeshToonMaterial({color: col}));
      const palm = new T.Group(), fr = new T.Group(); palm.add(fr);
      const leaf = mk(new T.SphereGeometry(.3, 8, 8), 0x6fbf73); leaf.position.set(.3, 2.3, 0); fr.add(leaf);
      palm.add(mk(new T.CylinderGeometry(.1, .15, 2.3, 8), 0xc4914f));
      const keep = new Set(); palm.traverse(o => keep.add(o));
      H.call('dress', null, 'beach', palm, {kind: 'palm', x: 41, z: 13, rot: 0, alt: false});
      out.palm = Object.assign(audit(palm, keep), {leafSnow: leaf.children.length});
      const chair = new T.Group(); chair.add(mk(new T.BoxGeometry(.58, .07, .6), 0xef8354));
      const keepC = new Set(); chair.traverse(o => keepC.add(o));
      H.call('dress', null, 'beach', chair, {kind: 'chair', x: 41, z: 13, rot: Math.PI});
      out.chair = audit(chair, keepC);
      /* ③ หลังคาจั่วจำลอง (สัน y 3 · ชายคา y 2.14 · กว้างฝั่งละ 1.4) — หิมะต้องคลุมแค่ราวครึ่งบน (ไม่ใช่เกือบทั้งหลัง) */
      const roof = new T.Group();
      const quad = (a, b, c, d) => { const p = [a, b, c, a, c, d].flat();
        const v = (i, j) => new T.Vector3(p[j * 3] - p[i * 3], p[j * 3 + 1] - p[i * 3 + 1], p[j * 3 + 2] - p[i * 3 + 2]);
        if (v(0, 1).cross(v(0, 2)).y < 0) { [p[3], p[6]] = [p[6], p[3]]; [p[4], p[7]] = [p[7], p[4]]; [p[5], p[8]] = [p[8], p[5]];
          [p[12], p[15]] = [p[15], p[12]]; [p[13], p[16]] = [p[16], p[13]]; [p[14], p[17]] = [p[17], p[14]]; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
      [1, -1].forEach(s => roof.add(new T.Mesh(quad([-1.5, 3, 0], [1.5, 3, 0], [1.5, 2.14, 1.4 * s], [-1.5, 2.14, 1.4 * s]),
        new T.MeshToonMaterial({color: 0xd84a3a}))));
      const wall = mk(new T.BoxGeometry(2.8, 2, 2.6), 0xfff3e0); wall.position.y = 1; roof.add(wall);
      const before = roof.children.length;
      H.call('dress', null, 'lot', roof, {id: 'xt3-roof', kind: 'shop', door: null});
      const snowC = new T.Color(0xf6fbff), ys = [];
      roof.children.slice(before).forEach(ch => ch.traverse(o => {
        if (!o.isMesh) return;
        const pa = o.geometry.attributes.position, ca = o.geometry.attributes.color, mc = o.material && o.material.color;
        for (let i = 0; i < pa.count; i++) {
          const c = ca ? [ca.getX(i), ca.getY(i), ca.getZ(i)] : [mc.r, mc.g, mc.b];
          if (Math.abs(c[0] - snowC.r) + Math.abs(c[1] - snowC.g) + Math.abs(c[2] - snowC.b) < .01) ys.push(pa.getY(i));
        }
      }));
      out.roof = {n: ys.length, minY: ys.length ? Math.min(...ys) : null};
      return out;
    });
    ['ub', 'up'].forEach(n => {
      expect(r[n], n + ' ร่มต้องหุบ (swap คืนของแทน)').toBeTruthy();
      expect(r[n].ud, n + ' ห้ามตั้ง userData').toBe(0);
      expect(r[n].bad, n + ' ต้องเป็น toon ทึบล้วน').toBe(0);
    });
    /* ร่มเดิมกางรัศมี .78 · ร่มหุบกว้าง ~.2 + หย่อมหิมะโรยบนทรายรอบโคน (แบนติดพื้น) ⇒ ทั้งชิ้นต้องไม่เกินร่มเดิม */
    expect(r.ub.w, 'ร่มหุบ (รวมหิมะโรยรอบโคน) ต้องไม่เกินร่มกางเดิม (.78)').toBeLessThan(.78);
    expect(r.ub.h, 'ร่มหุบต้องไม่สูงกว่าร่มเดิมมาก').toBeLessThan(1.5);
    expect(r.up.w).toBeLessThan(.6);
    expect(r.up.h).toBeLessThan(1.85);
    expect(r.otherSwap, 'ของชายหาดอื่นใช้ของเดิม (แต่งเพิ่มด้วย dress)').toEqual([null, null, null, null]);
    expect(r.palm.leafSnow, 'หิมะต้องเกาะใบมะพร้าว (เป็นลูกของใบ เอียงตามใบ)').toBeGreaterThan(0);
    expect(r.palm.n, 'ต้องมีไฟพันต้น/กองหิมะเพิ่ม').toBeGreaterThan(3);
    expect([r.palm.ud, r.palm.bad, r.chair.ud, r.chair.bad]).toEqual([0, 0, 0, 0]);
    expect(r.chair.n, 'เก้าอี้ผ้าใบต้องมีหิมะคลุม').toBeGreaterThan(1);
    /* หลังคา: ชายคา 2.14 → สัน 3 (สูง .86) · หิมะเริ่มสูงกว่าชายคา ≥ 30% (ของเดิมราว 10%) และยังมีหิมะจริง */
    expect(r.roof.n, 'หลังคาต้องยังมีหิมะ').toBeGreaterThan(20);
    expect((r.roof.minY - 2.14) / .86, 'หิมะคลุมแค่ราวครึ่งบน — ครึ่งล่างเห็นสีหลังคา').toBeGreaterThan(.3);
    expect(errs).toEqual([]);
  });

  test('XT4 ปีใหม่: เลื่อนบินเอง (ไม่ต้องหากวางครบ) · กลางคืนมีแสงรอบเลื่อน · คืนมืดลงจากเดิมแต่ไม่มืดจัด', async ({ page }) => {
    const errs = await house(page, '?fest=xmas&phase=ny');
    const r = await page.evaluate(() => {
      const D = window.__houseDbg, F = window.XmasFX;
      D.tp(40, 44); D.camSnap();
      let flew = false, glow = null;
      for (let i = 0; i < 40 && !flew; i++) { D.festAmbientStep(1, .05); if (F.flying()) { flew = true; glow = (F.flyPos() || {}).glow; } }
      const L = (window.HouseEvent.get('light', null) || {}).night || {};
      return {flew, glow, night: document.body.classList.contains('night-mode'), hi: L.hi, di: L.di, path: !!F.flyPath()};
    });
    expect(r.night).toBe(true);
    expect(r.flew, 'ช่วงปีใหม่เลื่อนต้องบินผ่านเองภายใน ~40 วิ (ไม่ต้องหากวางครบ)').toBe(true);
    expect(r.path, 'ยังวางเส้นทางในพิกัดโลกเหมือนเดิม (XT1)').toBe(true);
    expect(r.glow, 'กลางคืนต้องมีแสงนุ่มรอบเลื่อน').toBe(true);
    /* แสงคืนปีใหม่: มืดลงจากของเดิม (hi .47 · di .36) แต่ไม่ต่ำจนมืดจัด */
    expect(r.hi).toBeLessThan(.47); expect(r.di).toBeLessThan(.36);
    expect(r.hi).toBeGreaterThanOrEqual(.4); expect(r.di).toBeGreaterThanOrEqual(.28);
    expect(errs).toEqual([]);
  });
});
