/* ================= 🪷 ธีมลอยกระทงของทั้งแอป (ข้อ 59 · แบบเดียวกับข้อ 58.13 ของฮาโลวีน) =================
   โหลดโดย js/app-festival.js เฉพาะช่วงเทศกาล (22–28 พ.ย. 2569) · คู่กับ css/events/loykrathong.css
   ผู้ใช้สั่ง 2026-10-25:
     • หน้าเลือกเด็ก — **พื้นล่างเป็นน้ำ** · กลางคืน = กระทงลอยในน้ำ + **โคมลอยแทนดาว**
                                       · กลางวัน = แม่น้ำ + **เรือแทนกระทง** (ของลอยกลางวันยังเป็นลูกโป่งเดิม)
     • ธีมกลางคืนเป็นค่าเริ่มต้น (สลับได้ ไม่บันทึก — ตัวโหลดกลางจัดการให้)
   ⚠ ของประดับทุกชิ้น `pointer-events:none` + aria-hidden — ห้ามบังปุ่ม/การ์ด/โจทย์
   ⚠ ไอคอนเป็น SVG ทั้งหมด (กฎถาวรของโปรเจกต์) · ธีมเด็ก 5 ขวบ: สดใส ยิ้มแย้ม */
(function(){
  if(!window.OwlAppFest) return;

  /* 🏮 โคมลอยแบบ "โคมยี่เป็ง" (ผู้ใช้สั่ง 2026-10-28) — กระดาษสาสีขาวทรงกระบอกสูง หัวมน ปากล่างกว้างเกือบเท่าตัว
     จุดไฟแล้ว **ทั้งดวงเรืองสีทอง-ส้มจากไฟข้างใน**: ปากล่างสว่างเกือบขาว → หัวโคมส้มเข้ม (ไล่สีด้วย gradient)
     + รอยต่อกระดาษจางๆ + ห่วงลวด/ลวดไขว้ที่ปาก + เชื้อเพลิงลุกกลางปากโคม · ไม่มีจุดสะท้อนแสงขาว (โคมเรืองเอง ไม่ใช่ของมันวาว)
     ⚠ ต้องมี width/height เป็น em (ขนาดของลอยคุมด้วย font-size · บทเรียนลูกโป่งฮาโลวีน)
     ⚠ ห่อด้วย `.flk-sway` (โยกเบาๆ) แยกจากตัวลอยที่ยก/ย่อ (element เดียวมี transform 2 ระบบไม่ได้)
     ⚠ id ของ gradient ต้องไม่ซ้ำกันทุกดวง (โคมหลายดวงอยู่ในหน้าเดียวกัน) */
  let lanId = 0;
  const LANTERN = (c) => { const id = 'flkg' + (++lanId);
    return '<span class="flk-sway"><svg viewBox="0 0 30 46" width="1em" height="1.53em" aria-hidden="true">'
    + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient></defs>'
    + '<ellipse cx="15" cy="24" rx="15" ry="21" fill="' + c[1] + '" opacity=".2"/>'
    + '<path d="M5.8 7.6 Q5.8 1.6 15 1.6 Q24.2 1.6 24.2 7.6 L23.6 37 Q15 38.5 6.4 37 Z" fill="url(#' + id + ')" stroke="' + c[0] + '" stroke-width=".7" stroke-opacity=".6"/>'
    + '<path d="M10.3 2.6 Q9.8 20 10.4 37.7 M15 1.6 V38.4 M19.7 2.6 Q20.2 20 19.6 37.7" stroke="' + c[0] + '" stroke-width=".7" fill="none" opacity=".3"/>'
    + '<ellipse class="flk-in" cx="15" cy="31" rx="7.4" ry="6" fill="#fffbe6" opacity=".55"/>'
    + '<ellipse cx="15" cy="37.2" rx="8.6" ry="1.7" fill="none" stroke="#7a4a20" stroke-width=".9"/>'
    + '<path d="M6.6 37.2 L15 39.2 L23.4 37.2" stroke="#7a4a20" stroke-width=".6" fill="none"/>'
    + '<ellipse class="flk-fire" cx="15" cy="38.6" rx="2.6" ry="2" fill="#fff4b8" stroke="#ffb12e" stroke-width=".7"/></svg></span>'; };
  /* โทนทอง-ส้มของกระดาษที่มีไฟข้างใน [หัวโคม, กลาง, ปากล่าง] — โทนอุ่นล้วน (โคมยี่เป็งเป็นกระดาษขาว สีมาจากไฟ) */
  const LCOL = [['#e8742a', '#ffab45', '#fff1b8'], ['#ef8a2e', '#ffbe55', '#fff5c8'],
                ['#e06a2a', '#ff9f45', '#ffe6a8'], ['#f29a33', '#ffc766', '#fff7d2']];

  /* 🛶 กระทงลอยน้ำ (กลางคืน) — **หลายแบบ** (ผู้ใช้สั่ง 2026-10-28): ฐาน 4 แบบ × ของประดับ 4 แบบ × สีดอกไม้
     ใบตองพับ · กาบกล้วยซ้อนชั้น · ขนมปัง · ทรงดอกบัว — ทุกใบมีเทียนเปลวไฟไหวๆ + ธูป + แสงเรืองบนผิวน้ำ
     ลำดับวาด: ไฟ/ธูป/เทียน/ของประดับด้านหลัง → ตัวกระทง → ดอกไม้/ของประดับด้านหน้า (ของหลังจมอยู่ในกระทงเหมือนปักจริง) */
  const PATH_ST = ' stroke-width="2.4" stroke-linejoin="round"/>';
  const KT_BASE = {
    leaf: () => '<path d="M10 66 L16 48 L22 66 L28 45 L34 66 L40 43 L46 66 L52 42 L58 66 L64 42 L70 66 L76 43 L82 66 L88 45 L94 66 L100 48 L106 66 Z" fill="#86c95e" stroke="#4f8a35"' + PATH_ST
      + '<path d="M6 66 H114 Q110 82 90 84 H30 Q10 82 6 66 Z" fill="#7cb84f" stroke="#4f8a35"' + PATH_ST,
    /* กาบกล้วย = กลีบมน 2 ชั้นสีเขียวอ่อน + ตัวกระทงสีครีมมีวงข้อกาบ */
    trunk: () => '<path d="M10 66' + [16, 28, 40, 52, 64, 76, 88, 100].map(c => ' C' + (c - 6) + ' 48 ' + (c + 6) + ' 48 ' + (c + 6) + ' 66').join('') + ' Z" fill="#cfe6a6" stroke="#7fa055"' + PATH_ST
      + '<path d="M16 68' + [22, 34, 46, 58, 70, 82, 94].map(c => ' C' + (c - 6) + ' 54 ' + (c + 6) + ' 54 ' + (c + 6) + ' 68').join('') + ' Z" fill="#e8f3cc" stroke="#7fa055" stroke-width="2"/>'
      + '<path d="M6 66 H114 Q110 82 90 84 H30 Q10 82 6 66 Z" fill="#f3eed6" stroke="#b0a66a"' + PATH_ST
      + '<path d="M12 72 H108 M20 78 H100" stroke="#d6cc98" stroke-width="2" stroke-linecap="round"/>',
    /* ขนมปัง = ก้อนกลมนูน สีน้ำตาลทอง มีเงาเปลือกกับรอยงา (ปลากินได้ — ยายบัวเล่าในเมือง) */
    bread: () => '<path d="M8 70 Q8 50 60 48 Q112 50 112 70 Q110 84 88 85 H32 Q10 84 8 70 Z" fill="#e0a95e" stroke="#9c6428"' + PATH_ST
      + '<path d="M22 58 Q60 50 98 58" stroke="#f6d39a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>'
      + [[36, 72], [58, 76], [80, 71], [26, 78], [94, 78], [70, 66]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="2.6" ry="1.5" fill="#a86a2c" opacity=".55"/>').join(''),
    /* ทรงดอกบัว = กลีบแหลม 2 ชั้น (สีตามดอกไม้) บนฐานใบตองเตี้ย */
    lotus: (fl) => {
      const pet = (cx, w, top, bot, f, st) => '<path d="M' + (cx - w) + ' ' + bot + ' Q' + (cx - w) + ' ' + (top + 10) + ' ' + cx + ' ' + top
        + ' Q' + (cx + w) + ' ' + (top + 10) + ' ' + (cx + w) + ' ' + bot + ' Z" fill="' + f + '" stroke="' + st + '" stroke-width="2" stroke-linejoin="round"/>';
      const st = fl.dk, back = fl.lt;
      return '<path d="M12 70 H108 Q104 84 84 85 H36 Q16 84 12 70 Z" fill="#7cb84f" stroke="#4f8a35"' + PATH_ST
        + [24, 42, 60, 78, 96].map(x => pet(x, 11, 38, 72, back, st)).join('')
        + [33, 51, 69, 87].map(x => pet(x, 12, 48, 74, fl.c, st)).join('');
    },
  };
  const KT_TOP_BACK = {
    bud: '<path d="M86 60 Q88 46 85 34" stroke="#4f8a35" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      + '<path d="M85 18 Q94 28 85 38 Q76 28 85 18 Z" fill="#ff8fb8" stroke="#d9608a" stroke-width="1.6" stroke-linejoin="round"/>',
    flags: '<path d="M28 62 V18 M94 62 V20" stroke="#8d5a3a" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M28 18 l15 6.5 -15 6.5 z" fill="#e8473a"/><path d="M94 20 l-15 6.5 15 6.5 z" fill="#4aa3df"/>',
  };
  const KT_TOP_FRONT = {
    garland: '<path d="M36 60 Q60 74 84 60" stroke="#e9dfc8" stroke-width="1.4" fill="none"/>'
      + [[36, 60], [42, 64.4], [48, 67.4], [54, 69], [60, 69.4], [66, 69], [72, 67.4], [78, 64.4], [84, 60]]
          .map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="3.6" fill="' + (i === 4 ? '#e8473a' : '#fffaf2') + '" stroke="#d9cbb0" stroke-width="1"/>').join('')
      + '<path d="M60 73 V81" stroke="#f4c542" stroke-width="3.4" stroke-linecap="round"/>',
    marigold: [[20, 66], [100, 66]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#ffb12e" stroke="#e0731a" stroke-width="1.6"/>'
      + '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#e0731a" opacity=".6"/>').join(''),
  };
  const FL = {
    pink:   {c:'#ff8fb8', lt:'#ffc2d6', dk:'#d9608a'},
    yellow: {c:'#ffb12e', lt:'#ffd98a', dk:'#d98a1e'},
    white:  {c:'#fff4e4', lt:'#ffffff', dk:'#d9b8a0'},
    purple: {c:'#b47fe2', lt:'#dcc0f5', dk:'#8a52c0'},
  };
  const KRATHONG = (d) => {
    const fl = FL[d.f] || FL.pink, base = KT_BASE[d.b] || KT_BASE.leaf;
    const fy = d.b === 'bread' ? 59 : 64;
    return '<svg viewBox="0 0 120 92" aria-hidden="true">'
      + '<ellipse cx="60" cy="84" rx="56" ry="8" fill="#ffd27a" opacity=".22"/>'
      + '<g class="flk-flame"><ellipse cx="60" cy="18" rx="16" ry="18" fill="#ffd27a" opacity=".35"/>'
      + '<path d="M60 4 Q67 14 60 22 Q53 14 60 4 Z" fill="#ffc53d" stroke="#f08a24" stroke-width="1.4"/></g>'
      + (d.i === 3 ? '<path d="M50 54 L46 26 M54 54 L53 24 M70 54 L74 26" stroke="#b5523b" stroke-width="2.4" stroke-linecap="round"/>'
                     + '<circle cx="46" cy="25" r="2.6" fill="#ff6a3d"/><circle cx="53" cy="23" r="2.6" fill="#ff6a3d"/><circle cx="74" cy="25" r="2.6" fill="#ff6a3d"/>'
                   : '<path d="M50 54 L47 26 M70 54 L73 26" stroke="#b5523b" stroke-width="2.4" stroke-linecap="round"/>'
                     + '<circle cx="47" cy="25" r="2.6" fill="#ff6a3d"/><circle cx="73" cy="25" r="2.6" fill="#ff6a3d"/>')
      + '<rect x="55.5" y="24" width="9" height="30" rx="3" fill="#fffaf0" stroke="#d9cbb0" stroke-width="1.4"/>'
      + (KT_TOP_BACK[d.t] || '')
      + base(fl)
      + (d.b === 'lotus' ? '' : [26, 42, 78, 94].map(x => '<circle cx="' + x + '" cy="' + fy + '" r="7" fill="' + fl.c + '" stroke="#ffffff" stroke-width="1.6"/><circle cx="' + x + '" cy="' + fy + '" r="2.6" fill="#ffd34d"/>').join(''))
      + (KT_TOP_FRONT[d.t] || '')
      + '</svg>';
  };
  /* 6 แบบไม่ซ้ำกัน — สุ่มลงช่องทุกครั้งที่เปิดหน้า (ช่อง = ระยะใกล้-ไกลบนผืนน้ำ ดู CSS) */
  const KT_SET = [
    {b:'leaf',  f:'pink',   t:'bud',      i:2},
    {b:'bread', f:'yellow', t:'flags',    i:3},
    {b:'lotus', f:'pink',   t:'',         i:2},
    {b:'trunk', f:'purple', t:'garland',  i:3},
    {b:'leaf',  f:'white',  t:'marigold', i:3},
    {b:'lotus', f:'purple', t:'bud',      i:2},
    {b:'trunk', f:'yellow', t:'flags',    i:2},
    {b:'bread', f:'pink',   t:'garland',  i:2},
  ];

  /* ⛵ เรือพาย (กลางวัน) — เด็กสวมงอบพายเรือ บรรทุกตะกร้าดอกไม้ · หน้ายิ้มแก้มชมพู */
  const BOAT = (hull, shirt, cargo) => '<svg viewBox="0 0 220 120" aria-hidden="true">'
    + '<ellipse cx="110" cy="112" rx="96" ry="7" fill="#ffffff" opacity=".35"/>'
    + '<g class="flk-paddle"><path d="M146 46 L170 104" stroke="#8d5a3a" stroke-width="5" stroke-linecap="round"/>'
    + '<ellipse cx="172" cy="106" rx="7" ry="12" transform="rotate(-24 172 106)" fill="#c98d4e"/></g>'
    + '<path d="M14 80 Q20 108 70 108 H150 Q200 108 208 80 Q204 88 196 88 H26 Q18 88 14 80 Z" fill="' + hull + '" stroke="#5a3a22" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M22 90 H198" stroke="#5a3a22" stroke-width="2" opacity=".35"/>'
    /* คนพาย */
    + '<path d="M118 86 Q116 62 132 58 Q148 62 146 86 Z" fill="' + shirt + '" stroke="#3a2a1a" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<circle cx="132" cy="46" r="13" fill="#ffe1c2" stroke="#e8b48a" stroke-width="2"/>'
    + '<circle cx="127.5" cy="46" r="1.8" fill="#33261d"/><circle cx="136.5" cy="46" r="1.8" fill="#33261d"/>'
    + '<circle cx="124" cy="51" r="2.2" fill="#ffb3c7"/><circle cx="140" cy="51" r="2.2" fill="#ffb3c7"/>'
    + '<path d="M128.5 52 q3.5 3 7 0" stroke="#3a2a1a" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    + '<path d="M108 38 Q132 16 156 38 Q132 32 108 38 Z" fill="#e8c874" stroke="#a8823a" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M132 23 V18" stroke="#a8823a" stroke-width="2.4" stroke-linecap="round"/>'
    + '<path d="M140 64 L150 52" stroke="#ffe1c2" stroke-width="5" stroke-linecap="round"/>'
    /* ตะกร้าของบนเรือ */
    + '<path d="M44 86 L48 68 H84 L88 86 Z" fill="#c9a26b" stroke="#8d6e4a" stroke-width="2.4" stroke-linejoin="round"/>'
    + cargo + '</svg>';
  const CARGO_FLOWER = '<circle cx="56" cy="64" r="6" fill="#ff8fb8"/><circle cx="68" cy="61" r="6" fill="#ffb12e"/><circle cx="78" cy="65" r="6" fill="#b47fe2"/><circle cx="62" cy="66" r="2.4" fill="#ffd34d"/><circle cx="72" cy="63" r="2.4" fill="#ffd34d"/>';
  const CARGO_FRUIT = '<circle cx="56" cy="64" r="6.4" fill="#ff9a3d"/><circle cx="69" cy="61" r="7" fill="#7cc47f"/><circle cx="79" cy="65" r="6" fill="#e8473a"/><path d="M69 54 v-3" stroke="#4d7a33" stroke-width="2" stroke-linecap="round"/>';

  /* 🌊 ผืนน้ำ 2 ชั้น (คลื่นเลื่อนคนละความเร็ว) — ลวดลายซ้ำ 2 รอบในผืนกว้าง 200% ⇒ เลื่อนวนได้ไม่เห็นรอยต่อ */
  const WAVES = (c, d) => '<svg viewBox="0 0 2400 160" preserveAspectRatio="none" aria-hidden="true">'
    + '<path d="M0 30 ' + Array.from({length: 12}, (_, i) => 'Q' + (i * 200 + 50) + ' ' + (i % 2 ? 44 : 16) + ' ' + (i * 200 + 100) + ' 30 T' + (i * 200 + 200) + ' 30').join(' ')
    + ' V160 H0 Z" fill="' + c + '"/>'
    + '<path d="M0 30 ' + Array.from({length: 12}, (_, i) => 'Q' + (i * 200 + 50) + ' ' + (i % 2 ? 44 : 16) + ' ' + (i * 200 + 100) + ' 30 T' + (i * 200 + 200) + ' 30').join(' ')
    + '" stroke="' + d + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

  /* 🌸 ดอกกล้วยไม้ทัดหูนกฮูก (แทนหมวกแม่มดของฮาโลวีน) */
  const FLOWER = '<svg viewBox="0 0 40 40" aria-hidden="true">'
    + '<path d="M20 20 Q12 6 20 3 Q28 6 20 20 Z M20 20 Q34 12 37 20 Q34 28 20 20 Z M20 20 Q28 34 20 37 Q12 34 20 20 Z M20 20 Q6 28 3 20 Q6 12 20 20 Z" fill="#d8a0f0" stroke="#9a5cc6" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M20 20 Q27 14 31 7 M20 20 Q13 26 9 33" stroke="#c084e6" stroke-width="2" fill="none"/>'
    + '<circle cx="20" cy="20" r="5" fill="#ffd34d" stroke="#e0a830" stroke-width="1.2"/>'
    + '<path d="M26 30 Q32 33 34 38" stroke="#5aa83e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';

  function stick(sel, cls, svg){
    document.querySelectorAll(sel).forEach(host=>{
      if(host.querySelector(':scope > .' + cls)) return;
      const s = document.createElement('span');
      s.className = 'fd ' + cls; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = svg;
      host.appendChild(s);
    });
  }
  const isNight = () => (typeof isNightMode === 'function') && isNightMode();

  /* ⏳ ป้ายนับถอยหลัง — โคมลอยดวงใหญ่ลากป้ายผ้าลอยข้ามจอ (ภาษาไทย · "กำลังจะมา" ไม่ใช่คำต้อนรับ) */
  const TEASER = (d) => '<svg viewBox="0 0 180 200" aria-hidden="true">'
    /* โคมยี่เป็งดวงใหญ่ — ทรงเดียวกับโคมลอยบนฟ้า (กระบอกหัวมน เรืองไล่สีจากไฟข้างใน) */
    + '<defs><linearGradient id="flk-tzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8742a"/><stop offset=".55" stop-color="#ffab45"/><stop offset="1" stop-color="#fff1b8"/></linearGradient></defs>'
    + '<g class="flk-tz-l"><ellipse cx="90" cy="46" rx="44" ry="48" fill="#ffc46b" opacity=".28"/>'
    + '<path d="M64 20 Q64 4 90 4 Q116 4 116 20 L114 84 Q90 88 66 84 Z" fill="url(#flk-tzg)" stroke="#d9661f" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M77 6 Q75 44 77.6 86 M90 4 V87 M103 6 Q105 44 102.4 86" stroke="#e07b1f" stroke-width="1.6" fill="none" opacity=".35"/>'
    + '<ellipse cx="90" cy="84.6" rx="24" ry="4" fill="none" stroke="#7a4a20" stroke-width="2.2"/>'
    + '<ellipse cx="90" cy="89" rx="6" ry="4.4" fill="#fff4b8" stroke="#ffb12e" stroke-width="1.6"/></g>'
    + '<g class="flk-tz-s"><path d="M72 88 L40 126 M108 88 L140 126" stroke="#d9c8a0" stroke-width="2.4" stroke-linecap="round"/>'
    + '<rect x="14" y="124" width="152" height="64" rx="14" fill="#2f4f9a" stroke="#f4c542" stroke-width="4"/>'
    + '<rect x="20" y="130" width="140" height="52" rx="10" fill="#3b5fb0"/>'
    + '<g transform="translate(34 156)"><path d="M-12 0 H12 Q11 7 6 8 H-6 Q-11 7 -12 0 Z" fill="#7cb84f"/><path d="M-11 0 L-8 -6 L-5 0 L-2 -7 L1 0 L4 -7 L7 0 L10 -6 Z" fill="#86c95e"/><circle cx="0" cy="-10" r="2.4" fill="#ffc53d"/></g>'
    + '<text class="flk-tz-d" x="98" y="152" text-anchor="middle">' + (d === 1 ? 'พรุ่งนี้แล้ว!' : 'อีก ' + d + ' วัน!') + '</text>'
    + '<text class="flk-tz-w" x="98" y="173" text-anchor="middle">ลอยกระทงกำลังจะมา</text></g></svg>';

  window.OwlAppFest.register({
    id: 'loykrathong',
    night: true,
    teaser(layer, days){
      /* 🧪 ทางให้ชุดเทสวาดป้ายด้วยจำนวนวันอื่น (อ่านอย่างเดียว) — **เครื่องพัฒนาเท่านั้น** (กติกาเดียวกับฮาโลวีน) */
      if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:')
        window.__festTeaser = (host, d) => { host.innerHTML = TEASER(Math.max(1, d | 0)); };
      const wrap = document.createElement('span');
      wrap.className = 'flk-tz-fly';
      const inner = document.createElement('span');
      inner.className = 'flk-tz-in';
      inner.innerHTML = TEASER(Math.max(1, days | 0));
      wrap.appendChild(inner);
      layer.appendChild(wrap);
    },
    /* 🏮 กลางคืน: ดาว → โคมลอย · ☀️ กลางวัน: ลูกโป่งเดิม (คืน null = ของปกติ)
       🔒 **ปล่อยโคมขึ้นจากผิวน้ำ** (ผู้ใช้สั่ง 2026-10-28 · ห้ามใช้ทางบินซิกแซกของค้างคาวฮาโลวีน):
          โผล่จากหลังผิวน้ำ → ค่อยๆ ยกตัวขึ้น ลมพัดไปทางเดียวกันทั้งฟ้า → เล็กลงตามระยะ **ลอยจนพ้นขอบบนจอ**
          (ผู้ใช้แจ้งรอบ 2: โคมต้องอยู่หลังผืนน้ำ + ลอยให้ถึงด้านบน)
          ดวงใหญ่ (อยู่ใกล้) เกิดต่ำกว่าบนผืนน้ำ ดวงเล็ก (อยู่ไกล) เกิดสูงกว่า — `--wf` ใช้เฉพาะหน้าที่มีแม่น้ำ (CSS) */
    floater(night){
      if(!night) return null;
      const c = LCOL[Math.floor(Math.random() * LCOL.length)];
      const near = Math.random();                       /* 0 = ไกล · 1 = ใกล้ */
      return {html: LANTERN(c), cls: 'flk-lantern',
              size: Math.round(18 + near * 30), dur: 19 + Math.random() * 7,
              vars: {'--bx': ((Math.random() < .85 ? 1 : -1) * (5 + Math.random() * 9)).toFixed(1) + 'vw',
                     '--wf': (.76 - near * .44).toFixed(2),
                     '--sw': (2.6 + Math.random() * 1.4).toFixed(2) + 's'}};
    },
    decor(layer){
      /* ดาวที่เกิดก่อนไฟล์นี้โหลดเสร็จ ⇒ เก็บทิ้ง (โคมลอยมาแทน) · ลูกโป่งกลางวันเป็นของเดิมอยู่แล้ว ไม่ต้องแตะ */
      if(isNight()) document.querySelectorAll('#bg-decor .bg-floater:not(.flk-lantern)').forEach(el => el.remove());
      /* 🌊 แม่น้ำล่างจอ (เฉพาะหน้าเลือกเด็ก — คุมด้วย CSS) · กระทงกลางคืน / เรือกลางวัน */
      const set = KT_SET.slice().sort(() => Math.random() - .5);
      layer.innerHTML = '<span class="flk-river">'
        + '<span class="flk-glint"></span>'
        + '<span class="flk-w flk-w1">' + WAVES('#2b4f9e', '#7d93d8') + '</span>'
        + '<span class="flk-w flk-w2">' + WAVES('#1b3576', '#4d6cc0') + '</span>'
        + '<span class="flk-wd flk-wd1">' + WAVES('#7cc8ee', '#ffffff') + '</span>'
        + '<span class="flk-wd flk-wd2">' + WAVES('#4fa9dc', '#bfe6fa') + '</span>'
        + [0, 1, 2, 3, 4, 5].map(i => '<span class="flk-kt flk-kt' + (i + 1) + '"><span class="flk-bob">' + KRATHONG(set[i]) + '</span></span>').join('')
        + '<span class="flk-boat flk-boat1"><span class="flk-bob">' + BOAT('#c98d4e', '#ff8fb8', CARGO_FLOWER) + '</span></span>'
        + '<span class="flk-boat flk-boat2"><span class="flk-bob">' + BOAT('#b5764a', '#7ec4f5', CARGO_FRUIT) + '</span></span>'
        + '</span>';
      /* 🌸 ทัดดอกไม้ให้นกฮูก (โลโก้แถบบน + นกฮูกกลางจอหน้าแรก/หน้าทำโจทย์) */
      stick('.brand', 'fd-lkfl', FLOWER);
      stick('#child-select-view .cs-mascot', 'fd-lkfl', FLOWER);
      stick('#home-view .hero-mascot', 'fd-lkfl', FLOWER);
    },
  });
})();
