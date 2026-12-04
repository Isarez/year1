/* ============================================================
   บ้านของหนู — คลังเฟอร์นิเจอร์/ของตกแต่ง (เฟส 3)
   สร้างด้วยโค้ด (procedural, primitives) สไตล์ blocky/voxel + toon เดียวกับตัวละคร/สัตว์
   ไฟล์นี้ประกาศ global HOUSE_FURNITURE(kit) คืน catalog ให้ js/house.js เรียกใช้
   (โหลดหลัง app.js ก่อน house.js — ไม่แตะ DOM/ตัวแปร app เอง มีแค่ factory เดียว)

   แต่ละชิ้น (item):
     id      รหัสไม่ซ้ำ (ผูก save/inventory)
     name    ชื่อไทยโชว์ในกล่องเลือก
     cat     หมวด (ผูกแท็บในกล่อง edit)
     scope   'in' | 'out'  (โชว์เฉพาะฉากที่ตรงกัน)
     emoji   ไอคอนย่อในกล่องเลือก
     fw, fd  ขนาดฐาน (ช่อง) ตอน rot 0  (กว้างแกน x × ลึกแกน z) ค่าปริยาย 1×1
     block   บล็อกทางเดินไหม (ปริยาย true; พรม/ทางเดิน = false เดินผ่านได้)
     colors  พาเลตต์สี (ถ้ามี) — ชิ้นเดียวเลือกได้หลายสี, index 0 = ปริยาย
     action  ชนิด interaction ('sit'|'sleep'|'bounce'|'spin'|'toggle') ปริยาย 'bounce'
     leafy   แตะแล้วมีใบไม้ร่วง (ต้นไม้/พุ่ม) · leafyTall = ต้นสูง ใบร่วงจากที่สูงและเยอะกว่า
     flat    เป็น "พื้น" ไม่ใช่ของเล่น (แผ่นทางเดิน) — แตะแล้วเดินไปตรงนั้นเหมือนแตะพื้นปกติ
     sit     {dz,dx,ry,sy} จุดที่เด็กไปยืน/นั่งสัมพัทธ์กับชิ้น (สำหรับ action sit/sleep)
     build(g, col, k)  ใส่ meshes ลง group g (หันหน้าไป +z, กึ่งกลางที่ origin,
                        ขนาดพอดี fw×fd ช่อง ช่องละ 1 หน่วย)
   ============================================================ */
(function(){
  'use strict';

  window.HOUSE_FURNITURE = function(k){
    const T = k.THREE;
    const box = k.box, ball = k.ball, cyl = k.cyl, cone = k.cone, torus = k.torus;
    const mat = k.mat, shade = k.shade;
    const petShadeF = shade;   /* ชื่อสั้นสำหรับบล็อกเครื่องดนตรีเฟส 9 (ตัวเดียวกับ shade) */

    /* พาเลตต์สีร่วม */
    const WOOD   = [0xc98d4e, 0xe0b878, 0x9c6238, 0xd7a86e, 0xb5835a];
    const FABRIC = [0xef9a9a, 0xffcc80, 0xa5d6a7, 0x90caf9, 0xce93d8, 0xf48fb1, 0xb0bec5, 0xfff59d];
    const SOFT   = [0x90caf9, 0xf48fb1, 0xa5d6a7, 0xffcc80, 0xce93d8, 0xffab91];
    const BRIGHT = [0xef5350, 0xffa726, 0xffd54f, 0x66bb6a, 0x42a5f5, 0xab47bc, 0xf06292, 0x26c6da];
    const GREEN  = [0x66bb6a, 0x4caf50, 0x81c784, 0x9ccc65];
    const PLASTIC= [0xff7043, 0x42a5f5, 0xffca28, 0x66bb6a, 0xab47bc, 0xec407a];
    /* 🪷 ตัวเลือกกระทงที่ระลึก (ข้อ 59) — ไฟล์เทศกาล js/events/loykrathong.js ใช้ id ชุดเดียวกันเป๊ะ
       ⚠ **ต่อท้ายเท่านั้น** (id ของกระทงสร้างจากค่าพวกนี้ · ของที่เด็กได้ไปแล้วผูกกับ id) */
    const LK_KT_BASE = [
      {id:'leaf',  n:'ใบตอง',   body:0x7cb84f, rim:0x5c9a3c, petal:[0x5aa83e, 0x86c95e]},
      {id:'trunk', n:'กาบกล้วย', body:0xf3ecd6, rim:0xc9d9a8, petal:[0x8ec86a, 0xb8e08e]},
      {id:'bread', n:'ขนมปัง',  body:0xdca866, rim:0xb9823f, petal:[0xe8bc78, 0xf3d39a]},
    ];
    const LK_KT_FLOWER = [
      {id:'pink',   n:'สีชมพู', c:0xff8fb8},
      {id:'yellow', n:'สีเหลือง', c:0xffb12e},
      {id:'white',  n:'สีขาว',  c:0xfff4e4},
      {id:'purple', n:'สีม่วง',  c:0xb47fe2},
    ];
    const LK_KT_TOP = [
      {id:'lotus',   n:'ดอกบัวบาน'},
      {id:'garland', n:'พวงมาลัย'},
      {id:'flag',    n:'ธงกระดาษ'},
    ];

    /* ---------- 💗 helper รูปหัวใจ 3D ----------
       ⚠ **ห้ามใช้ลูกกลมลูกเดียวแทนหัวใจ** — ของเดิมทั้งเก้าอี้เด็กและป้ายชื่อบ้านใช้ `ball()`
         ลูกเดียว มองยังไงก็เป็นเม็ดกลม ไม่ใช่หัวใจ (ผู้ใช้แจ้ง 2026-08-19)
       ทรง: พูกลม 2 พูด้านบน + ปลายแหลมด้านล่าง · **แบนตามแนว Z** ให้อ่านออกจากด้านหน้า
       จุดกำเนิด (0,0,0) อยู่กลางหัวใจ ⇒ ผู้เรียกวางตำแหน่งได้ตรงๆ */
    function heartShape(r, hex){
      const g = new T.Group();
      [-1, 1].forEach(s=>{
        const lobe = ball(r * .62, hex, 10);
        lobe.scale.set(1, 1, .45);
        lobe.position.set(s * r * .5, r * .38, 0);
        g.add(lobe);
      });
      const tip = cone(r * 1.12, r * 1.5, hex, 10);
      tip.rotation.x = Math.PI;                  /* กรวยคว่ำ ปลายแหลมชี้ลง */
      tip.scale.set(1, 1, .45);
      tip.position.y = -r * .42;
      g.add(tip);
      return g;
    }

    /* ---------- 🪑 helper ขาโยก (เก้าอี้โยก/เปลไกว) ----------
       ⚠ **ห้ามใช้ `torus()` เต็มวง** — วงแหวนเต็มวงอ่านเป็น "ล้อ" ไม่ใช่ขาโยก
         และครึ่งล่างจมลงใต้พื้น (ผู้ใช้แจ้ง 2026-08-19 ว่าของตกแต่งเพี้ยน)
       ⇒ ใช้ TorusGeometry แบบระบุมุมส่วนโค้ง แล้วหมุนให้ท้องโค้งคว่ำลงแตะพื้นพอดี
       คืน Mesh ที่ "จุดต่ำสุดของส่วนโค้งอยู่ที่ y=0 ของตัวมันเอง" ⇒ ผู้เรียกตั้ง position.y = r */
    function rockerArc(r, arcFrac, th, hex){
      const arc = Math.PI * arcFrac;
      const geo = new T.TorusGeometry(r, th || .035, 8, 24, arc);
      geo.rotateZ(-Math.PI / 2 - arc / 2);       /* เอาส่วนโค้งไปไว้ด้านล่าง (คว่ำ) */
      geo.rotateY(Math.PI / 2);                  /* ระนาบส่วนโค้งหันไปตามแนวหน้า-หลัง (แกน Z) */
      return new T.Mesh(geo, mat(hex));
    }
    /* ความสูงของส่วนโค้งที่ระยะ z จากกึ่งกลาง — ใช้หาว่าขาต้องยาวเท่าไหร่ถึงจะแตะขาโยกพอดี */
    const rockerY = (r, z) => r - Math.sqrt(Math.max(0, r * r - z * z));

    /* ---------- 🐠 helper ของตู้ปลา (แก้ 2026-08-18 ตามที่ผู้ใช้แจ้งว่า "ในตู้ปลาไม่มีปลา") ----------
       ของเดิมน้ำเป็นกล่อง **ทึบแสง** ครอบปลาไว้ ⇒ มองยังไงก็ไม่เห็นปลาเลยสักตัว
       ⚠ กระจกต้องโปร่งแสงและ `depthWrite:false` (แพทเทิร์นเดียวกับหน้าต่าง/น้ำในเมือง)
       ⚠ **ห้ามใช้ `mat()` (toonMat) กับกระจก** — วัสดุนั้นถูกแคชรวมทั้งเมืองตามสี
         ตั้ง transparent ทีเดียวของทุกชิ้นที่สีเดียวกันจะโปร่งตาม ⇒ สร้างวัสดุของตัวเองแล้วแคชในไฟล์นี้ */
    const glassMatCache = {};
    function glassMat(hex, op){
      const k = 'g' + hex + '_' + op;
      if(!glassMatCache[k])
        glassMatCache[k] = new T.MeshBasicMaterial({color:hex, transparent:true, opacity:op, depthWrite:false});
      return glassMatCache[k];
    }
    /* ตู้กระจก = **น้ำ** (ก้อนโปร่งสีฟ้า) + **ผิวน้ำ** (แผ่นบางสว่างด้านบน) + **ขอบตู้** (กรอบทึบ)
       ⚠ ถ้ามีแต่กระจกใสๆ จะดูเหมือน "ปลาลอยอยู่ในอากาศ" ไม่ใช่ตู้ปลา (เห็นจากภาพจริงรอบแรก) */
    function glassTank(g, col, w, h, d, y, waterHex){
      const water = new T.Mesh(new T.BoxGeometry(w - .03, h - .07, d - .03), glassMat(waterHex || 0x29b6d6, .34));
      water.position.y = y - .03; water.renderOrder = 2; g.add(water);
      /* ⚠ ผิวน้ำต้อง **จางพอให้มองทะลุเห็นปลา** — กล้อง iso มองลงจากบน ผิวทึบ = บังปลาเกือบหมด
         (ลอง .75 แล้วเห็นแต่ปลาที่โผล่พ้นผิวน้ำ) */
      const surf = new T.Mesh(new T.BoxGeometry(w - .05, .012, d - .05), glassMat(0xe0f7fa, .3));
      surf.position.y = y + h/2 - .07; surf.renderOrder = 3; g.add(surf);
      const glass = new T.Mesh(new T.BoxGeometry(w, h, d), glassMat(col, .16));
      glass.position.y = y; glass.renderOrder = 4; g.add(glass);
      /* ขอบตู้ = **กรอบ 4 ด้าน ไม่ใช่แผ่นทึบเต็มหน้า** — กล้อง iso มองลงจากด้านบน
         ถ้าปิดทึบทั้งฝาจะบังปลาข้างในหมด (เห็นจากภาพจริงรอบแรกของการแก้ครั้งนี้) */
      const fr = shade(col, .62);
      [y + h/2, y - h/2].forEach(yy=>{
        [[w + .02, .026, .035, 0, (d + .02)/2], [w + .02, .026, .035, 0, -(d + .02)/2],
         [.035, .026, d + .02, (w + .02)/2, 0], [.035, .026, d + .02, -(w + .02)/2, 0]].forEach(([bw,bh,bd,ox,oz])=>{
          const rim = box(bw, bh, bd, fr, .008); rim.position.set(ox, yy, oz); g.add(rim);
        });
      });
    }
    /* ปลา 1 ตัว: ลำตัวรี + หางแผ่นกางออก + ครีบบน + ตา — ต้องอ่านออกว่าเป็นปลาตอนมองมุม iso
       ⚠ ที่ระยะจริงตัวปลาสูงราว 12 พิกเซล ⇒ **หางต้องเป็นแผ่นแบนกางออก ไม่ใช่กรวยแหลม**
       spec = [x, y, สี, ความเร็วว่าย, เฟส] */
    function fishInTank(g, list){
      list.forEach(([x, y, c, sp, ph])=>{
        const f = new T.Group();
        const body = ball(.075, c, 10); body.scale.set(1.5, 1, .55); f.add(body);
        const tail = box(.075, .085, .012, shade(c, .92), .01);
        tail.position.x = -.115; tail.rotation.z = .35; f.add(tail);
        const tail2 = box(.075, .085, .012, shade(c, .92), .01);
        tail2.position.x = -.115; tail2.rotation.z = -.35; f.add(tail2);
        const fin = cone(.032, .055, shade(c, 1.08), 6); fin.position.set(-.01, .055, 0); f.add(fin);
        [-1, 1].forEach(sg=>{ const e = ball(.016, 0x33261d, 6); e.position.set(.06, .022, sg*.03); f.add(e); });
        f.position.set(x, y, .02);
        f.userData.anim = {kind:'swim', sp: sp, amp:.16, ph: ph};
        g.add(f);
      });
    }

    /* helper: ขาเฟอร์นิเจอร์ 4 ขา */
    function legs(g, w, d, h, hex, r){
      r = r || .04;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{
        const L = cyl(r, r, h, hex, 8);
        L.position.set(sx*w, h/2, sz*d);
        g.add(L);
      });
    }
    /* helper: หมอน/เบาะ box มน */
    function cushion(w,h,d,hex){ return box(w,h,d,hex, Math.min(w,h,d)*.4); }

    const items = [
      /* ============ ในบ้าน — ที่นั่ง ============ */
      { id:'chair', name:'เก้าอี้', cat:'seat', scope:'in', emoji:'🪑', colors:WOOD,
        action:'sit', sit:{sy:.55},
        build(g,col,k){
          const seat = box(.6,.1,.6,col,.05); seat.position.y=.5; g.add(seat);
          legs(g,.24,.24,.5,shade(col,.8));
          const back = box(.6,.55,.1,col,.05); back.position.set(0,.78,-.25); g.add(back);
        } },
      { id:'stool', name:'ม้านั่งเตี้ย', cat:'seat', scope:'in', emoji:'🟤', colors:PLASTIC,
        action:'sit', sit:{sy:.46},
        build(g,col){
          const seat = cyl(.28,.3,.12,col,16); seat.position.y=.4; g.add(seat);
          legs(g,.2,.2,.4,shade(col,.78),.035);
        } },
      { id:'sofa', name:'โซฟา', cat:'seat', scope:'in', emoji:'🛋️', fw:2, fd:1, colors:SOFT,
        action:'sit', sit:{sy:.55},
        build(g,col){
          const base = box(1.8,.35,.85,col,.12); base.position.y=.3; g.add(base);
          const back = box(1.8,.55,.2,col,.1); back.position.set(0,.62,-.32); g.add(back);
          [-1,1].forEach(s=>{ const arm=box(.2,.4,.85,shade(col,1.08),.09); arm.position.set(s*.8,.5,0); g.add(arm); });
          [-.45,.45].forEach(x=>{ const c=cushion(.75,.16,.7,shade(col,1.12)); c.position.set(x,.5,.04); g.add(c); });
          /* ⚠ ตัวโซฟาเริ่มที่ y=.125 ⇒ **ลอยเหนือพื้น 12.5 ซม.** ถ้าไม่มีขา (ผู้ใช้แจ้ง 2026-08-19) */
          [[-.78,-.3],[.78,-.3],[-.78,.3],[.78,.3]].forEach(([x,z])=>{
            const L=cyl(.055,.05,.13,shade(col,.7),8); L.position.set(x,.065,z); g.add(L); });
        } },
      { id:'armchair', name:'เก้าอี้นวม', cat:'seat', scope:'in', emoji:'💺', colors:SOFT,
        action:'sit', sit:{sy:.55},
        build(g,col){
          const base=box(.85,.35,.8,col,.12); base.position.y=.3; g.add(base);
          const back=box(.85,.55,.18,col,.1); back.position.set(0,.62,-.3); g.add(back);
          [-1,1].forEach(s=>{ const arm=box(.16,.38,.8,shade(col,1.08),.08); arm.position.set(s*.38,.5,0); g.add(arm); });
          const cu=cushion(.7,.16,.66,shade(col,1.12)); cu.position.set(0,.5,.04); g.add(cu);
          /* ขาสั้น — เหตุผลเดียวกับโซฟา (ตัวเบาะเริ่มที่ y=.125) */
          [[-.33,-.28],[.33,-.28],[-.33,.28],[.33,.28]].forEach(([x,z])=>{
            const L=cyl(.05,.045,.13,shade(col,.7),8); L.position.set(x,.065,z); g.add(L); });
        } },
      { id:'beanbag', name:'เก้าอี้ถุงถั่ว', cat:'seat', scope:'in', emoji:'🫘', colors:BRIGHT,
        action:'sit', sit:{sy:.42},
        build(g,col){
          const b=ball(.42,col,12); b.scale.set(1,.72,1); b.position.y=.32; g.add(b);
          const top=ball(.3,shade(col,1.1),12); top.scale.set(1,.6,1); top.position.y=.5; g.add(top);
        } },

      /* ============ ในบ้าน — โต๊ะ ============ */
      { id:'table', top:.78, name:'โต๊ะอาหาร', cat:'table', scope:'in', emoji:'🍽️', fw:2, fd:2, colors:WOOD,
        build(g,col){
          const top=box(1.7,.12,1.7,col,.05); top.position.y=.72; g.add(top);
          legs(g,.72,.72,.72,shade(col,.82),.06);
        } },
      { id:'coffee-table', top:.45, name:'โต๊ะกลาง', cat:'table', scope:'in', emoji:'🪵', colors:WOOD,
        build(g,col){
          const top=box(.9,.1,.6,col,.05); top.position.y=.4; g.add(top);
          legs(g,.36,.22,.4,shade(col,.82),.045);
          const shelf=box(.8,.05,.5,shade(col,.9)); shelf.position.y=.16; g.add(shelf);
        } },
      { id:'desk', top:.8, name:'โต๊ะเขียนหนังสือ', cat:'table', scope:'in', emoji:'✏️', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const top=box(1.5,.1,.7,col,.04); top.position.y=.75; g.add(top);
          const side=box(.5,.75,.65,shade(col,.9),.04); side.position.set(-.5,.37,0); g.add(side);
          [[.6,-1],[.6,1]].forEach(([x,sz])=>{ const L=cyl(.05,.05,.75,shade(col,.82),8); L.position.set(x,.37,sz*.28); g.add(L); });
          const dr=box(.44,.5,.55,shade(col,1.08),.03); dr.position.set(-.5,.5,.02); g.add(dr);
        } },
      { id:'side-table', top:.55, name:'โต๊ะข้างเตียง', cat:'table', scope:'in', emoji:'🛎️', colors:WOOD,
        build(g,col){
          const top=box(.5,.09,.5,col,.04); top.position.y=.5; g.add(top);
          const body=box(.42,.42,.42,shade(col,1.05),.04); body.position.y=.26; g.add(body);
          const dr=box(.36,.14,.02,shade(col,.85)); dr.position.set(0,.3,.22); g.add(dr);
          const kn=ball(.03,0xffd54f,8); kn.position.set(0,.3,.24); g.add(kn);
        } },

      /* ============ ในบ้าน — ห้องนอน ============ */
      { id:'bed', name:'เตียงนอน', cat:'bed', scope:'in', emoji:'🛏️', fw:2, fd:2, colors:SOFT,
        action:'sleep', sit:{dz:-.3, ry:0, sy:.55, sleepOff:.75},   /* เลื่อนตัวไปทางปลายเตียง หัวมาพักบนหมอน ขาใกล้ปลายเตียง */
        build(g,col){
          const frame=box(1.7,.3,1.9,shade(0xc98d4e,.95),.06); frame.position.y=.2; g.add(frame);
          const mat_=box(1.55,.22,1.7,0xfdfdf8,.06); mat_.position.set(0,.42,.05); g.add(mat_);
          const blanket=box(1.55,.14,1.05,col,.06); blanket.position.set(0,.5,.35); g.add(blanket);
          const pillow=cushion(1.3,.16,.4,0xffffff); pillow.position.set(0,.5,-.6); g.add(pillow);
          const head=box(1.7,.6,.14,shade(0xc98d4e,.88),.05); head.position.set(0,.5,-.9); g.add(head);
        } },
      /* เตียงเดี่ยว — ทรงเดียวกับ 'bed' เป๊ะ แค่แคบลงเหลือ 1 ช่อง (นอนได้จริงเหมือนกัน)
         ⚠ id ยังเป็น 'crib' ตามเดิม ห้ามเปลี่ยน — ผูกกับ save/สิทธิ์ของเด็กที่มีอยู่แล้ว
         (เดิมเป็น "เตียงเด็ก" มีซี่กรงแบบเตียงเด็กอ่อน ผู้ใช้ขอเปลี่ยนเป็นเตียงปกติเมื่อ 2026-08-07) */
      { id:'crib', name:'เตียงเดี่ยว', cat:'bed', scope:'in', emoji:'🛌', fw:1, fd:2, colors:SOFT,
        action:'sleep', sit:{dz:-.3, ry:0, sy:.55, sleepOff:.75},
        build(g,col){
          const frame=box(.85,.3,1.9,shade(0xc98d4e,.95),.06); frame.position.y=.2; g.add(frame);
          const mat_=box(.72,.22,1.7,0xfdfdf8,.06); mat_.position.set(0,.42,.05); g.add(mat_);
          const blanket=box(.72,.14,1.05,col,.06); blanket.position.set(0,.5,.35); g.add(blanket);
          const pillow=cushion(.58,.16,.4,0xffffff); pillow.position.set(0,.5,-.6); g.add(pillow);
          const head=box(.85,.6,.14,shade(0xc98d4e,.88),.05); head.position.set(0,.5,-.9); g.add(head);
        } },
      { id:'wardrobe', wall:true, name:'ตู้เสื้อผ้า', cat:'bed', scope:'in', emoji:'🚪', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const body=box(1.5,1.9,.6,col,.05); body.position.y=.95; g.add(body);
          [-1,1].forEach(s=>{ const dr=box(.68,1.7,.04,shade(col,1.08),.03); dr.position.set(s*.38,.95,.31); g.add(dr);
            const kn=ball(.04,0xffd54f,8); kn.position.set(s*.08,.95,.34); g.add(kn); });
        } },
      { id:'nightstand', wall:true, top:.6, name:'ตู้หัวเตียง', cat:'bed', scope:'in', emoji:'💡', colors:WOOD,
        build(g,col){
          const body=box(.5,.6,.45,col,.04); body.position.y=.3; g.add(body);
          [.42,.18].forEach(y=>{ const dr=box(.42,.16,.02,shade(col,1.1)); dr.position.set(0,y,.24); g.add(dr);
            const kn=ball(.03,0xffd54f,8); kn.position.set(0,y,.26); g.add(kn); });
        } },

      /* ============ ในบ้าน — ครัว ============ */
      { id:'fridge', wall:true, name:'ตู้เย็น', cat:'kitchen', scope:'in', emoji:'🧊', colors:[0xeceff1,0xef9a9a,0x90caf9,0xa5d6a7,0xffcc80],
        action:'toggle',
        build(g,col){
          const body=box(.7,1.7,.7,col,.06); body.position.y=.85; g.add(body);
          const line=box(.72,.03,.72,shade(col,.8)); line.position.y=1.05; g.add(line);
          [1.35,.6].forEach(y=>{ const h=box(.04,.28,.04,0xb0bec5); h.position.set(.28,y,.37); g.add(h); });
        } },
      { id:'stove', wall:true, name:'เตา', cat:'kitchen', scope:'in', emoji:'🍳', colors:[0xeceff1,0x455a64,0xef9a9a],
        action:'toggle',
        build(g,col){
          const body=box(.7,.85,.65,col,.05); body.position.y=.42; g.add(body);
          const top=box(.72,.06,.67,shade(col,.85)); top.position.y=.87; g.add(top);
          [[-.15,-.12],[.15,-.12],[-.15,.15],[.15,.15]].forEach(([x,z])=>{ const b=cyl(.09,.09,.03,0x37474f,12); b.position.set(x,.91,z); g.add(b); });
          const oven=box(.5,.4,.02,0x263238,.03); oven.position.set(0,.4,.34); g.add(oven);
        } },
      { id:'sink', wall:true, name:'อ่างล้างจาน', cat:'kitchen', scope:'in', emoji:'🚰', colors:WOOD,
        action:'wash',
        build(g,col){
          const body=box(.8,.8,.6,col,.04); body.position.y=.4; g.add(body);
          const top=box(.84,.08,.64,0xeceff1); top.position.y=.82; g.add(top);
          const basin=box(.5,.12,.4,0xb0bec5,.04); basin.position.set(0,.8,0); g.add(basin);
          const tap=cyl(.03,.03,.28,0xcfd8dc,8); tap.position.set(0,.98,-.2); g.add(tap);
          const spout=box(.03,.03,.16,0xcfd8dc); spout.position.set(0,1.1,-.12); g.add(spout);
        } },
      { id:'counter', wall:true, top:.92, name:'เคาน์เตอร์ครัว', cat:'kitchen', scope:'in', emoji:'🧑‍🍳', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const body=box(1.5,.85,.6,col,.04); body.position.y=.42; g.add(body);
          const top=box(1.54,.09,.64,0xd7ccc8); top.position.y=.88; g.add(top);
          [-.5,0,.5].forEach(x=>{ const dr=box(.44,.5,.02,shade(col,1.08),.02); dr.position.set(x,.5,.31); g.add(dr);
            const kn=ball(.03,0xb0bec5,8); kn.position.set(x,.62,.33); g.add(kn); });
        } },

      /* ============ ในบ้าน — ห้องน้ำ ============ */
      { id:'toilet', name:'ชักโครก', cat:'bath', scope:'in', emoji:'🚽', colors:[0xfdfdf8,0xe1f5fe],
        action:'sit', sit:{sy:.5},
        build(g,col){
          /* ⚠ ฐานรองต้องต่อลงถึงพื้น — ของเดิมโถเริ่มที่ y=.125 เห็นเป็นโถลอย (ผู้ใช้แจ้ง 2026-08-19) */
          const foot=cyl(.17,.22,.14,shade(col,.96),14); foot.position.y=.07; g.add(foot);
          const bowl=cyl(.24,.2,.35,col,16); bowl.position.y=.3; g.add(bowl);
          const seat=torus(.2,.06,0xffffff,10); seat.rotation.x=Math.PI/2; seat.position.y=.48; g.add(seat);
          const tank=box(.4,.4,.16,col,.04); tank.position.set(0,.6,-.28); g.add(tank);
          const btn=ball(.03,0xb0bec5,8); btn.position.set(0,.82,-.28); g.add(btn);
        } },
      { id:'bathtub', name:'อ่างอาบน้ำ', cat:'bath', scope:'in', emoji:'🛁', fw:2, fd:1, colors:[0xfdfdf8,0x90caf9,0xf48fb1],
        action:'wash',
        build(g,col){
          const body=box(1.6,.5,.75,col,.2); body.position.y=.35; g.add(body);
          const inner=box(1.3,.3,.5,0xb3e5fc,.15); inner.position.set(0,.45,0); g.add(inner);
          const tap=cyl(.03,.03,.2,0xcfd8dc,8); tap.position.set(-.7,.6,0); g.add(tap);
          /* ⚠ ตัวอ่างเริ่มที่ y=.1 ⇒ ต้องมีขา 4 ขาเหมือนอ่างขาสิงห์ ไม่งั้นเห็นเป็นอ่างลอย */
          [[-.62,-.26],[.62,-.26],[-.62,.26],[.62,.26]].forEach(([x,z])=>{
            const L=cyl(.06,.05,.11,shade(col,.78),8); L.position.set(x,.055,z); g.add(L); });
        } },
      { id:'bath-sink', wall:true, name:'อ่างล้างหน้า', cat:'bath', scope:'in', emoji:'🪥', colors:[0xfdfdf8,0xe1f5fe],
        action:'wash',
        build(g,col){
          const stand=cyl(.12,.14,.6,col,12); stand.position.y=.3; g.add(stand);
          const basin=cyl(.28,.18,.2,col,16); basin.position.y=.68; g.add(basin);
          const inner=cyl(.2,.12,.1,0xb3e5fc,16); inner.position.y=.74; g.add(inner);
          const mirror=box(.4,.5,.04,0xb3e5fc,.03); mirror.position.set(0,1.25,-.16); g.add(mirror);
          const frame=box(.46,.56,.02,shade(0xc98d4e,.9)); frame.position.set(0,1.25,-.18); g.add(frame);
        } },
      /* 🚿 เฟส 17: แตะแล้วล้างหน้าล้างมือจริง (ท่า + ฟองสบู่) — js/house-usable.js */
      { id:'shower', wall:true, name:'ฝักบัว', cat:'bath', scope:'in', emoji:'🚿', colors:[0xb3e5fc,0xc8e6c9,0xffe0b2],
        action:'wash',
        build(g,col){
          const tray=box(.8,.1,.8,0xeceff1,.04); tray.position.y=.05; g.add(tray);
          [[-1,-1],[-1,1]].forEach(([sx,sz])=>{ const w=box(.06,1.8,.8,col,.02); w.position.set(sx*.37,.9,0); g.add(w); });
          const back=box(.8,1.8,.06,col,.02); back.position.set(0,.9,-.37); g.add(back);
          const pipe=cyl(.02,.02,.4,0xcfd8dc,8); pipe.position.set(0,1.6,-.3); g.add(pipe);
          const head=cyl(.09,.06,.06,0xcfd8dc,12); head.position.set(0,1.4,-.18); g.add(head);
        } },

      /* ============ ในบ้าน — ตกแต่ง ============ */
      { id:'plant', stack:true, name:'ต้นไม้กระถาง', cat:'decor', scope:'in', emoji:'🪴', colors:[0xe57373,0xff8a65,0xba68c8,0x4db6ac],
        build(g,col){
          const pot=cyl(.2,.15,.28,col,14); pot.position.y=.14; g.add(pot);
          const soil=cyl(.18,.18,.04,0x6d4c41,14); soil.position.y=.28; g.add(soil);
          [[.0,.55,.0,.26],[.14,.42,.05,.2],[-.13,.46,.06,.18],[.05,.66,-.08,.16]].forEach(([x,y,z,r])=>{
            const leaf=ball(r,0x66bb6a,8); leaf.scale.set(.7,1.3,.7); leaf.position.set(x,y,z); g.add(leaf); });
        } },
      { id:'floor-lamp', name:'โคมไฟตั้งพื้น', cat:'decor', scope:'in', emoji:'🛋️', colors:[0xfff59d,0xffcc80,0xf48fb1,0x90caf9],
        action:'toggle', light:{y:1.4, color:0xfff2c0, dist:4.2, intensity:1.0},
        build(g,col){
          const base=cyl(.18,.2,.05,0x9e9e9e,16); base.position.y=.03; g.add(base);
          const pole=cyl(.03,.03,1.3,0xb0bec5,8); pole.position.y=.7; g.add(pole);
          const shade_=cyl(.26,.18,.32,col,16); shade_.position.y=1.4; shade_.userData.bulb=true; g.add(shade_);
        } },
      { id:'table-lamp', stack:true, name:'โคมไฟตั้งโต๊ะ', cat:'decor', scope:'in', emoji:'💡', colors:[0xfff59d,0xffcc80,0xf48fb1,0x90caf9],
        action:'toggle', light:{y:.42, color:0xfff2c0, dist:2.6, intensity:.7},
        build(g,col){
          const base=cyl(.12,.14,.06,0x9e9e9e,14); base.position.y=.03; g.add(base);
          const pole=cyl(.02,.02,.3,0xb0bec5,8); pole.position.y=.2; g.add(pole);
          const shade_=cyl(.18,.12,.2,col,14); shade_.position.y=.42; shade_.userData.bulb=true; g.add(shade_);
        } },
      /* 📺 เฟส 17: แตะแล้ว **เปิด/ปิดจริง มีภาพขยับในจอ** (ตัวทำงานอยู่ใน js/house-usable.js)
         ⚠ `disp.userData.tvScreen` คือชิ้นที่ฝั่งนั้นตามหา — เปลี่ยนชื่อคีย์แล้วทีวีจะเงียบไปเฉยๆ */
      { id:'tv', wall:true, name:'โทรทัศน์', cat:'decor', scope:'in', emoji:'📺', fw:2, fd:1, colors:WOOD,
        action:'tv',
        build(g,col){
          const stand=box(1.4,.4,.45,col,.04); stand.position.y=.2; g.add(stand);
          const screen=box(1.1,.66,.08,0x263238,.03); screen.position.set(0,.85,-.02); g.add(screen);
          const disp=box(1.0,.56,.02,0x4dd0e1,.02); disp.position.set(0,.85,.04);
          disp.userData.tvScreen = true; g.add(disp);
        } },
      /* 📚 เฟส 17: แตะแล้วอ่านนิทานสั้น 1 หน้า (ฟองคำพูดในโลก 3D ไม่ใช่ popup) */
      { id:'bookshelf', name:'ชั้นหนังสือ', cat:'decor', scope:'in', emoji:'📚', colors:WOOD, wall:true,
        action:'read',
        build(g,col){
          const W=.9, H=1.6, D=.36, t=.05;
          /* หลังตู้ + ข้าง 2 ด้าน (เปิดหน้าไป +z) */
          const back=box(W,H,t,shade(col,.88)); back.position.set(0,H/2,-D/2+t/2); g.add(back);
          [-1,1].forEach(s=>{ const side=box(t,H,D,col,.02); side.position.set(s*(W/2-t/2),H/2,0); g.add(side); });
          /* แผ่นชั้น 4 ระดับ (บน/กลาง 2/ล่าง) แบ่งเป็น 3 ช่อง */
          const lv=[.06,.56,1.06,1.56];
          lv.forEach(y=>{ const sh=box(W-2*t,t,D-t,shade(col,1.06)); sh.position.set(0,y,t/2); g.add(sh); });
          /* หนังสือวางตั้งในแต่ละช่อง */
          const bc=[0xef5350,0xffa726,0xffd54f,0x66bb6a,0x42a5f5,0xab47bc,0xf06292,0x26c6da];
          for(let li=0; li<3; li++){
            const baseY=lv[li]+t/2, gap=(lv[li+1]-lv[li])-t;
            let x=-W/2+t+.04, idx=li*3;
            while(x < W/2-t-.07){
              const bw=.06+(idx%3)*.018, bh=Math.min(.42,gap*.9)*(.82+(idx%4)*.05);
              const bk=box(bw,bh,D*.6,bc[idx%bc.length]);
              bk.position.set(x+bw/2, baseY+bh/2, .04);
              if(idx%6===5){ bk.rotation.z=.2; bk.position.x+=.02; }
              g.add(bk); x+=bw+.012; idx++;
            }
          }
        } },
      { id:'wall-clock', wall:true, name:'นาฬิกาแขวน', cat:'decor', scope:'in', emoji:'🕐', block:false, colors:[0xffd54f,0xef9a9a,0x90caf9],
        build(g,col,k){
          const face=cyl(.28,.28,.08,0xfffde7,20); face.rotation.x=Math.PI/2; face.position.y=1.4; g.add(face);
          const rim=torus(.28,.04,col,20); rim.position.y=1.4; g.add(rim);
          for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; const tk=ball(.018,0x90a4ae,5);
            tk.position.set(Math.cos(a)*.21,1.4+Math.sin(a)*.21,.05); g.add(tk); }
          const hm=new k.THREE.Group(); hm.position.set(0,1.4,.05); g.add(hm);      /* เข็มยาว — เดินจริง */
          hm.userData.anim={kind:'spin', axis:'z', sp:-.12};
          const hmB=box(.03,.17,.02,0x37474f); hmB.position.y=.085; hm.add(hmB);
          const hh=new k.THREE.Group(); hh.position.set(0,1.4,.055); g.add(hh);     /* เข็มสั้น — เดินช้ากว่า 12 เท่า */
          hh.userData.anim={kind:'spin', axis:'z', sp:-.01};
          const hhB=box(.035,.11,.02,0x546e7a); hhB.position.y=.055; hh.add(hhB);
          const pin=ball(.03,0xffd54f,8); pin.position.set(0,1.4,.07); g.add(pin);
        } },
      { id:'toy-box', name:'กล่องของเล่น', cat:'decor', scope:'in', emoji:'🧸', colors:BRIGHT,
        build(g,col){
          const body=box(.7,.5,.5,col,.05); body.position.y=.25; g.add(body);
          const lid=box(.74,.1,.54,shade(col,1.1),.05); lid.position.y=.55; g.add(lid);
          const bear=ball(.12,0xa1887f,10); bear.position.set(0,.72,0); g.add(bear);
          [-1,1].forEach(s=>{ const ear=ball(.05,0xa1887f,8); ear.position.set(s*.08,.82,0); g.add(ear); });
        } },
      { id:'rug', name:'พรมกลม', cat:'decor', scope:'in', emoji:'🟣', block:false, fw:2, fd:2, colors:FABRIC,
        build(g,col){
          const r1=cyl(.9,.9,.03,col,24); r1.position.y=.02; g.add(r1);
          const r2=cyl(.62,.62,.04,shade(col,1.12),24); r2.position.y=.03; g.add(r2);
        } },

      /* ============ นอกบ้าน — สวน/ต้นไม้ ============ */
      { id:'tree-round', leafy:true, leafyTall:true, name:'ต้นไม้กลม', cat:'garden', scope:'out', emoji:'🌳', colors:GREEN,
        build(g,col){
          const trunk=cyl(.14,.18,1.0,0x9c6238,8); trunk.position.y=.5; g.add(trunk);
          const f1=ball(.6,col,12); f1.position.y=1.3; g.add(f1);
          const f2=ball(.4,shade(col,1.1),10); f2.position.set(.35,1.1,.2); g.add(f2);
          const f3=ball(.35,shade(col,.9),10); f3.position.set(-.32,1.15,-.16); g.add(f3);
        } },
      /* ต้นไม้ใหญ่แบบในฉาก (สูงสุ่มตามพิกัด + ดอกขาว) — ใช้กับต้นไม้เดิมในสนามที่ย้ายได้ */
      { id:'tree', leafy:true, leafyTall:true, name:'ต้นไม้ใหญ่', cat:'garden', scope:'out', emoji:'🌴', colors:GREEN,
        build(g,col,k,rec){
          const rnd = rec ? (((rec.x*73 + rec.z*151 + 37)%100)/100) : .5;
          const th = .8+rnd*.95, fs = .85+rnd*.3;
          const trunk=cyl(.13,.17,th,0x9c6238,8); trunk.position.y=th/2; g.add(trunk);
          const f1=ball(.56*fs,col,12); f1.position.y=th+.42*fs; g.add(f1);
          const f2=ball(.4*fs,shade(col,1.08),10); f2.position.set(.32*fs,th+.16,.2*fs); g.add(f2);
          const f3=ball(.33*fs,shade(col,.92),10); f3.position.set(-.3*fs,th+.22,-.16*fs); g.add(f3);
          const b1=ball(.07,0xffffff,6); b1.position.set(.22*fs,th+.86*fs,.3*fs); g.add(b1);
          const b2=ball(.055,0xffffff,6); b2.position.set(-.32*fs,th+.56*fs,.34*fs); g.add(b2);
        } },
      { id:'pine', leafy:true, leafyTall:true, name:'ต้นสน', cat:'garden', scope:'out', emoji:'🌲', colors:[0x388e3c,0x2e7d32,0x43a047],
        build(g,col){
          const trunk=cyl(.12,.15,.5,0x795548,8); trunk.position.y=.25; g.add(trunk);
          [[.7,.6,.55],[.55,1.05,.45],[.4,1.45,.35]].forEach(([r,y,h])=>{ const c=cone(r,h*1.6,col,10); c.position.y=y; g.add(c); });
        } },
      { id:'bush', leafy:true, name:'พุ่มไม้', cat:'garden', scope:'out', emoji:'🌿', colors:GREEN,
        build(g,col){
          [[0,.28,0,.34],[.28,.24,.05,.26],[-.26,.26,-.04,.24],[.05,.36,-.2,.22]].forEach(([x,y,z,r])=>{
            const b=ball(r,col,10); b.scale.set(1,.85,1); b.position.set(x,y,z); g.add(b); });
        } },
      { id:'flowerbed', name:'แปลงดอกไม้', cat:'garden', scope:'out', emoji:'🌷', colors:[0xf48fb1,0xffd54f,0xba68c8,0xff8a65],
        build(g,col){
          const soil=box(.85,.18,.85,0x795548,.04); soil.position.y=.09; g.add(soil);
          const grid=[[-.24,-.24],[.24,-.24],[0,0],[-.24,.24],[.24,.24]];
          grid.forEach(([x,z],i)=>{ const stem=cyl(.02,.02,.22,0x66bb6a,6); stem.position.set(x,.3,z); g.add(stem);
            const bl=ball(.09,i%2?col:shade(col,1.15),8); bl.position.set(x,.44,z); g.add(bl);
            const ct=ball(.04,0xfff59d,6); ct.position.set(x,.46,z); g.add(ct); });
        } },
      /* ตะกร้าขายของ (เฟส 11 · ผู้ใช้สั่งให้ย้ายได้ในโหมดตกแต่ง 2026-08-14)
         ⚠ เป็น decor จริง ⇒ บล็อกช่องเดิน (เด็กไม่ยืนทับ) และได้ระบบลาก/หมุน/ลบมาฟรี
           ส่วนป้ายลอย + หน้าต่างดูของอยู่ที่ js/house-play.js
         ⚠⚠ **`noShop` = ไม่มีขายในร้าน มีติดบ้านมาให้ใบเดียวเท่านั้น** (ผู้ใช้สั่ง 2026-08-14)
           — อยู่ใน STARTER_FURN + เพดาน 1 ใบที่ `FURN_MAX` ของ js/house-shop.js
           ห้ามลบชิ้นนี้ออกจากคลัง โหมดตกแต่งยังต้องหยิบมาวางใหม่ได้หลังเก็บทิ้ง */
      { id:'sell-basket', name:'ตะกร้าขายของ', cat:'decorout', scope:'out', emoji:'🧺', noShop:true,
        colors:[0xd9a86c,0xc98d4e,0xa5744b,0xe8c08a], action:'basket',
        build(g,col){
          const body=cyl(.34,.24,.36,col,14); body.position.y=.18; g.add(body);
          const rim=torus(.34,.05,shade(col,.8),16); rim.rotation.x=Math.PI/2; rim.position.y=.36; g.add(rim);
          const hd=torus(.2,.038,shade(col,.8),14); hd.position.y=.47; g.add(hd);
          /* ผัก/ปลาโผล่ปากตะกร้า ให้รู้ว่าเอาไว้ใส่ของที่เก็บได้ */
          const veg=ball(.09,0xf08a3c,8); veg.position.set(-.1,.4,.05); g.add(veg);
          const leaf=ball(.1,0x7cc46a,8); leaf.scale.set(1.3,.6,1); leaf.position.set(.1,.39,-.03); g.add(leaf);
        } },
      /* แปลงผัก (เฟส 11) — วาดแค่ "เบาะดิน" เปล่าๆ ส่วนต้นพืชที่กำลังโตกับป้ายบอกสิ่งที่ทำได้
         เป็นของ js/house-play.js ที่วาดทับลงไปตามสถานะจริงของแปลงนั้น
         ⚠ ทำเป็นเฟอร์นิเจอร์จริงเพราะ **ผู้ใช้สั่งให้ย้ายได้ในโหมดตกแต่ง** (2026-08-13)
           พอเป็น decor ปกติก็ได้ระบบลาก/หมุน/ลบของเดิมมาฟรีทั้งชุด ไม่ต้องเขียนกลไกย้ายใหม่ */
      { id:'veg-plot', name:'แปลงผัก', cat:'garden', scope:'out', emoji:'🌱', colors:[0x8d6e63,0x795548,0xa1887f,0x6d4c41],
        build(g,col){
          const soil=box(.92,.16,.92,col,.03); soil.position.y=.08; g.add(soil);
          /* ขอบไม้ 4 ด้าน ให้ดูเป็น "แปลง" ไม่ใช่กองดิน */
          [[0,-.46],[0,.46]].forEach(([x,z])=>{ const b=box(.98,.12,.1,0xa5744b,.03); b.position.set(x,.14,z); g.add(b); });
          [[-.46,0],[.46,0]].forEach(([x,z])=>{ const b=box(.1,.12,.98,0xa5744b,.03); b.position.set(x,.14,z); g.add(b); });
          /* ร่องดิน 3 ร่อง — บอกด้วยสายตาว่าปลูกของได้ */
          [-.26,0,.26].forEach(z=>{ const r=box(.76,.05,.1,shade(col,.86),.02); r.position.set(0,.17,z); g.add(r); });
        } },
      { id:'mushroom', name:'เห็ดยักษ์', cat:'garden', scope:'out', emoji:'🍄', colors:[0xef5350,0xffca28,0x8d6e63,0xba68c8],
        action:'bounce',
        build(g,col){
          const stem=cyl(.13,.16,.4,0xfff8e1,12); stem.position.y=.2; g.add(stem);
          const cap=ball(.32,col,14); cap.scale.set(1,.62,1); cap.position.y=.46; g.add(cap);
          [[.14,.52,.1],[-.16,.5,-.06],[.02,.56,-.16],[-.1,.53,.15]].forEach(([x,y,z])=>{ const d=ball(.05,0xffffff,8); d.position.set(x,y,z); g.add(d); });
        } },
      { id:'topiary', leafy:true, name:'พุ่มตัดกลม', cat:'garden', scope:'out', emoji:'🎍', colors:GREEN,
        build(g,col){
          const pot=cyl(.22,.17,.28,0xd7a86e,14); pot.position.y=.14; g.add(pot);
          const b1=ball(.28,col,12); b1.position.y=.6; g.add(b1);
          const b2=ball(.22,shade(col,1.1),12); b2.position.y=.95; g.add(b2);
        } },

      /* ============ นอกบ้าน — เครื่องเล่น ============ */
      { id:'swing', name:'ชิงช้า', cat:'play', scope:'out', emoji:'🎡', fw:2, fd:1, colors:PLASTIC,
        action:'sit', sit:{sy:.5}, rock:true,
        build(g,col,k){
          const T = k.THREE;
          /* โครง (อยู่กับที่) */
          [-1,1].forEach(s=>{ const bar=cyl(.05,.05,1.9,col,8); bar.position.set(s*.75,.9,0); bar.rotation.z=s*.28; g.add(bar); });
          const top=cyl(.05,.05,1.5,col,8); top.rotation.z=Math.PI/2; top.position.y=1.65; g.add(top);
          /* ส่วนที่โยกได้: เชือก+ที่นั่ง ห้อยจาก pivot ที่คานบน (y=1.65) */
          const piv = new T.Group(); piv.position.set(0,1.65,0); piv.userData.swingPivot = true; g.add(piv);
          [-1,1].forEach(s=>{ const rope=cyl(.015,.015,1.1,0x8d6e63,6); rope.position.set(s*.22,1.0-1.65,0); piv.add(rope); });
          const seat=box(.6,.06,.24,0xffca28,.03); seat.position.set(0,.45-1.65,0); piv.add(seat);
          const anc = new T.Group(); anc.position.set(0,.45-1.65,0); anc.userData.swingSeat = true; piv.add(anc);
        } },
      { id:'slide', name:'สไลเดอร์', cat:'play', scope:'out', emoji:'🛝', fw:1, fd:2, colors:PLASTIC,
        /* แตะแล้วเด็กปีนขึ้นชานแล้วลื่นลงจริง (ใช้ท่าเดียวกับสไลเดอร์ในสนามเด็กเล่น)
           slide = จุดขึ้น/จุดลงในพิกัดของชิ้นเอง — ดู startSlideRide ใน js/house.js */
        action:'slide', slide:{climbZ:-.62, climbY:1.02, botZ:1.15, botY:.02},
        build(g,col){
          const platY = .95;
          /* ชานบันไดด้านบน (ฝั่ง -z) */
          const plat = box(.62,.1,.55,col,.05); plat.position.set(0,platY,-.62); g.add(plat);
          /* เสาขาชาน 4 ต้น */
          [[-.24,-.85],[.24,-.85],[-.24,-.42],[.24,-.42]].forEach(([x,z])=>{
            const L=cyl(.045,.045,platY,shade(col,.8),8); L.position.set(x,platY/2,z); g.add(L); });
          /* บันไดปีน: รางข้าง 2 + ขั้น 3 (ฝั่ง -z สุด) */
          [-1,1].forEach(s=>{ const r=cyl(.032,.032,.95,0xffd54f,8); r.position.set(s*.24,.5,-.92); g.add(r); });
          for(let i=0;i<3;i++){ const rung=cyl(.028,.028,.5,shade(0xffd54f,.9),8); rung.rotation.z=Math.PI/2; rung.position.set(0,.28+i*.3,-.92); g.add(rung); }
          /* รางลื่นเอียงลง: ปลายสูงอยู่ฝั่งชาน (-z) ลาดลงไปพื้นฝั่ง +z */
          const slide=box(.5,.07,1.6,0x42a5f5,.06); slide.position.set(0,.52,.2); slide.rotation.x=.62; g.add(slide);
          [-1,1].forEach(s=>{ const rail=box(.06,.17,1.6,shade(0x42a5f5,.82),.04); rail.position.set(s*.27,.63,.2); rail.rotation.x=.62; g.add(rail); });
          /* ขอบล่างสุดของราง (ที่ปลายพื้น) */
          const lip=box(.5,.06,.28,0x42a5f5,.05); lip.position.set(0,.06,.98); g.add(lip);
        } },
      { id:'sandbox', name:'บ่อทราย', cat:'play', scope:'out', emoji:'🏖️', fw:2, fd:2, colors:[0xffd54f,0x8d6e63,0x4db6ac],
        action:'bounce',
        build(g,col){
          const sand=box(1.7,.14,1.7,0xffe082,.04); sand.position.y=.1; g.add(sand);
          [[-1,0],[1,0],[0,-1],[0,1]].forEach(([sx,sz])=>{ const w=box(sx?.14:1.85,.24,sz?1.85:.14,col,.04); w.position.set(sx*.9,.14,sz*.9); g.add(w); });
          const pail=cyl(.12,.09,.16,0xef5350,12); pail.position.set(.4,.24,.4); g.add(pail);
        } },
      { id:'seesaw', name:'ไม้กระดก', cat:'play', scope:'out', emoji:'🎢', fw:2, fd:1, colors:PLASTIC,
        action:'bounce',
        build(g,col){
          const pivot=cyl(.12,.16,.4,shade(col,.8),12); pivot.position.y=.2; g.add(pivot);
          const plank=box(1.8,.1,.28,col,.04); plank.position.y=.42; plank.rotation.z=.12; g.add(plank);
          [-1,1].forEach(s=>{ const h=cyl(.03,.03,.2,0xffd54f,8); h.position.set(s*.7,.55,0); g.add(h); });
        } },
      { id:'trampoline', name:'แทรมโพลีน', cat:'play', scope:'out', emoji:'🤸', fw:2, fd:2, colors:[0x42a5f5,0x66bb6a,0xef5350],
        action:'bounce',
        build(g,col){
          /* ⚠ torus() คืนวงที่ "ตั้งฉาก" (TorusGeometry อยู่บนระนาบ XY) ⇒ ห่วงที่ต้องวางแบน
             ต้อง rotation.x=Math.PI/2 เสมอ — เดิมลืมใส่ ขอบแทรมโพลีนเลยตั้งขึ้นเหมือนล้อรถคาเบาะ */
          const ring=torus(.75,.08,col,20); ring.rotation.x=Math.PI/2; ring.position.y=.5; g.add(ring);
          const mat_=cyl(.7,.7,.04,0x37474f,24); mat_.position.y=.5; g.add(mat_);
          for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const L=cyl(.04,.04,.5,shade(col,.8),8); L.position.set(Math.cos(a)*.7,.25,Math.sin(a)*.7); g.add(L); }
        } },

      /* ============ นอกบ้าน — ที่นั่งสนาม ============ */
      { id:'bench', name:'ม้านั่งสวน', cat:'seatout', scope:'out', emoji:'🪑', fw:2, fd:1, colors:WOOD,
        action:'sit', sit:{sy:.52},
        build(g,col){
          const seat=box(1.5,.1,.5,col,.04); seat.position.y=.48; g.add(seat);
          const back=box(1.5,.4,.08,col,.03); back.position.set(0,.72,-.2); g.add(back);
          [-1,1].forEach(s=>{ const L=box(.1,.48,.44,shade(col,.8),.03); L.position.set(s*.68,.24,0); g.add(L); });
        } },
      { id:'picnic', name:'โต๊ะปิกนิก', cat:'seatout', scope:'out', emoji:'⛱️', fw:2, fd:2, colors:WOOD,
        action:'sit', sit:{dz:.62, ry:Math.PI, sy:.46},
        build(g,col){
          const top=box(1.4,.1,.7,col,.04); top.position.y=.72; g.add(top);
          [-1,1].forEach(s=>{ const leg=box(.1,.72,.7,shade(col,.82),.03); leg.position.set(s*.5,.36,0); leg.rotation.z=s*.1; g.add(leg);
            const bench=box(1.5,.08,.28,shade(col,1.05),.03); bench.position.set(0,.42,s*.62); g.add(bench); });
        } },
      { id:'garden-stool', name:'ตอไม้นั่ง', cat:'seatout', scope:'out', emoji:'🪵', colors:[0xa1887f,0x8d6e63,0xbcaaa4],
        action:'sit', sit:{sy:.46},
        build(g,col){
          const trunk=cyl(.28,.3,.42,col,14); trunk.position.y=.21; g.add(trunk);
          const top=cyl(.29,.29,.04,shade(col,1.15),14); top.position.y=.44; g.add(top);
          const ring=torus(.18,.015,shade(col,.8),16); ring.rotation.x=Math.PI/2; ring.position.y=.46; g.add(ring);
        } },

      /* ============ นอกบ้าน — ตกแต่งสนาม ============ */
      { id:'lamp-post', name:'เสาไฟ', cat:'decorout', scope:'out', emoji:'🏮', colors:[0x37474f,0x5d4037,0x1b5e20],
        action:'toggle', light:{y:1.85, color:0xfff2b0, dist:5.5, intensity:1.2},
        build(g,col){
          const base=cyl(.16,.2,.14,col,12); base.position.y=.07; g.add(base);
          const pole=cyl(.05,.05,1.7,col,8); pole.position.y=.9; g.add(pole);
          const lamp=box(.28,.32,.28,0xfff59d,.06); lamp.position.y=1.85; lamp.userData.bulb=true; g.add(lamp);
          const cap=cone(.22,.14,col,4); cap.position.y=2.06; g.add(cap);
        } },
      /* น้ำพุ — เพิ่มน้ำพุ่งจริง (2026-08-03): ลำน้ำยืด-หดตลอดเวลา + หยดน้ำเด้ง 4 หยดรอบจาน + ผิวน้ำในอ่างกระเพื่อม
         ชิ้นที่ติด `userData.anim` จะถูก collectDecorAnim เก็บไปขยับใน updateDecorAnimParts (js/house.js) */
      { id:'fountain', name:'น้ำพุ', cat:'decorout', scope:'out', emoji:'⛲', fw:2, fd:2, colors:[0xb0bec5,0xd7ccc8,0x90a4ae],
        build(g,col){
          const basin=cyl(.85,.9,.34,col,20); basin.position.y=.17; g.add(basin);
          /* ขอบอ่างเป็น "วงแหวน" ไม่ใช่แผ่นกลมทึบ — ของเดิมเป็นแผ่นปิดเต็มหน้าตัด น้ำในอ่างเลยจมหายไปทั้งอ่าง */
          const rim=torus(.86,.07,shade(col,1.12),20); rim.rotation.x=Math.PI/2; rim.position.y=.34; g.add(rim);
          const water=cyl(.82,.82,.06,0x4dd0e1,20); water.position.y=.35;
          water.userData.anim={kind:'pulse', sp:.5, amp:.02, ph:0}; g.add(water);
          const pillar=cyl(.14,.2,.5,col,14); pillar.position.y=.6; g.add(pillar);
          const dish=cyl(.36,.3,.1,col,16); dish.position.y=.9; g.add(dish);
          const dishRim=torus(.34,.035,shade(col,1.12),16); dishRim.rotation.x=Math.PI/2; dishRim.position.y=.95; g.add(dishRim);
          const dishW=cyl(.3,.3,.05,0x4dd0e1,16); dishW.position.y=.955; g.add(dishW);
          /* สายน้ำ + ลูกกลมยอดต้อง ph เท่ากัน (ph:0) ไม่งั้น collectDecorAnim() แจกเฟสให้คนละค่า
             แล้วลูกกลมจะเด้งสวนทางกับสายน้ำ — ระยะ amp ตั้งให้ยอดสายน้ำจมอยู่ในลูกกลมตลอด */
          const jet=cyl(.05,.09,.5,0x7fd8e8,10); jet.position.y=1.24;
          jet.userData.anim={kind:'jet', sp:1, ph:0}; g.add(jet);
          const cap=ball(.1,0x9ae4f0,10); cap.position.y=1.36;
          cap.userData.anim={kind:'drop', sp:1, amp:.2, ph:0}; g.add(cap);
          [[.5,0],[-.5,0],[0,.5],[0,-.5]].forEach(([x,z],i)=>{      /* หยดน้ำโปรยจากขอบจานลงอ่าง */
            const d=ball(.06,0x9ae4f0,8); d.position.set(x,.66,z);
            d.userData.anim={kind:'drop', sp:1.3, amp:.22, ph:i*1.5}; g.add(d);
          });
        } },
      { id:'mailbox', name:'ตู้จดหมาย', cat:'decorout', scope:'out', emoji:'📪', colors:[0xef5350,0x42a5f5,0x66bb6a,0xffca28],
        build(g,col){
          const post=cyl(.05,.05,.7,0x8d6e63,8); post.position.y=.35; g.add(post);
          const boxm=box(.34,.28,.5,col,.08); boxm.position.set(0,.78,0); g.add(boxm);
          const flag=box(.03,.14,.1,0xffffff); flag.position.set(.18,.8,0); g.add(flag);
        } },
      { id:'birdhouse', name:'บ้านนก', cat:'decorout', scope:'out', emoji:'🐦', colors:[0xef9a9a,0x90caf9,0xa5d6a7,0xffcc80],
        action:'bounce',
        build(g,col){
          const post=cyl(.05,.06,1.2,0x8d6e63,8); post.position.y=.6; g.add(post);
          const body=box(.32,.34,.32,col,.04); body.position.y=1.35; g.add(body);
          const roof=cone(.32,.24,shade(col,.75),4); roof.rotation.y=Math.PI/4; roof.position.y=1.62; g.add(roof);
          const hole=cyl(.06,.06,.05,0x4e342e,10); hole.rotation.x=Math.PI/2; hole.position.set(0,1.35,.16); g.add(hole);
          const perch=cyl(.015,.015,.12,0x8d6e63,6); perch.rotation.x=Math.PI/2; perch.position.set(0,1.28,.24); g.add(perch);
        } },
      { id:'fence-seg', name:'รั้วไม้', cat:'decorout', scope:'out', emoji:'🚧', colors:[0xfdf1da,0xd7a86e,0xffffff,0xa5d6a7],
        build(g,col){
          /* เสาที่ขอบช่องทั้ง 2 ด้าน (±.5) + ราวยาวเต็มช่อง → วางต่อกันเป็นรั้วยาวไม่มีรอยขาด */
          [-.5,.5].forEach(px=>{ const post=box(.13,.62,.13,col,.05); post.position.set(px,.31,0); g.add(post);
            const cap=ball(.075, shade(col,.9),8); cap.position.set(px,.64,0); g.add(cap); });
          [.2,.44].forEach(y=>{ const rail=box(1.0,.08,.09, shade(col,.98),.04); rail.position.set(0,y,0); g.add(rail); });
        } },
      { id:'fence-corner', name:'มุมรั้ว', cat:'decorout', scope:'out', emoji:'🔲', colors:[0xfdf1da,0xd7a86e,0xffffff,0xa5d6a7],
        build(g,col){
          /* มุมรูปตัว L (rot 0 = ราวไป +x และ +z) เสากลาง + เสาปลายขอบ 2 ด้าน → ต่อกับรั้วตรงได้เนียน */
          const postAt=(x,z)=>{ const p=box(.13,.62,.13,col,.05); p.position.set(x,.31,z); g.add(p);
            const cap=ball(.075, shade(col,.9),8); cap.position.set(x,.64,z); g.add(cap); };
          postAt(0,0); postAt(.5,0); postAt(0,.5);
          [.2,.44].forEach(y=>{
            const rx=box(.5,.08,.09, shade(col,.98),.04); rx.position.set(.25,y,0); g.add(rx);   /* ครึ่งราวไป +x */
            const rz=box(.09,.08,.5, shade(col,.98),.04); rz.position.set(0,y,.25); g.add(rz);   /* ครึ่งราวไป +z */
          });
        } },
      /* action:'pethouse' — แตะแล้วสั่งสัตว์เลี้ยงเข้าไปนอนรอในบ้าน / แตะอีกครั้งเรียกออกมาเดินตาม (js/house.js) */
      { id:'pet-house', name:'บ้านสัตว์เลี้ยง', cat:'decorout', scope:'out', emoji:'🏠', action:'pethouse', colors:[0xe9bd80,0xef9a9a,0x90caf9,0xa5d6a7],
        build(g,col){
          const base=box(1.05,.75,.95, col, .08); base.position.y=.38; g.add(base);
          const RISE=.4, HALF=.66, DEP=1.1, roof=0xef8354;
          const len=Math.hypot(HALF,RISE), ang=Math.atan2(RISE,HALF);
          [1,-1].forEach(s=>{ const p=box(len,.12,DEP, roof, .04); p.rotation.z=-s*ang; p.position.set(s*HALF/2,.75+RISE/2,0); g.add(p); });
          const ridge=box(.13,.13,DEP+.04, 0xffe4c4, .05); ridge.position.set(0,.75+RISE,0); g.add(ridge);
          const doorH=cyl(.2,.2,.12,0x6d4530,16); doorH.rotation.x=Math.PI/2; doorH.position.set(0,.4,.48); g.add(doorH);
          const doorB=box(.4,.28,.12, 0x6d4530, .03); doorB.position.set(0,.22,.48); g.add(doorB);
        } },
      { id:'path', flat:true, name:'แผ่นทางเดิน', cat:'decorout', scope:'out', emoji:'🟫', block:false, colors:[0xe3ddd0,0xd8c9a8,0xcbb891,0xbca77e],
        build(g,col,k,rec){
          /* ขนาด+เอียงแบบแผ่นหินในฉาก (0.6×0.6 เอียงสลับ ±.35) */
          const tilt = rec ? (((rec.x+rec.z)%2) ? .35 : -.35) : .2;
          const s=box(.6,.07,.6,col,.03); s.position.y=.04; s.rotation.y=tilt; g.add(s);
        } },
      { id:'pond', name:'บ่อน้ำ', cat:'decorout', scope:'out', emoji:'🦆', block:false, fw:2, fd:2, colors:[0x4dd0e1,0x4fc3f7,0x81d4fa],
        build(g,col){
          const water=cyl(.85,.85,.06,col,24); water.position.y=.03;
          water.userData.anim={kind:'pulse', sp:.45, amp:.015}; g.add(water);   /* ผิวน้ำกระเพื่อมช้าๆ */
          const rim=torus(.85,.07,0x9e9e9e,24); rim.rotation.x=Math.PI/2; rim.position.y=.05; g.add(rim);   /* ขอบบ่อวางแบน (ลืม rotation.x เหมือนแทรมโพลีน) */
          const lily=cyl(.14,.14,.02,0x66bb6a,10); lily.position.set(.3,.07,.2);
          lily.userData.anim={kind:'bob', sp:.7, amp:.03}; g.add(lily);
          const flower=ball(.06,0xf48fb1,8); flower.position.set(.3,.1,.2);
          flower.userData.anim={kind:'bob', sp:.7, amp:.03}; g.add(flower);
        } },
      { id:'balloon', name:'ลูกโป่ง', cat:'decorout', scope:'out', emoji:'🎈', colors:BRIGHT,
        action:'bounce',
        build(g,col){
          const str=cyl(.008,.008,1.1,0x9e9e9e,4); str.position.y=.55; g.add(str);
          const b=ball(.28,col,14); b.scale.set(1,1.2,1); b.position.y=1.35; g.add(b);
          const knot=cone(.05,.08,shade(col,.85),6); knot.position.y=1.12; g.add(knot);
        } },
      { id:'gnome', name:'ตุ๊กตาคนแคระ', cat:'decorout', scope:'out', emoji:'🧙', colors:[0xef5350,0x42a5f5,0x66bb6a,0xffca28],
        action:'bounce',
        /* เดิมเป็นกรวย+ลูกกลม ไม่มีหน้าตา มองไกลๆ เหมือนหยดสีแดง (ปรับ 2026-08-03)
           ของใหม่: มีตา แก้มชมพู แขนสองข้าง รองเท้า เข็มขัด และหนวดเครายาวถึงอก */
        build(g,col){
          const boots=box(.3,.1,.22,shade(0x6d4c41,1),.04); boots.position.y=.05; g.add(boots);
          const body=cone(.26,.52,col,12); body.position.y=.3; g.add(body);
          const belt=cyl(.2,.22,.07,shade(col,.6),12); belt.position.y=.32; g.add(belt);
          const buckle=box(.09,.08,.04,0xffd54f,.02); buckle.position.set(0,.32,.19); g.add(buckle);
          [-1,1].forEach(s=>{ const arm=cyl(.05,.055,.24,col,7); arm.rotation.z=s*.85;
            arm.position.set(s*.22,.44,.06); g.add(arm);
            const hand=ball(.055,0xffd9b3,7); hand.position.set(s*.3,.35,.08); g.add(hand); });
          const head=ball(.17,0xffd9b3,12); head.position.y=.68; g.add(head);
          [-1,1].forEach(s=>{ const eye=ball(.028,0x3a2f28,7); eye.position.set(s*.07,.72,.15); g.add(eye);
            const ch=ball(.04,0xffb3a0,7); ch.scale.z=.5; ch.position.set(s*.12,.66,.13); g.add(ch); });
          const nose=ball(.05,0xffb27d,8); nose.position.set(0,.68,.17); g.add(nose);
          const beard=cone(.15,.34,0xfbf7f0,10); beard.rotation.x=Math.PI; beard.position.set(0,.52,.09); g.add(beard);
          const mous=ball(.07,0xfbf7f0,7); mous.scale.set(1.5,.6,.7); mous.position.set(0,.63,.15); g.add(mous);
          const hat=cone(.2,.46,shade(col,.75),12); hat.position.y=.98; g.add(hat);
          const brim=cyl(.19,.19,.05,shade(col,.75),12); brim.position.y=.79; g.add(brim);
        } },
      { id:'stone-path', flat:true, name:'ทางเดินหิน', cat:'decorout', scope:'out', emoji:'🪨', block:false, colors:[0xbcaaa4,0x90a4ae,0xd7ccc8],
        build(g,col){
          [[-.22,-.2,.2],[.2,.18,.19],[-.05,.22,.22],[.24,-.18,.17],[-.24,.24,.16]].forEach(([x,z,r])=>{
            const s=cyl(r,r,.06,col,10); s.scale.set(1,1,1.2); s.position.set(x,.03,z); g.add(s); });
        } },

      /* ============================================================
         ชุดเพิ่มเติม (+30 ในบ้าน / +30 นอกบ้าน)
         ============================================================ */

      /* ============ ในบ้าน — ที่นั่ง (เพิ่ม) ============ */
      { id:'kids-chair', name:'เก้าอี้เด็ก', cat:'seat', scope:'in', emoji:'🧒', colors:PLASTIC,
        action:'sit', sit:{sy:.4},
        build(g,col){
          const seat=box(.42,.08,.42,col,.05); seat.position.y=.36; g.add(seat);
          legs(g,.16,.16,.36,shade(col,.85),.03);
          const back=box(.42,.34,.08,col,.05); back.position.set(0,.58,-.17); g.add(back);
          /* ⚠ หัวใจต้องตัดกับสีเก้าอี้ให้เห็นชัด — `shade(col,1.2)` เป็นสีเดียวกันแค่จางลง
             มองที่ระยะกล้อง iso แทบไม่เห็นว่ามีลาย (สีพลาสติกทุกสีเป็นสีสด ⇒ ใช้ขาวนวลได้หมด) */
          const heart=heartShape(.07,0xfff6f2); heart.position.set(0,.66,-.125); g.add(heart);
        } },
      { id:'rocking-chair', name:'เก้าอี้โยก', cat:'seat', scope:'in', emoji:'🎀', colors:WOOD,
        action:'sit', sit:{sy:.5},
        build(g,col){
          const seat=box(.56,.1,.54,col,.05); seat.position.y=.46; g.add(seat);
          const back=box(.56,.5,.08,col,.05); back.position.set(0,.72,-.23); g.add(back);
          [-1,1].forEach(s=>{ const arm=box(.08,.26,.5,shade(col,1.08),.04); arm.position.set(s*.28,.56,0); g.add(arm); });
          /* ขาโยก = ส่วนโค้งคว่ำ + ขาสั้นต่อขึ้นไปรับเบาะ (ของเดิมเป็นวงแหวนเต็มวงดูเหมือนล้อรถเข็น) */
          const R=.6;
          [-1,1].forEach(s=>{
            const TH=.035;                                   /* ⚠ บวกความหนาท่อ ไม่งั้นท้องโค้งจมใต้พื้น */
            const run=rockerArc(R,.42,TH,shade(col,.8)); run.position.set(s*.24,R+TH,0); g.add(run);
            [-.2,.2].forEach(z=>{ const y0=rockerY(R,z)+TH;
              const L=cyl(.035,.035,.41-y0,shade(col,.9),8); L.position.set(s*.24,(y0+.41)/2,z); g.add(L); });
          });
        } },
      { id:'floor-cushion', name:'เบาะรองนั่ง', cat:'seat', scope:'in', emoji:'🟧', colors:FABRIC,
        action:'sit', sit:{sy:.22},
        build(g,col){
          const c=cushion(.62,.18,.62,col); c.position.y=.1; g.add(c);
          const btn=ball(.03,shade(col,.8),8); btn.position.set(0,.2,0); g.add(btn);
        } },
      { id:'highchair', name:'เก้าอี้สูงเด็ก', cat:'seat', scope:'in', emoji:'🍼', colors:PLASTIC,
        action:'sit', sit:{sy:.72},
        build(g,col){
          const seat=box(.4,.08,.4,col,.05); seat.position.y=.7; g.add(seat);
          const back=box(.4,.34,.08,col,.05); back.position.set(0,.9,-.16); g.add(back);
          const tray=box(.44,.05,.2,shade(col,1.15),.04); tray.position.set(0,.72,.24); g.add(tray);
          legs(g,.18,.18,.7,shade(col,.8),.035);
          [-1,1].forEach(s=>{ const bar=cyl(.02,.02,.36,shade(col,.8),6); bar.rotation.z=Math.PI/2; bar.position.set(0,.35,s*.18); g.add(bar); });
        } },
      { id:'egg-chair', name:'เก้าอี้ไข่', cat:'seat', scope:'in', emoji:'🥚', colors:SOFT,
        action:'sit', sit:{sy:.5},
        build(g,col){
          /* ⚠ เดิมเปลือกเป็นลูกกลม **ทึบทั้งใบ** ⇒ เบาะอยู่ข้างในถูกบังมิด เห็นเป็นไข่ตันไม่มีที่นั่ง
             (ผู้ใช้แจ้ง 2026-08-20 · กับดักเดียวกับตู้ปลาที่ "น้ำ" ทึบจนไม่เห็นปลา)
             ⇒ ตัดเปลือกให้เปิดด้านหน้าด้วย phiStart/phiLength แล้วเปิด DoubleSide ให้เห็นผิวใน
             ⚠ **ต้อง clone วัสดุก่อนตั้ง side** — วัสดุถูกแคชรวมทั้งเมือง แก้ตรงๆ จะลามไปทั้งฉาก */
          /* ⚠ ใน THREE `phi=0` อยู่ที่แกน **−X ไม่ใช่ +Z** ⇒ ถ้าเปิดช่องที่ phi=0 ตรงๆ
             ปากเก้าอี้จะหันไปทางซ้ายของฉาก ไม่ใช่หันออกหน้า (เจอตอนแก้รอบแรก 2026-08-20) */
          const GAP=1.7;                                   /* ช่องเปิดหน้า ~97° */
          const sg=new T.SphereGeometry(.44,20,14,Math.PI/2+GAP/2,Math.PI*2-GAP);
          const shell=new T.Mesh(sg, mat(col).clone());
          shell.material.side=T.DoubleSide;
          shell.scale.set(1,1.15,1); shell.position.y=.6; g.add(shell);
          const cu=cushion(.46,.14,.34,shade(col,1.2)); cu.position.set(0,.5,.06); g.add(cu);
          const bk=cushion(.4,.26,.12,shade(col,1.1)); bk.position.set(0,.68,-.2); g.add(bk);
          const stand=cyl(.06,.14,.4,shade(col,.7),12); stand.position.y=.2; g.add(stand);
          const base=cyl(.22,.22,.05,shade(col,.7),16); base.position.y=.03; g.add(base);
        } },

      /* ============ ในบ้าน — โต๊ะ (เพิ่ม) ============ */
      { id:'dining-table', name:'โต๊ะกินข้าว', cat:'table', scope:'in', emoji:'🍴', fw:2, fd:2, top:.78, colors:WOOD,
        build(g,col){
          const top=box(1.7,.12,1.5,col,.05); top.position.y=.72; g.add(top);
          legs(g,.72,.62,.72,shade(col,.82),.06);
          const runner=box(.1,.06,1.2,shade(col,.82),.03); runner.position.y=.4; g.add(runner);
        } },
      { id:'round-table', name:'โต๊ะกลม', cat:'table', scope:'in', emoji:'⚪', fw:2, fd:2, top:.74, colors:WOOD,
        build(g,col){
          const top=cyl(.82,.82,.1,col,24); top.position.y=.72; g.add(top);
          const post=cyl(.1,.12,.66,shade(col,.82),12); post.position.y=.36; g.add(post);
          const base=cyl(.4,.44,.06,shade(col,.82),20); base.position.y=.05; g.add(base);
        } },
      { id:'tv-stand', wall:true, name:'ชั้นวางทีวี', cat:'table', scope:'in', emoji:'🗄️', fw:2, fd:1, top:.5, colors:WOOD,
        build(g,col){
          const body=box(1.5,.44,.5,col,.04); body.position.y=.24; g.add(body);
          const top=box(1.54,.06,.54,shade(col,1.06)); top.position.y=.49; g.add(top);
          [-.38,.38].forEach(x=>{ const dr=box(.62,.28,.02,shade(col,1.1),.02); dr.position.set(x,.24,.26); g.add(dr);
            const kn=box(.1,.03,.03,0xb0bec5); kn.position.set(x,.24,.28); g.add(kn); });
        } },
      { id:'bar-table', name:'โต๊ะบาร์สูง', cat:'table', scope:'in', emoji:'🍸', top:1.0, colors:WOOD,
        build(g,col){
          const top=cyl(.42,.42,.08,col,20); top.position.y=.98; g.add(top);
          const post=cyl(.06,.06,.94,shade(col,.8),10); post.position.y=.5; g.add(post);
          const foot=cyl(.34,.34,.04,shade(col,.8),20); foot.position.y=.03; g.add(foot);
          const ring=torus(.2,.02,0xb0bec5,16); ring.rotation.x=Math.PI/2; ring.position.y=.35; g.add(ring);
        } },
      { id:'console-table', wall:true, name:'โต๊ะวางของ', cat:'table', scope:'in', emoji:'🗃️', fw:2, fd:1, top:.76, colors:WOOD,
        build(g,col){
          const top=box(1.5,.08,.5,col,.04); top.position.y=.74; g.add(top);
          const shelf=box(1.4,.05,.44,shade(col,1.06)); shelf.position.y=.3; g.add(shelf);
          [[-.66,-.18],[.66,-.18],[-.66,.18],[.66,.18]].forEach(([x,z])=>{ const L=cyl(.04,.04,.72,shade(col,.82),8); L.position.set(x,.36,z); g.add(L); });
        } },

      /* ============ ในบ้าน — ห้องนอน (เพิ่ม) ============ */
      { id:'bunk-bed', name:'เตียงสองชั้น', cat:'bed', scope:'in', emoji:'🪜', fw:2, fd:2, colors:SOFT,
        build(g,col){
          [.3,1.25].forEach(by=>{ const frame=box(1.6,.16,1.8,shade(0xc98d4e,.95),.05); frame.position.y=by; g.add(frame);
            const mat_=box(1.46,.14,1.66,0xfdfdf8,.05); mat_.position.set(0,by+.14,0); g.add(mat_);
            const pillow=cushion(1.2,.14,.36,shade(col,1.1)); pillow.position.set(0,by+.16,-.6); g.add(pillow); });
          [[-.76,-.86],[.76,-.86],[-.76,.86],[.76,.86]].forEach(([x,z])=>{ const post=box(.1,1.6,.1,shade(0xc98d4e,.85),.04); post.position.set(x,.8,z); g.add(post); });
          for(let i=0;i<3;i++){ const rung=cyl(.028,.028,.5,0xffd54f,8); rung.rotation.z=Math.PI/2; rung.position.set(.76,.5+i*.28,.86); g.add(rung); }
        } },
      { id:'cradle', name:'เปลเด็กไกว', cat:'bed', scope:'in', emoji:'🧷', colors:SOFT,
        action:'bounce',
        build(g,col){
          const body=box(.8,.34,.56,col,.14); body.position.y=.5; g.add(body);
          const mat_=cushion(.66,.12,.44,0xfdfdf8); mat_.position.set(0,.62,0); g.add(mat_);
          const hood=ball(.34,shade(col,1.1),12); hood.scale.set(1,.7,.7); hood.position.set(0,.62,-.24); g.add(hood);
          /* ขาโยกแบบเดียวกับเก้าอี้โยก — ส่วนโค้งคว่ำ ไม่ใช่วงแหวนเต็มวงที่จมใต้พื้น */
          const R=.5;
          [-1,1].forEach(s=>{
            const TH=.032;
            const run=rockerArc(R,.42,TH,shade(col,.8)); run.position.set(s*.34,R+TH,0); g.add(run);
            [-.18,.18].forEach(z=>{ const y0=rockerY(R,z)+TH;
              const L=cyl(.03,.03,.34-y0,shade(col,.9),8); L.position.set(s*.34,(y0+.34)/2,z); g.add(L); });
          });
        } },
      { id:'dresser', wall:true, name:'ตู้ลิ้นชัก', cat:'bed', scope:'in', emoji:'🧦', fw:2, fd:1, top:.92, colors:WOOD,
        build(g,col){
          const body=box(1.4,.9,.55,col,.04); body.position.y=.46; g.add(body);
          const top=box(1.44,.06,.6,shade(col,1.06)); top.position.y=.92; g.add(top);
          [.24,.5,.76].forEach(y=>{ [-1,1].forEach(s=>{ const dr=box(.62,.2,.02,shade(col,1.1),.02); dr.position.set(s*.35,y,.28); g.add(dr);
            const kn=ball(.03,0xffd54f,8); kn.position.set(s*.35,y,.3); g.add(kn); }); });
        } },
      { id:'vanity', wall:true, name:'โต๊ะเครื่องแป้ง', cat:'bed', scope:'in', emoji:'🪞', top:.75, colors:WOOD,
        build(g,col){
          const top=box(.9,.08,.5,col,.03); top.position.y=.74; g.add(top);
          legs(g,.4,.2,.72,shade(col,.82),.035);
          const drawer=box(.86,.16,.44,shade(col,1.06),.02); drawer.position.set(0,.62,.04); g.add(drawer);
          [-1,1].forEach(s=>{ const kn=ball(.03,0xffd54f,8); kn.position.set(s*.2,.62,.27); g.add(kn); });
          /* กระจก: ตั้งขึ้นด้านหลัง หันหน้าออก (+z) — disc ต้องหมุน x=90° ให้ตั้ง ไม่งั้นนอนราบหงายขึ้น */
          [-1,1].forEach(s=>{ const postM=cyl(.03,.03,.52,shade(col,.85),8); postM.position.set(s*.26,1.04,-.18); g.add(postM); });
          const frame=torus(.28,.045,shade(col,1.05),22); frame.position.set(0,1.3,-.16); g.add(frame);
          const glass=cyl(.25,.25,.02,0xb3e5fc,22); glass.rotation.x=Math.PI/2; glass.position.set(0,1.3,-.15); g.add(glass);
          const shine=box(.06,.3,.01,0xe1f5fe,.02); shine.position.set(-.08,1.34,-.13); shine.rotation.z=.3; g.add(shine);
          const stool=box(.34,.09,.3,shade(col,1.1),.03); stool.position.set(0,.42,.4); g.add(stool);
        } },
      { id:'coat-rack', wall:true, name:'ราวแขวนเสื้อ', cat:'bed', scope:'in', emoji:'🧥', colors:WOOD,
        build(g,col){
          const pole=cyl(.05,.05,1.7,col,10); pole.position.y=.9; g.add(pole);
          const base=cyl(.22,.26,.06,shade(col,.8),16); base.position.y=.04; g.add(base);
          [0,1,2,3].forEach(i=>{ const a=i/4*Math.PI*2; const hook=cyl(.02,.02,.18,shade(col,1.1),6); hook.rotation.z=Math.PI/2; hook.position.set(Math.cos(a)*.14,1.62,Math.sin(a)*.14); g.add(hook); });
          const coat=box(.36,.5,.12,0x90caf9,.1); coat.position.set(.2,1.2,0); g.add(coat);
        } },

      /* ============ ในบ้าน — ครัว (เพิ่ม) ============ */
      { id:'microwave', stack:true, name:'ไมโครเวฟ', cat:'kitchen', scope:'in', emoji:'🥡', colors:[0xeceff1,0xef9a9a,0x90caf9],
        action:'toggle',
        build(g,col){
          const body=box(.6,.4,.5,col,.05); body.position.y=.22; g.add(body);
          const door=box(.42,.32,.02,0x37474f,.03); door.position.set(-.06,.22,.26); g.add(door);
          const panel=box(.1,.32,.02,shade(col,.9),.02); panel.position.set(.24,.22,.26); g.add(panel);
          const btn=ball(.02,0xef5350,8); btn.position.set(.24,.3,.28); g.add(btn);
        } },
      { id:'kitchen-island', name:'เกาะครัว', cat:'kitchen', scope:'in', emoji:'🥘', fw:2, fd:2, top:.92, colors:WOOD,
        build(g,col){
          const body=box(1.5,.85,1.2,col,.04); body.position.y=.42; g.add(body);
          const top=box(1.56,.09,1.26,0xeceff1); top.position.y=.9; g.add(top);
          [-.4,0,.4].forEach(x=>{ const dr=box(.4,.5,.02,shade(col,1.08),.02); dr.position.set(x,.5,.61); g.add(dr);
            const kn=ball(.03,0xb0bec5,8); kn.position.set(x,.62,.63); g.add(kn); });
        } },
      { id:'water-cooler', wall:true, name:'ตู้กดน้ำ', cat:'kitchen', scope:'in', emoji:'💧', colors:[0xeceff1,0x90caf9],
        action:'toggle',
        build(g,col){
          const body=box(.5,1.0,.5,col,.05); body.position.y=.5; g.add(body);
          const bottle=cyl(.2,.22,.4,0xb3e5fc,14); bottle.position.y=1.2; g.add(bottle);
          const tap1=box(.06,.08,.06,0xef5350); tap1.position.set(-.1,.66,.27); g.add(tap1);
          const tap2=box(.06,.08,.06,0x42a5f5); tap2.position.set(.1,.66,.27); g.add(tap2);
        } },
      { id:'cupboard', wall:true, name:'ตู้ถ้วยชาม', cat:'kitchen', scope:'in', emoji:'🫖', fw:2, fd:1, top:1.6, colors:WOOD,
        build(g,col){
          const body=box(1.4,1.7,.5,col,.04); body.position.y=.85; g.add(body);
          [-1,1].forEach(s=>{ const dr=box(.62,1.5,.03,shade(col,1.08),.02); dr.position.set(s*.35,.85,.26); g.add(dr);
            const gl=box(.5,.7,.01,0xb3e5fc,.02); gl.position.set(s*.35,1.2,.28); g.add(gl);
            const kn=ball(.03,0xffd54f,8); kn.position.set(s*.08,.85,.29); g.add(kn); });
        } },
      { id:'rice-cooker', stack:true, name:'หม้อหุงข้าว', cat:'kitchen', scope:'in', emoji:'🍚', colors:[0xeceff1,0xef9a9a,0xffcc80],
        action:'toggle',
        build(g,col){
          const body=cyl(.26,.28,.34,col,18); body.position.y=.19; g.add(body);
          const lid=cyl(.27,.27,.06,shade(col,.92),18); lid.position.y=.39; g.add(lid);
          const knob=ball(.04,0xb0bec5,8); knob.position.y=.44; g.add(knob);
          const light=ball(.02,0xef5350,8); light.position.set(0,.16,.28); g.add(light);
        } },

      /* ============ ในบ้าน — ห้องน้ำ (เพิ่ม) ============ */
      { id:'bath-cabinet', wall:true, name:'ตู้ยาห้องน้ำ', cat:'bath', scope:'in', emoji:'🧴', colors:[0xeceff1,0x90caf9,0xa5d6a7],
        build(g,col){
          const body=box(.5,.6,.22,col,.04); body.position.y=1.2; g.add(body);
          const mir=box(.42,.5,.02,0xb3e5fc,.03); mir.position.set(0,1.2,.12); g.add(mir);
          const shelf=box(.5,.05,.24,shade(col,.9)); shelf.position.y=.86; g.add(shelf);
          const bottle=cyl(.04,.04,.14,0xef9a9a,10); bottle.position.set(-.14,.95,.02); g.add(bottle);
          const cup=cyl(.05,.04,.1,0xffcc80,10); cup.position.set(.14,.93,.02); g.add(cup);
        } },
      { id:'washer', wall:true, name:'เครื่องซักผ้า', cat:'bath', scope:'in', emoji:'🧺', colors:[0xeceff1,0x90caf9],
        action:'spin',
        build(g,col){
          const body=box(.62,.8,.6,col,.05); body.position.y=.42; g.add(body);
          const door=cyl(.2,.2,.04,0x37474f,18); door.rotation.x=Math.PI/2; door.position.set(0,.42,.31); g.add(door);
          const glass=cyl(.15,.15,.03,0xb3e5fc,18); glass.rotation.x=Math.PI/2; glass.position.set(0,.42,.33); g.add(glass);
          const panel=box(.5,.1,.02,shade(col,.9),.02); panel.position.set(0,.74,.28); g.add(panel);
          [-.15,0,.15].forEach(x=>{ const b=ball(.02,0x42a5f5,8); b.position.set(x,.74,.3); g.add(b); });
        } },
      { id:'towel-rack', wall:true, name:'ราวผ้าเช็ดตัว', cat:'bath', scope:'in', emoji:'🧻', colors:[0xcfd8dc,0xb0bec5],
        build(g,col){
          [-1,1].forEach(s=>{ const arm=cyl(.02,.02,.14,col,8); arm.rotation.x=Math.PI/2; arm.position.set(s*.35,1.0,-.06); g.add(arm); });
          const bar=cyl(.02,.02,.76,col,8); bar.rotation.z=Math.PI/2; bar.position.set(0,1.0,0); g.add(bar);
          const towel=box(.5,.5,.06,0x90caf9,.05); towel.position.set(0,.78,.02); g.add(towel);
        } },
      { id:'bath-mat', name:'พรมเช็ดเท้า', cat:'bath', scope:'in', emoji:'🟦', block:false, fw:1, fd:1, colors:FABRIC,
        build(g,col){
          const m=box(.72,.04,.5,col,.06); m.position.y=.02; g.add(m);
          const m2=box(.56,.05,.36,shade(col,1.12),.05); m2.position.y=.03; g.add(m2);
        } },
      { id:'kids-potty', name:'กระโถนเด็ก', cat:'bath', scope:'in', emoji:'🚼', colors:[0xef9a9a,0x90caf9,0xa5d6a7,0xffcc80],
        build(g,col){
          const base=cyl(.24,.26,.2,col,16); base.position.y=.1; g.add(base);
          const seat=torus(.2,.05,shade(col,1.15),14); seat.rotation.x=Math.PI/2; seat.position.y=.22; g.add(seat);
          const back=box(.4,.24,.06,shade(col,1.1),.04); back.position.set(0,.32,-.2); g.add(back);
          const ear=ball(.05,shade(col,1.1),8); ear.position.set(0,.44,-.2); g.add(ear);
        } },

      /* ============ ในบ้าน — ตกแต่ง (เพิ่ม) ============ */
      { id:'wall-picture', wall:true, name:'กรอบรูปติดผนัง', cat:'decor', scope:'in', emoji:'🖼️', colors:[0xffd54f,0xef9a9a,0x90caf9,0xa5d6a7],
        build(g,col){
          const frame=box(.6,.5,.05,col,.03); frame.position.y=1.4; g.add(frame);
          const pic=box(.5,.4,.02,0xb3e5fc,.02); pic.position.set(0,1.4,.03); g.add(pic);
          const sun=ball(.08,0xffd54f,10); sun.position.set(.12,1.5,.05); g.add(sun);
          const hill=box(.5,.14,.01,0xa5d6a7,.04); hill.position.set(0,1.28,.05); g.add(hill);
        } },
      /* ⚠ **id `aquarium` ห้ามเปลี่ยน** — สิทธิ์ที่เด็กซื้อไว้ผูกกับ id นี้ (เปลี่ยนแค่ชื่อกับ action ได้)
         🗑️ `action:'tank'` (แตะแล้วเปิด popup ตู้ปลา) **ถูกยกเลิก 2026-08-17 ตามที่ผู้ใช้สั่ง**
            popup ไม่เหมือนตู้ปลาจริง ไอคอน/อนิเมชันปลาไม่สวย ⇒ ปลาที่ตกได้ย้ายไปสมุดสะสม (เฟส 16)
            ตู้ปลายังเป็นของตกแต่งเต็มตัว มีปลาว่ายอยู่ในโมเดล 3D เหมือนเดิม แตะแล้วเด้งเหมือนของชิ้นอื่น */
      /* 🐠 เฟส 17: แตะแล้ว **ให้อาหารปลาในโมเดล 3D** ปลาว่ายเร็วขึ้นชั่วครู่
         ⚠ ห้ามกลับไปทำ popup ตู้ปลาอีก (ผู้ใช้สั่งถอดทั้งระบบ 2026-08-17) */
      { id:'aquarium', name:'ตู้ปลาน้ำจืด', cat:'decor', scope:'in', emoji:'🐠', top:.9, colors:[0xb3e5fc,0x90caf9],
        action:'tank',
        build(g,col){
          const stand=box(.9,.5,.4,shade(0xc98d4e,.9),.04); stand.position.y=.25; g.add(stand);
          const sand=box(.78,.06,.3,0xf0cd93,.02); sand.position.y=.578; g.add(sand);
          /* สาหร่าย 3 กอ — ทำให้รู้ว่าข้างในเป็นน้ำ ไม่ใช่กล่องเปล่า */
          [[-.3,0x66bb6a,.2],[-.18,0x81c784,.14],[.3,0x4caf50,.17]].forEach(([x,c,h])=>{
            const w=box(.05,h,.05,c,.02); w.position.set(x,.6+h/2,-.06); g.add(w);
          });
          /* 🐠 ปลา 3 ตัว — ตัว+หาง+ตา ให้ดูออกว่าเป็นปลาจริงตอนมองมุม iso
             ⚠ ต้องอยู่**ก่อน**กระจกน้ำ และกระจกต้องโปร่งแสง ไม่งั้นปลาถูกบังมิด (บั๊กเดิม) */
          fishInTank(g, [[-.16,.80,0xff8a65,1.25,.9],[.14,.72,0xffd54f,1.6,.6],[-.02,.88,0xf06292,2.0,2.3]]);
          [[-.28,.66],[.3,.8],[.02,.62]].forEach(([x,y],i)=>{ const bb=ball(.022,0xe0f7fa,6);
            bb.position.set(x,y,.06); bb.userData.anim={kind:'bob', sp:2.4, amp:.12, ph:i*1.9}; g.add(bb); });
          glassTank(g, col, .86, .5, .38, .76, 0x29b6d6);
        } },
      /* ตู้ปลาทะเล (เฟส 11) — โทนน้ำเข้มกว่า + ปะการัง ให้แยกออกจากตู้น้ำจืดด้วยเงารวม */
      { id:'aquarium-sea', name:'ตู้ปลาทะเล', cat:'decor', scope:'in', emoji:'🐡', top:.9, colors:[0x81d4fa,0x4fc3f7],
        action:'tank',
        build(g,col){
          const stand=box(.9,.5,.4,shade(0x6d4c41,.95),.04); stand.position.y=.25; g.add(stand);
          /* ปะการัง 2 กอ + ทรายก้นตู้ ให้ดูเป็นทะเลชัดๆ */
          const sand=box(.78,.06,.3,0xf3dcae,.02); sand.position.y=.578; g.add(sand);
          [[-.22,0xff8a65],[.24,0xba68c8]].forEach(([x,c])=>{
            const cor=cyl(.03,.05,.2,c,6); cor.position.set(x,.7,-.04); g.add(cor);
            const cor2=cyl(.025,.04,.14,c,6); cor2.position.set(x+.07,.67,.03); g.add(cor2);
          });
          fishInTank(g, [[-.1,.84,0xffd54f,1.45,.4],[.16,.74,0xff7043,1.15,1.8],[-.04,.68,0x4fc3f7,1.9,2.7]]);
          [[-.3,.7],[.28,.84]].forEach(([x,y],i)=>{ const bb=ball(.022,0xe1f5fe,6);
            bb.position.set(x,y,.06); bb.userData.anim={kind:'bob', sp:2.2, amp:.12, ph:i*2.1}; g.add(bb); });
          glassTank(g, col, .86, .5, .38, .76, 0x0288d1);
        } },
      /* ⚠ เฟส 9 ย้ายจากหมวด `decor` มา `music` + ให้แตะแล้วเปิดหน้าเล่นจริง
         **id เดิมห้ามเปลี่ยน** — สิทธิ์ที่เด็กซื้อไว้ผูกกับ id นี้ (ย้ายหมวด = ย้ายแค่แท็บที่ขาย/ที่วาง) */
      { id:'piano', wall:true, name:'เปียโน', cat:'music', scope:'in', emoji:'🎹', fw:2, fd:1,
        voice:'piano', action:'music', music:3, tune:[0,2,4,7], colors:[0x37474f,0x8d4e2a,0xef9a9a],
        build(g,col){
          const body=box(1.4,1.1,.5,col,.04); body.position.y=.72; g.add(body);
          const kb=box(1.3,.12,.24,0xfdfdf8,.02); kb.position.set(0,.74,.3); g.add(kb);
          for(let i=0;i<9;i++){ const bk=box(.04,.08,.12,0x263238); bk.position.set(-.55+i*.135,.8,.26); g.add(bk); }
          const top=box(1.44,.08,.54,shade(col,1.1)); top.position.y=1.28; g.add(top);
          const stool=box(.4,.34,.3,shade(0xc98d4e,.95),.04); stool.position.set(0,.17,.62); g.add(stool);
        } },
      { id:'big-teddy', name:'ตุ๊กตาหมีใหญ่', cat:'decor', scope:'in', emoji:'🐻', colors:[0xa1887f,0xd7a86e,0xef9a9a,0x8d6e63],
        action:'bounce',
        build(g,col){
          const body=ball(.34,col,12); body.scale.set(1,1.1,.9); body.position.y=.5; g.add(body);
          const tummy=ball(.2,shade(col,1.15),10); tummy.position.set(0,.46,.24); g.add(tummy);
          const head=ball(.26,col,12); head.position.y=.98; g.add(head);
          [-1,1].forEach(s=>{ const ear=ball(.1,col,8); ear.position.set(s*.18,1.16,0); g.add(ear);
            const arm=ball(.11,col,8); arm.scale.set(1,1.4,1); arm.position.set(s*.34,.56,.06); g.add(arm);
            const leg=ball(.13,col,8); leg.position.set(s*.16,.13,.06); g.add(leg); });   /* ⚠ y=.2 เดิม ⇒ ขาลอยเหนือพื้น 7 ซม. */
          const snout=ball(.1,shade(col,1.15),8); snout.position.set(0,.92,.24); g.add(snout);
          const nose=ball(.04,0x37474f,8); nose.position.set(0,.94,.33); g.add(nose);
          [-1,1].forEach(s=>{ const eye=ball(.03,0x37474f,8); eye.position.set(s*.09,1.02,.24); g.add(eye); });
        } },
      { id:'globe', stack:true, name:'ลูกโลกหมุน', cat:'decor', scope:'in', emoji:'🌐', colors:[0x42a5f5,0x66bb6a],
        action:'spin',
        build(g,col,k){
          const gl=new k.THREE.Group(); gl.position.y=.5; g.add(gl);               /* ลูกโลกหมุนเองช้าๆ */
          gl.userData.anim={kind:'spin', axis:'y', sp:.35};
          const globe=ball(.24,col,16); gl.add(globe);
          const land=ball(.1,0x66bb6a,8); land.scale.set(1.2,1,.6); land.position.set(.08,.05,.18); gl.add(land);
          const land2=ball(.08,0x66bb6a,8); land2.scale.set(1,1.3,.6); land2.position.set(-.12,-.04,-.14); gl.add(land2);
          const ring=torus(.28,.02,0xffd54f,20); ring.rotation.x=.4; ring.position.y=.5; g.add(ring);
          const base=cyl(.08,.12,.16,shade(0xc98d4e,.9),12); base.position.y=.12; g.add(base);
        } },

      /* ============ นอกบ้าน — สวน/ต้นไม้ (เพิ่ม) ============ */
      /* ทานตะวัน — ทรงเดียวกับต้นในทุ่งดอกทานตะวันบนแผนที่เป๊ะ (buildSunflower ใน js/house.js)
         กลีบเป็นลูกกลมแบน 10 กลีบรอบจานเมล็ด + ใบใหญ่ 2 ใบ + จานหลังสีเขียว · ต้นตกแต่งวาง 2 ต้นสูงไม่เท่ากัน
         ⚠ ถ้าแก้ทรงในทุ่ง ให้แก้ที่นี่ตามด้วย ไม่งั้นต้นที่เด็กปลูกเองจะหน้าตาไม่เหมือนทุ่งข้างๆ */
      { id:'sunflower', name:'ทานตะวัน', cat:'garden', scope:'out', emoji:'🌻', colors:[0xffd54f,0xffb300],
        build(g,col,k){
          const T=k.THREE;
          const stalk=(h,px,pz,petal)=>{
            const stem=cyl(.035,.05,h,0x5aa74e,7); stem.position.set(px,h/2,pz); g.add(stem);
            [-1,1].forEach((sd,i)=>{ const lf=ball(.14,0x6fbf73,7); lf.scale.set(1.5,.28,.85);
              lf.position.set(px+sd*.14,h*(.42+i*.16),pz); lf.rotation.z=-sd*.5; g.add(lf); });
            const head=new T.Group(); head.position.set(px,h+.06,pz+.04); g.add(head);
            for(let p=0;p<10;p++){ const a=p*Math.PI*2/10; const pt=ball(.14,petal,6);
              pt.scale.set(.62,.62,.3); pt.position.set(Math.cos(a)*.24,Math.sin(a)*.24,0); head.add(pt); }
            const disc=cyl(.19,.19,.07,0x8d5a2b,12); disc.rotation.x=Math.PI/2; head.add(disc);
            const seed=cyl(.13,.13,.09,0x6b4423,10); seed.rotation.x=Math.PI/2; head.add(seed);
            const back=cyl(.21,.21,.05,0x6fbf73,12); back.rotation.x=Math.PI/2; back.position.z=-.06; head.add(back);
          };
          stalk(1.15,-.13,-.05,col);
          stalk(.82,.17,.12,shade(col,.92));
        } },
      { id:'cactus', name:'กระบองเพชร', cat:'garden', scope:'out', emoji:'🌵', colors:[0x66bb6a,0x4caf50,0x81c784],
        build(g,col){
          const pot=cyl(.2,.16,.24,0xd7a86e,14); pot.position.y=.12; g.add(pot);
          const body=cyl(.16,.18,.7,col,12); body.position.y=.55; g.add(body);
          const top=ball(.16,col,10); top.position.y=.9; g.add(top);
          [-1,1].forEach(s=>{ const arm=cyl(.07,.08,.24,col,10); arm.rotation.z=Math.PI/2; arm.position.set(s*.18,.62,0); g.add(arm);
            const up=cyl(.07,.08,.22,col,10); up.position.set(s*.28,.74,0); g.add(up); });
          const fl=ball(.06,0xf48fb1,8); fl.position.y=1.02; g.add(fl);
        } },
      { id:'flower-arch', leafy:true, leafyTall:true, name:'ซุ้มดอกไม้', cat:'garden', scope:'out', emoji:'🌸', fw:2, fd:1, colors:[0xf48fb1,0xce93d8,0xffb3c1],
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.06,1.2,0xffffff,10); post.position.set(s*.62,.6,0); g.add(post); });
          const ring=torus(.62,.07,0x81c784,24); ring.position.set(0,1.55,0); g.add(ring);
          const petals=[0xf06292,0xffd54f,0xba68c8,0xff8a65];
          for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; const fl=ball(.1,petals[i%petals.length],8); fl.position.set(Math.cos(a)*.62,1.55+Math.sin(a)*.62,.02); g.add(fl);
            const leaf=ball(.05,0x66bb6a,6); leaf.scale.set(1.4,.5,1); leaf.position.set(Math.cos(a)*.62,1.55+Math.sin(a)*.62,-.04); g.add(leaf); }
        } },
      /* ต้นมะพร้าว — ทรงเดียวกับต้นมะพร้าวริมหาดบนแผนที่ (buildPalm ใน js/house.js)
         ลำต้นโค้งทำจากท่อนซ้อน + วงปล้อง · ทางใบ 7 ทาง ทางละ 3 ท่อน "ลู่ลง" (ห้ามวางแบนระนาบเดียว
         ไม่งั้นกล้องไอโซจะเห็นเป็นจานกลมแบนเหมือนดอกไม้) · ยอดอ่อนกลางพุ่ม + พวงมะพร้าว 3 ลูก */
      { id:'palm-tall', leafy:true, leafyTall:true, name:'ต้นมะพร้าว', cat:'garden', scope:'out', emoji:'🥥', colors:[0x5cb85c,0x66bb6a,0x4caf50],
        build(g,col,k){
          const T=k.THREE, SEG=5, H=2.0, lean=.42;
          let tx=0, ty=0;
          for(let i=0;i<SEG;i++){
            const t=i/SEG, t2=(i+1)/SEG, y0=H*t, y1=H*t2, x0=lean*t*t, x1=lean*t2*t2;
            const len=Math.hypot(x1-x0,y1-y0);
            const sg=cyl(.1-i*.011,.14-i*.011,len+.04,i%2?0xcf9f68:0xc4914f,9);
            sg.position.set((x0+x1)/2,(y0+y1)/2,0); sg.rotation.z=-Math.atan2(x1-x0,y1-y0); g.add(sg);
            if(i%2===0){ const rg=cyl(.12-i*.011,.12-i*.011,.05,0xb98446,9);
              rg.position.set(x0+(x1-x0)*.4,y0+(y1-y0)*.4,0); rg.rotation.z=sg.rotation.z; g.add(rg); }
            tx=x1; ty=y1;
          }
          const crown=ball(.15,0xb98446,8); crown.position.set(tx,ty+.04,0); g.add(crown);
          for(let i=0;i<7;i++){
            const fr=new T.Group(); fr.position.set(tx,ty+.06+(i%2?.06:-.03),0); fr.rotation.y=-(i/7*Math.PI*2+.3); g.add(fr);
            [[.26,.5,.26,-.05,-.16],[.7,.42,.21,-.26,-.5],[1.0,.32,.13,-.64,-.95]].forEach(([r,len,wid,dy,tilt])=>{
              const lf=box(len,.06,wid,col,.03); lf.position.set(r,dy,0); lf.rotation.z=tilt; fr.add(lf); });
            const rib=box(.92,.045,.055,shade(col,.82),.02); rib.position.set(.48,-.18,0); rib.rotation.z=-.36; fr.add(rib);
          }
          const bud=cone(.09,.44,shade(col,1.1),7); bud.position.set(tx,ty+.3,0); bud.rotation.z=-.2; g.add(bud);
          [[.15,-.09,.05],[-.05,-.13,.15],[.05,-.18,-.11]].forEach(([x,y,z])=>{
            const co=ball(.1,0x8d6e63,8); co.scale.y=.92; co.position.set(tx+x,ty+y,z); g.add(co); });
        } },
      { id:'hedge', leafy:true, name:'พุ่มรั้วเขียว', cat:'garden', scope:'out', emoji:'🍃', fw:2, fd:1, colors:GREEN,
        build(g,col){
          const body=box(1.6,.6,.5,col,.14); body.position.y=.35; g.add(body);
          [-.5,0,.5].forEach(x=>{ const b=ball(.32,shade(col,1.08),10); b.scale.set(1,.7,1); b.position.set(x,.62,0); g.add(b); });
        } },
      { id:'tulip-pot', stack:true, name:'กระถางทิวลิป', cat:'garden', scope:'out', emoji:'🌼', colors:[0xf48fb1,0xffd54f,0xef5350,0xba68c8],
        build(g,col){
          const pot=cyl(.22,.16,.26,0xd7a86e,14); pot.position.y=.13; g.add(pot);
          const soil=cyl(.2,.2,.03,0x6d4c41,14); soil.position.y=.27; g.add(soil);
          [[-.1,-.05],[.1,-.05],[0,.1]].forEach(([x,z])=>{ const stem=cyl(.02,.02,.26,0x66bb6a,6); stem.position.set(x,.4,z); g.add(stem);
            const fl=ball(.08,col,8); fl.scale.set(1,1.3,1); fl.position.set(x,.56,z); g.add(fl); });
        } },
      { id:'rose-bush', leafy:true, name:'พุ่มกุหลาบ', cat:'garden', scope:'out', emoji:'🌹', colors:GREEN,
        build(g,col){
          const bush=ball(.4,col,12); bush.scale.set(1,.8,1); bush.position.y=.36; g.add(bush);
          [[.2,.5,.1],[-.2,.46,-.1],[0,.6,.2],[.14,.52,-.2],[-.16,.56,.14]].forEach(([x,y,z])=>{ const rose=ball(.08,0xef5350,8); rose.position.set(x,y,z); g.add(rose); });
        } },
      /* พุ่มโคลเวอร์ — เดิมเป็นจานแบนโรยเม็ดกลมเล็ก มองมุมไอโซแล้วเหมือนแพนเค้ก (ปรับ 2026-08-03)
         ของใหม่: เนินหญ้าเตี้ย + ก้านโคลเวอร์ยกสูงคนละระดับ ใบ 3 แฉกต่อก้าน + ดอกโคลเวอร์ขาว 2 ดอก */
      { id:'clover-patch', name:'พุ่มโคลเวอร์', cat:'garden', scope:'out', emoji:'☘️', block:false, colors:[0x66bb6a,0x4caf50,0x81c784],
        build(g,col){
          const mound=ball(.44,shade(col,.9),12); mound.scale.set(1,.32,1); mound.position.y=.04; g.add(mound);
          [[-.22,-.16,.3],[.18,-.12,.24],[.04,.2,.34],[-.16,.2,.2],[.26,.14,.27],[-.02,-.02,.4]].forEach(([x,z,h])=>{
            const stem=cyl(.022,.028,h,shade(col,.85),5); stem.position.set(x,h/2,z); g.add(stem);
            for(let j=0;j<3;j++){ const a=j/3*Math.PI*2+.4;
              const leaf=ball(.1,shade(col,1.12),7); leaf.scale.set(1,.32,.85);
              leaf.position.set(x+Math.cos(a)*.09,h+.02,z+Math.sin(a)*.09); g.add(leaf); }
          });
          [[-.3,.1,.34],[.24,-.24,.28]].forEach(([x,z,h])=>{        /* ดอกโคลเวอร์ขาวชมพู */
            const stem=cyl(.02,.024,h,shade(col,.8),5); stem.position.set(x,h/2,z); g.add(stem);
            const fl=ball(.075,0xfbf7f0,8); fl.scale.y=1.2; fl.position.set(x,h+.06,z); g.add(fl);
            const tip=ball(.05,0xf8bbd0,7); tip.position.set(x,h+.12,z); g.add(tip);
          });
        } },

      /* ============ นอกบ้าน — เครื่องเล่น (เพิ่ม) ============ */
      { id:'monkey-bars', name:'ราวโหน', cat:'play', scope:'out', emoji:'🐒', fw:2, fd:1, colors:PLASTIC,
        build(g,col){
          [[-.7,-.35],[.7,-.35],[-.7,.35],[.7,.35]].forEach(([x,z])=>{ const post=cyl(.06,.06,1.5,col,8); post.position.set(x,.75,z); g.add(post); });
          /* ⚠ รางบนต้องยาวเท่า "ระยะห่างเสาหน้า-หลัง" (.7) — ของเดิมใส่ 1.5 (ความยาวของเสา)
             ⇒ รางยื่นพ้นเสาออกไปข้างละ .4 ดูเหมือนโครงบิดพัง (ผู้ใช้แจ้ง 2026-08-19) */
          [-1,1].forEach(s=>{ const rail=cyl(.05,.05,.7,shade(col,.85),8); rail.rotation.x=Math.PI/2; rail.position.set(s*.7,1.5,0); g.add(rail); });
          for(let i=0;i<5;i++){ const rung=cyl(.03,.03,1.4,0xffd54f,8); rung.rotation.z=Math.PI/2; rung.position.set(0,1.5,-.35+i*.175); g.add(rung); }
        } },
      { id:'spring-rider', name:'ม้าโยกสปริง', cat:'play', scope:'out', emoji:'🐴', colors:PLASTIC,
        action:'sit', sit:{sy:.7}, rock:true,
        build(g,col,k){
          const T=k.THREE;
          const spring=cyl(.06,.06,.4,0x9e9e9e,10); spring.position.y=.2; g.add(spring);
          const base=cyl(.28,.32,.06,shade(col,.7),16); base.position.y=.03; g.add(base);
          const piv=new T.Group(); piv.position.set(0,.4,0); piv.userData.swingPivot=true; g.add(piv);
          const body=box(.7,.28,.3,col,.12); body.position.set(0,.28,0); piv.add(body);
          const head=box(.24,.3,.24,col,.1); head.position.set(0,.5,.32); piv.add(head);
          const ear=cone(.06,.12,shade(col,.85),6); ear.position.set(0,.68,.28); piv.add(ear);
          const eye=ball(.03,0x37474f,8); eye.position.set(.09,.52,.44); piv.add(eye);
          const handle=cyl(.02,.02,.24,0xffd54f,8); handle.rotation.z=Math.PI/2; handle.position.set(0,.5,.14); piv.add(handle);
          const anc=new T.Group(); anc.position.set(0,.5,0); anc.userData.swingSeat=true; piv.add(anc);
        } },
      { id:'kiddie-pool', name:'สระเด็ก', cat:'play', scope:'out', emoji:'🏊', block:false, fw:2, fd:2, colors:[0x4dd0e1,0x81d4fa],
        build(g,col){
          const ring=torus(.85,.14,shade(col,1.1),24); ring.rotation.x=Math.PI/2; ring.position.y=.14; g.add(ring);
          const water=cyl(.82,.82,.14,col,24); water.position.y=.1;
          water.userData.anim={kind:'pulse', sp:.6, amp:.012}; g.add(water);
          const ball1=ball(.1,0xef5350,10); ball1.position.set(.3,.24,.2);
          ball1.userData.anim={kind:'bob', sp:1.2, amp:.05}; g.add(ball1);          /* ลูกบอลลอยน้ำ */
          const ball2=ball(.09,0xffd54f,10); ball2.position.set(-.28,.22,-.1);
          ball2.userData.anim={kind:'bob', sp:1.5, amp:.05, ph:2.2}; g.add(ball2);
        } },
      { id:'basketball-hoop', wall:true, name:'แป้นบาส', cat:'play', scope:'out', emoji:'🏀', colors:PLASTIC,
        build(g,col){
          const pole=cyl(.06,.07,1.9,col,10); pole.position.y=.95; g.add(pole);
          const base=cyl(.24,.28,.1,shade(col,.7),16); base.position.y=.05; g.add(base);
          const board=box(.6,.44,.05,0xfdfdf8,.03); board.position.set(0,1.9,.12); g.add(board);
          const rim=torus(.16,.025,0xff7043,16); rim.rotation.x=Math.PI/2; rim.position.set(0,1.7,.24); g.add(rim);
          const net=cyl(.14,.08,.2,0xeceff1,12); net.position.set(0,1.6,.24); g.add(net);
        } },
      { id:'soccer-goal', name:'ประตูฟุตบอล', cat:'play', scope:'out', emoji:'⚽', fw:2, fd:1, colors:[0xfdfdf8,0xeceff1],
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.05,.05,1.0,col,8); post.position.set(s*.75,.5,0); g.add(post); });
          const cross=cyl(.05,.05,1.6,col,8); cross.rotation.z=Math.PI/2; cross.position.set(0,1.0,0); g.add(cross);
          const net=box(1.5,.9,.02,0xeceff1,.02); net.position.set(0,.5,-.24); net.rotation.x=.3; g.add(net);
          const bl=ball(.12,col,10); bl.position.set(.4,.12,.4); g.add(bl);
        } },
      /* ว่าว — เดิมตัวว่าวเล็กมากและลอยลอยอยู่เฉยๆ ไม่มีที่ยึด (ปรับ 2026-08-03)
         ของใหม่: ตัวว่าวใหญ่ขึ้นเท่าตัว มีคานไม้กากบาท ผ้าสองสี หางยาวมีโบว์ 5 อัน และหลอดเก็บสายวางที่พื้น */
      { id:'kite', name:'ว่าว', cat:'play', scope:'out', emoji:'🪁', colors:BRIGHT,
        build(g,col,k){
          const T=k.THREE, air=new T.Group(); g.add(air);      /* ตัวว่าว+หาง ลอยไหวตามลมทั้งชุด */
          air.userData.anim={kind:'bob', sp:.9, amp:.12};
          const spool=cyl(.09,.09,.16,0xc98d4e,10); spool.rotation.z=Math.PI/2; spool.position.set(-.3,.09,0); g.add(spool);
          [-1,1].forEach(s=>{ const cap=cyl(.13,.13,.03,shade(0xc98d4e,.8),10); cap.rotation.z=Math.PI/2;
            cap.position.set(-.3+s*.09,.09,0); g.add(cap); });
          const str=cyl(.012,.012,1.55,0xfbf7f0,4); str.position.set(.05,.78,0); str.rotation.z=.42; g.add(str);
          const kx=.52, ky=1.62;
          const kite=box(.62,.62,.04,col,.03); kite.position.set(kx,ky,0); kite.rotation.z=Math.PI/4; air.add(kite);
          const half=box(.6,.3,.05,shade(col,1.18),.02); half.position.set(kx,ky,.02); half.rotation.z=Math.PI/4; air.add(half);
          [0,1].forEach(i=>{ const bar=box(.86,.04,.05,0xc98d4e,.02);
            bar.position.set(kx,ky,.05); bar.rotation.z=Math.PI/4+i*Math.PI/2; air.add(bar); });
          for(let i=0;i<5;i++){                       /* หางว่าว: เชือกเฉียงลง + โบว์สลับสี */
            const t=(i+1)/5;
            const bow=ball(.07,i%2?0xffd54f:0xef5350,8); bow.scale.set(1.4,.7,.7);
            bow.position.set(kx-.44*t-.06, ky-.5-.34*i, 0); air.add(bow);
            const tie=cyl(.012,.012,.3,0xfbf7f0,4); tie.rotation.z=.5;
            tie.position.set(kx-.44*t+.05, ky-.34-.34*i, 0); air.add(tie);
          }
        } },
      { id:'playhouse', name:'บ้านของเล่น', cat:'play', scope:'out', emoji:'🛖', fw:2, fd:2, colors:[0xffcc80,0xef9a9a,0x90caf9,0xa5d6a7],
        build(g,col){
          const body=box(1.3,1.0,1.2,col,.05); body.position.y=.5; g.add(body);
          const roof=cone(1.05,.7,shade(col,.75),4); roof.rotation.y=Math.PI/4; roof.position.y=1.35; g.add(roof);
          const door=box(.4,.6,.04,shade(0xc98d4e,.9),.03); door.position.set(0,.3,.61); g.add(door);
          const win=box(.3,.3,.04,0xb3e5fc,.03); win.position.set(-.4,.6,.61); g.add(win);
          const win2=box(.3,.3,.04,0xb3e5fc,.03); win2.position.set(.4,.6,.61); g.add(win2);
        } },

      /* ============ นอกบ้าน — ที่นั่งสนาม (เพิ่ม) ============ */
      { id:'hammock', name:'เปลญวน', cat:'seatout', scope:'out', emoji:'💤', fw:2, fd:1, colors:FABRIC,
        action:'sit', sit:{sy:.5},
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.07,1.1,0x8d6e63,8); post.position.set(s*.85,.55,0); post.rotation.z=s*.16; g.add(post); });
          const bed=box(1.4,.14,.5,col,.18); bed.position.y=.42; g.add(bed);
          const p=cushion(.4,.12,.4,shade(col,1.12)); p.position.set(-.4,.5,0); g.add(p);
        } },
      { id:'garden-swing', name:'ชิงช้านั่งเล่น', cat:'seatout', scope:'out', emoji:'💺', fw:2, fd:1, colors:PLASTIC,
        action:'sit', sit:{sy:.55}, rock:true,
        build(g,col,k){
          const T=k.THREE;
          [-1,1].forEach(s=>{ const bar=cyl(.05,.05,2.0,col,8); bar.position.set(s*.8,.95,0); bar.rotation.z=s*.24; g.add(bar); });
          const top=cyl(.05,.05,1.5,col,8); top.rotation.z=Math.PI/2; top.position.y=1.75; g.add(top);
          const roof=box(1.5,.06,.7,shade(col,1.1),.03); roof.position.y=1.82; g.add(roof);
          const piv=new T.Group(); piv.position.set(0,1.75,0); piv.userData.swingPivot=true; g.add(piv);
          [-1,1].forEach(s=>{ const chain=cyl(.02,.02,1.1,0x9e9e9e,6); chain.position.set(s*.5,1.15-1.75,0); piv.add(chain); });
          const seat=box(1.2,.1,.4,0xffca28,.04); seat.position.set(0,.6-1.75,0); piv.add(seat);
          const back=box(1.2,.4,.08,0xffca28,.04); back.position.set(0,.8-1.75,-.16); piv.add(back);
          const anc=new T.Group(); anc.position.set(0,.6-1.75,0); anc.userData.swingSeat=true; piv.add(anc);
        } },
      { id:'sun-lounger', name:'เก้าอี้ผ้าใบ', cat:'seatout', scope:'out', emoji:'😎', fw:1, fd:2, colors:BRIGHT,
        /* ท่านั่ง (ไม่ใช่นอน): ก้นอยู่กลางเบาะ (ไม่ทับพนักพิง) ขาเหยียดตามเบาะ (legBend น้อย) หลังเอนพิงพนัก (lean) */
        action:'sit', sit:{sy:.5, dz:-.08, lean:-0.6, legBend:-0.55},
        build(g,col){
          const seat=box(.62,.1,1.4,col,.05); seat.position.set(0,.36,.1); g.add(seat);
          const stripe=box(.5,.03,1.2,shade(col,1.2)); stripe.position.set(0,.42,.1); g.add(stripe);
          legs(g,.26,.55,.36,shade(col,.7),.03);
          /* พนักพิงเอนแบบเก้าอี้นั่ง ~35° บานพับที่ปลายหัว (-z) — ให้หลังเอนพิงพอดี */
          const back=box(.62,.78,.08,col,.05); back.position.set(0,.62,-.6); back.rotation.x=-0.62; g.add(back);
          const bstripe=box(.5,.68,.03,shade(col,1.2)); bstripe.position.set(0,.63,-.56); bstripe.rotation.x=-0.62; g.add(bstripe);
          /* หมอนพิง: เอียงแนบหน้าพนักพิง (มุมเดียวกัน) วางบนผิวพนักช่วงบน ไม่ลอย */
          const pillow=cushion(.5,.14,.22,shade(col,1.1)); pillow.position.set(0,.82,-.66); pillow.rotation.x=-0.62; g.add(pillow);
        } },
      { id:'log-bench', name:'ม้านั่งท่อนไม้', cat:'seatout', scope:'out', emoji:'🪓', fw:2, fd:1, colors:[0x9c6238,0xc98d4e,0xa1887f],
        action:'sit', sit:{sy:.45},
        build(g,col){
          const log=cyl(.24,.24,1.5,col,14); log.rotation.z=Math.PI/2; log.position.y=.32; g.add(log);
          const flat=box(1.5,.04,.4,shade(col,1.1)); flat.position.y=.44; g.add(flat);
          [-1,1].forEach(s=>{ const leg=cyl(.1,.12,.24,shade(col,.8),10); leg.position.set(s*.5,.12,0); g.add(leg); });
        } },

      /* ============ นอกบ้าน — ตกแต่งสนาม (เพิ่ม) ============ */
      { id:'bbq-grill', name:'เตาปิ้งย่าง', cat:'decorout', scope:'out', emoji:'🍖', colors:[0x37474f,0xef5350,0x455a64],
        action:'toggle',
        build(g,col){
          const bowl=cyl(.3,.24,.24,col,16); bowl.position.y=.7; g.add(bowl);
          const grill=cyl(.28,.28,.03,0xb0bec5,16); grill.position.y=.82; g.add(grill);
          const lid=ball(.3,shade(col,.8),14); lid.scale.set(1,.6,1); lid.position.y=.86; g.add(lid);
          legs(g,.2,.2,.6,0x37474f,.03);
          const ember=ball(.05,0xff7043,8); ember.position.set(0,.78,0); g.add(ember);
        } },
      { id:'scarecrow', name:'หุ่นไล่กา', cat:'decorout', scope:'out', emoji:'🧑‍🌾', colors:[0xef5350,0x42a5f5,0x66bb6a,0xffca28],
        build(g,col){
          const pole=cyl(.05,.05,1.6,0x8d6e63,8); pole.position.y=.8; g.add(pole);
          const arms=cyl(.04,.04,1.2,0x8d6e63,8); arms.rotation.z=Math.PI/2; arms.position.y=1.1; g.add(arms);
          const body=box(.5,.6,.3,col,.1); body.position.y=1.0; g.add(body);
          const head=ball(.2,0xffe0b2,12); head.position.y=1.5; g.add(head);
          const hat=cone(.28,.3,0xd7a86e,12); hat.position.y=1.66; g.add(hat);
          const brim=cyl(.32,.32,.03,0xd7a86e,14); brim.position.y=1.56; g.add(brim);
          [-1,1].forEach(s=>{ const eye=box(.04,.06,.02,0x37474f); eye.position.set(s*.07,1.52,.19); g.add(eye); });
          const straw=cone(.05,.14,0xffd54f,6); straw.rotation.z=Math.PI/2; straw.position.set(.62,1.1,0); g.add(straw);
        } },
      /* กังหันลม — เดิมใบพัดกางอยู่ในระนาบแนวนอน (หมุนแล้วเหมือนพัดลมเพดานเล็กๆ) มองมุมไอโซแทบไม่เห็นใบ
         ของใหม่ (2026-08-03): ใบพัดกังหันกระดาษ 6 กลีบ "ตั้งฉากกับเสา" หันหน้าเข้าหากล้อง (ระนาบ XY)
         หมุนเองตลอดเวลา (anim spin) + ดุมกลาง + หมุดสีทอง + ใบไม้ประดับที่โคนเสา */
      { id:'windmill', name:'กังหันลม', cat:'decorout', scope:'out', emoji:'🌬️', colors:BRIGHT,
        action:'spin',
        build(g,col,k){
          const T=k.THREE;
          const pole=cyl(.035,.05,1.3,0x9c6238,8); pole.position.y=.65; g.add(pole);
          [-1,1].forEach(s=>{ const lf=ball(.12,0x66bb6a,7); lf.scale.set(1.5,.35,.9);
            lf.position.set(s*.11,.3+s*.08,0); lf.rotation.z=-s*.5; g.add(lf); });
          const fan=new T.Group(); fan.position.set(0,1.32,.09); g.add(fan);
          fan.userData.anim={kind:'spin', axis:'z', sp:1.9};
          for(let i=0;i<6;i++){
            const a=i/6*Math.PI*2;
            const c=[col,shade(col,1.25),0xfbf7f0][i%3];
            const pt=box(.34,.22,.03,c,.05);                 /* กลีบใบพัด (ระนาบ XY = หันหน้าเข้ากล้อง) */
            pt.position.set(Math.cos(a)*.2,Math.sin(a)*.2,0); pt.rotation.z=a+.5; fan.add(pt);
            const tip=ball(.05,shade(c,.85),7); tip.position.set(Math.cos(a)*.36,Math.sin(a)*.36,.02); fan.add(tip);
          }
          const hub=cyl(.07,.07,.08,0xffd54f,12); hub.rotation.x=Math.PI/2; hub.position.set(0,1.32,.14); g.add(hub);
        } },
      { id:'well', name:'บ่อน้ำโบราณ', cat:'decorout', scope:'out', emoji:'🪣', fw:2, fd:2, colors:[0x90a4ae,0xbcaaa4,0xa1887f],
        build(g,col){
          const wall=cyl(.5,.5,.5,col,18); wall.position.y=.25; g.add(wall);
          const rim=torus(.5,.06,shade(col,1.1),18); rim.rotation.x=Math.PI/2; rim.position.y=.5; g.add(rim);
          const water=cyl(.42,.42,.02,0x4dd0e1,18); water.position.y=.36; g.add(water);
          [-1,1].forEach(s=>{ const post=cyl(.05,.05,1.0,0x8d6e63,8); post.position.set(s*.42,1.0,0); g.add(post); });
          const roof=cone(.7,.4,0xef5350,4); roof.rotation.y=Math.PI/4; roof.position.y=1.7; g.add(roof);
          const bar=cyl(.04,.04,.9,0x8d6e63,8); bar.rotation.z=Math.PI/2; bar.position.y=1.45; g.add(bar);
          const bucket=cyl(.1,.08,.14,0x8d6e63,10); bucket.position.set(0,1.2,.1); g.add(bucket);
        } },
      { id:'statue', name:'รูปปั้น', cat:'decorout', scope:'out', emoji:'🗿', colors:[0xbcaaa4,0xd7ccc8,0xa1887f],
        build(g,col){
          const base=box(.5,.3,.5,shade(col,.85),.03); base.position.y=.15; g.add(base);
          const body=cyl(.2,.26,.7,col,12); body.position.y=.65; g.add(body);
          const head=ball(.22,col,12); head.scale.set(.9,1.1,1); head.position.y=1.1; g.add(head);
          [-1,1].forEach(s=>{ const eye=box(.06,.1,.02,shade(col,.6)); eye.position.set(s*.09,1.12,.19); g.add(eye); });
          const nose=box(.06,.18,.1,shade(col,.9)); nose.position.set(0,1.02,.2); g.add(nose);
        } },
      /* เสาธง — เปลี่ยนเป็น **ธงชาติไทย** พร้อมสะบัดจริง (2026-08-03 ตามคำขอผู้ใช้)
         ธงไตรรงค์ = 5 แถบ แดง-ขาว-น้ำเงิน-ขาว-แดง สัดส่วนความสูง 1:1:2:1:1 (แถบน้ำเงินหนาเป็น 2 เท่า)
         ผ้าธงอยู่ในกลุ่มย่อยที่ "จุดหมุนติดเสา" แล้วติดธง anim wave → สะบัดชุดเดียวกับธงในเมือง */
      { id:'flag-pole', name:'เสาธงไทย', cat:'decorout', scope:'out', emoji:'🇹🇭', colors:[0xcfd8dc,0xb0bec5],
        action:'bounce',
        build(g,col,k){
          const T=k.THREE;
          const pole=cyl(.04,.05,2.2,col,10); pole.position.y=1.1; g.add(pole);
          const base=cyl(.18,.22,.1,shade(col,.8),14); base.position.y=.05; g.add(base);
          const ring=cyl(.06,.06,.05,shade(col,.7),10); ring.position.y=1.86; g.add(ring);
          const top=ball(.07,0xffd54f,10); top.position.y=2.24; g.add(top);
          const cloth=new T.Group(); cloth.position.set(.02,1.98,0); g.add(cloth);
          cloth.userData.anim={kind:'wave'};
          const W=.62, H=.42, unit=H/6;                     /* 6 ส่วน: 1 แดง / 1 ขาว / 2 น้ำเงิน / 1 ขาว / 1 แดง */
          [[0xa51931,unit,2.5],[0xf4f5f8,unit,1.5],[0x2d2a4a,unit*2,0],[0xf4f5f8,unit,-1.5],[0xa51931,unit,-2.5]]
            .forEach(([c,h,off])=>{
              const st=box(W,h,.025,c,.008); st.position.set(W/2, off*unit, 0); cloth.add(st);
            });
        } },
      { id:'bird-bath', name:'อ่างน้ำนก', cat:'decorout', scope:'out', emoji:'🕊️', colors:[0xd7ccc8,0x90a4ae,0xbcaaa4],
        build(g,col,k){
          const base=cyl(.24,.3,.08,col,16); base.position.y=.04; g.add(base);
          const stand=cyl(.1,.16,.68,col,12); stand.position.y=.42; g.add(stand);
          const basin=cyl(.36,.24,.14,shade(col,1.1),18); basin.position.y=.83; g.add(basin);
          /* ขอบอ่างเป็นวงแหวน + ผิวน้ำโผล่พ้นปากอ่าง — ของเดิมวางผิวน้ำไว้ "ข้างใน" เนื้ออ่างตัน มองไม่เห็นน้ำเลย */
          const rim=torus(.34,.045,shade(col,1.2),18); rim.rotation.x=Math.PI/2; rim.position.y=.9; g.add(rim);
          const water=cyl(.31,.31,.05,0x4dd0e1,18); water.position.y=.91;
          water.userData.anim={kind:'pulse', sp:.8, amp:.03, ph:0}; g.add(water);  /* น้ำกระเพื่อมตอนนกเล่นน้ำ */
          /* นกตัวจิ๋ว "ลงเล่นในอ่าง" — ตัวอยู่กลางอ่าง ท้องจมใต้ผิวน้ำนิดหน่อย (ของเดิมเกาะขอบอ่างที่ x=.34
             ตัวเลยไปค้างครึ่งตัวนอกอ่างเหมือนกำลังจะตก) และเปลี่ยนเป็นโทนส้มปะการังให้ตัดกับน้ำสีฟ้าเทอร์ควอยซ์
             ทั้งตัวอยู่ใน group เดียว แล้วขยับที่ group — ถ้าติด anim แยกทีละชิ้น collectDecorAnim()
             จะแจกเฟสให้คนละค่า หัว/ปาก/หาง/ปีกจะเด้งสวนทางกันจนนกหลุดเป็นชิ้นๆ */
          const bd=new k.THREE.Group(); bd.position.set(.03,.96,0); g.add(bd);
          bd.userData.anim={kind:'bob', sp:1.8, amp:.04, ph:0};                    /* amp น้อยกว่าเดิม ตัวนกจะได้ไม่ลอยพ้นน้ำ */
          const body=ball(.1,0xef6c5a,12); bd.add(body);
          const head=ball(.065,0xff8f78,10); head.position.set(.07,.08,0); bd.add(head);
          const beak=cone(.03,.07,0xffca28,6); beak.rotation.z=-Math.PI/2; beak.position.set(.14,.08,0); bd.add(beak);
          [.05,-.05].forEach(z=>{                                                  /* ตาสองข้าง เด็กหมุนของแล้วยังเห็นหน้านกอยู่ */
            const eye=ball(.019,0x4e342e,6); eye.position.set(.11,.105,z); bd.add(eye);
          });
          const tail=cone(.05,.11,0xef6c5a,6); tail.rotation.z=Math.PI/2; tail.position.set(-.11,.05,0); bd.add(tail);
          const wing=ball(.062,0xffd5c2,8); wing.scale.set(1.25,.55,.9); wing.position.set(-.01,.02,.075); bd.add(wing);
        } },
      { id:'wheelbarrow', name:'รถเข็นสวน', cat:'decorout', scope:'out', emoji:'🛒', fw:2, fd:1, colors:[0xef5350,0x42a5f5,0x66bb6a],
        build(g,col){
          const tray=box(.8,.34,.6,col,.06); tray.position.set(0,.5,.1); tray.rotation.x=-.12; g.add(tray);
          const wheel=cyl(.2,.2,.1,0x37474f,16); wheel.rotation.z=Math.PI/2; wheel.position.set(0,.2,.6); g.add(wheel);
          [-1,1].forEach(s=>{ const handle=cyl(.03,.03,1.0,0x8d6e63,8); handle.rotation.x=Math.PI/2.4; handle.position.set(s*.3,.42,-.4); g.add(handle);
            const leg=cyl(.03,.03,.3,0x9e9e9e,8); leg.position.set(s*.3,.15,-.2); g.add(leg); });
          const soil=box(.7,.1,.5,0x6d4c41,.04); soil.position.set(0,.62,.1); soil.rotation.x=-.12; g.add(soil);
          const sprout=ball(.06,0x66bb6a,8); sprout.position.set(0,.72,.1); g.add(sprout);
        } },
      { id:'string-lights', name:'ไฟประดับสวน', cat:'decorout', scope:'out', emoji:'✨', fw:2, fd:1, colors:BRIGHT,
        action:'toggle', light:{y:1.3, color:0xfff0d0, dist:4.5, intensity:.8},
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.04,.04,1.6,0x8d6e63,8); post.position.set(s*.8,.8,0); g.add(post); });
          for(let i=0;i<=8;i++){ const t=i/8; const x=-.8+t*1.6; const y=1.5-Math.sin(t*Math.PI)*.4; const bulb=ball(.06,[0xef5350,0xffd54f,0x66bb6a,0x42a5f5,0xf06292][i%5],8); bulb.position.set(x,y,0); bulb.userData.bulb=true;
        bulb.userData.anim={kind:'pulse', sp:.8, amp:.2, ph:i*.9}; g.add(bulb); }   /* หลอดไฟเต้นสลับกันเป็นระลอก */
        } },
      { id:'wooden-bridge', name:'สะพานไม้', cat:'decorout', scope:'out', emoji:'🌉', block:false, fw:2, fd:1, colors:WOOD,
        build(g,col){
          for(let i=0;i<7;i++){ const t=i/6; const x=-.75+t*1.5; const y=.12+Math.sin(t*Math.PI)*.18; const plank=box(.2,.06,.7,col,.02); plank.position.set(x,y,0); plank.rotation.z=Math.cos(t*Math.PI)*.3; g.add(plank); }
          [-1,1].forEach(s=>{ for(let i=0;i<7;i++){ const t=i/6; const x=-.75+t*1.5; const y=.12+Math.sin(t*Math.PI)*.18; const rail=ball(.04,shade(col,.8),6); rail.position.set(x,y+.28,s*.34); g.add(rail); } });
        } },
      { id:'campfire', name:'กองไฟ', cat:'decorout', scope:'out', emoji:'🔥', colors:[0xff7043,0xef5350,0xffa726],
        action:'toggle', light:{y:.5, color:0xff7a2a, dist:5, intensity:1.5, alwaysOn:true, flicker:true},
        build(g,col){
          for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; const logL=cyl(.05,.06,.5,0x8d6e63,8); logL.rotation.z=Math.PI/2.4; logL.rotation.y=a; logL.position.set(Math.cos(a)*.14,.1,Math.sin(a)*.14); g.add(logL); }
          for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const st=ball(.07,0x90a4ae,8); st.scale.set(1,.7,1); st.position.set(Math.cos(a)*.3,.05,Math.sin(a)*.3); g.add(st); }
          [[0,.3],[.08,.5],[-.08,.44]].forEach(([x,h],i)=>{ const fl=cone(.14,h*.7,col,8); fl.position.set(x,h*.6,0);
            fl.userData.bulb=true; fl.userData.anim={kind:'flame', ph:i*2.1}; g.add(fl); });
        } },

      /* ============================================================
         เฟส 8 — ขยายคลัง 116 → 180 ชิ้น (ข้อ 27 ของ QUEST-DESIGN.md)
         ⚠ ของใหม่ทุกชิ้นต้อง: มี id ไม่ซ้ำ · อยู่ในหมวดที่มีร้านขายอยู่แล้ว ·
           มีราคาใน FURN_TIER ของ js/house-shop.js (ไม่ใส่ = ระดับ 2 อัตโนมัติ แต่ควรใส่ให้ตรงขนาด)
         ⚠ `torus()` คืนวงที่ "ตั้งฉาก" (ระนาบ XY) ⇒ ห่วงที่ต้องวางแบนต้องใส่ rotation.x = PI/2 เองเสมอ
         ============================================================ */

      /* ============ ในบ้าน — ที่นั่ง (เฟส 8 · +6) ============ */
      { id:'love-seat', name:'โซฟาสองที่นั่ง', cat:'seat', scope:'in', emoji:'🛏', fw:2, fd:1, colors:FABRIC,
        action:'sit', sit:{sy:.5},
        build(g,col){
          const base=cushion(1.5,.34,.72,col); base.position.y=.28; g.add(base);
          const back=cushion(1.5,.5,.16,shade(col,.92)); back.position.set(0,.66,-.3); g.add(back);
          [-1,1].forEach(s=>{ const arm=cushion(.18,.34,.72,shade(col,1.08)); arm.position.set(s*.66,.56,0); g.add(arm); });
          [-.38,.38].forEach(x=>{ const p=cushion(.5,.12,.5,shade(col,1.15)); p.position.set(x,.5,.04); g.add(p); });
          legs(g,.6,.28,.12,0x8d6e63,.04);
        } },
      { id:'papasan', name:'เก้าอี้กลมนุ่ม', cat:'seat', scope:'in', emoji:'🧶', colors:SOFT,
        action:'sit', sit:{sy:.42},
        build(g,col){
          const bowl=ball(.46,col,16); bowl.scale.set(1,.55,1); bowl.position.y=.42; g.add(bowl);
          const rim=torus(.44,.05,shade(col,.82),16); rim.rotation.x=Math.PI/2; rim.position.y=.5; g.add(rim);
          const stand=cyl(.3,.34,.3,shade(col,.7),12); stand.position.y=.15; g.add(stand);
          /* ⚠ ของเดิมมีแค่ชาม+ขอบ **ไม่มีเบาะ** ⇒ บนจอดูเป็นอ่างอาบน้ำ ไม่ใช่เก้าอี้ */
          const cu=cushion(.62,.16,.5,shade(col,1.18)); cu.position.set(0,.62,.02); g.add(cu);
        } },
      { id:'stool-round', name:'สตูลกลมนุ่ม', cat:'seat', scope:'in', emoji:'🔵', colors:FABRIC,
        action:'sit', sit:{sy:.4},
        build(g,col){
          const top=cyl(.26,.26,.14,col,16); top.position.y=.38; g.add(top);
          const skirt=cyl(.24,.26,.3,shade(col,.9),16); skirt.position.y=.16; g.add(skirt);
          const btn=ball(.04,shade(col,1.2),8); btn.position.y=.45; g.add(btn);
        } },
      { id:'floor-sofa', name:'โซฟาญี่ปุ่น', cat:'seat', scope:'in', emoji:'🟩', fw:2, fd:1, colors:FABRIC,
        action:'sit', sit:{sy:.26},
        build(g,col){
          const seat=cushion(1.4,.2,.7,col); seat.position.y=.12; g.add(seat);
          const back=cushion(1.4,.42,.14,shade(col,.9)); back.position.set(0,.32,-.3); g.add(back);
          [-.36,.36].forEach(x=>{ const p=cushion(.42,.1,.42,shade(col,1.15)); p.position.set(x,.26,.02); g.add(p); });
        } },
      { id:'swing-chair', name:'เก้าอี้แขวน', cat:'seat', scope:'in', emoji:'🪺', colors:SOFT,
        action:'sit', sit:{sy:.55},
        build(g,col){
          /* ⚠ เชือกต้องยาวลงมาจรด "ขอบบนของเปลือก" (y=.96) — ของเดิมยาว .7 อยู่ที่ 1.07-1.77
             ⇒ ขาดจากตัวเก้าอี้ .11 เห็นเป็นเชือกลอยไม่ต่อกับอะไร (ผู้ใช้แจ้ง 2026-08-19) */
          const rope=cyl(.02,.02,1.0,0xbcaaa4,6); rope.position.y=1.46; g.add(rope);
          const shell=ball(.42,col,16); shell.scale.set(1,.9,1); shell.position.y=.72; g.add(shell);
          const rim=torus(.4,.045,shade(col,.85),16); rim.rotation.x=Math.PI/2; rim.position.y=.96; g.add(rim);
          /* ⚠ เบาะต้องอยู่ **บนผิวบนของเปลือก** ไม่ใช่กลางลูก — ของเดิม y=.6 อยู่ต่ำกว่าจุดศูนย์กลาง
             เปลือก (y=.72) ⇒ ถูกกลบมิดในเนื้อทรงกลม เก้าอี้เลยดูเป็นแค่ "อ่างเปล่า" */
          const cu=cushion(.46,.14,.36,shade(col,1.15)); cu.position.set(0,1.0,.05); g.add(cu);
        } },
      { id:'pouf', name:'พูฟถักนุ่ม', cat:'seat', scope:'in', emoji:'🧵', colors:FABRIC,
        action:'sit', sit:{sy:.28},
        build(g,col){
          const body=cyl(.28,.3,.26,col,16); body.position.y=.13; g.add(body);
          for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; const rib=cyl(.015,.015,.26,shade(col,.86),6);
            rib.position.set(Math.cos(a)*.29,.13,Math.sin(a)*.29); g.add(rib); }
          const top=cyl(.28,.28,.05,shade(col,1.1),16); top.position.y=.28; g.add(top);
        } },

      /* ============ ในบ้าน — โต๊ะ (เฟส 8 · +6) ============ */
      { id:'study-desk', top:.76, name:'โต๊ะเรียน', cat:'table', scope:'in', emoji:'📔', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const top=box(1.5,.1,.7,col,.04); top.position.y=.72; g.add(top);
          legs(g,.66,.28,.72,shade(col,.82),.05);
          const shelf=box(1.4,.06,.2,shade(col,1.08),.03); shelf.position.set(0,1.02,-.24); g.add(shelf);
          [-1,1].forEach(s=>{ const side=box(.06,.3,.2,shade(col,1.08),.03); side.position.set(s*.7,.88,-.24); g.add(side); });
          const bk=box(.1,.24,.16,BRIGHT[4],.02); bk.position.set(-.5,1.16,-.24); g.add(bk);
        } },
      { id:'art-table', top:.6, name:'โต๊ะวาดรูป', cat:'table', scope:'in', emoji:'🎨', fw:2, fd:1, colors:PLASTIC,
        build(g,col){
          const top=box(1.3,.08,.66,col,.05); top.position.y=.56; top.rotation.x=-.12; g.add(top);
          legs(g,.56,.26,.56,shade(col,.82),.05);
          const tray=box(1.3,.05,.12,shade(col,1.15),.03); tray.position.set(0,.48,.3); g.add(tray);
          [-.3,0,.3].forEach((x,i)=>{ const pen=cyl(.03,.03,.16,BRIGHT[i*2],8); pen.rotation.z=Math.PI/2;
            pen.position.set(x,.54,.3); g.add(pen); });
        } },
      { id:'round-coffee', top:.42, name:'โต๊ะกาแฟกลม', cat:'table', scope:'in', emoji:'☕', colors:WOOD,
        build(g,col){
          const top=cyl(.44,.44,.08,col,20); top.position.y=.4; g.add(top);
          const post=cyl(.07,.09,.34,shade(col,.82),10); post.position.y=.2; g.add(post);
          const base=cyl(.26,.26,.05,shade(col,.82),16); base.position.y=.03; g.add(base);
        } },
      { id:'nest-tables', top:.46, name:'โต๊ะซ้อนคู่', cat:'table', scope:'in', emoji:'🪆', colors:WOOD,
        build(g,col){
          const t1=box(.5,.06,.5,col,.03); t1.position.set(-.12,.44,0); g.add(t1);
          /* ⚠ `legs()` วางขาที่ x=0 เสมอ **ไม่รู้จักการเลื่อนหน้าโต๊ะ** — หน้าโต๊ะตัวใหญ่อยู่ที่ x=-.12
             ⇒ ขาเยื้องออกจากหน้าโต๊ะ 12 ซม. เห็นเป็นขาเก (ผู้ใช้แจ้ง 2026-08-19)
             ของที่หน้าโต๊ะไม่ได้อยู่กลาง **ห้ามใช้ `legs()`** ให้วางขาเองตามตำแหน่งจริง */
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{ const L=cyl(.035,.035,.44,shade(col,.82),8);
            L.position.set(-.12+sx*.2,.22,sz*.2); g.add(L); });
          const t2=box(.42,.06,.42,shade(col,1.12),.03); t2.position.set(.26,.3,.1); g.add(t2);
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{ const L=cyl(.03,.03,.3,shade(col,.86),6);
            L.position.set(.26+sx*.16,.15,.1+sz*.16); g.add(L); });
        } },
      { id:'craft-cart', top:.7, name:'รถเข็นของ', cat:'table', scope:'in', emoji:'🧰', colors:PLASTIC,
        build(g,col){
          [0,.34,.66].forEach((y,i)=>{ const sh=box(.6,.05,.44,i?shade(col,1.05):col,.03); sh.position.y=y+.16; g.add(sh); });
          /* ⚠ ที่จับต้องอยู่ "ปลายบนของเสา" พอดี — ของเดิมเสาสูงถึง .77 แต่ที่จับอยู่ y=.9 และเยื้องไป
             z=-.2 คนละแนวกับเสา ⇒ ลอยอยู่กลางอากาศ (ผู้ใช้แจ้ง 2026-08-19) */
          [-1,1].forEach(s=>{ const bar=cyl(.025,.025,.74,shade(col,.8),8); bar.position.set(s*.28,.44,-.19); g.add(bar); });
          const handle=cyl(.02,.02,.5,shade(col,.8),8); handle.rotation.z=Math.PI/2; handle.position.set(0,.81,-.19); g.add(handle);
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{ const w=torus(.05,.02,0x546e7a,10);
            w.position.set(sx*.26,.06,sz*.18); g.add(w); });
        } },
      { id:'kids-table', top:.44, name:'โต๊ะเด็กเล็ก', cat:'table', scope:'in', emoji:'🔶', fw:2, fd:2, colors:PLASTIC,
        build(g,col){
          const top=cyl(.6,.6,.08,col,20); top.position.y=.42; g.add(top);
          legs(g,.36,.36,.42,shade(col,.85),.05);
          const star=ball(.07,shade(col,1.25),8); star.scale.set(1,.4,1); star.position.y=.47; g.add(star);
        } },

      /* ============ ในบ้าน — ห้องนอน (เฟส 8 · +6) ============ */
      { id:'day-bed', name:'เตียงเดย์เบด', cat:'bed', scope:'in', emoji:'🟨', fw:2, fd:1, colors:FABRIC,
        action:'sleep', sit:{sy:.44},
        build(g,col){
          const base=box(1.6,.3,.76,shade(col,.8),.05); base.position.y=.2; g.add(base);
          const mat=cushion(1.5,.2,.7,col); mat.position.y=.44; g.add(mat);
          const back=box(1.6,.4,.1,shade(col,.85),.04); back.position.set(0,.7,-.36); g.add(back);
          const pil=cushion(.44,.14,.3,shade(col,1.2)); pil.position.set(-.5,.58,-.16); g.add(pil);
        } },
      { id:'hammock-in', name:'เปลญวนในบ้าน', cat:'bed', scope:'in', emoji:'🪢', fw:2, fd:1, colors:FABRIC,
        action:'sleep', sit:{sy:.5},
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.07,1.1,0x8d6e63,10); post.position.set(s*.78,.55,0); g.add(post);
            const foot=box(.24,.08,.5,0x8d6e63,.03); foot.position.set(s*.78,.04,0); g.add(foot); });
          /* ⚠ แผ่นผ้าต้อง **เอียงตามความชันของเส้นโค้ง** ไม่งั้นเป็นแผ่นแบนเรียงกันดูเหมือนบันไดพาด
             (dy/dx ของ y = .9 - sin(πt)·.42 คือ -.42·π·cos(πt)/1.4) และต้องกว้างพอให้ซ้อนกันเล็กน้อย */
          for(let i=0;i<11;i++){ const t=i/10; const x=-.7+t*1.4; const y=.9-Math.sin(t*Math.PI)*.42;
            const strip=box(.2,.05,.56,col,.02);
            strip.position.set(x,y,0);
            strip.rotation.z = Math.atan2(-.42*Math.PI*Math.cos(t*Math.PI)/1.4, 1);
            g.add(strip); }
        } },
      { id:'toy-chest-bed', name:'ตู้ลิ้นชักเตี้ย', cat:'bed', scope:'in', emoji:'🧳', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const body=box(1.3,.6,.5,col,.04); body.position.y=.32; g.add(body);
          [0,1].forEach(r=>[-1,1].forEach(s=>{ const dr=box(.58,.22,.04,shade(col,1.12),.02);
            dr.position.set(s*.32,.2+r*.26,.26); g.add(dr);
            const kn=ball(.035,shade(col,.7),8); kn.position.set(s*.32,.2+r*.26,.3); g.add(kn); }));
          legs(g,.58,.2,.06,shade(col,.8),.04);
        } },
      { id:'dress-mirror', name:'กระจกยืน', cat:'bed', scope:'in', emoji:'💠', colors:WOOD,
        build(g,col){
          const frame=torus(.3,.05,col,20); frame.scale.set(1,1.4,1); frame.position.y=.95; g.add(frame);
          const glass=cyl(.28,.28,.03,0xd6ecf5,20); glass.rotation.x=Math.PI/2; glass.scale.set(1,1,1.4); glass.position.y=.95; g.add(glass);
          const post=cyl(.04,.05,.6,shade(col,.82),8); post.position.y=.3; g.add(post);
          const base=cyl(.2,.22,.06,shade(col,.82),16); base.position.y=.03; g.add(base);
        } },
      { id:'canopy-bed', name:'เตียงมีผ้าคลุม', cat:'bed', scope:'in', emoji:'🏰', fw:2, fd:2, colors:FABRIC,
        action:'sleep', sit:{sy:.48},
        build(g,col){
          const base=box(1.5,.3,1.7,0x8d6e63,.05); base.position.y=.2; g.add(base);
          const mat=cushion(1.42,.22,1.6,col); mat.position.y=.46; g.add(mat);
          const pil=cushion(.5,.16,.34,shade(col,1.2)); pil.position.set(0,.6,-.6); g.add(pil);
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{ const p=cyl(.045,.045,1.5,0x8d6e63,8);
            p.position.set(sx*.7,.75,sz*.8); g.add(p); });
          const roof=box(1.5,.06,1.7,shade(col,1.1),.03); roof.position.y=1.5; g.add(roof);
          [-1,1].forEach(s=>{ const drape=box(.06,.7,1.5,shade(col,1.18),.03); drape.position.set(s*.7,1.1,0); g.add(drape); });
        } },
      /* 🌙 วางบนโต๊ะ/ตู้หัวเตียงได้ (ผู้ใช้สั่ง 2026-08-22) — โคมไฟหัวเตียงต้องอยู่บนตู้ข้างเตียงถึงจะสมจริง
         ⚠ ชิ้นนี้มี `light` ⇒ ไม่ถูก merge เป็น mesh เดียว และ PointLight ผูกอยู่ใน group เดียวกัน
           การยกทั้ง group ขึ้นไปนั่งบนโต๊ะจึงยกดวงไฟตามไปเองด้วย ไม่ต้องแก้ setupLamp */
      { id:'night-light', stack:true, name:'โคมไฟดวงจันทร์', cat:'bed', scope:'in', emoji:'🌙', colors:[0xfff59d,0xb3e5fc,0xf8bbd0],
        action:'toggle', light:{y:.5, color:0xfff2c0, dist:3, intensity:.7},
        build(g,col){
          /* ⚠ เดิมทำเสี้ยวด้วย "ลูกกลมสีขาวแปะทับ" — ในโลก 3D ลูกที่แปะเป็นวัตถุทึบ
             ไม่ได้เจาะเนื้อออก ⇒ เห็นเป็นลูกกลม 2 ลูกติดกัน ไม่ใช่พระจันทร์ (ผู้ใช้แจ้ง 2026-08-20)
             ⇒ ต้องเจาะจริงด้วย Shape + hole แล้ว extrude ออกมาเป็นแผ่นเสี้ยว
             ⚠ รู **ต้องอยู่ในวงนอกทั้งใบ** (off + hr ≤ R) ไม่งั้น ExtrudeGeometry เพี้ยน */
          /* 🌙 เสี้ยวจริงต้องให้ "วงใน **ใหญ่กว่า** วงนอกและตัดกัน" ⇒ ทำเป็นรูเจาะไม่ได้
             (ExtrudeGeometry รับรูที่ล้นออกนอกรูปไม่ได้ · ทำแบบรูเจาะแล้วได้ทรงตัว C หนาเท่ากันทั้งเส้น)
             ⇒ วาดเส้นรอบรูปเองด้วยส่วนโค้ง 2 เส้นที่บรรจบกันที่ปลายแหลม 2 ปลาย
             R/A = วงนอก · CX/R2/B = วงในที่เลื่อนไปทางซ้ายแล้วโค้งกลับมาทางขวา */
          /* ⚠ วงในต้อง **โค้งเข้าหาเนื้อ (ไปทางซ้าย)** ไม่ใช่โค้งออก — รอบแรกวางจุดศูนย์กลางวงในไว้
             ทางซ้ายแล้วให้โค้งไปทางขวา ผลคือเส้นรอบรูปกินพื้นที่เกือบทั้งวง ได้ก้อนกลมตัน */
          const R=.2, A=1.15, CX=.05;
          const HX=R*Math.cos(A), HY=R*Math.sin(A);          /* ปลายเสี้ยวบน (สะท้อนเป็นปลายล่าง) */
          const R2=Math.sqrt((HX-CX)*(HX-CX)+HY*HY);
          const B=Math.atan2(-HY, HX-CX);                    /* มุมของปลายล่างเมื่อมองจากวงใน */
          const sh=new T.Shape();
          sh.absarc(0, 0, R, A, Math.PI*2 - A, false);        /* ขอบนอก อ้อมทางซ้าย */
          sh.absarc(CX, 0, R2, B, -B - Math.PI*2, true);      /* ขอบใน โค้งเว้าเข้าหาเนื้อ */
          const mg=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false,curveSegments:20});
          mg.translate(0,0,-.025);
          const moon=new T.Mesh(mg, mat(col));
          moon.position.y=.55; moon.userData.bulb=true; g.add(moon);
          const post=cyl(.03,.04,.34,0xbcaaa4,8); post.position.y=.17; g.add(post);
          const base=cyl(.14,.15,.05,0xbcaaa4,14); base.position.y=.025; g.add(base);
        } },

      /* ============ ในบ้าน — ครัว (เฟส 8 · +8) ============ */
      /* 🍳 ของใช้บนเคาน์เตอร์ครัว — ติดธง `stack` ให้ครบทั้งกลุ่ม (ผู้ใช้สั่ง 2026-08-22)
         ⚠ ชุดนี้เพิ่มมาตอนเฟส 8 พร้อมกัน 5 ชิ้นแต่ **ลืมใส่ `stack`** (ไมโครเวฟ/หม้อหุงข้าวของเดิมมีครบ)
           ⇒ เด็กวางบนเคาน์เตอร์ไม่ได้เลย ต้องตั้งกับพื้นอย่างเดียวมาตลอด
         🔑 กฎของกลุ่มนี้: **ของเล็กที่ในชีวิตจริงตั้งบนเคาน์เตอร์ ต้องมี `stack` เสมอ** */
      { id:'blender', stack:true, top:.5, name:'เครื่องปั่น', cat:'kitchen', scope:'in', emoji:'🥤', colors:PLASTIC,
        action:'toggle',
        build(g,col){
          const base=box(.24,.18,.24,col,.04); base.position.y=.1; g.add(base);
          const jar=cyl(.13,.11,.34,0xd6ecf5,14); jar.position.y=.36; g.add(jar);
          const lid=cyl(.14,.14,.05,shade(col,.8),14); lid.position.y=.55; g.add(lid);
          const btn=ball(.03,0xef5350,8); btn.position.set(0,.14,.13); g.add(btn);
        } },
      { id:'toaster', stack:true, top:.42, name:'เครื่องปิ้งขนมปัง', cat:'kitchen', scope:'in', emoji:'🍞', colors:[0xef5350,0x90caf9,0xfff59d],
        build(g,col){
          const body=box(.34,.24,.22,col,.06); body.position.y=.14; g.add(body);
          [-1,1].forEach(s=>{ const slot=box(.1,.03,.14,0x455a64,.01); slot.position.set(s*.08,.27,0); g.add(slot); });
          const lever=cyl(.02,.02,.1,shade(col,.7),8); lever.rotation.z=Math.PI/2; lever.position.set(.19,.18,0); g.add(lever);
          const bread=box(.09,.1,.12,0xffcc80,.02); bread.position.set(-.08,.32,0); g.add(bread);
        } },
      { id:'spice-rack', wall:true, name:'ชั้นเครื่องเทศ', cat:'kitchen', scope:'in', emoji:'🧂', colors:WOOD,
        build(g,col){
          const sh=box(.6,.05,.16,col,.02); sh.position.y=1.1; g.add(sh);
          const sh2=box(.6,.05,.16,col,.02); sh2.position.y=.82; g.add(sh2);
          [-1,1].forEach(s=>{ const side=box(.05,.36,.16,shade(col,.85),.02); side.position.set(s*.3,.96,0); g.add(side); });
          [1.1,.82].forEach((y,r)=>{ for(let i=0;i<4;i++){ const j=cyl(.035,.035,.13,BRIGHT[(i+r*2)%BRIGHT.length],10);
            j.position.set(-.2+i*.14,y+.09,0); g.add(j); } });
        } },
      { id:'kettle-set', stack:true, top:.4, name:'กาต้มน้ำ', cat:'kitchen', scope:'in', emoji:'♨️', colors:PLASTIC,
        build(g,col){
          const body=cyl(.16,.14,.26,col,14); body.position.y=.15; g.add(body);
          const lid=cyl(.14,.12,.05,shade(col,.8),14); lid.position.y=.3; g.add(lid);
          const kn=ball(.03,shade(col,.7),8); kn.position.y=.35; g.add(kn);
          const sp=cyl(.03,.05,.18,shade(col,.85),8); sp.rotation.z=-.9; sp.position.set(.17,.22,0); g.add(sp);
          const hd=torus(.09,.02,shade(col,.7),12); hd.position.set(-.16,.22,0); g.add(hd);
        } },
      { id:'dish-rack', stack:true, top:.36, name:'ที่คว่ำจาน', cat:'kitchen', scope:'in', emoji:'🥄', colors:[0xb0bec5,0x90caf9],
        build(g,col){
          const tray=box(.5,.05,.34,col,.03); tray.position.y=.03; g.add(tray);
          for(let i=0;i<5;i++){ const bar=cyl(.012,.012,.24,shade(col,.85),6); bar.position.set(-.16+i*.08,.17,0); g.add(bar); }
          [-.14,0,.14].forEach((x,i)=>{ const plate=cyl(.11,.11,.02,0xfffdf7,14); plate.rotation.z=Math.PI/2;
            plate.position.set(x,.19,0); g.add(plate); });
        } },
      { id:'trash-bin', name:'ถังขยะแยก', cat:'kitchen', scope:'in', emoji:'🗑️', colors:[0x66bb6a,0x42a5f5,0xffca28],
        action:'toggle',
        build(g,col){
          const body=cyl(.2,.17,.5,col,14); body.position.y=.25; g.add(body);
          const lid=cyl(.21,.21,.05,shade(col,.75),14); lid.position.y=.53; g.add(lid);
          const kn=cyl(.03,.03,.05,shade(col,.6),8); kn.position.y=.58; g.add(kn);
          const sign=box(.1,.1,.01,0xfffdf7,.01); sign.position.set(0,.3,.18); g.add(sign);
        } },
      { id:'pot-shelf', wall:true, name:'ชั้นแขวนหม้อ', cat:'kitchen', scope:'in', emoji:'🍲', colors:WOOD,
        build(g,col){
          const bar=cyl(.025,.025,.9,shade(col,.8),8); bar.rotation.z=Math.PI/2; bar.position.y=1.25; g.add(bar);
          [[-.28,.16],[0,.2],[.28,.15]].forEach(([x,r],i)=>{ const hook=cyl(.012,.012,.14,0x9e9e9e,6);
            hook.position.set(x,1.17,0); g.add(hook);
            const pot=cyl(r,r*.85,r*1.1,BRIGHT[i*3%BRIGHT.length],12); pot.position.set(x,1.02-r*.3,0); g.add(pot); });
        } },
      /* 🍎 วางบนโต๊ะ/เคาน์เตอร์ได้ (ผู้ใช้สั่ง 2026-08-22) — `stack` ทำให้ยกขึ้นไปนั่งบนผิวของที่มี `top`
         และไม่กินช่องเดิน · ยังตั้งกับพื้นได้เหมือนเดิม */
      { id:'fruit-bowl', stack:true, top:.3, name:'ชามผลไม้', cat:'kitchen', scope:'in', emoji:'🍎', colors:[0xfffdf7,0xffcc80],
        build(g,col){
          const bowl=ball(.2,col,16); bowl.scale.set(1,.5,1); bowl.position.y=.1; g.add(bowl);
          [[0,0,0xef5350],[.09,.04,0xffca28],[-.08,.03,0x66bb6a],[.02,.1,0xab47bc]].forEach(([x,z,c])=>{
            const f=ball(.07,c,10); f.position.set(x,.17,z); g.add(f); });
        } },

      /* ============ ในบ้าน — ห้องน้ำ (เฟส 8 · +5) ============ */
      { id:'duck-tub', name:'อ่างเป็ดยาง', cat:'bath', scope:'in', emoji:'🐤', fw:2, fd:1, colors:[0xfff59d,0x90caf9,0xf8bbd0],
        action:'bounce',
        build(g,col){
          const tub=box(1.2,.4,.7,shade(col,1.15),.16); tub.position.y=.22; g.add(tub);
          const water=box(1.08,.06,.6,0x81d4fa,.06); water.position.y=.42; g.add(water);
          const body=ball(.15,0xffee58,12); body.scale.set(1.2,1,1); body.position.set(.2,.5,0); g.add(body);
          const head=ball(.09,0xffee58,10); head.position.set(.33,.62,0); g.add(head);
          const beak=cone(.05,.08,0xff9800,8); beak.rotation.z=-Math.PI/2; beak.position.set(.42,.61,0); g.add(beak);
          legs(g,.5,.28,.06,shade(col,.7),.04);
        } },
      { id:'towel-shelf', wall:true, name:'ชั้นผ้าเช็ดตัว', cat:'bath', scope:'in', emoji:'🧖', colors:WOOD,
        build(g,col){
          const sh=box(.66,.06,.24,col,.02); sh.position.y=1.2; g.add(sh);
          [-1,1].forEach(s=>{ const br=box(.05,.2,.22,shade(col,.85),.02); br.position.set(s*.3,1.1,0); g.add(br); });
          [[-.18,0xef9a9a],[0,0x90caf9],[.18,0xa5d6a7]].forEach(([x,c])=>{ const t=cyl(.09,.09,.2,c,12);
            t.rotation.z=Math.PI/2; t.position.set(x,1.32,0); g.add(t); });
          const bar=cyl(.02,.02,.6,shade(col,.8),8); bar.rotation.z=Math.PI/2; bar.position.y=1.0; g.add(bar);
          const hang=box(.16,.28,.03,0xf8bbd0,.02); hang.position.set(-.14,.86,0); g.add(hang);
        } },
      { id:'flower-mirror', wall:true, name:'กระจกดอกไม้', cat:'bath', scope:'in', emoji:'💮', colors:[0xf8bbd0,0xfff59d,0xb3e5fc],
        build(g,col){
          const glass=cyl(.24,.24,.03,0xd6ecf5,20); glass.rotation.x=Math.PI/2; glass.position.y=1.3; g.add(glass);
          for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const pet=ball(.09,col,10); pet.scale.set(1,.6,1);
            pet.position.set(Math.cos(a)*.26,1.3+Math.sin(a)*.26,.02); g.add(pet); }
        } },
      { id:'bath-toys', name:'กล่องของเล่นอาบน้ำ', cat:'bath', scope:'in', emoji:'🛟', colors:PLASTIC,
        build(g,col){
          const bin=box(.42,.3,.3,col,.05); bin.position.y=.16; g.add(bin);
          const duck=ball(.08,0xffee58,10); duck.position.set(-.1,.36,0); g.add(duck);
          const bk=ball(.06,0xef5350,10); bk.position.set(.06,.34,.05); g.add(bk);
          const bt=cyl(.05,.05,.12,0x66bb6a,10); bt.position.set(.14,.36,-.04); g.add(bt);
        } },
      { id:'step-stool', name:'บันไดเด็กล้างมือ', cat:'bath', scope:'in', emoji:'🔺', colors:PLASTIC,
        action:'sit', sit:{sy:.3},
        build(g,col){
          const top=box(.44,.06,.3,col,.03); top.position.y=.3; g.add(top);
          const mid=box(.44,.06,.26,shade(col,1.1),.03); mid.position.set(0,.16,.12); g.add(mid);
          [-1,1].forEach(s=>{ const side=box(.05,.3,.34,shade(col,.85),.02); side.position.set(s*.22,.15,0); g.add(side); });
        } },

      /* ============ ในบ้าน — ตกแต่ง (เฟส 8 · +10) ============ */
      { id:'star-mobile', name:'โมบายดาว', cat:'decor', scope:'in', emoji:'⭐', colors:[0xfff59d,0xb3e5fc,0xf8bbd0],
        action:'spin',
        build(g,col){
          const hub=ball(.06,shade(col,.8),10); hub.position.y=1.5; g.add(hub);
          for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; const r=.26;
            const str=cyl(.008,.008,.3,0xbcaaa4,6); str.position.set(Math.cos(a)*r,1.35,Math.sin(a)*r); g.add(str);
            const st=ball(.09,i%2?col:shade(col,1.2),8); st.scale.set(1,1,.4);
            st.position.set(Math.cos(a)*r,1.16,Math.sin(a)*r); g.add(st); }
          const bar=cyl(.015,.015,.54,0xbcaaa4,6); bar.rotation.z=Math.PI/2; bar.position.y=1.44; g.add(bar);
          const bar2=cyl(.015,.015,.54,0xbcaaa4,6); bar2.rotation.x=Math.PI/2; bar2.position.y=1.44; g.add(bar2);
        } },
      { id:'chalkboard', wall:true, name:'กระดานดำ', cat:'decor', scope:'in', emoji:'🖍️', colors:WOOD,
        build(g,col){
          const frame=box(.9,.7,.06,col,.03); frame.position.y=1.1; g.add(frame);
          const board=box(.78,.58,.03,0x37474f,.02); board.position.set(0,1.1,.04); g.add(board);
          const tray=box(.9,.05,.1,shade(col,.85),.02); tray.position.set(0,.74,.06); g.add(tray);
          [-.2,0,.2].forEach((x,i)=>{ const ch=cyl(.02,.02,.1,[0xfffdf7,0xffee58,0xf48fb1][i],8);
            ch.rotation.z=Math.PI/2; ch.position.set(x,.79,.08); g.add(ch); });
        } },
      { id:'toy-shelf', name:'ชั้นเก็บของเล่น', cat:'decor', scope:'in', emoji:'🧩', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const back=box(1.3,1.0,.06,col,.03); back.position.set(0,.5,-.2); g.add(back);
          [.28,.66].forEach(y=>{ const sh=box(1.3,.06,.42,shade(col,1.08),.03); sh.position.set(0,y,0); g.add(sh); });
          [-1,1].forEach(s=>{ const side=box(.06,1.0,.42,shade(col,.9),.03); side.position.set(s*.62,.5,0); g.add(side); });
          [[-.38,.42,0],[0,.42,2],[.38,.42,4],[-.38,.8,1],[.38,.8,3]].forEach(([x,y,c])=>{
            const bin=box(.32,.22,.3,BRIGHT[c%BRIGHT.length],.04); bin.position.set(x,y,0); g.add(bin); });
        } },
      { id:'growth-chart', wall:true, name:'ที่วัดส่วนสูง', cat:'decor', scope:'in', emoji:'📏', colors:[0xffcc80,0xa5d6a7,0x90caf9],
        build(g,col){
          const board=box(.18,1.6,.04,col,.02); board.position.y=.9; g.add(board);
          for(let i=0;i<8;i++){ const t=box(i%2?.08:.13,.02,.02,0x6d4c41,.01);
            t.position.set(i%2?-.03:0,.3+i*.18,.03); g.add(t); }
          const giraffe=ball(.08,0xffca28,10); giraffe.position.set(0,1.76,.02); g.add(giraffe);
        } },
      { id:'beanbag-frog', name:'ตุ๊กตากบยักษ์', cat:'decor', scope:'in', emoji:'🐸', colors:[0x66bb6a,0x81c784],
        action:'bounce',
        build(g,col){
          const body=ball(.34,col,16); body.scale.set(1,.85,1); body.position.y=.3; g.add(body);
          [-1,1].forEach(s=>{ const eye=ball(.11,shade(col,1.15),10); eye.position.set(s*.15,.6,.06); g.add(eye);
            const pup=ball(.05,0x2b2b2b,8); pup.position.set(s*.15,.61,.15); g.add(pup); });
          const mouth=box(.26,.03,.02,0x2b2b2b,.01); mouth.position.set(0,.36,.33); g.add(mouth);
          [-1,1].forEach(s=>{ const leg=ball(.12,shade(col,.9),10); leg.scale.set(1.3,.6,1);
            leg.position.set(s*.3,.1,.14); g.add(leg); });
        } },
      { id:'wall-shelf-cloud', wall:true, name:'ชั้นเมฆลอย', cat:'decor', scope:'in', emoji:'☁️', colors:[0xfffdf7,0xb3e5fc,0xf8bbd0],
        build(g,col){
          [[-.2,0,.14],[0,.04,.18],[.2,0,.14]].forEach(([x,y,r])=>{ const p=ball(r,col,12);
            p.scale.set(1.2,.8,.8); p.position.set(x,1.2+y,0); g.add(p); });
          const sh=box(.62,.05,.2,shade(col,.9),.02); sh.position.y=1.1; g.add(sh);
          const bk=box(.08,.16,.1,BRIGHT[5],.02); bk.position.set(-.16,1.2,0); g.add(bk);
          const tt=ball(.08,0xffcc80,10); tt.position.set(.14,1.2,0); g.add(tt);
        } },
      { id:'floor-globe-big', name:'ลูกโลกตั้งพื้น', cat:'decor', scope:'in', emoji:'🌍', colors:[0x42a5f5,0x66bb6a],
        action:'spin',
        build(g,col){
          const gl=ball(.26,col,18); gl.position.y=.7; g.add(gl);
          [[.1,.72,.2],[-.14,.66,.14],[.06,.86,.1]].forEach(([x,y,r])=>{ const land=ball(r*.6,0x66bb6a,10);
            land.scale.set(1,.7,.4); land.position.set(x,y,.2); g.add(land); });
          const ring=torus(.3,.02,0xffca28,20); ring.rotation.z=.4; ring.position.y=.7; g.add(ring);
          const post=cyl(.04,.05,.44,0x8d6e63,8); post.position.y=.22; g.add(post);
          const base=cyl(.18,.2,.06,0x8d6e63,16); base.position.y=.03; g.add(base);
        } },
      { id:'reading-nook', name:'มุมอ่านหนังสือ', cat:'decor', scope:'in', emoji:'📖', fw:2, fd:1, colors:FABRIC,
        action:'sit', sit:{sy:.3},
        build(g,col){
          const rug=cyl(.6,.6,.03,shade(col,1.1),20); rug.position.y=.015; g.add(rug);
          const cu=cushion(.6,.2,.5,col); cu.position.set(-.2,.12,0); g.add(cu);
          const p1=cushion(.3,.24,.14,shade(col,1.2)); p1.position.set(-.2,.3,-.2); g.add(p1);
          const stack=[0,1,2].map(i=>{ const b=box(.24,.06,.18,BRIGHT[(i*2)%BRIGHT.length],.02);
            b.position.set(.42,.04+i*.07,0); b.rotation.y=i*.2; g.add(b); return b; });
          const lamp=ball(.1,0xfff59d,10); lamp.position.set(.5,.5,-.1); g.add(lamp);
        } },
      { id:'pet-bed-in', name:'ที่นอนสัตว์เลี้ยง', cat:'decor', scope:'in', emoji:'🐾', colors:SOFT,
        build(g,col){
          const base=cyl(.32,.34,.14,col,18); base.position.y=.07; g.add(base);
          const rim=torus(.31,.07,shade(col,.88),18); rim.rotation.x=Math.PI/2; rim.position.y=.14; g.add(rim);
          const pad=cyl(.24,.24,.05,shade(col,1.18),16); pad.position.y=.15; g.add(pad);
          const paw=ball(.05,shade(col,.8),8); paw.scale.set(1,.4,1); paw.position.y=.18; g.add(paw);
        } },
      { id:'photo-wall', wall:true, name:'ผนังรูปครอบครัว', cat:'decor', scope:'in', emoji:'📸', colors:WOOD,
        build(g,col){
          [[-.26,1.34,.2,.16],[.0,1.42,.16,.2],[.26,1.3,.22,.18],[-.14,1.02,.18,.14],[.18,1.0,.2,.16]]
            .forEach(([x,y,w,h],i)=>{
              const f=box(w,h,.04,i%2?col:shade(col,1.12),.02); f.position.set(x,y,0); g.add(f);
              const ph=box(w-.05,h-.05,.02,[0xb3e5fc,0xfff59d,0xf8bbd0,0xa5d6a7,0xffcc80][i],.01);
              ph.position.set(x,y,.03); g.add(ph); });
        } },

      /* ============ นอกบ้าน — สวน (เฟส 8 · +8) ============ */
      { id:'greenhouse-mini', name:'เรือนกระจกจิ๋ว', cat:'garden', scope:'out', emoji:'🏡', fw:2, fd:2, colors:[0xb3e5fc,0xc8e6c9],
        build(g,col){
          const base=box(1.5,.16,1.5,0x8d6e63,.04); base.position.y=.08; g.add(base);
          const glass=box(1.4,.9,1.4,col,.06); glass.position.y=.6; g.add(glass);
          /* ⚠ กรวย 4 เหลี่ยมที่หมุน 45° กว้างจริง = r×√2×2 **ไม่ใช่ r×2**
             ของเดิม r=1.1 ⇒ กว้าง 3.11 บนช่อง 2×2 (ล้นไปทับของข้างๆ) · .70 ⇒ 1.98 พอดีช่อง */
          const roof=cone(.7,.5,shade(col,.9),4); roof.rotation.y=Math.PI/4; roof.position.y=1.28; g.add(roof);
          [-1,1].forEach(s=>[-1,1].forEach(t=>{ const post=cyl(.03,.03,.9,0x8d6e63,6);
            post.position.set(s*.68,.6,t*.68); g.add(post); }));
          [[-.4,.3],[.4,-.3]].forEach(([x,z])=>{ const pot=cyl(.12,.1,.16,0xd7a86e,10); pot.position.set(x,.24,z); g.add(pot);
            const pl=ball(.14,0x66bb6a,10); pl.scale.set(1,1.2,1); pl.position.set(x,.42,z); g.add(pl); });
        } },
      { id:'lotus-pond', name:'บ่อบัว', cat:'garden', scope:'out', emoji:'🪷', fw:2, fd:2, block:false, colors:[0x4fc3f7,0x81d4fa],
        build(g,col){
          const water=cyl(.78,.78,.1,col,22); water.position.y=.05; g.add(water);
          const rim=torus(.78,.08,0x9e9e9e,22); rim.rotation.x=Math.PI/2; rim.position.y=.06; g.add(rim);
          [[-.3,.2],[.28,-.18],[.1,.34]].forEach(([x,z])=>{ const pad=cyl(.16,.16,.02,0x66bb6a,14);
            pad.position.set(x,.11,z); g.add(pad); });
          [[-.3,.2,0xf8bbd0],[.28,-.18,0xfffdf7]].forEach(([x,z,c])=>{
            for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const pet=ball(.05,c,8); pet.scale.set(1,.5,1.6);
              pet.position.set(x+Math.cos(a)*.06,.15,z+Math.sin(a)*.06); pet.rotation.y=a; g.add(pet); } });
        } },
      { id:'garden-arch-vine', name:'ซุ้มไม้เลื้อย', cat:'garden', scope:'out', emoji:'🍀', fw:2, fd:1, block:false, colors:GREEN,
        leafy:true, leafyTall:true,
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.06,1.6,0x8d6e63,8); post.position.set(s*.62,.8,0); g.add(post); });
          const top=torus(.62,.06,0x8d6e63,20,Math.PI); top.position.y=1.6; g.add(top);
          for(let i=0;i<12;i++){ const t=i/11; const a=Math.PI*t;
            const lf=ball(.1,i%2?col:shade(col,1.15),8); lf.scale.set(1,.5,1);
            lf.position.set(Math.cos(a)*.62,1.6+Math.sin(a)*.62,0); g.add(lf); }
        } },
      /* ⚠ ของ **ตกแต่งอย่างเดียว ปลูกไม่ได้** — ห้ามใช้ชื่อ "แปลงผัก" เฉยๆ เพราะจะซ้ำกับ
         `veg-plot` (เฟส 11) ที่ปลูกได้จริง และอยู่หมวด garden เดียวกัน เด็กซื้อผิดชิ้นแน่ */
      { id:'veggie-plot', name:'แปลงผักตกแต่ง', cat:'garden', scope:'out', emoji:'🥕', fw:2, fd:1, colors:[0x8d6e63,0xa1887f],
        build(g,col){
          const soil=box(1.4,.16,.66,col,.03); soil.position.y=.08; g.add(soil);
          [-1,1].forEach(s=>{ const edge=box(1.5,.1,.06,0x8d6e63,.02); edge.position.set(0,.1,s*.34); g.add(edge); });
          [[-.45,0xff7043,'carrot'],[0,0x66bb6a,'lettuce'],[.45,0xef5350,'tomato']].forEach(([x,c],i)=>{
            const top=ball(.13,0x66bb6a,10); top.scale.set(1,1.3,1); top.position.set(x,.28,0); g.add(top);
            const fruit=ball(.08,c,10); fruit.position.set(x+.1,.24,.12); g.add(fruit); });
        } },
      { id:'wind-spinner', name:'กังหันลม', cat:'garden', scope:'out', emoji:'🌈', colors:BRIGHT,
        action:'spin',
        build(g,col){
          const post=cyl(.04,.05,1.2,0xbcaaa4,8); post.position.y=.6; g.add(post);
          const hub=ball(.06,shade(col,.8),10); hub.position.y=1.24; g.add(hub);
          for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const bl=box(.26,.12,.02,
            i%2?col:shade(col,1.2),.03); bl.position.set(Math.cos(a)*.2,1.24+Math.sin(a)*.2,.03);
            bl.rotation.z=a; g.add(bl); }
        } },
      { id:'bird-nest-box', name:'รังนก', cat:'garden', scope:'out', emoji:'🪹', colors:WOOD,
        build(g,col){
          const post=cyl(.05,.06,1.1,shade(col,.8),8); post.position.y=.55; g.add(post);
          const nest=ball(.2,0xa1887f,12); nest.scale.set(1,.6,1); nest.position.y=1.16; g.add(nest);
          const hole=ball(.14,0x6d4c41,10); hole.scale.set(1,.5,1); hole.position.y=1.22; g.add(hole);
          [[-.05,.02],[.05,-.03]].forEach(([x,z])=>{ const egg=ball(.05,0xfffdf7,8);
            egg.scale.set(1,1.2,1); egg.position.set(x,1.24,z); g.add(egg); });
        } },
      { id:'berry-bush', name:'พุ่มเบอร์รี', cat:'garden', scope:'out', emoji:'🫐', leafy:true, colors:GREEN,
        build(g,col){
          [[0,.28,.3],[-.2,.22,.24],[.2,.24,.26]].forEach(([x,y,r])=>{ const b=ball(r,col,12);
            b.position.set(x,y,0); g.add(b); });
          for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const be=ball(.05,i%2?0x5c6bc0:0xab47bc,8);
            be.position.set(Math.cos(a)*.26,.28+Math.sin(a*2)*.12,Math.sin(a)*.2); g.add(be); }
        } },
      { id:'stepping-log', name:'ตอไม้นั่งเล่น', cat:'garden', scope:'out', emoji:'🍂', colors:WOOD,
        action:'sit', sit:{sy:.36},
        build(g,col){
          const trunk=cyl(.24,.26,.36,col,14); trunk.position.y=.18; g.add(trunk);
          const top=cyl(.24,.24,.03,shade(col,1.2),14); top.position.y=.37; g.add(top);
          for(let i=1;i<4;i++){ const ring=torus(.06*i,.008,shade(col,1.05),14);
            ring.rotation.x=Math.PI/2; ring.position.y=.385; g.add(ring); }
          const mush=ball(.07,0xef5350,8); mush.scale.set(1,.6,1); mush.position.set(.2,.42,.1); g.add(mush);
        } },

      /* ============ นอกบ้าน — เครื่องเล่น (เฟส 8 · +5) ============ */
      { id:'tree-house', name:'บ้านต้นไม้', cat:'play', scope:'out', emoji:'🏚️', fw:2, fd:2, colors:WOOD,
        leafy:true, leafyTall:true,
        build(g,col){
          /* ⚠ ของเดิม **พุ่มใบ (r .6 ที่ y 1.9) กลืนตัวบ้านกับหลังคาหายไปทั้งหลัง**
             (ช่วง 1.3-2.5 ทับพอดีกับผนัง 1.25-1.85 และหลังคา 1.83-2.28) ⇒ เห็นเป็นลูกบอลเขียว
             บนแท่งไม้ (ผู้ใช้แจ้ง 2026-08-20)
             ⇒ ย้ายพุ่มใบขึ้นไป **เหนือหลังคา** และแตกเป็น 3 พุ่มเล็กรอบยอด · เพิ่มราวกันตกกับบันได
             ⚠ หลังคากรวย 4 เหลี่ยมหมุน 45° กว้างจริง = r×√2×2 ⇒ r .62 ⇒ 1.75 ยังพอดีช่อง 2×2 */
          const trunk=cyl(.2,.26,1.3,0x8d6e63,12); trunk.position.y=.65; g.add(trunk);
          const floor=box(1.3,.1,1.3,col,.04); floor.position.y=1.22; g.add(floor);
          [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]].forEach(([x,z])=>{
            const p=cyl(.035,.035,.3,shade(col,.8),6); p.position.set(x,1.42,z); g.add(p); });
          [[0,-.62],[0,.62],[-.62,0],[.62,0]].forEach(([x,z])=>{
            const r2=box(x?.06:1.26,.05,x?1.26:.06,shade(col,.8),.02); r2.position.set(x,1.55,z); g.add(r2); });
          const wall=box(.86,.55,.86,shade(col,1.12),.05); wall.position.y=1.55; g.add(wall);
          const door=box(.3,.4,.04,shade(col,.62),.02); door.position.set(0,1.48,.44); g.add(door);
          const roof=cone(.62,.45,0xef5350,4); roof.rotation.y=Math.PI/4; roof.position.y=2.06; g.add(roof);
          /* ⚠ เพดานความสูงของของตกแต่งคือ 3.0 (เทส house-furn-fit) — พุ่มบนสุดต้องไม่เกิน */
          [[-.5,2.4,-.35],[.5,2.4,-.3],[0,2.54,.22]].forEach(([x,y,z])=>{
            const lf=ball(.38,0x66bb6a,12); lf.position.set(x,y,z); g.add(lf); });
          /* บันไดพาดขึ้นชานพัก — เสาข้าง 2 ต้น + ขั้นบันได */
          [-1,1].forEach(sx=>{ const rail=cyl(.035,.035,1.25,shade(col,.78),6);
            rail.position.set(sx*.16,.62,.72); g.add(rail); });
          for(let i=0;i<5;i++){ const r=box(.34,.045,.09,shade(col,.86),.02);
            r.position.set(0,.28+i*.22,.72); g.add(r); }
        } },
      { id:'jungle-net', name:'ตาข่ายปีนป่าย', cat:'play', scope:'out', emoji:'🕸️', fw:2, fd:1, colors:[0xff7043,0x42a5f5],
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.07,1.4,shade(col,.8),8); post.position.set(s*.68,.7,0); g.add(post); });
          const topBar=cyl(.05,.05,1.4,shade(col,.8),8); topBar.rotation.z=Math.PI/2; topBar.position.y=1.4; g.add(topBar);
          for(let i=0;i<5;i++){ const rope=cyl(.02,.02,1.3,col,6); rope.position.set(-.55+i*.28,.72,0); g.add(rope); }
          for(let j=0;j<4;j++){ const cross=cyl(.02,.02,1.2,col,6); cross.rotation.z=Math.PI/2;
            cross.position.set(0,.35+j*.3,0); g.add(cross); }
        } },
      { id:'balance-beam', name:'คานทรงตัว', cat:'play', scope:'out', emoji:'➖', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const beam=box(1.7,.14,.24,col,.05); beam.position.y=.34; g.add(beam);
          [-1,1].forEach(s=>{ const sup=box(.16,.28,.4,shade(col,.82),.03); sup.position.set(s*.7,.14,0); g.add(sup); });
          for(let i=0;i<5;i++){ const dot=ball(.03,BRIGHT[i%BRIGHT.length],8); dot.position.set(-.6+i*.3,.42,0); g.add(dot); }
        } },
      { id:'mini-maze', name:'เขาวงกตเตี้ย', cat:'play', scope:'out', emoji:'🌀', fw:2, fd:2, colors:GREEN,
        build(g,col){
          const base=box(1.6,.06,1.6,0x9ccc65,.03); base.position.y=.03; g.add(base);
          const seg=(x,z,w,d)=>{ const h=box(w,.4,d,col,.04); h.position.set(x,.23,z); g.add(h); };
          seg(0,-.6,1.5,.14); seg(-.68,0,.14,1.1); seg(.2,-.2,.9,.14);
          seg(.68,.3,.14,.9); seg(-.2,.5,.9,.14);
          const flag=cyl(.02,.02,.3,0xbcaaa4,6); flag.position.set(.1,.2,.1); g.add(flag);
          const fl=box(.16,.1,.02,0xef5350,.01); fl.position.set(.18,.32,.1); g.add(fl);
        } },
      { id:'water-table', name:'โต๊ะเล่นน้ำ', cat:'play', scope:'out', emoji:'💦', fw:2, fd:1, colors:PLASTIC,
        build(g,col){
          const tub=box(1.2,.24,.66,col,.06); tub.position.y=.56; g.add(tub);
          const water=box(1.1,.06,.58,0x4fc3f7,.04); water.position.y=.66; g.add(water);
          legs(g,.5,.26,.46,shade(col,.85),.05);
          [[-.3,.7,0xffee58],[.1,.72,0xef5350],[.34,.7,0x66bb6a]].forEach(([x,y,c])=>{
            const toy=ball(.08,c,10); toy.position.set(x,y,0); g.add(toy); });
        } },

      /* ============ นอกบ้าน — ที่นั่งสนาม (เฟส 8 · +4) ============ */
      { id:'canvas-chair', name:'เก้าอี้ผ้าใบ', cat:'seatout', scope:'out', emoji:'⛺', colors:FABRIC,
        action:'sit', sit:{sy:.44},
        build(g,col){
          const seat=box(.5,.06,.46,col,.03); seat.position.y=.4; seat.rotation.x=.08; g.add(seat);
          const back=box(.5,.5,.06,col,.03); back.position.set(0,.66,-.22); back.rotation.x=.16; g.add(back);
          [-1,1].forEach(s=>{ [[-.2,.55],[.2,.55]].forEach(([z,h])=>{ const L=cyl(.025,.025,h,0x8d6e63,8);
            L.position.set(s*.24,h/2,z); L.rotation.x=z<0?-.2:.2; g.add(L); }); });
        } },
      { id:'picnic-set', name:'ชุดปิกนิก', cat:'seatout', scope:'out', emoji:'🍉', fw:2, fd:2, block:false, colors:FABRIC,
        action:'sit', sit:{sy:.1},
        build(g,col){
          const mat=box(1.5,.04,1.5,col,.05); mat.position.y=.02; g.add(mat);
          for(let i=0;i<4;i++) for(let j=0;j<4;j++){ if((i+j)%2) continue;
            const sq=box(.34,.01,.34,shade(col,1.2),.02); sq.position.set(-.56+i*.38,.045,-.56+j*.38); g.add(sq); }
          const basket=box(.34,.22,.26,0xd7a86e,.05); basket.position.set(-.3,.14,-.3); g.add(basket);
          const hd=torus(.14,.02,0xd7a86e,12); hd.position.set(-.3,.3,-.3); g.add(hd);
          [[.3,.2,0xef5350],[.16,.4,0x66bb6a]].forEach(([x,z,c])=>{ const f=ball(.08,c,10);
            f.position.set(x,.1,z); g.add(f); });
        } },
      { id:'swing-bench', name:'ม้านั่งชิงช้า', cat:'seatout', scope:'out', emoji:'⛩️', fw:2, fd:1, colors:WOOD,
        action:'sit', sit:{sy:.5},
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.06,.07,1.7,shade(col,.8),8); post.position.set(s*.8,.85,0); g.add(post); });
          const bar=cyl(.05,.05,1.7,shade(col,.8),8); bar.rotation.z=Math.PI/2; bar.position.y=1.7; g.add(bar);
          const roof=box(1.7,.06,.7,0xef5350,.03); roof.position.y=1.76; g.add(roof);
          [-1,1].forEach(s=>{ const ch=cyl(.015,.015,.85,0x9e9e9e,6); ch.position.set(s*.6,1.25,0); g.add(ch); });
          const seat=box(1.2,.08,.5,col,.04); seat.position.y=.82; g.add(seat);
          const back=box(1.2,.4,.06,col,.03); back.position.set(0,1.04,-.22); g.add(back);
        } },
      { id:'tree-bench', name:'ม้านั่งรอบต้นไม้', cat:'seatout', scope:'out', emoji:'🎋', fw:2, fd:2, colors:WOOD,
        leafy:true, leafyTall:true,
        action:'sit', sit:{sy:.44},
        build(g,col){
          const trunk=cyl(.18,.22,1.5,0x8d6e63,12); trunk.position.y=.75; g.add(trunk);
          const leaf=ball(.66,0x66bb6a,14); leaf.position.y=1.9; g.add(leaf);
          for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const seg=box(.42,.08,.26,col,.03);
            seg.position.set(Math.cos(a)*.52,.42,Math.sin(a)*.52); seg.rotation.y=-a; g.add(seg);
            const L=cyl(.03,.03,.4,shade(col,.8),6); L.position.set(Math.cos(a)*.6,.2,Math.sin(a)*.6); g.add(L); }
        } },

      /* ============ นอกบ้าน — ตกแต่งสวน (เฟส 8 · +6) ============ */
      { id:'house-sign', name:'ป้ายชื่อบ้าน', cat:'decorout', scope:'out', emoji:'🪧', colors:WOOD,
        build(g,col){
          const post=cyl(.05,.06,.9,shade(col,.8),8); post.position.y=.45; g.add(post);
          const board=box(.62,.28,.05,col,.04); board.position.y=.95; g.add(board);
          const heart=heartShape(.06,0xef5350); heart.position.set(-.2,.95,.035); g.add(heart);
          [0,1,2].forEach(i=>{ const w=box(.08,.03,.02,shade(col,.6),.01); w.position.set(0+i*.12,.95,.04); g.add(w); });
        } },
      { id:'garden-lantern', name:'โคมไฟญี่ปุ่น', cat:'decorout', scope:'out', emoji:'🕯️', colors:[0xef5350,0xffca28,0xfffdf7],
        action:'toggle', light:{y:.7, color:0xffb74d, dist:4, intensity:.9},
        build(g,col){
          const base=cyl(.18,.2,.1,0x9e9e9e,12); base.position.y=.05; g.add(base);
          const post=cyl(.05,.05,.4,0x9e9e9e,8); post.position.y=.28; g.add(post);
          const body=cyl(.16,.16,.28,col,14); body.position.y=.62; body.userData.bulb=true; g.add(body);
          const roof=cone(.24,.14,0x546e7a,8); roof.position.y=.84; g.add(roof);
          const top=ball(.04,0x546e7a,8); top.position.y=.93; g.add(top);
        } },
      { id:'stone-lantern-row', name:'ไฟราวประดับ', cat:'decorout', scope:'out', emoji:'🎆', fw:2, fd:1, block:false,
        colors:[0xfff59d,0xb3e5fc,0xf8bbd0],
        action:'toggle', light:{y:.6, color:0xfff2c0, dist:4.5, intensity:.8},
        build(g,col){
          [-1,1].forEach(s=>{ const post=cyl(.03,.04,.9,0xbcaaa4,6); post.position.set(s*.72,.45,0); g.add(post); });
          for(let i=0;i<7;i++){ const t=i/6; const x=-.72+t*1.44; const y=.86-Math.sin(t*Math.PI)*.16;
            const bulb=ball(.06,col,8); bulb.position.set(x,y,0); bulb.userData.bulb=true; g.add(bulb); }
        } },
      { id:'garden-cart', name:'รถเข็นดอกไม้', cat:'decorout', scope:'out', emoji:'💐', fw:2, fd:1, colors:WOOD,
        build(g,col){
          const body=box(.9,.34,.5,col,.05); body.position.y=.34; g.add(body);
          [-1,1].forEach(s=>{ const w=torus(.22,.05,shade(col,.7),16); w.position.set(s*.5,.22,0); g.add(w);
            for(let i=0;i<6;i++){ const a=i/6*Math.PI; const sp=cyl(.015,.015,.4,shade(col,.85),6);
              sp.rotation.z=a; sp.position.set(s*.5,.22,0); g.add(sp); } });
          const handle=cyl(.03,.03,.5,shade(col,.8),8); handle.rotation.z=.4; handle.position.set(-.62,.5,0); g.add(handle);
          [[-.24,0xef5350],[0,0xffca28],[.24,0xab47bc]].forEach(([x,c])=>{
            const fl=ball(.11,c,10); fl.position.set(x,.58,0); g.add(fl);
            const st=cyl(.02,.02,.16,0x66bb6a,6); st.position.set(x,.5,0); g.add(st); });
        } },
      { id:'sun-dial', name:'นาฬิกาแดด', cat:'decorout', scope:'out', emoji:'🌞', colors:[0x9e9e9e,0xbcaaa4],
        build(g,col){
          const base=cyl(.2,.24,.14,col,16); base.position.y=.07; g.add(base);
          const post=cyl(.08,.1,.5,col,12); post.position.y=.38; g.add(post);
          const face=cyl(.3,.3,.05,shade(col,1.2),20); face.position.y=.66; g.add(face);
          const gn=box(.03,.24,.24,0xffca28,.02); gn.position.set(0,.78,0); gn.rotation.x=-.5; g.add(gn);
          for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const t=box(.03,.02,.06,shade(col,.7),.01);
            t.position.set(Math.cos(a)*.22,.69,Math.sin(a)*.22); t.rotation.y=-a; g.add(t); }
        } },
      { id:'garden-gnome-family', name:'ครอบครัวคนแคระ', cat:'decorout', scope:'out', emoji:'👨‍👩‍👦', colors:[0xef5350,0x42a5f5,0x66bb6a],
        action:'bounce',
        build(g,col){
          [[-.18,.9,col],[.16,.75,shade(col,1.2)],[.02,.6,shade(col,.8)]].forEach(([x,sc,c],i)=>{
            const body=cone(.13*sc,.3*sc,c,10); body.position.set(x,.15*sc,i*.06); g.add(body);
            const head=ball(.09*sc,0xffe0b2,10); head.position.set(x,.34*sc,i*.06); g.add(head);
            const hat=cone(.1*sc,.24*sc,c,10); hat.position.set(x,.5*sc,i*.06); g.add(hat);
            const beard=ball(.07*sc,0xfffdf7,8); beard.scale.set(1,1.2,.6);
            beard.position.set(x,.28*sc,i*.06+.06*sc); g.add(beard); });
        } },

      /* ============================================================
         เฟส 9 — เครื่องดนตรี 11 ชิ้น (ข้อ 31 ของ QUEST-DESIGN.md · หมวดใหม่ `music`)
         **แตะแล้วมีเสียงจริง** ใช้ Web Audio ชุดเดิมจาก js/shared/piano.js ไม่โหลดไฟล์เสียงเพิ่มเลย
         3 ระดับ (ฟิลด์ `music`):
           1 = เสียงเดียว ดังทันที (เด็กเล็กสุดเล่นได้)  · `note` = คีย์ใน MUSIC_WHITE_KEYS
           2 = เล่นทำนองสั้น + ตัวโน้ตลอย               · `tune` = ลำดับคีย์
           3 = เปิดหน้าเล่นเต็มแบบ "เปียโนของหนู"
         ⚠ เป็นของแพงที่สุดในเกมโดยตั้งใจ (400-1,500 🪙) — ราคาอยู่ที่ FURN_TIER ใน js/house-shop.js
         ⚠ ทุกชิ้น `action:'music'` ⇒ decorInteract ส่งไปที่ playInstrument() ใน js/house.js
         ============================================================ */
      /* ---- ระดับ 1: เสียงเดียว ---- */
      { id:'ins-ching', name:'ฉิ่ง', cat:'music', scope:'in', emoji:'🔔', colors:[0xffd54f,0xffca28],
        voice:'bell', action:'music', music:1, note:9,
        build(g,col){
          [-1,1].forEach(s=>{ const cup=ball(.11,col,14); cup.scale.set(1,.5,1);
            cup.position.set(s*.1,.14+Math.abs(s)*0,0); cup.rotation.z=s*.3; g.add(cup); });
          const str=cyl(.012,.012,.16,0xfff3d0,6); str.rotation.z=Math.PI/2; str.position.y=.2; g.add(str);
          const base=cyl(.14,.16,.06,0x8d6e63,14); base.position.y=.03; g.add(base);
        } },
      { id:'ins-tambourine', name:'แทมบูริน', cat:'music', scope:'in', emoji:'🪘', colors:[0xef5350,0x42a5f5,0xffca28],
        voice:'shake', action:'music', music:1, note:5,
        build(g,col){
          const rim=torus(.24,.045,col,18); rim.rotation.x=Math.PI/2; rim.position.y=.28; g.add(rim);
          const skin=cyl(.22,.22,.02,0xfff3d0,18); skin.position.y=.28; g.add(skin);
          for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const jg=cyl(.045,.045,.015,0xffd54f,10);
            jg.position.set(Math.cos(a)*.24,.28,Math.sin(a)*.24); g.add(jg); }
          const st=cyl(.05,.06,.28,0x8d6e63,10); st.position.y=.14; g.add(st);
          const base=cyl(.16,.18,.05,0x8d6e63,14); base.position.y=.025; g.add(base);
        } },
      { id:'ins-krap', name:'กรับไม้', cat:'music', scope:'in', emoji:'🥢', colors:WOOD,
        voice:'wood', action:'music', music:1, note:2,
        build(g,col){
          [-1,1].forEach(s=>{ const bar=box(.1,.06,.42,col,.02);
            bar.position.set(s*.07,.06,0); bar.rotation.z=s*.12; g.add(bar); });
          const hinge=cyl(.02,.02,.1,0xfff3d0,8); hinge.rotation.z=Math.PI/2; hinge.position.set(0,.08,-.19); g.add(hinge);
        } },
      { id:'ins-windchime', name:'ระฆังลม', cat:'music', scope:'out', emoji:'🎐', colors:[0x90caf9,0xf8bbd0,0xa5d6a7],
        voice:'chime', action:'music', music:1, note:12,
        build(g,col){
          const top=cyl(.16,.16,.04,0x8d6e63,14); top.position.y=1.1; g.add(top);
          const hook=torus(.05,.012,0x9e9e9e,10); hook.position.y=1.18; g.add(hook);
          for(let i=0;i<5;i++){ const a=i/5*Math.PI*2;
            const tube=cyl(.022,.022,.3+i*.05,col,8);
            tube.position.set(Math.cos(a)*.11,.9-i*.025,Math.sin(a)*.11); g.add(tube); }
          const disc=cyl(.09,.09,.02,0xfff3d0,12); disc.position.y=.62; g.add(disc);
          const post=cyl(.05,.06,1.1,0x8d6e63,10); post.position.set(0,.55,-.24); g.add(post);
          const arm=box(.3,.05,.05,0x8d6e63,.02); arm.position.set(-.12,1.12,-.24); g.add(arm);
        } },
      /* ---- ระดับ 2: เล่นทำนองสั้น ---- */
      { id:'ins-musicbox', name:'กล่องดนตรี', cat:'music', scope:'in', emoji:'🎁', colors:[0xf8bbd0,0x90caf9,0xfff59d],
        voice:'box', action:'music', music:2, tune:[0,2,4,2,0],
        build(g,col){
          const body=box(.34,.24,.28,col,.05); body.position.y=.13; g.add(body);
          const lid=box(.36,.05,.3,petShadeF(col,.82),.03); lid.position.set(0,.27,-.02); lid.rotation.x=-.35; g.add(lid);
          const key=cyl(.02,.02,.1,0xffd54f,8); key.rotation.z=Math.PI/2; key.position.set(.2,.1,0); g.add(key);
          const dancer=ball(.05,0xfff3d0,10); dancer.position.set(0,.34,0); g.add(dancer);
          const note=box(.04,.04,.01,0x7e57c2,.01); note.position.set(.1,.42,0); g.add(note);
        } },
      { id:'ins-ranat', name:'ระนาด', cat:'music', scope:'in', emoji:'🎼', fw:2, fd:1, colors:WOOD,
        voice:'xylo', action:'music', music:2, tune:[0,1,2,3,4,5,6],
        build(g,col){
          /* ⚠ ของเดิมลูกระนาดกว้าง .09 เรียงห่าง .11 (เหลือร่องแค่ .02) และสีเดียวกันหมด
             ⇒ ที่ระยะกล้อง iso เห็นเป็นแผ่นเหลืองแผ่นเดียว ไม่ใช่ระนาด (ผู้ใช้แจ้ง 2026-08-20)
             ⇒ ลดความกว้างลูก + ถ่างร่อง + ยกให้ลอยเหนือรางบนเชือก 2 เส้น + ไม้ตีวางบนลูกระนาด */
          const boat=box(1.1,.26,.42,col,.1); boat.position.y=.24; g.add(boat);
          [-1,1].forEach(s=>{ const leg=box(.13,.24,.32,petShadeF(col,.82),.04); leg.position.set(s*.44,.12,0); g.add(leg); });
          [-1,1].forEach(s=>{ const cord=box(.94,.02,.02,petShadeF(col,.6)); cord.position.set(0,.38,s*.11); g.add(cord); });
          /* ⚠ ลูกระนาดสีเดียวกันหมด + ร่องแคบ ⇒ ที่ระยะกล้อง iso เห็นเป็นแผ่นเหลืองแผ่นเดียว
             (วัสดุ toon ไม่มีเส้นขอบให้แยกชิ้น) ⇒ **สลับ 2 เฉดทีละลูก** ถึงจะนับลูกออก */
          for(let i=0;i<9;i++){ const w=.3-i*.02;
            const bar=box(.066,.04,w,i%2 ? 0xf0a92e : 0xffd54f,.012);
            bar.position.set(-.4+i*.1,.435,0); g.add(bar); }
          [-1,1].forEach(s=>{ const mal=cyl(.011,.011,.22,0xfff3d0,6);
            mal.rotation.set(0,0,Math.PI/2); mal.position.set(s*.2,.45,.24); g.add(mal);
            const hd=ball(.032,0xef5350,8); hd.position.set(s*.2+s*.12,.45,.24); g.add(hd); });
        } },
      { id:'ins-flute', name:'ขลุ่ย', cat:'music', scope:'in', emoji:'🪈', colors:WOOD,
        voice:'flute', action:'music', music:2, tune:[4,5,6,7,6,4],
        build(g,col){
          const stand=cyl(.14,.16,.05,petShadeF(col,.75),14); stand.position.y=.025; g.add(stand);
          const post=cyl(.03,.035,.5,petShadeF(col,.8),8); post.position.y=.26; g.add(post);
          const tube=cyl(.045,.045,.66,col,12); tube.rotation.z=.35; tube.position.set(0,.6,0); g.add(tube);
          /* 🕳 รูขลุ่ยต้องเรียงไป "ตามแนวท่อ" ที่เอียง .35 rad — ของเดิมเรียงสวนทาง
             (x เพิ่มขึ้นตาม i ทั้งที่แกนท่อ x ลดลง) ⇒ รูลอยอยู่นอกตัวขลุ่ยเป็นแถวเฉียงคนละทาง
             (ผู้ใช้แจ้ง 2026-08-19) · คำนวณจากแกนจริง: จุดบนแกน = กลางท่อ + t·(-sin, cos) */
          const TILT=.35, SN=Math.sin(TILT), CS=Math.cos(TILT);
          for(let i=0;i<5;i++){ const t=-.22+i*.11;
            const h=cyl(.012,.012,.02,0x4a3a2a,8); h.rotation.x=Math.PI/2; h.rotation.y=-TILT;
            h.position.set(-SN*t,.6+CS*t,.042); g.add(h); }
        } },
      /* ---- ระดับ 3: เปิดหน้าเล่นเต็ม (แบบ "เปียโนของหนู") ---- */
      { id:'ins-keyboard', name:'คีย์บอร์ด', cat:'music', scope:'in', emoji:'🎛️', fw:2, fd:1, colors:[0x455a64,0x37474f],
        voice:'keys', action:'music', music:3, tune:[7,4,2,0],
        build(g,col){
          const body=box(1.2,.14,.42,col,.04); body.position.y=.7; g.add(body);
          for(let i=0;i<12;i++){ const k=box(.085,.04,.26,0xfffdf7,.01); k.position.set(-.52+i*.095,.78,.06); g.add(k); }
          for(let i=0;i<7;i++){ if(i===2||i===6) continue; const k=box(.05,.05,.16,0x2b2b2b,.01);
            k.position.set(-.47+i*.095,.82,-.02); g.add(k); }
          const panel=box(1.2,.06,.1,petShadeF(col,1.3),.02); panel.position.set(0,.78,-.2); g.add(panel);
          [-1,1].forEach(s=>{ const leg=cyl(.03,.03,.7,0x9e9e9e,8); leg.position.set(s*.5,.35,0); g.add(leg); });
        } },
      { id:'ins-guitar', name:'กีตาร์', cat:'music', scope:'in', emoji:'🎸', colors:WOOD,
        voice:'pluck', action:'music', music:3, tune:[0,4,7],
        build(g,col){
          const b1=ball(.24,col,16); b1.scale.set(1,1,.34); b1.position.y=.34; g.add(b1);
          const b2=ball(.19,col,16); b2.scale.set(1,1,.34); b2.position.y=.58; g.add(b2);
          const hole=cyl(.075,.075,.03,0x4a3a2a,14); hole.rotation.x=Math.PI/2; hole.position.set(0,.42,.09); g.add(hole);
          const neck=box(.09,.6,.06,petShadeF(col,.75),.02); neck.position.y=.98; g.add(neck);
          const head=box(.12,.16,.05,petShadeF(col,.7),.02); head.position.y=1.34; g.add(head);
          for(let i=0;i<4;i++){ const st=cyl(.004,.004,1,0xfff3d0,4);
            st.position.set(-.03+i*.02,.82,.05); g.add(st); }
          const stand=cyl(.16,.18,.04,0x546e7a,14); stand.position.y=.02; g.add(stand);
        } },
      { id:'ins-ukulele', name:'อูคูเลเล่', cat:'music', scope:'in', emoji:'🪕', colors:[0xd7a86e,0xef9a9a,0x90caf9],
        voice:'uke', action:'music', music:3, tune:[4,7,9],
        build(g,col){
          const b1=ball(.17,col,14); b1.scale.set(1,1,.34); b1.position.y=.26; g.add(b1);
          const b2=ball(.13,col,14); b2.scale.set(1,1,.34); b2.position.y=.42; g.add(b2);
          const hole=cyl(.05,.05,.03,0x4a3a2a,12); hole.rotation.x=Math.PI/2; hole.position.set(0,.31,.06); g.add(hole);
          const neck=box(.07,.4,.05,petShadeF(col,.78),.02); neck.position.y=.68; g.add(neck);
          const head=box(.09,.12,.04,petShadeF(col,.7),.02); head.position.y=.92; g.add(head);
          const stand=cyl(.13,.15,.04,0x8d6e63,12); stand.position.y=.02; g.add(stand);
        } },

      /* ============ 🎃 เทศกาลฮาโลวีน (ข้อ 58 · ผู้ใช้อนุมัติ 2026-09-18) ============
         ⚠ **อยู่ไฟล์หลักถาวรโดยตั้งใจ** — เด็กที่ซื้อไปแล้วต้องวาง/เห็นของได้ตลอดไป แม้เทศกาลจบ
           ร้านขายเฉพาะตอนเทศกาลเปิด (`ev:'halloween'` + HouseEvent.shows ใน js/house-shop.js)
         🔒 id ขึ้นต้น `hw-` ทั้งชุด · **ห้ามเปลี่ยน/ลบ id** (สิทธิ์ที่เด็กซื้อผูกกับ id)
         🔒 ธีมเด็ก 5 ขวบ: ฟักทองยิ้ม ผีตากลม ไม่มีอะไรน่ากลัว
         💡 ของที่ "เรืองแสง" ใช้วัสดุไม่รับแสง (glow) **ไม่ใส่ PointLight** — iPad คอขวดที่งานต่อพิกเซล */
      { id:'hw-jack-lantern', ev:'halloween', name:'โคมฟักทองยิ้ม', cat:'decorout', scope:'out', emoji:'🎃',
        colors:[0xf08a24,0xf4b43c,0x9c6ad6], action:'bounce',
        build(g,col){ jackO(g, col, .36, 0); } },
      { id:'hw-pumpkin-pile', ev:'halloween', name:'กองฟักทอง', cat:'garden', scope:'out', emoji:'🎃',
        colors:[0xf08a24,0xe8a23a,0xf2d06b], action:'bounce',
        build(g,col){
          [[-.2,.12,.26],[.22,.08,.22],[0,-.2,.2]].forEach(([x,z,r],i)=>{ pumpkin(g, i ? shade(col, .92+i*.06) : col, r, x, 0, z); });
          pumpkin(g, shade(col,1.08), .17, .02, .32, .02);
        } },
      { id:'hw-cauldron', ev:'halloween', name:'หม้อแม่มดน้อย', cat:'decorout', scope:'out', emoji:'🫕',
        colors:[0x4a4458,0x5d6b7a,0x6b4a8a], action:'bounce',
        build(g,col){
          const pot=ball(.34,col,16); pot.scale.set(1,.82,1); pot.position.y=.34; g.add(pot);
          const rim=torus(.27,.045,shade(col,1.25),18); rim.rotation.x=Math.PI/2; rim.position.y=.58; g.add(rim);
          const soup=cyl(.25,.25,.03,0x9be26b,16); soup.position.y=.59; g.add(soup);
          [[-.08,.03],[.1,-.05],[0,.1]].forEach(([x,z],i)=>{ const b=ball(.05+i*.012,0xc6f59a,8); b.position.set(x,.63,z); g.add(b); });
          [-1,0,1].forEach(i=>{ const L=cyl(.035,.035,.14,shade(col,.8),6); L.position.set(i*.2,.07,i?-.1:.2); g.add(L); });
        } },
      { id:'hw-scarecrow', ev:'halloween', name:'หุ่นไล่กาใส่หมวกแม่มด', cat:'garden', scope:'out', emoji:'🧙',
        colors:[0x7a4fb0,0x2f7a5a,0xd9582b], action:'bounce',
        build(g,col){
          const pole=cyl(.05,.05,1.3,0x8d6e4a,8); pole.position.y=.65; g.add(pole);
          const arm=box(1.0,.07,.07,0x8d6e4a,.02); arm.position.y=1.05; g.add(arm);
          const shirt=box(.5,.46,.26,0xe8a23a,.06); shirt.position.y=.95; g.add(shirt);
          pumpkin(g, 0xf08a24, .2, 0, 1.2, 0);
          face(g, 1.36, .2, .19);
          const brim=cyl(.3,.3,.03,col,16); brim.position.y=1.5; g.add(brim);
          const tip=cone(.17,.44,col,12); tip.position.y=1.73; tip.rotation.z=.18; g.add(tip);
          const band=cyl(.175,.175,.05,0xffd54f,14); band.position.y=1.54; g.add(band);
        } },
      { id:'hw-ghost-plush', ev:'halloween', name:'ตุ๊กตาผีน้อย', cat:'decor', scope:'in', emoji:'👻',
        colors:[0xf7f3ff,0xd9ccff,0xcdeeff], action:'bounce',
        build(g,col){ ghost(g, col, .3, 0); } },
      { id:'hw-haunt-sign', ev:'halloween', name:'ป้ายบ้านผีน้อย', cat:'decorout', scope:'out', emoji:'🪧',
        colors:[0x8d6e4a,0x6b4a8a,0x3f5a4a],
        build(g,col){
          const post=cyl(.05,.05,.9,shade(col,.85),8); post.position.y=.45; g.add(post);
          const board=box(.72,.4,.06,col,.04); board.position.y=.82; board.rotation.z=.06; g.add(board);
          ghost(g, 0xf7f3ff, .12, .9, .1, -.16);
          pumpkin(g, 0xf08a24, .09, .2, .74, .06);
          const bat=box(.18,.05,.02,0x3b3348,.01); bat.position.set(.18,.94,.04); g.add(bat);
        } },
      { id:'hw-candy-table', ev:'halloween', name:'โต๊ะขนมฮาโลวีน', cat:'table', scope:'in', emoji:'🍬',
        colors:[0x9c6ad6,0xf08a24,0x4a4458],
        build(g,col){
          const top=box(.9,.08,.7,col,.03); top.position.y=.62; g.add(top);
          const cloth=box(.94,.14,.74,0xffd54f,.02); cloth.position.y=.55; g.add(cloth);
          [[-.38,-.28],[.38,-.28],[-.38,.28],[.38,.28]].forEach(([x,z])=>{ const L=cyl(.04,.04,.52,shade(col,.8),8); L.position.set(x,.26,z); g.add(L); });
          pumpkin(g, 0xf08a24, .12, -.22, .66, 0);
          const bowl=cyl(.15,.1,.1,0xfbf7f0,14); bowl.position.set(.18,.71,0); g.add(bowl);
          [0xff6b9a,0x7ec4f5,0xffd54f,0x9ee29a].forEach((c,i)=>{ const cd=ball(.04,c,8); cd.position.set(.12+(i%2)*.1,.78,-.05+(i>>1)*.1); g.add(cd); });
        } },
      { id:'hw-bat-garland', ev:'halloween', name:'ซุ้มค้างคาวน้อย', cat:'decor', scope:'in', emoji:'🦇',
        colors:[0x6b4a8a,0x3b3348,0xf08a24],
        build(g,col){
          [-1,1].forEach(s=>{ const P=cyl(.035,.035,1.3,0x8d6e4a,8); P.position.set(s*.42,.65,0); g.add(P);
            const b=cyl(.08,.1,.05,0x8d6e4a,10); b.position.set(s*.42,.025,0); g.add(b); });
          const rope=box(.86,.02,.02,0x5d4037,.005); rope.position.y=1.26; g.add(rope);
          [-.28,0,.28].forEach((x,i)=>{ batShape(g, i===1 ? col : shade(col,1.15), x, 1.12 - (i===1 ? .06 : 0)); });
        } },
      { id:'hw-paper-lantern', ev:'halloween', stack:true, name:'โคมกระดาษฟักทอง', cat:'decor', scope:'in', emoji:'🏮',
        colors:[0xf08a24,0x9c6ad6,0x7ec4f5], action:'bounce',
        build(g,col){
          const L=ball(.17,col,14); L.material=glow(col); L.scale.set(1,.85,1); L.position.y=.2; g.add(L);
          [-1,1].forEach(s=>{ const c=cyl(.07,.07,.03,0x4a4458,10); c.position.y=.2+s*.15; g.add(c); });
          const eye=box(.04,.04,.01,0x4a3020,.005); [-1,1].forEach(s=>{ const e=eye.clone(); e.position.set(.05*s,.23,.145); g.add(e); });
          const base=cyl(.08,.1,.03,0x4a4458,10); base.position.y=.015; g.add(base);
        } },
      { id:'hw-pumpkin-bench', ev:'halloween', name:'ม้านั่งฟักทอง', cat:'seatout', scope:'out', emoji:'🎃', fw:2, fd:1,
        colors:[0xf08a24,0xe8a23a,0x9c6ad6], action:'sit', sit:{sy:.5},
        build(g,col){
          /* ขาเป็นฟักทอง 2 ลูก · พนักพิงเป็นโคมฟักทองยิ้มกลางม้านั่ง */
          [-1,1].forEach(s=>{ pumpkin(g, col, .24, s*.52, 0, 0); });
          const seat=box(1.5,.12,.5,0x8d6e4a,.04); seat.position.y=.42; g.add(seat);
          jackO(g, col, .2, .48, 0, -.12);
        } },

      /* ---- 🍬 ของแลกด้วยท็อฟฟี่ (ข้อ 58.12) — **ไม่มีขายด้วยเหรียญ** (`noShop`) แลกได้ที่แม่มดใจดีช่วงเทศกาล ----
         ราคาเป็นท็อฟฟี่อยู่ที่ `toffee` บนตัวชิ้น (ไฟล์เทศกาลเลือกว่าจะเปิดแลกชิ้นไหน) · แลกแล้วเป็นของเด็กถาวร */
      { id:'hw-candy-house', ev:'halloween', noShop:true, toffee:120, name:'บ้านขนมหวาน', cat:'decorout', scope:'out', emoji:'🍭',
        colors:[0xf6c28b,0xf3a6c8,0xc9b0f0], action:'bounce',
        build(g,col){
          const wall=box(.72,.5,.6,col,.06); wall.position.y=.25; g.add(wall);
          [-1,1].forEach(s=>{ const rf=box(.46,.07,.72,0xfff3f7,.03); rf.position.set(s*.2,.62,0); rf.rotation.z=-s*.62; g.add(rf);
            const ic=box(.46,.04,.74,0xff8fb3,.02); ic.position.set(s*.21,.6,0); ic.rotation.z=-s*.62; g.add(ic); });
          const door=box(.18,.26,.03,0x8d5a3a,.04); door.position.set(0,.14,.31); g.add(door);
          [-1,1].forEach(s=>{ const w=box(.14,.12,.02,0xfff1a8,.03); w.material=glow(0xfff1a8); w.position.set(s*.22,.32,.31); g.add(w); });
          [[.3,.08,.33,0xff6b9a],[-.3,.1,.33,0x7ec4f5],[.34,.38,.33,0x9ee29a],[-.34,.4,.33,0xffd54f]].forEach(([x,y,z,c])=>{
            const cd=ball(.045,c,8); cd.position.set(x,y,z); g.add(cd); });
          const lp=cyl(.012,.012,.36,0xfff3dc,6); lp.position.set(.46,.18,.2); g.add(lp);
          const lh=cyl(.09,.09,.03,0xff6b9a,14); lh.rotation.x=Math.PI/2; lh.position.set(.46,.38,.2); g.add(lh);
        } },
      { id:'hw-ghost-lamp', ev:'halloween', noShop:true, toffee:50, stack:true, name:'โคมผีน้อยเรืองแสง', cat:'decor', scope:'in', emoji:'👻',
        colors:[0xf2f0ff,0xd9ccff,0xcdeeff], action:'bounce',
        build(g,col){
          const base=cyl(.1,.12,.05,0x6b4a8a,12); base.position.y=.025; g.add(base);
          const b=ball(.12,col,12); b.material=glow(col); b.scale.set(1,1.2,1); b.position.y=.2; g.add(b);
          const hem=cyl(.12,.13,.08,col,12); hem.material=glow(col); hem.position.y=.1; g.add(hem);
          [-1,1].forEach(s=>{ const e=ball(.018,0x3b3348,6); e.position.set(s*.04,.23,.11); g.add(e); });
        } },
      { id:'hw-pumpkin-coach', ev:'halloween', noShop:true, toffee:200, name:'รถม้าฟักทอง', cat:'decorout', scope:'out', emoji:'🎃', fw:2, fd:2,
        colors:[0xf08a24,0xf2b44c,0x9c6ad6], action:'sit', sit:{sy:.5},
        build(g,col){
          const body=ball(.62,col,16); body.scale.set(1,.8,.9); body.position.y=.72; g.add(body);
          [-1,0,1].forEach(i=>{ const rib=torus(.5,.03,shade(col,.8),20); rib.rotation.y=i*.5; rib.scale.set(1.18,.96,1.08); rib.position.y=.72; g.add(rib); });
          const seat=box(.5,.08,.34,0x8a5bb0,.03); seat.position.set(0,.48,.4); g.add(seat);
          const win=cyl(.2,.2,.03,0xfff1a8,16); win.material=glow(0xfff1a8); win.rotation.x=Math.PI/2; win.position.set(0,.82,.55); g.add(win);
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{
            /* ล้อชิดตัวรถ (เดิมยื่นห่างจนดูลอยแยกจากตัว — เห็นจากภาพจริง) */
            const wh=torus(.2,.04,0x6b4a8a,16); wh.rotation.y=Math.PI/2; wh.position.set(sx*.5,.22,sz*.42); g.add(wh);
            const hub=ball(.06,0xffd54f,8); hub.position.set(sx*.5,.22,sz*.42); g.add(hub); });
          const st=cyl(.04,.06,.18,0x5b8a3a,6); st.position.y=1.28; st.rotation.z=.3; g.add(st);
          const lf=ball(.1,0x6f9c4e,8); lf.scale.set(1.6,.3,1); lf.position.set(.12,1.3,0); g.add(lf);
        } },
      { id:'hw-cat-plush', ev:'halloween', noShop:true, toffee:70, name:'ตุ๊กตาแมวดำหมวกแม่มด', cat:'decor', scope:'in', emoji:'🐈‍⬛',
        colors:[0x2d2833,0x4a4458,0x6b5a8a], action:'bounce',
        build(g,col){
          const body=ball(.2,col,12); body.scale.set(1,1.05,.9); body.position.y=.2; g.add(body);
          const head=ball(.16,col,12); head.position.y=.48; g.add(head);
          [-1,1].forEach(s=>{ const ear=cone(.06,.12,col,4); ear.position.set(s*.1,.62,0); ear.rotation.z=-s*.3; g.add(ear);
            const e=ball(.03,0xffd54f,8); e.material=glow(0xffd54f); e.position.set(s*.06,.5,.14); g.add(e); });
          const tail=cyl(.03,.03,.3,col,6); tail.position.set(.18,.24,-.12); tail.rotation.z=-.6; g.add(tail);
          const brim=cyl(.2,.2,.02,0x6b4a8a,14); brim.position.y=.62; g.add(brim);
          const hat=cone(.11,.24,0x6b4a8a,12); hat.position.y=.75; hat.rotation.z=.2; g.add(hat);
        } },
      { id:'hw-moon-swing', ev:'halloween', noShop:true, toffee:160, name:'ชิงช้าพระจันทร์', cat:'decorout', scope:'out', emoji:'🌙', fw:2, fd:1,
        colors:[0x6b4a8a,0x3b3348,0x8d6e4a], action:'sit', sit:{sy:.52},
        build(g,col){
          [-1,1].forEach(s=>{ const P=cyl(.05,.05,1.9,col,8); P.position.set(s*.75,.95,0); g.add(P); });
          const top=cyl(.05,.05,1.6,col,8); top.rotation.z=Math.PI/2; top.position.y=1.88; g.add(top);
          [-1,1].forEach(s=>{ const r=cyl(.015,.015,1.3,0xfff3dc,6); r.position.set(s*.28,1.23,0); g.add(r); });
          /* ที่นั่งรูปพระจันทร์เสี้ยว (ส่วนโค้งของวงแหวน) */
          const moon=new k.THREE.Mesh(new k.THREE.TorusGeometry(.3,.08,8,18,Math.PI), mat(0xffe07a)); moon.rotation.x=Math.PI; moon.position.y=.62; g.add(moon);
          const seat=box(.62,.06,.22,0xffd54f,.03); seat.position.y=.54; g.add(seat);
          [[-.5,1.6],[.5,1.5],[0,1.7]].forEach(([x,y])=>{ const st=ball(.05,0xfff1a8,6); st.material=glow(0xfff1a8); st.position.set(x,y,.06); g.add(st); });
        } },

      /* ============ 🪷 เทศกาลลอยกระทง (ข้อ 59 · ผู้ใช้อนุมัติ 2026-10-25) ============
         ⚠ **อยู่ไฟล์หลักถาวรโดยตั้งใจ** (หลักเดียวกับของฮาโลวีน) · id ขึ้นต้น `lk-` · **ห้ามเปลี่ยน/ลบ id**
         ---- ของแลกด้วยดอกบัว (เงินเทศกาล) — `noShop` + ราคาดอกบัวอยู่ที่ `toffee` (ชื่อคีย์กลางของ "ราคาเงินเทศกาล") ---- */
      { id:'lk-lanna-lamp', ev:'loykrathong', noShop:true, toffee:70, name:'เสาโคมล้านนา', cat:'decorout', scope:'out', emoji:'🏮',
        colors:[0xe8473a,0xf2a03a,0xf4d35e], action:'bounce',
        build(g,col){
          const base=cyl(.2,.24,.06,0x8d5a3a,12); base.position.y=.03; g.add(base);
          const post=cyl(.035,.04,1.2,0x8d5a3a,8); post.position.y=.63; g.add(post);
          const arm=box(.42,.04,.04,0x8d5a3a,.01); arm.position.set(.18,1.22,0); g.add(arm);
          lanna(g, col, 1, .36, 1.2, 0);
        } },
      { id:'lk-elephant', ev:'loykrathong', noShop:true, toffee:60, name:'ตุ๊กตาช้างน้อย', cat:'decor', scope:'in', emoji:'🐘',
        colors:[0xb8c4d6,0xf2b8cf,0xc9b8ea], action:'bounce',
        build(g,col){
          const body=ball(.22,col,14); body.scale.set(1.15,.95,1); body.position.y=.24; g.add(body);
          [[-.12,-.1],[.12,-.1],[-.12,.1],[.12,.1]].forEach(([x,z])=>{ const L=cyl(.06,.065,.16,col,8); L.position.set(x,.08,z); g.add(L); });
          const head=ball(.16,col,12); head.position.set(0,.42,.14); g.add(head);
          [-1,1].forEach(s=>{
            const ear=ball(.12,shade(col,.92),10); ear.scale.set(.35,1,1); ear.position.set(s*.16,.44,.08); g.add(ear);
            const ein=ball(.08,0xffc4d6,8); ein.scale.set(.3,1,1); ein.position.set(s*.175,.44,.1); g.add(ein);
            const e=ball(.022,0x33261d,6); e.position.set(s*.06,.46,.28); g.add(e);
            const ch=ball(.025,0xffb3c7,6); ch.scale.z=.4; ch.position.set(s*.1,.39,.28); g.add(ch);
          });
          /* งวงม้วนขึ้น (3 ปล้อง) + ผ้าคลุมหลังลายทองแบบช้างงานบุญ */
          [[0,.36,.3,.05],[0,.3,.36,.042],[0,.3,.42,.036]].forEach(([x,y,z,r])=>{ const t=ball(r,col,8); t.position.set(x,y,z); g.add(t); });
          const cloth=box(.3,.04,.26,0xe8473a,.02); cloth.position.set(0,.45,-.04); g.add(cloth);
          const trim=box(.32,.03,.28,0xf4c542,.01); trim.position.set(0,.43,-.04); g.add(trim);
        } },
      { id:'lk-lotus-tub', ev:'loykrathong', noShop:true, toffee:50, name:'อ่างบัวเล็ก', cat:'garden', scope:'out', emoji:'🪷',
        colors:[0x6fa8c8,0xd98a5a,0x8fbf8a], action:'bounce',
        build(g,col){
          const tub=cyl(.32,.24,.34,col,16); tub.position.y=.17; g.add(tub);
          const rim=torus(.31,.035,shade(col,1.15),18); rim.rotation.x=Math.PI/2; rim.position.y=.34; g.add(rim);
          const water=cyl(.29,.29,.02,0x6cc3e8,16); water.position.y=.32; g.add(water);
          [[-.12,.08],[.13,-.06],[.02,-.16]].forEach(([x,z])=>{ const pad=cyl(.09,.09,.015,0x5fa64a,10); pad.position.set(x,.34,z); g.add(pad); });
          lotusFlower(g, 0xff9cc0, .09, -.02, .35, .06);
          lotusFlower(g, 0xfff3f6, .065, .14, .35, .1);
        } },
      /* ---- 🛶 กระทงที่ระลึก — **ได้จากกิจกรรมทำกระทงเท่านั้น** (ไม่มีขาย · ไม่มีแลก · `craft:true`) ----
         ประกอบ 4 ขั้นที่ซุ้มยายบัว: ฐาน 3 × ดอกไม้ 4 สี × ของประดับ 3 = **36 แบบ** (ขั้นธูปเทียนไม่มีตัวเลือก)
         ⇒ เด็กลอยแล้วได้ "แบบเดียวกับที่ทำ" เป็นของตกแต่งถาวร (ผู้ใช้สั่ง) · id = `lk-kt-<ฐาน>-<ดอก>-<ประดับ>`
         🔒 **ห้ามเพิ่ม/ลบตัวเลือกกลางลิสต์** — id ผูกกับของที่เด็กได้ไปแล้ว ต่อท้ายได้อย่างเดียว
         `rec.stage` (0-3) = พรีวิวระหว่างทำ: วาดถึงขั้นไหน (ไม่ส่ง = ครบทุกชิ้น)
         `rec.taps` = ขั้นปักธูปเทียนที่ยังแตะไม่ครบ {candle, incense} ⇒ วาดเท่าที่แตะแล้ว (แตะ 1 ขึ้น 1) */
      ...LK_KT_BASE.flatMap(b => LK_KT_FLOWER.flatMap(f => LK_KT_TOP.map(t => ({
        id:'lk-kt-' + b.id + '-' + f.id + '-' + t.id, ev:'loykrathong', noShop:true, craft:true, stack:true,
        kt:{b:b.id, f:f.id, t:t.id},
        name:'กระทง' + b.n + ' ดอก' + f.n + ' (' + t.n + ')', cat:'decor', scope:'in', emoji:'🌸',
        colors:[f.c], action:'bounce',
        build(g, col, k2, rec){ krathong(g, b, f, t, rec && rec.stage != null ? rec.stage : 9, rec && rec.taps); },
      })))),

      /* ============ 🎄 เทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 · ผู้ใช้อนุมัติ 2026-11-30) ============
         ⚠ **อยู่ไฟล์หลักถาวรโดยตั้งใจ** (หลักเดียวกับฮาโลวีน/ลอยกระทง) · id ขึ้นต้น `xm-` · **ห้ามเปลี่ยน/ลบ id**
         ---- ขายด้วยเหรียญช่วงเทศกาล ---- */
      { id:'xm-tree', ev:'xmas', leafy:true, leafyTall:true, name:'ต้นคริสต์มาส', cat:'decorout', scope:'out', emoji:'🎄',
        colors:[0x2f9e5b,0x3fae9a,0xf2f6fa], action:'bounce',
        build(g,col){ xmPine(g, col, 0, 0, 0, 1.15, {lights:12, balls:8, star:true}); xmGift(g, .26,.2,.26, 0xe23d3a,0xf4c542, .42,0,.36,.4); xmGift(g, .2,.16,.2, 0x4aa3df,0xffffff, -.38,0,.42,-.3); } },
      { id:'xm-tree-mini', ev:'xmas', leafy:true, stack:true, name:'ต้นคริสต์มาสตั้งโต๊ะ', cat:'decor', scope:'in', emoji:'🎄',
        colors:[0x2f9e5b,0xf2f6fa,0xc9a0e8], action:'bounce',
        build(g,col){ const pot=cyl(.12,.1,.12,0xe23d3a,10); pot.position.y=.06; g.add(pot); xmPine(g, col, 0, .1, 0, .5, {lights:6, balls:4, star:true}); } },
      { id:'xm-gifts', ev:'xmas', name:'กองกล่องของขวัญ', cat:'decor', scope:'in', emoji:'🎁',
        colors:[0xe23d3a,0x4aa3df,0x45b66f], action:'bounce',
        build(g,col){ xmGift(g,.36,.3,.36,col,0xf4c542,-.08,0,-.06,.3); xmGift(g,.26,.22,.26,0xb47fe2,0xffffff,.22,0,.16,-.4); xmGift(g,.22,.18,.22,0xf4c542,0xe23d3a,-.06,.3,-.04,.8); } },
      { id:'xm-snowglobe', ev:'xmas', stack:true, name:'ลูกแก้วหิมะ', cat:'decor', scope:'in', emoji:'🔮',
        colors:[0x8d5a3a,0xc0392b,0x4a6fa8], action:'bounce',
        build(g,col){
          const base=cyl(.16,.19,.1,col,14); base.position.y=.05; g.add(base);
          const band=cyl(.165,.165,.025,0xf4c542,14); band.position.y=.09; g.add(band);
          const inner=new k.THREE.Group(); g.add(inner);
          xmSnowman(inner, 0, .1, 0, .28, {hat:'top', scarf:0xe23d3a, nose:true});
          xmPine(inner, 0x2f9e5b, -.08, .1, -.06, .18, {});
          const dome=new k.THREE.Mesh(new k.THREE.SphereGeometry(.17,16,12), glassMat(0xdff3ff,.28)); dome.position.y=.24; g.add(dome);
        } },
      { id:'xm-nutcracker', ev:'xmas', name:'ทหารนัทแครกเกอร์', cat:'decor', scope:'in', emoji:'💂',
        colors:[0xe23d3a,0x2f6fd0,0x2f9e5b], action:'bounce',
        build(g,col){
          [-1,1].forEach(s=>{ const L=cyl(.05,.05,.3,0xffffff,8); L.position.set(s*.07,.15,0); g.add(L); const B=box(.1,.07,.14,0x2f2f38,.02); B.position.set(s*.07,.035,.02); g.add(B); });
          const body=box(.26,.32,.18,col,.06); body.position.y=.45; g.add(body);
          const belt=box(.27,.04,.19,0xffffff,.01); belt.position.y=.34; g.add(belt);
          [.5,.42].forEach(y=>{ const bt=ball(.018,0xf4c542,6); bt.position.set(0,y,.095); g.add(bt); });
          [-1,1].forEach(s=>{ const A=cyl(.04,.04,.28,col,6); A.position.set(s*.16,.46,0); g.add(A); const H=ball(.045,0xf7d3ae,6); H.position.set(s*.16,.31,0); g.add(H); });
          const head=ball(.13,0xf7d3ae,12); head.position.y=.7; g.add(head);
          [-1,1].forEach(s=>{ const e=ball(.018,0x2f2f38,6); e.position.set(s*.045,.72,.12); g.add(e); const c=ball(.025,0xff9aa8,6); c.scale.z=.4; c.position.set(s*.075,.67,.11); g.add(c); });
          const bd=ball(.09,0xffffff,8); bd.scale.set(1.2,.6,.7); bd.position.set(0,.62,.09); g.add(bd);
          const hat=cyl(.13,.13,.24,0x2f2f38,12); hat.position.y=.9; g.add(hat);
          const hb=cyl(.135,.135,.04,0xf4c542,12); hb.position.y=.8; g.add(hb);
          const pl=ball(.05,0xe23d3a,6); pl.position.set(0,1.04,.04); g.add(pl);
        } },
      { id:'xm-cane-pole', ev:'xmas', name:'เสาแคนดี้เคน', cat:'decorout', scope:'out', emoji:'🍬',
        colors:[0xe23d3a,0x45b66f,0x4aa3df], action:'bounce',
        build(g,col){ xmCane(g, col, -.1, 0, 0, 1.25, 0); xmCane(g, col, .16, 0, .12, .85, Math.PI); } },
      { id:'xm-light-arch', ev:'xmas', name:'ซุ้มไฟวิบวับ', cat:'decorout', scope:'out', emoji:'✨',
        colors:[0xffffff,0x2f9e5b,0xe23d3a], action:'bounce',
        build(g,col){
          [-1,1].forEach(s=>{ const P=cyl(.04,.05,1.5,col,8); P.position.set(s*.42,.75,0); g.add(P); });
          const arc=new k.THREE.Mesh(new k.THREE.TorusGeometry(.42,.04,6,16,Math.PI), mat(col)); arc.position.y=1.5; g.add(arc);
          const LC=[0xff5a5a,0xffd23f,0x5ad1ff,0x7ee36b,0xff8fd8];
          for(let i=0;i<11;i++){ const a=i/10*Math.PI; const b=ball(.04,LC[i%5],6); b.material=glow(LC[i%5]); b.position.set(Math.cos(a)*.42,1.5+Math.sin(a)*.42,.03); g.add(b); }
          [-1,1].forEach(s=>{ for(let i=0;i<5;i++){ const b=ball(.035,LC[(i+s+5)%5],6); b.material=glow(LC[(i+s+5)%5]); b.position.set(s*.42+.04*s,.3+i*.27,.03); g.add(b); } });
          xmStar(g, 0, 1.98, 0, .1);
        } },
      { id:'xm-ny-sign', ev:'xmas', name:'ป้ายสวัสดีปีใหม่', cat:'decorout', scope:'out', emoji:'🎊',
        colors:[0xf4c542,0xe23d3a,0x4aa3df], action:'bounce',
        build(g,col){
          [-1,1].forEach(s=>{ const P=cyl(.03,.03,.9,0x8d5a3a,6); P.position.set(s*.34,.45,0); g.add(P); });
          const board=box(.8,.36,.05,0xfff6dc,.04); board.position.y=.86; g.add(board);
          const rim=box(.84,.4,.03,col,.04); rim.position.set(0,.86,-.02); g.add(rim);
          /* ดาวกระพริบ + ตัวอักษรภาพแบบเรียบง่าย: พลุ 3 ดอก (อ่านออกโดยไม่ต้องรู้หนังสือ) */
          [[-.24,0xe23d3a],[0,0x4aa3df],[.24,0x45b66f]].forEach(([x,c])=>{ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const r=box(.1,.018,.012,c,.004); r.position.set(x+Math.cos(a)*.06,.86+Math.sin(a)*.06,.03); r.rotation.z=a; g.add(r);} const d=ball(.025,0xffd23f,6); d.material=glow(0xffd23f); d.position.set(x,.86,.04); g.add(d); });
          [[-.42,1.12,0xe23d3a],[.44,1.16,0xf4c542],[.38,1.04,0x4aa3df]].forEach(([x,y,c])=>{ const bl=ball(.09,c,10); bl.scale.y=1.15; bl.position.set(x,y,0); g.add(bl); const st=cyl(.005,.005,.3,0xdddddd,4); st.position.set(x,y-.22,0); g.add(st); });
        } },
      { id:'xm-sled', ev:'xmas', name:'เลื่อนหิมะไม้', cat:'decorout', scope:'out', emoji:'🛷',
        colors:[0xc0392b,0x8d5a3a,0x4aa3df], action:'bounce',
        build(g,col){
          [-.12,.0,.12].forEach(z=>{ const sl=box(.7,.04,.1,col,.02); sl.position.set(0,.2,z); g.add(sl); });
          [-1,1].forEach(s=>{ const rn=box(.8,.03,.035,0x9aa3ad,.01); rn.position.set(0,.03,s*.18); g.add(rn);
            const cu=new k.THREE.Mesh(new k.THREE.TorusGeometry(.08,.017,5,8,Math.PI), mat(0x9aa3ad)); cu.rotation.z=-Math.PI/2; cu.position.set(.4,.11,s*.18); g.add(cu);
            [-.22,.18].forEach(x=>{ const st=cyl(.015,.015,.16,0x9aa3ad,5); st.position.set(x,.11,s*.18); g.add(st); }); });
          const rope=torus(.08,.012,0xd9b27c,8); rope.position.set(.45,.2,0); g.add(rope);
        } },
      /* ---- ของแลกด้วยแคนดี้เคน (เงินเทศกาล) — `noShop` + ราคาอยู่ที่ `toffee` (ชื่อคีย์กลางของ "ราคาเงินเทศกาล") ---- */
      { id:'xm-sleigh', ev:'xmas', noShop:true, toffee:200, name:'เลื่อนซานต้า', cat:'decorout', scope:'out', emoji:'🛷',
        colors:[0xe23d3a,0x2f9e5b,0x4aa3df], action:'bounce',
        build(g,col){ xmSleigh(g, col, .8); } },
      { id:'xm-gingerbread', ev:'xmas', noShop:true, toffee:150, name:'บ้านขนมปังขิง', cat:'decorout', scope:'out', emoji:'🏠',
        colors:[0xb8733a,0xc98a4e,0xa86a3a], action:'bounce',
        build(g,col){
          const wall=box(.8,.55,.6,col,.05); wall.position.y=.28; g.add(wall);
          [-1,1].forEach(s=>{ const rf=box(.5,.06,.72,0xffffff,.03); rf.position.set(s*.2,.7,0); rf.rotation.z=-s*.62; g.add(rf);
            const rf2=box(.46,.04,.7,col,.02); rf2.position.set(s*.2,.66,0); rf2.rotation.z=-s*.62; g.add(rf2); });
          const door=box(.18,.28,.02,0x8a5226,.05); door.position.set(0,.14,.305); g.add(door);
          [-1,1].forEach(s=>{ const w=box(.14,.14,.02,0xffe39a,.03); w.position.set(s*.25,.34,.305); g.add(w);
            const wf=box(.16,.02,.025,0xffffff,.01); wf.position.set(s*.25,.42,.31); g.add(wf); });
          const LC=[0xe23d3a,0x45b66f,0x4aa3df,0xf4c542,0xff8fd8];
          for(let i=0;i<8;i++){ const c=ball(.04,LC[i%5],6); c.position.set(-.34+i*.1,.03,.32); g.add(c); }
          for(let i=0;i<5;i++){ const c=ball(.035,LC[(i+2)%5],6); c.position.set(-.2+i*.1,.88-(Math.abs(i-2))*.06,.0); g.add(c); }
          xmCane(g, 0xe23d3a, .3, 0, .36, .45, Math.PI); xmCane(g, 0xe23d3a, -.3, 0, .36, .45, 0);
        } },
      { id:'xm-reindeer-lamp', ev:'xmas', noShop:true, toffee:90, name:'ตุ๊กตากวางเรืองแสง', cat:'decorout', scope:'out', emoji:'🦌',
        colors:[0xfff2c8,0xcfe8ff,0xffd0e4], action:'bounce',
        build(g,col){
          const m=glow(col); const L=0xc9a26b;
          const body=box(.22,.2,.42,col,.08); body.material=m; body.position.y=.42; g.add(body);
          [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>{ const l=cyl(.03,.03,.32,col,6); l.material=m; l.position.set(x*.07,.16,z*.14); g.add(l); });
          const nk=box(.1,.24,.1,col,.03); nk.material=m; nk.position.set(0,.58,.16); nk.rotation.x=.3; g.add(nk);
          const hd=box(.16,.14,.18,col,.05); hd.material=m; hd.position.set(0,.74,.24); g.add(hd);
          const no=ball(.035,0xff4a4a,6); no.material=glow(0xff4a4a); no.position.set(0,.72,.34); g.add(no);
          [-1,1].forEach(s=>{ const a=cyl(.014,.016,.2,L,5); a.position.set(s*.05,.9,.2); a.rotation.z=-s*.35; g.add(a); const b=cyl(.012,.012,.1,L,5); b.position.set(s*.09,.93,.2); b.rotation.z=-s*1.1; g.add(b); });
          const base=cyl(.22,.24,.04,0x6b7680,12); base.position.y=.02; g.add(base);
        } },
      /* ---- 🎁 ได้จากปฏิทินของขวัญรายวันของซานต้าเท่านั้น (`gift:true` · ไม่มีขาย ไม่มีแลก · ยังไม่ได้ = ไม่โชว์) ---- */
      { id:'xm-stocking', ev:'xmas', noShop:true, gift:true, name:'ถุงเท้าคริสต์มาส', cat:'decor', scope:'in', emoji:'🧦',
        colors:[0xe23d3a,0x2f9e5b,0x4aa3df], action:'bounce',
        build(g,col){
          const st=cyl(.025,.03,.7,0x8d5a3a,6); st.position.y=.35; g.add(st);
          const arm=box(.34,.03,.03,0x8d5a3a,.01); arm.position.set(.12,.7,0); g.add(arm);
          const leg=box(.16,.26,.08,col,.05); leg.position.set(.22,.5,0); g.add(leg);
          const foot=box(.2,.1,.08,col,.04); foot.position.set(.28,.36,0); g.add(foot);
          const cuff=box(.18,.07,.09,0xffffff,.03); cuff.position.set(.22,.64,0); g.add(cuff);
          xmGift(g,.07,.07,.07,0xf4c542,0xe23d3a,.2,.66,0,.3);
          const base=cyl(.14,.16,.04,0x8d5a3a,10); base.position.y=.02; g.add(base);
        } },
      { id:'xm-snowman-mini', ev:'xmas', noShop:true, gift:true, stack:true, name:'ตุ๊กตาหิมะจิ๋ว', cat:'decor', scope:'in', emoji:'⛄',
        colors:[0xe23d3a,0x4aa3df,0x45b66f], action:'bounce',
        build(g,col){ xmSnowman(g, 0, 0, 0, .55, {hat:'top', scarf:col, nose:true, smile:true, buttons:true, arms:true}); } },
      { id:'xm-star-lamp', ev:'xmas', noShop:true, gift:true, stack:true, name:'โคมดาวคริสต์มาส', cat:'decor', scope:'in', emoji:'⭐',
        /* ⚠ เดิม `light:true` + `action:'lamp'` (เอนจินไม่รู้จักทั้งคู่ — ไฟไปอยู่สูง 1 หน่วยเหนือโต๊ะ · เทสคลังแดง) ⇒ ใช้ชุดเดียวกับโคมไฟตั้งโต๊ะ */
        light:{y:.38, color:0xffe08a, dist:2.6, intensity:.7},
        colors:[0xffd23f,0xfff2c8,0xffb3d0], action:'toggle',
        build(g,col){
          const base=cyl(.12,.14,.05,0x8d5a3a,10); base.position.y=.025; g.add(base);
          const st=cyl(.015,.015,.22,0x8d5a3a,5); st.position.y=.15; g.add(st);
          xmStar(g, 0, .38, 0, .17, col);
        } },
      { id:'xm-penguin', ev:'xmas', noShop:true, gift:true, name:'ตุ๊กตาเพนกวินหมวกซานต้า', cat:'decor', scope:'in', emoji:'🐧',
        colors:[0x2f3a55,0x3b4f7a,0x4a4458], action:'bounce',
        build(g,col){
          const body=ball(.2,col,12); body.scale.set(1,1.15,.95); body.position.y=.23; g.add(body);
          const bel=ball(.15,0xffffff,12); bel.scale.set(1,1.1,.6); bel.position.set(0,.21,.09); g.add(bel);
          [-1,1].forEach(s=>{ const f=box(.08,.03,.12,0xffa53a,.02); f.position.set(s*.07,.015,.08); g.add(f);
            const w=ball(.07,col,8); w.scale.set(.35,1,.7); w.position.set(s*.2,.25,0); w.rotation.z=s*.3; g.add(w);
            const e=ball(.022,0x2f2f38,6); e.position.set(s*.055,.39,.15); g.add(e); const c=ball(.025,0xffa8c0,6); c.scale.z=.4; c.position.set(s*.09,.34,.14); g.add(c); });
          const bk=cone(.035,.07,0xffa53a,6); bk.rotation.x=Math.PI/2; bk.position.set(0,.35,.2); g.add(bk);
          const band=cyl(.17,.17,.05,0xffffff,12); band.position.y=.46; g.add(band);
          const hat=cone(.16,.22,0xe23d3a,12); hat.position.set(.02,.58,0); hat.rotation.z=-.35; g.add(hat);
          const pp=ball(.035,0xffffff,6); pp.position.set(.1,.67,0); g.add(pp);
        } },
      /* ---- ⛄ ตุ๊กตาหิมะของหนู (ปั้นได้ตัวเดียว · ข้อ 60) ----
         ได้จากน้องหิมะ · ของแต่งได้จากเควสต์วันละ 1-2 ชิ้น · หน้าตาอ่านจาก house save `snowman.wear`
         (ส่งเข้ามาทาง `k2.houseData()`) ⇒ แต่งใหม่แล้วสั่งวาดของตกแต่งใหม่ทั้งชุดหนึ่งครั้ง
         🔒 ของแต่งที่ได้แล้วอยู่ถาวร (ผู้ใช้สั่ง: หน้าบ้าน เก็บได้ถาวร) · เพดาน 1 ตัว (`FURN_MAX`) */
      { id:'xm-snowman', ev:'xmas', noShop:true, gift:true, name:'ตุ๊กตาหิมะของหนู', cat:'decorout', scope:'out', emoji:'⛄',
        colors:[0xf6fbff], action:'bounce',
        build(g, col, k2){
          let w = {};
          try{ const d = k2 && k2.houseData ? k2.houseData() : null; w = (d && d.snowman && d.snowman.wear) || {}; }catch(e){}
          xmSnowman(g, 0, 0, 0, 1.25, xmWear(w));
        } },
    ];
    /* ⛄ ชิ้นส่วนตุ๊กตาหิมะทั้งหมด (ลำดับ = ลำดับที่ได้จากเควสต์ · **ต่อท้ายเท่านั้น** id ผูกกับ save ของเด็ก) */
    const XM_SNOW_PARTS = [
      {id:'nose.carrot',  slot:'nose',    name:'จมูกแครอท'},
      {id:'mouth.smile',  slot:'mouth',   name:'ปากยิ้มก้อนถ่าน'},
      {id:'arms.stick',   slot:'arms',    name:'แขนกิ่งไม้'},
      {id:'scarf.red',    slot:'scarf',   name:'ผ้าพันคอสีแดง'},
      {id:'hat.top',      slot:'hat',     name:'หมวกทรงสูง'},
      {id:'buttons.coal', slot:'buttons', name:'กระดุมก้อนถ่าน'},
      {id:'hat.santa',    slot:'hat',     name:'หมวกซานต้า'},
      {id:'scarf.blue',   slot:'scarf',   name:'ผ้าพันคอสีฟ้า'},
      {id:'arms.mitten',  slot:'arms',    name:'แขนใส่ถุงมือ'},
      {id:'eyes.button',  slot:'eyes',    name:'ตากระดุมสีฟ้า'},
      {id:'hat.beanie',   slot:'hat',     name:'หมวกไหมพรม'},
      {id:'hold.broom',   slot:'hold',    name:'ไม้กวาด'},
      {id:'scarf.green',  slot:'scarf',   name:'ผ้าพันคอสีเขียว'},
      {id:'buttons.red',  slot:'buttons', name:'กระดุมสีแดง'},
      {id:'hold.star',    slot:'hold',    name:'ไม้ดาววิเศษ'},
      {id:'scarf.stripe', slot:'scarf',   name:'ผ้าพันคอลายทาง'},
      {id:'hat.bucket',   slot:'hat',     name:'หมวกถังน้ำ'},
      {id:'hold.lantern', slot:'hold',    name:'โคมไฟ'},
      {id:'hat.crown',    slot:'hat',     name:'มงกุฎทอง'},
    ];
    /* wear (house save) → ตัวเลือกวาด · ชิ้นที่ไม่รู้จัก = ไม่วาด (ห้ามพัง) */
    function xmWear(w){
      const SC = {red:0xe23d3a, blue:0x4aa3df, green:0x2f9e5b, stripe:'stripe'};
      return {hat: w.hat || '', scarf: SC[w.scarf] || 0, nose: w.nose === 'carrot', smile: w.mouth === 'smile',
              arms: w.arms || '', buttons: w.buttons || '', eyes: w.eyes || '', hold: w.hold || ''};
    }
    /* ---------- helper ชุดคริสต์มาส (ใช้ร่วมหลายชิ้น) ---------- */
    function xmPine(g, col, x, y, z, s, o){
      o = o || {};
      const t = new T.Group(); t.position.set(x, y, z); t.scale.setScalar(s); g.add(t);
      const tr = cyl(.07, .09, .3, 0x8d5a3a, 6); tr.position.y = .15; t.add(tr);
      const TI = [[.5, .6, .3], [.4, .5, .62], [.28, .42, .9]];
      TI.forEach(([r, h, y0], i)=>{
        const c = cone(r, h, i % 2 ? shade(col, .85) : col, 10); c.position.y = y0 + h / 2; t.add(c);
        const rim = cyl(r * .82, r * 1.02, h * .12, 0xf6fbff, 10); rim.position.y = y0 + h * .06; t.add(rim);
      });
      const LC = [0xff5a5a, 0xffd23f, 0x5ad1ff, 0x7ee36b, 0xff8fd8];
      for(let i = 0; i < (o.lights | 0); i++){ const ti = TI[i % 3], f = .25 + ((i * 7) % 5) / 10, a = i * 2.4, r = ti[0] * (1 - f) + .02;
        const b = ball(.035, LC[i % 5], 6); b.material = glow(LC[i % 5]); b.position.set(Math.cos(a) * r, ti[2] + ti[1] * f, Math.sin(a) * r); t.add(b); }
      for(let i = 0; i < (o.balls | 0); i++){ const ti = TI[(i + 1) % 3], f = .18 + ((i * 3) % 4) / 10, a = i * 1.9 + 1, r = ti[0] * (1 - f) + .03;
        const b = ball(.05, [0xe23d3a, 0xf4c542, 0x4aa3df][i % 3], 8); b.position.set(Math.cos(a) * r, ti[2] + ti[1] * f, Math.sin(a) * r); t.add(b); }
      if(o.star) xmStar(t, 0, 1.38, 0, .13);
      return t;
    }
    let _xmStarGeo = null;
    function xmStar(g, x, y, z, s, col){
      if(!_xmStarGeo){
        const sh = new T.Shape();
        for(let i = 0; i < 10; i++){ const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1;
          if(i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        sh.closePath();
        _xmStarGeo = new T.ExtrudeGeometry(sh, {depth:.25, bevelEnabled:false}); _xmStarGeo.translate(0, 0, -.125);
      }
      const m = new T.Mesh(_xmStarGeo, glow(col || 0xffd23f)); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = Math.PI / 4; g.add(m);
      return m;
    }
    function xmGift(g, w, h, d, col, rib, x, y, z, ry){
      const b = new T.Group(); b.position.set(x, y, z); b.rotation.y = ry || 0; g.add(b);
      const bx = box(w, h, d, col, .02); bx.position.y = h / 2; b.add(bx);
      const r1 = box(w + .012, h + .012, Math.max(.03, d * .18), rib, .004); r1.position.y = h / 2; b.add(r1);
      const r2 = box(Math.max(.03, w * .18), h + .012, d + .012, rib, .004); r2.position.y = h / 2; b.add(r2);
      const bs = Math.min(w, d) * .2;
      [-1, 1].forEach(sd=>{ const bw = ball(bs, rib, 6); bw.scale.set(1.3, .75, .8); bw.position.set(sd * bs * 1.1, h + bs * .5, 0); b.add(bw); });
      return b;
    }
    function xmCane(g, col, x, y, z, s, ry){
      const c = new T.Group(); c.position.set(x, y, z); c.scale.setScalar(s); c.rotation.y = ry || 0; g.add(c);
      for(let i = 0; i < 8; i++){ const p = cyl(.05, .05, .127, i % 2 ? 0xffffff : col, 8); p.position.y = (i + .5) * .125; c.add(p); }
      for(let i = 0; i < 3; i++){ const arc = new T.Mesh(new T.TorusGeometry(.14, .05, 6, 5, Math.PI / 3), mat(i % 2 ? 0xffffff : col));
        arc.position.set(.14, 1, 0); arc.rotation.z = i * Math.PI / 3; c.add(arc); }
      return c;
    }
    function xmSleigh(g, col, s){
      const t = new T.Group(); t.scale.setScalar(s || 1); g.add(t);
      const body = box(.9, .3, .6, col, .1); body.position.set(0, .4, 0); t.add(body);
      const back = box(.18, .44, .6, col, .08); back.position.set(-.4, .64, 0); t.add(back);
      const nose = new T.Mesh(new T.TorusGeometry(.16, .07, 6, 10, Math.PI), mat(col));
      nose.rotation.x = Math.PI / 2; nose.rotation.z = -Math.PI / 2; nose.position.set(.45, .44, 0); t.add(nose);
      const trim = box(.92, .045, .62, 0xf4c542, .01); trim.position.set(0, .56, 0); t.add(trim);
      const seat = box(.42, .07, .54, 0x2f9e5b, .03); seat.position.set(-.12, .58, 0); t.add(seat);
      [-1, 1].forEach(sd=>{
        const rn = box(1.1, .04, .045, 0xf4c542, .015); rn.position.set(0, .07, .25 * sd); t.add(rn);
        const curl = new T.Mesh(new T.TorusGeometry(.1, .025, 5, 8, Math.PI), mat(0xf4c542));
        curl.rotation.z = -Math.PI / 2; curl.position.set(.55, .17, .25 * sd); t.add(curl);
        [-.3, .25].forEach(xx=>{ const st = cyl(.02, .02, .2, 0xf4c542, 5); st.position.set(xx, .17, .25 * sd); t.add(st); });
      });
      const sk = ball(.24, 0xa8774a, 10); sk.scale.set(1, 1.05, 1.1); sk.position.set(-.18, .78, 0); t.add(sk);
      xmGift(t, .16, .14, .16, 0x4aa3df, 0xf4c542, .08, .58, -.12, .4);
      xmGift(t, .14, .12, .14, 0x45b66f, 0xe23d3a, .14, .58, .14, -.3);
      return t;
    }
    /* ⛄ ตุ๊กตาหิมะ — o = {hat, scarf(สี|'stripe'), nose, smile, arms('stick'|'mitten'|true), buttons('coal'|'red'|true), eyes('button'), hold}
       ฐานแตะพื้น y=0 พอดี (ห้ามลอย · เทส house-furn-fit) */
    function xmSnowman(g, x, y, z, s, o){
      o = o || {};
      const SN = 0xf6fbff, COAL = 0x2f2f38;
      const m = new T.Group(); m.position.set(x, y, z); m.scale.setScalar(s); g.add(m);
      const b1 = ball(.3, SN, 14); b1.scale.y = .9; b1.position.y = .27; m.add(b1);
      const b2 = ball(.22, SN, 14); b2.position.y = .66; m.add(b2);
      const hd = ball(.16, SN, 14); hd.position.y = .96; m.add(hd);
      [-1, 1].forEach(sd=>{
        if(o.eyes === 'button'){ const e = cyl(.03, .03, .015, 0x4aa3df, 8); e.rotation.x = Math.PI / 2; e.position.set(sd * .055, 1.0, .148); m.add(e); }
        else { const e = ball(.024, COAL, 6); e.position.set(sd * .055, 1.0, .145); m.add(e); }
        const ck = ball(.022, 0xffb3c7, 6); ck.scale.z = .3; ck.position.set(sd * .095, .95, .13); m.add(ck);
      });
      if(o.nose){ const no = cone(.028, .14, 0xff8a2a, 6); no.rotation.x = Math.PI / 2; no.position.set(0, .96, .22); m.add(no); }
      if(o.smile) [-2, -1, 0, 1, 2].forEach(i=>{ const d = ball(.013, COAL, 4); d.position.set(i * .028, .905 - (4 - i * i) * .004, .148); m.add(d); });
      if(o.buttons){ const bc = o.buttons === 'red' ? 0xe23d3a : COAL; [.58, .68, .78].forEach(yy=>{ const bt = ball(.024, bc, 6); bt.position.set(0, yy, .2 + (yy > .7 ? -.02 : 0)); m.add(bt); }); }
      if(o.scarf){
        const c1 = o.scarf === 'stripe' ? 0xe23d3a : o.scarf;
        const sc = torus(.15, .042, c1, 10); sc.rotation.x = Math.PI / 2; sc.position.y = .83; m.add(sc);
        const tl = box(.08, .22, .03, c1, .01); tl.position.set(.08, .73, .17); tl.rotation.z = .2; m.add(tl);
        if(o.scarf === 'stripe') [.68, .78].forEach(yy=>{ const st = box(.084, .03, .034, 0xffffff, .005); st.position.set(.08 + (yy - .73) * .2, yy, .17); st.rotation.z = .2; m.add(st); });
      }
      if(o.arms){
        [-1, 1].forEach(sd=>{ const a = cyl(.012, .016, .34, 0x8d5a3a, 4); a.position.set(sd * .32, .74, 0); a.rotation.z = sd * -1.0; m.add(a);
          if(o.arms === 'mitten'){ const mt = ball(.045, 0xe23d3a, 6); mt.position.set(sd * .46, .84, 0); m.add(mt); } });
      }
      if(o.hold === 'broom'){
        const st = cyl(.014, .014, .8, 0xa8774a, 5); st.position.set(.4, .5, .04); st.rotation.z = -.15; m.add(st);
        const br = cone(.09, .2, 0xe0b060, 8); br.position.set(.46, .1, .04); br.rotation.z = -.15; m.add(br);
      }else if(o.hold === 'star'){
        const st = cyl(.012, .012, .4, 0xf4c542, 5); st.position.set(.46, .9, 0); m.add(st); xmStar(m, .46, 1.12, 0, .07);
      }else if(o.hold === 'lantern'){
        const hk = cyl(.008, .008, .12, 0x6b7680, 4); hk.position.set(.46, .78, 0); m.add(hk);
        const lb = cyl(.05, .05, .1, 0xffe39a, 8); lb.material = glow(0xffe39a); lb.position.set(.46, .67, 0); m.add(lb);
        const lt = cone(.06, .05, 0x2f2f38, 8); lt.position.set(.46, .74, 0); m.add(lt);
      }
      if(o.hat === 'top'){
        const br = cyl(.19, .19, .025, COAL, 12); br.position.y = 1.08; m.add(br);
        const top = cyl(.12, .12, .19, COAL, 12); top.position.y = 1.18; m.add(top);
        const bd = cyl(.122, .122, .04, 0xe23d3a, 12); bd.position.y = 1.11; m.add(bd);
      }else if(o.hat === 'santa'){
        const band = cyl(.16, .17, .05, 0xffffff, 10); band.position.y = 1.08; m.add(band);
        const cn = cone(.15, .24, 0xe23d3a, 10); cn.position.set(.02, 1.22, 0); cn.rotation.z = -.35; m.add(cn);
        const pp = ball(.04, 0xffffff, 6); pp.position.set(.1, 1.31, 0); m.add(pp);
      }else if(o.hat === 'beanie'){
        const bn = ball(.165, 0xe23d3a, 12); bn.scale.y = .62; bn.position.y = 1.04; m.add(bn);
        const rb = cyl(.166, .17, .05, 0xffffff, 12); rb.position.y = 1.03; m.add(rb);
        const pp = ball(.045, 0xffffff, 6); pp.position.y = 1.16; m.add(pp);
      }else if(o.hat === 'bucket'){
        const bk = cyl(.13, .1, .16, 0x9aa3ad, 12); bk.position.y = 1.15; bk.rotation.z = .12; m.add(bk);
        const hd2 = torus(.1, .008, 0x6b7680, 8); hd2.position.set(-.02, 1.16, 0); m.add(hd2);
      }else if(o.hat === 'crown'){
        const cr = cyl(.13, .13, .08, 0xf4c542, 10); cr.position.y = 1.1; m.add(cr);
        for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; const sp = cone(.03, .08, 0xf4c542, 4); sp.position.set(Math.sin(a) * .11, 1.18, Math.cos(a) * .11); m.add(sp); }
        const gm = ball(.022, 0xe23d3a, 6); gm.position.set(0, 1.1, .13); m.add(gm);
      }
      return m;
    }

    /* ---------- helper ฟักทอง/ผี/ค้างคาว ของชุดฮาโลวีน (ใช้ร่วมหลายชิ้น) ---------- */
    const _glow = {};
    function glow(hex){   /* วัสดุเรืองแสงในตัว (ไม่รับแสง) — แคชตามสี · ไม่โปร่งใส ⇒ ยัง merge ได้ */
      return _glow[hex] || (_glow[hex] = new T.MeshBasicMaterial({color:hex}));
    }
    function pumpkin(g, col, r, x, y, z){
      /* ฟักทองกลีบ 5 ลูกรอบแกน + ขั้วเขียว · ฐานแตะพื้นที่ y (ห้ามลอย · เทส house-furn-fit) */
      const cy = y + r*.8;
      for(let i=0;i<5;i++){ const a=i/5*Math.PI*2;
        const lobe=ball(r*.62,col,10); lobe.scale.set(1,1.25,1); lobe.position.set(x+Math.cos(a)*r*.38, cy, z+Math.sin(a)*r*.38); g.add(lobe); }
      const core=ball(r*.72,col,12); core.scale.y=1.1; core.position.set(x,cy,z); g.add(core);
      const stem=cyl(r*.1,r*.14,r*.34,0x5b8a3a,6); stem.position.set(x, cy+r*.95, z); g.add(stem);
    }
    function face(g, y, zf, r, x){   /* หน้ายิ้มใจดี (ตาสามเหลี่ยมมน + ปากยิ้ม) */
      x = x || 0;
      [-1,1].forEach(s=>{ const e=ball(r*.16,0x3b2a1d,8); e.scale.z=.4; e.position.set(x+s*r*.38, y+r*.12, zf); g.add(e); });
      const m=torus(r*.32,r*.06,0x3b2a1d,12); m.rotation.z=Math.PI; m.scale.z=.4; m.position.set(x, y-r*.14, zf); g.add(m);
    }
    function jackO(g, col, r, y, x, zOff, faceZ){
      x = x || 0; zOff = zOff || 0;
      pumpkin(g, col, r, x, y || 0, zOff);
      const cy = (y||0) + r*.8;
      /* ตา/ปากเรืองแสงเหลืองอุ่น = โคมมีไฟข้างใน โดยไม่ต้องใช้ดวงไฟจริง */
      const zf = zOff + r*.86;
      [-1,1].forEach(s=>{ const e=cone(r*.16,r*.2,0,3); e.material = glow(0xffe07a); e.position.set(x+s*r*.34, cy+r*.14, zf); g.add(e); });
      const m=box(r*.62,r*.12,r*.08,0,.01); m.material = glow(0xffe07a); m.position.set(x, cy-r*.22, zf); g.add(m);
    }
    function ghost(g, col, r, y, x, z){
      x = x || 0; z = z || 0; y = y || 0;
      const body=ball(r,col,14); body.scale.set(1,1.15,1); body.position.set(x, y+r*1.15, z); g.add(body);
      const hem=cyl(r,r*1.05,r*.9,col,14); hem.position.set(x, y+r*.45, z); g.add(hem);
      [-1,1].forEach(s=>{ const e=ball(r*.13,0x3b3348,8); e.scale.z=.5; e.position.set(x+s*r*.34, y+r*1.3, z+r*.92); g.add(e);
        const ch=ball(r*.1,0xffb3c7,8); ch.scale.z=.4; ch.position.set(x+s*r*.55, y+r*1.1, z+r*.86); g.add(ch); });
      const mo=ball(r*.1,0x3b3348,8); mo.scale.set(1.2,.8,.4); mo.position.set(x, y+r*1.08, z+r*.97); g.add(mo);
    }
    function batShape(g, col, x, y){   /* ค้างคาวตากลมห้อยจากเชือก */
      const b=ball(.07,col,10); b.position.set(x,y,0); g.add(b);
      [-1,1].forEach(s=>{ const w=box(.12,.05,.015,col,.01); w.position.set(x+s*.1,y+.02,0); w.rotation.z=.35*s; g.add(w);
        const e=ball(.018,0xffffff,6); e.position.set(x+s*.025,y+.02,.06); g.add(e); });
    }

    /* ---------- helper ชุดลอยกระทง (ข้อ 59) ---------- */
    /* ชิ้นที่ต้องเอียงออกจากแกนกลาง (กลีบใบตองพับ/กลีบบัว) — วางใน pivot ที่หมุนรอบแกน y แล้วเอียงออก
       ⚠ ห้ามตั้ง userData (ของนี้ถูก merge ทั้งในบ้านและตอนลอยน้ำ) */
    function ringOut(g, n, r, y, tilt, make, phase){
      for(let i=0; i<n; i++){
        const pv = new T.Group();
        pv.rotation.y = (i + (phase || 0)) / n * Math.PI * 2;
        const m = make(i);
        m.position.set(0, y, r);          /* แกน local +z = ออกนอกวง */
        m.rotation.x = tilt;              /* บวก = ปลายเอนออกนอก */
        pv.add(m); g.add(pv);
      }
    }
    function lotusFlower(g, col, r, x, y, z){
      const fl = new T.Group(); fl.position.set(x, y, z); g.add(fl);
      const pet = i => { const p = ball(r * .5, i % 2 ? shade(col, .94) : col, 8); p.scale.set(.62, 1.5, .4); return p; };
      ringOut(fl, 8, r * .55, r * .55, .62, pet);
      ringOut(fl, 5, r * .28, r * .7, .3, i => { const p = pet(i); p.scale.multiplyScalar(.8); return p; }, .5);
      const c = ball(r * .26, 0xffd34d, 8); c.position.y = r * .55; fl.add(c);
    }
    /* โคมล้านนา (โคมกระบอกพู่ห้อย) แขวนจากจุด (x,y,z) — ตัวโคมเรืองแสง ไม่ใช้ดวงไฟจริง */
    function lanna(g, col, s, x, y, z){
      const h = new T.Group(); h.position.set(x, y, z); h.scale.setScalar(s); g.add(h);
      const str = cyl(.008, .008, .12, 0x6b4a2e, 4); str.position.y = -.06; h.add(str);
      const top = cone(.15, .08, 0xf4c542, 10); top.position.y = -.14; h.add(top);
      const body = cyl(.13, .13, .2, col, 12); body.material = glow(col); body.position.y = -.28; h.add(body);
      [-.2, -.36].forEach(yy=>{ const r = torus(.132, .012, 0xf4c542, 12); r.rotation.x = Math.PI/2; r.position.y = yy; h.add(r); });
      const bot = cone(.13, .07, 0xf4c542, 10); bot.rotation.x = Math.PI; bot.position.y = -.42; h.add(bot);
      [-1, 0, 1].forEach(i=>{ const tz = box(.03, .16, .008, i ? shade(col, 1.1) : 0xf4c542, .004);
        tz.position.set(i * .05, -.53, .02); h.add(tz); });
    }
    /* 🛶 กระทง 1 ใบ — ฐาน + กลีบใบตองพับ 2 ชั้น · ดอกไม้ 7 ดอก · เทียน 1 ธูป 3 · ของประดับ
       stage: 0 ฐาน · 1 +ดอกไม้ · 2 +ธูปเทียน · 3+ ครบ (พรีวิวระหว่างทำที่ซุ้มยายบัว)
       taps: {candle, incense} = จำนวนที่แตะปักแล้ว (ขั้นธูปเทียนที่ยังไม่ครบ) · ไม่ส่ง = ครบ (เทียน 1 ธูป 3)
       ⚠ ก้นแตะ y=0 พอดี (ห้ามลอย · เทส house-furn-fit) · เปลวเทียน/ปลายธูปเรืองแสงด้วยวัสดุ ไม่ใช้ PointLight */
    function krathong(g, B, F, Tp, stage, taps){
      if(B.id === 'bread'){
        /* ⚠ ขนมปังต้อง **แบนกว่าชั้นดอกไม้** (y .16-.18) — ของเดิมโดมสูงถึง .22 กลืนดอกไม้ทั้ง 7 ดอกมิด
           (ผู้ใช้แจ้ง 2026-10-28: "กระทงขนมปังไม่เห็นดอกไม้") ⇒ ยอดโดม .145 ก้นแตะพื้นพอดี */
        const bd = ball(.24, B.body, 14); bd.scale.set(1, .31, 1); bd.position.y = .072; g.add(bd);
      }else{
        const bd = cyl(.23, .21, .12, B.body, 16); bd.position.y = .06; g.add(bd);
        const rim = torus(.21, .02, B.rim, 18); rim.rotation.x = Math.PI/2; rim.position.y = .12; g.add(rim);
      }
      const leaf = (sz, i) => { const p = cone(sz, sz * 3.1, B.petal[i % 2], 4);
        if(B.id === 'bread'){ p.scale.set(1.15, .55, .7); } return p; };
      ringOut(g, 12, .2, .15, .55, i => leaf(.055, i));
      /* กลีบชั้นใน (r .13) ซ้อนทับวงดอกไม้ (r .11) — ใบตอง/กาบกล้วยสีเขียวตัดกับดอกจึงยังเห็น
         แต่ขนมปังสีอ่อนกลืนดอกไม้ ⇒ ขนมปังไม่มีกลีบชั้นใน (กระทงขนมปังจริงก็ไม่พับใบตอง) */
      if(B.id !== 'bread') ringOut(g, 8, .13, .19, .3, i => leaf(.045, i + 1), .5);
      const top = cyl(.15, .15, .02, B.id === 'bread' ? shade(B.body, 1.08) : shade(B.rim, 1.08), 14); top.position.y = .15; g.add(top);
      if(stage >= 1){
        for(let i=0; i<7; i++){
          const a = i / 7 * Math.PI * 2 + .3, x = Math.cos(a) * .11, z = Math.sin(a) * .11;
          for(let j=0; j<5; j++){ const b2 = j / 5 * Math.PI * 2;
            const p = ball(.026, F.c, 6); p.scale.y = .6; p.position.set(x + Math.cos(b2) * .026, .175, z + Math.sin(b2) * .026); g.add(p); }
          const c = ball(.018, F.id === 'yellow' ? 0xe0731a : 0xffd34d, 6); c.position.set(x, .185, z); g.add(c);
        }
      }
      if(stage >= 2){
        const nC = taps ? Math.min(1, taps.candle | 0) : 1, nI = taps ? Math.min(3, taps.incense | 0) : 3;
        if(nC){
          const cd = cyl(.028, .03, .15, 0xfffaf0, 10); cd.position.y = .235; g.add(cd);
          const fl = cone(.022, .06, 0, 8); fl.material = glow(0xffc53d); fl.position.y = .34; g.add(fl);
          const fi = ball(.012, 0, 6); fi.material = glow(0xfff6c8); fi.position.y = .325; g.add(fi);
        }
        /* ธูปดอกที่ 1 อยู่กลาง แล้วซ้าย-ขวา ⇒ แตะทีละดอกเห็นเพิ่มทีละดอกจริง */
        [0, -1, 1].slice(0, nI).forEach(i=>{
          const a = 1.9 + i * .55;
          const st = cyl(.006, .006, .2, 0xb5523b, 4);
          st.position.set(Math.cos(a) * .055, .26, Math.sin(a) * .055); st.rotation.z = -i * .12; g.add(st);
          const tip = ball(.01, 0, 5); tip.material = glow(0xff6a3d);
          tip.position.set(Math.cos(a) * .055 + i * .012, .36, Math.sin(a) * .055); g.add(tip);
        });
      }
      if(stage >= 3){
        if(Tp.id === 'lotus') lotusFlower(g, F.id === 'white' ? 0xff9cc0 : shade(F.c, 1.08), .105, 0, .16, 0);
        else if(Tp.id === 'garland'){
          const gr = torus(.085, .018, 0xfffaf2, 14); gr.rotation.x = Math.PI/2; gr.position.y = .2; g.add(gr);
          [0, 2.1, 4.2].forEach(a=>{ const r = ball(.026, 0xe8473a, 8); r.position.set(Math.cos(a) * .085, .21, Math.sin(a) * .085); g.add(r); });
          const ts = box(.02, .1, .02, 0xf4c542, .005); ts.position.set(0, .16, .1); g.add(ts);
        }else{
          [[0xe8473a, -.9], [0xf4c542, .3], [0x4aa3df, 1.5]].forEach(([c, a])=>{
            const x = Math.cos(a) * .15, z = Math.sin(a) * .15;
            const st = cyl(.005, .005, .24, 0x8d5a3a, 4); st.position.set(x, .27, z); g.add(st);
            const fg = cone(.04, .09, c, 3); fg.rotation.z = -Math.PI/2; fg.scale.set(1, 1, .18); fg.position.set(x + .045, .35, z); g.add(fg);
          });
        }
      }
    }

    /* หมวดหมู่ (แท็บในกล่อง edit) — แยกฉาก in/out */
    const cats = {
      in: [
        {id:'seat',    label:'ที่นั่ง',   emoji:'🛋️'},
        {id:'table',   label:'โต๊ะ',      emoji:'🍽️'},
        {id:'bed',     label:'ห้องนอน',   emoji:'🛏️'},
        {id:'kitchen', label:'ครัว',      emoji:'🍳'},
        {id:'bath',    label:'ห้องน้ำ',   emoji:'🛁'},
        {id:'decor',   label:'ตกแต่ง',    emoji:'🪴'},
        /* เฟส 9 — เครื่องดนตรี (แตะแล้วมีเสียงจริง) */
        {id:'music',   label:'เครื่องดนตรี', emoji:'🎵'},
      ],
      out: [
        {id:'garden',   label:'ต้นไม้',    emoji:'🌳'},
        {id:'play',     label:'เครื่องเล่น', emoji:'🛝'},
        {id:'seatout',  label:'ที่นั่ง',    emoji:'🪑'},
        {id:'decorout', label:'ตกแต่งสวน',  emoji:'⛲'},
        /* ระฆังลมเป็นเครื่องดนตรีที่แขวนนอกบ้าน ⇒ หมวด music ต้องมีในฝั่ง out ด้วย */
        {id:'music',    label:'เครื่องดนตรี', emoji:'🎵'},
      ],
    };

    const byId = {};
    items.forEach(it=>{ byId[it.id] = it; });
    return {items, byId, cats, snowParts: XM_SNOW_PARTS};
  };
})();
