/* ================= 🎃 เทศกาลฮาโลวีน (ข้อ 58 ของ QUEST-DESIGN.md) =================
   ช่วงวัน: 1 ต.ค. – 2 พ.ย. (ตั้งที่ js/shared/festivals.js · ผู้ใช้กำหนด 2026-09-18)

   ไฟล์นี้เก็บเฉพาะ "บรรยากาศชั่วคราว" — ไม่มีไฟล์นี้ เมืองต้องเป็นปกติทุกอย่าง
   ⚠ **ของที่เด็กเป็นเจ้าของได้ห้ามอยู่ที่นี่** (ของตกแต่ง `hw-*` · ชุดแต่งตัว · ค้างคาว · สีขน · ปลอกคอ ·
     เมล็ด · ปลา อยู่ไฟล์หลักถาวร ติด `ev:'halloween'`) ไฟล์นี้แค่ "เปิดขาย" ด้วยการ register สำเร็จ
   ⚠ ทุกฟังก์ชันถูกเรียกผ่าน HouseEvent.call (ห่อ try/catch) — พังแล้วเมืองต้องเปิดได้ปกติ
   ⚠ ของที่สร้างเพื่อ merge (ของประดับ · ชุดชาวบ้าน · ผีน้อย · ของที่สลับในทุ่ง) **ห้ามตั้ง userData**
   ⚠ ห้ามใส่ PointLight — ของเรืองแสงใช้วัสดุไม่รับแสง (iPad คอขวดที่งานต่อพิกเซล)
   🔒 ธีมเด็ก 5 ขวบ: ผียิ้ม ฟักทองใจดี ค้างคาว/แมงมุมตาโต · ห้ามโครงกระดูก/เลือด/หน้ากากน่ากลัว */
(function(){
  if(!window.HouseEvent) return;

  const OR = 0xf08a24, AUT = [0xf0913f, 0xe0a030, 0x8a5bb0, 0xd0603a], BUSH = [0xf2b233, 0xe8862e], OR2 = 0xe8a23a, OR3 = 0xf2b44c, PU = 0x8a6bbd, PU2 = 0x6b4a8a, PU3 = 0x5e3d8f,
        NI = 0x3b3348, BK = 0x2d2833, GH = 0xf7f3ff, YE = 0xffe07a, GR = 0x5b8a3a, LF = 0x6f9c4e,
        WEB = 0xf2eefc, RD = 0xd84a5a, CR = 0xfff3dc;
  /* สีประจำตัวผีน้อยในเกมซ่อนแอบ — ชุดเดียวกับสีเสื้อเพื่อนในเกมปกติ (หน้าใน HUD ต้องตรงกับตัว 3D) */
  const SEEK_BOW = [0x7ec4f5, 0xf7a8c8, 0x9ee29a, 0xffd166, 0xc4a8f5];
  /* ⚠ ต้องเข้มพอ — แสง toon ทำให้พาสเทลอ่อนซีดเป็นขาว แล้วแยกจากผีประดับ (ขาว) ไม่ออก (เห็นจากภาพจริง) */
  const SEEK_BODY = [0x5fb4f0, 0xf58cbc, 0x72d46c, 0xffc93c, 0xa98af5];
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const darken = (c, f) => (Math.round(((c >> 16) & 255) * f) << 16) | (Math.round(((c >> 8) & 255) * f) << 8) | Math.round((c & 255) * f);
  const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;
  function rndOf(seed){ let st = seed & 0x7fffffff || 1;
    return () => (st = (st * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }

  const glowCache = {};
  function glow(k, c){ return glowCache[c] || (glowCache[c] = new k.THREE.MeshBasicMaterial({color:c})); }

  /* ---------- ชิ้นส่วนร่วม ---------- */
  function pumpkin(k, g, r, x, y, z, col, face){
    const cy = y + r * .8;
    for(let i = 0; i < 5; i++){
      const a = i / 5 * Math.PI * 2;
      const lb = k.sphere(r * .62, col, 10); lb.scale.set(1, 1.25, 1);
      lb.position.set(x + Math.cos(a) * r * .38, cy, z + Math.sin(a) * r * .38); g.add(lb);
    }
    const core = k.sphere(r * .72, col, 12); core.scale.y = 1.1; core.position.set(x, cy, z); g.add(core);
    const st = k.cyl(r * .1, r * .14, r * .34, GR, 6); st.position.set(x, cy + r * .95, z); g.add(st);
    if(face){
      const zf = z + r * .86;
      [-1, 1].forEach(s=>{ const e = k.cone(r * .16, r * .2, OR, 3); e.material = glow(k, YE);
        e.position.set(x + s * r * .34, cy + r * .14, zf); g.add(e); });
      const m = k.box(r * .62, r * .12, r * .08, OR, .01); m.material = glow(k, YE);
      m.position.set(x, cy - r * .22, zf); g.add(m);
    }
  }
  function ghost(k, g, r, x, y, z, col){
    const c = col || GH;
    const b = k.sphere(r, c, 14); b.scale.set(1, 1.15, 1); b.position.set(x, y + r * 1.15, z); g.add(b);
    const hem = k.cyl(r, r * 1.08, r * .9, c, 14); hem.position.set(x, y + r * .45, z); g.add(hem);
    [-1, 1].forEach(s=>{
      const e = k.sphere(r * .13, NI, 8); e.scale.z = .5; e.position.set(x + s * r * .34, y + r * 1.3, z + r * .92); g.add(e);
      const ch = k.sphere(r * .1, 0xffb3c7, 8); ch.scale.z = .4; ch.position.set(x + s * r * .55, y + r * 1.1, z + r * .86); g.add(ch);
      const arm = k.sphere(r * .22, c, 8); arm.position.set(x + s * r * 1.02, y + r * .95, z); g.add(arm);
    });
    const mo = k.sphere(r * .1, NI, 8); mo.scale.set(1.2, .8, .4); mo.position.set(x, y + r * 1.08, z + r * .97); g.add(mo);
  }
  function bat(k, g, s, x, y, z, col){
    const c = col || PU;
    const b = k.sphere(.08 * s, c, 10); b.position.set(x, y, z); g.add(b);
    [-1, 1].forEach(d=>{
      const w = k.box(.15 * s, .06 * s, .02, c, .01); w.position.set(x + d * .12 * s, y + .02 * s, z); w.rotation.z = .35 * d; g.add(w);
      const e = k.sphere(.02 * s, 0xffffff, 6); e.position.set(x + d * .028 * s, y + .02 * s, z + .07 * s); g.add(e);
      const ear = k.cone(.025 * s, .06 * s, c, 4); ear.position.set(x + d * .04 * s, y + .09 * s, z); g.add(ear);
    });
  }
  /* 🕸️ ใยแมงมุมแบบการ์ตูน — ก้าน 6 เส้น + วงเส้นโค้ง "หย่อนเข้าหาศูนย์กลาง" (ไม่ใช่กริดตรงแข็งๆ)
     ใช้ท่อโค้ง (TubeGeometry) ทึบบางๆ สีขาวอมม่วง ⇒ merge ได้ ไม่ใช้วัสดุโปร่ง · หันหน้าเข้ากล้อง iso */
  const _webCache = {};
  function webGeoList(k, r){
    if(_webCache[r]) return _webCache[r];
    const T = k.THREE, out = [], N = 6, TH = .011;
    const P = (a, rr) => new T.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0);
    for(let i = 0; i < N; i++){
      const a = i / N * Math.PI * 2 + .3;
      out.push(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(0, 0, 0), P(a, r)), 1, TH, 4, false));
    }
    [.38, .7, .98].forEach(f=>{
      for(let i = 0; i < N; i++){
        const a0 = i / N * Math.PI * 2 + .3, a1 = (i + 1) / N * Math.PI * 2 + .3, rr = r * f;
        const mid = P((a0 + a1) / 2, rr * .78);          /* จุดกลางดึงเข้าหาศูนย์กลาง = เส้นหย่อนนุ่มๆ */
        out.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(P(a0, rr), mid, P(a1, rr)), 6, TH * .85, 4, false));
      }
    });
    return (_webCache[r] = out);
  }
  function web(k, g, r, x, y, z){
    const w = new k.THREE.Group();
    webGeoList(k, r).forEach(geo=>{ w.add(new k.THREE.Mesh(geo, k.mat(WEB))); });
    const dot = k.sphere(.022, WEB, 6); w.add(dot);
    w.position.set(x, y, z); w.rotation.y = Math.PI / 4; w.rotation.z = .2;
    g.add(w);
  }
  /* 🕷️ แมงมุมตัวกลมตาโต ห้อยจากเส้นใย (น่ารัก ไม่ใช่แมงมุมสมจริง) */
  function spider(k, g, x, yTop, yBody, z){
    const th = k.cyl(.006, .006, yTop - yBody, WEB, 4); th.position.set(x, (yTop + yBody) / 2, z); g.add(th);
    const b = k.sphere(.075, PU3, 10); b.position.set(x, yBody, z); g.add(b);
    const hd = k.sphere(.05, PU3, 8); hd.position.set(x, yBody - .07, z + .02); g.add(hd);
    [-1, 1].forEach(s=>{
      const e = k.sphere(.022, 0xffffff, 6); e.position.set(x + s * .022, yBody - .06, z + .06); g.add(e);
      const p = k.sphere(.011, NI, 6); p.position.set(x + s * .022, yBody - .06, z + .078); g.add(p);
      for(let i = 0; i < 3; i++){
        const L = k.cyl(.009, .009, .1, NI, 4); L.position.set(x + s * .08, yBody - .01 - i * .025, z);
        L.rotation.z = s * (1.0 + i * .2); g.add(L);
      }
    });
  }
  const isUniform = look => !!(look.cross || look.stetho || look.sash ||
    ['police', 'nurse', 'top', 'cook'].indexOf(look.hat) >= 0);

  const SPEC = {
    id: 'halloween',

    /* 🌙 Q5: เข้าเมืองแล้วเป็นกลางคืน · เด็กสลับเป็นกลางวันได้ (ไม่บันทึกลงเครื่อง) */
    night: true,
    /* ท้องฟ้าหลังเมือง (ม่วงเข้มไล่ลงส้มที่ขอบฟ้า) — ยังโปร่งพอให้เห็นดวงจันทร์ของหน้าหลัก */
    sky: 'linear-gradient(180deg, rgba(40,20,78,.78) 0%, rgba(84,46,128,.55) 50%, rgba(240,128,40,.30) 100%)',
    /* แสงกลางคืนโทนม่วงแสงจันทร์ (ไม่มืดกว่าปกติ — เด็กต้องเห็นของชัด) */
    light: {
      night: {hi:.52, di:.44, hc:0x9c80e4, hg:0x3a2a5c, dc:0xcbb0ff},
      day:   {hc:0xf6e6ff, hg:0xc9b8d8, dc:0xfff0e0},
    },
    /* ม่านม่วงทั้งฉาก (หมอกของ three — เบาเครื่อง) + สีพื้นหญ้าโทนหม่นเข้ากับแสงม่วง */
    fog: {color: 0x4a2f7a, amount: .24},
    ground: {g1:0x86a07a, g2:0x76906c, s1:0xe2d2b8, s2:0xd6c3a4, s3:0xc8b292, water:0x6c74d6},
    /* ⚠ ต้องเป็นคีย์ `lampColor` ไม่ใช่ `lamp` — `lamp` คือฟังก์ชันของแต่งเสาไฟข้างล่าง
       (เดิมใช้ชื่อซ้ำกัน ตัวหลังชนะ ⇒ สีไฟส้มไม่เคยทำงานเลย · แก้ 2026-12-01) */
    lampColor: {bulb:0xffb45a, light:0xffa64d},   /* เสาไฟทั้งเมืองเป็นแสงส้มฟักทอง */

    /* 🏷️ ป้ายบนการ์ดของเทศกาลในร้าน + ป้ายลอยเหนือร้านที่มีของเทศกาลขาย (SVG ล้วน) */
    badge: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="38" rx="26" ry="21" fill="#f08a24" stroke="#b85d14" stroke-width="3"/>'
         + '<path d="M22 22c-4 10-4 22 0 32M42 22c4 10 4 22 0 32" stroke="#c4661a" stroke-width="2.6" fill="none"/>'
         + '<path d="M32 17v-9" stroke="#4d7a33" stroke-width="5" stroke-linecap="round"/>'
         + '<path d="M18 34l5-7 5 7zM36 34l5-7 5 7z" fill="#ffe07a"/><path d="M20 44q12 9 24 0" stroke="#ffe07a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    shopSign: {text:'ของฮาโลวีน', bg:'#5e3d8f', edge:'#ffb45a', fg:'#ffffff'},

    /* 🍬 เงินเทศกาล "ท็อฟฟี่" (ข้อ 58.12) — ได้ทุกครั้งที่ทำเควสต์เสร็จ (คู่กับเหรียญปกติ ไม่กระทบเหรียญ)
       1/2/3 ดาว = 2/3/4 · เควสต์ขอขนมได้โบนัส +5 · เล่นซ้ำได้เฉพาะส่วนต่าง (เหมือนเหรียญ)
       📐 ของแลกรวม 780 · เล่น ~20 นาที/วันทั้งเทศกาล ≈ ครึ่งหนึ่ง · เล่นเต็มทุกวันได้ครบ (ไม่กดดันให้ต้องครบ) */
    currency: {
      id: 'toffee', name: 'ท็อฟฟี่',
      icon: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 20 2 12v16z" fill="#ffb45a" stroke="#c4661a" stroke-width="1.6" stroke-linejoin="round"/>'
          + '<path d="M31 20l7-8v16z" fill="#ffb45a" stroke="#c4661a" stroke-width="1.6" stroke-linejoin="round"/>'
          + '<ellipse cx="20" cy="20" rx="12" ry="9" fill="#9c6ad6" stroke="#5e3d8f" stroke-width="1.8"/>'
          + '<path d="M13 15c3 4 3 6 0 10M20 11.5c3 5 3 12 0 17M27 15c-3 4-3 6 0 10" stroke="#f3e8ff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
      perStar: [0, 2, 3, 4],
      bonus: {festvisit: 5},
      how: 'ทำเควสต์ในเมืองเสร็จ = ได้ท็อฟฟี่ (ได้ดาวเยอะ ได้ท็อฟฟี่เยอะ) · เอาไปแลกของได้ที่แม่มดใจดีหน้าบ้านหนู',
    },
    /* ของที่แลกได้ (ของอยู่ไฟล์หลักถาวร ติด `toffee`) — ไฟล์นี้เลือกว่าจะเปิดแลกชิ้นไหน */
    exchangeTitle: 'แลกของฟรีกับแม่มดใจดี',
    exchange: [
      {kind:'furn', id:'hw-pumpkin-coach'}, {kind:'furn', id:'hw-moon-swing'}, {kind:'furn', id:'hw-candy-house'},
      {kind:'fit', key:'hat:21'}, {kind:'furn', id:'hw-cat-plush'}, {kind:'fit', key:'hold:20'},
      {kind:'furn', id:'hw-ghost-lamp'}, {kind:'collar', id:'candy'},
    ],
    /* 🧙 แม่มดใจดี — ยืนที่แผงขนมใกล้ประตูรั้วทิศใต้ของบ้านเด็ก (เดินออกจากบ้านมาเจอเลย)
       ⚠ ช่อง 22,40 / แผงที่ 23,40 เป็นช่องเดินได้ของเมืองปกติ ไม่ตัดทาง (เทส FS8/FS14 คุม) */
    npcs: [
      /* 🍬 แม่มดกับน้องแคนดี้แจก "ไปขอขนมตามบ้าน" (`mech:'festvisit'`) ได้คนละชุดต่อวัน
         ⚠ `mech` = ประตูทั่วไปของ engine เควสต์ (ดู workPool/rollNpcs) **ไม่ได้ผูกกับชื่อเทศกาล**
           ⇒ งานของทั้งคู่รีเซ็ตพร้อมเควสต์อื่นทุกเช้าอัตโนมัติ ไม่มีตัวนับแยก
         ⚠ ทั้งคู่แจก**นอกโควตาชาวบ้าน 8 คน/วัน** ⇒ ไม่มีใครถูกเบียดออกจากกระดาน */
      {id:'fest-witch', name:'แม่มดใจดี', x:22, z:40, rot:0, exchange:true, mech:'festvisit',
       look:{girl:true, skin:1, hair:3, hairC:2, shirt:0x5e3d8f, pants:0x3b3348},
       lines:['มาแลกของกับท็อฟฟี่ไหมจ๊ะ?', 'ทำเควสต์ให้ชาวบ้านจะได้ท็อฟฟี่นะ', 'ของทุกชิ้นแลกฟรีด้วยท็อฟฟี่จ้ะ'],
       quest:'ไปขอขนมตามบ้านกับน้องแคนดี้ไหมจ๊ะ? กลับมาเล่าให้ฟังด้วยนะ'},
      /* 🎃 น้องแคนดี้ — เด็กแต่งชุดฮาโลวีนถือถุงขนม ยืน **อีกฝั่งของรถเข็นขนม** (แม่มด 22,40 ·
         รถเข็น 23,40 · น้องแคนดี้ 24,40) ⇒ รถเข็นอยู่ตรงกลางระหว่างสองคน
         ⚠ 24,40 เป็นช่องเดินได้และไม่ตัดทาง เพราะแถว z=41 ยังโล่งตลอดแนว (เทส FS24 วัดด้วย flood fill)
         `kid:true` ⇒ ตัวเล็กลง + ได้ชุดแฟนซีของเด็ก (ghostsheet/pumpkin/cat/witch) จาก npc() ข้างล่าง */
      {id:'fest-kid', name:'น้องแคนดี้', x:24, z:40, rot:0, icon:'🍬', mech:'festvisit',
       look:{girl:true, skin:0, hair:2, hairC:1, shirt:0xf08a24, pants:0x3b3348, kid:true},
       lines:['ทริก ออร์ ทรีต! หนูได้ขนมมาเต็มถุงเลย',
              'ไปเคาะประตูบ้านเพื่อนบ้านสิ เขาใจดีให้ขนมทุกคนเลยนะ',
              'ชุดผีน้อยของหนูสวยไหม? แม่ทำให้เองนะ',
              'ขอขนมครบแล้วอย่าลืมกลับมาเล่าให้หนูฟังด้วยล่ะ'],
       quest:'หนูอยากไปขอขนมตามบ้านอีก ไปเป็นเพื่อนหนูหน่อยได้ไหม'},
      /* 🧟 แฟรงกี้ — มาสคอตแฟรงเกนสไตน์การ์ตูน (โมเดลของตัวเองผ่าน `npcModel`) · **เดินเล่นตามถนนทั่วเมือง**
         (`roam.town` = ปลายทางเฉพาะช่องถนน/ลาน เหมือนชาวบ้านเดินเล่น) · เริ่มที่ 26,40 ข้างแผงแม่มด
         ⚠ คนเดินได้ไม่บล็อกช่องประจำ (festNpcs ข้าม FEST_NPC_TILES ให้) */
      {id:'fest-frank', name:'แฟรงกี้', x:26, z:40, rot:0, model:true, icon:'🧟', roam:{town:true},
       lines:['ฮัลโหล! ผมชื่อแฟรงกี้ ตัวเขียวแต่ใจดีนะ',
              'ทริก ออร์ ทรีต! ไปขอขนมจากเพื่อนบ้านกันเถอะ',
              'ฟักทองยิ้มได้ ผมก็ยิ้มได้ แฮ่!',
              'คืนนี้พระจันทร์สวยจัง ค้างคาวน้อยบินเต็มฟ้าเลย',
              'ผีน้อยชอบแอบหลังต้นไม้ ช่วยผมหาหน่อยนะ',
              'แม่มดใจดีมีของแลกเยอะเลย ลองไปคุยดูสิ',
              'ผมชอบขนมฟักทองที่สุดในโลก หนูชอบขนมอะไร?',
              'แมงมุมตัวจิ๋วถักใยสวยมาก ไม่ต้องกลัวนะ มันใจดี']},
    ],

    /* 🎉 popup ต้อนรับ + หน้ารายละเอียด (js/house-festival-ui.js จัดหน้าให้เอง) */
    welcome: {
      title: 'สุขสันต์เดือนแห่งฮาโลวีน!',
      text: 'เมืองของหนูแต่งตัวรับฮาโลวีนแล้ว มีฟักทอง ผีน้อย ค้างคาว และของพิเศษเยอะเลย ไปดูกันว่ามีอะไรบ้าง',
      go: 'ดูว่ามีอะไรบ้าง',
      /* 🌙 ฉากหัว popup (แถบบนสุด) — ฟ้าม่วงค่ำ ดวงจันทร์ ค้างคาว เนินเขา ฟักทอง ผีน้อย · ทุกตัวยิ้ม ไม่น่ากลัว */
      scene: '<svg viewBox="0 0 560 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
        + '<defs><linearGradient id="hfw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1d52"/><stop offset=".65" stop-color="#5a3680"/><stop offset="1" stop-color="#a0558a"/></linearGradient>'
        + '<radialGradient id="hfw-moon" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>'
        + '<rect width="560" height="180" fill="url(#hfw-sky)"/>'
        + '<circle cx="455" cy="52" r="64" fill="url(#hfw-moon)" opacity=".55"/><circle cx="455" cy="52" r="32" fill="#fff3c4"/>'
        + '<circle cx="445" cy="44" r="5" fill="#f3dca0"/><circle cx="465" cy="62" r="4" fill="#f3dca0"/>'
        + '<g fill="#fff6d8"><circle cx="60" cy="30" r="2"/><circle cx="130" cy="62" r="1.6"/><circle cx="210" cy="24" r="2.2"/><circle cx="300" cy="50" r="1.6"/><circle cx="360" cy="20" r="2"/><circle cx="520" cy="110" r="1.6"/><circle cx="30" cy="96" r="1.6"/></g>'
        + '<g fill="#2a1a40"><path d="M160 60c-6-5-12-6-18-2 1-6-2-10-7-11 7-2 13 0 18 4 2-2 4-3 7-3 3 0 5 1 7 3 5-4 11-6 18-4-5 1-8 5-7 11-6-4-12-3-18 2z"/>'
        + '<path d="M258 90c-4-3-8-4-12-1 1-4-1-7-5-7 5-2 9 0 12 3l5-2 5 2c3-3 7-5 12-3-4 0-6 3-5 7-4-3-8-2-12 1z"/>'
        + '<path d="M390 34c-3-2-6-3-9-1 1-3-1-5-4-5 4-1 7 0 9 2l4-1 4 1c2-2 5-3 9-2-3 0-5 2-4 5-3-2-6-1-9 1z"/></g>'
        + '<path d="M0 150Q90 110 190 140T380 132T560 140V180H0Z" fill="#3d2560"/>'
        + '<path d="M0 166Q120 140 260 160T560 156V180H0Z" fill="#2a1a40"/>'
        + '<g transform="translate(70 128)"><ellipse cx="0" cy="12" rx="22" ry="17" fill="#f08a24"/><path d="M-8 -3c-2 8-2 22 0 30M8 -3c2 8 2 22 0 30" stroke="#c4661a" stroke-width="2" fill="none"/><path d="M0-6v-8" stroke="#4d7a33" stroke-width="4" stroke-linecap="round"/><path d="M-11 9l4-6 4 6zM3 9l4-6 4 6z" fill="#ffe07a"/><path d="M-9 18q9 7 18 0" stroke="#ffe07a" stroke-width="3" fill="none" stroke-linecap="round"/></g>'
        + '<g transform="translate(118 142)"><ellipse cx="0" cy="8" rx="14" ry="11" fill="#f5a03a"/><path d="M0-3v-6" stroke="#4d7a33" stroke-width="3" stroke-linecap="round"/></g>'
        + '<g transform="translate(496 124)"><path d="M-22 36V4a22 22 0 0 1 44 0v32l-7-5-7 5-8-5-7 5-8-5z" fill="#f7f3ff"/><circle cx="-7" cy="4" r="3.4" fill="#3b3348"/><circle cx="7" cy="4" r="3.4" fill="#3b3348"/><circle cx="-12" cy="11" r="3" fill="#ffb3c7"/><circle cx="12" cy="11" r="3" fill="#ffb3c7"/><ellipse cx="0" cy="12" rx="3" ry="2.2" fill="#3b3348"/></g>'
        + '</svg>',
    },
    highlights: [
      {ico:'pet-bat', short:'ค้างคาวน้อย', title:'ค้างคาวน้อย สัตว์เลี้ยงตัวใหม่!', text:'รับเลี้ยงได้ที่ร้านสัตว์เลี้ยง มีให้เลือก 3 สี บินตามหนูได้ด้วย'},
      {icon:'__CUR__', short:'แลกของด้วยท็อฟฟี่', title:'สะสมท็อฟฟี่ แลกของฟรี', text:'ทำเควสต์เสร็จได้ท็อฟฟี่ เอาไปแลกของกับแม่มดใจดีหน้าบ้านหนู'},
      {ico:'furn-hw-pumpkin-coach', short:'รถม้าฟักทอง', title:'รถม้าฟักทองและของแลกอีกเพียบ', text:'มีแค่ช่วงฮาโลวีนเท่านั้น แลกแล้วเป็นของหนูตลอดไป'},
    ],
    activities: [
      {ico:'npc-kid1', title:'ขอขนมทั่วเมือง', text:'รับงานขอขนมจากชาวบ้าน เดินไปทักทายทุกคนในรายชื่อ ได้ท็อฟฟี่โบนัสด้วย'},
      {icon:'__GHOST__', title:'ผีน้อยซ่อนแอบ', text:'เพื่อนที่ไปแอบกลายเป็นผีน้อยใส่หมวกแม่มดสีสดใส ตามหาให้ครบนะ'},
      {ico:'fish-ghostfish', title:'ปลาและผักพิเศษ', text:'ตกปลาผีน้อย ปลาฟักทอง และปลูกฟักทองโคมไฟได้เฉพาะช่วงนี้'},
    ],

    /* 🎃 ของประดับในเมือง — พิกัดจากกริดจริง (`__houseDbg.grid()`) **ห้ามเดา**
       ชุดหลัง (ติดผนังอาคาร) ไล่หาด้วยสคริปต์: ช่องเดินได้ที่ชิดผนัง · ไม่ติดประตู/ชาวบ้าน · ห่างกัน ≥4 ช่อง ·
       ไม่อยู่ในบริเวณบ้านเด็ก · บล็อกแล้วทางเดินทั้งเมืองยังต่อกันครบ (เทส FS8 คุมไว้)
       `b:1` = บล็อกช่อง (ของตั้งพื้น) · ไม่ใส่ = เดินผ่านได้ (ผี/ค้างคาวลอยกลางทุ่ง) */
    props: [
      {k:'jack', x:32, z:34, b:1}, {k:'pile', x:36, z:34, b:1},
      {k:'jack', x:47, z:34, b:1}, {k:'jack', x:51, z:34, b:1},
      {k:'pile', x:58, z:34, b:1}, {k:'jack', x:62, z:34, b:1},
      {k:'jack', x:32, z:43, b:1},
      {k:'pile', x:18, z:51, b:1}, {k:'scare', x:21, z:51, b:1},
      {k:'ghost', x:6, z:44, b:1},
      {k:'jack', x:31, z:59, b:1}, {k:'jack', x:35, z:59, b:1},
      {k:'pile', x:40, z:59, b:1}, {k:'ghost', x:57, z:59, b:1}, {k:'jack', x:61, z:59, b:1},
      {k:'cauldron', x:9, z:61, b:1}, {k:'pile', x:21, z:57, b:1},
      /* ⚠ เดิม 20,12 = ทางแยกทางเดินในแปลงผัก (ผู้ใช้แจ้งว่าขวางทาง) ⇒ ย้ายลงทุ่งโล่ง (รอบตัว 8 ช่องเดินได้หมด) */
      {k:'scare', x:15, z:6, b:1},
      {k:'floatghost', x:42, z:16}, {k:'floatghost', x:62, z:21}, {k:'bats', x:38, z:28},
      /* แผงขนมของแม่มดใจดี (ข้าง NPC ที่ 22,40) */
      {k:'booth', x:23, z:40, b:1},
      /* ---- ชุดขยาย 2026-09-18 (ผู้ใช้บอกว่าของประดับยังน้อย) ---- */
      {k:'jack', x:13, z:0, b:1},
      {k:'lanternpost', x:17, z:1, b:1},
      {k:'pile', x:22, z:9, b:1},
      {k:'ghost', x:33, z:14, b:1},        /* ⚠ เดิม 26,12 ขวางทางเดินข้างถนน (ผู้ใช้แจ้ง) ⇒ ลานโล่งฝั่งตะวันออกของถนน */
      {k:'candy', x:22, z:19, b:1},
      {k:'jack', x:21, z:22, b:1},
      {k:'lanternpost', x:49, z:22, b:1},
      {k:'scare', x:1, z:23, b:1},
      {k:'pile', x:53, z:23, b:1},
      {k:'candy', x:4, z:25, b:1},
      {k:'cauldron', x:48, z:25, b:1},
      {k:'ghost', x:0, z:27, b:1},
      {k:'jack', x:56, z:28, b:1},
      {k:'lanternpost', x:60, z:28, b:1},
      {k:'pile', x:46, z:29, b:1},
      {k:'ghost', x:50, z:29, b:1},
      {k:'candy', x:64, z:29, b:1},
      {k:'jack', x:32, z:30, b:1},
      {k:'lanternpost', x:53, z:30, b:1},
      {k:'scare', x:1, z:31, b:1},
      {k:'pile', x:55, z:32, b:1},
      {k:'candy', x:5, z:33, b:1},
      {k:'cauldron', x:0, z:34, b:1},
      {k:'ghost', x:33, z:37, b:1},
      {k:'jack', x:6, z:38, b:1},
      {k:'lanternpost', x:10, z:38, b:1},
      {k:'pile', x:36, z:38, b:1},
      {k:'ghost', x:31, z:39, b:1},
      {k:'candy', x:5, z:41, b:1},
      {k:'jack', x:11, z:41, b:1},
      {k:'lanternpost', x:36, z:42, b:1},
      {k:'scare', x:0, z:43, b:1},
      {k:'pile', x:10, z:44, b:1},
      {k:'candy', x:24, z:46, b:1},
      {k:'cauldron', x:12, z:47, b:1},
      {k:'ghost', x:16, z:47, b:1},
      {k:'jack', x:21, z:47, b:1},
      {k:'lanternpost', x:55, z:47, b:1},
      {k:'pile', x:26, z:48, b:1},
      {k:'ghost', x:63, z:49, b:1},
      {k:'candy', x:5, z:50, b:1},
      {k:'jack', x:11, z:50, b:1},
      {k:'lanternpost', x:56, z:51, b:1},
      {k:'scare', x:61, z:51, b:1},
      {k:'pile', x:5, z:54, b:1},
      {k:'candy', x:31, z:54, b:1},
      {k:'cauldron', x:35, z:54, b:1},
      {k:'ghost', x:40, z:54, b:1},
      {k:'jack', x:44, z:54, b:1},
      {k:'lanternpost', x:57, z:54, b:1},
      {k:'pile', x:62, z:54, b:1},
      {k:'ghost', x:55, z:56, b:1},
      {k:'candy', x:63, z:57, b:1},
      {k:'jack', x:23, z:59, b:1},
      {k:'lanternpost', x:0, z:63, b:1},
      {k:'scare', x:4, z:63, b:1},
      {k:'floatghost', x:25, z:2},
      {k:'bats', x:14, z:6},
      {k:'floatghost', x:7, z:7},
      {k:'bats', x:32, z:13},
      {k:'floatghost', x:37, z:18},
      {k:'bats', x:9, z:30},
      {k:'floatghost', x:20, z:41},
      {k:'bats', x:58, z:41},
      {k:'floatghost', x:43, z:44},
      {k:'bats', x:34, z:48},
      {k:'floatghost', x:50, z:53},
      {k:'bats', x:14, z:54},
      {k:'floatghost', x:20, z:63}
    ],
    prop(k, kind){
      const g = new k.THREE.Group();
      if(kind === 'jack') pumpkin(k, g, .32, 0, 0, 0, OR, true);
      else if(kind === 'pile'){
        pumpkin(k, g, .24, -.18, 0, .12, OR); pumpkin(k, g, .2, .2, 0, .06, OR2);
        pumpkin(k, g, .18, .02, 0, -.2, OR3); pumpkin(k, g, .15, 0, .3, .02, OR, true);
      }
      else if(kind === 'ghost') ghost(k, g, .26, 0, 0, 0);
      else if(kind === 'floatghost') ghost(k, g, .24, 0, .45, 0, 0xeee8ff);
      else if(kind === 'cauldron'){
        const pot = k.sphere(.36, 0x4a4458, 16); pot.scale.set(1, .82, 1); pot.position.y = .36; g.add(pot);
        const rim = k.torus(.29, .05, 0x6d6680, 18); rim.rotation.x = Math.PI / 2; rim.position.y = .62; g.add(rim);
        const soup = k.cyl(.27, .27, .03, 0x9be26b, 16); soup.material = glow(k, 0x9be26b); soup.position.y = .63; g.add(soup);
        [[-.08, .03], [.1, -.05], [0, .1]].forEach(([x, z], i)=>{
          const bb = k.sphere(.05 + i * .012, 0xc6f59a, 8); bb.position.set(x, .67, z); g.add(bb); });
        [-1, 0, 1].forEach(i=>{ const L = k.cyl(.04, .04, .14, 0x2d2838, 6); L.position.set(i * .2, .07, i ? -.1 : .2); g.add(L); });
      }
      else if(kind === 'scare'){
        const pole = k.cyl(.05, .05, 1.3, 0x8d6e4a, 8); pole.position.y = .65; g.add(pole);
        const arm = k.box(1.0, .07, .07, 0x8d6e4a, .02); arm.position.y = 1.05; g.add(arm);
        const shirt = k.box(.5, .46, .26, OR2, .06); shirt.position.y = .95; g.add(shirt);
        pumpkin(k, g, .2, 0, 1.2, 0, OR, true);
        const brim = k.cyl(.3, .3, .03, PU, 16); brim.position.y = 1.52; g.add(brim);
        const tip = k.cone(.17, .44, PU, 12); tip.position.y = 1.75; tip.rotation.z = .18; g.add(tip);
      }
      else if(kind === 'bats'){
        const br = k.box(.9, .06, .06, 0x6b4f35, .02); br.position.y = 1.3; g.add(br);
        [-1, 1].forEach(s=>{ const P = k.cyl(.04, .04, 1.3, 0x6b4f35, 6); P.position.set(s * .42, .65, 0); g.add(P); });
        [-.22, .05, .28].forEach((x, i)=> bat(k, g, 1.2, x, 1.14 - (i % 2) * .08, 0, i === 1 ? OR : PU));
      }
      else if(kind === 'lanternpost'){
        /* เสาไม้โค้งแขวนโคมกระดาษส้มเรืองแสง + ค้างคาวเกาะยอด */
        const P = k.cyl(.045, .055, 1.5, 0x6b4f35, 8); P.position.y = .75; g.add(P);
        const arm = k.box(.4, .05, .05, 0x6b4f35, .02); arm.position.set(.18, 1.45, 0); g.add(arm);
        const L = k.sphere(.16, OR, 12); L.material = glow(k, 0xffa64d); L.scale.set(1, .85, 1); L.position.set(.34, 1.18, 0); g.add(L);
        [-1, 1].forEach(s=>{ const c = k.cyl(.07, .07, .03, NI, 10); c.position.set(.34, 1.18 + s * .13, 0); g.add(c); });
        const th = k.cyl(.008, .008, .12, NI, 4); th.position.set(.34, 1.37, 0); g.add(th);
        bat(k, g, 1, 0, 1.56, 0, PU);
      }
      else if(kind === 'booth'){
        /* แผงขนมของแม่มดใจดี — โต๊ะ + ผ้าคลุมม่วง + โหลขนม + หลังคาลายส้ม-ม่วง + ป้ายท็อฟฟี่ */
        const tb = k.box(.9, .6, .56, 0x8d6e4a, .04); tb.position.y = .3; g.add(tb);
        const cl = k.box(.94, .3, .6, PU3, .03); cl.position.set(0, .45, .01); g.add(cl);
        [-1, 1].forEach(s=>{ const P = k.cyl(.035, .035, 1.4, 0x6b4f35, 6); P.position.set(s * .42, .7, -.24); g.add(P); });
        [0, 1, 2, 3, 4].forEach(i=>{ const st = k.box(.19, .06, .6, i % 2 ? OR : PU, .02); st.position.set(-.38 + i * .19, 1.42, -.02); st.rotation.x = .25; g.add(st); });
        [[-.28, OR], [0, PU], [.28, 0xff6b9a]].forEach(([x, c])=>{
          const jar = k.cyl(.09, .09, .18, 0xeaf6ff, 10); jar.position.set(x, .7, .05); g.add(jar);
          [[-.03, 0], [.03, .02], [0, -.03]].forEach(([dx, dz])=>{ const cd = k.sphere(.035, c, 6); cd.position.set(x + dx, .7, .05 + dz); g.add(cd); });
          const lid = k.cyl(.095, .095, .03, c, 10); lid.position.set(x, .8, .05); g.add(lid); });
        pumpkin(k, g, .14, .5, 0, .34, OR, true);
      }
      else if(kind === 'candy'){
        /* ข้าวโพดหวานยักษ์ (ขาว-ส้ม-เหลือง) + อมยิ้มเกลียวม่วง */
        const c1 = k.cyl(.2, .26, .22, 0xffd54f, 12); c1.position.set(-.1, .11, 0); g.add(c1);
        const c2 = k.cyl(.12, .2, .22, OR, 12); c2.position.set(-.1, .33, 0); g.add(c2);
        const c3 = k.cone(.12, .22, CR, 12); c3.position.set(-.1, .55, 0); g.add(c3);
        const st = k.cyl(.025, .025, .8, CR, 6); st.position.set(.22, .4, 0); g.add(st);
        const lp = k.cyl(.2, .2, .06, PU, 18); lp.rotation.x = Math.PI / 2; lp.rotation.y = Math.PI / 4; lp.position.set(.22, .88, 0); g.add(lp);
        [.13, .07].forEach((r, i)=>{ const ring = k.torus(r, .02, i ? OR : CR, 16); ring.rotation.y = Math.PI / 4;
          ring.position.set(.22 + .035, .88, .035); g.add(ring); });
      }
      else return null;
      return g;
    },

    /* 🔁 สลับของในฉาก (ช่องเดิม ชนิดเดิม · ทางเดิน/ป่าไม่เปลี่ยน)
       ทุ่งทานตะวัน → แปลงฟักทอง · ทุ่งดอกไม้ → ดอกส้ม/ม่วง + ฟักทองจิ๋วแทรก · กระบะดอกไม้ → กระบะฟักทอง */
    swap(k, kind, rec){
      const T = k.THREE;
      if(kind === 'sun'){
        const g = new T.Group(), r = rndOf(hash(rec.x, rec.z));
        const lf = k.sphere(.22, LF, 8); lf.scale.set(1.4, .25, 1.1); lf.position.y = .05; g.add(lf);
        pumpkin(k, g, .2 + r() * .08, -.14 + r() * .1, 0, .08, r() < .5 ? OR : OR2, r() < .25);
        pumpkin(k, g, .14 + r() * .05, .22, 0, -.16, OR3);
        const vine = k.cyl(.015, .015, .4, GR, 4); vine.rotation.z = Math.PI / 2; vine.rotation.y = .6; vine.position.set(.04, .06, -.02); g.add(vine);
        return g;
      }
      if(kind === 'field'){
        const g = new T.Group(), h = hash(rec.x, rec.z), r = rndOf(h);
        const cols = [OR, PU, 0xffd54f, 0xc4a8f5, OR2];
        const n = 7 + (h % 3);
        for(let i = 0; i < n; i++){
          const fx = (r() - .5) * .75, fz = (r() - .5) * .75, hh = .16 + r() * .12;
          const st = k.cyl(.02, .02, hh, 0x4e7d3c, 4); st.position.set(fx, hh / 2, fz); g.add(st);
          const fl = k.sphere(.09, cols[(h + i) % cols.length], 7); fl.scale.set(1, .6, 1); fl.position.set(fx, hh + .03, fz); g.add(fl);
          const lf = k.sphere(.06, LF, 5); lf.scale.set(1.4, .35, 1); lf.position.set(fx + .05, hh * .45, fz); g.add(lf);
        }
        if(h % 3 === 0) pumpkin(k, g, .15, (r() - .5) * .4, 0, (r() - .5) * .4, h % 2 ? OR : OR2, h % 9 === 0);
        return g;
      }
      if(kind === 'bed'){
        const g = new T.Group(), w = rec.x1 - rec.x0 + 1, d = rec.z1 - rec.z0 + 1, r = rndOf(rec.i * 977 + 3);
        const frame = k.box(w - .12, .26, d - .12, 0x6b4a8a, .07); frame.position.y = .13; g.add(frame);
        const soil = k.box(w - .5, .3, d - .5, 0x6d5445, .06); soil.position.y = .15; g.add(soil);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz])=>{
          const kn = k.sphere(.085, OR, 8); kn.position.set(sx * (w / 2 - .14), .28, sz * (d / 2 - .14)); g.add(kn); });
        const n = Math.round(w * d * 1.2);
        for(let i = 0; i < n; i++)
          pumpkin(k, g, .14 + r() * .08, (r() - .5) * (w - .8), .3, (r() - .5) * (d - .8), [OR, OR2, OR3][i % 3], i === 0);
        for(let i = 0; i < w * d * 2; i++){
          const fx = (r() - .5) * (w - .7), fz = (r() - .5) * (d - .7);
          const fl = k.sphere(.06, i % 2 ? PU : 0xc4a8f5, 6); fl.scale.set(1, .6, 1); fl.position.set(fx, .5, fz); g.add(fl);
        }
        return g;
      }
      if(kind === 'sprig' || kind === 'flower'){
        /* ดอกไม้ริมทาง/ข้างร้านอาหาร — ดอกส้ม-ม่วงเป็นกอ (+ฟักทองจิ๋วบางกอ) */
        const g = new T.Group(), h = hash(rec.x, rec.z) + (rec.i | 0), r = rndOf(h);
        const cols = [OR, PU, 0xffd54f, 0xc4a8f5];
        const n = kind === 'flower' ? 2 : 4;
        for(let i = 0; i < n; i++){
          const fx = (r() - .5) * .5 + (kind === 'flower' ? .2 : 0), fz = (r() - .5) * .5 - (kind === 'flower' ? .15 : 0), hh = .14 + r() * .1;
          const st = k.cyl(.02, .02, hh, 0x4e7d3c, 4); st.position.set(fx, hh / 2, fz); g.add(st);
          const fl = k.sphere(.08, cols[(h + i) % cols.length], 7); fl.scale.set(1, .6, 1); fl.position.set(fx, hh + .03, fz); g.add(fl);
        }
        if(kind === 'sprig' && h % 3 === 0) pumpkin(k, g, .12, .1, 0, .15, OR, false);
        return g;
      }
      if(kind === 'wild'){
        /* 🌳 ป่าเทศกาล — ทรงเดิมขนาดเดิม แต่ใบสีฤดูใบไม้ร่วง/ม่วง ลำต้นบิดนิดๆ น่ารัก (ไม่น่ากลัว) */
        const g = new T.Group(), h = hash(rec.x, rec.z), r = rndOf(h), col = AUT[(rec.col + h) % AUT.length];
        const shade = k.shade;
        if(rec.id === 'tree' || rec.id === 'tree-round'){
          const th = rec.id === 'tree' ? .8 + (((rec.x * 73 + rec.z * 151 + 37) % 100) / 100) * .95 : 1.0;
          const fs = rec.id === 'tree' ? .85 + (((rec.x * 73 + rec.z * 151 + 37) % 100) / 100) * .3 : 1;
          const t1 = k.cyl(.12, .17, th * .6, 0x5a3d2e, 8); t1.position.y = th * .3; g.add(t1);
          const t2 = k.cyl(.1, .12, th * .5, 0x5a3d2e, 8); t2.position.set(.05, th * .78, 0); t2.rotation.z = -.18; g.add(t2);
          const br = k.cyl(.04, .05, .36, 0x5a3d2e, 6); br.position.set(-.16, th * .7, .04); br.rotation.z = .9; g.add(br);
          const f1 = k.sphere(.56 * fs, col, 12); f1.position.set(.08, th + .42 * fs, 0); g.add(f1);
          const f2 = k.sphere(.4 * fs, shade(col, 1.12), 10); f2.position.set(.4 * fs, th + .16, .2 * fs); g.add(f2);
          const f3 = k.sphere(.34 * fs, AUT[(rec.col + h + 1) % AUT.length], 10); f3.position.set(-.26 * fs, th + .24, -.16 * fs); g.add(f3);
          if(h % 3 === 0){
            /* โคมฟักทองจิ๋วแขวนกิ่ง — เรืองแสงในตัว */
            const th2 = k.cyl(.006, .006, .2, 0x3b3348, 4); th2.position.set(-.34, th * .7 - .1, .06); g.add(th2);
            pumpkin(k, g, .07, -.34, th * .7 - .32, .06, OR, true);
          }
        }else if(rec.id === 'pine'){
          const trunk = k.cyl(.12, .15, .5, 0x4a3326, 8); trunk.position.y = .25; g.add(trunk);
          [[.7, .6, .55], [.55, 1.05, .45], [.4, 1.45, .35]].forEach(([rr, y, hh], i)=>{
            const c = k.cone(rr, hh * 1.6, i % 2 ? 0x4b4a86 : 0x3c5a72, 10); c.position.y = y; g.add(c); });
          const st = k.sphere(.07, OR, 8); st.material = glow(k, 0xffc36b); st.position.y = 2.0; g.add(st);
        }else if(rec.id === 'bush'){
          /* 🔒 ผู้ใช้สั่ง 2026-09-19: พุ่มไม้ **สีเดียวทั้งพุ่ม** สุ่มเหลืองหรือส้มต่อพุ่ม (ม่วงไม่เข้า · หลายสีดูไม่เหมือนพุ่มไม้) */
          const bc = BUSH[h % BUSH.length];
          [[0, .28, 0, .34], [.28, .24, .05, .26], [-.26, .26, -.04, .24], [.05, .36, -.2, .22]].forEach(([x, y, z, rr])=>{
            const b = k.sphere(rr, bc, 10); b.scale.set(1, .85, 1); b.position.set(x, y, z); g.add(b); });
          if(h % 4 === 0) pumpkin(k, g, .1, .2, .0, .3, OR, true);
        }else if(rec.id === 'mushroom'){
          /* เห็ดเรืองแสงสีม่วง (ไม่ใช้ดวงไฟจริง) */
          const st = k.cyl(.06, .08, .22, CR, 8); st.position.y = .11; g.add(st);
          const cap = k.sphere(.17, PU, 12); cap.material = glow(k, 0xb58fe0); cap.scale.set(1, .6, 1); cap.position.y = .25; g.add(cap);
          [[.07, .04], [-.06, .07], [0, -.08]].forEach(([dx, dz])=>{ const d = k.sphere(.028, 0xffffff, 6); d.position.set(dx, .31, dz); g.add(d); });
        }else return null;
        return g;
      }
      if(kind === 'hedge'){
        const g = new T.Group(), h = hash(rec.x, rec.z), r = rndOf(h);
        const soil = k.box(.98, .1, .98, 0x6d8a5a, .04); soil.position.y = .05; g.add(soil);
        const bc = BUSH[h % BUSH.length];                 /* 🔒 สีเดียวทั้งพุ่ม เหลือง/ส้ม (ผู้ใช้สั่ง) */
        [[0, 0, .42], [-.26, .12, .3], [.27, -.1, .31], [.05, -.26, .26]].forEach((p, i)=>{
          const b = k.sphere(p[2], bc, 8);
          b.position.set(p[0] + (r() - .5) * .12, .34 + (r() - .2) * .1, p[1] + (r() - .5) * .12); g.add(b); });
        if(h % 5 === 0) pumpkin(k, g, .12, .25, .55, .2, OR, true);
        return g;
      }
      if(kind === 'pot'){
        const g = new T.Group();
        const pt = k.cyl(.22, .16, .3, 0x6b4a8a, 12); pt.position.y = .15; g.add(pt);
        const rim = k.torus(.21, .035, 0x8a6bbd, 14); rim.rotation.x = Math.PI / 2; rim.position.y = .3; g.add(rim);
        pumpkin(k, g, .15, 0, .28, 0, OR, true);
        return g;
      }
      return null;
    },
    /* 🍂 ใบไม้ที่ร่วงตอนเขย่าต้นไม้ = สีเดียวกับทรงเทศกาล */
    leafColors: AUT,
    /* ✨ ผีเสื้อ → หิ่งห้อยเรืองแสง (โครงปีก 2 ข้างเหมือนผีเสื้อ ⇒ ท่าบินเดิมใช้ต่อได้) */
    butterfly(k, i){
      const T = k.THREE, g = new T.Group();
      const body = k.sphere(.05, 0x3b3348, 8); body.scale.set(1, 1, 1.5); g.add(body);
      const tail = k.sphere(.07, YE, 10); tail.material = glow(k, i % 2 ? 0xe9ff7a : 0xfff27a); tail.position.set(0, -.01, -.1); g.add(tail);
      const halo = k.sphere(.11, YE, 10); halo.material = glow(k, 0xfaffc8); halo.scale.set(1, .15, 1); halo.position.set(0, -.07, -.1); g.add(halo);
      const wings = [-1, 1].map(sd=>{
        const piv = new T.Group(); piv.userData.side = sd;
        const w = k.sphere(.08, 0xe8e4f5, 6); w.scale.set(1, .1, .6); w.position.set(.07 * sd, .03, 0); piv.add(w);
        g.add(piv); return piv;
      });
      g.userData.wings = wings;
      g.scale.setScalar(.9);
      return g;
    },
    /* 🦇 นกในเมือง → ค้างคาวน้อย (ชนิดยังเป็น bird ⇒ ท่าบิน/เกาะ/สมุดสะสมใช้ของเดิม) */
    critter(k, type){
      if(type !== 'bird') return null;
      const T = k.THREE, g = new T.Group(), c = [PU, NI, 0x6b5a8a][(Math.random() * 3) | 0];
      const body = k.sphere(.1, c, 10); body.scale.set(1, 1.05, 1); body.position.y = .16; g.add(body);
      const head = k.sphere(.09, c, 10); head.position.set(0, .28, .05); g.add(head);
      [-1, 1].forEach(s=>{
        const ear = k.cone(.035, .09, c, 6); ear.position.set(.045 * s, .38, .04); ear.rotation.z = -.3 * s; g.add(ear);
        const e = k.sphere(.028, 0xffffff, 8); e.position.set(.035 * s, .3, .12); g.add(e);
        const p = k.sphere(.016, 0x2a2030, 6); p.position.set(.037 * s, .298, .142); g.add(p);
      });
      const wings = [-1, 1].map(s=>{
        const piv = new T.Group(); piv.position.set(.08 * s, .2, 0); piv.userData.side = s;
        const w1 = k.box(.2, .025, .13, k.shade(c, .8), .01); w1.position.x = .1 * s; piv.add(w1);
        const w2 = k.box(.1, .025, .09, k.shade(c, .8), .01); w2.position.set(.2 * s, 0, -.03); w2.rotation.y = .3 * s; piv.add(w2);
        g.add(piv); return piv;
      });
      return {group: g, wings, head};
    },
    /* 🕸️ เสาไฟทุกต้น: ใยแมงมุมกลางเสา · แมงมุมห้อยจากโคม (เว้นต้น) · ค้างคาวเกาะยอด (ทุก 3 ต้น) */
    lamp(k, rec){
      const g = new k.THREE.Group(), h = hash(rec.x, rec.z);
      web(k, g, .38, .02, 1.12, .02);
      if(h % 2 === 0) spider(k, g, .2, 1.72, 1.28, .05);
      if(h % 3 === 0) bat(k, g, .9, 0, 2.18, 0, h % 2 ? PU : NI);
      return g;
    },
    /* 🌳 ต้นไม้: ผีน้อยแอบโคนต้น (1 ใน 4) · ฟักทองโคนต้น (1 ใน 4) — ไม่บล็อกช่อง */
    tree(k, rec){
      const h = hash(rec.x, rec.z) % 4;
      if(h !== 0 && h !== 2) return null;
      const g = new k.THREE.Group();
      if(h === 0) ghost(k, g, .2, .36, 0, .36);
      else pumpkin(k, g, .19, .34, 0, .34, OR, (rec.x + rec.z) % 2 === 0);
      return g;
    },

    /* 🧙 ชุดชาวบ้าน (Q10: ทุกคน) — เปลี่ยนทั้งสีเสื้อผ้า + ลาย + ของประดับ
       🔒 **หมอ · พยาบาล · ตำรวจ · ท่านนายกฯ · แม่ครัว คงชุดเดิม** (ผู้ใช้อนุมัติ) เด็กต้องหาหมอเจอตอนน้องป่วย
          ⇒ คนกลุ่มนี้ได้แค่ถังขนมฟักทองในมือ/เข็มกลัดฟักทองที่อก */
    npc(k, id, look){
      if(id === 'fest-witch') return {fest:{type:'witch', head:'witch', hold:'bucket'}};
      if(id === 'fest-frank') return {fest:{type:'frank'}};     /* ตัวจริงมาจาก npcModel */
      let h = 0; for(let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      if(isUniform(look)) return {fest:{type:'uniform', hold: look.prop ? null : 'bucket'}};
      const kid = !!look.kid;
      const types = kid ? ['ghostsheet', 'pumpkin', 'cat', 'witch'] : ['witch', 'pumpkin', 'vampire', 'cat', 'bat'];
      const type = types[h % types.length];
      const C = {
        witch:     {shirt:PU3, pants:NI},
        pumpkin:   {shirt:OR,  pants:BK},
        vampire:   {shirt:0xf4f0ff, pants:BK},
        cat:       {shirt:BK,  pants:BK},
        bat:       {shirt:0x4a4458, pants:BK},
        ghostsheet:{shirt:GH,  pants:0xcfc8e6},
      }[type];
      const noHat = !look.hat;
      const head = type === 'witch' ? (noHat ? 'witch' : null)
                 : type === 'pumpkin' ? (noHat ? 'pumpkinhat' : null)
                 : type === 'cat' ? (noHat ? 'catears' : null)
                 : type === 'bat' ? (noHat ? 'batband' : null) : null;
      return {shirt:C.shirt, pants:C.pants,
              fest:{type, head, hold: (!look.prop && (h >> 4) % 3 === 0) ? 'bucket' : null}};
    },
    dressNpc(k, c, P){
      const T = c.type;
      if(T === 'uniform'){
        pumpkin(k, P.core, .05, .14, .8, .17, OR, false);           /* เข็มกลัดฟักทองที่อก */
      }
      if(T === 'witch'){
        const belt = k.box(.54, .06, .34, BK, .02); belt.position.y = .5; P.core.add(belt);
        const bk = k.box(.1, .08, .02, 0xffd54f, .01); bk.position.set(0, .5, .17); P.core.add(bk);
        const cp = k.box(.58, .64, .04, BK, .03); cp.position.set(0, .62, -.2); cp.rotation.x = .08; P.core.add(cp);
      }
      if(T === 'pumpkin'){
        [-1, 1].forEach(s=>{ const e = k.cone(.05, .07, BK, 3); e.position.set(s * .1, .76, .165); P.core.add(e); });
        const m = k.box(.2, .04, .02, BK, .01); m.position.set(0, .62, .165); P.core.add(m);
        [-1, 0, 1].forEach(s=>{ const lf = k.sphere(.07, LF, 6); lf.scale.set(1.3, .4, 1); lf.position.set(s * .13, .94, .08); P.core.add(lf); });
        [.56, .8].forEach(y=>{ const rib = k.box(.53, .02, .33, OR2, .01); rib.position.y = y; P.core.add(rib); });
      }
      if(T === 'vampire'){
        [-1, 1].forEach(s=>{ const v = k.box(.15, .44, .02, RD, .01); v.position.set(s * .11, .68, .165); P.core.add(v); });
        const bow = k.box(.14, .06, .03, RD, .015); bow.position.set(0, .88, .17); P.core.add(bow);
        const cp = k.box(.6, .66, .04, BK, .03); cp.position.set(0, .6, -.2); cp.rotation.x = .08; P.core.add(cp);
        const ln = k.box(.52, .6, .02, RD, .01); ln.position.set(0, .61, -.17); ln.rotation.x = .08; P.core.add(ln);
        [-1, 1].forEach(s=>{ const cl = k.box(.2, .22, .03, BK, .02); cl.position.set(s * .2, 1.0, -.1);
          cl.rotation.set(-.3, .5 * s, .2 * s); P.core.add(cl); });
      }
      if(T === 'cat'){
        const pt = k.sphere(.13, 0xf4f0ff, 8); pt.scale.set(1, 1.2, .3); pt.position.set(0, .68, .16); P.core.add(pt);
        const bell = k.sphere(.045, 0xffd54f, 8); bell.position.set(0, .88, .17); P.core.add(bell);
        const tail = k.cyl(.035, .035, .5, BK, 6); tail.position.set(.08, .5, -.34); tail.rotation.set(.9, 0, -.3); P.core.add(tail);
      }
      if(T === 'bat'){
        [-1, 1].forEach(s=>{
          const w1 = k.box(.34, .2, .03, NI, .02); w1.position.set(.3 * s, .82, -.2); w1.rotation.z = .4 * s; P.core.add(w1);
          const w2 = k.box(.18, .14, .03, NI, .02); w2.position.set(.46 * s, .66, -.2); w2.rotation.z = .9 * s; P.core.add(w2);
        });
        [.56, .7].forEach(y=>{ const st = k.box(.53, .03, .33, PU, .01); st.position.y = y; P.core.add(st); });
      }
      if(T === 'ghostsheet'){
        /* ผ้าห่มผีคลุมทั้งตัว (เด็กๆ) — ตาโตยิ้ม ขอบหยัก ขาโผล่ข้างล่างยังเดินได้ */
        const dome = k.sphere(.42, GH, 14); dome.scale.set(1, 1.05, 1); dome.position.set(0, 1.22, 0); P.core.add(dome);
        const skirt = k.cyl(.4, .46, .8, GH, 14); skirt.position.y = .78; P.core.add(skirt);
        [-1, 1].forEach(s=>{
          const e = k.sphere(.06, NI, 8); e.scale.z = .5; e.position.set(s * .14, 1.28, .4); P.core.add(e);
          const ch = k.sphere(.045, 0xffb3c7, 8); ch.scale.z = .4; ch.position.set(s * .24, 1.14, .38); P.core.add(ch);
        });
        const m = k.sphere(.04, NI, 8); m.scale.set(1.2, .8, .4); m.position.set(0, 1.12, .42); P.core.add(m);
      }
      if(c.head === 'witch'){
        const brim = k.cyl(.46, .46, .04, PU3, 18); brim.position.y = .5; P.head.add(brim);
        const cr = k.cone(.3, .66, PU3, 14); cr.position.y = .84; cr.rotation.z = .14; P.head.add(cr);
        const band = k.cyl(.31, .31, .07, OR, 14); band.position.y = .56; P.head.add(band);
      }else if(c.head === 'catears'){
        [-1, 1].forEach(s=>{
          const e = k.cone(.11, .22, BK, 4); e.position.set(.2 * s, .57, 0); e.rotation.z = -.25 * s; P.head.add(e);
          const i2 = k.cone(.06, .12, 0xffb3c7, 4); i2.position.set(.2 * s, .55, .04); i2.rotation.z = -.25 * s; P.head.add(i2);
        });
      }else if(c.head === 'pumpkinhat'){
        const pk = k.sphere(.38, OR, 14); pk.scale.set(1, .5, 1); pk.position.y = .5; P.head.add(pk);
        const st = k.cyl(.04, .05, .12, GR, 6); st.position.y = .7; P.head.add(st);
        const lf = k.sphere(.07, LF, 6); lf.scale.set(1.5, .35, 1); lf.position.set(.1, .7, .02); P.head.add(lf);
      }else if(c.head === 'batband'){
        [-1, 1].forEach(s=>{
          const e = k.cone(.1, .24, NI, 4); e.position.set(.2 * s, .58, 0); e.rotation.z = -.3 * s; P.head.add(e);
          const w = k.box(.16, .06, .02, NI, .01); w.position.set(.34 * s, .48, 0); w.rotation.z = .5 * s; P.head.add(w);
        });
      }
      if(c.hold === 'bucket') pumpkin(k, P.hold, .12, .36, .52, .14, OR, true);
    },
    /* 👤 เงาในเกม "ทายว่าใคร" ต้องใส่ชุดเดียวกับตัวจริง (viewBox 110×150 · หัวอยู่ที่ 50,52) */
    npcShadow(k, c){
      const p = [];
      if(c.head === 'witch') p.push('<path d="M20 40h60l-5 6H25z"/><path d="M34 40 54 2 68 40z"/>');
      if(c.head === 'pumpkinhat') p.push('<ellipse cx="50" cy="36" rx="23" ry="12"/>');
      if(c.head === 'catears' || c.head === 'batband') p.push('<path d="M32 42 34 20 46 34zM68 42 66 20 54 34z"/>');
      if(c.type === 'witch' || c.type === 'vampire') p.push('<path d="M32 76 18 126h64L68 76z"/>');
      if(c.type === 'bat') p.push('<path d="M34 82 4 70 10 100 32 92zM66 82 96 70 90 100 68 92z"/>');
      if(c.type === 'cat') p.push('<path d="M30 112c-16 0-18-22-6-28l3 4c-8 5-6 18 3 18z"/>');
      if(c.type === 'ghostsheet') p.push('<path d="M20 124V54a30 30 0 0 1 60 0v70l-7-6-8 6-7-6-8 6-7-6-8 6-7-6z"/>');
      if(c.hold === 'bucket') p.push('<circle cx="84" cy="100" r="11"/>');
      return p.join('');
    },

    /* 💬 คำทัก — ต่อหน้าบทเดิมทุก 3 ครั้ง (ไม่ทักซ้ำจนน่ารำคาญ) */
    greet(k, id, li){ return id === 'fest-frank' ? '' : (li | 0) % 3 === 0 ? 'สุขสันต์วันฮาโลวีนจ้า!' : ''; },

    /* 🧟 โมเดลของ NPC เทศกาลที่ไม่ใช่คน (`model:true`) — คืน group หรือ null = ใช้ตัวชาวบ้านปกติ
       ⚠ ห้ามตั้ง userData (ถูก merge) · ทรงเด็ก 5 ขวบ: หัวโต ตาโตมีประกาย แก้มชมพู ยิ้ม ไม่มีแผล/เลือด */
    npcModel(k, id){
      if(id !== 'fest-frank') return null;
      const T = k.THREE, g = new T.Group();
      const SK = 0x9fd86e, SK2 = 0x86c257, JK = PU3, JK2 = PU2, PT = NI, BT = BK, BO = 0xc9c6d8;
      [-1, 1].forEach(sd => {
        const lg = k.box(.17, .34, .18, PT, .05); lg.position.set(.12 * sd, .27, 0); g.add(lg);
        const bt = k.box(.22, .15, .3, BT, .06); bt.position.set(.12 * sd, .075, .04); g.add(bt);
      });
      const body = k.box(.56, .5, .36, JK, .1); body.position.set(0, .66, 0); g.add(body);
      const shirt = k.box(.18, .42, .04, 0xece6f7, .02); shirt.position.set(0, .68, .18); g.add(shirt);
      [.78, .64].forEach(y => { const b = k.sphere(.025, OR, 8); b.position.set(0, y, .205); g.add(b); });
      const tie = k.box(.14, .07, .04, OR, .02); tie.position.set(0, .88, .2); g.add(tie);
      /* แขนยื่นไปข้างหน้าแบบแฟรงเกนสไตน์ (ท่าประจำตัว) แต่ต่ำๆ ดูเหมือนอยากกอด */
      [-1, 1].forEach(sd => {
        const sh = new T.Group(); sh.position.set(.33 * sd, .82, 0); sh.rotation.x = -1.15; g.add(sh);
        const ar = k.box(.15, .4, .16, JK2, .06); ar.position.set(0, -.17, 0); sh.add(ar);
        const hd = k.sphere(.09, SK, 10); hd.position.set(0, -.4, 0); sh.add(hd);
      });
      const nk = k.cyl(.14, .15, .12, SK2, 12); nk.position.set(0, .95, 0); g.add(nk);
      [-1, 1].forEach(sd => {                                   /* สลักข้างคอ (สีเงิน ปลายกลมมน) */
        const bl = k.cyl(.035, .035, .16, BO, 8); bl.rotation.z = Math.PI / 2; bl.position.set(.2 * sd, .97, 0); g.add(bl);
        const cp = k.sphere(.05, BO, 8); cp.position.set(.28 * sd, .97, 0); g.add(cp);
      });
      const head = k.box(.6, .56, .52, SK, .16); head.position.set(0, 1.28, 0); g.add(head);
      const hair = k.box(.64, .16, .56, NI, .06); hair.position.set(0, 1.58, -.01); g.add(hair);
      [-.2, -.07, .07, .2].forEach((x, i) => {                  /* ผมหน้าม้าหยักๆ */
        const f = k.cone(.07, .14, NI, 4); f.rotation.x = Math.PI; f.position.set(x, 1.47 - (i % 2) * .02, .24); g.add(f);
      });
      [-1, 1].forEach(sd => {
        const w = k.sphere(.085, 0xffffff, 12); w.scale.z = .5; w.position.set(.13 * sd, 1.29, .255); g.add(w);
        const pp = k.sphere(.048, 0x2a2030, 10); pp.scale.z = .5; pp.position.set(.13 * sd, 1.28, .285); g.add(pp);
        const gl = k.sphere(.018, 0xffffff, 6); gl.position.set(.13 * sd + .02, 1.3, .305); g.add(gl);
        const ck = k.sphere(.05, 0xff9fbf, 8); ck.scale.z = .35; ck.position.set(.21 * sd, 1.17, .26); g.add(ck);
      });
      const sm = new T.Mesh(new T.TorusGeometry(.065, .016, 6, 12, Math.PI), k.mat(0x3b3348));
      sm.rotation.z = Math.PI; sm.position.set(0, 1.15, .265); g.add(sm);
      const st = k.box(.2, .022, .02, SK2, .005); st.position.set(-.1, 1.44, .262); g.add(st);   /* รอยเย็บจิ๋วบนหน้าผาก */
      [-.17, -.1, -.03].forEach(x => { const s2 = k.box(.016, .07, .02, SK2, .004); s2.position.set(x, 1.44, .264); g.add(s2); });
      pumpkin(k, g, .12, .33, .42, .4, OR, true);                 /* ถังขนมฟักทองตรงปลายมือ */
      if(k.merge) k.merge(g);                                    /* ตัวเดินได้ไม่ถูก merge ให้ ⇒ รวมเองเหลือไม่กี่ draw call (ไม่มีข้อต่อให้ขยับอยู่แล้ว) */
      g.scale.setScalar(1.3);                                     /* ตัวโตกว่าชาวบ้าน ให้เห็นชัดว่าเป็นมาสคอต */
      return g;
    },
    /* 🦉 นกฮูกมาสคอตในเมืองใส่หมวกแม่มด (ของชุดเดียวกับหมวกนกฮูกหน้าหลัก) · พู่หูซ่อนไว้ใต้หมวก */
    owlMascot(k, piv, u){
      /* 🎩 รอบ 2 (ผู้ใช้แจ้ง "ตำแหน่งแปลก"): เดิมลอยสูง (.86) + ค่อนไปข้างหลัง + เอียงข้าง ⇒ ดูเหมือนหมวกลอยเหนือหัว
         ⇒ ปีกหมวกแนบยอดหัว (.79) · ขยับมาข้างหน้านิด · เอียงไปข้างหน้าเล็กน้อยให้กล้อง iso เห็นปีกหมวกเป็นวงรี
         · ปลายหมวกงอเป็นข้อต่อ 2 ท่อน (แบบเดียวกับหมวกแม่มดของเด็ก) */
      if(u && u.tufts) u.tufts.forEach(t => { t.visible = false; });
      const h = new k.THREE.Group(); h.position.set(0, .79, .03); h.rotation.set(.14, 0, -.06); piv.add(h);
      const brim = k.cyl(.37, .37, .035, PU3, 22); h.add(brim);
      const band = k.cyl(.22, .235, .08, OR, 18); band.position.y = .055; h.add(band);
      const a = k.cyl(.12, .22, .26, PU3, 18); a.position.y = .14; h.add(a);
      const g1 = new k.THREE.Group(); g1.position.y = .26; g1.rotation.z = -.5; h.add(g1);
      const b = k.cyl(.07, .12, .13, PU3, 14); b.position.y = .06; g1.add(b);
      const g2 = new k.THREE.Group(); g2.position.y = .12; g2.rotation.z = -.6; g1.add(g2);
      const c = k.cone(.07, .15, PU3, 12); c.position.y = .07; g2.add(c);
      const st = k.sphere(.035, YE, 8); st.material = glow(k, YE); st.position.y = .16; g2.add(st);
      const bk = k.box(.1, .07, .02, YE, .01); bk.position.set(0, .055, .235); h.add(bk);
    },
    /* 🏞️ ฉากหลังตัวละครหน้าแรก (HouseCharView) — สีสนามหญ้าม่วงค่ำ รั้วส้ม ต้นไม้ใบส้ม/ม่วง */
    dioLook: {
      grass:[0x5e7a4a, 0x6b8a54], fence:0x3b3348,
      leaf:[0xf0913f, 0xe0a030, 0x8a5bb0, 0xf2b44c], bush:[0xf2b233, 0xe8862e, 0xf2b233, 0xe8862e],
      noFlowers:true, hemiSky:0xc9b8ff, hemiGround:0x6b4a8a, hemi:.78, sun:0xffe2b8, sunI:.62,
    },
    diorama(k, P){
      pumpkin(k, P, .22, -1.55, 0, -1.95, OR, true);
      pumpkin(k, P, .15, -1.05, 0, -1.8, OR2, false);
      pumpkin(k, P, .19, 1.6, 0, -2.0, OR, true);
      ghost(k, P, .16, 2.55, .35, -2.5);
      /* ค้างคาวจิ๋ว 2 ตัวเกาะรั้ว + ใยแมงมุมมุมเสา */
      [[-2.6, .78, -2.4], [.35, .78, -2.4]].forEach(([x, y, z]) => {
        const b = k.sphere(.07, PU3, 8); b.position.set(x, y, z); P.add(b);
        [-1, 1].forEach(sd => { const w = k.box(.14, .05, .02, PU2, .01); w.position.set(x + .1 * sd, y + .02, z); w.rotation.z = -.35 * sd; P.add(w); });
        [-1, 1].forEach(sd => { const e = k.sphere(.018, 0xffffff, 6); e.material = glow(k, YE); e.position.set(x + .025 * sd, y + .02, z + .06); P.add(e); });
      });
      /* โคมฟักทองบนเสารั้ว (เรืองแสงด้วยวัสดุไม่รับแสง — ไม่มี PointLight) */
      [-4, 4].forEach(x => {
        const l = k.sphere(.1, YE, 10); l.material = glow(k, 0xffc766); l.position.set(x, .78, -2.4); P.add(l);
      });
    },

    /* 🙈 ซ่อนแอบ = ผีน้อยผ้าห่มขาว มีโบว์สีประจำตัว (สีเดียวกับหน้าในแถบ HUD) */
    /* 🔒 ต้อง **ต่างจากผีประดับในฉากชัดเจน** (ผู้ใช้สั่ง 2026-09-19 — เด็กต้องรู้ว่าตัวไหนต้องหา)
       ผีประดับ = ขาว/ม่วงอ่อน ไม่มีหมวก · ผีเพื่อนซ่อนแอบ = **ตัวสีพาสเทลเข้ม + หมวกแม่มดจิ๋วสีเดียวกัน + ดาวบนหมวก** */
    seekKid(k, i){
      const g = new k.THREE.Group(), c = SEEK_BODY[i % 5];
      ghost(k, g, .27, 0, 0, 0, c);
      const brim = k.cyl(.2, .2, .03, darken(SEEK_BOW[i % 5], .75), 14); brim.position.set(0, .6, 0); g.add(brim);
      const hat = k.cone(.13, .28, darken(SEEK_BOW[i % 5], .75), 12); hat.position.set(0, .75, 0); hat.rotation.z = .2; g.add(hat);
      const st = k.sphere(.04, 0xffe07a, 8); st.material = glow(k, 0xffe07a); st.position.set(.05, .88, .02); g.add(st);
      return g;
    },
    seekFace(k, i){
      const bc = hex(darken(SEEK_BOW[i % 5], .75)), fc = hex(SEEK_BODY[i % 5]);   /* ⚠ ห้ามพึ่ง kit — ถูกเรียกตอนโหลดไฟล์ด้วย */
      return '<svg viewBox="0 0 36 36" aria-hidden="true">'
        + '<path d="M8 34V20a10 10 0 0 1 20 0v14l-3.3-2.5-3.4 2.5-3.3-2.5-3.3 2.5-3.4-2.5z" fill="' + fc + '" stroke="#7a6ea8" stroke-width="1.5" stroke-linejoin="round"/>'
        + '<circle cx="14.4" cy="20" r="1.7" fill="#3b3348"/><circle cx="21.6" cy="20" r="1.7" fill="#3b3348"/>'
        + '<ellipse cx="18" cy="24.4" rx="1.4" ry="1" fill="#3b3348"/>'
        + '<circle cx="11.6" cy="23.4" r="1.3" fill="#ff8fb3"/><circle cx="24.4" cy="23.4" r="1.3" fill="#ff8fb3"/>'
        + '<path d="M9 11.4h18l-1.6 1.8H10.6z" fill="' + bc + '"/><path d="M13 11.4 19 1.6l4 9.8z" fill="' + bc + '"/>'
        + '<circle cx="20" cy="5.4" r="1.6" fill="#ffe07a"/></svg>';
    },


    /* 🍬 เควสต์ "ขอขนม" — ใช้กลไกกลาง `festvisit` (js/house-quests.js) */
    visit: {
      emoji: '🍬',          /* ป้ายเหนือหัว "คนที่ต้องไปขอขนม" + รูปในรายชื่อ */
      mark:  '🎃',          /* ป้ายเหนือหัว "คนแจกงานเทศกาล" — ต่างจากเครื่องหมาย ! ของงานปกติ */
      title: 'ไปขอขนมตามบ้าน',   /* ชื่องานที่เด็กเห็นบนเมนูเลือก (แทนชื่อกลไกในระบบ) */
      ask: n => 'ฮาโลวีนนี้ไปขอขนมกันไหม? เดินไปทักทายเพื่อนบ้าน ' + n + ' คนตามรายชื่อ แล้วเอาขนมกลับมาอวดนะ!',
      go: 'ไปขอขนมกัน!',
      hint: 'เดินไปแตะคุยกับทุกคนในรายชื่อ',
      got: name => 'ได้ขนมจาก' + name + 'แล้ว!',
      done: 'ขนมเต็มถังเลย สุขสันต์วันฮาโลวีนนะ!',
    },

    /* 🎵 เพลงเทศกาล 2 เพลง — กติกาเดียวกับเพลงฟาร์ม (ข้อ 48): sine ล้วน · ไม่มีกลอง · คีย์ C / Am ·
       ทำนอง C4-C6 · ความยาวทำนองหารลูปเบส/คอร์ดลงตัว (128 ÷ 16) */
    music(k, seq){
      const A1 = `A4:.5 C5:.5 E5:.5 C5:.5 A4:1 E5:1  D5:.5 F5:.5 A5:.5 F5:.5 E5:2
                  C5:.5 E5:.5 A5:.5 G5:.5 F5:1 E5:1  D5:.5 C5:.5 B4:.5 C5:.5 A4:2`;
      const A2 = `E5:.5 E5:.5 G5:.5 E5:.5 C5:2  D5:.5 D5:.5 F5:.5 D5:.5 B4:2
                  C5:.5 D5:.5 E5:.5 F5:.5 G5:1 A5:1  G5:.5 E5:.5 C5:.5 D5:.5 E5:2`;
      const A3 = `A5:.5 G5:.5 E5:.5 C5:.5 D5:1 E5:1  F5:.5 E5:.5 D5:.5 C5:.5 B4:2
                  C5:.5 E5:.5 G5:.5 E5:.5 A5:2  G5:.5 F5:.5 E5:.5 D5:.5 E5:2`;
      const A4 = `A4:.5 C5:.5 E5:.5 A5:.5 G5:1 E5:1  F5:.5 D5:.5 B4:.5 D5:.5 C5:2
                  B4:.5 C5:.5 D5:.5 E5:.5 C5:1 B4:1  A4:3 _:1`;
      const B1 = `C5:.5 E5:.5 G5:.5 E5:.5 A5:1 G5:1  F5:.5 A5:.5 G5:.5 F5:.5 E5:2
                  D5:.5 E5:.5 F5:.5 G5:.5 A5:1 F5:1  E5:.5 D5:.5 C5:.5 D5:.5 E5:2`;
      const B2 = `G5:.5 G5:.5 A5:.5 G5:.5 E5:2  F5:.5 F5:.5 G5:.5 F5:.5 D5:2
                  E5:.5 G5:.5 C6:.5 B5:.5 A5:1 G5:1  F5:.5 E5:.5 D5:.5 E5:.5 C5:2`;
      const B3 = `A4:.5 C5:.5 E5:.5 C5:.5 F5:1 E5:1  D5:.5 F5:.5 A5:.5 F5:.5 G5:2
                  E5:.5 C5:.5 G5:.5 E5:.5 C6:1 B5:1  A5:.5 G5:.5 F5:.5 D5:.5 G5:2`;
      const B4 = `C5:.5 E5:.5 G5:.5 C6:.5 B5:1 G5:1  A5:.5 F5:.5 D5:.5 F5:.5 E5:2
                  D5:.5 E5:.5 F5:.5 D5:.5 B4:1 D5:1  C5:3 _:1`;
      const beat = c => `_:1 ${c}:.5 _:.5 _:1 ${c}:.5 _:.5`;
      return [
        /* "ผีน้อยเดินเล่น" · A minor · 116 bpm · 128 จังหวะ ≈ 66 วิ */
        {name:'ผีน้อยเดินเล่น', bpm:116,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq([A1, A2, A3, A4, A2, A3, A1, A4].join(' ')),
           bass:  seq(`A3:1 E3:1 A3:1 E3:1  D3:1 A3:1 D3:1 A3:1  F3:1 C3:1 F3:1 C3:1  E3:1 B3:1 G3:1 E3:1`),
           chord: seq([beat('A3+C4+E4'), beat('A3+D4+F4'), beat('A3+C4+F4'), beat('B3+E4+G4')].join(' ')),
         }},
        /* "งานเลี้ยงฟักทอง" · C major · 120 bpm · 128 จังหวะ ≈ 64 วิ */
        {name:'งานเลี้ยงฟักทอง', bpm:120,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq([B1, B2, B3, B4, B1, B2, B3, B4].join(' ')),
           bass:  seq(`C3:1 G3:1 E3:1 G3:1  A3:1 E3:1 C3:1 E3:1  F3:1 C3:1 A3:1 C3:1  G3:1 D3:1 B3:1 G3:1`),
           chord: seq([beat('C4+E4+G4'), beat('A3+C4+E4'), beat('A3+C4+F4'), beat('B3+D4+G4')].join(' ')),
         }},
      ];
    },
  };
  /* ไอคอนในหน้าไฮไลต์ที่ต้องอ้างถึงของในไฟล์นี้เอง (ท็อฟฟี่ · หน้าผีน้อยซ่อนแอบ) */
  /* 🧟 ไอคอนหน้าแฟรงกี้ในฟองคำพูด (กฎถาวร: ไอคอนเป็น SVG) */
  if(window.HouseIcons && window.HouseIcons.add) window.HouseIcons.add('fest-frank', () =>
      '<rect x="14" y="10" width="36" height="12" rx="4" fill="#3b3348"/>'
    + '<rect x="14" y="16" width="36" height="36" rx="10" fill="#9fd86e" stroke="#5e8f3e" stroke-width="2"/>'
    + '<path d="M16 20h32l-4 5-4-5-4 5-4-5-4 5-4-5-4 5z" fill="#3b3348"/>'
    + '<circle cx="25" cy="33" r="5" fill="#fff"/><circle cx="39" cy="33" r="5" fill="#fff"/>'
    + '<circle cx="25.5" cy="33.5" r="2.6" fill="#2a2030"/><circle cx="39.5" cy="33.5" r="2.6" fill="#2a2030"/>'
    + '<circle cx="21" cy="40" r="2.4" fill="#ff9fbf"/><circle cx="43" cy="40" r="2.4" fill="#ff9fbf"/>'
    + '<path d="M26 42q6 5 12 0" stroke="#3b3348" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    + '<rect x="6" y="40" width="9" height="5" rx="2.5" fill="#c9c6d8"/><rect x="49" y="40" width="9" height="5" rx="2.5" fill="#c9c6d8"/>');
  SPEC.highlights.forEach(h => { if(h.icon === '__CUR__') h.icon = SPEC.currency.icon; });
  SPEC.activities.forEach(h => { if(h.icon === '__GHOST__') h.icon = SPEC.seekFace(null, 1).replace('viewBox="0 0 36 36"', 'viewBox="0 0 36 36" width="56" height="56"'); });
  HouseEvent.register(SPEC);
})();
