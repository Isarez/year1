/* ================= 🪷 เทศกาลลอยกระทง (ข้อ 59 ของ QUEST-DESIGN.md) =================
   ช่วงวัน: 22–28 พ.ย. 2569 เท่านั้น (ตั้งที่ js/shared/festivals.js · `dates` รายปี — ปีหน้าต้องตั้งใหม่)

   ไฟล์นี้เก็บเฉพาะ "บรรยากาศชั่วคราว" — ไม่มีไฟล์นี้ เมืองต้องเป็นปกติทุกอย่าง
   🔒 ผู้ใช้สั่ง 2026-10-25: **ธีมกลางคืน · สีทั้งเมืองเป็นปกติ** (ไม่มีม่าน ไม่ย้อมพื้น ไม่ทับแสง) ⇒ ไม่มีคีย์ fog/ground/light/sky
      ตกแต่งเพิ่มแค่ **โคมแบบไทย (โคมล้านนา/โคมลอย) + กระทงในแม่น้ำและบ่อ**
   ⚠ **ของที่เด็กเป็นเจ้าของได้ห้ามอยู่ที่นี่** — กระทงที่ระลึก 36 แบบ (`lk-kt-*`) · ของแลก 3 ชิ้น · ชุดไทย 3 แบบ
     + เครื่องหัว/ของถือ อยู่ไฟล์หลักถาวร ติด `ev:'loykrathong'` ไฟล์นี้แค่ "เปิดขาย/เปิดแลก"
   ⚠ ทุกฟังก์ชันถูกเรียกผ่าน HouseEvent.call (try/catch) — พังแล้วเมืองต้องเปิดได้ปกติ
   ⚠ ของที่สร้างเพื่อ merge (ของประดับ · ชุดชาวบ้าน) **ห้ามตั้ง userData**
   ⚠ ห้าม PointLight — โคม/เทียนเรืองแสงด้วยวัสดุไม่รับแสง · ของที่ขยับได้ (โคมลอย/กระทงไหล) เป็น InstancedMesh ก้อนเดียวต่อชิ้นส่วน
   🔒 ธีมเด็ก 5 ขวบ: สีสดใส ยิ้มแย้ม ไม่มีไฟลุก/ประทัด/อะไรน่ากลัว */
(function(){
  if(!window.HouseEvent) return;

  const GOLD = 0xf4c542, GOLD2 = 0xd9a62e, RED = 0xe8473a, ORG = 0xf2a03a, YEL = 0xf4d35e, PINK = 0xff9cc0,
        WHITE = 0xfffaf2, BAN = 0x7cb84f, BAN2 = 0x5aa83e, BAN3 = 0x86c95e, WOOD = 0x8d5a3a, MARI = 0xffa62b, MARI2 = 0xff8a1a,
        LEAF = 0x5fa64a, PADC = 0x4f9a3a;
  const LANNA = [0xe8473a, 0xf2a03a, 0xf4d35e, 0xff7aa8];
  const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;
  const glowCache = {};
  function glow(k, c){ return glowCache[c] || (glowCache[c] = new k.THREE.MeshBasicMaterial({color:c})); }

  /* ---------- ชิ้นส่วนร่วม ---------- */
  /* โคมล้านนา (โคมกระบอก ขอบทอง พู่ห้อย) แขวนจากจุด (x,y,z) */
  function lanna(k, g, col, s, x, y, z){
    const h = new k.THREE.Group(); h.position.set(x, y, z); h.scale.setScalar(s); g.add(h);
    const str = k.cyl(.008, .008, .12, 0x6b4a2e, 4); str.position.y = -.06; h.add(str);
    const top = k.cone(.15, .08, GOLD, 10); top.position.y = -.14; h.add(top);
    const body = k.cyl(.13, .13, .2, col, 12); body.material = glow(k, col); body.position.y = -.28; h.add(body);
    [-.2, -.36].forEach(yy=>{ const r = k.torus(.132, .012, GOLD, 12); r.rotation.x = Math.PI / 2; r.position.y = yy; h.add(r); });
    const bot = k.cone(.13, .07, GOLD, 10); bot.rotation.x = Math.PI; bot.position.y = -.42; h.add(bot);
    [-1, 0, 1].forEach(i=>{ const tz = k.box(.03, .16, .008, i ? col : GOLD, .004); tz.position.set(i * .05, -.53, .02); h.add(tz); });
  }
  /* กลีบ/ใบเอียงออกจากแกน — pivot หมุนรอบ y แล้วเอียงออก (+z ของ local = ออกนอกวง) */
  function ringOut(k, g, n, r, y, tilt, make, phase){
    for(let i = 0; i < n; i++){
      const pv = new k.THREE.Group(); pv.rotation.y = (i + (phase || 0)) / n * Math.PI * 2;
      const m = make(i); m.position.set(0, y, r); m.rotation.x = tilt; pv.add(m); g.add(pv);
    }
  }
  /* กระทงใบตองแบบย่อ (ของประดับ — ชิ้นน้อยกว่ากระทงที่ระลึก เพราะมีหลายสิบใบทั่วเมือง) */
  function miniKrathong(k, g, x, y, z, fc, s){
    const t = new k.THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s || 1); g.add(t);
    const bd = k.cyl(.2, .18, .1, BAN, 10); bd.position.y = .05; t.add(bd);
    ringOut(k, t, 8, .17, .12, .55, i => k.cone(.055, .16, i % 2 ? BAN2 : BAN3, 4));
    [0, 1.6, 3.2, 4.8].forEach(a=>{ const f = k.sphere(.045, fc, 6); f.position.set(Math.cos(a) * .09, .14, Math.sin(a) * .09); t.add(f); });
    const cd = k.cyl(.022, .024, .12, WHITE, 8); cd.position.y = .19; t.add(cd);
    const fl = k.cone(.032, .085, YEL, 6); fl.material = glow(k, 0xffc53d); fl.position.y = .29; t.add(fl);
  }
  function lotus(k, g, col, r, x, y, z){
    const fl = new k.THREE.Group(); fl.position.set(x, y, z); g.add(fl);
    ringOut(k, fl, 8, r * .55, r * .55, .62, i => { const p = k.sphere(r * .5, i % 2 ? k.shade(col, .94) : col, 8); p.scale.set(.62, 1.5, .4); return p; });
    ringOut(k, fl, 5, r * .28, r * .7, .3, i => { const p = k.sphere(r * .4, k.shade(col, 1.06), 8); p.scale.set(.62, 1.5, .4); return p; }, .5);
    const c = k.sphere(r * .26, 0xffd34d, 8); c.position.y = r * .55; fl.add(c);
  }
  function pad(k, g, r, x, y, z){ const p = k.cyl(r, r, .015, PADC, 12); p.position.set(x, y, z); g.add(p); }
  function marigoldPot(k, g, x, z){
    const pot = k.cyl(.18, .14, .24, 0xc8723c, 10); pot.position.set(x, .12, z); g.add(pot);
    const rim = k.torus(.18, .025, 0xb05e2e, 10); rim.rotation.x = Math.PI / 2; rim.position.set(x, .24, z); g.add(rim);
    [[0, .34, 0, .1], [-.08, .3, .05, .08], [.08, .31, -.04, .08], [.03, .3, .09, .07]].forEach(([dx, y, dz, r], i)=>{
      const f = k.sphere(r, i % 2 ? MARI2 : MARI, 8); f.position.set(x + dx, y, z + dz); g.add(f); });
  }

  /* ---------- 🧺 ไอคอน SVG (กฎถาวร: ไอคอนทุกตัวเป็น SVG) ---------- */
  const SVG = s => '<svg viewBox="0 0 64 64" aria-hidden="true">' + s + '</svg>';
  const KRATHONG_SVG = (base, base2, petal, flower) =>
      '<path d="M27 32 L25.4 17 M37 32 L38.6 17" stroke="#b5523b" stroke-width="1.8" stroke-linecap="round"/><circle cx="25.4" cy="16.6" r="1.8" fill="#ff6a3d"/><circle cx="38.6" cy="16.6" r="1.8" fill="#ff6a3d"/>'
    + '<rect x="29.4" y="18" width="5.2" height="15" rx="1.8" fill="#fffaf0" stroke="#d9cbb0" stroke-width="1"/>'
    + '<path d="M32 7 Q35.8 12 32 16 Q28.2 12 32 7 Z" fill="#ffc53d" stroke="#f08a24" stroke-width="1.1"/>'
    + '<path d="M8 41 L11.6 30 L15.2 41 L18.8 28 L22.4 41 L26 27 L29.6 41 L32 26 L34.4 41 L38 27 L41.6 41 L45.2 28 L48.8 41 L52.4 30 L56 41 Z" fill="' + petal + '" stroke="' + base2 + '" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M5 41 H59 Q57 53 46 55 H18 Q7 53 5 41 Z" fill="' + base + '" stroke="' + base2 + '" stroke-width="2.4" stroke-linejoin="round"/>'
    + (flower ? [16, 25, 39, 48].map(x => '<circle cx="' + x + '" cy="40" r="4.4" fill="' + flower + '" stroke="#d9608a" stroke-width="1"/><circle cx="' + x + '" cy="40" r="1.6" fill="#ffd34d"/>').join('') : '');
  const BADGE = SVG(KRATHONG_SVG('#7cb84f', '#4f8a35', '#86c95e', '#ff8fb8'));
  const LOTUS_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true">'
    + '<path d="M20 6 Q12 15 20 30 Q28 15 20 6 Z" fill="#ff8fb8" stroke="#d9608a" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M9 13 Q7 26 20 30 Q13 22 9 13 Z M31 13 Q33 26 20 30 Q27 22 31 13 Z" fill="#ffb3cf" stroke="#d9608a" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M3 22 Q8 31 20 31 Q8 27 3 22 Z M37 22 Q32 31 20 31 Q32 27 37 22 Z" fill="#ffd0e0" stroke="#d9608a" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<path d="M8 33 Q20 38 32 33" stroke="#4f9a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
  /* 🏮 โคมยี่เป็ง (ผู้ใช้สั่ง 2026-10-28) — กระดาษสาทรงกระบอกหัวมน เรืองทอง-ส้มจากไฟข้างใน (ล่างสว่าง → บนเข้ม) */
  const SKYLANTERN_SVG = SVG('<defs><linearGradient id="lkyp-ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8742a"/>'
    + '<stop offset=".55" stop-color="#ffab45"/><stop offset="1" stop-color="#fff1b8"/></linearGradient></defs>'
    + '<path d="M18 13 Q18 4 32 4 Q46 4 46 13 L45 50 Q32 52.6 19 50 Z" fill="url(#lkyp-ic)" stroke="#d9661f" stroke-width="2.2" stroke-linejoin="round"/>'
    + '<path d="M25 6 Q24 28 25.4 51 M32 4 V52 M39 6 Q40 28 38.6 51" stroke="#e07b1f" stroke-width="1.2" fill="none" opacity=".4"/>'
    + '<ellipse cx="32" cy="50.4" rx="13" ry="2.6" fill="none" stroke="#7a4a20" stroke-width="1.6"/>'
    + '<ellipse cx="32" cy="53.6" rx="4" ry="3" fill="#fff4b8" stroke="#ffb12e" stroke-width="1.2"/>');
  /* ตัวเลือกกระทง — id ต้องตรงกับ LK_KT_* ใน js/house-furniture.js เป๊ะ (id ของที่ระลึกสร้างจากค่าพวกนี้) */
  const OPT_BASE = [
    {id:'leaf',  name:'ใบตอง',   icon: SVG(KRATHONG_SVG('#7cb84f', '#4f8a35', '#86c95e', ''))},
    {id:'trunk', name:'กาบกล้วย', icon: SVG(KRATHONG_SVG('#f3ecd6', '#b9a77c', '#b8e08e', ''))},
    {id:'bread', name:'ขนมปัง',  icon: SVG(KRATHONG_SVG('#dca866', '#a87533', '#f3d39a', '')
                     + '<circle cx="18" cy="48" r="1.6" fill="#a87533"/><circle cx="32" cy="50" r="1.6" fill="#a87533"/><circle cx="46" cy="48" r="1.6" fill="#a87533"/>')},
  ];
  const FL = (c, d) => SVG([[20, 22], [44, 22], [32, 40]].map(([x, y]) =>
      [0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 - Math.PI / 2;
        return '<circle cx="' + (x + Math.cos(a) * 7).toFixed(1) + '" cy="' + (y + Math.sin(a) * 7).toFixed(1) + '" r="6.4" fill="' + c + '" stroke="' + d + '" stroke-width="1.4"/>'; }).join('')
      + '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#ffd34d"/>').join(''));
  const OPT_FLOWER = [
    {id:'pink',   name:'สีชมพู',  icon: FL('#ff8fb8', '#d9608a')},
    {id:'yellow', name:'สีเหลือง', icon: FL('#ffb12e', '#d98a14')},
    {id:'white',  name:'สีขาว',   icon: FL('#fff4e4', '#c9b8a0')},
    {id:'purple', name:'สีม่วง',   icon: FL('#b47fe2', '#8a55bd')},
  ];
  const OPT_TOP = [
    {id:'lotus',   name:'ดอกบัวบาน', icon: SVG('<path d="M32 10 Q20 26 32 46 Q44 26 32 10 Z" fill="#ff8fb8" stroke="#d9608a" stroke-width="2.2"/><path d="M16 22 Q12 42 32 46 Q22 36 16 22 Z M48 22 Q52 42 32 46 Q42 36 48 22 Z" fill="#ffb3cf" stroke="#d9608a" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 52 Q32 58 50 52" stroke="#4f9a3a" stroke-width="4" fill="none" stroke-linecap="round"/>')},
    {id:'garland', name:'พวงมาลัย',  icon: SVG('<circle cx="32" cy="28" r="15" fill="none" stroke="#fffaf2" stroke-width="7"/><circle cx="32" cy="28" r="15" fill="none" stroke="#d9cbb0" stroke-width="1.4"/><circle cx="32" cy="43" r="4" fill="#e8473a"/><circle cx="18" cy="34" r="3.2" fill="#e8473a"/><circle cx="46" cy="34" r="3.2" fill="#e8473a"/><path d="M32 47 V56" stroke="#f4c542" stroke-width="4" stroke-linecap="round"/>')},
    {id:'flag',    name:'ธงกระดาษ',  icon: SVG('<path d="M14 58 V12 M32 58 V8 M50 58 V14" stroke="#8d5a3a" stroke-width="3" stroke-linecap="round"/><path d="M14 12 l16 7 -16 7 z" fill="#e8473a"/><path d="M32 8 l16 7 -16 7 z" fill="#f4c542"/><path d="M50 14 l-16 7 16 7 z" fill="#4aa3df"/>')},
  ];
  const TAP_CANDLE = SVG('<rect x="26" y="22" width="12" height="34" rx="4" fill="#fffaf0" stroke="#d9cbb0" stroke-width="2"/><path d="M32 6 Q40 15 32 21 Q24 15 32 6 Z" fill="#ffc53d" stroke="#f08a24" stroke-width="2"/>');
  const TAP_INCENSE = SVG('<path d="M22 58 L26 16 M32 58 V12 M42 58 L38 16" stroke="#b5523b" stroke-width="3.4" stroke-linecap="round"/><circle cx="26" cy="15" r="3" fill="#ff6a3d"/><circle cx="32" cy="11" r="3" fill="#ff6a3d"/><circle cx="38" cy="15" r="3" fill="#ff6a3d"/><path d="M26 10 Q23 6 26 2 M38 10 Q41 6 38 2" stroke="#d9d3e8" stroke-width="1.6" fill="none" stroke-linecap="round"/>');

  /* ---------- 🪷 จุดลอยกระทง 4 ท่าน้ำ (พิกัดจากกริดจริง `__houseDbg.grid()` · **ห้ามเดา**) ----------
     x,z = ช่องที่ยืน (เดินได้) · wx,wz = ช่องน้ำที่วางกระทง (ติดกัน) · flow = ทิศที่กระทงไหล (ช่อง/วินาที โดยประมาณ)
     แม่น้ำไหลลงทะเลทางเหนือ (−z) · บ่อไม่มีกระแส ⇒ ไหลช้าๆ เข้ากลางบ่อ
     🔒 **ปลายน้ำของท่าต้องโล่งไม่มีสะพาน** อย่างน้อยเท่าระยะที่กระทงลอยได้ (~10 ช่อง) — ท่าเดิมหน้าซุ้มยายบัว (27,40)
        อยู่ใต้สะพาน z 35-36 แค่ 3 ช่อง กระทงลอยไปนิดเดียวแล้วติดสะพานจนหายไป (ผู้ใช้แจ้ง 2026-10-28)
        ⇒ ย้ายไปเลยสะพาน (27,33) · เทส LK11 ไล่ตรวจทุกท่า */
  const SPOTS = [
    {x:27, z:33, wx:28, wz:33, flow:[0, -1],  r:0, name:'ท่าน้ำริมแม่น้ำข้างบ้านหนู'},
    {x:27, z:25, wx:28, wz:25, flow:[0, -1],  r:0, name:'ท่าน้ำริมแม่น้ำข้างทุ่งนา'},
    {x:9,  z:16, wx:8,  wz:16, flow:[-1, 0],  r:0, name:'ท่าไม้ในบ่อ'},
    {x:6,  z:25, wx:6,  wz:24, flow:[0, -1],  r:1, name:'ริมบ่อทางทิศใต้'},
  ];
  const WY = -.11;      /* ผิวน้ำ (WATER_Y −.13) + ยกนิด ⇒ ของลอยไม่จมน้ำ */

  const SPEC = {
    id: 'loykrathong',

    /* 🌙 ธีมกลางคืน (ผู้ใช้สั่ง) · เด็กสลับกลางวันได้ แต่ไม่บันทึก */
    night: true,

    badge: BADGE,
    /* ป้ายเหนือร้านที่มีของเทศกาลขาย (ห้างแฟชั่น = ชุดไทย) + สีป้ายเหนือหัวคนเทศกาล */
    shopSign: {text:'ชุดไทย', bg:'#2f4f9a', edge:'#f4c542', fg:'#ffffff'},

    /* 🪷 เงินเทศกาล "ดอกบัว" — ได้ทุกครั้งที่เควสต์จบ (คู่กับเหรียญปกติ) + ลอยกระทงได้โบนัส
       📐 เทศกาล 7 วัน (ผู้ใช้สั่งให้เหมาะกับ 7 วัน): ของแลกรวม 320
          เล่น ~20 นาที/วัน (≈ 4-5 เควสต์ + ลอยกระทง 1) ≈ 20-25/วัน ⇒ 7 วันได้ราวครึ่ง
          เล่นเต็มทุกวัน (14 เควสต์ + แจกดอกไม้ + ลอยกระทง) ≈ 60+/วัน ⇒ ครบใน 5-6 วัน · **ห้ามมีของที่ต้องเก็บครบ** */
    currency: {
      id: 'lotus', name: 'ดอกบัว', icon: LOTUS_ICON,
      perStar: [0, 2, 3, 4],
      bonus: {festvisit: 5},
      how: 'ทำเควสต์ในเมืองเสร็จได้ดอกบัว · ลอยกระทงได้ดอกบัวเพิ่ม · เอาไปแลกของกับยายบัวที่ซุ้มทำกระทงหน้าบ้านหนู',
    },
    exchangeTitle: 'แลกของกับยายบัว',
    exchange: [
      {kind:'fit', key:'hat:24'}, {kind:'furn', id:'lk-lanna-lamp'}, {kind:'furn', id:'lk-elephant'},
      {kind:'fit', key:'hold:24'}, {kind:'furn', id:'lk-lotus-tub'},
    ],

    /* 👵 ยายบัว (ซุ้มทำกระทง + แลกของ) · 🌼 น้องดาว (แจกงาน "แจกดอกไม้") — ช่องเดิมของแม่มด/น้องแคนดี้
       ⚠ 22,40 / 23,40 / 24,40 เป็นช่องเดินได้ของเมืองปกติ ไม่ตัดทาง (แถว z=41 ยังโล่ง · เทส LK คุม) */
    npcs: [
      {id:'fest-bua', name:'ยายบัว', x:22, z:40, rot:0, exchange:true, craft:true, icon:'👵',
       look:{girl:true, skin:1, hair:4, hairC:4, shirt:0xffd9e6, pants:0x7a3f8c},
       lines:['มาทำกระทงกับยายไหมจ๊ะ ยายมีใบตองกับดอกไม้เตรียมไว้ให้แล้ว',
              'ทำเสร็จแล้วถือไปลอยที่ท่าน้ำนะ อธิษฐานขอพรด้วยล่ะ',
              'ทำเควสต์ให้ชาวบ้านจะได้ดอกบัว เอามาแลกของกับยายได้จ้ะ',
              'กระทงขนมปังปลากินได้นะ ไม่ทำให้น้ำสกปรก']},
      {id:'fest-dao', name:'น้องดาว', x:24, z:40, rot:0, icon:'🌼', mech:'festvisit',
       look:{girl:true, skin:0, hair:2, hairC:1, shirt:0xfff1a8, pants:0xe8473a, kid:true},
       lines:['ลอยกระทงปีนี้หนูจะขอให้ทุกคนมีความสุขเลย!',
              'พระจันทร์คืนนี้กลมโตสวยจังเลย',
              'ดูสิ โคมลอยเต็มฟ้าเลย สวยเหมือนดาวเลยนะ',
              'ช่วยหนูเอาดอกไม้ไปแจกเพื่อนบ้านหน่อยได้ไหม เขาจะได้ทำกระทงกัน'],
       quest:'หนูมีดอกไม้เต็มตะกร้าเลย ช่วยเอาไปแจกเพื่อนบ้านทำกระทงหน่อยได้ไหม'},
    ],

    /* 🛶 กิจกรรมทำกระทง (js/house-festival-ui.js จัดหน้าให้) — ประกอบ 4 ขั้น → ถือไปท่าน้ำ → ลอยจริง → ได้ที่ระลึก */
    craft: {
      title: 'ทำกระทง', mark: '🏮', icon: BADGE,
      desc: 'ประกอบกระทงของหนูเอง แล้วไปลอยที่ท่าน้ำ',
      busyDesc: 'หนูถือกระทงอยู่ ไปลอยที่ท่าน้ำกันเลย',
      doneDesc: 'วันนี้ลอยกระทงแล้ว พรุ่งนี้มาทำใบใหม่นะ',
      daily: 1,                /* 🔒 ผู้ใช้สั่ง: ฟรีวันละ 1 ใบ */
      bonus: 8,                /* ดอกบัวโบนัสตอนลอย */
      finish: 'เสร็จแล้ว!',
      pose: 'plant',           /* ท่าย่อตัววางกระทงลงน้ำ (ท่าเดียวกับปลูกผัก) */
      floatScale: 1.25,
      preview: {scale: 2.4, frame: 1.8, top: .6},   /* พรีวิว 3D ในการ์ด: ขนาดคงที่ทุกขั้น + ซูมเข้า (กระทงเล็กแค่ฝ่ามือ) */
      steps: [
        {key:'b', title:'เลือกฐานกระทง', hint:'กระทงทำจากอะไรดี?', opts: OPT_BASE},
        {key:'f', title:'เลือกสีดอกไม้', hint:'แต่งดอกไม้รอบกระทงให้สวย', opts: OPT_FLOWER},
        {key:'c', title:'ปักธูปเทียน', hint:'แตะปักเทียน 1 เล่ม และธูป 3 ดอก',
         taps:[{id:'candle', name:'เทียน', n:1, icon: TAP_CANDLE}, {id:'incense', name:'ธูป', n:3, icon: TAP_INCENSE}]},
        {key:'t', title:'เลือกของประดับ', hint:'ชิ้นสุดท้ายแล้ว!', opts: OPT_TOP},
      ],
      item: ch => 'lk-kt-' + ch.b + '-' + ch.f + '-' + ch.t,
      spots: SPOTS,
      text: {
        made: 'กระทงของหนูสวยมาก! ถือไปลอยที่ท่าน้ำที่มีซุ้มดอกไม้ได้เลย มีลูกศรชี้ทางให้นะ',
        busy: 'หนูถือกระทงอยู่นะ ไปลอยที่ท่าน้ำที่มีซุ้มดอกไม้ได้เลย',
        done: 'วันนี้หนูลอยกระทงแล้ว เก่งมากจ้ะ พรุ่งนี้มาทำใบใหม่กับยายนะ',
        goBtn: 'พาไปท่าน้ำเลย', selfBtn: 'เดินไปเอง',
        gallery: 'กระทงที่หนูลอยแล้ว',
        released: 'ลอยกระทงแล้ว!',
        wish: ['ขอให้หนูเป็นเด็กดี เรียนเก่ง มีความสุขนะ', 'ขอให้ทุกคนในบ้านแข็งแรง ยิ้มแย้มทุกวัน',
               'ขอบคุณแม่น้ำที่ให้น้ำใสๆ กับเรานะ', 'ขอให้เพื่อนๆ ทุกคนมีความสุขเหมือนหนูเลย'],
        gotItem: 'ได้กระทงที่ระลึก: ',
        where: 'แบบเดียวกับที่หนูทำเลย! ไปวางได้ในโหมดตกแต่งบ้าน หมวด "ตกแต่ง"',
      },
    },

    /* 🎉 popup ต้อนรับ + หน้ารายละเอียด */
    welcome: {
      title: 'สุขสันต์วันลอยกระทง!',
      text: 'คืนวันเพ็ญเดือนสิบสองมาถึงแล้ว เมืองของหนูมีโคมลอยเต็มฟ้า มีกระทงลอยในแม่น้ำ มาทำกระทงกับยายบัวแล้วไปลอยด้วยกันนะ',
      go: 'ดูว่ามีอะไรบ้าง',
      scene: '<svg viewBox="0 0 560 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
        + '<defs><linearGradient id="hlk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14204f"/><stop offset=".7" stop-color="#2c3f86"/><stop offset="1" stop-color="#4a5fae"/></linearGradient>'
        + '<linearGradient id="hlk-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4d9a"/><stop offset="1" stop-color="#172f6a"/></linearGradient>'
        + '<radialGradient id="hlk-moon" cx=".5" cy=".5" r=".5"><stop offset=".62" stop-color="#fff6cf"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient>'
        + '<linearGradient id="hlk-lan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8742a"/><stop offset=".55" stop-color="#ffab45"/><stop offset="1" stop-color="#fff1b8"/></linearGradient></defs>'
        + '<rect width="560" height="180" fill="url(#hlk-sky)"/>'
        + '<circle cx="452" cy="54" r="46" fill="url(#hlk-moon)"/><circle cx="452" cy="54" r="30" fill="#fff6cf"/>'
        + [[60, 40], [140, 22], [220, 52], [300, 28], [370, 66], [110, 78], [520, 110]].map(([x, y], i) =>
            /* โคมยี่เป็ง: กระบอกหัวมน เรืองไล่สี + แสงเรืองรอบดวง + ไฟที่ปากโคม */
            '<g transform="translate(' + x + ' ' + y + ') scale(' + (.7 + (i % 3) * .2) + ')"><ellipse cx="0" cy="-2" rx="15" ry="18" fill="#ffb347" opacity=".22"/>'
            + '<path d="M-8 -10 Q-8 -17 0 -17 Q8 -17 8 -10 L7.4 9 Q0 10.4 -7.4 9 Z" fill="url(#hlk-lan)"/>'
            + '<ellipse cx="0" cy="11" rx="2.6" ry="2" fill="#fff4b8"/></g>').join('')
        + '<rect y="122" width="560" height="58" fill="url(#hlk-water)"/>'
        + '<path d="M0 124 Q70 116 140 124 T280 124 T420 124 T560 124" stroke="#7d93d8" stroke-width="3" fill="none" opacity=".7"/>'
        + '<ellipse cx="452" cy="146" rx="40" ry="5" fill="#fff6cf" opacity=".35"/>'
        + [[90, 142], [200, 152], [320, 140], [430, 156]].map(([x, y]) =>
            '<g transform="translate(' + x + ' ' + y + ')"><path d="M-24 0 H24 Q22 10 12 12 H-12 Q-22 10 -24 0 Z" fill="#7cb84f"/><path d="M-22 0 L-18 -9 L-14 0 L-10 -10 L-6 0 L-2 -11 L2 0 L6 -11 L10 0 L14 -10 L18 0 L22 -9 Z" fill="#86c95e"/><circle cx="-10" cy="-2" r="3.4" fill="#ff8fb8"/><circle cx="10" cy="-2" r="3.4" fill="#ffb12e"/><rect x="-2" y="-18" width="4" height="12" rx="1.5" fill="#fffaf0"/><path d="M0 -26 Q3 -21 0 -18 Q-3 -21 0 -26 Z" fill="#ffc53d"/></g>').join('')
        + '</svg>',
    },
    highlights: [
      {icon: BADGE, short:'ทำกระทงเอง', title:'ทำกระทงกับยายบัว แล้วไปลอยจริง!', text:'ประกอบกระทงของหนูเองวันละ 1 ใบ ถือไปลอยที่ท่าน้ำ แล้วได้กระทงแบบเดียวกันไว้แต่งบ้านด้วย'},
      {ico:'fest-thai', short:'ชุดไทย', title:'ชุดไทยสวยๆ มาแล้ว', text:'ชุดไทยประยุกต์ ชุดผ้าขาวม้า ชุดล้านนา ทัดดอกไม้ และของถือ ซื้อได้ที่ห้างแฟชั่นช่วงเทศกาล'},
      {icon:'__CUR__', short:'แลกของด้วยดอกบัว', title:'สะสมดอกบัว แลกของกับยายบัว', text:'ทำเควสต์และลอยกระทงได้ดอกบัว เอาไปแลกชฎาเด็ก พัดไทย โคมล้านนา และของน่ารักอีกเพียบ'},
    ],
    activities: [
      {icon: BADGE, title:'ลอยกระทง 4 ท่าน้ำ', text:'ริมแม่น้ำ 2 ท่า และที่บ่อน้ำ 2 ท่า มีซุ้มดอกไม้บอกจุด เดินไปถึงแล้วหนูวางกระทงลงน้ำเอง'},
      {ico:'fest-dao', title:'แจกดอกไม้ให้เพื่อนบ้าน', text:'รับงานจากน้องดาว เดินเอาดอกไม้ไปให้ทุกคนในรายชื่อ ได้ดอกบัวโบนัสด้วย'},
      {icon: SKYLANTERN_SVG, title:'โคมลอยเต็มฟ้า', text:'เดินชมเมืองยามค่ำคืน มีโคมลอยขึ้นฟ้า กระทงลอยไปตามน้ำ และโคมล้านนาทุกเสาไฟ'},
    ],

    /* 🏮 ของประดับ — ช่องเดินได้ (บล็อก `b:1`) ใช้ชุดพิกัดเดียวกับที่ฮาโลวีนพิสูจน์แล้วว่าไม่ตัดทาง (FS8/FS20)
       `w:1` = ของบนผิวน้ำ (กระทงนิ่ง/ดอกบัว) ⇒ ต้องอยู่บนช่องน้ำจริงเท่านั้น (เทส LK คุม) · ไม่บล็อกอะไร
       `arch` = ซุ้มดอกไม้บอกท่าลอยกระทง **ตั้งบนช่องที่ยืน (ไม่บล็อก)** เด็กเดินลอดได้ */
    props: [
      {k:'booth', x:23, z:40, b:1},
      ...SPOTS.map(s => ({k:'arch', x:s.x, z:s.z, r:s.r})),
      /* โคมล้านนาบนเสาไม้ไผ่ (ตั้งพื้น) */
      ...[[17, 1], [49, 22], [60, 28], [53, 30], [10, 38], [36, 42], [55, 47], [56, 51], [57, 54], [0, 63]]
          .map(([x, z]) => ({k:'lannapole', x, z, b:1})),
      /* แผงขายกระทงของชาวบ้าน */
      ...[[9, 61], [48, 25], [0, 34], [12, 47], [35, 54]].map(([x, z]) => ({k:'stall', x, z, b:1})),
      /* กระถางดาวเรือง */
      ...[[32, 34], [47, 34], [51, 34], [62, 34], [32, 43], [31, 59], [35, 59], [61, 59], [13, 0], [21, 22],
          [56, 28], [32, 30], [6, 38], [11, 41], [21, 47], [11, 50], [44, 54], [23, 59]]
          .map(([x, z]) => ({k:'marigold', x, z, b:1})),
      /* 🛶 กระทงลอยนิ่ง + ดอกบัว บนผิวน้ำ (รอบท่าลอย + ในบ่อ) */
      ...[[29, 34], [29, 31], [29, 25], [28, 26], [7, 15], [7, 17], [5, 23], [7, 23],
          [3, 13], [5, 20], [8, 21], [4, 12], [9, 22]].map(([x, z], i) => ({k:'wkt', x, z, y:WY, w:1, c:i})),
      /* ⚠ ไม่เพิ่มบัวในบ่อ — บ่อเดิมมีใบบัว/ดอกบัวอยู่แล้ว (เห็นจากภาพจริง) */
    ],
    prop(k, kind, rec){
      const g = new k.THREE.Group(), h = hash(rec.x, rec.z);
      if(kind === 'booth'){
        /* แผงทำกระทงของยายบัว: โต๊ะ + ผ้าปูแดงขอบทอง + ใบตองกองหนึ่ง + ตะกร้าดอกไม้ + กระทงที่ทำเสร็จ 2 ใบ + โคม */
        const top = k.box(.95, .08, .7, WOOD, .03); top.position.y = .6; g.add(top);
        const cloth = k.box(.99, .16, .74, RED, .02); cloth.position.y = .52; g.add(cloth);
        const trim = k.box(1.0, .04, .75, GOLD, .01); trim.position.y = .44; g.add(trim);
        [[-.4, -.28], [.4, -.28], [-.4, .28], [.4, .28]].forEach(([x, z])=>{ const L = k.cyl(.035, .035, .5, WOOD, 6); L.position.set(x, .25, z); g.add(L); });
        [0, .04, .08].forEach((y, i)=>{ const lf = k.box(.3, .02, .2, i % 2 ? BAN2 : BAN, .01); lf.position.set(-.26, .65 + y, -.1); lf.rotation.y = i * .3; g.add(lf); });
        const bk = k.cyl(.14, .1, .12, 0xc9a26b, 10); bk.position.set(.28, .7, -.14); g.add(bk);
        [[.24, -.16, PINK], [.32, -.1, MARI], [.28, -.2, WHITE], [.34, -.18, 0xb47fe2]].forEach(([x, z, c])=>{
          const f = k.sphere(.05, c, 6); f.position.set(x, .79, z); g.add(f); });
        miniKrathong(k, g, -.18, .64, .16, PINK, .7);
        miniKrathong(k, g, .18, .64, .18, MARI, .7);
        const P = k.cyl(.03, .03, 1.2, WOOD, 6); P.position.set(.44, 1.0, .3); g.add(P);
        const arm = k.box(.4, .03, .03, WOOD, .01); arm.position.set(.26, 1.58, .3); g.add(arm);
        lanna(k, g, RED, .8, .1, 1.57, .3);
      }else if(kind === 'arch'){
        /* ซุ้มท่าลอยกระทง: เสาไม้ไผ่ 2 ต้น (ขอบช่อง) + คานพวงมาลัยดาวเรือง + โคม 2 ดวง + ดอกบัวเรืองแสงบนพื้น */
        [-1, 1].forEach(sd=>{
          const P = k.cyl(.035, .04, 1.55, 0xc9a26b, 6); P.position.set(0, .78, .46 * sd); g.add(P);
          [.4, .9].forEach(y=>{ const n = k.torus(.04, .012, 0xa8834a, 6); n.rotation.x = Math.PI / 2; n.position.set(0, y, .46 * sd); g.add(n); });
          lanna(k, g, LANNA[(h + (sd > 0 ? 1 : 0)) % 4], .6, 0, 1.5, .36 * sd);
        });
        const beam = k.cyl(.03, .03, 1.0, 0xc9a26b, 6); beam.rotation.x = Math.PI / 2; beam.position.y = 1.55; g.add(beam);
        for(let i = 0; i < 9; i++){ const z = -.4 + i * .1, y = 1.5 - Math.sin(i / 8 * Math.PI) * .14;
          const f = k.sphere(.045, i % 2 ? MARI2 : MARI, 6); f.position.set(.02, y, z); g.add(f); }
        const ring = k.torus(.3, .03, 0, 16); ring.material = glow(k, 0xfff1b8); ring.rotation.x = Math.PI / 2; ring.position.y = .02; g.add(ring);
        ringOut(k, g, 6, .3, .03, 1.2, i => { const p = k.sphere(.06, i % 2 ? PINK : 0xffc4d8, 6); p.scale.set(.6, 1.3, .35); return p; });
      }else if(kind === 'lannapole'){
        const P = k.cyl(.045, .055, 1.6, 0xc9a26b, 8); P.position.y = .8; g.add(P);
        [.5, 1.1].forEach(y=>{ const n = k.torus(.055, .014, 0xa8834a, 8); n.rotation.x = Math.PI / 2; n.position.y = y; g.add(n); });
        const arm = k.box(.7, .035, .035, 0xc9a26b, .01); arm.position.y = 1.56; arm.rotation.y = Math.PI / 4; g.add(arm);
        const c = Math.cos(Math.PI / 4) * .3;
        lanna(k, g, LANNA[h % 4], .8, c, 1.55, -c);
        lanna(k, g, LANNA[(h + 1) % 4], .8, -c, 1.55, c);
        lanna(k, g, LANNA[(h + 2) % 4], .9, 0, 1.6, 0);
      }else if(kind === 'stall'){
        const top = k.box(.85, .07, .6, WOOD, .03); top.position.y = .55; g.add(top);
        [[-.36, -.24], [.36, -.24], [-.36, .24], [.36, .24]].forEach(([x, z])=>{ const L = k.cyl(.03, .03, .52, WOOD, 6); L.position.set(x, .26, z); g.add(L); });
        const cl = k.box(.88, .1, .63, [0x3e6db5, RED, 0x7a3f8c][h % 3], .02); cl.position.y = .49; g.add(cl);
        [[-.22, -.1, PINK], [.2, -.12, MARI], [0, .14, 0xb47fe2]].forEach(([x, z, c])=> miniKrathong(k, g, x, .59, z, c, .62));
        const sign = k.box(.5, .2, .03, 0xfff3d0, .02); sign.position.set(0, .82, -.28); g.add(sign);
        const sp = k.cyl(.015, .015, .3, WOOD, 4); sp.position.set(0, .65, -.28); g.add(sp);
      }else if(kind === 'marigold'){
        marigoldPot(k, g, 0, 0);
      }else if(kind === 'wkt'){
        miniKrathong(k, g, 0, 0, 0, [PINK, MARI, WHITE, 0xb47fe2][(rec.c | 0) % 4], 1.6);
        g.rotation.y = (h % 7) * .4;
      }else if(kind === 'lotus'){
        pad(k, g, .24, .12, 0, -.05); pad(k, g, .18, -.16, 0, .12);
        if(h % 2 === 0) lotus(k, g, PINK, .17, .02, .02, .02);
        else { const bud = k.sphere(.08, PINK, 8); bud.scale.set(.8, 1.4, .8); bud.position.set(.02, .1, 0); g.add(bud); }
      }else return null;
      return g;
    },

    /* 🏮 ทุกเสาไฟในเมือง: คานไม้ไผ่ยื่นเข้าหากล้อง + โคมล้านนาห้อย + พวงดาวเรืองพันเสา */
    lamp(k, rec){
      const g = new k.THREE.Group(), h = hash(rec.x, rec.z);
      /* ⚠ คานต้องยื่นไปทาง "ขวาบนจอ" (1,0,−1) — ยื่นเข้าหากล้อง (+x,+z) แล้วโคมไปซ้อนทับเสาพอดี มองไม่เห็น (จากภาพจริง) */
      const arm = k.box(.62, .04, .04, 0xc9a26b, .01); arm.position.set(.2, 1.62, -.2); arm.rotation.y = Math.PI / 4; g.add(arm);
      lanna(k, g, LANNA[h % 4], 1.05, .4, 1.62, -.4);
      for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2;
        const f = k.sphere(.04, i % 2 ? MARI2 : MARI, 6); f.position.set(Math.cos(a) * .1, 1.05 + (i % 2) * .03, Math.sin(a) * .1); g.add(f); }
      return g;
    },

    /* 👘 ชาวบ้านใส่ชุดไทย (ผู้ใช้สั่ง: "ลอง design ให้ผู้คนในเมืองใส่ชุดไทย")
       ผู้หญิง: ชุดไทยสไบ / ล้านนา (เสื้อป้าย+ซิ่นตีนจก) · ผู้ชาย: ราชปะแตน+โจงกระเบน / ผ้าขาวม้า / ม่อฮ่อม
       🔒 **หมอ · พยาบาล · ตำรวจ · ท่านนายกฯ · แม่ครัว คงเครื่องแบบเดิม** (หลักเดียวกับฮาโลวีน — เด็กต้องจำอาชีพได้)
          ⇒ คนกลุ่มนี้ได้แค่พวงมาลัยคล้องคอ */
    npc(k, id, look){
      if(id === 'fest-bua') return {fest:{type:'lannaF', head:'flower', hold:null}};
      if(id === 'fest-dao') return {fest:{type:'sabai', head:'flower', hold:'krathong'}};
      let h = 0; for(let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      const uniform = !!(look.cross || look.stetho || look.sash || ['police', 'nurse', 'top', 'cook'].indexOf(look.hat) >= 0);
      if(uniform) return {fest:{type:'uniform', hold:null}};
      const girl = !!look.girl;
      const types = girl ? ['sabai', 'sabai', 'lannaF'] : ['raj', 'pakama', 'mohom'];
      const type = types[h % types.length];
      const C = {
        sabai:  {shirt:[0xffe0ea, 0xfff1d6, 0xe6f2ff][(h >> 3) % 3], pants:[0x7a3f8c, 0x2f7a5a, 0xa8322a][(h >> 5) % 3]},
        lannaF: {shirt:[0xfffaf2, 0xffe9c9][(h >> 3) % 2], pants:[0x6d2f63, 0x3e4f8f][(h >> 5) % 2]},
        raj:    {shirt:[0xfffaf2, 0xdde8ff, 0xfff1d6][(h >> 3) % 3], pants:[0x5b3f8c, 0x2f4f9a, 0x8a2f3a][(h >> 5) % 3]},
        pakama: {shirt:[0xfffaf2, 0xe9f5e1][(h >> 3) % 2], pants:[0x6d4c41, 0x3f5aa8][(h >> 5) % 2]},
        mohom:  {shirt:0x3f5aa8, pants:0x2c3f7a},
      }[type];
      const head = (girl && !look.hat && (h >> 7) % 2 === 0) ? 'flower' : null;
      const hold = look.prop ? null : ((h >> 9) % 4 === 0 ? 'krathong' : (h >> 9) % 4 === 1 ? 'lantern' : null);
      return {shirt:C.shirt, pants:C.pants, fest:{type, head, hold}};
    },
    dressNpc(k, c, P){
      const T = c.type, F = .166, BK = -.166;
      const longSkirt = (col, bands) => {
        /* กระโปรงสั้นเดิมของผู้หญิงหดเข้าไปซ่อนใต้ผ้าถุง (ตัวสร้างชาวบ้านไม่ได้ให้ตัวแปรมา ⇒ หาจากทรงเรขาคณิต) */
        P.core.children.forEach(o=>{ const pr = o.geometry && o.geometry.parameters;
          if(pr && pr.radiusTop === .24 && pr.radiusBottom === .4) o.scale.set(.7, 1, .7); });
        const sk = k.cyl(.27, .31, .36, col, 14); sk.position.y = .27; P.core.add(sk);
        bands.forEach(([y, hh, bc])=>{ const b = k.cyl(.314, .318, hh, bc, 14); b.position.y = y; P.core.add(b); });
      };
      const plaid = (y, hh) => [0xd8453c, 0xfaf3e6, 0x3e6db5, 0xfaf3e6].forEach((cc, i)=>{
        const b = k.box(.54, hh / 4, .34, cc, .03); b.position.y = y + hh / 2 - hh / 8 - i * hh / 4; P.core.add(b); });
      const puffy = () => { const hp = k.box(.58, .28, .36, P.pants, .1); hp.position.y = .42; P.core.add(hp); };
      if(T === 'sabai'){
        longSkirt(P.pants, [[.11, .05, GOLD], [.42, .025, GOLD]]);
        const belt = k.box(.54, .05, .34, GOLD, .02); belt.position.y = .46; P.core.add(belt);
        [F, BK].forEach(z=>{ const sb = k.box(.66, .12, .014, GOLD, .02); sb.position.set(0, .68, z); sb.rotation.z = z > 0 ? -.72 : .72; P.core.add(sb); });
      }else if(T === 'lannaF'){
        longSkirt(P.pants, [[.12, .07, 0xc0392b], [.19, .025, GOLD]]);
        const wrap = k.box(.3, .44, .012, k.shade(P.shirt, .9), .03); wrap.position.set(-.06, .7, F + .002); wrap.rotation.z = -.32; P.core.add(wrap);
        const belt = k.box(.54, .045, .34, 0xc0392b, .02); belt.position.y = .46; P.core.add(belt);
      }else if(T === 'raj'){
        const col = k.cyl(.17, .18, .07, P.shirt, 14); col.position.y = .955; P.core.add(col);
        [.86, .76, .66, .56].forEach(y=>{ const bt = k.sphere(.022, GOLD, 6); bt.scale.z = .5; bt.position.set(0, y, F + .004); P.core.add(bt); });
        puffy();
      }else if(T === 'pakama'){
        plaid(.5, .1);
        const sc = k.box(.1, .34, .016, 0xd8453c, .01); sc.position.set(-.16, .78, F); P.core.add(sc);
        puffy();
      }else if(T === 'mohom'){
        [.84, .72, .6].forEach(y=>{ const fr = k.box(.11, .02, .012, 0xfaf3e6, .005); fr.position.set(0, y, F + .002); P.core.add(fr); });
        plaid(.48, .08);
        puffy();
      }
      /* พวงมาลัยคล้องคอ (เครื่องแบบ + ยายบัว) */
      if(T === 'uniform' || T === 'lannaF'){
        for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2;
          const f = k.sphere(.035, i % 3 ? WHITE : RED, 6); f.position.set(Math.sin(a) * .19, .93 - Math.max(0, Math.cos(a)) * .16, Math.cos(a) * .17); P.core.add(f); }
      }
      if(c.head === 'flower'){
        for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2;
          const p = k.sphere(.05, i % 2 ? 0xc084e6 : 0xd8a0f0, 6); p.scale.set(1, .6, .4); p.position.set(.37 + Math.cos(a) * .045, .16 + Math.sin(a) * .045, .1); P.head.add(p); }
        const ctr = k.sphere(.028, 0xffd34d, 6); ctr.position.set(.38, .16, .13); P.head.add(ctr);
      }
      if(c.hold === 'krathong') miniKrathong(k, P.hold, .36, .56, .16, PINK, .55);
      else if(c.hold === 'lantern'){
        const st = k.cyl(.012, .014, .5, WOOD, 6); st.position.set(.36, .78, .14); P.hold.add(st);
        lanna(k, P.hold, LANNA[2], .55, .44, 1.0, .14);
      }
    },
    /* 👤 เงาในเกม "ทายว่าใคร" ใส่ชุดเดียวกับตัวจริง (viewBox 110×150 · หัวอยู่ที่ 50,52) */
    npcShadow(k, c){
      const p = [];
      if(c.type === 'sabai' || c.type === 'lannaF') p.push('<path d="M30 96 26 142h48L70 96z"/>');
      if(c.type === 'raj' || c.type === 'pakama' || c.type === 'mohom') p.push('<ellipse cx="50" cy="104" rx="29" ry="13"/>');
      if(c.head === 'flower') p.push('<circle cx="76" cy="46" r="8"/>');
      if(c.hold === 'krathong') p.push('<path d="M72 98h24l-4 9H76z"/>');
      if(c.hold === 'lantern') p.push('<rect x="80" y="70" width="12" height="16" rx="4"/><path d="M84 86h3v24h-3z"/>');
      return p.join('');
    },
    greet(k, id, li){ return (li | 0) % 3 === 0 ? 'สุขสันต์วันลอยกระทงจ้า!' : ''; },

    /* 🦉 นกฮูกมาสคอตในเมือง: ทัดดอกกล้วยไม้ข้างหู + พวงมาลัยคล้องคอ */
    owlMascot(k, piv){
      /* ตัวนกฮูก = ทรงรีก้อนเดียว r .32 (×1.02, ×1.12, ×.9) กลางที่ y .46 ⇒ วางของให้แตะผิวพอดี (เห็นจากภาพจริง: รอบแรกมาลัยไปกองที่เท้า) */
      const fl = new k.THREE.Group(); fl.position.set(.21, .7, .15); fl.rotation.set(0, .55, -.25); piv.add(fl);
      for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2;
        const p = k.sphere(.075, i % 2 ? 0xb45ad8 : 0xcf86ee, 8); p.scale.set(1, .62, .4);
        p.position.set(Math.cos(a) * .07, Math.sin(a) * .07, 0); p.rotation.z = a; fl.add(p); }
      const ctr = k.sphere(.04, 0xffd34d, 6); ctr.position.z = .03; fl.add(ctr);
      /* พวงมาลัยคล้องอกใต้จะงอยปาก (ดอกมะลิขาวสลับกุหลาบแดง) */
      for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2;
        const f = k.sphere(.042, i % 3 ? WHITE : RED, 6);
        f.position.set(Math.sin(a) * .31, .32 - Math.max(0, Math.cos(a)) * .05, Math.cos(a) * .28); piv.add(f); }
    },

    /* 🏞️ ฉากหลังตัวละครหน้าแรก — สีเดิมทุกอย่าง (สีเมืองปกติ) · แขวนโคมล้านนาบนรั้ว + กระถางดาวเรือง */
    diorama(k, P){
      [-3.4, -1.2, 1.2, 3.4].forEach((x, i)=> lanna(k, P, LANNA[i % 4], .6, x, .95, -2.4));
      marigoldPot(k, P, -1.6, -1.9);
      marigoldPot(k, P, 1.7, -2.0);
    },

    /* 🌼 เควสต์ "แจกดอกไม้" — กลไกกลาง `festvisit` (เดินไปแตะคุยตามรายชื่อ แล้วกลับไปส่งน้องดาว) */
    visit: {
      emoji: '🌼', mark: '🏮',
      title: 'แจกดอกไม้ทำกระทง',
      ask: n => 'ช่วยหนูเอาดอกไม้ไปแจกเพื่อนบ้าน ' + n + ' คนตามรายชื่อหน่อยนะ ทุกคนจะได้ทำกระทงสวยๆ กัน!',
      go: 'ไปแจกดอกไม้กัน!',
      hint: 'เดินไปแตะคุยกับทุกคนในรายชื่อ',
      got: name => 'ให้ดอกไม้' + name + 'แล้ว! ' + name + 'ขอบคุณมากเลย',
      done: 'ทุกคนได้ดอกไม้ครบแล้ว ขอบคุณนะ สุขสันต์วันลอยกระทง!',
    },

    /* ================= ✨ ชั้นบรรยากาศที่ขยับได้ (hook `ambient` ใน js/house.js) =================
       ① โคมลอย 24 ดวงลอยขึ้นฟ้ารอบตัวเด็กแล้ววนกลับมาเกิดใหม่ (ห่างตัวเด็กเกินก็ย้ายมาใกล้ — เห็นเสมอทุกที่ในเมือง)
          ผู้ใช้สั่ง 2026-10-28: "โคมน้อยลงนิดนึง ให้ดูเป็นโคมมากกว่านี้" — เดิม 34 ดวงทรงป้อม + ลูกแสงกลมโต ดูเป็นลูกไฟ
          ⇒ **ทรง "โคมยี่เป็ง"** (ผู้ใช้สั่งรอบ 2): กระดาษสาขาวทรงกระบอกสูง หัวมน ปากล่างกว้างเกือบเท่าตัว
            ทั้งดวงเรืองทอง-ส้มจากไฟข้างใน (ปากล่างเหลืองนวลเกือบขาว → หัวโคมส้มเข้ม · ไล่สีด้วย vertex color)
            · รอยต่อกระดาษ 8 แผ่น (เฉดสลับจางๆ) · ห่วงลวด + ลวดไขว้ถือเชื้อเพลิง · แสงเรืองทรงรีตามตัวโคม (ไม่ใช่ลูกกลม)
       ② กระทงไหลตามแม่น้ำ/คลอง (หลบใต้สะพาน) + ลอยวนในบ่อ
       🔒 InstancedMesh ทั้งหมด = **7 draw call** ทั้งชั้น ไม่ว่าจะมีกี่ดวง · ไม่มี PointLight · ไม่สร้าง object ระหว่างเล่น
       ⚠ `frustumCulled = false` — ทรงกลมขอบเขตของ InstancedMesh ไม่รู้ตำแหน่งแต่ละชิ้น จะถูกตัดทิ้งผิดๆ */
    ambient(k, C){
      const T = k.THREE, root = new T.Group();
      const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), E = new T.Euler();
      const mergeGeos = list => {
        let n = 0;
        const parts = list.map(([geo, m]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); n += g.attributes.position.count; return g; });
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
        let o = 0;
        parts.forEach(g=>{ pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); });
        const out = new T.BufferGeometry();
        out.setAttribute('position', new T.BufferAttribute(pos, 3));
        out.setAttribute('normal', new T.BufferAttribute(nor, 3));
        return out;
      };
      const at = (x, y, z, rx, ry, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, 0, 'YXZ')), new T.Vector3(sx || 1, sy || 1, sz || 1));
      const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(m); return m; };
      const white = () => k.mat(0xffffff).clone();

      /* ---- ① โคมลอย ---- */
      const NL = 24;
      /* ทรงโคมยี่เป็ง: กระบอกสูงผนังเกือบตรง (กว้างขึ้นนิดทางบน) หัวมน ปากล่างเปิดกว้าง (หมุนเส้นโปรไฟล์ = LatheGeometry) */
      const prof = [[.165, 0], [.172, .08], [.182, .3], [.19, .52], [.188, .62], [.172, .69], [.13, .74], [.065, .77], [0, .78]]
        .map(([r, y]) => new T.Vector2(r, y));
      const lGeo = new T.LatheGeometry(prof, 16).toNonIndexed();
      {
        /* สีต่อจุด = ไฟข้างในส่องกระดาษ: ปากล่างเกือบขาว → หัวโคมเข้ม · แผ่นกระดาษ 8 แผ่นเฉดสลับ (เห็นรอยต่อแผ่น)
           (คูณกับสีประจำดวงของ InstancedMesh อีกชั้น) */
        const pos = lGeo.attributes.position, col = new Float32Array(pos.count * 3);
        for(let t = 0; t < pos.count; t += 3){
          const cx = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3, cz = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3;
          const panel = Math.floor(((Math.atan2(cz, cx) + Math.PI) / (Math.PI * 2)) * 8) % 8;
          const pf = panel % 2 ? .93 : 1;
          for(let v = t; v < t + 3; v++){
            /* ไฟอยู่ที่ปากล่าง ⇒ ล่างสว่างเกือบขาวอมเหลือง → กลางทอง → หัวส้มเข้ม (โค้งเร็วช่วงล่าง เหมือนแสงเทียนส่องกระดาษ) */
            const h = Math.pow(Math.min(1, pos.getY(v) / .78), .8);
            col[v * 3]     = pf * (1 - h * .08);
            col[v * 3 + 1] = pf * (.96 - h * .5);
            col[v * 3 + 2] = pf * (.74 - h * .62);
          }
        }
        lGeo.setAttribute('color', new T.BufferAttribute(col, 3));
      }
      const lBody = inst(lGeo, new T.MeshBasicMaterial({color:0xffffff, vertexColors:true, side:T.DoubleSide}), NL);
      /* ห่วงไม้ไผ่ที่ปากโคม + ลวดไขว้ถือเชื้อเพลิง (ก้อนเดียว = draw call เดียว) */
      const lRim = inst(mergeGeos([[new T.TorusGeometry(.165, .012, 4, 16), at(0, 0, 0, Math.PI / 2)],
                                   [new T.BoxGeometry(.33, .008, .008), at(0, .005, 0, 0, Math.PI / 4)],
                                   [new T.BoxGeometry(.33, .008, .008), at(0, .005, 0, 0, -Math.PI / 4)]]), k.mat(0x6b4420), NL);
      /* เชื้อเพลิงที่ลุกอยู่กลางปากโคม */
      const lFire = inst(mergeGeos([[new T.SphereGeometry(.045, 8, 6), at(0, 0, 0, 0, 0, 1, 1.5, 1)]]), new T.MeshBasicMaterial({color:0xfff2b0}), NL);
      /* แสงเรืองรอบโคม — **ทรงรีตามตัวโคม** (ลูกกลมโตเดิมทำให้ทั้งดวงดูเป็นลูกไฟ) · โปร่งแบบบวกแสง · ไม่เขียน depth */
      const lHalo = inst(mergeGeos([[new T.SphereGeometry(.27, 12, 8), at(0, 0, 0, 0, 0, 1, 1.55, 1)]]),
                         new T.MeshBasicMaterial({color:0xffa640, transparent:true, opacity:.13,
                            blending:T.AdditiveBlending, depthWrite:false}), NL);
      /* สีกระดาษประจำดวง — **ขาวอมอุ่นแทบทั้งหมด** (โคมยี่เป็งเป็นกระดาษสาขาว สีทอง-ส้มมาจากเฉดไล่ของไฟข้างใน)
         ต่างกันแค่ความอุ่นเล็กน้อยให้ทั้งฟ้าไม่แข็งเป็นสีเดียว */
      const LCOL = [0xffffff, 0xfff6e6, 0xffeedd, 0xfffaf0, 0xfff1d6].map(c => new T.Color(c));
      const L = [];
      const R = () => Math.random();
      const spawnL = (l, cx, cz, first) => {
        const a = R() * Math.PI * 2, d = 3 + R() * 11;
        l.x = cx + Math.cos(a) * d; l.z = cz + Math.sin(a) * d;
        l.y = first ? 2.5 + R() * 8.5 : 2.2 + R() * 1.2;
        l.sp = .26 + R() * .2; l.ph = R() * 6.28; l.s = .78 + R() * .34;
      };
      for(let i = 0; i < NL; i++){ const l = {}; spawnL(l, 0, 0, true); L.push(l); lBody.setColorAt(i, LCOL[i % LCOL.length]); }
      if(lBody.instanceColor) lBody.instanceColor.needsUpdate = true;

      /* ---- ② กระทงไหล — เส้นทางเป็นพิกัดช่อง (หลบสะพาน: แม่น้ำ z11-12/35-36/52-53 · คลอง x19-20) ---- */
      const base = mergeGeos([[new T.CylinderGeometry(.2, .18, .1, 10), at(0, .05, 0)]]);
      const crownParts = [];
      for(let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2;
        crownParts.push([new T.ConeGeometry(.055, .16, 4), at(Math.sin(a) * .17, .13, Math.cos(a) * .17, .55, a)]); }
      const crown = mergeGeos(crownParts);
      const flParts = [];
      for(let i = 0; i < 4; i++){ const a = i / 4 * Math.PI * 2 + .4;
        flParts.push([new T.SphereGeometry(.045, 6, 4), at(Math.cos(a) * .09, .14, Math.sin(a) * .09)]); }
      const flowers = mergeGeos(flParts);
      const candle = mergeGeos([[new T.CylinderGeometry(.022, .024, .12, 6), at(0, .19, 0)]]);
      const flame = mergeGeos([[new T.ConeGeometry(.035, .09, 6), at(0, .3, 0)]]);
      const ROUTES = [];
      [[13.5, 34], [37.5, 51], [54.5, 64.5]].forEach(([a, b])=>{ for(let i = 0; i < 3; i++) ROUTES.push({kind:'line', x0:28.5, z0:b, x1:28.5, z1:a, o:i / 3}); });
      [[11.5, 18], [21.5, 27.2]].forEach(([a, b])=>{ for(let i = 0; i < 2; i++) ROUTES.push({kind:'line', x0:a, z0:17.5, x1:b, z1:17.5, o:i / 2}); });
      for(let i = 0; i < 5; i++) ROUTES.push({kind:'ring', cx:5.8, cz:17.6, rx:2.6, rz:4.4, o:i / 5});
      /* ⚠ ตัดเส้นทางที่ไม่ได้อยู่บนน้ำจริงทิ้ง (ผังเมืองขยับในอนาคต = ไม่ลอยบนหญ้า) */
      const onWater = r => r.kind === 'ring' ? C.isWater(Math.round(r.cx), Math.round(r.cz))
        : [0, .5, 1].every(t => C.isWater(Math.round(r.x0 + (r.x1 - r.x0) * t), Math.round(r.z0 + (r.z1 - r.z0) * t)));
      const RT = ROUTES.filter(onWater);
      const NK = RT.length;
      const kBase = inst(base, k.mat(BAN), Math.max(1, NK));
      const kCrown = inst(crown, white(), Math.max(1, NK));
      const kFl = inst(flowers, white(), Math.max(1, NK));
      const kCd = inst(candle, k.mat(WHITE), Math.max(1, NK));
      const kFm = inst(flame, new T.MeshBasicMaterial({color:0xffc53d}), Math.max(1, NK));
      const CROWN = [0x86c95e, 0xb8e08e, 0xe8bc78].map(c => new T.Color(c));
      const FLW = [PINK, MARI, 0xfff4e4, 0xb47fe2].map(c => new T.Color(c));
      RT.forEach((r, i)=>{ kCrown.setColorAt(i, CROWN[i % 3]); kFl.setColorAt(i, FLW[(i * 7) % 4]); });
      [kCrown, kFl].forEach(m => { if(m.instanceColor) m.instanceColor.needsUpdate = true; });
      if(!NK) [kBase, kCrown, kFl, kCd, kFm].forEach(m => { m.count = 0; });
      const parts = [kBase, kCrown, kFl, kCd, kFm];

      return {
        group: root,
        update(t, dt, ctx){
          const s = t * .001, cx = ctx.cx, cz = ctx.cz;
          /* ① โคมลอย */
          for(let i = 0; i < NL; i++){
            const l = L[i];
            l.y += l.sp * Math.min(.1, dt);
            if(l.y > 11.5 || Math.hypot(l.x - cx, l.z - cz) > 16) spawnL(l, cx, cz, false);
            const sw = Math.sin(s * .7 + l.ph) * .35;
            const sc = l.s * Math.min(1, (l.y - 2.2) / 1.2);   /* โผล่ขึ้นมาค่อยๆ ใหญ่ ไม่วาบขึ้นมา */
            V.set(l.x + sw, l.y, l.z + Math.cos(s * .5 + l.ph) * .3);
            E.set(Math.sin(s + l.ph) * .08, 0, Math.cos(s * 1.2 + l.ph) * .08); Q.setFromEuler(E);
            S.setScalar(Math.max(.01, sc));
            M.compose(V, Q, S); lBody.setMatrixAt(i, M); lRim.setMatrixAt(i, M);
            V.y += .02 * sc; S.setScalar(Math.max(.01, sc * (1 + Math.sin(s * 9 + l.ph) * .12))); M.compose(V, Q, S); lFire.setMatrixAt(i, M);
            V.y += .34 * sc; S.setScalar(Math.max(.01, sc * (1 + Math.sin(s * 3 + l.ph) * .06))); M.compose(V, Q, S); lHalo.setMatrixAt(i, M);
          }
          [lBody, lRim, lFire, lHalo].forEach(m => { m.instanceMatrix.needsUpdate = true; });
          /* ② กระทง */
          for(let i = 0; i < NK; i++){
            const r = RT[i];
            let x, z, fade = 1;
            if(r.kind === 'ring'){
              const a = s * .05 + r.o * Math.PI * 2;
              x = r.cx + Math.cos(a) * r.rx; z = r.cz + Math.sin(a) * r.rz;
            }else{
              const len = Math.hypot(r.x1 - r.x0, r.z1 - r.z0);
              const u = ((s * .22 / Math.max(1, len)) + r.o) % 1;
              x = r.x0 + (r.x1 - r.x0) * u; z = r.z0 + (r.z1 - r.z0) * u;
              fade = Math.min(1, u * len / .8, (1 - u) * len / .8);   /* ต้นทาง/ปลายทาง ค่อยๆ โผล่-หาย (ไม่วาบ) */
            }
            V.set(C.wx(x), C.waterY + .02 + Math.sin(s * 2 + i) * .02, C.wz(z));
            E.set(Math.sin(s * 1.3 + i) * .05, s * .3 + i, Math.cos(s * 1.1 + i) * .05); Q.setFromEuler(E);
            S.setScalar(Math.max(.01, fade * 1.7));
            M.compose(V, Q, S);
            for(let p = 0; p < parts.length; p++) parts[p].setMatrixAt(i, M);
          }
          if(NK) parts.forEach(m => { m.instanceMatrix.needsUpdate = true; });
        },
      };
    },

    /* 🎵 เพลงเทศกาล 2 เพลง — กติกาเดียวกับเพลงฟาร์ม (ข้อ 48): sine ล้วน · ไม่มีกลอง · คีย์ C / Am ·
       ทำนอง C4-C6 · ใช้บันไดเสียงไทย 5 เสียง (โด เร มี ซอล ลา) ให้ได้สำเนียงไทย
       🔒 **แต่งใหม่ทั้งหมด ไม่ใช้ทำนองเพลง "รำวงลอยกระทง"** (ยังมีลิขสิทธิ์) · 128 จังหวะหารลูปเบส/คอร์ด 16 ลงตัว */
    music(k, seq){
      const P1 = `E5:1 G5:1 A5:1 G5:1  E5:1 D5:1 C5:2  D5:1 E5:1 G5:1 E5:1  D5:2 C5:2`;
      const P2 = `C5:1 D5:1 E5:1 G5:1  A5:2 G5:2  E5:1 G5:1 A5:1 C6:1  A5:2 G5:2`;
      const P3 = `G5:1 A5:1 G5:1 E5:1  D5:1 E5:1 G5:2  E5:1 D5:1 C5:1 D5:1  E5:4`;
      const P4 = `A4:1 C5:1 D5:1 E5:1  G5:2 E5:2  D5:1 C5:1 A4:1 D5:1  C5:3 _:1`;
      const Q1 = `A4:1 C5:1 D5:1 E5:1  G5:2 E5:2  D5:1 E5:1 D5:1 C5:1  A4:4`;
      const Q2 = `E5:1 G5:1 A5:1 G5:1  E5:2 D5:2  C5:1 D5:1 E5:1 G5:1  E5:4`;
      const Q3 = `A5:2 G5:1 E5:1  G5:2 E5:1 D5:1  C5:1 D5:1 E5:1 C5:1  D5:4`;
      const Q4 = `C5:1 E5:1 D5:1 C5:1  A4:2 C5:2  D5:1 E5:1 G5:1 E5:1  A4:3 _:1`;
      const beat = c => `_:1 ${c}:.5 _:.5 _:1 ${c}:.5 _:.5`;
      return [
        /* "กระทงลอยริมน้ำ" · C major (ห้าเสียงไทย) · 108 bpm · 128 จังหวะ ≈ 71 วิ */
        {name:'กระทงลอยริมน้ำ', bpm:108,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq([P1, P2, P3, P4, P2, P3, P1, P4].join(' ')),
           bass:  seq(`C3:1 G3:1 C3:1 G3:1  A3:1 E3:1 A3:1 E3:1  F3:1 C3:1 F3:1 C3:1  G3:1 D3:1 G3:1 D3:1`),
           chord: seq([beat('C4+E4+G4'), beat('A3+C4+E4'), beat('A3+C4+F4'), beat('B3+D4+G4')].join(' ')),
         }},
        /* "โคมลอยเต็มฟ้า" · A minor (ห้าเสียงไทย) · 104 bpm · 128 จังหวะ ≈ 74 วิ */
        {name:'โคมลอยเต็มฟ้า', bpm:104,
         voices:{lead:'piano', bass:'piano', chord:'pianoCh'},
         layers:{
           lead:  seq([Q1, Q2, Q3, Q4, Q2, Q1, Q3, Q4].join(' ')),
           bass:  seq(`A3:1 E3:1 A3:1 E3:1  F3:1 C3:1 F3:1 C3:1  C3:1 G3:1 C3:1 G3:1  E3:1 B3:1 E3:1 G3:1`),
           chord: seq([beat('A3+C4+E4'), beat('A3+C4+F4'), beat('C4+E4+G4'), beat('B3+E4+G4')].join(' ')),
         }},
      ];
    },
  };

  /* 🧑 ไอคอนหน้า NPC เทศกาล (ฟองคำพูด · หน้ารายละเอียด) + ไอคอนชุดไทยในหน้าไฮไลต์ — SVG ทั้งหมด */
  const IC = window.HouseIcons;
  if(IC && IC.add){
    IC.add('fest-bua', () =>
        '<circle cx="32" cy="34" r="20" fill="#ffe1c2" stroke="#e8b48a" stroke-width="2"/>'
      + '<path d="M12 30 Q14 12 32 12 Q50 12 52 30 Q46 20 32 20 Q18 20 12 30 Z" fill="#d9d3cc" stroke="#a8a29a" stroke-width="2"/>'
      + '<circle cx="32" cy="9" r="7" fill="#d9d3cc" stroke="#a8a29a" stroke-width="2"/>'
      + '<g transform="translate(46 14)"><circle cx="0" cy="-4" r="3.4" fill="#d8a0f0"/><circle cx="4" cy="0" r="3.4" fill="#c084e6"/><circle cx="0" cy="4" r="3.4" fill="#d8a0f0"/><circle cx="-4" cy="0" r="3.4" fill="#c084e6"/><circle r="2" fill="#ffd34d"/></g>'
      + '<path d="M24 34 q3-3 6 0 M34 34 q3-3 6 0" stroke="#3b2a1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      + '<circle cx="22" cy="41" r="2.6" fill="#ffb3c7"/><circle cx="42" cy="41" r="2.6" fill="#ffb3c7"/>'
      + '<path d="M26 44 q6 5 12 0" stroke="#3b2a1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      + '<path d="M14 58 Q32 50 50 58" stroke="#fffaf2" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="32" cy="55" r="2.6" fill="#e8473a"/>');
    IC.add('fest-dao', () =>
        '<circle cx="32" cy="34" r="20" fill="#fff0de" stroke="#e8b48a" stroke-width="2"/>'
      + '<path d="M12 34 Q10 12 32 12 Q54 12 52 34 Q48 22 40 21 Q32 26 22 22 Q14 24 12 34 Z" fill="#6b4423" stroke="#4a2e16" stroke-width="2"/>'
      + '<g transform="translate(48 18)"><circle cx="0" cy="-4" r="3.6" fill="#fff4e4"/><circle cx="4" cy="0" r="3.6" fill="#fff4e4"/><circle cx="0" cy="4" r="3.6" fill="#fff4e4"/><circle cx="-4" cy="0" r="3.6" fill="#fff4e4"/><circle r="2.2" fill="#ffb12e"/></g>'
      + '<circle cx="25" cy="34" r="3" fill="#33261d"/><circle cx="39" cy="34" r="3" fill="#33261d"/><circle cx="26" cy="33" r="1" fill="#fff"/><circle cx="40" cy="33" r="1" fill="#fff"/>'
      + '<circle cx="21" cy="41" r="2.6" fill="#ffb3c7"/><circle cx="43" cy="41" r="2.6" fill="#ffb3c7"/>'
      + '<path d="M26 43 q6 6 12 0" stroke="#3b2a1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
    IC.add('fest-thai', () =>
        '<path d="M20 30 L24 12 Q32 16 40 12 L44 30 Z" fill="#ffd9e6" stroke="#d9608a" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M22 14 L44 30" stroke="#f4c542" stroke-width="5" stroke-linecap="round"/>'
      + '<path d="M20 30 H44 L47 58 H17 Z" fill="#7a3f8c" stroke="#5a2a68" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M18 52 H46" stroke="#f4c542" stroke-width="3"/><path d="M19 31 H45" stroke="#f4c542" stroke-width="2.6"/>'
      + '<g transform="translate(46 9)"><circle cx="0" cy="-3.4" r="3" fill="#d8a0f0"/><circle cx="3.4" cy="0" r="3" fill="#c084e6"/><circle cx="0" cy="3.4" r="3" fill="#d8a0f0"/><circle cx="-3.4" cy="0" r="3" fill="#c084e6"/><circle r="1.8" fill="#ffd34d"/></g>');
  }
  SPEC.highlights.forEach(h => { if(h.icon === '__CUR__') h.icon = SPEC.currency.icon; });
  HouseEvent.register(SPEC);
})();
