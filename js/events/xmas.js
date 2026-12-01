/* ================= 🎄 เทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 ของ QUEST-DESIGN.md) =================
   ช่วงวัน: 16 ธ.ค. – 31 ม.ค. ทุกปี (ตั้งที่ js/shared/festivals.js) · แบ่ง 3 ช่วงด้วย `OwlFestival.phase('xmas')`
     xmas   16–26 ธ.ค.   คริสต์มาส · **กลางวัน** · หิมะตก · ต้นคริสต์มาส · ซานต้า
     ny     27 ธ.ค.–5 ม.ค. ปีใหม่ · **กลางคืน** · พลุในเมือง · ซุ้มปีใหม่ที่ประตูรั้ว
     winter 6–31 ม.ค.    หน้าหนาว · กลางวัน · หิมะตก (ของประดับคริสต์มาสยังอยู่ — ซานต้ายังเปิดแลกของจนจบเทศกาล)

   🔒 ผู้ใช้สั่ง 2026-11-30:
     • **สีพื้นเมืองเดิม** (ไม่ย้อมหญ้า/ไม่มีม่าน) · หิมะตก **เฉพาะรอบจอที่เด็กมองอยู่** · เติมกองหิมะตามขอบทาง/ยอดต้นไม้/เสาไฟ
     • มีซานต้า + กวาง · เงินเทศกาล = 🍬 **แคนดี้เคน** (เปลี่ยนจากคุกกี้ตามคำสั่ง)
     • กิจกรรม: ปฏิทินของขวัญรายวัน · ช่วยซานต้าส่งของขวัญ · พลุ + นับถอยหลัง · ตุ๊กตาหิมะ (ปั้นตัวเดียว ได้ของแต่งจากเควสต์วันละ 1-2)
       · ตามหากวางที่หลงทาง · ประดับต้นคริสต์มาสกลางเมือง · ปาหิมะใส่เป้า · บ่อน้ำกลายเป็นลานสเก็ต
       (หน้าจอกิจกรรมอยู่ไฟล์คู่กัน js/events/xmas-play.js — ไฟล์นี้เก็บโลก 3D + ข้อความ)

   ไฟล์นี้เก็บเฉพาะ "บรรยากาศชั่วคราว" — ไม่มีไฟล์นี้ เมืองต้องเป็นปกติทุกอย่าง
   ⚠ **ของที่เด็กเป็นเจ้าของได้ห้ามอยู่ที่นี่** (ตุ๊กตาหิมะ · ของแลก · ชุด · กวางเรนเดียร์) — อยู่ไฟล์หลักถาวร ติด `ev:'xmas'`
   ⚠ ทุกฟังก์ชันถูกเรียกผ่าน HouseEvent.call (try/catch) — พังแล้วเมืองต้องเปิดได้ปกติ
   ⚠ ของที่สร้างเพื่อ merge (ของประดับ · ชุดชาวบ้าน) **ห้ามตั้ง userData**
   ⚠ ห้าม PointLight — ไฟประดับเรืองแสงด้วยวัสดุไม่รับแสง · ของที่ขยับได้ (หิมะ/พลุ/ลูกบอลบนต้น/เลื่อนบิน) เป็น InstancedMesh
   🔒 ธีมเด็ก 5 ขวบ: สีสดใส ยิ้มแย้ม · พลุเป็นดอกไม้ไฟสีสวย ไม่มีเสียงระเบิดดัง/ประทัด */
(function(){
  if(!window.HouseEvent) return;

  const F = window.OwlFestival;
  const PH = (F && F.phase) ? (F.phase('xmas') || 'xmas') : 'xmas';
  const NY = PH === 'ny';
  /* ปีใหม่ที่กำลังจะมา/เพิ่งมา (27–31 ธ.ค. = ปีหน้า · 1–5 ม.ค. = ปีนี้) */
  const NOW = new Date();
  const NEWYEAR = NOW.getMonth() === 11 ? NOW.getFullYear() + 1 : NOW.getFullYear();

  const RED = 0xe23d3a, RED2 = 0xb92f2a, GRN = 0x2f9e5b, GRN2 = 0x23794a, GRN3 = 0x45b66f, GOLD = 0xf4c542,
        SNOW = 0xf6fbff, SNOW2 = 0xe2eef8, WOOD = 0x8d5a3a, WHITE = 0xffffff, ORG = 0xff8a2a, COAL = 0x2f2f38,
        BLUE = 0x4aa3df, SACK = 0xa8774a, BROWN = 0x9a6a42, BROWN2 = 0x7a4f30, TAN = 0xe9c9a0, ANTLER = 0xc9a26b;
  const LIGHTS = [0xff5a5a, 0xffd23f, 0x5ad1ff, 0x7ee36b, 0xff8fd8];
  const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;
  const glowCache = {};
  function glow(k, c){ return glowCache[c] || (glowCache[c] = new k.THREE.MeshBasicMaterial({color:c})); }
  const hex = c => '#' + ('000000' + (c >>> 0).toString(16)).slice(-6);

  /* ================= ชิ้นส่วนร่วม ================= */
  /* 🎄 ต้นสนหิมะ — ชั้นใบ 3-4 ชั้น ขอบล่างแต่ละชั้นมี "ขอบหิมะ" สีขาว + หิมะบนยอด
     o = {tiers:[[r,h,y0],…], trunk:h, lights:n, star:bool, ballN:n} · คืนตำแหน่งยอด */
  function pine(k, g, x, y, z, s, o){
    o = o || {};
    const t = new k.THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s); g.add(t);
    const th = o.trunk || .3;
    const tr = k.cyl(.07, .09, th, WOOD, 6); tr.position.y = th / 2; t.add(tr);
    const tiers = o.tiers || [[.5, .6, th], [.4, .5, th + .32], [.28, .42, th + .6]];
    tiers.forEach(([r, h, y0], i)=>{
      const c = k.cone(r, h, i % 2 ? GRN2 : GRN, 10); c.position.y = y0 + h / 2; t.add(c);
      /* ขอบหิมะใต้ชั้น (กรวยตัดเตี้ยๆ สีขาว) — เห็นเป็น "หิมะเกาะปลายกิ่ง" จากมุมกล้อง iso */
      const rim = k.cyl(r * .82, r * 1.02, h * .12, SNOW, 10); rim.position.y = y0 + h * .06; t.add(rim);
    });
    const [rt, ht, yt] = tiers[tiers.length - 1];
    const tip = k.cone(rt * .34, ht * .3, SNOW, 8); tip.position.y = yt + ht - ht * .15; t.add(tip);
    /* ไฟประดับ (เรืองแสงด้วยวัสดุ ไม่มี PointLight) */
    const nL = o.lights | 0;
    for(let i = 0; i < nL; i++){
      const ti = tiers[i % tiers.length], f = .25 + ((i * 7) % 5) / 10;
      const a = i * 2.4 + (o.ph || 0), r = ti[0] * (1 - f) + .02;
      const b = k.sphere(.035, LIGHTS[i % LIGHTS.length], 6); b.material = glow(k, LIGHTS[i % LIGHTS.length]);
      b.position.set(Math.cos(a) * r, ti[2] + ti[1] * f, Math.sin(a) * r); t.add(b);
    }
    const nB = o.ballN | 0;
    for(let i = 0; i < nB; i++){
      const ti = tiers[(i + 1) % tiers.length], f = .18 + ((i * 3) % 4) / 10;
      const a = i * 1.9 + 1, r = ti[0] * (1 - f) + .03;
      const b = k.sphere(.05, [RED, GOLD, BLUE][i % 3], 8); b.position.set(Math.cos(a) * r, ti[2] + ti[1] * f, Math.sin(a) * r); t.add(b);
    }
    if(o.star) star(k, t, 0, yt + ht + .06, 0, .13);
    return t;
  }
  /* ⭐ ดาวทอง 5 แฉก (เรืองแสง) หันหน้าเข้ากล้อง (+x,+z) */
  let _starGeo = null;
  function starGeo(k){
    if(_starGeo) return _starGeo;
    const sh = new k.THREE.Shape();
    for(let i = 0; i < 10; i++){ const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1;
      if(i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    sh.closePath();
    _starGeo = new k.THREE.ExtrudeGeometry(sh, {depth:.25, bevelEnabled:false});
    _starGeo.translate(0, 0, -.125);
    return _starGeo;
  }
  function star(k, g, x, y, z, s){
    const m = new k.THREE.Mesh(starGeo(k), glow(k, 0xffd23f));
    m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = Math.PI / 4; g.add(m);
    return m;
  }
  /* 🎁 กล่องของขวัญ + ริบบิ้นไขว้ + โบว์ */
  function gift(k, g, w, h, d, col, rib, x, y, z, ry){
    const b = new k.THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry || 0; g.add(b);
    const bx = k.box(w, h, d, col, .02); bx.position.y = h / 2; b.add(bx);
    const r1 = k.box(w + .012, h + .012, Math.max(.03, d * .18), rib, .004); r1.position.y = h / 2; b.add(r1);
    const r2 = k.box(Math.max(.03, w * .18), h + .012, d + .012, rib, .004); r2.position.y = h / 2; b.add(r2);
    const bs = Math.min(w, d) * .2;
    [-1, 1].forEach(sd=>{ const bw = k.sphere(bs, rib, 6); bw.scale.set(1.3, .75, .8); bw.position.set(sd * bs * 1.1, h + bs * .5, 0); b.add(bw); });
    return b;
  }
  /* 🍬 แคนดี้เคน (เสาลูกอมลายแดง-ขาว ปลายงอ) */
  function cane(k, g, x, y, z, s, ry){
    const c = new k.THREE.Group(); c.position.set(x, y, z); c.scale.setScalar(s); c.rotation.y = ry || 0; g.add(c);
    const n = 8, H = 1.0;
    for(let i = 0; i < n; i++){ const p = k.cyl(.05, .05, H / n + .002, i % 2 ? WHITE : RED, 8); p.position.y = (i + .5) * H / n; c.add(p); }
    /* ปลายงอ 3 ท่อนสลับสี (TorusGeometry ครึ่งวง: เริ่มที่ +x วนขึ้นไปจบที่ -x = ต่อกับยอดเสา) */
    for(let i = 0; i < 3; i++){
      const arc = new k.THREE.Mesh(new k.THREE.TorusGeometry(.14, .05, 6, 5, Math.PI / 3), k.mat(i % 2 ? WHITE : RED));
      arc.position.set(.14, H, 0); arc.rotation.z = i * Math.PI / 3; c.add(arc);
    }
    return c;
  }
  /* ⛄ ตุ๊กตาหิมะประดับ (ของฉาก ไม่ใช่ตัวของเด็ก) */
  function snowman(k, g, x, z, s, hatC, scarfC, ry){
    const m = new k.THREE.Group(); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry || 0; g.add(m);
    const b1 = k.sphere(.3, SNOW, 12); b1.scale.y = .92; b1.position.y = .27; m.add(b1);
    const b2 = k.sphere(.22, SNOW, 12); b2.position.y = .66; m.add(b2);
    const hd = k.sphere(.16, SNOW, 12); hd.position.y = .96; m.add(hd);
    [-1, 1].forEach(sd=>{ const e = k.sphere(.026, COAL, 6); e.position.set(sd * .055, 1.0, .145); m.add(e); });
    const no = k.cone(.03, .15, ORG, 6); no.rotation.x = Math.PI / 2; no.position.set(0, .96, .22); m.add(no);
    [-2, -1, 0, 1, 2].forEach(i=>{ const d = k.sphere(.014, COAL, 4); d.position.set(i * .03, .9 - Math.abs(i) * -.006 - (2 - Math.abs(i)) * .008, .15); m.add(d); });
    [.6, .72].forEach(y=>{ const bt = k.sphere(.025, COAL, 6); bt.position.set(0, y, .215); m.add(bt); });
    const sc = k.torus(.15, .045, scarfC, 10); sc.rotation.x = Math.PI / 2; sc.position.y = .83; m.add(sc);
    const tl = k.box(.08, .22, .03, scarfC, .01); tl.position.set(.08, .73, .17); tl.rotation.z = .2; m.add(tl);
    [-1, 1].forEach(sd=>{ const a = k.cyl(.012, .016, .32, WOOD, 4); a.position.set(sd * .3, .74, 0); a.rotation.z = sd * -1.0; m.add(a); });
    if(hatC === 'santa'){
      const band = k.cyl(.16, .17, .05, WHITE, 10); band.position.y = 1.08; m.add(band);
      const cn = k.cone(.15, .24, RED, 10); cn.position.set(.02, 1.22, 0); cn.rotation.z = -.35; m.add(cn);
      const pp = k.sphere(.04, WHITE, 6); pp.position.set(.1, 1.31, 0); m.add(pp);
    }else{
      const br = k.cyl(.19, .19, .025, hatC, 12); br.position.y = 1.08; m.add(br);
      const top = k.cyl(.12, .12, .19, hatC, 12); top.position.y = 1.18; m.add(top);
      const bd = k.cyl(.122, .122, .04, RED, 12); bd.position.y = 1.11; m.add(bd);
    }
    return m;
  }
  /* 🛷 เลื่อนซานต้า (หัวไปทาง +x) — ใช้ทั้งของประดับหน้าซุ้มซานต้า และเลื่อนที่บินข้ามฟ้า */
  function sleigh(k, g, s){
    const t = new k.THREE.Group(); t.scale.setScalar(s || 1); g.add(t);
    const body = k.box(.9, .3, .6, RED, .1); body.position.set(0, .4, 0); t.add(body);
    const back = k.box(.18, .44, .6, RED, .08); back.position.set(-.4, .64, 0); t.add(back);
    const nose = new k.THREE.Mesh(new k.THREE.TorusGeometry(.16, .07, 6, 10, Math.PI), k.mat(RED));
    nose.rotation.x = Math.PI / 2; nose.rotation.z = -Math.PI / 2; nose.position.set(.45, .44, 0); t.add(nose);
    const trim = k.box(.92, .045, .62, GOLD, .01); trim.position.set(0, .56, 0); t.add(trim);
    const seat = k.box(.42, .07, .54, GRN, .03); seat.position.set(-.12, .58, 0); t.add(seat);
    [-1, 1].forEach(sd=>{
      const rn = k.box(1.1, .04, .045, GOLD, .015); rn.position.set(0, .07, .25 * sd); t.add(rn);
      const curl = new k.THREE.Mesh(new k.THREE.TorusGeometry(.1, .025, 5, 8, Math.PI), k.mat(GOLD));
      curl.rotation.z = -Math.PI / 2; curl.position.set(.55, .17, .25 * sd); t.add(curl);
      [-.3, .25].forEach(xx=>{ const st = k.cyl(.02, .02, .2, GOLD, 5); st.position.set(xx, .17, .25 * sd); t.add(st); });
    });
    /* ถุงของขวัญ + กล่องโผล่ */
    const sk = k.sphere(.24, SACK, 10); sk.scale.set(1, 1.05, 1.1); sk.position.set(-.18, .78, 0); t.add(sk);
    const tie = k.torus(.08, .025, 0xd9b27c, 8); tie.rotation.x = Math.PI / 2; tie.position.set(-.18, 1.02, 0); t.add(tie);
    gift(k, t, .16, .14, .16, BLUE, GOLD, .08, .58, -.12, .4);
    gift(k, t, .14, .12, .14, GRN3, RED, .14, .58, .14, -.3);
    return t;
  }
  /* 🦌 กวางเรนเดียร์การ์ตูน (หัวไปทาง +z = หน้าหันเข้ากล้อง) — ตัวเล็กหัวโต ตาโตมีประกาย แก้มชมพู
     o = {nose:สี, glowNose:bool, scarf:สี|0, bell:bool, coat:สี} · ใช้กับกวางรูดอล์ฟ (NPC) · กวางที่หลงทาง (ซ่อนแอบ) · เลื่อนบิน */
  function reindeer(k, g, o){
    o = o || {};
    const C1 = o.coat || BROWN, C2 = BROWN2, BELLY = TAN;
    const r = new k.THREE.Group(); g.add(r);
    const body = k.box(.34, .3, .56, C1, .12); body.position.set(0, .5, 0); r.add(body);
    const bel = k.box(.26, .1, .44, BELLY, .04); bel.position.set(0, .37, 0); r.add(bel);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz])=>{
      const lg = k.cyl(.045, .04, .34, C2, 6); lg.position.set(.1 * sx, .19, .18 * sz); r.add(lg);
      const hf = k.cyl(.052, .052, .05, COAL, 6); hf.position.set(.1 * sx, .025, .18 * sz); r.add(hf);
    });
    const tail = k.sphere(.06, WHITE, 6); tail.position.set(0, .6, -.3); r.add(tail);
    const nk = k.box(.14, .3, .14, C1, .05); nk.position.set(0, .74, .2); nk.rotation.x = .35; r.add(nk);
    const hd = new k.THREE.Group(); hd.position.set(0, .94, .28); r.add(hd);
    const head = k.box(.3, .26, .26, C1, .11); hd.add(head);
    const muz = k.box(.2, .13, .14, BELLY, .06); muz.position.set(0, -.06, .14); hd.add(muz);
    const nose = k.sphere(.055, o.nose || COAL, 8); nose.position.set(0, -.03, .22); hd.add(nose);
    if(o.glowNose){ nose.material = glow(k, 0xff4a4a);
      const halo = k.sphere(.09, 0xff7a7a, 8); halo.material = new k.THREE.MeshBasicMaterial({color:0xff6a6a, transparent:true, opacity:.28, depthWrite:false});
      halo.position.copy(nose.position); hd.add(halo); }
    [-1, 1].forEach(sd=>{
      const ew = k.sphere(.05, WHITE, 8); ew.scale.z = .5; ew.position.set(.07 * sd, .04, .13); hd.add(ew);
      const ep = k.sphere(.032, 0x2a2030, 8); ep.scale.z = .5; ep.position.set(.07 * sd, .035, .15); hd.add(ep);
      const sp = k.sphere(.011, WHITE, 4); sp.position.set(.07 * sd + .012, .05, .165); hd.add(sp);
      const ck = k.sphere(.03, 0xffa8c0, 6); ck.scale.z = .35; ck.position.set(.12 * sd, -.05, .12); hd.add(ck);
      const ear = k.sphere(.06, C1, 6); ear.scale.set(1.5, .55, .7); ear.position.set(.18 * sd, .08, -.02); ear.rotation.z = -.4 * sd; hd.add(ear);
      /* เขากวาง: ก้านหลัก + กิ่ง 2 กิ่ง (ทรงมน ไม่แหลมคม) */
      const ab = new k.THREE.Group(); ab.position.set(.08 * sd, .13, -.04); ab.rotation.z = -.35 * sd; hd.add(ab);
      const a1 = k.cyl(.022, .028, .24, ANTLER, 5); a1.position.y = .12; ab.add(a1);
      const a2 = k.cyl(.018, .02, .12, ANTLER, 5); a2.position.set(.05 * sd, .14, .02); a2.rotation.z = -.9 * sd; ab.add(a2);
      const a3 = k.cyl(.016, .018, .1, ANTLER, 5); a3.position.set(-.03 * sd, .2, 0); a3.rotation.z = .7 * sd; ab.add(a3);
      [[0, .25, 0], [.1 * sd, .18, .02], [-.07 * sd, .24, 0]].forEach(([ax, ay, az])=>{ const tp = k.sphere(.022, ANTLER, 5); tp.position.set(ax, ay, az); ab.add(tp); });
    });
    if(o.scarf){
      const sc = k.torus(.1, .04, o.scarf, 8); sc.rotation.x = Math.PI / 2 + .35; sc.position.set(0, .82, .2); r.add(sc);
      const tl = k.box(.07, .16, .03, o.scarf, .01); tl.position.set(.06, .72, .3); tl.rotation.z = .25; r.add(tl);
    }
    if(o.bell){
      const col = k.torus(.1, .025, RED, 8); col.rotation.x = Math.PI / 2 + .35; col.position.set(0, .8, .2); r.add(col);
      const bl = k.sphere(.045, GOLD, 8); bl.position.set(0, .72, .31); r.add(bl);
    }
    return r;
  }
  /* 🔢 ตัวเลขแบบ 7 ส่วน (ป้ายปีใหม่บนซุ้ม) — ทำจากกล่องล้วน ⇒ merge ได้ */
  const SEG = {0:'abcdef', 1:'bc', 2:'abged', 3:'abgcd', 4:'fgbc', 5:'afgcd', 6:'afgedc', 7:'abc', 8:'abcdefg', 9:'abcdfg'};
  function digit(k, g, n, x, y, z, s, col){
    const d = new k.THREE.Group(); d.position.set(x, y, z); d.scale.setScalar(s); g.add(d);
    const L = .5, W = .1;
    const P = {a:[0, L, 1], b:[L / 2, L / 2, 0], c:[L / 2, -L / 2, 0], d:[0, -L, 1], e:[-L / 2, -L / 2, 0], f:[-L / 2, L / 2, 0], g:[0, 0, 1]};
    (SEG[n] || '').split('').forEach(sg=>{ const [px, py, hz] = P[sg];
      const b = k.box(hz ? L : W, hz ? W : L, .08, col, .03); b.position.set(px, py, 0); d.add(b); });
    return d;
  }
  /* ☃️ กองหิมะเล็ก (ของประดับนิ่ง) */
  function drift(k, g, x, z, s){
    const d = new k.THREE.Group(); d.position.set(x, 0, z); d.scale.setScalar(s || 1); g.add(d);
    [[0, 0, .3], [.2, .12, .2], [-.18, .1, .18]].forEach(([dx, dz, r])=>{
      const m = k.sphere(r, SNOW, 10); m.scale.y = .45; m.position.set(dx, r * .12, dz); d.add(m); });
    return d;
  }

  /* ================= 🧑‍🎄 ผังของหมู่บ้านซานต้า (ทุ่งโล่งทางใต้ของบ้านหนู · พิกัดจากกริดจริง — ห้ามเดา) =================
     แถว z=40 (x19-27) เป็นช่องเดินได้ที่ฮาโลวีน/ลอยกระทงพิสูจน์แล้วว่าไม่ตัดทาง (แถว z=41 ยังโล่งตลอดแนว)
     ทุ่ง x11-21 / z42-46 ทางใต้ประตูรั้ว (19-20,38) = ลานต้นคริสต์มาสใหญ่ + ลานปาหิมะ
     ⚠ ทุกช่องที่บล็อกต้องผ่านเทส "บล็อกแล้วทั้งเมืองยังต่อกัน" (XM2) */
  const SANTA   = {x:22, z:40};
  const BOOTH   = {x:23, z:40};
  const SLEIGH  = {x:25, z:40};
  const RUDOLPH = {x:26, z:40};
  const TREE    = {x:15, z:44};     /* ต้นคริสต์มาสใหญ่ของเมือง (กิจกรรมช่วยประดับ) */
  const ELF     = {x:16, z:45};
  const SNOWY   = {x:20, z:42};     /* น้องหิมะ (ตุ๊กตาหิมะพูดได้ · แจกงานของแต่งตุ๊กตาหิมะ + ปาหิมะ) */
  /* ต้นคริสต์มาสใหญ่: ชั้นใบ [รัศมี, สูง, ฐาน] — ตำแหน่งลูกบอลประดับคำนวณจากค่าชุดเดียวกัน (ambient) */
  const BIG = {s:1, trunk:.45, tiers:[[1.05, 1.1, .45], [.85, .95, 1.15], [.62, .8, 1.75], [.38, .62, 2.3]]};
  const BIG_TOP = BIG.tiers[3][2] + BIG.tiers[3][1];
  const ORN_N = 48;                  /* ลูกบอลทั้งต้น (กิจกรรมช่วยประดับ: วันละ 4 ลูก) */
  const ORN_COL = [0xe23d3a, 0xf4c542, 0x4aa3df, 0x7ee36b, 0xff8fd8, 0xb47fe2];
  /* ตำแหน่งลูกบอลบนต้นใหญ่ (local ของต้น) — ไล่จากชั้นล่างด้านหน้ากล้องขึ้นไป · deterministic */
  const ORN_POS = (()=>{
    const out = [];
    const per = [16, 14, 11, 7];
    BIG.tiers.forEach(([r, h, y0], ti)=>{
      for(let i = 0; i < per[ti]; i++){
        const f = .2 + (i % 2) * .22;
        const a = Math.PI / 4 + (i / per[ti]) * Math.PI * 2 + ti * .4;
        const rr = r * (1 - f) + .05;
        out.push([Math.sin(a) * rr, y0 + h * f, Math.cos(a) * rr]);
      }
    });
    /* หน้ากล้อง (+x,+z) ก่อน — ลูกแรกๆ ที่เด็กแขวนต้องเห็นเลย */
    out.sort((p, q) => (q[0] + q[2]) - (p[0] + p[2]) + (p[1] - q[1]) * .9);
    return out.slice(0, ORN_N);
  })();

  /* ================= 🧺 ไอคอน SVG (กฎถาวร) ================= */
  const SVG = s => '<svg viewBox="0 0 64 64" aria-hidden="true">' + s + '</svg>';
  /* 🍬 แคนดี้เคน — ขอบแดงเข้มรอบนอก + ตัวแดง + ลายขาวแคบ (ภาพจริงรอบแรก: ลายขาวกว้างเกินที่ 16px ดูเป็นชมพูจาง) */
  const CANE_D = 'M14 36 V14 A8 8 0 0 1 30 14 V17';
  const CANE_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true">'
    + '<path d="' + CANE_D + '" fill="none" stroke="#9e2622" stroke-width="10" stroke-linecap="round"/>'
    + '<path d="' + CANE_D + '" fill="none" stroke="#e23d3a" stroke-width="7" stroke-linecap="round"/>'
    + '<path d="' + CANE_D + '" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="butt" stroke-dasharray="2.4 5.6"/></svg>';
  const TREE_SVG = (cls) => SVG('<path d="M32 6 L46 24 H39 L50 38 H42 L54 52 H10 L22 38 H14 L25 24 H18 Z" fill="#2f9e5b" stroke="#1f6e45" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M15 50 H49 M20 37 H44 M25 23 H39" stroke="#f6fbff" stroke-width="3" stroke-linecap="round"/>'
    + '<rect x="28" y="52" width="8" height="7" rx="1.5" fill="#8d5a3a"/>'
    + '<circle cx="25" cy="44" r="2.8" fill="#e23d3a"/><circle cx="38" cy="31" r="2.8" fill="#f4c542"/><circle cx="40" cy="46" r="2.8" fill="#4aa3df"/><circle cx="28" cy="31" r="2.4" fill="#ff8fd8"/>'
    + '<path d="M32 1 L34 6 L39 6 L35 9 L36.6 14 L32 11 L27.4 14 L29 9 L25 6 L30 6 Z" fill="#ffd23f" stroke="#e0a020" stroke-width="1"/>' + (cls || ''));
  const BADGE = TREE_SVG('');
  const SNOWMAN_SVG = SVG('<circle cx="32" cy="45" r="14" fill="#f6fbff" stroke="#aac4dc" stroke-width="2"/><circle cx="32" cy="24" r="10" fill="#f6fbff" stroke="#aac4dc" stroke-width="2"/>'
    + '<rect x="23" y="8" width="18" height="4" rx="1.5" fill="#2f2f38"/><rect x="26" y="0" width="12" height="10" rx="2" fill="#2f2f38"/><rect x="26" y="6" width="12" height="2.6" fill="#e23d3a"/>'
    + '<circle cx="28.4" cy="22" r="1.6" fill="#2f2f38"/><circle cx="35.6" cy="22" r="1.6" fill="#2f2f38"/><path d="M32 25 L40 27 L32 27.6 Z" fill="#ff8a2a"/>'
    + '<path d="M22 32 Q32 37 42 32 L42 35 Q32 40 22 35 Z" fill="#e23d3a"/><path d="M36 35 L39 44 L34 44 Z" fill="#e23d3a"/>'
    + '<circle cx="32" cy="42" r="1.6" fill="#2f2f38"/><circle cx="32" cy="48" r="1.6" fill="#2f2f38"/>');
  const GIFT_SVG = SVG('<rect x="10" y="26" width="44" height="30" rx="3" fill="#e23d3a" stroke="#9e2622" stroke-width="2"/><rect x="7" y="18" width="50" height="10" rx="3" fill="#ff5a55" stroke="#9e2622" stroke-width="2"/>'
    + '<rect x="28" y="18" width="8" height="38" fill="#f4c542"/><path d="M32 18 Q20 6 16 14 Q16 20 32 18 Q44 20 48 14 Q44 6 32 18 Z" fill="#f4c542" stroke="#c99a1e" stroke-width="2"/>');
  const FIREWORK_SVG = SVG([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4;
      return '<path d="M32 30 L' + (32 + Math.cos(a) * 22).toFixed(1) + ' ' + (30 + Math.sin(a) * 22).toFixed(1) + '" stroke="' + ['#ff5a5a', '#ffd23f', '#5ad1ff', '#7ee36b'][i % 4] + '" stroke-width="3.4" stroke-linecap="round"/>'
        + '<circle cx="' + (32 + Math.cos(a) * 25).toFixed(1) + '" cy="' + (30 + Math.sin(a) * 25).toFixed(1) + '" r="2.6" fill="' + ['#ff8fd8', '#ffffff', '#ffd23f', '#5ad1ff'][i % 4] + '"/>'; }).join('')
    + '<circle cx="32" cy="30" r="5" fill="#fff3b0"/><path d="M32 60 V40" stroke="#c9c6d8" stroke-width="2.4" stroke-dasharray="3 3"/>');
  const SKATE_SVG = SVG('<ellipse cx="32" cy="54" rx="26" ry="6" fill="#bfe6ff" stroke="#7cc0e8" stroke-width="2"/>'
    + '<path d="M18 20 Q18 12 26 12 H34 V34 H46 Q52 34 52 40 V42 H16 V20 Z" fill="#ff8fb8" stroke="#c9507e" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M22 20 H30 M22 26 H30" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>'
    + '<path d="M14 48 H54 Q58 48 56 44" stroke="#9aa3ad" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 42 V48 M46 42 V48" stroke="#9aa3ad" stroke-width="3"/>');
  const SNOWBALL_SVG = SVG('<circle cx="40" cy="40" r="14" fill="#f6fbff" stroke="#aac4dc" stroke-width="2"/><circle cx="35" cy="35" r="3" fill="#ffffff"/>'
    + '<path d="M8 22 Q18 28 26 34" stroke="#bfe6ff" stroke-width="3" stroke-dasharray="2 4" fill="none" stroke-linecap="round"/>'
    + '<circle cx="16" cy="16" r="7" fill="none" stroke="#e23d3a" stroke-width="3"/><circle cx="16" cy="16" r="3" fill="#e23d3a"/>');
  /* 🦌 หน้ากวางที่หลงทาง (ซ่อนแอบ) — ผ้าพันคอสีประจำตัว ต้องตรงกับ seekKid ใน 3D เป๊ะ */
  const SEEK_SCARF = [0xe23d3a, 0x4aa3df, 0x7ee36b, 0xffb12e, 0xb47fe2];
  const REINDEER_FACE = (scarf, size, red) => '<svg viewBox="0 0 36 36"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + ' aria-hidden="true">'
    + '<path d="M10 9 L8 3 M10 9 L5 6 M26 9 L28 3 M26 9 L31 6" stroke="#c9a26b" stroke-width="2.2" stroke-linecap="round"/>'
    + '<ellipse cx="7" cy="14" rx="4" ry="2" fill="#9a6a42" transform="rotate(-25 7 14)"/><ellipse cx="29" cy="14" rx="4" ry="2" fill="#9a6a42" transform="rotate(25 29 14)"/>'
    + '<rect x="9" y="9" width="18" height="17" rx="7" fill="#9a6a42" stroke="#7a4f30" stroke-width="1.2"/>'
    + '<ellipse cx="18" cy="22" rx="6.4" ry="4.2" fill="#e9c9a0"/>'
    + '<circle cx="18" cy="20" r="2.4" fill="' + (red ? '#ff3b3b' : '#2f2f38') + '"/>'
    + '<circle cx="14" cy="15" r="1.7" fill="#2a2030"/><circle cx="22" cy="15" r="1.7" fill="#2a2030"/><circle cx="14.6" cy="14.4" r=".6" fill="#fff"/><circle cx="22.6" cy="14.4" r=".6" fill="#fff"/>'
    + '<circle cx="11.6" cy="19.4" r="1.2" fill="#ffa8c0"/><circle cx="24.4" cy="19.4" r="1.2" fill="#ffa8c0"/>'
    + (scarf ? '<path d="M8 27 Q18 31 28 27 L28 31 Q18 35 8 31 Z" fill="' + scarf + '"/><path d="M23 31 L25 35 L21 35 Z" fill="' + scarf + '"/>' : '')
    + '</svg>';

  /* ================= 🎄 ข้อมูลเทศกาล ================= */
  const SPEC = {
    id: 'xmas',
    phase: PH,
    /* 🌙 ผู้ใช้สั่ง: คริสต์มาส = กลางวัน (เห็นหิมะขาวชัดบนเมืองสีสด) · ปีใหม่ = กลางคืน (พลุ/ไฟประดับเด่น)
       เด็กสลับธีมเองได้ แต่ไม่บันทึก (ระบบเดิมของเทศกาล) */
    night: NY,
    day: !NY,
    badge: BADGE,
    shopSign: {text: NY ? 'ของปีใหม่' : 'ของคริสต์มาส', bg:'#c62f2b', edge:'#f4c542', fg:'#ffffff'},
    /* 🧊 บ่อน้ำใหญ่กลายเป็นลานสเก็ตน้ำแข็ง (hook ทั่วไป `pondIce` ใน js/house.js — ไม่รู้จักชื่อเทศกาล)
       ⚠ ตกปลาในบ่อปิดชั่วคราว (เหลือจุดตกปลาริมทะเล) · เควสต์ตกปลาสั่งเฉพาะปลาทะเล */
    pondIce: true,

    /* 🍬 เงินเทศกาล "แคนดี้เคน" — ได้ทุกครั้งที่เควสต์จบ (คู่กับเหรียญปกติ)
       📐 เทศกาล 47 วัน · ของแลกรวม 800 · เล่น ~20 นาที/วัน (≈ 4-5 เควสต์ + ของขวัญรายวัน) ≈ 20/วัน
          ⇒ ราว 40 วันได้ครบ · เล่นเต็มทุกวันได้ครบในราว 2 สัปดาห์ · **ห้ามมีของที่ต้องเก็บครบ** */
    currency: {
      id: 'candycane', name: 'แคนดี้เคน', icon: CANE_ICON,
      perStar: [0, 2, 3, 4],
      bonus: {festvisit: 6},
      how: 'ทำเควสต์ในเมืองเสร็จได้แคนดี้เคน · เปิดของขวัญรายวันกับซานต้าก็ได้ · เอาไปแลกของกับซานต้าที่หมู่บ้านซานต้าหน้าบ้านหนู',
    },
    exchangeTitle: 'แลกของกับซานต้า',
    exchange: [
      {kind:'furn', id:'xm-sleigh'}, {kind:'fit', key:'pattern:24'}, {kind:'furn', id:'xm-gingerbread'},
      {kind:'fit', key:'bag:16'}, {kind:'furn', id:'xm-reindeer-lamp'}, {kind:'fit', key:'hat:27'},
      {kind:'collar', id:'holly'},
    ],

    /* 🎅 คนของเทศกาล — ยืนประจำที่หมู่บ้านซานต้า (ทุ่งทางใต้ของบ้านหนู) */
    npcs: [
      {id:'fest-santa', name:'ซานต้า', x:SANTA.x, z:SANTA.z, rot:0, exchange:true, mech:'festvisit', icon:'🎅',
       look:{skin:1, hair:0, hairC:4, shirt:RED, pants:RED},
       lines:['โฮ่ โฮ่ โฮ่! เมอร์รี่คริสต์มาสจ้ะหนู!',
              'ซานต้าเตรียมของขวัญไว้ให้หนูทุกวันเลยนะ มารับได้วันละกล่อง',
              'เก็บแคนดี้เคนมาแลกของกับซานต้าได้นะ มีเลื่อนกับชุดซานต้าด้วย',
              'กวางของซานต้าชอบหนีไปเล่นซ่อนแอบ ช่วยรูดอล์ฟตามหาหน่อยนะ',
              'หิมะตกปีนี้สวยจังเลย อย่าลืมใส่เสื้อกันหนาวนะจ๊ะ'],
       quest:'ซานต้ามีของขวัญต้องส่งเยอะเลย ช่วยเอาไปส่งให้เพื่อนบ้านหน่อยได้ไหมจ๊ะ?'},
      /* 🦌 รูดอล์ฟ (โมเดลของตัวเองผ่าน `npcModel`) — ชวนเล่น "ตามหากวางที่หลงทาง" */
      {id:'fest-rudolph', name:'รูดอล์ฟ', x:RUDOLPH.x, z:RUDOLPH.z, rot:0, model:true, icon:'🦌',
       lines:['สวัสดี! ผมรูดอล์ฟ จมูกแดงเรืองแสงของผมช่วยซานต้านำทางนะ',
              'เพื่อนกวางของผมชอบไปแอบเล่นในเมือง ช่วยผมตามหาหน่อยได้ไหม',
              'หาเพื่อนกวางครบเมื่อไหร่ ซานต้าจะพาเลื่อนบินข้ามฟ้าให้ดูเลย!',
              'ผมชอบกินแครอทกับมอสส์นุ่มๆ หนูชอบกินอะไร?']},
      /* 🧝 พี่เอลฟ์ — ประดับต้นคริสต์มาสกลางทุ่ง + แจกงานที่ได้ของแต่งตุ๊กตาหิมะ (`mech:'pool'` = งานปกติจากพูล) */
      {id:'fest-elf', name:'พี่เอลฟ์จิงเกิล', x:ELF.x, z:ELF.z, rot:0, mech:'pool', icon:'🧝',
       look:{girl:true, skin:0, hair:2, hairC:2, shirt:GRN, pants:RED},
       lines:['สวัสดีจ้า! พี่ช่วยซานต้าแต่งต้นคริสต์มาสทุกปีเลย',
              'มาช่วยพี่แขวนลูกบอลบนต้นคริสต์มาสกันไหม ต้องเรียงสีให้สวยด้วยนะ',
              'ช่วยงานพี่เสร็จ พี่มีของแต่งตุ๊กตาหิมะให้หนูด้วยนะ',
              'ต้นคริสต์มาสต้นนี้สูงที่สุดในเมืองเลย'],
       quest:'มาช่วยงานพี่เอลฟ์หน่อยไหมจ๊ะ? ช่วยเสร็จพี่มีของแต่งตุ๊กตาหิมะให้นะ'},
      /* ⛄ น้องหิมะ — ตุ๊กตาหิมะพูดได้ (โมเดลของตัวเอง) · ชวนปั้น/แต่งตุ๊กตาหิมะของหนู + ปาหิมะ */
      {id:'fest-snowy', name:'น้องหิมะ', x:SNOWY.x, z:SNOWY.z, rot:0, model:true, mech:'pool', icon:'⛄',
       lines:['สวัสดี! เราชื่อน้องหิมะ ตัวเย็นๆ แต่ใจอุ่นนะ',
              'มาปั้นตุ๊กตาหิมะไว้หน้าบ้านหนูกันไหม? ทำงานเสร็จเรามีของแต่งให้ทุกวันเลย',
              'ไปปาหิมะใส่เป้ากันเถอะ สนุกมากเลยนะ',
              'บ่อน้ำใหญ่กลายเป็นน้ำแข็งแล้ว ไปเล่นสเก็ตกันได้นะ'],
       quest:'ช่วยงานเราหน่อยได้ไหม? เสร็จแล้วเรามีของแต่งตุ๊กตาหิมะให้หนูนะ!'},
    ],

    /* 🎉 popup ต้อนรับ + หน้ารายละเอียด */
    welcome: {
      title: NY ? 'สวัสดีปีใหม่ ' + (NEWYEAR + 543) + '!' : 'สุขสันต์วันคริสต์มาส!',
      text: NY
        ? 'ปีใหม่มาแล้ว! คืนนี้เมืองของหนูมีพลุสวยๆ เต็มฟ้า ไปจุดพลุนับถอยหลังกับซานต้า แล้วไปเล่นสเก็ตกันนะ'
        : 'หิมะตกในเมืองของหนูแล้ว! ซานต้ากับกวางมาเยี่ยมที่หมู่บ้านซานต้าหน้าบ้านหนู มีของขวัญทุกวัน และกิจกรรมหน้าหนาวเยอะเลย',
      go: 'ดูว่ามีอะไรบ้าง',
      scene: '<svg viewBox="0 0 560 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
        + '<defs><linearGradient id="hxm-sky" x1="0" y1="0" x2="0" y2="1">'
        + (NY ? '<stop offset="0" stop-color="#101a48"/><stop offset="1" stop-color="#2f3f8c"/>' : '<stop offset="0" stop-color="#8ec8f0"/><stop offset="1" stop-color="#d8eefc"/>')
        + '</linearGradient></defs>'
        + '<rect width="560" height="180" fill="url(#hxm-sky)"/>'
        + (NY ? [[90, 50, '#ff5a5a'], [250, 34, '#ffd23f'], [420, 56, '#5ad1ff'], [520, 30, '#ff8fd8']].map(([x, y, c]) =>
              '<g transform="translate(' + x + ' ' + y + ')">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4;
                return '<path d="M0 0 L' + (Math.cos(a) * 26).toFixed(1) + ' ' + (Math.sin(a) * 26).toFixed(1) + '" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>'; }).join('')
              + '<circle r="4" fill="#fff6c8"/></g>').join('')
              : '<circle cx="470" cy="44" r="26" fill="#fff6c8" opacity=".9"/>')
        + [[40, 30], [120, 70], [200, 24], [300, 60], [360, 20], [150, 110], [520, 90], [440, 120], [80, 140]].map(([x, y]) =>
            '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#ffffff" opacity=".9"/>').join('')
        + '<path d="M0 140 Q140 118 280 136 T560 132 V180 H0 Z" fill="#f6fbff"/>'
        + '<path d="M0 156 Q160 140 300 154 T560 150 V180 H0 Z" fill="#e2eef8"/>'
        + '<g transform="translate(96 76)"><path d="M0 0 L22 28 H12 L28 48 H16 L32 68 H-32 L-16 48 H-28 L-12 28 H-22 Z" fill="#2f9e5b" stroke="#1f6e45" stroke-width="2"/><path d="M0 -10 L3 -3 L10 -3 L4 1 L6 8 L0 4 L-6 8 L-4 1 L-10 -3 L-3 -3 Z" fill="#ffd23f"/><circle cx="-8" cy="40" r="3.4" fill="#e23d3a"/><circle cx="8" cy="54" r="3.4" fill="#4aa3df"/><circle cx="6" cy="26" r="3" fill="#f4c542"/></g>'
        + '<g transform="translate(250 104)"><circle cx="0" cy="28" r="22" fill="#f6fbff" stroke="#aac4dc" stroke-width="2"/><circle cx="0" cy="-2" r="15" fill="#f6fbff" stroke="#aac4dc" stroke-width="2"/><rect x="-14" y="-22" width="28" height="5" rx="2" fill="#2f2f38"/><rect x="-9" y="-36" width="18" height="15" rx="2" fill="#2f2f38"/><circle cx="-5" cy="-4" r="2" fill="#2f2f38"/><circle cx="5" cy="-4" r="2" fill="#2f2f38"/><path d="M0 0 L12 3 L0 4 Z" fill="#ff8a2a"/><path d="M-16 10 Q0 18 16 10 L16 14 Q0 22 -16 14 Z" fill="#e23d3a"/></g>'
        + '<g transform="translate(410 118)"><rect x="-44" y="0" width="70" height="22" rx="8" fill="#e23d3a"/><rect x="-44" y="22" width="80" height="4" rx="2" fill="#f4c542"/><rect x="-44" y="-14" width="14" height="20" rx="4" fill="#e23d3a"/>'
        + '<g transform="translate(58 -6)"><rect x="-10" y="0" width="20" height="14" rx="5" fill="#9a6a42"/><circle cx="12" cy="-2" r="7" fill="#9a6a42"/><circle cx="17" cy="-2" r="2.6" fill="#ff3b3b"/><path d="M9 -8 L7 -16 M12 -8 L14 -16" stroke="#c9a26b" stroke-width="2.4" stroke-linecap="round"/></g></g>'
        + '</svg>',
    },
    highlights: [
      {icon: SNOWMAN_SVG, short:'ปั้นตุ๊กตาหิมะ', title:'ปั้นตุ๊กตาหิมะไว้หน้าบ้านหนู', text:'คุยกับน้องหิมะแล้วปั้นตุ๊กตาหิมะของหนูเอง ทำงานให้น้องหิมะกับพี่เอลฟ์วันละ 1-2 อย่าง ได้หมวก ผ้าพันคอ จมูกแครอทมาแต่งทีละชิ้น'},
      {icon: GIFT_SVG, short:'ของขวัญทุกวัน', title:'ของขวัญจากซานต้าทุกวัน', text:'มาเปิดกล่องของขวัญกับซานต้าได้วันละ 1 กล่อง บางกล่องมีของพิเศษที่หาที่อื่นไม่ได้'},
      {icon:'__CUR__', short:'แลกของด้วยแคนดี้เคน', title:'สะสมแคนดี้เคน แลกของกับซานต้า', text:'ทำเควสต์ได้แคนดี้เคน เอาไปแลกเลื่อนซานต้า ชุดซานต้า บ้านขนมปังขิง และของน่ารักอีกเพียบ'},
      {ico:'pet-reindeer', short:'กวางเรนเดียร์', title:'กวางเรนเดียร์ สัตว์เลี้ยงตัวใหม่!', text:'รับเลี้ยงได้ที่ร้านสัตว์เลี้ยงช่วงเทศกาล มีให้เลือกหลายสี รวมถึงกวางจมูกแดง'},
    ],
    activities: [
      {icon: GIFT_SVG, title:'ช่วยซานต้าส่งของขวัญ', text:'รับของขวัญจากซานต้า เดินไปส่งให้เพื่อนบ้านทุกคนในรายชื่อ ได้แคนดี้เคนโบนัสด้วย'},
      {icon:'__REINDEER__', title:'ตามหากวางที่หลงทาง', text:'กวางของซานต้า 5 ตัวแอบอยู่ทั่วเมือง ตามหาให้ครบแล้วดูเลื่อนซานต้าบินข้ามฟ้า'},
      {icon: TREE_SVG(''), title:'ช่วยประดับต้นคริสต์มาส', text:'แขวนลูกบอลตามแพทเทิร์นสีกับพี่เอลฟ์วันละรอบ ต้นคริสต์มาสกลางทุ่งจะสวยขึ้นทุกวัน'},
      {icon: SNOWBALL_SVG, title:'ปาหิมะใส่เป้า', text:'เป้าตุ๊กตาหิมะโผล่รอบตัวหนู แตะเป้าแล้วหนูปาก้อนหิมะใส่เลย เปิดได้จากแผงกิจกรรม'},
      {icon: SKATE_SVG, title:'ลานสเก็ตน้ำแข็ง', text:'บ่อน้ำใหญ่กลายเป็นน้ำแข็งแล้ว เดินขึ้นไปบนน้ำแข็งจะได้ไถลสเก็ตไปมา'},
      {icon: FIREWORK_SVG, title:'พลุปีใหม่', text:'ช่วงปีใหม่ (27 ธ.ค. – 5 ม.ค.) มีพลุเต็มฟ้าทุกคืน ไปนับถอยหลังจุดพลุชุดใหญ่กับซานต้าได้ด้วย'},
    ],

    /* 🎄 ของประดับ — พิกัดชุดเดียวกับที่ลอยกระทงพิสูจน์แล้วว่าไม่ตัดทาง (LK) + หมู่บ้านซานต้า
       `b:1` = บล็อกช่อง · ซุ้มปีใหม่ตั้งบนช่องประตูรั้ว **ไม่บล็อก** (เด็กเดินลอด) */
    props: [
      {k:'booth', x:BOOTH.x, z:BOOTH.z, b:1},
      {k:'sleigh', x:SLEIGH.x, z:SLEIGH.z, b:1},
      {k:'bigtree', x:TREE.x, z:TREE.z, b:1},
      /* ต้นสนประดับไฟตามมุมเมือง */
      ...[[17, 1], [49, 22], [60, 28], [53, 30], [10, 38], [36, 42], [55, 47], [56, 51], [57, 54], [0, 63]]
          .map(([x, z]) => ({k:'xtree', x, z, b:1})),
      /* แผงโกโก้ร้อน */
      ...[[9, 61], [48, 25], [0, 34], [12, 47], [35, 54]].map(([x, z]) => ({k:'cocoa', x, z, b:1})),
      /* ของชิ้นเล็ก: แคนดี้เคน / กองของขวัญ / ตุ๊กตาหิมะประดับ สลับกัน */
      ...[[32, 34], [47, 34], [51, 34], [62, 34], [32, 43], [31, 59], [35, 59], [61, 59], [13, 0], [21, 22],
          [56, 28], [32, 30], [6, 38], [11, 41], [21, 47], [11, 50], [44, 54], [23, 59]]
          .map(([x, z], i) => ({k:['cane', 'gifts', 'snowdeco'][i % 3], x, z, b:1})),
      /* 🎆 ซุ้มปีใหม่เหนือประตูรั้วบ้านหนู 2 ทาง (ช่วงปีใหม่เท่านั้น) */
      ...(NY ? [{k:'nyarch', x:25, z:35, ax:'z'}, {k:'nyarch', x:19, z:38, ax:'x'}] : []),
    ],
    prop(k, kind, rec){
      const g = new k.THREE.Group(), h = hash(rec.x, rec.z);
      if(kind === 'booth'){
        /* ซุ้มของขวัญซานต้า: โต๊ะผ้าแดงขอบขาว + กองของขวัญ + ต้นสนเล็ก + เสาแคนดี้เคน 2 ข้าง + ป้ายดาว */
        const top = k.box(.95, .08, .7, WOOD, .03); top.position.y = .6; g.add(top);
        const cloth = k.box(.99, .16, .74, RED, .02); cloth.position.y = .52; g.add(cloth);
        const fur = k.box(1.0, .06, .75, WHITE, .02); fur.position.y = .43; g.add(fur);
        [[-.4, -.28], [.4, -.28], [-.4, .28], [.4, .28]].forEach(([x, z])=>{ const L = k.cyl(.035, .035, .45, WOOD, 6); L.position.set(x, .22, z); g.add(L); });
        gift(k, g, .2, .16, .2, BLUE, GOLD, -.25, .64, .1, .3);
        gift(k, g, .16, .22, .16, GRN3, RED, .02, .64, .16, -.2);
        gift(k, g, .22, .14, .18, 0xb47fe2, WHITE, .26, .64, .04, .5);
        gift(k, g, .12, .1, .12, RED, GOLD, .0, .86, .16, .1);
        pine(k, g, -.3, .64, -.2, .4, {lights:6, star:true});
        [-1, 1].forEach(sd => cane(k, g, .5 * sd, 0, .36, .9, sd > 0 ? Math.PI : 0));
        const sign = k.box(.5, .2, .04, 0xfff3d0, .03); sign.position.set(.15, 1.0, -.3); g.add(sign);
        const sp = k.cyl(.015, .015, .32, WOOD, 4); sp.position.set(.15, .78, -.3); g.add(sp);
        star(k, g, .15, 1.0, -.27, .07);
      }else if(kind === 'sleigh'){
        sleigh(k, g, 1);
        /* หิมะกองข้างเลื่อน */
        drift(k, g, -.5, .45, .7);
      }else if(kind === 'bigtree'){
        /* 🎄 ต้นคริสต์มาสใหญ่ของเมือง — ลูกบอล/ไฟ/ดาวอยู่ในชั้นบรรยากาศ (ambient) เพราะเพิ่มทีละวันตามที่เด็กช่วยประดับ */
        pine(k, g, 0, 0, 0, BIG.s, {trunk:BIG.trunk, tiers:BIG.tiers});
        const pot = k.cyl(.36, .3, .32, RED, 12); pot.position.y = .16; g.add(pot);
        const rim = k.cyl(.38, .38, .06, GOLD, 12); rim.position.y = .33; g.add(rim);
        [[.85, .5, BLUE, GOLD, .3], [.6, .8, GRN3, RED, -.4], [-.4, .9, RED, GOLD, .9], [.95, -.2, 0xb47fe2, WHITE, .2], [-.85, .35, GOLD, RED, -.6]]
          .forEach(([x, z, c, rb, ry], i) => gift(k, g, .26 + (i % 2) * .06, .22 + (i % 3) * .05, .26, c, rb, x, 0, z, ry));
        drift(k, g, -.7, -.6, .9);
      }else if(kind === 'xtree'){
        pine(k, g, 0, 0, 0, 1.25, {lights:9, ballN:5, star:true, ph:h % 7});
        drift(k, g, .2, .25, .55);
      }else if(kind === 'cocoa'){
        /* แผงโกโก้ร้อน: โต๊ะ + กันสาดลายแดงขาว + แก้วโกโก้มีครีม + กาน้ำ */
        const top = k.box(.85, .07, .6, WOOD, .03); top.position.y = .55; g.add(top);
        [[-.36, -.24], [.36, -.24], [-.36, .24], [.36, .24]].forEach(([x, z])=>{ const L = k.cyl(.03, .03, .52, WOOD, 6); L.position.set(x, .26, z); g.add(L); });
        [[-.36, -.24], [.36, -.24]].forEach(([x, z])=>{ const P = k.cyl(.025, .025, .7, WOOD, 6); P.position.set(x, .95, z); g.add(P); });
        for(let i = 0; i < 5; i++){ const st = k.box(.18, .05, .5, i % 2 ? WHITE : RED, .01); st.position.set(-.36 + i * .18, 1.3, -.02); st.rotation.x = .35; g.add(st); }
        [[-.24, .08], [0, .12], [.22, .06]].forEach(([x, z], i)=>{
          const mg = k.cyl(.06, .055, .11, [RED, GRN, BLUE][i], 8); mg.position.set(x, .645, z); g.add(mg);
          const cr = k.sphere(.058, WHITE, 8); cr.scale.y = .5; cr.position.set(x, .705, z); g.add(cr);
        });
        const pot = k.sphere(.11, 0xd0d6dc, 10); pot.position.set(.25, .66, -.16); g.add(pot);
        const sign = k.box(.44, .16, .03, 0x6b3f22, .02); sign.position.set(0, 1.12, -.26); g.add(sign);
      }else if(kind === 'cane'){
        cane(k, g, -.1, 0, 0, 1.1, (h % 4) * Math.PI / 2);
        cane(k, g, .16, 0, .14, .75, (h % 3) * Math.PI / 2 + 1);
        drift(k, g, 0, .05, .45);
      }else if(kind === 'gifts'){
        gift(k, g, .34, .28, .34, [RED, BLUE, GRN3][h % 3], GOLD, -.1, 0, -.05, .3);
        gift(k, g, .24, .2, .24, [0xb47fe2, RED, GOLD][h % 3], WHITE, .2, 0, .15, -.4);
        gift(k, g, .2, .16, .2, [GOLD, GRN3, BLUE][h % 3], RED, -.08, .28, -.02, .9);
        drift(k, g, .1, -.2, .4);
      }else if(kind === 'snowdeco'){
        snowman(k, g, 0, 0, 1, h % 2 ? 'santa' : COAL, [RED, BLUE, GRN][h % 3], .3);
        drift(k, g, .05, .05, .55);
      }else if(kind === 'nyarch'){
        /* 🎆 ซุ้มปีใหม่: เสา 2 ต้นพันริบบิ้นทอง + คานโค้ง + ตัวเลขปีใหม่สีทอง + ลูกโป่ง (ตั้งบนช่องประตู ไม่บล็อก)
           ประตูรั้วกว้าง 2 ช่อง ⇒ กลางซุ้มอยู่ระหว่างช่อง (+.5 ตามแนวประตู) */
        const a = new k.THREE.Group(); g.add(a);
        if(rec.ax === 'z'){ a.position.z = .5; a.rotation.y = Math.PI / 2; } else a.position.x = .5;
        [-1, 1].forEach(sd=>{
          const P = k.cyl(.05, .06, 2.0, WHITE, 8); P.position.set(1.0 * sd, 1.0, 0); a.add(P);
          for(let i = 0; i < 6; i++){ const rb = k.torus(.065, .016, i % 2 ? GOLD : RED, 8); rb.rotation.x = Math.PI / 2; rb.position.set(1.0 * sd, .3 + i * .3, 0); a.add(rb); }
          [[0, 2.15, RED], [.12, 2.05, GOLD], [-.1, 2.08, BLUE]].forEach(([dx, y, c])=>{
            const bl = k.sphere(.13, c, 10); bl.scale.y = 1.15; bl.position.set(1.0 * sd + dx, y, .02); a.add(bl); });
        });
        const beam = k.box(2.1, .12, .1, GOLD, .04); beam.position.set(0, 2.0, 0); a.add(beam);
        const yy = String(NEWYEAR + 543);      /* ปี พ.ศ. (เด็กไทยคุ้นกว่า ค.ศ.) */
        for(let i = 0; i < 4; i++) digit(k, a, +yy[i], -.6 + i * .4, 2.42, .02, .55, [RED, GOLD, BLUE, 0x7ee36b][i]);
      }else return null;
      return g;
    },

    /* 🏮 ทุกเสาไฟในเมือง: พวงหรีดคริสต์มาส (หันเข้ากล้อง) + หิมะบนหลังคาโคม */
    lamp(k){
      const g = new k.THREE.Group();
      const w = new k.THREE.Group(); w.position.set(.1, 1.25, .1); w.rotation.y = Math.PI / 4; g.add(w);
      const ring = k.torus(.17, .06, GRN, 10); w.add(ring);
      for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + .3;
        const b = k.sphere(.03, i % 2 ? RED : GOLD, 6); b.position.set(Math.cos(a) * .17, Math.sin(a) * .17, .05); w.add(b); }
      [-1, 1].forEach(sd=>{ const bw = k.sphere(.05, RED, 6); bw.scale.set(1.4, .8, .6); bw.position.set(.05 * sd, -.17, .06); w.add(bw); });
      const cap = k.sphere(.29, SNOW, 12); cap.scale.y = .32; cap.position.y = 2.2; g.add(cap);
      const knob = k.sphere(.07, SNOW, 8); knob.position.y = 2.33; g.add(knob);
      return g;
    },
    /* ❄️ หิมะบนยอดต้นไม้/พุ่มไม้ของฉาก (hook `dress` — ต้นเดิม ตำแหน่งเดิม แค่มีหิมะเกาะ)
       วัดขอบเขตจากโมเดลจริง ⇒ ต้นทุกแบบ/ทุกขนาดได้หมวกหิมะพอดียอด */
    dress(k, kind, g, info){
      if(kind !== 'wild' || !g) return;
      const id = String(info && info.id || '');
      if(/mush/.test(id)) return;
      g.updateMatrixWorld(true);
      const bb = new k.THREE.Box3().setFromObject(g);
      if(!isFinite(bb.max.y) || bb.max.y < .15) return;
      const w = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
      const cx = (bb.max.x + bb.min.x) / 2 - g.position.x, cz = (bb.max.z + bb.min.z) / 2 - g.position.z;
      if(/pine/.test(id)){
        const c = k.cone(w * .2, w * .34, SNOW, 8); c.position.set(cx, bb.max.y - w * .16, cz); g.add(c);
        return;
      }
      const cap = k.sphere(w * .36, SNOW, 12); cap.scale.y = .36; cap.position.set(cx, bb.max.y - w * .08, cz); g.add(cap);
      if(w > .7){ [[.6, .2], [-.4, .5]].forEach(([fx, fz])=>{
        const d = k.sphere(w * .12, SNOW, 8); d.scale.y = .6; d.position.set(cx + w * .3 * fx, bb.max.y - w * .22, cz + w * .3 * fz); g.add(d); }); }
    },

    /* 🧥 ชาวบ้านแต่งชุดหน้าหนาว: เสื้อสเวตเตอร์ลายคริสต์มาส / เสื้อกันหนาวพอง + หมวกไหมพรม/หมวกซานต้า/ที่ปิดหู/ที่คาดเขากวาง + ผ้าพันคอ
       เด็กๆ: ชุดเอลฟ์ / ชุดกวางน้อย / สเวตเตอร์ · 🔒 หมอ/พยาบาล/ตำรวจ/นายกฯ/แม่ครัว คงเครื่องแบบ (ได้แค่ผ้าพันคอ) */
    npc(k, id, look){
      if(id === 'fest-santa') return {fest:{type:'santa', head:'santa', hold:null, scarf:0, sack:true}};
      if(id === 'fest-elf') return {fest:{type:'elf', head:'elf', hold:'cane', scarf:0}};
      if(id === 'fest-rudolph' || id === 'fest-snowy') return {fest:{type:'model'}};
      let h = 0; for(let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      const sc = [RED, GRN, BLUE, 0xffb12e, 0xb47fe2, WHITE][(h >> 11) % 6];
      const uniform = !!(look.cross || look.stetho || look.sash || ['police', 'nurse', 'top', 'cook'].indexOf(look.hat) >= 0);
      if(uniform) return {fest:{type:'uniform', head:null, hold:null, scarf:sc}};
      const kid = !!look.kid;
      const types = kid ? ['elf', 'deer', 'sweater'] : ['sweater', 'coat', 'sweater', 'coat', 'santa'];
      const type = types[h % types.length];
      const C = {
        sweater: {shirt:[RED, GRN, BLUE, 0x7a3f8c][(h >> 3) % 4], pants:[0x3f4a6b, 0x5b4636, 0x2f3a55][(h >> 5) % 3]},
        coat:    {shirt:[0x4aa3df, 0xff8fb8, 0xffb12e, 0x6fbf73][(h >> 3) % 4], pants:[0x3f4a6b, 0x4a4458][(h >> 5) % 2]},
        santa:   {shirt:RED, pants:RED},
        elf:     {shirt:GRN, pants:RED},
        deer:    {shirt:BROWN, pants:BROWN2},
      }[type];
      const noHat = !look.hat;
      const hats = ['beanie', 'earmuff', 'santa', 'antler', null];
      const head = !noHat ? null : type === 'santa' ? 'santa' : type === 'elf' ? 'elf' : type === 'deer' ? 'antler' : hats[(h >> 7) % hats.length];
      const hold = look.prop ? null : ['cocoa', 'gift', 'cane', null, null][(h >> 9) % 5];
      return {shirt:C.shirt, pants:C.pants, fest:{type, head, hold, scarf: type === 'santa' ? 0 : sc, beanie:[RED, BLUE, 0xffb12e, GRN3][(h >> 13) % 4]}};
    },
    dressNpc(k, c, P){
      const T = c.type, F = .168;
      if(T === 'model') return;
      if(T === 'sweater'){
        [.56, .86].forEach(y=>{ const b = k.box(.55, .05, .35, WHITE, .01); b.position.y = y; P.core.add(b); });
        /* เกล็ดหิมะจุดๆ กลางอก */
        [[-.12, .72], [0, .7], [.12, .72]].forEach(([x, y])=>{ const s = k.box(.05, .05, .012, WHITE, .005); s.position.set(x, y, F); s.rotation.z = Math.PI / 4; P.core.add(s); });
      }else if(T === 'coat'){
        [.55, .7, .85].forEach(y=>{ const b = k.box(.56, .035, .355, k.shade(P.shirt, .85), .01); b.position.y = y; P.core.add(b); });
        const zp = k.box(.025, .5, .012, 0xd0d6dc, .005); zp.position.set(0, .7, F + .004); P.core.add(zp);
      }else if(T === 'santa'){
        const hem = k.box(.58, .09, .37, WHITE, .03); hem.position.y = .4; P.core.add(hem);
        const belt = k.box(.56, .07, .36, COAL, .02); belt.position.y = .56; P.core.add(belt);
        const bk = k.box(.12, .09, .02, GOLD, .01); bk.position.set(0, .56, .19); P.core.add(bk);
        const strip = k.box(.08, .44, .02, WHITE, .01); strip.position.set(0, .76, F + .006); P.core.add(strip);
        /* เคราขาวฟู + หนวด (ทรงกลมนุ่ม ไม่แหลม) */
        const bd = k.sphere(.3, WHITE, 12); bd.scale.set(1.15, .85, .55); bd.position.set(0, -.2, .26); P.head.add(bd);
        [-1, 1].forEach(sd=>{ const m = k.sphere(.08, WHITE, 8); m.scale.set(1.3, .7, .7); m.position.set(.08 * sd, -.07, .37); P.head.add(m); });
      }else if(T === 'elf'){
        for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2;
          const sp = k.cone(.06, .12, RED, 4); sp.position.set(Math.sin(a) * .2, .93, Math.cos(a) * .19); sp.rotation.set(Math.cos(a) * 2.6, 0, -Math.sin(a) * 2.6); P.core.add(sp); }
        const belt = k.box(.55, .06, .35, COAL, .02); belt.position.y = .5; P.core.add(belt);
        const bk = k.box(.1, .08, .02, GOLD, .01); bk.position.set(0, .5, .185); P.core.add(bk);
        [-1, 1].forEach(sd=>{ const ear = k.cone(.07, .2, P.skin || 0xf7d3ae, 5); ear.position.set(.4 * sd, .02, -.02); ear.rotation.z = -1.25 * sd; P.head.add(ear); });
      }else if(T === 'deer'){
        const nose = k.sphere(.06, 0xff3b3b, 8); nose.material = glow(k, 0xff5a5a); nose.position.set(0, -.04, .43); P.head.add(nose);
        const tail = k.sphere(.07, WHITE, 6); tail.position.set(0, .5, -.22); P.core.add(tail);
        const bel = k.box(.3, .34, .02, TAN, .03); bel.position.set(0, .66, F); P.core.add(bel);
      }
      /* 🧣 ผ้าพันคอ (ทุกคนยกเว้นซานต้า) */
      if(c.scarf){
        const sc = k.torus(.2, .055, c.scarf, 10); sc.rotation.x = Math.PI / 2; sc.position.y = .98; P.core.add(sc);
        const tl = k.box(.1, .28, .04, c.scarf, .015); tl.position.set(.1, .82, .2); tl.rotation.z = .12; P.core.add(tl);
        [.74, .86].forEach(y=>{ const st = k.box(.104, .03, .042, c.scarf === WHITE ? RED : WHITE, .005); st.position.set(.1 + (y - .82) * .12, y, .2); st.rotation.z = .12; P.core.add(st); });
      }
      if(c.sack){
        const sk = k.sphere(.3, SACK, 10); sk.scale.set(1, 1.1, .9); sk.position.set(0, .86, -.34); P.core.add(sk);
        const tie = k.torus(.1, .03, 0xd9b27c, 8); tie.rotation.x = Math.PI / 2; tie.position.set(0, 1.16, -.34); P.core.add(tie);
        gift(k, P.core, .14, .12, .12, BLUE, GOLD, -.06, 1.12, -.36, .3);
      }
      /* 👒 เครื่องหัว */
      if(c.head === 'santa' || c.head === 'elf'){
        const col = c.head === 'santa' ? RED : GRN;
        const band = k.cyl(.42, .43, .1, c.head === 'santa' ? WHITE : RED, 16); band.position.y = .42; P.head.add(band);
        const pv = new k.THREE.Group(); pv.position.y = .46; pv.rotation.z = -.42; P.head.add(pv);
        const cn = k.cone(.38, .62, col, 14); cn.position.y = .3; pv.add(cn);
        const pp = k.sphere(.09, c.head === 'santa' ? WHITE : GOLD, 8); pp.position.y = .62; pv.add(pp);
      }else if(c.head === 'beanie'){
        const bn = k.sphere(.44, c.beanie || RED, 14); bn.scale.set(1, .62, 1); bn.position.y = .2; P.head.add(bn);
        const rib = k.cyl(.445, .45, .1, WHITE, 16); rib.position.y = .2; P.head.add(rib);
        const pp = k.sphere(.1, WHITE, 8); pp.position.y = .5; P.head.add(pp);
      }else if(c.head === 'earmuff'){
        const arc = new k.THREE.Mesh(new k.THREE.TorusGeometry(.43, .035, 6, 14, Math.PI), k.mat(c.beanie || 0xff8fb8));
        arc.position.y = .04; P.head.add(arc);
        [-1, 1].forEach(sd=>{ const m = k.sphere(.13, c.beanie || 0xff8fb8, 10); m.scale.set(.6, 1, 1); m.position.set(.44 * sd, .02, 0); P.head.add(m); });
      }else if(c.head === 'antler'){
        const band = new k.THREE.Mesh(new k.THREE.TorusGeometry(.43, .03, 6, 14, Math.PI), k.mat(BROWN2));
        band.position.y = .04; P.head.add(band);
        [-1, 1].forEach(sd=>{
          const ab = new k.THREE.Group(); ab.position.set(.2 * sd, .42, 0); ab.rotation.z = -.3 * sd; P.head.add(ab);
          const a1 = k.cyl(.03, .04, .3, ANTLER, 5); a1.position.y = .15; ab.add(a1);
          const a2 = k.cyl(.025, .028, .14, ANTLER, 5); a2.position.set(.06 * sd, .18, 0); a2.rotation.z = -1 * sd; ab.add(a2);
          const tp = k.sphere(.03, ANTLER, 5); tp.position.y = .3; ab.add(tp);
        });
      }
      /* ✋ ของถือ */
      if(c.hold === 'cocoa'){
        const mg = k.cyl(.075, .065, .13, RED, 8); mg.position.set(.36, .52, .16); P.hold.add(mg);
        const cr = k.sphere(.07, WHITE, 8); cr.scale.y = .5; cr.position.set(.36, .59, .16); P.hold.add(cr);
        const hd = k.torus(.04, .014, RED, 6); hd.position.set(.44, .52, .16); P.hold.add(hd);
      }else if(c.hold === 'gift') gift(k, P.hold, .18, .16, .18, [BLUE, GRN3, 0xb47fe2][Math.abs(P.shirt | 0) % 3], GOLD, .36, .4, .16, .3);
      else if(c.hold === 'cane') cane(k, P.hold, .34, .3, .16, .5, Math.PI);
    },
    /* 👤 เงาในเกม "ทายว่าใคร" ใส่ชุดเดียวกับตัวจริง (viewBox 110×150 · หัวอยู่ที่ 50,52) */
    npcShadow(k, c){
      const p = [];
      if(c.head === 'santa' || c.head === 'elf') p.push('<path d="M26 34h48l-4 6H30z"/><path d="M30 34 52 6 76 20 70 26 54 16 70 34z"/><circle cx="76" cy="20" r="6"/>');
      if(c.head === 'beanie') p.push('<path d="M22 40a28 22 0 0 1 56 0z"/><circle cx="50" cy="16" r="7"/>');
      if(c.head === 'earmuff') p.push('<ellipse cx="22" cy="52" rx="6" ry="10"/><ellipse cx="78" cy="52" rx="6" ry="10"/>');
      if(c.head === 'antler') p.push('<path d="M36 30 30 6 26 14 22 8 28 30zM64 30 70 6 74 14 78 8 72 30z"/>');
      if(c.type === 'santa') p.push('<ellipse cx="50" cy="70" rx="20" ry="16"/>');
      if(c.sack) p.push('<ellipse cx="22" cy="92" rx="16" ry="20"/>');
      if(c.scarf) p.push('<path d="M56 78h10l4 26h-10z"/>');
      if(c.hold === 'cocoa' || c.hold === 'gift') p.push('<rect x="78" y="92" width="16" height="16" rx="3"/>');
      if(c.hold === 'cane') p.push('<path d="M86 120V90a8 8 0 0 1 16 0" stroke="#000" stroke-width="6" fill="none"/>');
      return p.join('');
    },
    greet(k, id, li){
      if(id === 'fest-rudolph' || id === 'fest-snowy') return '';
      if((li | 0) % 3 !== 0) return '';
      return NY ? 'สวัสดีปีใหม่จ้า!' : PH === 'winter' ? 'หน้าหนาวนี้อบอุ่นนะจ๊ะ!' : 'เมอร์รี่คริสต์มาสจ้า!';
    },

    /* 🦌⛄ โมเดลของคนเทศกาลที่ไม่ใช่คน (`model:true`) — รูดอล์ฟ (กวางจมูกแดง) · น้องหิมะ (ตุ๊กตาหิมะพูดได้)
       ⚠ ห้ามตั้ง userData (ถูก merge) · ทรงเด็ก 5 ขวบ: หัวโต ตาโต ยิ้ม */
    npcModel(k, id){
      const g = new k.THREE.Group();
      if(id === 'fest-rudolph'){
        reindeer(k, g, {glowNose:true, nose:0xff3b3b, bell:true});
        if(k.merge) k.merge(g);
        g.scale.setScalar(1.35);
        return g;
      }
      if(id === 'fest-snowy'){
        const b1 = k.sphere(.42, SNOW, 14); b1.scale.y = .92; b1.position.y = .38; g.add(b1);
        const b2 = k.sphere(.31, SNOW, 14); b2.position.y = .92; g.add(b2);
        const hd = k.sphere(.27, SNOW, 14); hd.position.y = 1.38; g.add(hd);
        [-1, 1].forEach(sd=>{
          const ew = k.sphere(.055, COAL, 8); ew.scale.z = .6; ew.position.set(.09 * sd, 1.44, .23); g.add(ew);
          const sp = k.sphere(.018, WHITE, 5); sp.position.set(.09 * sd + .02, 1.46, .265); g.add(sp);
          const ck = k.sphere(.045, 0xffb3c7, 8); ck.scale.z = .3; ck.position.set(.16 * sd, 1.33, .22); g.add(ck);
          /* แขนกิ่งไม้ + ถุงมือแดง (โบกมือ) */
          const arm = k.cyl(.02, .026, .5, WOOD, 5); arm.position.set(.46 * sd, 1.08, 0); arm.rotation.z = sd * -.85; g.add(arm);
          const mt = k.sphere(.07, RED, 8); mt.position.set(.66 * sd, 1.26, 0); g.add(mt);
        });
        const no = k.cone(.05, .22, ORG, 8); no.rotation.x = Math.PI / 2; no.position.set(0, 1.37, .35); g.add(no);
        const mo = new k.THREE.Mesh(new k.THREE.TorusGeometry(.07, .018, 6, 10, Math.PI), k.mat(COAL));
        mo.rotation.z = Math.PI; mo.position.set(0, 1.29, .25); g.add(mo);
        [.84, 1.0].forEach(y=>{ const bt = k.sphere(.04, COAL, 6); bt.position.set(0, y, .3); g.add(bt); });
        const sc = k.torus(.25, .07, RED, 12); sc.rotation.x = Math.PI / 2; sc.position.y = 1.16; g.add(sc);
        const tl = k.box(.13, .34, .05, RED, .02); tl.position.set(.13, 1.0, .25); tl.rotation.z = .2; g.add(tl);
        [.92, 1.06].forEach(y=>{ const st = k.box(.135, .04, .055, WHITE, .01); st.position.set(.13 + (y - 1.0) * .2, y, .25); st.rotation.z = .2; g.add(st); });
        const br = k.cyl(.3, .3, .04, COAL, 14); br.position.y = 1.6; g.add(br);
        const top = k.cyl(.19, .19, .3, COAL, 14); top.position.y = 1.77; g.add(top);
        const bd = k.cyl(.195, .195, .07, RED, 14); bd.position.y = 1.66; g.add(bd);
        const holly = k.sphere(.04, RED, 6); holly.position.set(.12, 1.68, .14); g.add(holly);
        if(k.merge) k.merge(g);
        return g;
      }
      return null;
    },
    /* 🦉 นกฮูกมาสคอตในเมืองใส่หมวกซานต้า + ผ้าพันคอ */
    owlMascot(k, piv, u){
      if(u && u.tufts) u.tufts.forEach(t => { t.visible = false; });
      const h = new k.THREE.Group(); h.position.set(0, .76, .02); h.rotation.set(.12, 0, -.05); piv.add(h);
      const band = k.cyl(.3, .31, .08, WHITE, 18); h.add(band);
      const pv = new k.THREE.Group(); pv.position.y = .04; pv.rotation.z = -.5; h.add(pv);
      const cn = k.cone(.27, .42, RED, 16); cn.position.y = .21; pv.add(cn);
      const pp = k.sphere(.07, WHITE, 8); pp.position.y = .43; pv.add(pp);
      const sc = k.torus(.27, .06, GRN, 14); sc.rotation.x = Math.PI / 2; sc.position.y = .3; piv.add(sc);
      const tl = k.box(.1, .2, .04, GRN, .02); tl.position.set(.14, .2, .24); tl.rotation.z = .2; piv.add(tl);
      [.15, .24].forEach(y=>{ const st = k.box(.104, .03, .044, RED, .005); st.position.set(.14 + (y - .2) * .2, y, .24); st.rotation.z = .2; piv.add(st); });
    },
    /* 🏞️ ฉากหลังตัวละครหน้าแรก — สีเดิม (สีเมืองปกติ) + ต้นสนหิมะ + ตุ๊กตาหิมะ + กองของขวัญ + หิมะบนเสารั้ว */
    diorama(k, P){
      pine(k, P, -1.65, 0, -2.0, .95, {lights:8, star:true, ballN:4});
      snowman(k, P, 1.75, -1.95, .85, 'santa', RED, -.4);
      gift(k, P, .3, .24, .3, RED, GOLD, -1.0, 0, -1.7, .4);
      gift(k, P, .22, .2, .22, BLUE, WHITE, -.75, 0, -1.9, -.3);
      drift(k, P, 1.2, -1.6, .6);
      drift(k, P, -2.4, -1.5, .5);
      [-4, -2, 0, 2, 4].forEach(x=>{ const c = k.sphere(.11, SNOW, 8); c.scale.y = .45; c.position.set(x, .8, -2.4); P.add(c); });
    },

    /* 🙈 ซ่อนแอบ = "ตามหากวางที่หลงทาง" — กวางของซานต้า 5 ตัว ผ้าพันคอสีประจำตัว (สีเดียวกับหน้าในแถบ HUD) */
    seekKid(k, i){
      const g = new k.THREE.Group();
      reindeer(k, g, {scarf: SEEK_SCARF[i % 5]});
      g.scale.setScalar(.95);
      return g;
    },
    seekFace(k, i){ return REINDEER_FACE(hex(SEEK_SCARF[i % 5])); },
    /* ข้อความของเกมซ่อนแอบช่วงเทศกาล (hook `seekText` ใน js/house-play.js — ไม่มี = ข้อความเดิม) */
    seekText: {
      title: 'ตามหากวางที่หลงทาง',
      idle: 'กวางของซานต้า 5 ตัวแอบอยู่ในเมือง เดินไปหาให้เจอทุกตัว',
      done: 'วันนี้หากวางครบแล้ว พรุ่งนี้กวางจะออกไปเล่นซ่อนแอบใหม่นะ',
      unit: 'ตัว',
      start: 'กวางไปแอบแล้ว! ออกไปตามหาให้เจอนะ',
      ready: 'กวางแอบเรียบร้อยแล้ว ไปตามหากันเลย!',
      found: left => 'เจอกวางแล้ว 1 ตัว! เหลืออีก ' + left + ' ตัวนะ',
      pause: 'พักก่อน · กวางยังแอบที่เดิม',
    },
    /* 🦌 หาครบแล้ว — ซานต้าบินเลื่อนข้ามฟ้า + แคนดี้เคนโบนัส */
    seekDone(k){
      if(window.XmasFX && window.XmasFX.sleigh) window.XmasFX.sleigh(true);
      const K = window.HouseFestKit;
      if(K && K.addCur) K.addCur(6);
      if(typeof showToast === 'function') showToast(CANE_ICON, 'หากวางครบแล้ว! ซานต้าบินมาขอบคุณ ได้แคนดี้เคน 6 อัน');
    },

    /* 🎁 เควสต์ "ช่วยซานต้าส่งของขวัญ" — กลไกกลาง `festvisit` (เดินไปแตะคุยตามรายชื่อ แล้วกลับไปส่งซานต้า) */
    visit: {
      emoji: '🎁', mark: '🎄',
      title: 'ช่วยซานต้าส่งของขวัญ',
      ask: n => 'ซานต้ามีของขวัญให้เพื่อนบ้าน ' + n + ' คน ช่วยเอาไปส่งตามรายชื่อหน่อยนะจ๊ะ ส่งครบแล้วกลับมาบอกซานต้าด้วย!',
      go: 'ไปส่งของขวัญกัน!',
      hint: 'เดินไปแตะคุยกับทุกคนในรายชื่อ',
      got: name => 'ส่งของขวัญให้' + name + 'แล้ว! ' + name + 'ดีใจมากเลย',
      done: 'ส่งของขวัญครบทุกคนแล้ว ขอบคุณมากนะจ๊ะ เมอร์รี่คริสต์มาส!',
    },

    /* 🎛️ ตัวเลือกเพิ่มในเมนู "อยากทำอะไรดี?" ของคนเทศกาล (hook `npcActs`) + จุดต่อกิจกรรมอื่น
       ตัวจริงอยู่ js/events/xmas-play.js (`window.XmasPlay`) — ยังโหลดไม่เสร็จ/พัง = ไม่มีตัวเลือกเพิ่ม เมืองยังปกติ */
    npcActs(k, id){ const X = window.XmasPlay; return X && X.acts ? X.acts(id) : null; },
    questDone(k, info){ const X = window.XmasPlay; if(X && X.questDone) X.questDone(info); },
    playRows(k){ const X = window.XmasPlay; return X && X.rows ? X.rows() : null; },
    pick(k, p){ const X = window.XmasPlay; return !!(X && X.pick && X.pick(p)); },
    enter(k){ const X = window.XmasPlay; if(X && X.enter) X.enter(); },
    exit(k){ const X = window.XmasPlay; if(X && X.exit) X.exit(); },

    /* ================= ✨ ชั้นบรรยากาศที่ขยับได้ (hook `ambient` ใน js/house.js) =================
       ① ❄️ หิมะตกรอบตัวเด็ก (พิกัดโลก · เลยกรอบแล้ววนกลับมาอีกฝั่ง ⇒ เดินแล้วหิมะไม่ตามตัวแบบแปลกๆ)
       ② ☃️ กองหิมะตามขอบทาง/ริมน้ำ (คำนวณจากกริดจริงครั้งเดียว · ไม่บล็อกทาง · เตี้ยพอให้เดินผ่าน)
       ③ 🎄 ลูกบอล/ไฟวิบวับ/ดาวบนต้นคริสต์มาสใหญ่ (เพิ่มตามที่เด็กช่วยประดับ)
       ④ 🎆 พลุ (ช่วงปีใหม่ยิงเองเป็นระยะ + ชุดใหญ่ตอนนับถอยหลัง)
       ⑤ 🛷 เลื่อนซานต้าบินข้ามฟ้า (เป็นระยะ + ตอนหากวางครบ)
       🔒 InstancedMesh ทั้งหมด · ไม่มี PointLight · ไม่สร้าง object ระหว่างเล่น · `frustumCulled = false`
       ⚠ คุมจากไฟล์กิจกรรมผ่าน `window.XmasFX` (ถูกสร้างใหม่ทุกครั้งที่เข้าเมือง) */
    ambient(k, C){
      const T = k.THREE, root = new T.Group();
      const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), E = new T.Euler();
      const Q0 = new T.Quaternion();
      const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, Math.max(1, n)); m.frustumCulled = false;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(m); return m; };
      const hide = (m, i) => { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); };
      const R = Math.random;
      const FX = {};

      /* ---- ① หิมะตก ---- */
      const NS = 360, SR = 14, SH = 9.5;
      const snow = inst(new T.IcosahedronGeometry(.05, 0), new T.MeshBasicMaterial({color:0xffffff}), NS);
      const FLK = [];
      for(let i = 0; i < NS; i++) FLK.push({x:(R() * 2 - 1) * SR, y:R() * SH, z:(R() * 2 - 1) * SR, sp:.45 + R() * .5, ph:R() * 6.3, s:.6 + R() * .8});
      let anch = false;

      /* ---- ② กองหิมะ (นิ่ง) ---- */
      if(typeof C.cell === 'function'){
        const pts = [];
        const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for(let z = 0; z < C.OUT_D; z++) for(let x = 0; x < C.OUT_W; x++){
          if(C.cell(x, z) !== 0) continue;
          if(C.homeZone && C.homeZone(x, z)) continue;        /* ในรั้วบ้านหนูเว้นไว้ (ของตกแต่งของเด็กเอง) */
          if(C.ice && C.ice(x, z)) continue;                  /* ลานน้ำแข็งไม่มีกองหิมะ (ไถลสเก็ตได้โล่งๆ) */
          let nb = null, wb = null;
          D4.forEach(([dx, dz])=>{ const u = C.cell(x + dx, z + dz);
            if(u === 3 && !nb) nb = [dx, dz]; else if(u === 1 && !wb) wb = [dx, dz]; });
          const hv = hash(x, z) % 100;
          if(nb && hv < 30) pts.push([x, z, nb, hv]);
          else if(!nb && wb && hv < 20) pts.push([x, z, wb, hv]);
        }
        const N = Math.min(pts.length, 520);
        const half = new T.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
        const big = inst(half, k.mat(SNOW), N), sml = inst(half, k.mat(SNOW2), N);
        for(let i = 0; i < N; i++){
          const [x, z, [dx, dz], hv] = pts[i];
          const r = .24 + (hv % 7) * .025;
          V.set(C.wx(x) + dx * .3, 0, C.wz(z) + dz * .3);
          E.set(0, hv * .7, 0); Q.setFromEuler(E);
          S.set(r * 1.25, r * .42, r); M.compose(V, Q, S); big.setMatrixAt(i, M);
          V.set(C.wx(x) + dx * .3 + dz * .26, 0, C.wz(z) + dz * .3 + dx * .26);
          S.set(r * .6, r * .3, r * .55); M.compose(V, Q, S); sml.setMatrixAt(i, M);
        }
        [big, sml].forEach(m => { m.instanceMatrix.setUsage(T.StaticDrawUsage); m.instanceMatrix.needsUpdate = true; });
      }

      /* ---- ③ ต้นคริสต์มาสใหญ่: ลูกบอล + ไฟวิบวับ + ดาว ---- */
      const tx = C.wx(TREE.x), tz = C.wz(TREE.z);
      const orn = inst(new T.SphereGeometry(.085, 10, 8), k.mat(0xffffff).clone(), ORN_N);
      for(let i = 0; i < ORN_N; i++){
        const p = ORN_POS[i];
        V.set(tx + p[0] * BIG.s, p[1] * BIG.s, tz + p[2] * BIG.s); S.setScalar(1); M.compose(V, Q0, S);
        orn.setMatrixAt(i, M); orn.setColorAt(i, new T.Color(ORN_COL[i % ORN_COL.length]));
      }
      if(orn.instanceColor) orn.instanceColor.needsUpdate = true;
      orn.count = 0;
      const NLB = 34;
      const bulbs = inst(new T.SphereGeometry(.04, 6, 4), new T.MeshBasicMaterial({color:0xffffff}), NLB);
      const BULB = [];
      for(let i = 0; i < NLB; i++){
        const f = i / NLB, y = BIG.tiers[0][2] + .1 + f * (BIG_TOP - BIG.tiers[0][2] - .35);
        let ti = 0; BIG.tiers.forEach((t, j) => { if(y >= t[2]) ti = j; });
        const [r, h, y0] = BIG.tiers[ti];
        const rr = r * (1 - Math.min(.92, (y - y0) / h)) + .04, a = f * Math.PI * 9;
        BULB.push([tx + Math.sin(a) * rr, y, tz + Math.cos(a) * rr]);
        V.set(BULB[i][0], BULB[i][1], BULB[i][2]); S.setScalar(1); M.compose(V, Q0, S); bulbs.setMatrixAt(i, M);
      }
      const BCOL = LIGHTS.map(c => new T.Color(c));
      let twink = -1;
      const st = new T.Mesh(starGeo(k), glow(k, 0xffd23f));
      st.position.set(tx, BIG_TOP + .2, tz); st.scale.setScalar(.3); st.visible = false; root.add(st);
      const stHalo = new T.Mesh(new T.SphereGeometry(.42, 12, 8), new T.MeshBasicMaterial({color:0xffe27a, transparent:true, opacity:.22, blending:T.AdditiveBlending, depthWrite:false}));
      stHalo.position.copy(st.position); stHalo.visible = false; root.add(stHalo);
      FX.tree = n => { orn.count = Math.max(0, Math.min(ORN_N, n | 0)); };
      FX.star = on => { st.visible = stHalo.visible = !!on; };
      FX.treePos = () => ({x: TREE.x, z: TREE.z});

      /* ---- ④ พลุ ---- */
      const NF = 7, NP = 42;
      const pMat = new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:1, blending:T.AdditiveBlending, depthWrite:false});
      const fw = inst(new T.IcosahedronGeometry(.075, 0), pMat, NF * NP);
      const rk = inst(new T.IcosahedronGeometry(.09, 0), pMat, NF);
      const DIR = [];
      for(let i = 0; i < NP; i++){                       /* ทิศกระจายสม่ำเสมอรอบทรงกลม (fibonacci) */
        const y = 1 - (i + .5) / NP * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        DIR.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      const FWC = [0xff5a5a, 0xffd23f, 0x5ad1ff, 0x7ee36b, 0xff8fd8, 0xffffff, 0xffa64d].map(c => new T.Color(c));
      const SHL = [];
      for(let i = 0; i < NF; i++){ SHL.push({st:0, t:0}); hide(rk, i); for(let j = 0; j < NP; j++) hide(fw, i * NP + j); }
      let queue = 0, nextAuto = 4;
      const launch = (sh, c) => {
        sh.st = 1; sh.t = 0; sh.dur = .9 + R() * .4;
        /* กระจายตามแนวซ้าย-ขวาของจอ (แกนจอ (1,0,−1)) ถอยไปด้านหลังตัวเด็กนิดเดียว ⇒ ระเบิดอยู่ครึ่งบนของจอพอดี
           ⚠ ภาพจริงรอบแรก: ยิงสูง 6-8 + ถอยหลัง 3 ช่อง = หลุดขอบบนจอ มองไม่เห็นเลย */
        const side = (R() * 2 - 1) * 7, back = 1 + R() * 1.5;
        sh.x = c.cx + side - back; sh.z = c.cz - side - back;
        sh.h = 3.2 + R() * 1.6; sh.spd = 1.8 + R() * .9;
        const c1 = FWC[(R() * FWC.length) | 0], c2 = FWC[(R() * FWC.length) | 0];
        for(let j = 0; j < NP; j++) fw.setColorAt(SHL.indexOf(sh) * NP + j, j % 3 ? c1 : c2);
        if(fw.instanceColor) fw.instanceColor.needsUpdate = true;
      };
      FX.fireworks = n => { queue += Math.max(1, n | 0); };
      FX.burstNow = () => queue;

      /* ---- ⑤ เลื่อนซานต้าบินข้ามฟ้า ---- */
      const fly = new T.Group();
      sleigh(k, fly, .62);
      [[.95, 0], [1.6, 0]].forEach(([x], i)=>{
        const d = new T.Group(); d.position.set(x, .05, 0); d.rotation.y = Math.PI / 2; fly.add(d);
        reindeer(k, d, i === 1 ? {nose:0xff3b3b} : {});
        d.scale.setScalar(.7);
      });
      /* ซานต้านั่งบนเลื่อน (หัว + หมวก + ตัวแดง ทรงง่าย) */
      const sb = k.box(.26, .3, .32, RED, .1); sb.position.set(-.05, .58, 0); fly.add(sb);
      const shd = k.sphere(.14, 0xf7d3ae, 10); shd.position.set(-.05, .84, 0); fly.add(shd);
      const sbd = k.sphere(.12, WHITE, 8); sbd.scale.set(1, .8, .9); sbd.position.set(.03, .78, 0); fly.add(sbd);
      const shat = k.cone(.13, .22, RED, 10); shat.position.set(-.07, 1.0, 0); shat.rotation.z = .3; fly.add(shat);
      if(k.merge) k.merge(fly);
      fly.visible = false; root.add(fly);
      let flyT = -1, nextFly = 25;
      FX.sleigh = force => { if(flyT < 0 || force) flyT = 0; };
      FX.flying = () => flyT >= 0;

      window.XmasFX = FX;
      /* ของที่ต้องอ่านจาก save ตอนสร้าง (ความคืบหน้าการประดับต้นไม้) — ไฟล์กิจกรรมจัดให้ */
      if(window.XmasPlay && window.XmasPlay.fxReady) { try{ window.XmasPlay.fxReady(FX); }catch(e){} }

      return {
        group: root,
        update(t, dt, ctx){
          const s = t * .001, cx = ctx.cx, cz = ctx.cz, d = Math.min(.1, dt || 0);
          /* ① หิมะ */
          if(!anch){ FLK.forEach(f => { f.x += cx; f.z += cz; }); anch = true; }
          for(let i = 0; i < NS; i++){
            const f = FLK[i];
            f.y -= f.sp * d;
            if(f.y < 0){ f.y += SH; f.x = cx + (R() * 2 - 1) * SR; f.z = cz + (R() * 2 - 1) * SR; }
            if(f.x - cx > SR) f.x -= SR * 2; else if(cx - f.x > SR) f.x += SR * 2;
            if(f.z - cz > SR) f.z -= SR * 2; else if(cz - f.z > SR) f.z += SR * 2;
            V.set(f.x + Math.sin(s * .9 + f.ph) * .35, f.y, f.z + Math.cos(s * .7 + f.ph) * .3);
            S.setScalar(f.s); M.compose(V, Q0, S); snow.setMatrixAt(i, M);
          }
          snow.instanceMatrix.needsUpdate = true;
          /* ③ ไฟวิบวับ (สลับสีทีละจังหวะ ไม่กะพริบรัว) + ดาวหมุนแกว่งเบาๆ */
          const tk = Math.floor(s * 1.6);
          if(tk !== twink){
            twink = tk;
            for(let i = 0; i < NLB; i++) bulbs.setColorAt(i, BCOL[(i + tk) % BCOL.length]);
            if(bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
          }
          if(st.visible){ st.rotation.y = Math.PI / 4 + Math.sin(s * .8) * .35; stHalo.scale.setScalar(1 + Math.sin(s * 2.4) * .08); }
          /* ④ พลุ — ช่วงปีใหม่ยิงเองเป็นระยะ */
          if(NY){ nextAuto -= d; if(nextAuto <= 0){ queue++; nextAuto = 1.8 + R() * 2.2; } }
          if(queue > 0){ const free = SHL.filter(x => x.st === 0)[0]; if(free){ launch(free, ctx); queue--; } }
          let anyFw = false;
          for(let i = 0; i < NF; i++){
            const sh = SHL[i];
            if(sh.st === 0) continue;
            anyFw = true;
            sh.t += d;
            if(sh.st === 1){
              const u = Math.min(1, sh.t / sh.dur), e = 1 - (1 - u) * (1 - u);
              V.set(sh.x, .3 + sh.h * e, sh.z); S.setScalar(1 - u * .4); M.compose(V, Q0, S); rk.setMatrixAt(i, M);
              if(u >= 1){ sh.st = 2; sh.t = 0; hide(rk, i); }
            }else{
              const u = Math.min(1, sh.t / 1.9);
              const rr = sh.spd * (1 - Math.pow(1 - u, 2.2)), fall = u * u * 1.4, sc = Math.max(.01, Math.pow(1 - u, .6) * 1.15);
              for(let j = 0; j < NP; j++){
                const D = DIR[j];
                V.set(sh.x + D[0] * rr, .3 + sh.h + D[1] * rr - fall, sh.z + D[2] * rr);
                S.setScalar(sc); M.compose(V, Q0, S); fw.setMatrixAt(i * NP + j, M);
              }
              if(u >= 1){ sh.st = 0; for(let j = 0; j < NP; j++) hide(fw, i * NP + j); }
            }
          }
          if(anyFw){ fw.instanceMatrix.needsUpdate = true; rk.instanceMatrix.needsUpdate = true; }
          /* ⑤ เลื่อนบิน — ช่วงคริสต์มาส/หน้าหนาวบินผ่านเองทุก ~90 วิ · ข้ามจากซ้ายล่างไปขวาบนของจอ (แกนจอ (1,0,−1)) */
          if(!NY && flyT < 0){ nextFly -= d; if(nextFly <= 0){ flyT = 0; nextFly = 80 + R() * 30; } }
          if(flyT >= 0){
            flyT += d;
            const u = flyT / 13;
            if(u >= 1){ flyT = -1; fly.visible = false; }
            else{
              fly.visible = true;
              const ax = -15, az = 15, bx = 15, bz = -15;
              fly.position.set(cx + ax + (bx - ax) * u, 6.2 + u * 1.4 + Math.sin(s * 3) * .18, cz + az + (bz - az) * u);
              fly.rotation.set(0, Math.atan2(bx - ax, bz - az) - Math.PI / 2, Math.sin(s * 2.2) * .06);
            }
          }
        },
      };
    },

    /* 🎵 เพลงเทศกาล 2 เพลง — กติกาเดียวกับเพลงฟาร์ม (ข้อ 48): sine ล้วน · ไม่มีกลอง · คีย์ F major ·
       ทำนอง C4-C6 · bpm อยู่ในกรอบ 112-132 · ความยาวทำนองหารลูปเบส/คอร์ดลงตัว
       🔓 **ทำนองทั้ง 2 เพลงเป็นเพลงพื้นบ้านที่หมดลิขสิทธิ์แล้ว** (Jingle Bells · J. Pierpont 1857 ·
          We Wish You a Merry Christmas · เพลงพื้นบ้านอังกฤษ) — เรียบเรียงเบส/คอร์ดใหม่เองทั้งหมด */
    music(k, seq){
      /* Jingle Bells · F major · 124 bpm · 128 จังหวะ ≈ 62 วิ (ท่อนร้อง 32 + ท่อนฮุก 32 × 2) */
      const V1 = `C4:1 A4:1 G4:1 F4:1  C4:3 C4:.5 C4:.5`;
      const V2 = `C4:1 A4:1 G4:1 F4:1  D4:4`;
      const V3 = `D4:1 As4:1 A4:1 G4:1  E4:4`;
      const V4 = `C5:1 C5:1 As4:1 G4:1  A4:4`;
      const V6 = `C4:1 A4:1 G4:1 F4:1  D4:3 D4:1`;
      const V7 = `D4:1 As4:1 A4:1 G4:1  C5:1 C5:1 C5:1 C5:1`;
      const V8 = `D5:1 C5:1 As4:1 G4:1  F4:2 C5:2`;
      const C1 = `A4:1 A4:1 A4:2  A4:1 A4:1 A4:2`;
      const C2 = `A4:1 C5:1 F4:1.5 G4:.5  A4:4`;
      const C3 = `As4:1 As4:1 As4:1.5 As4:.5  As4:1 A4:1 A4:1 A4:.5 A4:.5`;
      const C4 = `A4:1 G4:1 G4:1 A4:1  G4:2 C5:2`;
      const C6 = `C5:1 C5:1 As4:1 G4:1  F4:4`;
      const JB = [V1, V2, V3, V4, V1, V6, V7, V8, C1, C2, C3, C4, C1, C2, C3, C6].join(' ');
      const beat = c => `_:1 ${c}:.5 _:.5 _:1 ${c}:.5 _:.5`;
      /* We Wish You a Merry Christmas · F major · จังหวะ 3 (วอลซ์) · 118 bpm · 144 จังหวะ ≈ 73 วิ */
      const W1 = `C4:1  F4:1 F4:.5 G4:.5 F4:.5 E4:.5  D4:1 D4:1 D4:1  G4:1 G4:.5 A4:.5 G4:.5 F4:.5  E4:1 C4:1 C4:1
                  A4:1 A4:.5 As4:.5 A4:.5 G4:.5  F4:1 D4:1 C4:.5 C4:.5  D4:1 G4:1 E4:1  F4:2`;
      const W2 = `C4:1  F4:1 F4:1 F4:1  E4:2 E4:1  F4:1 E4:1 D4:1  C4:2 G4:1
                  A4:1 G4:1 F4:1  C5:1 C4:1 C4:.5 C4:.5  D4:1 G4:1 E4:1  F4:2`;
      const waltz = c => `_:1 ${c}:.6 _:.4 ${c}:.6 _:.4`;
      return [
        {name:'เสียงกระดิ่งหน้าหนาว', bpm:124,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq(JB + ' ' + JB),
           bass:  seq(`F3:1 C3:1 F3:1 C3:1  As3:1 F3:1 As3:1 F3:1  F3:1 C3:1 F3:1 C3:1  C3:1 G3:1 C3:1 G3:1`),
           chord: seq([beat('F4+A4+C5'), beat('F4+As4+D5'), beat('F4+A4+C5'), beat('E4+G4+C5')].join(' ')),
         }},
        {name:'สุขสันต์วันหิมะตก', bpm:118,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq([W1, W2, W1, W2, W1, W2].join(' ')),
           bass:  seq(`F3:1 C3:1 C3:1  D3:1 A3:1 A3:1  G3:1 D3:1 D3:1  C3:1 G3:1 G3:1`),
           chord: seq([waltz('F4+A4+C5'), waltz('D4+F4+A4'), waltz('D4+G4+As4'), waltz('E4+G4+C5')].join(' ')),
         }},
      ];
    },
  };

  /* 🧑 ไอคอนหน้าคนเทศกาล (ฟองคำพูด · หน้ารายละเอียด) — SVG ทั้งหมด (กฎถาวร) */
  const IC = window.HouseIcons;
  if(IC && IC.add){
    IC.add('fest-santa', () =>
        '<circle cx="32" cy="36" r="18" fill="#ffe1c2" stroke="#e8b48a" stroke-width="2"/>'
      + '<path d="M14 40 Q14 62 32 62 Q50 62 50 40 Q44 48 32 48 Q20 48 14 40 Z" fill="#ffffff" stroke="#d8dee6" stroke-width="2"/>'
      + '<path d="M24 46 Q28 42 32 46 Q36 42 40 46 Q36 50 32 47 Q28 50 24 46 Z" fill="#ffffff" stroke="#d8dee6" stroke-width="1.4"/>'
      + '<path d="M12 26 Q20 4 42 8 Q54 12 56 24 L50 22 Q44 14 32 16 Q20 18 18 28 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2"/>'
      + '<rect x="11" y="23" width="40" height="8" rx="4" fill="#ffffff" stroke="#d8dee6" stroke-width="1.6"/><circle cx="56" cy="24" r="5" fill="#ffffff" stroke="#d8dee6" stroke-width="1.4"/>'
      + '<circle cx="26" cy="36" r="2.4" fill="#33261d"/><circle cx="38" cy="36" r="2.4" fill="#33261d"/><circle cx="32" cy="41" r="3" fill="#ff9a9a"/>'
      + '<circle cx="21" cy="41" r="2.4" fill="#ffb3c7"/><circle cx="43" cy="41" r="2.4" fill="#ffb3c7"/>');
    IC.add('fest-rudolph', () => REINDEER_FACE('', 0, true).replace('viewBox="0 0 36 36"', 'viewBox="0 0 36 36"').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), '0 0 36 36');
    IC.add('fest-elf', () =>
        '<circle cx="32" cy="38" r="17" fill="#fff0de" stroke="#e8b48a" stroke-width="2"/>'
      + '<path d="M15 36 L5 30 L16 42 Z M49 36 L59 30 L48 42 Z" fill="#fff0de" stroke="#e8b48a" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M14 30 Q20 6 44 4 Q40 14 50 30 Z" fill="#2f9e5b" stroke="#1f6e45" stroke-width="2" stroke-linejoin="round"/>'
      + '<rect x="13" y="27" width="38" height="6" rx="3" fill="#e23d3a"/><circle cx="45" cy="4" r="4" fill="#f4c542"/>'
      + '<circle cx="26" cy="39" r="2.4" fill="#33261d"/><circle cx="38" cy="39" r="2.4" fill="#33261d"/>'
      + '<circle cx="21" cy="44" r="2.4" fill="#ffb3c7"/><circle cx="43" cy="44" r="2.4" fill="#ffb3c7"/>'
      + '<path d="M27 46 q5 5 10 0" stroke="#3b2a1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
    IC.add('fest-snowy', () => SNOWMAN_SVG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''));
  }
  SPEC.highlights.forEach(h => { if(h.icon === '__CUR__') h.icon = SPEC.currency.icon; });
  SPEC.activities.forEach(h => { if(h.icon === '__REINDEER__') h.icon = REINDEER_FACE('#e23d3a', 56); });
  /* ของที่ไฟล์กิจกรรม (xmas-play.js) ใช้ร่วม — ข้อมูล/ไอคอนชุดเดียวกัน ไม่เขียนซ้ำ */
  window.XmasArt = {CANE_ICON, BADGE, GIFT_SVG, SNOWMAN_SVG, FIREWORK_SVG, SKATE_SVG, SNOWBALL_SVG, TREE_SVG,
    REINDEER_FACE, ORN_COL, ORN_N, PH, NY, NEWYEAR, TREE, SNOWY, SANTA, ELF, hex,
    snowman, gift, pine, cane, reindeer, star};
  HouseEvent.register(SPEC);
})();
