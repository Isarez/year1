/* ================= 🎄 เทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 ของ QUEST-DESIGN.md) =================
   ช่วงวัน: 16 ธ.ค. – 31 ม.ค. ทุกปี (ตั้งที่ js/shared/festivals.js) · แบ่ง 3 ช่วงด้วย `OwlFestival.phase('xmas')`
     xmas   16–26 ธ.ค.   คริสต์มาส · **กลางวัน** · หิมะตก · ต้นคริสต์มาส · ซานต้า
     ny     27 ธ.ค.–5 ม.ค. ปีใหม่ · **กลางคืน** · พลุในเมือง · ซุ้มปีใหม่ที่ประตูรั้ว
     winter 6–31 ม.ค.    หน้าหนาว · กลางวัน · หิมะตก (ของประดับคริสต์มาสยังอยู่ — ซานต้ายังเปิดแลกของจนจบเทศกาล)

   🔒 ผู้ใช้สั่ง 2026-11-30:
     • หิมะตก **เฉพาะรอบจอที่เด็กมองอยู่** · เติมกองหิมะตามขอบทาง/ยอดต้นไม้/เสาไฟ · ไม่มีม่าน
       ~~สีพื้นเมืองเดิม~~ ⇒ ผู้ใช้สั่งใหม่ 2026-12-03: พื้นหญ้าหิมะ + ต้นไม้/ดอกไม้หน้าหนาว (คีย์ `ground` · `swap` · ข้อ 60.11)
     • มีซานต้า + กวาง · เงินเทศกาล = 🍬 **แคนดี้เคน** (เปลี่ยนจากคุกกี้ตามคำสั่ง)
     • กิจกรรม: ปฏิทินของขวัญรายวัน · ช่วยซานต้าส่งของขวัญ · พลุ + นับถอยหลัง · ตุ๊กตาหิมะ (ปั้นตัวเดียว ได้ของแต่งจากเควสต์วันละ 1-2)
       · ตามหากวางที่หลงทาง · ประดับต้นคริสต์มาสกลางเมือง · ปาหิมะใส่เป้า · น้ำทั้งเมืองกลายเป็นลานสเก็ต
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
  /* ทิศกล้องของเมือง (ตรงกับ CAM_DIR ใน js/house.js) — แผ่นแสง/ประกายหันเข้ากล้องตลอด เพราะกล้อง iso ไม่หมุน */
  const CAMV = {x:1, y:1.15, z:1}; { const l = Math.hypot(1, 1.15, 1); CAMV.x /= l; CAMV.y /= l; CAMV.z /= l; }
  /* แกนจอบนพื้นโลก: ขวาของจอ = (1,0,−1)/√2 · ขึ้นของจอ (ตั้งฉากกับทิศกล้อง) */
  const SCR_R = {x:Math.SQRT1_2, y:0, z:-Math.SQRT1_2};
  const SCR_U = (()=>{ const ux = -CAMV.y * CAMV.x, uy = 1 - CAMV.y * CAMV.y, uz = -CAMV.y * CAMV.z, l = Math.hypot(ux, uy, uz);
    return {x:ux / l, y:uy / l, z:uz / l}; })();
  /* ✨ จุดแสงนุ่ม (canvas radial gradient) — วงแสงหลอดไฟ/ประกายพลุ/ประกายเลื่อนบิน */
  let _glowTex = null;
  function glowTex(k){
    if(_glowTex) return _glowTex;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(255,255,255,.85)');
    gr.addColorStop(.5, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    _glowTex = new k.THREE.CanvasTexture(cv);
    return _glowTex;
  }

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

  /* ================= 🌲 ต้นไม้ · พุ่ม · ดอกไม้ของฉากแบบหน้าหนาว (hook `swap` · ข้อ 60.11) =================
     ผู้ใช้ติ 2026-12-03: "ต้นไม้และดอกไม้ในเมืองยังใช้ default ของเมือง ไม่เข้าธีม" ⇒ สลับทั้งชุดแบบที่ฮาโลวีนทำ
       ต้นสน → สนหิมะเกาะเป็นชั้นๆ (ขอบหิมะหยักเหมือนไอซิ่งเค้ก) · ต้นไม้ใบกลม → ใบเขียวหม่นหน้าหนาว + หมวกหิมะทุกพุ่มใบ
       พุ่ม/แนวรั้วต้นไม้ → พุ่มฮอลลี่หิมะคลุม + ลูกเบอร์รีแดง · กระบะ/ทุ่ง/ดอกไม้ริมทาง → ดอกคริสต์มาส (แดง) + คริสต์มาสโรส (ขาว) + ไซคลาเมน (ชมพู)
       ทุ่งทานตะวัน → "ไร่ต้นคริสต์มาส" ต้นสนจิ๋วหิมะเกาะ (บางต้นมีลูกบอล) · กระถางริมทาง → สนจิ๋วในกระถางแดง · เห็ด → หมวกหิมะ
     🔒 ช่องเดิม ตำแหน่งเดิม ขนาดใกล้ของเดิม (ห้ามล้นทับทางเดินมากกว่าเดิม) · ไม่แตะกริด ⇒ ป่า/ทางเดินไม่ขยับ (FS14 · XM2)
     🔒 ไม่แตะของที่เด็กเป็นเจ้าของเลย (แปลงผัก/ต้นไม้ในสวนบ้านหนูเป็นเฟอร์นิเจอร์ ไม่ผ่าน `swap`) · ไร่ของเมือง (FARM_PLOTS) ไม่ผ่าน `swap`
     ⚡ toon สีทึบล้วน ⇒ merge เข้าก้อนฉากตาม chunk ไม่เพิ่ม draw call · geometry ร่วม (WGEO) + segment ต่ำ คุมสามเหลี่ยมไม่ให้เกินของเดิมมาก
     ⚠ ทุกชิ้นสุ่มจากพิกัดช่อง (deterministic) ⇒ หน้าตาเดิมทุกครั้งที่เข้าเมือง · ห้ามตั้ง userData */
  function rndOf(seed){ let st = (seed & 0x7fffffff) || 1;
    return () => (st = (st * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }
  const WPINE = [0x2f8a55, 0x26774a, 0x37965f];                  /* ใบสนหน้าหนาว (เขียวเข้มอมฟ้า) */
  const WLEAF = [0x4f9a73, 0x5eab83, 0x468c68, 0x6bb78e];        /* ใบไม้หน้าหนาว (เขียวอมฟ้า ไม่ใช่เขียวมะนาวหน้าร้อน · เข้มพอตัดกับพื้นหิมะ) */
  const TRUNK = 0x8a5a3c, HOLLY = 0x2e7d4a, HOLLY2 = 0x3a9158, STEMC = 0x3f8a57;
  const POIN = 0xe3343c, POIN2 = 0xc4242e, XROSE = 0xffffff, XROSE2 = 0xffe1ea, CYCL = 0xff79aa, CYCL2 = 0xe2457f, PISTIL = 0xffd23f;
  const WGEO = {};
  function wgeo(k, id){
    if(WGEO[id]) return WGEO[id];
    const T = k.THREE;
    let g;
    if(id === 'petal') g = new T.SphereGeometry(1, 5, 3);          /* กลีบ/ใบเล็ก (ย่อ/ยืดเอา) */
    else if(id === 'ball') g = new T.SphereGeometry(1, 7, 5);       /* ลูกเบอร์รี/ลูกบอล/เกสร */
    else if(id === 'leaf') g = new T.SphereGeometry(1, 9, 7);       /* พุ่มใบ */
    else if(id === 'dome'){
      /* 🍦 หมวกหิมะ: ครึ่งทรงกลม ขอบล่างหยักเป็นหยดย้อย (ขยับจุดยอดแถวขอบ ไม่เพิ่มสามเหลี่ยม) */
      g = new T.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      const p = g.attributes.position;
      for(let i = 0; i < p.count; i++){
        if(p.getY(i) > .02) continue;
        const a = Math.atan2(p.getZ(i), p.getX(i));
        p.setY(i, -.26 * Math.max(0, Math.sin(a * 6)) - .04);
      }
      g.computeVertexNormals();
    }else if(id === 'tuft') g = new T.SphereGeometry(1, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2);   /* กองหิมะเตี้ย */
    return (WGEO[id] = g);
  }
  function wpart(k, id, col, x, y, z, sx, sy, sz){
    const m = new k.THREE.Mesh(wgeo(k, id), k.mat(col));
    m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    return m;
  }
  /* 🍰 ขอบหิมะหยักรอบกรวยใบสน (กรวยตัดเปิดหัวท้าย · ขอบล่างหยักเป็นฟันมนๆ) — คิดตามสัดส่วนกรวยจริง ⇒ แนบผิวพอดี */
  function icing(k, rTop, rBot, yTop, yBot, seg, ph){
    const T = k.THREE, pos = [], idx = [];
    for(let i = 0; i <= seg; i++){
      const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const drip = (i % 2) ? (yTop - yBot) * (.32 + .18 * Math.sin(i * 2.3 + ph)) : 0;
      const rb = rBot + (rTop - rBot) * (drip / Math.max(1e-6, yTop - yBot));
      pos.push(c * rTop, yTop, s * rTop, c * rb, yBot + drip, s * rb);
    }
    for(let i = 0; i < seg; i++){ const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new T.Mesh(g, k.mat(SNOW));
  }
  /* มุมที่หันเข้ากล้องในพิกัดของต้นไม้ (กลุ่มถูกหมุน rot × 90° ทีหลัง) — ของประดับเล็กวางเฉพาะด้านที่เด็กมองเห็น */
  const faceA = rot => Math.PI / 4 + (rot | 0) * Math.PI / 2;
  /* 🌲 สนหิมะ — ทรง/ขนาดเดียวกับต้นสนของเมือง (ชั้นใบ 3 ชั้น) + ขอบหิมะหยักทุกชั้น + หมวกหิมะยอด
     o = {s:สเกล, orn:จำนวนลูกบอล, star:bool, rot} · ⚠ ไม่มีวัสดุเรืองแสง (merge ได้หมด) */
  function snowPine(k, g, x, y, z, o){
    o = o || {};
    const T = k.THREE, t = new T.Group(); t.position.set(x, y, z); t.scale.setScalar(o.s || 1); g.add(t);
    const tr = k.cyl(.12, .15, .5, TRUNK, 7); tr.position.y = .25; t.add(tr);
    const TI = [[.7, .6, .55], [.55, 1.05, .45], [.4, 1.45, .35]];
    const ph = o.ph || 0;
    TI.forEach(([r, y0, hf], i)=>{
      const h = hf * 1.6, yb = y0 - h / 2, yt = y0 + h / 2;
      const c = k.cone(r, h, WPINE[i % 3], 9); c.position.y = y0; t.add(c);
      const rAt = yy => r * (1 - (yy - yb) / h);
      if(i < TI.length - 1){
        /* แถบที่มองเห็นของชั้นนี้ = จากขอบล่างถึงขอบล่างของชั้นถัดไป ⇒ หิมะคลุมครึ่งบนของแถบ */
        const yNext = TI[i + 1][1] - TI[i + 1][2] * 1.6 / 2;
        const ya = yb + (yNext - yb) * .3, yz = yNext + .05;
        t.add(icing(k, rAt(yz) * 1.05 + .012, rAt(ya) * 1.05 + .012, yz, ya, 12, ph + i));
      }else{
        const f = .5, ya = yt - h * f;
        t.add(icing(k, .01, rAt(ya) * 1.06 + .012, yt + .02, ya, 12, ph + 3));
      }
    });
    const n = o.orn | 0;
    if(n){
      const fa = faceA(o.rot);
      for(let i = 0; i < n; i++){
        const ti = TI[i % 2], h = ti[2] * 1.6, yy = ti[1] - h * .32, rr = ti[0] * .82, a = fa + (i - (n - 1) / 2) * .55;
        t.add(wpart(k, 'ball', [RED, GOLD, BLUE, 0xff8fd8][i % 4], Math.cos(a) * rr, yy - (i % 3) * .05, Math.sin(a) * rr, .065));
      }
    }
    if(o.star){ const s = new T.Mesh(starGeo(k), k.mat(GOLD)); s.position.y = 1.86; s.scale.setScalar(.13); s.rotation.y = Math.PI / 4 - (o.rot | 0) * Math.PI / 2; t.add(s); }
    return t;
  }
  /* ❄️ หมวกหิมะบนพุ่มใบทรงกลม (ลูกกลม c รัศมี r) — คลุมแค่ "ยอด" (ขอบหยักอยู่ครึ่งบนของลูก) ⇒ ยังเห็นใบเขียวรอบตัว
     ภาพจริงรอบแรก: ขอบอยู่ต่ำ (.3r) + กว้าง 1.05r ⇒ กล้องมองจากบนเห็นแต่หิมะ ต้นไม้กลายเป็นก้อนเมฆ/เห็ดขาว
     ตอนนี้ฐาน .5r กว้าง .92r สูง .54r (ยอด 1.04r พ้นยอดลูกพอดี · ทุกระดับความสูงหมวกอยู่นอกผิวลูก ไม่จมหาย) */
  function capOn(k, g, x, y, z, r){
    g.add(wpart(k, 'dome', SNOW, x, y + r * .5, z, r * .92, r * .54, r * .92));
  }
  /* 🌳 ต้นไม้ใบกลมหน้าหนาว — ทรงเดียวกับต้นเดิม (ลำต้น + พุ่มใบ 3 ก้อน) ใบเขียวหม่น + หมวกหิมะทุกก้อน + (บางต้น) เบอร์รีแดง */
  function snowTree(k, rec, tall){
    const T = k.THREE, g = new T.Group(), h = hash(rec.x, rec.z), col = WLEAF[((rec.col | 0) + h) % WLEAF.length];
    let th = 1.0, fs = 1;
    if(tall){ const rn = ((rec.x * 73 + rec.z * 151 + 37) % 100) / 100; th = .8 + rn * .95; fs = .85 + rn * .3; }
    const trunk = k.cyl(.13, .17, th, TRUNK, 7); trunk.position.y = th / 2; g.add(trunk);
    const B = tall ? [[0, th + .42 * fs, 0, .56 * fs], [.32 * fs, th + .16, .2 * fs, .4 * fs], [-.3 * fs, th + .22, -.16 * fs, .33 * fs]]
                   : [[0, 1.3, 0, .6], [.35, 1.1, .2, .4], [-.32, 1.15, -.16, .35]];
    B.forEach(([x, y, z, r], i)=>{
      g.add(wpart(k, 'leaf', i === 1 ? k.shade(col, 1.08) : i === 2 ? k.shade(col, .92) : col, x, y, z, r));
      capOn(k, g, x, y, z, r);
    });
    if(h % 3 === 0){                                       /* ลูกเบอร์รีแดงพวงเล็กด้านหน้า (หันเข้ากล้อง) */
      const a = faceA(rec.rot), [bx, by, bz, br] = B[0];
      for(let i = 0; i < 3; i++){ const aa = a + (i - 1) * .32;
        g.add(wpart(k, 'ball', i === 1 ? BERRY : RED, bx + Math.cos(aa) * br * .96, by - .1 - (i % 2) * .07, bz + Math.sin(aa) * br * .96, .05)); }
    }
    return g;
  }
  /* 🌿 พุ่มฮอลลี่หิมะคลุม — ก้อนใบ 4 ก้อน (ตำแหน่งเดิมของพุ่ม) เขียวเข้ม + หมวกหิมะ + เบอร์รีแดงด้านหน้า */
  function hollyBush(k, g, lobes, seed, rot, berries){
    /* หิมะเฉพาะก้อนใหญ่สุด + ก้อนที่สูงสุด (ภาพจริงรอบแรก: คลุมทุกก้อน = แนวรั้วกลายเป็นก้อนหิมะขาวทั้งแถว) */
    let top = 1; lobes.forEach((l, i) => { if(i && l[1] + l[3] > lobes[top][1] + lobes[top][3]) top = i; });
    lobes.forEach(([x, y, z, r], i)=>{
      g.add(wpart(k, 'leaf', i % 2 ? HOLLY2 : HOLLY, x, y, z, r, r * .9, r));
      if(i === 0 || i === top) capOn(k, g, x, y, z, r * .9);
    });
    if(berries){
      const a = faceA(rot), [x, y, z, r] = lobes[0];
      for(let i = 0; i < 4; i++){ const aa = a + (i - 1.5) * .38;
        g.add(wpart(k, 'ball', i % 2 ? BERRY : RED, x + Math.cos(aa) * r * .95, y - .02 + ((seed >> i) & 1) * .05, z + Math.sin(aa) * r * .95, .045)); }
    }
  }
  /* 🌺 ดอกไม้หน้าหนาว 3 ชนิด (ต้นละ ~10 ชิ้นเล็ก) — kind: 0 ดอกคริสต์มาส (แดง) · 1 คริสต์มาสโรส (ขาว) · 2 ไซคลาเมน (ชมพู)
     วางที่ (x, z) สูง h · ขนาด s */
  function winterFlower(k, g, kind, x, z, h, s, seed){
    const st = k.cyl(.022 * s, .026 * s, h, STEMC, 4); st.position.set(x, h / 2, z); g.add(st);
    const lf = wpart(k, 'petal', HOLLY2, x + (seed % 2 ? .07 : -.07) * s, h * .45, z, .075 * s, .022 * s, .045 * s); g.add(lf);
    const top = h + .02;
    if(kind === 0){
      /* ดอกคริสต์มาส: ใบประดับสีแดง 6 กลีบ ปลายเรียว (ยืดออกจากกลาง) + เกสรเหลือง */
      for(let p = 0; p < 6; p++){
        const a = p * Math.PI / 3 + seed * .4, c = Math.cos(a), sn = Math.sin(a), q = p % 2 ? POIN2 : POIN;
        const m = wpart(k, 'petal', q, x + c * .075 * s, top, z + sn * .075 * s, .1 * s, .026 * s, .04 * s);
        m.rotation.y = -a; g.add(m);
      }
      g.add(wpart(k, 'ball', PISTIL, x, top + .025 * s, z, .03 * s));
    }else{
      /* คริสต์มาสโรส (ขาว) / ไซคลาเมน (ชมพู) — กลีบมน 5 กลีบ + เกสร */
      const pc = kind === 1 ? (seed % 3 ? XROSE : XROSE2) : (seed % 2 ? CYCL : CYCL2);
      for(let p = 0; p < 5; p++){
        const a = p * Math.PI * 2 / 5 + seed * .3;
        g.add(wpart(k, 'petal', pc, x + Math.cos(a) * .065 * s, top, z + Math.sin(a) * .065 * s, .06 * s, .028 * s, .06 * s));
      }
      g.add(wpart(k, 'ball', kind === 1 ? PISTIL : 0xfff0f5, x, top + .022 * s, z, .028 * s));
    }
  }
  /* ☁️ กองหิมะเตี้ยๆ บนพื้น (แทนกอหญ้าเขียวของเดิม) */
  const snowTuft = (k, g, x, z, r) => g.add(wpart(k, 'tuft', SNOW, x, 0, z, r, r * .42, r));

  /* ================= 🏖️ ชายหาด + สระโรงแรมหน้าหนาว (hook `swap`/`dress` ชนิด 'beach' · 'pool' · ข้อ 60.12) =================
     ผู้ใช้ตัดสิน 2026-12-04: "ชายหาด = ของเดิมแต่หิมะเกาะ" — ต้องยังดูออกว่าเป็นชายหาด
       🌴 ต้นมะพร้าว (หาด + กระถางริมสระ): หิมะบนใบ (หมวกหิมะเป็นลูกของใบเอง ⇒ เอียงตามใบ ขอบใบเขียวยังเห็น) + ไฟประดับพันลำต้นเป็นเกลียว
       ⛱️ ร่ม (หาด + สระ): **หุบลง** (`swap` — ผ้าร่มม้วนรอบเสา ลายสีเดิม + สายรัด) + หิมะเกาะยอด/บนโต๊ะ
       🪑 เก้าอี้ผ้าใบ/เตียงอาบแดด: หิมะคลุมเป็นผืนนุ่ม (ขอบผ้าสีเดิมยังเห็น · ที่นั่งเดิม เด็กยังนั่งได้)
       🛶 ชั้นเรือ: หิมะเต็มลำบน · 🛟 ราวห่วงยาง/ห่วงชูชีพ: หิมะบนคาน/หัวเสา/ห่วง/ฝาลัง · กองหิมะเล็กที่โคน
     🔒 ช่องเดิม ตำแหน่ง/ทิศเดิม · ไม่แตะกริด/ที่นั่ง · ไม่ใหญ่กว่าของเดิม (XT3 วัด) · หาดทรายใช้คีย์ `ground` (s1-s3)
     ⚡ toon ทึบล้วน ไม่มี userData ⇒ merge เข้าก้อนฉากตาม chunk · หลอดไฟลง InstancedMesh ก้อนเดียวของเมือง (BULBS) ไม่เพิ่ม draw call */
  const PALM_LEAF = [0x6fbf73, 0x5cb85c, 0x4fa85c];
  const colOf = o => o.isMesh && o.material && o.material.color ? o.material.color.getHex() : -1;
  /* 💡 ไฟพันเกลียวรอบแกน — at(t) คืน [x,y,z (แกน), รัศมี, tx,ty (ทิศแกนในระนาบ xy)] ในพิกัดของ g
     หลอดลง BULBS (พิกัดโลก) · สายไฟเขียวเข้มต่อระหว่างหลอดเป็นของ g (merge) */
  function wrapLights(k, g, key, at, n, turns, ph){
    const T = k.THREE, bulbs = [], P = new T.Vector3(), X = new T.Vector3(1, 0, 0);
    BULBS.delete(key);
    g.updateMatrixWorld(true);
    let prev = null, ci = hash(key.length * 7, key.charCodeAt(key.length - 1) || 1) % LIGHTS.length;
    for(let i = 0; i < n; i++){
      const t = i / (n - 1), [cx, cy, cz, r, tx, ty] = at(t), a = ph + t * turns * Math.PI * 2;
      /* แกนตั้งฉาก 2 แกนรอบลำต้น: n1 = (ty, −tx, 0) · n2 = (0, 0, 1) */
      const ca = Math.cos(a), sa = Math.sin(a);
      const p = new T.Vector3(cx + ty * r * ca, cy - tx * r * ca, cz + r * sa);
      if(prev){
        const w = part(k, 'wire', WIRE, (prev.x + p.x) / 2, (prev.y + p.y) / 2, (prev.z + p.z) / 2, prev.distanceTo(p) + .01, 1, 1);
        w.quaternion.setFromUnitVectors(X, P.copy(p).sub(prev).normalize()); g.add(w);
      }
      prev = p;
      P.copy(p).applyMatrix4(g.matrixWorld);
      bulbs.push(P.x, P.y, P.z, ci % LIGHTS.length); ci++;
    }
    BULBS.set(key, bulbs);
  }
  /* ⛱️ ร่มหุบ: ผ้าร่มม้วนรอบเสา (lathe 8 กลีบ สีหลัก + กลีบสีรองสลับ 4 กลีบ เหมือนลายร่มเดิม) + สายรัด + หัวร่ม + หิมะเกาะยอด
     o = {pole:[r, h, สี], y0, y1, rMax, c1, c2, knob} — สูงไม่เกินร่มเดิม · กว้างแค่ ~.17 (ร่มเดิมกาง .7-.78) */
  function foldedUmbrella(k, g, o, seed){
    const T = k.THREE, [pr, ph, pc] = o.pole, y0 = o.y0, y1 = o.y1, h = y1 - y0, R = o.rMax;
    const pole = k.cyl(pr, pr, ph, pc, 6); pole.position.y = ph / 2; g.add(pole);
    const prof = [[.9, 0], [1.25, .1], [1.4, .3], [1.3, .52], [.95, .74], [.55, .92], [.35, 1]]
      .map(([r, f]) => new T.Vector2(Math.max(pr + .006, R * r / 1.4), y0 + h * f));
    const lg = new T.LatheGeometry(prof, 8);
    g.add(new T.Mesh(lg, k.mat(o.c1)));
    const lw = new T.LatheGeometry(prof.map(v => new T.Vector2(v.x * 1.015 + .002, v.y)), 1, 0, Math.PI / 4);
    for(let i = 0; i < 4; i++){ const m = new T.Mesh(lw, k.mat(o.c2)); m.rotation.y = i * Math.PI / 2 + Math.PI / 8; g.add(m); }
    const strap = k.torus(R * .97, .02, o.c2, 12); strap.rotation.x = Math.PI / 2; strap.position.y = y0 + h * .34; g.add(strap);
    const kn = k.sphere(.065, o.knob, 8); kn.position.y = y1 + .05; g.add(kn);
    /* หิมะเกาะยอดผ้าร่ม (ขอบล่างหยักย้อย) + บนหัวร่ม */
    g.add(icing(k, R * .25 + .012, R * .72 + .012, y1 + .005, y0 + h * .62, 10, seed % 5));
    g.add(wpart(k, 'dome', SNOW, 0, y1 + .06, 0, .07, .05, .07));
  }
  /* ❄️ หิมะโรยบนทราย: หย่อมหิมะแบนบางๆ n หย่อม รอบโคนของชิ้นนั้น (ไม่เกินรัศมี rad · ไม่เกินร่มเงาของเดิม) — คู่กับสีทราย `ground.s1` */
  function sandDust(k, g, seed, n, rad){
    const r = rndOf(seed + 101);
    for(let i = 0; i < 3; i++) r();
    for(let i = 0; i < n; i++){
      const a = (i / n + r() * .3) * Math.PI * 2, d = rad * (.55 + r() * .45), s = .1 + r() * .07;
      g.add(wpart(k, 'tuft', SNOW, Math.cos(a) * d, 0, Math.sin(a) * d, s * 1.3, s * .28, s));
    }
  }
  function beachDress(k, where, g, info){
    const kind = info.kind, T = k.THREE, key = where + ':' + info.x + ',' + info.z;
    if(kind === 'palm' && where === 'beach'){
      /* หิมะบนใบ: ใบ 2 ก้อนในของแต่ละทางใบ (ก้อนปลายสุดห้อยชัน หิมะไม่เกาะ) — หมวกหิมะเป็นลูกของใบ ⇒ เอียง/แบนตามใบ */
      const leaves = [];
      g.traverse(o => { if(o.parent !== g && o.geometry && o.geometry.type === 'SphereGeometry' && PALM_LEAF.indexOf(colOf(o)) >= 0) leaves.push(o); });
      leaves.forEach(lf=>{
        const r = lf.geometry.parameters.radius;
        if(r < .2) return;
        /* คลุมแค่ "หลังใบ" ช่วงกลาง (ฐาน .5r กว้าง .74r) — ภาพจริงรอบแรก (ฐาน .34r กว้าง .9r) มองจากบนเห็นแต่หิมะ ต้นมะพร้าวกลายเป็นก้อนขาว */
        lf.add(wpart(k, 'dome', SNOW, -r * .12, r * .5, 0, r * .74, r * .6, r * .7));
      });
      /* ยอดต้น (โคนทางใบ) + กองหิมะที่โคนต้น · ไฟพันลำต้น (แกนพาราโบลาเดียวกับ buildPalm: x = .55·t² · y = 2.35·t) */
      g.add(wpart(k, 'dome', SNOW, .55, 2.47, 0, .22, .13, .22));
      snowTuft(k, g, .06, .04, .3);
      sandDust(k, g, hash(info.x, info.z), 3, .62);
      wrapLights(k, g, key, t => { const u = .07 + t * .8, H = 2.35, L = .55, tl = Math.hypot(2 * L * u, H);
        return [L * u * u, H * u, 0, .185 - .075 * u, 2 * L * u / tl, H / tl]; }, 15, 2.7, hash(info.x, info.z) % 7);
      return;
    }
    if(kind === 'palm'){                                   /* ต้นปาล์มกระถางริมสระ: ใบแผ่นยาว 6 ใบ */
      const leaves = [];
      g.traverse(o => { if(o.parent === g && colOf(o) === PALM_LEAF[0] && o.geometry && o.geometry.type !== 'ConeGeometry') leaves.push(o); });
      leaves.forEach(lf => lf.add(part(k, 'blob', SNOW, -.04, .06, 0, .3, .035, .1)));
      g.add(wpart(k, 'dome', SNOW, 0, .44, 0, .25, .07, .25));
      wrapLights(k, g, key, t => [0, .5 + t * .74, 0, .14, 0, 1], 9, 2.2, hash(info.x, info.z) % 7);
      return;
    }
    if(kind === 'chair' && where === 'beach'){
      /* เก้าอี้ผ้าใบ (เบาะ .58×.6 เอียง .08 · พนัก .58×.6 เอน −.42) — ผืนหิมะนุ่มบนเบาะ + ตามหน้าพนัก ⇒ ขอบผ้าสีเดิม/ลายทางยังเห็นรอบๆ */
      const s = k.box(.46, .055, .46, SNOW, .027); s.position.set(0, .54, .07); s.rotation.x = .08; g.add(s);
      g.add(wpart(k, 'tuft', SNOW, .1, .56, .12, .13, .05, .12));
      const b = k.box(.46, .4, .045, SNOW, .022); b.position.set(0, .86, -.285); b.rotation.x = -.42; g.add(b);
      g.add(wpart(k, 'tuft', SNOW, -.2, 0, .3, .16, .07, .14));
      return;
    }
    if(kind === 'chair'){                                  /* เตียงอาบแดดริมสระ (เบาะฟ้า + ผ้าเช็ดตัวชมพู) */
      const s = k.box(.5, .06, .4, SNOW, .03); s.position.set(0, .73, .3); g.add(s);
      g.add(wpart(k, 'tuft', SNOW, -.12, .76, .2, .14, .05, .12));
      const b = k.box(.56, .045, .18, SNOW, .02); b.position.set(0, .77, -.28); g.add(b);
      g.add(wpart(k, 'dome', SNOW, 0, 1.02, -.5, .19, .05, .08));
      return;
    }
    if(kind === 'canoe'){
      /* ชั้นเรือแคนู: หิมะเต็มลำบน (ระหว่างราวขอบเรือ) + ก้อนบนหัว/ท้าย · กองหิมะที่ขาชั้น */
      const s = k.box(1.1, .08, .25, SNOW, .04); s.position.set(0, 1.49, 0); g.add(s);
      [-.32, .3].forEach(x => g.add(wpart(k, 'tuft', SNOW, x, 1.52, 0, .17, .06, .12)));
      [-1, 1].forEach(sd => snowTuft(k, g, sd * .52, sd * .18, .2));
      return;
    }
    if(kind === 'ring' && where === 'beach'){
      /* ราวห่วงยาง: คาน · หัวเสา · ยอดห่วง 3 ห่วง · ฝาลัง · โคนเสา */
      const bar = k.box(1.3, .05, .13, SNOW, .025); bar.position.y = 1.435; g.add(bar);
      [-1, 1].forEach(sd=>{ g.add(wpart(k, 'dome', SNOW, sd * .58, 1.6, 0, .1, .07, .1)); snowTuft(k, g, sd * .58, .08, .2); });
      [[-.42, .86, .3], [.02, .74, .27], [.44, .9, .24]].forEach(([x, y, r]) => g.add(wpart(k, 'tuft', SNOW, x, y + r + .055, 0, .12, .05, .08)));
      const lid = k.box(.56, .055, .36, SNOW, .027); lid.position.set(0, .445, .42); g.add(lid);
      return;
    }
    if(kind === 'ring'){                                   /* ห่วงชูชีพบนเสาริมสระ */
      g.add(wpart(k, 'tuft', SNOW, 0, 1.08, .06, .15, .07, .1));
      snowTuft(k, g, .1, .12, .2);
    }
  }

  /* ================= 🏠 แต่งตึก/บ้าน/รถเข็นทั้งเมือง (hook `dress` ชนิด 'lot' · 'house' · 'cart') =================
     หลักการ: อ่าน "ผิวบนสุด" ของโมเดลจริง (rasterize สามเหลี่ยมที่หันขึ้นลงกริดละเอียด DK_CELL ในพิกัดของตัวตึก)
       ⇒ ตึกทุกทรง (จั่ว · ปั้นหยา · หลังคาแบน · กันสาด · ป้าย · หลังคารถเข็น) ได้ของแต่งพอดีรูป **ไม่ต้องจดพิกัดรายตึก**
          ผังเมือง/ตึกเปลี่ยนเมื่อไหร่ ของแต่งเลื่อนตามเอง
     ① หิมะคลุมหลังคา — ผืนนุ่มยกขอบหนา · **เว้นขอบหลังคาเป็นคลื่นๆ ให้ยังเห็นสีหลังคาเดิม** (เด็กจำร้านจากสีหลังคา)
     ② ของชิ้นแคบ (ป้าย/คิ้ว/ราว) ได้ก้อนหิมะเรียงตามแนว
     ③ ไฟประดับหลากสีตามชายคา **เฉพาะด้านที่หันเข้ากล้อง** (ด้านหลังมองไม่เห็น) — ตัวหลอดอยู่ใน ambient (InstancedMesh ก้อนเดียวทั้งเมือง)
     ④ แท่งน้ำแข็งย้อยใต้ชายคาแนวนอน · ⑤ พวงมาลัยสน + โบว์แดงตามชายคาด้านหน้า · ⑥ พวงหรีดที่ประตู
     ⚡ ทุกชิ้นเป็น toon สีทึบ ⇒ ถูก merge รวมกับตึกเป็นก้อนเดียวตาม chunk **ไม่กิน draw call เพิ่ม**
     ⚠ ห้ามตั้ง userData (กับดัก mergeDecorGroup) · ใช้ geometry ร่วม (สร้างครั้งเดียว) กันสามเหลี่ยมบาน */
  const DK_CELL = .14;
  const ROOF_BARE = .44;              /* หลังคา: สัดส่วนจากชายคาขึ้นไปที่ "ไม่มีหิมะ" (+ คลื่น ≤ .14) ⇒ หิมะคลุมราวครึ่งบน (ข้อ 60.12) */
  const BULBS = new Map();            /* key ตึก → [x,y,z,สี, …] พิกัดโลกของหลอดไฟ (ambient อ่านไปสร้าง InstancedMesh) */
  const ICE = 0xe6f6ff, PINE1 = 0x2f8a4e, PINE2 = 0x23703f, WIRE = 0x1d4d33, BERRY = 0xd8282e;
  const GEO = {};
  function geoOf(k, id){
    if(GEO[id]) return GEO[id];
    const T = k.THREE;
    const mk = {
      wire: () => new T.BoxGeometry(1, .018, .018),
      icicle: () => { const g = new T.ConeGeometry(1, 1, 5); g.rotateX(Math.PI); return g; },
      bead: () => new T.IcosahedronGeometry(1, 0),
      blob: () => new T.IcosahedronGeometry(1, 0),
      ball: () => new T.SphereGeometry(1, 6, 4),
    }[id];
    return (GEO[id] = mk());
  }
  function part(k, id, col, x, y, z, sx, sy, sz){
    const m = new k.THREE.Mesh(geoOf(k, id), k.mat(col));
    m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    return m;
  }
  /* ผิวบนสุดของกลุ่ม g ในพิกัดของ g เอง: H1 = ความสูง · N1 = องค์ประกอบ y ของ normal (1 = หงายตรง) */
  function topField(k, g, cell){
    const T = k.THREE;
    g.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(g.matrixWorld).invert(), M = new T.Matrix4(), v = new T.Vector3();
    const tris = [];
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    g.traverse(o=>{
      if(!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
      const mt = o.material;
      if(!mt || Array.isArray(mt) || mt.transparent || mt.map) return;     /* ควัน/ป้ายรูป/กระจกใส ไม่นับเป็นผิว */
      M.multiplyMatrices(inv, o.matrixWorld);
      const pa = o.geometry.attributes.position, ix = o.geometry.index, P = new Float32Array(pa.count * 3);
      for(let i = 0; i < pa.count; i++){
        v.fromBufferAttribute(pa, i).applyMatrix4(M);
        P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
        if(v.x < x0) x0 = v.x; if(v.x > x1) x1 = v.x; if(v.z < z0) z0 = v.z; if(v.z > z1) z1 = v.z;
      }
      const n = ix ? ix.count : pa.count;
      for(let t = 0; t + 2 < n; t += 3){
        const a = (ix ? ix.getX(t) : t) * 3, b = (ix ? ix.getX(t + 1) : t + 1) * 3, c = (ix ? ix.getX(t + 2) : t + 2) * 3;
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
        const wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
        const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        const len = Math.hypot(nx, ny, nz);
        if(len < 1e-10 || ny / len < .3) continue;                          /* ผนัง/ใต้ท้อง ไม่ใช่ผิวบน */
        tris.push(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], ny / len);
      }
    });
    if(!tris.length) return null;
    const gx0 = Math.floor(x0 / cell) - 1, gz0 = Math.floor(z0 / cell) - 1;
    const nx = Math.ceil(x1 / cell) + 2 - gx0, nz = Math.ceil(z1 / cell) + 2 - gz0;
    if(nx * nz > 160000) return null;
    const H1 = new Float32Array(nx * nz).fill(-9), N1 = new Float32Array(nx * nz);
    /* ชั้นที่ 2 = ผิวสูงสุดที่ต่ำกว่าผิวบนเกิน GAP (พื้นใต้ชายคา/ใต้หลังคาหอ) */
    const H2 = new Float32Array(nx * nz).fill(-9), N2 = new Float32Array(nx * nz), GAP = .2;
    for(let t = 0; t < tris.length; t += 10){
      const ax = tris[t], ay = tris[t + 1], az = tris[t + 2], bx = tris[t + 3], by = tris[t + 4], bz = tris[t + 5],
            cx = tris[t + 6], cy = tris[t + 7], cz = tris[t + 8], ny = tris[t + 9];
      const mnx = Math.min(ax, bx, cx), mxx = Math.max(ax, bx, cx), mnz = Math.min(az, bz, cz), mxz = Math.max(az, bz, cz);
      const e0x = bx - ax, e0z = bz - az, e1x = cx - ax, e1z = cz - az, den = e0x * e1z - e1x * e0z;
      if(Math.abs(den) < 1e-10) continue;
      const i0 = Math.max(0, Math.ceil((mnx - cell / 2) / cell - gx0 - .5)), i1 = Math.min(nx - 1, Math.floor((mxx + cell / 2) / cell - gx0 - .5));
      const j0 = Math.max(0, Math.ceil((mnz - cell / 2) / cell - gz0 - .5)), j1 = Math.min(nz - 1, Math.floor((mxz + cell / 2) / cell - gz0 - .5));
      for(let j = j0; j <= j1; j++){
        let pz = (gz0 + j + .5) * cell; pz = pz < mnz ? mnz : pz > mxz ? mxz : pz;     /* ดึงจุดเข้ากรอบสามเหลี่ยม ⇒ ของบางๆ (ขอบป้าย) ไม่หลุดกริด */
        for(let i = i0; i <= i1; i++){
          let px = (gx0 + i + .5) * cell; px = px < mnx ? mnx : px > mxx ? mxx : px;
          const qx = px - ax, qz = pz - az;
          const u = (qx * e1z - e1x * qz) / den, w = (e0x * qz - qx * e0z) / den;
          if(u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
          const h = ay + u * (by - ay) + w * (cy - ay), ci = j * nx + i;
          if(h > H1[ci] + GAP){ H2[ci] = H1[ci]; N2[ci] = N1[ci]; H1[ci] = h; N1[ci] = ny; }
          else if(h > H1[ci]){ H1[ci] = h; N1[ci] = ny; }
          else if(h < H1[ci] - GAP && h > H2[ci]){ H2[ci] = h; N2[ci] = ny; }
        }
      }
    }
    return {H1, N1, H2, N2, nx, nz, gx0, gz0, cell, cxOf: i => (gx0 + i + .5) * cell, czOf: j => (gz0 + j + .5) * cell};
  }
  /* แต่งตึก g หนึ่งหลัง — o = {key, hMin, door:{x,z} (พิกัดโลกของช่องหน้าประตู) | null, garland, wreath, lights, icicles} */
  function festoon(k, g, o){
    const T = k.THREE, cell = DK_CELL, F = topField(k, g, cell);
    BULBS.delete(o.key);
    if(!F) return;
    const {H1, N1, H2, N2, nx, nz, cxOf, czOf} = F, K = nx * nz;
    const out = new T.Group();                         /* ของแต่งทั้งหมดอยู่ในพิกัดของ g (เพิ่มเข้า g ทีเดียวตอนท้าย) */
    const H = Float32Array.from(H1), N = Float32Array.from(N1), ok = new Uint8Array(K);
    for(let c = 0; c < K; c++) ok[c] = (H[c] > o.hMin && N[c] >= .5) ? 1 : 0;
    const JUMP = .3;                                   /* ขั้นต่างระดับที่ยังนับเป็นผืนเดียว (หลังคากระจกฟันเลื่อย/คิ้วหลังคา) ⇒ หิมะคลุมต่อเนื่อง */
    const con = (a, b) => ok[a] && ok[b] && Math.abs(H[a] - H[b]) <= JUMP;
    const nb = (c, d) => { const i = c % nx, j = (c / nx) | 0;
      return d === 0 ? (i < nx - 1 ? c + 1 : -1) : d === 1 ? (i > 0 ? c - 1 : -1) : d === 2 ? (j < nz - 1 ? c + nx : -1) : (j > 0 ? c - nx : -1); };
    const comp = new Int32Array(K), cSize = [];
    const label = () => {
      comp.fill(-1); cSize.length = 0;
      for(let c = 0; c < K; c++){
        if(!ok[c] || comp[c] >= 0) continue;
        const id = cSize.length, st = [c]; comp[c] = id; let sz = 0;
        while(st.length){ const x = st.pop(); sz++;
          for(let d = 0; d < 4; d++){ const n = nb(x, d); if(n >= 0 && comp[n] < 0 && con(x, n)){ comp[n] = id; st.push(n); } } }
        cSize.push(sz);
      }
    };
    label();
    const under = new Uint8Array(K), underOk = new Uint8Array(K), Hu = new Float32Array(K);
    /* 🕳️ อุดรูกลางหลังคา: ช่องที่ถูกผืนหลังคาผืนใหญ่ล้อมไว้ (ใต้เสาธง/ปล่องไฟ/ป้าย/สัญลักษณ์ร้าน) = หลังคาต่อเนื่อง
       ความสูงต่อแนวลาดจากขอบรู (ต่อเส้นตรงจาก 2 ช่องข้างนอก) ⇒ หิมะลอดใต้ของบนหลังคา ของยังโผล่พ้นหิมะ
       (ภาพจริงรอบแรก: หิมะแหว่งเป็นวงสีหลังคารอบเสาธง/ชามก๋วยเตี๋ยวยักษ์บนหลังคา) */
    {
      const BIG = 60, big = c => ok[c] && cSize[comp[c]] >= BIG;
      const seen = new Uint8Array(K), st = [];
      for(let i = 0; i < nx; i++) [i, (nz - 1) * nx + i].forEach(c => { if(!big(c) && !seen[c]){ seen[c] = 1; st.push(c); } });
      for(let j = 0; j < nz; j++) [j * nx, j * nx + nx - 1].forEach(c => { if(!big(c) && !seen[c]){ seen[c] = 1; st.push(c); } });
      while(st.length){ const c = st.pop();
        for(let d = 0; d < 4; d++){ const n = nb(c, d); if(n >= 0 && !seen[n] && !big(n)){ seen[n] = 1; st.push(n); } } }
      const hole = new Uint8Array(K);
      for(let c = 0; c < K; c++) if(!seen[c] && !big(c)) hole[c] = 1;
      /* อุดเฉพาะรูเล็ก (≤ 24 ช่อง ≈ เสาธง/ปล่องไฟ/ฐานป้าย) */
      const hs = new Uint8Array(K);
      for(let c = 0; c < K; c++){
        if(!hole[c] || hs[c]) continue;
        const reg = [c]; hs[c] = 1;
        for(let h = 0; h < reg.length; h++) for(let d = 0; d < 4; d++){ const n = nb(reg[h], d); if(n >= 0 && hole[n] && !hs[n]){ hs[n] = 1; reg.push(n); } }
        if(reg.length > 24) reg.forEach(x => { hole[x] = 0; under[x] = 1; });   /* รูใหญ่ = ของใหญ่บนหลังคา (หอ/ห้องใต้หลังคา) มีผืนหิมะของตัวเอง */
      }
      /* ต่อแนวลาดของหลังคาเข้าไปในรู (ทีละชั้นจากขอบ) — fill(ชุดช่อง, ลึกสุดกี่ชั้น, ตารางที่เขียนลง) */
      const fill = (want, depth, Ho, onSet) => {
        const set = new Uint8Array(K);
        for(let c = 0; c < K; c++) if(big(c)) set[c] = 1;
        let front = [];
        for(let c = 0; c < K; c++) if(want[c]) front.push(c);
        for(let it = 0; it < depth && front.length; it++){
          const done = [], val = [];
          front.forEach(c=>{
            let sum = 0, n0 = 0;
            for(let d = 0; d < 4; d++){ const n = nb(c, d); if(n < 0 || !set[n]) continue;
              const n2 = nb(n, d);                       /* ต่อแนวลาด: ช่องถัดไปในทิศเดียวกัน */
              sum += (n2 >= 0 && set[n2]) ? 2 * Ho[n] - Ho[n2] : Ho[n]; n0++; }
            if(n0){ done.push(c); val.push(sum / n0); }
          });
          if(!done.length) break;
          done.forEach((c, i) => { Ho[c] = val[i]; set[c] = 1; onSet(c); });
          front = front.filter(c => !set[c]);
        }
      };
      fill(hole, 60, H, c => { N[c] = .9; ok[c] = 1; });
      /* ใต้ชายคาของของใหญ่บนหลังคา: ต่อผิวหลังคาเข้าไป 3 ชั้น (ตารางแยก Hu) ⇒ หิมะคลุมถึงโคนหอ ไม่เหลือแถบสีหลังคา
         (ภาพจริง: หอนาฬิกาโรงเรียนชายคากว้าง ⇒ หลังคาใต้ชายคาเป็นวงแดงโล่งรอบโคนหอ) */
      Hu.set(H);
      fill(under, 3, Hu, c => { underOk[c] = 1; });
      label();
    }
    /* ระยะจากขอบ (BFS) — "ขอบ" = ช่องที่ข้างๆ **ต่ำลง** (ชายคา) เท่านั้น */
    const dist = new Int16Array(K), q = [];
    const lowerNb = (c, n) => n < 0 || (!con(c, n) && H[n] < H[c] - .02);
    for(let c = 0; c < K; c++){
      if(!ok[c]) continue;
      for(let d = 0; d < 4; d++){ if(lowerNb(c, nb(c, d))){ dist[c] = 1; q.push(c); break; } }
    }
    for(let h = 0; h < q.length; h++){ const c = q[h];
      for(let d = 0; d < 4; d++){ const n = nb(c, d); if(n >= 0 && !dist[n] && con(c, n)){ dist[n] = dist[c] + 1; q.push(n); } } }
    for(let c = 0; c < K; c++) if(ok[c] && !dist[c]) dist[c] = 30;
    const cMax = cSize.map(() => 0);
    for(let c = 0; c < K; c++) if(ok[c] && dist[c] < 30 && dist[c] > cMax[comp[c]]) cMax[comp[c]] = dist[c];
    cSize.forEach((sz, i) => { if(!cMax[i] && sz > 60) cMax[i] = 4; });     /* ไม่มีขอบต่ำลงเลยแต่ผืนใหญ่ = หลังคา */
    /* ① ผืนหิมะ — marching squares บนค่า f = ระยะจากขอบ − ขอบเว้นที่เป็นคลื่นนุ่ม ⇒ เส้นขอบหิมะโค้งเรียบ ไม่เป็นขั้นบันได
       ก้อนกว้าง (หลังคา) **หิมะคลุมแค่ราวครึ่งบน** (สันหลังคา/ด้านบน) ⇒ ครึ่งล่างเห็นสีหลังคาเดิมชัด — เด็กจำร้านจากสีหลังคา
         (ผู้ใช้ตัดสิน 2026-12-04 · ข้อ 60.12 — ของเดิมเว้นขอบแค่ ~.1-.3 หิมะคลุมเกือบทั้งหลัง)
         ขอบเว้น = ครึ่งหนึ่งของ "ระยะชายคา → สันหลังคา" ของผืนนั้น (cMax) ± คลื่น · ไม่น้อยกว่าขอบเว้นเดิม · ไม่ตัดเพดานระยะ (ตัดที่ 8 = หลังคาใหญ่ไม่มีหิมะเลย)
       ก้อนกลาง (กันสาด/ฝาป้าย) คลุมเต็ม */
    const wave = (x, z) => .5 + .5 * Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.1) * Math.cos(z * 1.5 + x * .4);
    const fv = new Float32Array(K).fill(-1);
    for(let c = 0; c < K; c++){
      if(!ok[c]) continue;
      const m = cMax[comp[c]];
      if(m >= 4){ const w = wave(cxOf(c % nx), czOf((c / nx) | 0));
        fv[c] = dist[c] - Math.max(1.1 + 1.25 * w, m * (ROOF_BARE + .14 * w)); }
      else if(m >= 2) fv[c] = o.dust ? Math.min(dist[c], 4) - (o.dust + .6 * wave(cxOf(c % nx), czOf((c / nx) | 0))) : Math.min(dist[c], 3) + .2;
    }
    const pos = [], idx = [], vid = new Int32Array(K).fill(-1), evid = new Map();
    const lift = f => .045 + Math.min(Math.max(f, 0), 4) * .012;
    const vC = c => {
      if(vid[c] < 0){ vid[c] = pos.length / 3; pos.push(cxOf(c % nx), H[c] + lift(fv[c]), czOf((c / nx) | 0)); }
      return vid[c];
    };
    const vE = (a, b) => {                              /* จุดตัดเส้นขอบบนขอบช่อง a–b (ใช้ร่วมกันทั้ง 2 ช่องที่ติดกัน) */
      const key = a < b ? a * K + b : b * K + a;
      let v = evid.get(key);
      if(v == null){
        const t = fv[a] / (fv[a] - fv[b]);
        const ax = cxOf(a % nx), az = czOf((a / nx) | 0), bx = cxOf(b % nx), bz = czOf((b / nx) | 0);
        v = pos.length / 3; evid.set(key, v);
        pos.push(ax + (bx - ax) * t, H[a] + (H[b] - H[a]) * t + lift(0), az + (bz - az) * t);
      }
      return v;
    };
    const eUse = new Map();
    const tri = (A, B, C) => { idx.push(A, B, C);
      [[A, B], [B, C], [C, A]].forEach(([p, r]) => { const key = p < r ? p * 1e6 + r : r * 1e6 + p;
        const e = eUse.get(key); if(e) e.n++; else eUse.set(key, {p, r, n:1}); }); };
    for(let j = 0; j < nz - 1; j++) for(let i = 0; i < nx - 1; i++){
      const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
      if(!ok[a] || !ok[b] || !ok[d] || !ok[e]) continue;
      if(!con(a, b) || !con(a, d) || !con(b, e) || !con(d, e)) continue;
      const ring = [a, d, e, b], poly = [];               /* ลำดับนี้ = หงายขึ้น */
      for(let r = 0; r < 4; r++){
        const p = ring[r], n = ring[(r + 1) % 4];
        if(fv[p] > 0) poly.push(vC(p));
        if((fv[p] > 0) !== (fv[n] > 0)) poly.push(vE(p, n));
      }
      for(let r = 1; r + 1 < poly.length; r++) tri(poly[0], poly[r], poly[r + 1]);
    }
    if(idx.length){
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx); geo.computeVertexNormals();
      out.add(new T.Mesh(geo, k.mat(SNOW)));
      /* ขอบหนา (กระโปรงหิมะ) รอบผืน — อ่านออกว่าเป็นหิมะกองหนา ไม่ใช่หลังคาทาสีขาว
         ทิศออกนอกผืน = ขวามือของขอบตามลำดับสามเหลี่ยม (หงายขึ้น) */
      const sp = [], sn = [];
      eUse.forEach(e=>{
        if(e.n !== 1) return;
        const p = e.p * 3, r = e.r * 3;
        const ax = pos[p], ay = pos[p + 1], az = pos[p + 2], bx = pos[r], by = pos[r + 1], bz = pos[r + 2];
        let ox = -(bz - az), oz = bx - ax; const ol = Math.hypot(ox, oz) || 1; ox /= ol; oz /= ol;
        const th = .085;
        const P0 = [ax, ay, az], P1 = [bx, by, bz], P2 = [bx + ox * .012, by - th, bz + oz * .012], P3 = [ax + ox * .012, ay - th, az + oz * .012];
        [P0, P2, P1, P0, P3, P2].forEach(P => { sp.push(P[0], P[1], P[2]); sn.push(ox, .25, oz); });
      });
      if(sp.length){
        const sg = new T.BufferGeometry();
        sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
        sg.setAttribute('normal', new T.Float32BufferAttribute(sn, 3));
        out.add(new T.Mesh(sg, k.mat(SNOW2)));
      }
    }
    /* ①ข ผืนเสริมใต้ชายคาของของใหญ่บนหลังคา (เฉพาะช่องที่มีช่องใต้ชายคาอย่างน้อย 1 มุม ⇒ ไม่ซ้อนผืนหลัก) */
    {
      const hS = c => !underOk[c] ? H[c] : (H2[c] > o.hMin && N2[c] >= .5 && H2[c] > Hu[c] - .05) ? H2[c] : Hu[c];   /* ใต้ชายคามีผิวจริง (คิ้ว/ฐานหอ) ใช้ผิวนั้น */
      const okS = c => underOk[c] || (ok[c] && cSize[comp[c]] >= 60 && fv[c] > 0);
      const up = [], ui = [], uv = new Map();
      const vS = c => { let v = uv.get(c); if(v == null){ v = up.length / 3; uv.set(c, v); up.push(cxOf(c % nx), hS(c) + lift(2), czOf((c / nx) | 0)); } return v; };
      for(let j = 0; j < nz - 1; j++) for(let i = 0; i < nx - 1; i++){
        const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
        if(!(underOk[a] || underOk[b] || underOk[d] || underOk[e])) continue;
        if(!okS(a) || !okS(b) || !okS(d) || !okS(e)) continue;
        if(Math.abs(hS(a) - hS(b)) > JUMP || Math.abs(hS(a) - hS(d)) > JUMP || Math.abs(hS(b) - hS(e)) > JUMP || Math.abs(hS(d) - hS(e)) > JUMP) continue;
        const A = vS(a), B = vS(b), D = vS(d), E = vS(e);
        ui.push(A, D, B, B, D, E);
      }
      if(ui.length){
        const ug = new T.BufferGeometry();
        ug.setAttribute('position', new T.Float32BufferAttribute(up, 3));
        ug.setIndex(ui); ug.computeVertexNormals();
        out.add(new T.Mesh(ug, k.mat(SNOW)));
      }
    }
    /* ② ของชิ้นแคบ (ขอบป้าย/คิ้ว/ราว) + ยอดของชิ้นเล็กที่โผล่พ้นผืน (ปล่องไฟ/ป้าย/สัญลักษณ์ร้าน) = ก้อนหิมะเรียงตามรูป
       เพดาน 70 ก้อน/ตึก (สามเหลี่ยมไม่บาน) */
    let nBlob = 0;
    for(let c = 0; c < K && nBlob < 70; c++){
      const i = c % nx, j = (c / nx) | 0;
      let h = -9;
      if(ok[c] && cMax[comp[c]] < 2 && cSize[comp[c]] >= 2) h = H[c];
      else if(H1[c] > o.hMin && N1[c] >= .5 && H1[c] > H[c] + .12 && (i + j) % 2 === 0) h = H1[c];
      if(h < -8) continue;
      const hv = hash(c, o.key.length);
      out.add(part(k, 'blob', SNOW, cxOf(i), h + .025, czOf(j), cell * (.62 + (hv % 3) * .08), .05, cell * .66));
      nBlob++;
    }
    /* ③-⑤ ชายคา: ขอบนอกของหลังคาที่ด้านล่างโล่ง (ผิวถัดไปต่ำกว่า > .25) · เฉพาะด้านที่หันเข้ากล้อง */
    const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const wv3 = new T.Vector3(), qN = new T.Quaternion();
    g.getWorldQuaternion(qN);
    const runs = [];
    for(let d = 0; d < 4; d++){
      wv3.set(DIR[d][0], 0, DIR[d][1]).applyQuaternion(qN);
      if(wv3.x + wv3.z < .7) continue;                   /* ด้านหลังตึก (หันหนีกล้อง) ไม่ใส่ */
      const byComp = new Map();
      for(let c = 0; c < K; c++){
        if(!ok[c] || cMax[comp[c]] < 4) continue;
        const n = nb(c, d);
        const drop = n < 0 ? 99 : (con(c, n) ? 0 : H[c] - H[n]);
        if(drop < .25) continue;
        const i = c % nx, j = (c / nx) | 0, along = d < 2 ? j : i, across = d < 2 ? i : j;
        let m = byComp.get(comp[c]); if(!m){ m = new Map(); byComp.set(comp[c], m); }
        const cur = m.get(along);
        const better = cur == null || (d === 0 || d === 2 ? across > cur.across : across < cur.across);
        if(better) m.set(along, {c, across});
      }
      byComp.forEach(m=>{
        const keys = Array.from(m.keys()).sort((a, b) => a - b);
        let run = [];
        const flush = () => { if(run.length >= 5) runs.push({d, cells: run}); run = []; };
        keys.forEach(a=>{
          const it = m.get(a), last = run[run.length - 1];
          if(last && (a - last.a > 1 || Math.abs(H[it.c] - H[last.c]) > .3 || Math.abs(it.across - last.across) > 2)) flush();
          run.push({a, c: it.c, across: it.across});
        });
        flush();
      });
    }
    const bulbs = [];
    let ci = hash(o.key.length * 7, o.key.charCodeAt(0) || 1) % LIGHTS.length;
    runs.forEach(rn=>{
      const [dx, dz] = DIR[rn.d];
      /* เส้นขอบ (พิกัด g) แล้วเกลี่ยกันขั้นบันได */
      const raw = rn.cells.map(it => [cxOf(it.c % nx) + dx * cell * .5, H[it.c] - .02, czOf((it.c / nx) | 0) + dz * cell * .5]);
      const P = raw.map((p, i) => { const a = raw[Math.max(0, i - 1)], b = raw[Math.min(raw.length - 1, i + 1)];
        return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4, (a[2] + p[2] * 2 + b[2]) / 4]; });
      const L = [0]; for(let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
      const tot = L[L.length - 1]; if(tot < .5) return;
      const at = s => { let i = 1; while(i < L.length - 1 && L[i] < s) i++;
        const f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
        return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f, P[i - 1][2] + (P[i][2] - P[i - 1][2]) * f]; };
      const flat = Math.abs(P[0][1] - P[P.length - 1][1]) < .12 && Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])) < .15;
      const front = o.garland && dx === 0 && dz === 1;
      const nHook = Math.max(1, Math.round(tot / (front ? .95 : .8))), seg = tot / nHook;
      const sagOf = s => (front ? .13 : .07) * Math.sin(Math.PI * ((s % seg) / seg));
      /* ไฟประดับ: หลอดทุก ~.2 ห้อยใต้สาย */
      if(o.lights !== false){
        const nB = Math.max(2, Math.round(tot / .2));
        let prev = null;
        for(let b = 0; b <= nB; b++){
          const s = tot * b / nB, p = at(s), y = p[1] - sagOf(s) - .03;
          const wpt = new T.Vector3(p[0] + dx * .03, y, p[2] + dz * .03);
          if(!front && prev){                                /* สายไฟเขียวเข้ม (ด้านหน้ามีพวงมาลัยแทน) */
            const mx = (prev.x + wpt.x) / 2, my = (prev.y + wpt.y) / 2 + .03, mz = (prev.z + wpt.z) / 2;
            const ln = prev.distanceTo(wpt);
            const w = part(k, 'wire', WIRE, mx, my, mz, ln + .01, 1, 1);
            w.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), wpt.clone().sub(prev).normalize()); out.add(w);
          }
          prev = wpt;
          const gp = wpt.clone().applyMatrix4(g.matrixWorld);
          bulbs.push(gp.x, gp.y - .03, gp.z, ci % LIGHTS.length); ci++;
        }
      }
      /* ⑤ พวงมาลัยสน + โบว์ + ลูกเบอร์รีด้านหน้า */
      if(front){
        const nG = Math.max(4, Math.round(tot / .075));
        for(let b = 0; b <= nG; b++){
          const s = tot * b / nG, p = at(s), hv = hash(b, rn.cells.length);
          const y = p[1] - sagOf(s) + .01;
          out.add(part(k, 'bead', b % 2 ? PINE1 : PINE2, p[0] + dx * .04, y + ((hv % 3) - 1) * .012, p[2] + dz * .04 + ((hv >> 3) % 3 - 1) * .01, .062 + (hv % 4) * .006));
          if(b % 6 === 3) out.add(part(k, 'ball', BERRY, p[0] + dx * .09, y - .02, p[2] + dz * .09, .026));
        }
        for(let hk = 0; hk <= nHook; hk++){
          const p = at(Math.min(tot, hk * seg));
          const bx = p[0] + dx * .08, by = p[1] + .01, bz = p[2] + dz * .08;
          [-1, 1].forEach(sd=>{
            const lp = part(k, 'ball', RED, bx + sd * .06 * (1 - Math.abs(dx)), by + .01, bz + sd * .06 * Math.abs(dx), .055, .035, .03);
            out.add(lp);
            const tl = part(k, 'wire', RED, bx + sd * .03 * (1 - Math.abs(dx)), by - .08, bz + sd * .03 * Math.abs(dx), .12, 2.2, 1.4);
            tl.rotation.z = Math.PI / 2 + sd * .3; out.add(tl);
          });
          out.add(part(k, 'ball', RED2, bx, by, bz, .03));
        }
      }
      /* ④ น้ำแข็งย้อย — เฉพาะชายคาแนวนอน */
      if(o.icicles !== false && flat){
        const n = Math.max(2, Math.round(tot / .16));
        for(let b = 1; b < n; b++){
          const hv = hash(b * 13 + rn.d, rn.cells[0].c);
          if(hv % 5 === 0) continue;
          const s = tot * (b + ((hv % 7) - 3) * .05) / n, p = at(s), ln = .07 + (hv % 6) * .028;
          out.add(part(k, 'icicle', ICE, p[0] - dx * .01, p[1] - .03 - ln / 2, p[2] - dz * .01, .024 + (hv % 3) * .005, ln, .024 + (hv % 3) * .005));
        }
      }
    });
    if(bulbs.length) BULBS.set(o.key, bulbs);
    /* ⑥ พวงหรีดที่ประตู — ยิงเส้นจากหน้าประตูเข้าหาตัวตึกที่ความสูงกลางบาน แล้วแขวนบนผิวแรกที่ชน */
    if(o.wreath && o.door){
      const ray = new T.Raycaster(), org = new T.Vector3(o.door.x, .74, o.door.z);
      const dirW = new T.Vector3(0, 0, -1).applyQuaternion(qN);
      org.addScaledVector(dirW, -.8);
      ray.set(org, dirW); ray.far = 3.2;
      const hit = ray.intersectObject(g, true).filter(h => h.object.material && !h.object.material.transparent)[0];
      if(hit && hit.distance > .3){
        const lp = g.worldToLocal(hit.point.clone()).add(new T.Vector3(0, 0, .045));
        const w = new T.Group(); w.position.copy(lp); out.add(w);
        const ring = k.torus(.15, .055, PINE1, 12); w.add(ring);
        for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2;
          const lf = part(k, 'bead', i % 2 ? PINE2 : 0x3a9d5a, Math.cos(a) * .15, Math.sin(a) * .15, .02, .045, .045, .03); w.add(lf); }
        for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + .5;
          w.add(part(k, 'ball', i % 2 ? GOLD : BERRY, Math.cos(a) * .15, Math.sin(a) * .15, .06, .028)); }
        [-1, 1].forEach(sd=>{ w.add(part(k, 'ball', RED, sd * .05, -.16, .07, .05, .032, .03));
          const tl = part(k, 'wire', RED, sd * .035, -.24, .07, .12, 2.6, 1.4); tl.rotation.z = Math.PI / 2 + sd * .25; w.add(tl); });
        w.add(part(k, 'ball', RED2, 0, -.16, .08, .03));
        /* ⑦ ต้นสนจิ๋วประดับลูกบอล 2 ข้างประตู — เฉพาะที่พื้นข้างประตูว่างจริง (อ่านจากผิวบนสุด · ไม่ทับแผงโชว์/โต๊ะหน้าร้าน) */
        const free = (x, z) => {
          for(let dz = -.14; dz <= .14; dz += .14) for(let dx = -.14; dx <= .14; dx += .14){
            const i = Math.round((x + dx) / cell - F.gx0 - .5), j = Math.round((z + dz) / cell - F.gz0 - .5);
            if(i < 0 || j < 0 || i >= nx || j >= nz) continue;
            if(H1[j * nx + i] > .1) return false;
          }
          return true;
        };
        [-1, 1].forEach(sd=>{
          const px = lp.x + sd * .62, pz = lp.z + .16;
          if(!free(px, pz)) return;
          const t = pine(k, out, px, 0, pz, .34, {trunk:.16, ballN:5});
          const pot = k.cyl(.17, .13, .2, RED, 10); pot.position.y = .1; t.add(pot);
          const rim = k.cyl(.18, .18, .04, GOLD, 10); rim.position.y = .2; t.add(rim);
          const top = k.sphere(.07, GOLD, 8); top.position.y = 1.36; t.add(top);
        });
      }
    }
    if(k.merge && out.children.length > 1) k.merge(out);
    g.add(out);
  }

  /* ================= 🎆 พลุ (ambient ④) =================
     ภาพจริงเดิม: **พลุขาวล้วน** — instanceColor ถูกสร้างตอนยิงลูกแรก (หลังวาดเฟรมแรกไปแล้ว) shader จึงไม่รู้จักสีรายชิ้น
       ⇒ ตั้งสีให้ครบทุกชิ้น **ตั้งแต่ตอนสร้าง** (ก่อนเฟรมแรก) เสมอ
     ดอกพลุ 5 แบบ: ทรงกลม · วงแหวน · หัวใจ · ดาว · หลิวทอง (ร่วงยาว) — วงแหวน/หัวใจ/ดาววางบน "ระนาบจอ" ⇒ เด็กเห็นรูปชัดทุกลูก
     ประกายแต่ละเม็ด = แผ่นแสงนุ่มหันเข้ากล้อง + หางจาง 3 ช่วง · ขาวแวบตอนแตกแล้วค่อยเป็นสีจริง · บางลูกระยิบตอนใกล้ดับ
     กลางคืน = Additive (เรืองแสง) · กลางวัน = ผสมสีปกติ (Additive บนพื้นสว่างจะซีดเป็นขาว)
     🔒 ไม่มี PointLight · InstancedMesh 2 ก้อน · ไม่สร้าง object ระหว่างเล่น */
  const FW_PAL = [[0xff4d5e, 0xffd23f], [0x3fd16b, 0xfff07a], [0xffc531, 0xffffff], [0x4fb8ff, 0xc8f0ff], [0xff7ad0, 0xffd6f0],
                  [0xb47fe2, 0x7ee3ff], [0xff8a2a, 0xffe08a], [0xff4d5e, 0x3fd16b]];
  function makeFireworks(k, root){
    const T = k.THREE, NF = 8, NP = 48, TR = 3, PER = NP * (1 + TR), R = Math.random;
    const mat = new T.MeshBasicMaterial({map: glowTex(k), transparent:true, depthWrite:false, blending:T.AdditiveBlending});
    const geo = new T.PlaneGeometry(1, 1);
    const mk = n => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.renderOrder = 3;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(m); return m; };
    const fw = mk(NF * PER), rk = mk(NF * 6);
    const M = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), W = new T.Color(0xffffff);
    const Qc = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(CAMV.x, CAMV.y, CAMV.z));
    const zero = new T.Matrix4().makeScale(0, 0, 0);
    for(let i = 0; i < fw.count; i++){ fw.setMatrixAt(i, zero); fw.setColorAt(i, W); }
    for(let i = 0; i < rk.count; i++){ rk.setMatrixAt(i, zero); rk.setColorAt(i, W); }
    /* ทิศของดอกแต่ละแบบ (NP ทิศ) — 3 มิติ (ทรงกลม/หลิว) หรือบนระนาบจอ (วงแหวน/หัวใจ/ดาว) */
    const scr = (x, y) => [SCR_R.x * x + SCR_U.x * y, SCR_R.y * x + SCR_U.y * y, SCR_R.z * x + SCR_U.z * y];
    const SHAPE = {
      peony: Array.from({length:NP}, (_, i) => { const y = 1 - (i + .5) / NP * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        return [Math.cos(a) * r, y, Math.sin(a) * r]; }),
      ring: Array.from({length:NP}, (_, i) => { const a = i / NP * Math.PI * 2; return scr(Math.cos(a), Math.sin(a)); }),
      heart: Array.from({length:NP}, (_, i) => { const t = i / NP * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        return scr(x / 16, y / 16 + .15); }),
      star: Array.from({length:NP}, (_, i) => { const f = i / NP * 10, k0 = Math.floor(f), u = f - k0;
        const p = j => { const a = Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? .45 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; };
        const A = p(k0), B = p(k0 + 1); return scr(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u); }),
    };
    SHAPE.willow = SHAPE.peony;
    const TYPES = ['peony', 'peony', 'ring', 'heart', 'star', 'willow'];
    const sh = []; for(let i = 0; i < NF; i++) sh.push({st:0});
    let queue = 0, night = null;
    const fu = (SCR_U.x + SCR_U.z) * Math.SQRT1_2;          /* ขึ้นของจอต่อการเลื่อนเข้าหากล้อง 1 หน่วย (ค่าติดลบ) */
    const launch = (o, ctx) => {
      /* วางบน "จอ" ก่อนแล้วค่อยแปลงเป็นพิกัดโลก: ซ้าย-ขวาตามแกนจอ · ค่อนมาทางกล้องนิด · แตกในครึ่งบนของจอ (ทุกซูม)
         ⚠ บทเรียน 60.7: ยิงสูงเกิน/ถอยหลังมาก = หลุดขอบบนจอ มองไม่เห็นเลย */
      const hh = ctx.halfH || 5.2, wd = hh * (ctx.aspect || 1.4);
      const sx = (R() * 2 - 1) * wd * .6, dF = .5 + R() * 2.2, sy = hh * (.36 + R() * .28);
      o.x = ctx.cx + SCR_R.x * sx + dF * Math.SQRT1_2;
      o.z = ctx.cz + SCR_R.z * sx + dF * Math.SQRT1_2;
      o.h = Math.max(2.4, (sy - dF * fu) / SCR_U.y);
      o.st = 1; o.t = 0; o.dur = .85 + R() * .35;
      o.type = TYPES[(R() * TYPES.length) | 0];
      const pal = FW_PAL[(R() * FW_PAL.length) | 0];
      o.c1 = new T.Color(o.type === 'willow' ? 0xffc531 : pal[0]); o.c2 = new T.Color(o.type === 'willow' ? 0xfff2b0 : pal[1]);
      o.R = o.type === 'peony' ? 1.45 + R() * .4 : o.type === 'willow' ? 1.55 : 1.35 + R() * .2;
      o.R *= Math.min(1, wd / 5.5);                   /* จอแคบ (แท็บเล็ตแนวตั้ง) ดอกเล็กลงตามความกว้างจอ ไม่ทับกันเต็มจอ */
      o.life = o.type === 'willow' ? 2.8 : 2.1;
      o.g = o.type === 'willow' ? .42 : .2;
      o.crack = R() < .45;
    };
    /* ตำแหน่งประกายที่เวลา t หลังแตก: พุ่งออกแล้วชะลอ (1−e^−kt) + ร่วงตามแรงโน้มถ่วง */
    const ppos = (o, dir, t) => {
      const r = o.R * (1 - Math.exp(-3.4 * Math.max(0, t)));
      return V.set(o.x + dir[0] * r, o.h + dir[1] * r - o.g * t * t, o.z + dir[2] * r);
    };
    return {
      fire(n){ queue += Math.max(1, n | 0); },
      queued(){ return queue; },
      update(s, d, ctx){
        const nt = typeof isNightMode === 'function' && isNightMode();
        if(nt !== night){ night = nt; mat.blending = nt ? T.AdditiveBlending : T.NormalBlending; mat.needsUpdate = true; }
        if(queue > 0){ const free = sh.filter(o => o.st === 0)[0]; if(free){ launch(free, ctx); queue--; } }
        let any = false;
        for(let i = 0; i < NF; i++){
          const o = sh[i];
          if(o.st === 0) continue;
          any = true; o.t += d;
          if(o.st === 1){
            /* จรวดพุ่งขึ้น (หัวขาว) + ประกายหาง 5 เม็ดสีของลูกนั้น */
            const u = Math.min(1, o.t / o.dur);
            for(let j = 0; j < 6; j++){
              const uj = Math.max(0, u - j * .045), e = 1 - (1 - uj) * (1 - uj);
              V.set(o.x + Math.sin(uj * 9 + i) * .04, .3 + (o.h - .3) * e, o.z);
              S.setScalar(j ? .13 - j * .017 : .22); M.compose(V, Qc, S); rk.setMatrixAt(i * 6 + j, M);
              C.copy(j ? o.c2 : W); if(night) C.multiplyScalar(1 - j * .14); rk.setColorAt(i * 6 + j, C);
            }
            if(u >= 1){ o.st = 2; o.t = 0; for(let j = 0; j < 6; j++) rk.setMatrixAt(i * 6 + j, zero); }
            continue;
          }
          const L = o.life, t = o.t, dirs = SHAPE[o.type];
          if(t >= L){ o.st = 0; for(let j = 0; j < PER; j++) fw.setMatrixAt(i * PER + j, zero); continue; }
          const life = 1 - t / L;
          for(let j = 0; j < NP; j++){
            const base = i * PER + j * (1 + TR), dir = dirs[j], col = (j % 3 === 2) ? o.c2 : o.c1;
            const off = o.crack && life < .35 && ((j * 13 + Math.floor(s * 22)) % 3 === 0);    /* ระยิบตอนใกล้ดับ */
            for(let q = 0; q <= TR; q++){
              const tq = t - q * .075;
              if(tq < 0 || off){ fw.setMatrixAt(base + q, zero); continue; }
              ppos(o, dir, tq);
              const sz = (q ? .19 - q * .038 : .28) * (.35 + .65 * Math.sqrt(life)) * (o.type === 'willow' ? .85 : 1);
              S.setScalar(sz); M.compose(V, Qc, S); fw.setMatrixAt(base + q, M);
              C.copy(col).lerp(W, Math.max(0, 1 - tq / .16) * .85);            /* ขาวแวบตอนแตก */
              if(night) C.multiplyScalar((1 - q * .24) * (.45 + .55 * life));
              fw.setColorAt(base + q, C);
            }
          }
        }
        if(any){ fw.instanceMatrix.needsUpdate = true; rk.instanceMatrix.needsUpdate = true;
                 fw.instanceColor.needsUpdate = true; rk.instanceColor.needsUpdate = true; }
        fw.visible = rk.visible = any;                   /* ไม่มีพลุ = ไม่วาด (0 draw call) */
      },
    };
  }

  /* ================= 🛷 เลื่อนซานต้าบินข้ามฟ้า (ambient ⑤) =================
     ภาพจริงเดิม: เลื่อนกล่อง + กวาง 2 ตัววางหันข้าง ไม่มีสายจูง ไม่ขยับ = "ดูแบน แปลก ไม่เข้ากัน" (ผู้ใช้แจ้ง)
     แบบใหม่: เลื่อนทรงโค้ง (ExtrudeGeometry ขอบมน) + แท่นเลื่อนม้วนปลาย · ซานต้านั่งมีหน้า/หนวด/เครา/หมวก โบกมือฝั่งที่หันเข้ากล้อง
              · กวาง 4 ตัว (2 คู่) + รูดอล์ฟนำหน้าจมูกแดงเรือง · สายจูง/กระดิ่งทอง · ขาวิ่งควบ (InstancedMesh ก้อนเดียว 20 ขา)
              · หันตามทิศบิน เงยตามขึ้น-ลง · ประกายทองตามหลัง
     🛫 ทางบิน (แก้รอบ 2 · ผู้ใช้ติ 2026-12-03 "แซนต้ากระตุก · ตำแหน่งเลื่อนตามจอเด็ก"):
        ของเดิมคิดตำแหน่งจาก "จอ" **ทุกเฟรม** โดยยึดตัวเด็ก (ctx.cx/cz) ⇒ เด็กเดิน เลื่อนเดินตาม · กล้องตามตัวเด็กแบบหน่วง (lerp)
        แต่เลื่อนยึดตัวเด็กตรงๆ ⇒ บนจอเลื่อนสะดุดทุกก้าว
        ⇒ ตอนปล่อยรอบ **คิดเส้นทางในพิกัดโลกครั้งเดียว** (เริ่มนอกจอฝั่งหนึ่ง บินผ่านเหนือบริเวณที่เด็กอยู่ ไปพ้นจออีกฝั่ง ·
           ความสูงคิดจากจอ ณ ตอนปล่อย ⇒ ไม่มุดตึก) แล้วบินตามเส้นนั้นในโลกจริง — **ไม่อ่าน ctx ระหว่างบินอีกเลย**
        ⇒ ตำแหน่ง/ท่า/ขากวาง/โบกมือ ใช้นาฬิกาของตัวเอง (`clk` สะสมจาก dt ที่ถูกจำกัดแล้ว) ⇒ เฟรมสะดุดก็ไม่กระโดดตำแหน่ง
        ⇒ ทิศบินคงที่ (เส้นตรง + โค้งขึ้นลงนุ่มๆ) · เงยตามอนุพันธ์จริงของเส้น · เอียงข้างแกว่งเบาๆ
     🌙 รอบ 3 (ข้อ 60.12): บินเองทุกช่วงรวมปีใหม่ ⇒ กลางคืนต้องมองเห็น — ไฟขอบเลื่อน + โคม (วัสดุไม่รับแสงสีเดียว) ·
        วัสดุขบวน clone แยกจากเมืองแล้วเติม emissive อ่อนตอนกลางคืน · แผ่นแสงนุ่มรอบขบวน + แสงจมูกรูดอล์ฟ (แผ่น glowTex ตามจมูกจริง)
     ⚡ ตอนไม่บินซ่อนทั้งหมด (0 draw call) · ตอนบิน ~13 draw call (+2 แผ่นแสงตอนกลางคืน) · ไม่ทิ้งเงา · ไม่มี PointLight */
  const SKIN = 0xf7d3ae, MITT = 0x2f6b45, HARN = 0xb8322f, LEGC = 0x6e4529, SLED_LIT = 0xffe08a,
        NIGHT_LIFT = 0x38323e;               /* emissive ของขบวนเลื่อนตอนกลางคืน (≈ .22) — ตัวกวาง/เลื่อนไม่จมเป็นเงาดำ */
  function rod(k, g, a, b, r, col){
    const T = k.THREE, A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]);
    const m = k.cyl(r, r, A.distanceTo(B), col, 5);
    m.position.copy(A).add(B).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    g.add(m); return m;
  }
  /* กวางท่าบิน (หัวไปทาง +x · ตัวอยู่ที่ y=0) — คืนจุดหมุนขา 4 ข้าง (ขาอยู่ใน InstancedMesh แยก) */
  function flyDeer(k, g, red){
    const C1 = BROWN, C2 = TAN;
    const bd = k.box(.48, .24, .25, C1, .1); g.add(bd);
    const bl = k.box(.36, .07, .19, C2, .03); bl.position.y = -.1; g.add(bl);
    const nk = k.box(.15, .28, .14, C1, .06); nk.position.set(.21, .14, 0); nk.rotation.z = -.55; g.add(nk);
    const hd = new k.THREE.Group(); hd.position.set(.34, .3, 0); g.add(hd);
    hd.add(k.box(.21, .17, .17, C1, .07));
    const mz = k.box(.12, .1, .13, C2, .04); mz.position.set(.12, -.04, 0); hd.add(mz);
    const ns = k.sphere(.048, red ? 0xff3b3b : COAL, 8); ns.position.set(.19, -.02, 0); hd.add(ns);
    if(red) ns.material = glow(k, 0xff4040);
    [-1, 1].forEach(sd=>{
      const ew = k.sphere(.036, WHITE, 8); ew.position.set(.06, .04, .078 * sd); hd.add(ew);
      const ep = k.sphere(.022, 0x2a2030, 6); ep.position.set(.078, .04, .088 * sd); hd.add(ep);
      const ck = k.sphere(.022, 0xffa8c0, 6); ck.scale.set(1, .6, .4); ck.position.set(.1, -.03, .085 * sd); hd.add(ck);
      const ea = k.sphere(.05, C1, 6); ea.scale.set(.5, .55, 1.45); ea.position.set(-.04, .07, .12 * sd); ea.rotation.x = -.5 * sd; hd.add(ea);
      /* เขากวางทรงมน: ก้านเอนไปหลัง + กิ่งหน้า 2 กิ่ง */
      const ab = new k.THREE.Group(); ab.position.set(-.03, .09, .05 * sd); ab.rotation.set(-.35 * sd, 0, .35); hd.add(ab);
      const a1 = k.cyl(.019, .024, .24, ANTLER, 5); a1.position.y = .12; ab.add(a1);
      const a2 = k.cyl(.015, .018, .11, ANTLER, 5); a2.position.set(.045, .14, 0); a2.rotation.z = -.95; ab.add(a2);
      const a3 = k.cyl(.014, .016, .09, ANTLER, 5); a3.position.set(.03, .21, 0); a3.rotation.z = -.8; ab.add(a3);
      [[0, .245], [.09, .175], [.065, .24]].forEach(([ax, ay])=>{ const tp = k.sphere(.02, ANTLER, 5); tp.position.set(ax, ay, 0); ab.add(tp); });
    });
    const tl = k.sphere(.055, WHITE, 6); tl.position.set(-.26, .07, 0); g.add(tl);
    /* สายรัด + ปลอกคอกระดิ่ง */
    const st = k.box(.07, .27, .27, HARN, .03); st.position.set(-.06, 0, 0); g.add(st);
    const cl = k.torus(.1, .028, HARN, 10); cl.position.set(.2, .16, 0); cl.rotation.set(0, Math.PI / 2, .55); g.add(cl);
    [-1, 0, 1].forEach(i=>{ const b = k.sphere(.03, GOLD, 6); b.position.set(.26 + Math.abs(i) * -.02, .07 + i * 0, .07 * i); g.add(b); });
    return [[.15, -.08, .08, 1], [.15, -.08, -.08, 1], [-.16, -.08, .08, 0], [-.16, -.08, -.08, 0]];
  }
  function makeFlyer(k, root){
    const T = k.THREE, R = Math.random;
    /* ⚠ ทุกก้อนที่ merge ต้องประกอบตอนยังไม่มีพ่อ + ตำแหน่ง/สเกลเป็น identity แล้วค่อยวาง (mergeDecorGroup อบ matrixWorld ลงจุดยอด)
       ภาพจริงรอบแรก: ตั้งตำแหน่งกวางก่อน merge ⇒ ตัวกวางเลื่อนไป 2 เท่า หลุดจากขาทั้งฝูง */
    const team = new T.Group(); team.rotation.order = 'YZX'; team.visible = false;
    /* -- เลื่อน + ซานต้า + ถุงของขวัญ + สายจูง (ก้อนเดียว) -- */
    const sl = new T.Group();
    const shp = new T.Shape();
    shp.moveTo(-.46, .16); shp.lineTo(.26, .16);
    shp.quadraticCurveTo(.5, .16, .54, .38); shp.quadraticCurveTo(.58, .6, .42, .64);
    shp.quadraticCurveTo(.31, .66, .3, .55); shp.quadraticCurveTo(.3, .47, .22, .46);
    shp.lineTo(-.18, .46); shp.quadraticCurveTo(-.26, .46, -.28, .58);
    shp.lineTo(-.32, .76); shp.quadraticCurveTo(-.36, .88, -.5, .86); shp.quadraticCurveTo(-.62, .83, -.6, .66);
    shp.lineTo(-.54, .3); shp.quadraticCurveTo(-.52, .16, -.46, .16);
    const eg = new T.ExtrudeGeometry(shp, {depth:.48, bevelEnabled:true, bevelThickness:.05, bevelSize:.04, bevelSegments:2, curveSegments:6});
    eg.translate(0, 0, -.24);
    sl.add(new T.Mesh(eg, k.mat(RED)));
    [-1, 1].forEach(sd=>{
      const tr = k.box(.86, .035, .02, GOLD, .01); tr.position.set(-.08, .3, .3 * sd); sl.add(tr);
      const sc = k.torus(.06, .016, GOLD, 10); sc.position.set(.4, .46, .3 * sd); sl.add(sc);
      const dt = k.sphere(.025, GOLD, 6); dt.position.set(-.45, .64, .3 * sd); sl.add(dt);
      /* แท่นเลื่อนทองม้วนปลาย */
      const cv = new T.CatmullRomCurve3([[-.66, .07], [-.34, .0], [.3, .0], [.64, .05], [.8, .2], [.76, .35], [.64, .32]]
        .map(([x, y]) => new T.Vector3(x, y, .2 * sd)));
      sl.add(new T.Mesh(new T.TubeGeometry(cv, 30, .026, 5), k.mat(GOLD)));
      [-.34, .0, .32].forEach(x => rod(k, sl, [x, .0, .2 * sd], [x, .14, .2 * sd], .02, GOLD));
    });
    const seat = k.box(.42, .08, .44, GRN2, .04); seat.position.set(-.08, .53, 0); sl.add(seat);
    /* 💡 ไฟประดับขอบเลื่อน 2 ข้าง + โคมหน้าเลื่อน (วัสดุไม่รับแสง สีเดียว ⇒ merge แล้วเพิ่มแค่ 1 draw call ตอนบิน)
       ⇒ กลางคืนปีใหม่ (ข้อ 60.12 — เลื่อนบินทุกช่วงแล้ว) เห็นเลื่อนเป็นจุดไฟวิบวับ ไม่จมไปกับฟ้ามืด */
    [-1, 1].forEach(sd=>{
      for(let i = 0; i < 6; i++){ const b = new T.Mesh(geoOf(k, 'ball'), glow(k, SLED_LIT)); b.scale.setScalar(.032);
        b.position.set(-.24 + i * .09, .47, .29 * sd); sl.add(b); }
    });
    const lant = new T.Mesh(geoOf(k, 'ball'), glow(k, SLED_LIT)); lant.scale.set(.06, .075, .06); lant.position.set(.5, .72, 0); sl.add(lant);
    rod(k, sl, [.44, .58, 0], [.5, .66, 0], .012, GOLD);
    /* ซานต้า (นั่งหันไป +x) */
    const bdy = k.sphere(.2, RED, 14); bdy.scale.set(1, 1.05, 1.1); bdy.position.set(-.08, .72, 0); sl.add(bdy);
    const fur = k.torus(.17, .045, WHITE, 14); fur.rotation.x = Math.PI / 2; fur.position.set(-.08, .57, 0); sl.add(fur);
    const blt = k.torus(.2, .028, COAL, 16); blt.rotation.x = Math.PI / 2; blt.position.set(-.08, .69, 0); sl.add(blt);
    const bk = k.box(.03, .07, .09, GOLD, .01); bk.position.set(.12, .69, 0); sl.add(bk);
    const fr = k.box(.025, .2, .06, WHITE, .01); fr.position.set(.115, .8, 0); sl.add(fr);
    const col = k.torus(.12, .04, WHITE, 12); col.rotation.x = Math.PI / 2; col.position.set(-.08, .9, 0); sl.add(col);
    const hd = k.sphere(.13, SKIN, 14); hd.position.set(-.06, 1.0, 0); sl.add(hd);
    const brd = k.sphere(.13, WHITE, 12); brd.scale.set(.72, 1.0, 1.12); brd.position.set(.02, .91, 0); sl.add(brd);
    const brd2 = k.sphere(.08, WHITE, 8); brd2.position.set(.05, .83, 0); sl.add(brd2);
    [-1, 1].forEach(sd=>{
      const mu = k.sphere(.05, WHITE, 8); mu.scale.set(.9, .6, 1.4); mu.position.set(.085, .96, .045 * sd); sl.add(mu);
      const ey = k.sphere(.019, COAL, 6); ey.position.set(.1, 1.04, .048 * sd); sl.add(ey);
      const ck = k.sphere(.026, 0xffa8b8, 6); ck.scale.set(.5, .7, 1); ck.position.set(.085, .99, .085 * sd); sl.add(ck);
    });
    const ns = k.sphere(.032, 0xffb09a, 8); ns.position.set(.115, 1.0, 0); sl.add(ns);
    const hb = k.torus(.12, .042, WHITE, 14); hb.rotation.x = Math.PI / 2; hb.position.set(-.06, 1.09, 0); sl.add(hb);
    const hp = new T.Group(); hp.position.set(-.06, 1.1, 0); hp.rotation.z = .6; sl.add(hp);
    const hc = k.cone(.12, .28, RED, 12); hc.position.y = .14; hp.add(hc);
    const pp = k.sphere(.048, WHITE, 8); pp.position.y = .29; hp.add(pp);
    /* ถุงของขวัญด้านหลัง */
    const sk = k.sphere(.24, 0xb0302c, 12); sk.scale.set(1, 1.12, 1.15); sk.position.set(-.4, .8, 0); sl.add(sk);
    const tie = k.torus(.08, .025, GOLD, 8); tie.rotation.x = Math.PI / 2; tie.position.set(-.42, 1.04, 0); sl.add(tie);
    gift(k, sl, .15, .13, .15, BLUE, GOLD, -.47, 1.0, -.09, .4);
    gift(k, sl, .13, .16, .13, GRN3, RED, -.36, 1.0, .1, -.3);
    /* -- กวาง 2 คู่ + รูดอล์ฟ -- */
    const DEER = [[1.02, .66, .21, 0], [1.02, .66, -.21, 1.2], [1.74, .74, .21, 2.1], [1.74, .74, -.21, .6], [2.46, .82, 0, 3.0]];
    const deer = DEER.map(([x, y, z, ph], i)=>{
      const g = new T.Group();
      const legs = flyDeer(k, g, i === 4);
      return {g, legs, x, y, z, ph};
    });
    /* สายจูง: มือซานต้า → คู่หน้าเลื่อน · ระหว่างคู่ · คู่หลัง → รูดอล์ฟ */
    [-1, 1].forEach(sd=>{
      rod(k, sl, [.16, .66, .13 * sd], [.82, .78, .21 * sd], .011, 0x8a5a2b);
      rod(k, sl, [.5, .4, .2 * sd], [.8, .62, .21 * sd], .016, HARN);
      rod(k, sl, [1.22, .8, .21 * sd], [1.52, .86, .21 * sd], .016, HARN);
      rod(k, sl, [1.94, .88, .21 * sd], [2.26, .94, .05 * sd], .016, HARN);
    });
    if(k.merge){ k.merge(sl); deer.forEach(d => k.merge(d.g)); }
    team.add(sl);
    deer.forEach(d => { d.g.position.set(d.x, d.y, d.z); team.add(d.g); });
    /* แขนซานต้า 2 ข้าง (ขยับได้): ข้างที่หันเข้ากล้องโบกมือ อีกข้างถือสายจูง */
    const arms = [-1, 1].map(sd=>{
      const a = new T.Group();
      const sv = k.cyl(.05, .045, .24, RED, 8); sv.position.y = -.12; a.add(sv);
      const cf = k.torus(.045, .02, WHITE, 8); cf.rotation.x = Math.PI / 2; cf.position.y = -.24; a.add(cf);
      const mt = k.sphere(.05, MITT, 8); mt.position.y = -.28; a.add(mt);
      if(k.merge) k.merge(a);
      a.position.set(-.06, .84, .17 * sd); sl.add(a);
      return {g: a, sd};
    });
    /* จมูกรูดอล์ฟเรือง (แยกจากก้อนกวาง เพราะโปร่งแสง) */
    const halo = new T.Mesh(new T.SphereGeometry(.12, 10, 8), new T.MeshBasicMaterial({color:0xff5050, transparent:true, opacity:.35,
      blending:T.AdditiveBlending, depthWrite:false}));
    halo.position.set(.53, .28, 0); deer[4].g.add(halo);
    team.traverse(o => { if(o.isMesh) o.castShadow = false; });
    team.scale.setScalar(1.3); root.add(team);
    /* 🌙 กลางคืน: แสงนุ่มรอบเลื่อน (แผ่นแสงหันเข้ากล้อง + Additive) + จมูกรูดอล์ฟเรืองแรงขึ้น ⇒ มองเห็นเลื่อนบนเมืองมืด (ข้อ 60.12)
       กลางวันซ่อน (ไม่ต้องใช้) · แผ่นเดียว ไม่ทิ้งเงา */
    const glowPlane = (col, op) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: glowTex(k), color: col, transparent:true,
      opacity: op, depthWrite:false, blending:T.AdditiveBlending})); m.visible = false; m.renderOrder = 2; root.add(m); return m; };
    const aura = glowPlane(0xffe2b0, .6), noseGlow = glowPlane(0xff4040, .95);
    const AURA_AT = new T.Vector3(.35, .62, 0);           /* กลางขบวน (ระหว่างเลื่อนกับคู่กวางหน้า) ในพิกัดทีม */
    /* ตัวขบวนสว่างขึ้นตอนกลางคืน: วัสดุของเลื่อน/กวาง/ขา **clone แยกจากของเมือง** (วัสดุ toon แคชรวมทั้งเมือง — ห้ามแก้ตัวร่วม)
       แล้วเติม emissive อ่อนๆ เฉพาะกลางคืน ⇒ ตัวกวางสีน้ำตาลไม่จมเป็นเงาดำบนเมืองมืด (ไม่ใช้ไฟจริง — ห้าม PointLight) */
    const teamMats = [], matMap = new Map();
    const ownMat = o => { if(!o.isMesh || !o.material || !o.material.emissive) return;
      let m = matMap.get(o.material); if(!m){ m = o.material.clone(); matMap.set(o.material, m); teamMats.push(m); } o.material = m; };
    team.traverse(ownMat);
    /* ขา 20 ข้าง = InstancedMesh ก้อนเดียว (คิดเมทริกซ์จากตัวกวางทุกเฟรม) */
    const lg = new T.CylinderGeometry(.034, .024, .3, 6); lg.translate(0, -.15, 0);
    const legs = new T.InstancedMesh(lg, k.mat(LEGC), 20); legs.frustumCulled = false; legs.visible = false; ownMat(legs);
    legs.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(legs);
    /* ประกายทองตามหลัง */
    const NT = 90;
    const tMat = new T.MeshBasicMaterial({map: glowTex(k), transparent:true, depthWrite:false, blending:T.AdditiveBlending});
    const trail = new T.InstancedMesh(new T.PlaneGeometry(1, 1), tMat, NT); trail.frustumCulled = false; trail.renderOrder = 3;
    trail.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(trail);
    const TC = [0xffd23f, 0xffffff, 0xfff0a8, 0xc4ecff].map(c => new T.Color(c));
    const Mz = new T.Matrix4().makeScale(0, 0, 0), M = new T.Matrix4(), M2 = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
    const Qc = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(CAMV.x, CAMV.y, CAMV.z));
    const P = [];
    for(let i = 0; i < NT; i++){ P.push({t:9, life:1}); trail.setMatrixAt(i, Mz); trail.setColorAt(i, TC[i % TC.length]); }
    for(let i = 0; i < 20; i++) legs.setMatrixAt(i, Mz);
    let flyT = -1, clk = 0, side = 1, ph = 0, emit = 0, pi = 0, night = null, live = 0;
    const fu = (SCR_U.x + SCR_U.z) * Math.SQRT1_2;
    /* เส้นทางบินในพิกัดโลก (คิดครั้งเดียวตอนปล่อยรอบ) — P0 → P1 เส้นตรง + โค้งขึ้นกลางทาง ARC */
    const PATH = {x0:0, y0:0, z0:0, x1:0, y1:0, z1:0, arc:0, dur:12, len:1, ok:false};
    /* จุดบนจอ (sx ขวาจอ · sy ขึ้นจอ ห่างจากจุดยึดบนพื้น) → พิกัดโลกที่ลึกเข้ามาทางกล้อง dF (เดียวกับสูตรเดิม) */
    const scr = (cx, cz, sx, sy, out) => {
      const dF = 3.6, h = (sy - dF * fu) / SCR_U.y;
      out.x = cx + SCR_R.x * sx + dF * Math.SQRT1_2; out.y = h; out.z = cz + SCR_R.z * sx + dF * Math.SQRT1_2;
    };
    const plan = ctx => {
      const hh = ctx.halfH || 5.2, wd = hh * (ctx.aspect || 1.4) + 3.4;
      /* เริ่มต่ำกว่า/จบสูงกว่ากันเล็กน้อย (ขึ้นหรือลงสุ่มต่อรอบ) — ทั้งเส้นอยู่ครึ่งบนของจอ ณ ตอนปล่อย */
      const up = R() < .5, a = hh * (up ? .34 : .52), b = hh * (up ? .52 : .34);
      const A0 = {}, A1 = {};
      scr(ctx.cx, ctx.cz, -side * wd, a, A0); scr(ctx.cx, ctx.cz, side * wd, b, A1);
      Object.assign(PATH, {x0:A0.x, y0:A0.y, z0:A0.z, x1:A1.x, y1:A1.y, z1:A1.z, arc: hh * .1, ok:true});
      PATH.len = Math.hypot(A1.x - A0.x, A1.y - A0.y, A1.z - A0.z);
      PATH.dur = Math.max(9, Math.min(16, PATH.len / 1.75));    /* ความเร็วคงที่ ~1.75 หน่วย/วิ (ซูมออก = ทางยาวขึ้น บินนานขึ้น) */
    };
    /* ตำแหน่งบนเส้นที่ u (0..1) + อนุพันธ์ (ทิศบินจริง) — ฟังก์ชันของ u ล้วน ไม่อ่านตัวเด็ก/กล้อง */
    const at = (u, out) => out.set(PATH.x0 + (PATH.x1 - PATH.x0) * u,
                                   PATH.y0 + (PATH.y1 - PATH.y0) * u + PATH.arc * Math.sin(Math.PI * u),
                                   PATH.z0 + (PATH.z1 - PATH.z0) * u);
    const vel = (u, out) => out.set(PATH.x1 - PATH.x0, (PATH.y1 - PATH.y0) + PATH.arc * Math.PI * Math.cos(Math.PI * u), PATH.z1 - PATH.z0);
    const A = new T.Vector3(), B = new T.Vector3();
    return {
      /* force = ตอนหากวางครบ — ถ้ากำลังบินอยู่แล้วปล่อยให้บินต่อ (ไม่รีเซ็ตกลางทาง = ไม่วาร์ป) */
      go(force){ if(flyT < 0){ flyT = 0; side = R() < .5 ? 1 : -1; ph = R() * 6.28; PATH.ok = false; } },
      flying(){ return flyT >= 0; },
      /* 🧪 สคริปต์รีวิว: ตำแหน่งโลกของเลื่อน + เส้นทางที่วางไว้ (อ่านอย่างเดียว) */
      pos(){ return team.visible ? {x: team.position.x, y: team.position.y, z: team.position.z, u: flyT / PATH.dur, glow: aura.visible} : null; },
      path(){ return PATH.ok ? Object.assign({}, PATH) : null; },
      update(s, d, ctx){
        const nt = typeof isNightMode === 'function' && isNightMode();
        if(nt !== night){ night = nt; tMat.blending = nt ? T.AdditiveBlending : T.NormalBlending; tMat.needsUpdate = true;
          teamMats.forEach(m => m.emissive.setHex(nt ? NIGHT_LIFT : 0)); }
        clk += d;                                         /* นาฬิกาของเลื่อน (dt ถูกจำกัดแล้ว ⇒ เฟรมสะดุดก็ไม่กระโดด) */
        if(flyT >= 0){
          if(!PATH.ok) plan(ctx);                         /* อ่านตำแหน่งเด็ก/ซูม **ครั้งเดียว** ตอนเริ่มรอบ */
          flyT += d;
          const u = flyT / PATH.dur;
          if(u >= 1){ flyT = -1; PATH.ok = false; team.visible = legs.visible = aura.visible = noseGlow.visible = false; }
          else{
            team.visible = legs.visible = true;
            at(u, A); vel(u, B);
            const hz = Math.hypot(B.x, B.z) || 1e-6;
            team.position.copy(A);
            team.position.y += Math.sin(clk * 3.1) * .05;
            team.rotation.set(-side * .07 * Math.sin(clk * 1.3 + ph), Math.atan2(-B.z, B.x), Math.atan2(B.y, hz) * .8);
            team.updateMatrix(); team.updateMatrixWorld(true);
            aura.visible = noseGlow.visible = !!night;
            if(night){ V.copy(AURA_AT); team.localToWorld(V); aura.position.copy(V); aura.quaternion.copy(Qc);
              aura.scale.setScalar(4.6 + .25 * Math.sin(clk * 2.2)); }
            /* กวางขยับขึ้นลงคนละจังหวะ + ขาวิ่งควบ (ขาหน้าพับไปหน้า ขาหลังเหยียดไปหลัง) */
            let li = 0;
            deer.forEach(dr=>{
              dr.g.position.y = dr.y + Math.sin(clk * 7 + dr.ph) * .035; dr.g.updateMatrix();
              dr.legs.forEach(([lx, ly, lz, front])=>{
                const a = front ? .75 + .5 * Math.sin(clk * 9 + dr.ph) : -.8 + .5 * Math.sin(clk * 9 + dr.ph + Math.PI);
                M.copy(team.matrix).multiply(dr.g.matrix).multiply(M2.makeTranslation(lx, ly, lz)).multiply(M2.makeRotationZ(a));
                legs.setMatrixAt(li++, M);
              });
            });
            legs.instanceMatrix.needsUpdate = true;
            /* 🔴 แสงจมูกรูดอล์ฟ (กลางคืน) — แผ่นแสงนุ่มหันเข้ากล้อง ตามจมูกจริง (กวางตัวหน้าขยับขึ้นลง) เต้นเบาๆ */
            if(night){ V.set(.53, .28, 0).applyMatrix4(deer[4].g.matrix).applyMatrix4(team.matrixWorld);
              noseGlow.position.copy(V); noseGlow.quaternion.copy(Qc); noseGlow.scale.setScalar(1.05 + .15 * Math.sin(clk * 5)); }
            /* โบกมือฝั่งที่หันเข้ากล้อง: ฝั่ง +z ของทีมหันเข้ากล้องเมื่อบินไปทางขวาของจอ */
            arms.forEach(a=>{
              if(a.sd === side){ a.g.rotation.set(-a.sd * (2.15 + .3 * Math.sin(clk * 8)), 0, .25 * Math.sin(clk * 8 + 1)); }
              else a.g.rotation.set(0, 0, 1.15);
            });
            /* ปล่อยประกายจากท้ายเลื่อน */
            emit += d * 42;
            while(emit >= 1){
              emit--;
              const p = P[pi]; pi = (pi + 1) % NT;
              V.set(-.62 + R() * .2, .15 + R() * .4, (R() - .5) * .45); team.localToWorld(V);
              p.x = V.x; p.y = V.y; p.z = V.z; p.vx = (R() - .5) * .3; p.vy = -.25 - R() * .3; p.vz = (R() - .5) * .3;
              p.t = 0; p.life = 1.1 + R() * .8; p.c = (R() * TC.length) | 0;
            }
          }
        }
        /* ประกายบินต่อ/จางหายแม้เลื่อนบินพ้นจอไปแล้ว */
        live = 0;
        for(let i = 0; i < NT; i++){
          const p = P[i];
          if(p.t >= p.life){ trail.setMatrixAt(i, Mz); continue; }
          live++;
          p.t += d; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d;
          const f = Math.max(0, 1 - p.t / p.life);
          V.set(p.x, p.y, p.z); S.setScalar(.2 * Math.pow(f, .6) + .02); M.compose(V, Qc, S); trail.setMatrixAt(i, M);
          C.copy(TC[p.c]); if(night) C.multiplyScalar(.35 + .65 * f);
          trail.setColorAt(i, C);
        }
        trail.visible = live > 0 || flyT >= 0;
        if(trail.visible){ trail.instanceMatrix.needsUpdate = true; trail.instanceColor.needsUpdate = true; }
      },
    };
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
    /* 🌙 ปีใหม่: กลางคืนโทนน้ำเงินเข้มกว่าคืนปกติ ⇒ ไฟประดับ/พลุ/เลื่อนบินเด่น (ไม่ย้อมพื้น ไม่มีม่าน)
       ผู้ใช้ตัดสิน 2026-12-04 (ข้อ 60.12): ของเดิม {hi .47 · di .36} "ใกล้สีโพล้เพล้" ⇒ มืดลงอีก แต่ยังต้องเห็นทาง/ตัวละคร/ป้ายชัด
       และ **ไม่มืดเท่าคืนฮาโลวีน** (ฮาโลวีนมีม่านม่วง) — วัดความสว่างภาพจริงเทียบ 3 แบบไว้ในข้อ 60.12 */
    light: NY ? {night: {hi:.45, di:.335, hc:0x7f90d9, hg:0x283062, dc:0xa8b8f3}} : null,
    badge: BADGE,
    shopSign: {text: NY ? 'ของปีใหม่' : 'ของคริสต์มาส', bg:'#c62f2b', edge:'#f4c542', fg:'#ffffff'},
    /* 🧊 บ่อน้ำใหญ่กลายเป็นลานสเก็ตน้ำแข็ง (hook ทั่วไป `pondIce` ใน js/house.js — ไม่รู้จักชื่อเทศกาล)
       ⚠ ตกปลาในบ่อปิดชั่วคราว (เหลือจุดตกปลาริมทะเล) · เควสต์ตกปลาสั่งเฉพาะปลาทะเล */
    pondIce: true,
    /* 🧊 น้ำทั้งเมือง (บ่อ + แม่น้ำ + คลอง + ทะเล) เป็นน้ำแข็ง เด็กเดิน/สเก็ตได้ทั่ว (ผู้ใช้สั่ง 2026-12-03 · ข้อ 60.10)
       hook ทั่วไป `waterIce` ใน js/house.js ครอบ `pondIce` ทุกจุด · สะพาน/ท่าไม้คงเดิม · เรือแช่แข็งนิ่งกลางทะเล */
    waterIce: true,
    /* 🎣 ปิดตกปลาทั้งเมืองช่วงเทศกาล (ผู้ใช้สั่ง) — ไม่มีจุดตกปลา · ไม่แจกเควสต์ตกปลา · บทสอนตกปลาเลื่อนไปหลังเทศกาล
       สมุดปลา/ขายปลาที่มีอยู่ยังใช้ได้ · ลุงตกปลาที่ท่าในบ่อพักงาน (`hideNpcs`) */
    noFishing: true,
    fishOffText: 'น้ำในเมืองเป็นน้ำแข็งหมดเลย ปลาไปนอนอุ่นๆ ใต้น้ำแข็งแล้ว ลุงตกปลาก็พักงานอยู่บ้าน หลังหน้าหนาวค่อยมาตกปลากันนะ',
    hideNpcs: ['npc-fisher'],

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
              'บ่อ แม่น้ำ และทะเลกลายเป็นน้ำแข็งหมดแล้ว ไปเล่นสเก็ตกันได้นะ'],
       quest:'ช่วยงานเราหน่อยได้ไหม? เสร็จแล้วเรามีของแต่งตุ๊กตาหิมะให้หนูนะ!'},
    ],

    /* 🎉 popup ต้อนรับ + หน้ารายละเอียด */
    welcome: {
      title: NY ? 'สวัสดีปีใหม่ ' + NEWYEAR + '!' : 'สุขสันต์วันคริสต์มาส!',          /* ปี ค.ศ. (ผู้ใช้สั่ง 2026-12-03 ใช้ ค.ศ. ทั้งระบบ) */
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
      {icon: SKATE_SVG, title:'ลานสเก็ตน้ำแข็ง', text:'บ่อ แม่น้ำ และทะเลกลายเป็นน้ำแข็งหมดแล้ว เดินขึ้นไปบนน้ำแข็งตรงไหนก็ได้จะไถลสเก็ตไปมา'},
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
        const yy = String(NEWYEAR);            /* ปี ค.ศ. — ผู้ใช้สั่ง 2026-12-03 ให้ใช้ ค.ศ. ทั้งระบบ (เดิม พ.ศ.) */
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
    /* ❄️ พื้นหญ้าหน้าหนาว (คีย์ทั่วไป `ground` — ตัววาดพื้น clone วัสดุก่อนเปลี่ยนสี ⇒ ของเด็กไม่เปลี่ยนตาม)
       🔒 ผู้ใช้สั่งใหม่ 2026-12-03 (ทับมติ 60.1 "สีพื้นเมืองเดิม"): พื้นต้องเข้าธีมหน้าหนาว
       ⇒ หญ้าหิมะคลุมโทนขาวอมฟ้าสลับเขียวซีด (ยังเห็นลายข้าวหลามตัด) · ทาง/ลานสีน้ำตาลอุ่นเดิมตัดกับพื้นชัด
       ⇒ ทรายชายหาดแค่ซีดลงนิดเดียว (ยังเป็นหาด) · กอหญ้าริมถนน (`tuft`) เป็นก้อนหิมะเล็ก
       ⚠ ภาพจริงรอบแรก: พื้นสว่างเกิน (0xd3e3ea) ⇒ ทั้งจอขาวโพลน กองหิมะ/หมวกหิมะกลืนหายไปกับพื้น ⇒ ลดลงเป็นฟ้าซีด/เขียวซีด
       ⚠ ไม่มีคีย์ `water` — ผิวน้ำ/น้ำแข็งเป็นงานของ branch feature/xmas-sys
       🏖️ หาดทราย (ข้อ 60.12 · ผู้ใช้ตัดสิน "ของเดิมแต่หิมะเกาะ"): ลายตารางทราย 2 เฉดเดิม → **ช่องอ่อน = ทรายมีหิมะโรย (ขาวอมครีม)
          · ช่องเข้ม = ทรายเหลืองชัดขึ้นนิด** ⇒ อ่านเป็น "หาดทรายที่หิมะโรยเป็นหย่อม" ยังดูออกว่าเป็นชายหาด (ไม่ขาวทั้งผืน)
          ทรายเปียกริมน้ำแข็ง (s3) เข้มกว่าเดิมเล็กน้อย ⇒ ขอบหาดกับลานน้ำแข็งแยกกันชัด */
    ground: {g1:0xc4d7e2, g2:0xb2cbc8, s1:0xebe4d3, s2:0xe3cfa7, s3:0xcdb68f, tuft:0xf2f8fc},
    /* เขย่าต้นไม้แล้วร่วงเป็นปุยหิมะ (แทนใบไม้) */
    leafColors: [0xffffff, 0xeaf5ff, 0xd7ebff],
    /* 🔁 สลับต้นไม้/พุ่ม/ดอกไม้ของฉากเป็นแบบหน้าหนาว (hook ทั่วไป `swap` · ช่องเดิม ชนิดเดิม · ดูหัวข้อ 🌲 ด้านบน)
       kind: wild (tree · tree-round · pine · bush · mushroom) · pot · hedge · bed · field · sprig · flower · sun · path */
    swap(k, kind, rec){
      const T = k.THREE;
      if(kind === 'beach' || kind === 'pool'){
        /* ⛱️ ร่มชายหาด/ร่มโต๊ะริมสระ → ร่มหุบมีหิมะเกาะ (ข้อ 60.12) · ของอื่นของชายหาดใช้ของเดิม + `dress` แต่งเพิ่ม */
        if(!rec || rec.kind !== 'umbrella') return null;
        const g = new T.Group(), sd = hash(rec.x, rec.z);
        if(kind === 'beach'){
          foldedUmbrella(k, g, {pole:[.045, 1.32, 0xf7f3ee], y0:.58, y1:1.3, rMax:.2, c1:0xef6a58, c2:0xfff3e0, knob:0xffd54f}, sd);
          snowTuft(k, g, .04, .03, .2);
          sandDust(k, g, sd, 2, .5);
        }else{
          const base = k.cyl(.24, .28, .14, 0xe0e6ea, 12); base.position.y = .07; g.add(base);
          const tbl = k.cyl(.3, .28, .06, 0xfffaf0, 12); tbl.position.y = .58; g.add(tbl);
          g.add(wpart(k, 'dome', SNOW, .03, .61, .02, .25, .045, .25));
          foldedUmbrella(k, g, {pole:[.05, 1.64, 0xfffaf0], y0:.92, y1:1.62, rMax:.17, c1:0xff8a65, c2:0xfffaf0, knob:0xffd54f}, sd);
          snowTuft(k, g, .2, .14, .14);
        }
        return g;
      }
      if(kind === 'wild'){
        const id = rec.id, h = hash(rec.x, rec.z);
        if(id === 'pine'){
          const g = new T.Group();
          snowPine(k, g, 0, 0, 0, {s: .94 + (h % 7) * .02, ph: h % 5, rot: rec.rot, orn: h % 7 === 0 ? 5 : 0, star: h % 14 === 0});
          return g;
        }
        if(id === 'tree' || id === 'tree-round') return snowTree(k, rec, id === 'tree');
        if(id === 'bush'){
          const g = new T.Group();
          hollyBush(k, g, [[0, .28, 0, .34], [.28, .24, .05, .26], [-.26, .26, -.04, .24], [.05, .36, -.2, .22]], h, rec.rot, h % 2 === 0);
          return g;
        }
        if(id === 'mushroom'){
          /* เห็ดหมวกแดงจุดขาว + หมวกหิมะ (ทรง/ขนาดเดิม) */
          const g = new T.Group();
          const st = k.cyl(.13, .16, .4, 0xfff8e1, 9); st.position.y = .2; g.add(st);
          g.add(wpart(k, 'leaf', [RED, 0xef5350, 0xff7043][h % 3], 0, .46, 0, .32, .2, .32));
          g.add(wpart(k, 'dome', SNOW, 0, .51, 0, .34, .17, .34));
          /* จุดขาวที่ขอบหมวกด้านที่หันเข้ากล้อง (ด้านบนเป็นหิมะแล้ว) */
          const fa = faceA(rec.rot);
          [-.6, 0, .6].forEach((da, i) => g.add(wpart(k, 'ball', WHITE, Math.cos(fa + da) * .3, .43 + (i % 2) * .03, Math.sin(fa + da) * .3, .045)));
          return g;
        }
        return null;
      }
      if(kind === 'hedge'){
        const g = new T.Group(), h = hash(rec.x, rec.z), r = rndOf(h);
        const soil = k.box(.98, .1, .98, 0xbcd1dc, .04); soil.position.y = .05; g.add(soil);
        const L = [[0, 0, .42], [-.26, .12, .3], [.27, -.1, .31], [.05, -.26, .26]]
          .map(p => [p[0] + (r() - .5) * .12, .34 + (r() - .2) * .1, p[1] + (r() - .5) * .12, p[2]]);
        hollyBush(k, g, L, h, 0, h % 3 === 0);
        return g;
      }
      if(kind === 'pot'){
        /* กระถางแดงขอบทอง + สนจิ๋วหิมะเกาะประดับลูกบอล */
        const g = new T.Group();
        const pot = k.cyl(.3, .22, .42, RED, 12); pot.position.y = .21; g.add(pot);
        const rim = k.cyl(.33, .33, .09, GOLD, 12); rim.position.y = .4; g.add(rim);
        snowPine(k, g, 0, .42, 0, {s: .42, orn: 4, star: true, rot: 0});
        return g;
      }
      if(kind === 'bed'){
        /* กระบะดอกไม้: กรอบไม้เดิม · ดินน้ำตาลมีหิมะเป็นหย่อม · ดอกคริสต์มาสแดงสลับคริสต์มาสโรสขาว + ไซคลาเมนบ้าง */
        const g = new T.Group(), w = rec.x1 - rec.x0 + 1, d = rec.z1 - rec.z0 + 1, r = rndOf((rec.i | 0) * 977 + 31);
        for(let i = 0; i < 4; i++) r();                     /* LCG เมล็ดเล็ก ค่าแรกๆ เกาะกลุ่ม ⇒ ทิ้งก่อน */
        const frame = k.box(w - .12, .26, d - .12, 0xe0b487, .07); frame.position.y = .13; g.add(frame);
        /* ดินสีน้ำตาลเดิม (ภาพจริงรอบแรก: ดินขาวทั้งกระบะ ⇒ ดอกขาวหายกลืน กระบะดูโล่ง) */
        const soil = k.box(w - .5, .3, d - .5, 0x8d6e63, .06); soil.position.y = .15; g.add(soil);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz])=>{
          g.add(wpart(k, 'ball', [RED, GOLD][(sx + sz + 2) / 2 % 2], sx * (w / 2 - .14), .3, sz * (d / 2 - .14), .085)); });
        /* ปลูกเป็นตารางเยื้องเล็กน้อย (ภาพจริง: สุ่มล้วนแล้วดอกไปกองมุมเดียว กระบะโหว่) */
        const nx = Math.max(2, Math.round((w - .7) / .32)), nz = Math.max(2, Math.round((d - .7) / .32));
        let i = 0;
        for(let a = 0; a < nx; a++) for(let b = 0; b < nz; b++, i++){
          const fx = ((a + .5) / nx - .5) * (w - .78) + (r() - .5) * .08, fz = ((b + .5) / nz - .5) * (d - .78) + (r() - .5) * .08;
          winterFlower(k, g, (a + b) % 4 === 3 ? 2 : (a + b) % 2, fx, fz, .3 + .24 + r() * .14, 1.3, i + (rec.i | 0));
        }
        /* หิมะนูนบนดินแทนกอหญ้า (ยกขึ้นบนผิวดิน .3) */
        for(let i = 0; i < Math.round(w * d); i++) g.add(wpart(k, 'tuft', SNOW, (r() - .5) * (w - .7), .3, (r() - .5) * (d - .7), .16, .07, .16));
        return g;
      }
      if(kind === 'field' || kind === 'sprig' || kind === 'flower'){
        /* ทุ่ง/ดอกไม้ริมทาง: แถบสีตามแถวเหมือนเดิม (แดง · ขาว · ชมพู) + กองหิมะเตี้ยแทนกอหญ้า */
        const g = new T.Group(), h = hash(rec.x, rec.z) + (rec.i | 0), r = rndOf(h);
        const band = (rec.opt && rec.opt.band != null) ? rec.opt.band : (rec.band != null ? rec.band : h);
        const base = kind === 'flower' ? 1 : ((rec.opt && rec.opt.base) != null ? rec.opt.base : (kind === 'field' ? 3 : 1));
        const n = kind === 'flower' ? 2 : base + ((rec.x + rec.z) % 3);
        const spread = kind === 'flower' ? .4 : .82;            /* ดอกไม้เดี่ยว: แกนหลักเลื่อนจุดให้เองแล้ว (+.22, −.18) */
        for(let i = 0; i < n; i++){
          const fx = (r() - .5) * spread, fz = (r() - .5) * spread;
          winterFlower(k, g, ((band | 0) + (i % 3 === 2 ? 1 : 0)) % 3, fx, fz, .22 + r() * .16, 1, h + i);
        }
        snowTuft(k, g, (r() - .5) * .7, (r() - .5) * .7, .17);
        return g;
      }
      if(kind === 'sun'){
        /* 🎄 ไร่ต้นคริสต์มาส (แทนทุ่งทานตะวัน · ช่องบล็อกเท่าเดิม) — สนจิ๋วหิมะเกาะช่องละ 1 ต้น บางต้นมีลูกบอล/ดาว */
        const g = new T.Group(), h = hash(rec.x, rec.z), r = rndOf(h);
        snowPine(k, g, (r() - .5) * .2, 0, (r() - .5) * .2, {s: .62 + r() * .14, ph: h % 5, rot: 0, orn: h % 3 === 0 ? 4 : 0, star: h % 6 === 0});
        snowTuft(k, g, (r() - .5) * .6, (r() - .5) * .6, .2);
        if(h % 4 === 1) gift(k, g, .16, .13, .16, [BLUE, GRN3, RED][h % 3], GOLD, .28, 0, .22, .3);
        return g;
      }
      if(kind === 'path'){
        /* ทางเดินดินกลางทุ่ง (ทรงเดิม · เดินได้เหมือนเดิม) — ขอบทางเป็นกองหิมะแทนกอหญ้า */
        const g = new T.Group(), r = rndOf(hash(rec.x, rec.z) + 7);
        const road = k.box(1.02, .07, .84, 0xd0b483, .06); road.position.y = .035; g.add(road);
        for(let i = 0; i < 3; i++){ const st = k.cyl(.13, .15, .05, 0xc5a370, 7); st.position.set((r() - .5) * .8, .07, (r() - .5) * .6); g.add(st); }
        [-1, 1].forEach(sg => snowTuft(k, g, (r() - .5) * .7, sg * .46, .17));
        return g;
      }
      return null;
    },
    /* ❄️ หิมะบนยอดต้นไม้/พุ่มไม้ของฉาก (hook `dress` — ต้นเดิม ตำแหน่งเดิม แค่มีหิมะเกาะ)
       วัดขอบเขตจากโมเดลจริง ⇒ ต้นทุกแบบ/ทุกขนาดได้หมวกหิมะพอดียอด
       (ตั้งแต่รอบ 2 ต้นไม้ป่าทุกชนิดผ่าน `swap` แล้ว ⇒ ตัวนี้เหลือเป็นทางถอยถ้า swap คืน null) */
    dress(k, kind, g, info){
      if(!g) return;
      /* 🏖️ ของชายหาด/สระโรงแรม (hook ทั่วไป 'beach' · 'pool' ข้อ 60.12) — หิมะเกาะ + ไฟพันต้นมะพร้าว (ดู beachDress) */
      if(kind === 'beach' || kind === 'pool'){ if(info) beachDress(k, kind, g, info); return; }
      /* 🏠 ตึก/ร้าน · บ้านหนู · รถเข็นขายของ — หิมะบนหลังคา + ไฟประดับ + น้ำแข็งย้อย + พวงมาลัย + พวงหรีด (ดู festoon) */
      if(kind === 'lot' || kind === 'house'){
        festoon(k, g, {key: kind === 'house' ? 'house' : 'lot:' + (info && info.id || ''), hMin: .95,
                       door: info && info.door, garland: true, wreath: true});
        return;
      }
      if(kind === 'cart'){
        festoon(k, g, {key: 'cart:' + (info ? info.x + ',' + info.z : ''), hMin: .7, door: null, garland: false, wreath: false, icicles: false, dust: 1.1});
        return;
      }
      if(kind === 'arch'){
        /* 🌿 ซุ้มเถาไม้/ดอกไม้ (ลานน้ำพุ · ทุ่งดอกไม้) → พวงมาลัยสนหน้าหนาว: เถาเขียวมะนาวเป็นใบสนเข้ม · ดอกชมพู/ม่วง → แดง ·
           ดอกเหลือง/เกสร → ทอง (เหมือนลูกบอลประดับ) · ก้อนหิมะบนหัวเสา 2 ข้าง + โบว์แดงกลางคาน 2 หน้า
           เปลี่ยนวัสดุทีละชิ้นเป็นวัสดุแคชสีใหม่ (ไม่แก้ค่าสีของวัสดุร่วม ⇒ ของอื่นที่ใช้สีเดียวกันไม่เปลี่ยนตาม) */
        const RE = {0x8fd06c: PINE1, 0xff8fb3: RED, 0xb388ff: BERRY, 0xffd54f: GOLD, 0xfff176: GOLD};
        g.traverse(o=>{
          if(!o.isMesh || !o.material || !o.material.color) return;
          const to = RE[o.material.color.getHex()];
          if(to != null) o.material = k.mat(to);
        });
        g.updateMatrixWorld(true);
        const bb = new k.THREE.Box3().setFromObject(g);
        if(!isFinite(bb.max.y)) return;
        const top = bb.max.y, half = (bb.max.z - bb.min.z) / 2 - .1;
        [-1, 1].forEach(sd=>{
          g.add(wpart(k, 'tuft', SNOW, 0, top - .08, sd * half, .16, .1, .16));
          /* โบว์แดง 2 หน้า (ซุ้มถูกหมุนได้ ⇒ ใส่ทั้งหน้า/หลัง หน้าที่หันหนีกล้องมองไม่เห็นอยู่แล้ว) */
          [-.12, .12].forEach(lx => g.add(wpart(k, 'ball', RED, sd * .14, top - .2, lx, .06, .04, .05)));
          g.add(wpart(k, 'ball', RED2, sd * .15, top - .2, 0, .035));
        });
        return;
      }
      if(kind !== 'wild') return;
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

      /* ---- ⑥ ไฟประดับตามชายคาตึก/บ้าน/รถเข็นทั้งเมือง (ตำแหน่งจาก festoon ตอนสร้างฉาก) ----
         หลอด = InstancedMesh ก้อนเดียวทั้งเมือง · กลางคืนมีวงแสงนุ่มรอบหลอด (แผ่นหันเข้ากล้อง + Additive) ก้อนที่ 2
         ⚠ ตั้งสีให้ครบ **ก่อนวาดเฟรมแรก** — instanceColor ที่เกิดทีหลัง shader ไม่รู้จัก = หลอดขาวทั้งเมือง (บั๊กพลุสีขาวเดิม) */
      const TCOL = LIGHTS.map(c => new T.Color(c)), TDIM = LIGHTS.map(c => new T.Color(c).multiplyScalar(.42));
      let nBulb = 0; BULBS.forEach(a => { nBulb += a.length / 4; });
      let town = null, halo = null, twT = -1;
      const TB = [];
      if(nBulb){
        const bg = new T.OctahedronGeometry(.062, 0); bg.scale(1, 1.35, 1);
        town = inst(bg, new T.MeshBasicMaterial({color:0xffffff}), nBulb);
        halo = inst(new T.PlaneGeometry(.36, .36), new T.MeshBasicMaterial({map: glowTex(k), transparent:true, depthWrite:false,
          blending:T.AdditiveBlending, opacity:.9}), nBulb);
        const Qc = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(CAMV.x, CAMV.y, CAMV.z));
        let bi = 0;
        BULBS.forEach(a => { for(let i = 0; i < a.length; i += 4){
          V.set(a[i], a[i + 1], a[i + 2]); S.setScalar(1);
          M.compose(V, Q0, S); town.setMatrixAt(bi, M);
          M.compose(V, Qc, S); halo.setMatrixAt(bi, M);
          town.setColorAt(bi, TCOL[a[i + 3]]); halo.setColorAt(bi, TCOL[a[i + 3]]);
          TB.push(a[i + 3]); bi++; } });
        [town, halo].forEach(m => { m.instanceMatrix.setUsage(T.StaticDrawUsage); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
        halo.visible = false; halo.renderOrder = 2;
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

      /* ---- ④ พลุ (ดู makeFireworks) ---- */
      const FW = makeFireworks(k, root);
      FX.fireworks = n => FW.fire(n);
      FX.burstNow = () => FW.queued();
      let nextAuto = 3.5;

      /* ---- ⑤ เลื่อนซานต้าบินข้ามฟ้า (ดู makeFlyer) ---- */
      const FLY = makeFlyer(k, root);
      let nextFly = 25;
      FX.sleigh = force => FLY.go(force);
      FX.flying = () => FLY.flying();
      FX.flyPos = () => FLY.pos();            /* 🧪 สคริปต์รีวิว: พิสูจน์ว่าบินในพิกัดโลก ไม่ตามตัวเด็ก */
      FX.flyPath = () => FLY.path();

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
          /* ⑥ ไฟชายคา: หรี่สลับทีละหลอดเบาๆ (ไม่กะพริบรัว) · วงแสงเฉพาะกลางคืน */
          if(town){
            const night = typeof isNightMode === 'function' && isNightMode();
            halo.visible = night;
            const tw = Math.floor(s / .55);
            if(tw !== twT){
              twT = tw;
              for(let i = 0; i < TB.length; i++){ const c = ((i * 7 + tw) % 6 === 0) ? TDIM[TB[i]] : TCOL[TB[i]];
                town.setColorAt(i, c); if(night) halo.setColorAt(i, c); }
              town.instanceColor.needsUpdate = true; if(night) halo.instanceColor.needsUpdate = true;
            }
          }
          /* ④ พลุ — ช่วงปีใหม่ยิงเองเป็นระยะ (ทีละ 1-2 ลูก) */
          if(NY){ nextAuto -= d; if(nextAuto <= 0){ FW.fire(R() < .3 ? 2 : 1); nextAuto = 1.6 + R() * 2.0; } }
          FW.update(s, d, ctx);
          /* ⑤ เลื่อนบิน — **บินผ่านเองทุก ~90 วิ ทุกช่วง รวมปีใหม่** (ผู้ใช้ตัดสิน 2026-12-04 · ข้อ 60.12 — เดิมปีใหม่บินเฉพาะตอนหากวางครบ)
             + ตอนหากวางครบ (สั่งซ้ำกลางทาง = บินต่อ) · กลางคืนมีแสงนุ่มรอบเลื่อน/ไฟขอบเลื่อน/จมูกรูดอล์ฟเรือง (ดู makeFlyer) */
          if(!FLY.flying()){ nextFly -= d; if(nextFly <= 0){ FLY.go(); nextFly = 80 + R() * 30; } }
          FLY.update(s, d, ctx);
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
