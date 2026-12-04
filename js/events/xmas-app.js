/* ================= 🎄 ธีมคริสต์มาส + ปีใหม่ของทั้งแอป (ข้อ 60 · แบบเดียวกับข้อ 58.13/59) =================
   โหลดโดย js/app-festival.js เฉพาะช่วงเทศกาล (16 ธ.ค. – 31 ม.ค.) · คู่กับ css/events/xmas.css
   ผู้ใช้สั่ง 2026-11-30:
     • หิมะตกทั้งแอป (แทนลูกโป่ง/ดาวลอย) · ไฟประดับวิบวับขอบบน · หมวกซานต้าบนนกฮูก
     • ช่วงปีใหม่ (27 ธ.ค. – 5 ม.ค.) เป็นกลางคืน + พลุ · ช่วงอื่นกลางวัน (ไม่บันทึกธีม)
   🎨 รอบออกแบบใหม่ 2026-12-03 (ข้อ 60.8 — ผู้ใช้ติว่า "แบนเมื่อเทียบกับฮาโลวีน"):
     • ฟ้าหน้าหนาวไล่สี + แสงเรือง · เนินหิมะ 3 ชั้น มีบ้านมุงหิมะ (ควันปล่องไฟ) · ต้นสน · ต้นคริสต์มาส/ตุ๊กตาหิมะ/กล่องของขวัญแบบมีรายละเอียด
     • หิมะตก 3 ระดับความลึก (ชั้นลายจุดเลื่อนลง 2 ชั้น + เกล็ดใหญ่ลอยส่าย) · ซานต้า+กวางบินผ่านเป็นระยะ
     • การ์ดเลือกเด็ก: ขอบลายแคนดี้เคน + หิมะเกาะขอบบน + ใบฮอลลี่ + เพนกวินแอบมุม + ขนมปังขิงโบกมือ
     • หมวกซานต้าวาดใหม่ วางด้วยกรอบเดียวกับหมวกแม่มด (ปีกหมวกทับพู่หูพอดี ไม่เยื้อง/ไม่เอียง)
     • ป้ายนับถอยหลัง: ซานต้า + กวาง 2 ตัว (รูดอล์ฟจมูกแดง) **ห้อยป้ายไว้ใต้ทีม** ⇒ เห็นป้ายพร้อมตัว (ของเดิมป้ายลากท้ายจนอยู่นอกจอ)
     • ปีใหม่: พลุ CSS (จรวดพุ่ง → วงระเบิด 2 ชั้นหลายสี → ประกายร่วง) + ป้าย "สวัสดีปีใหม่" **อยู่ในกระแสเอกสารเหนือการ์ด** (ไม่มีวันถูกการ์ดบัง)
   ⚠ ของประดับทุกชิ้น `pointer-events:none` + aria-hidden — ห้ามบังปุ่ม/การ์ด/โจทย์
   ⚠ ไอคอนเป็น SVG ทั้งหมด · ธีมเด็ก 5 ขวบ: สดใส ยิ้มแย้ม · พลุไม่มีเสียงระเบิด
   ⚠ ห้ามใช้ id ใน SVG (ของชุดเดียวกันโผล่หลายชิ้นในหน้าเดียว) — ไล่สี/ลายทำด้วยรูปทรงซ้อนแทน */
(function(){
  let hangOn = false;          /* ตัวฟัง resize ของสายไฟติดครั้งเดียว */
  if(!window.OwlAppFest) return;
  const F = window.OwlFestival;
  const PH = (F && F.phase) ? (F.phase('xmas') || 'xmas') : 'xmas';
  const NY = PH === 'ny';
  const NOW = new Date();
  const NEWYEAR = NOW.getMonth() === 11 ? NOW.getFullYear() + 1 : NOW.getFullYear();

  /* ❄️ เกล็ดหิมะ 6 แฉก (SVG) — ขนาดคุมด้วย font-size ของตัวลอย (กติกาเดียวกับลูกโป่ง) */
  const FLAKE = op => '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">'
    + '<g stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="' + op + '">'
    + [0, 60, 120].map(a => '<path d="M12 2 V22" transform="rotate(' + a + ' 12 12)"/>'
        + '<path d="M9 5 L12 8 L15 5 M9 19 L12 16 L15 19" fill="none" transform="rotate(' + a + ' 12 12)"/>').join('')
    + '</g><circle cx="12" cy="12" r="2" fill="#ffffff"/></svg>';
  const DOT = '<svg viewBox="0 0 10 10" width="1em" height="1em" aria-hidden="true"><circle cx="5" cy="5" r="4.2" fill="#ffffff"/></svg>';

  /* ❄️ ชั้นหิมะตกแบบลายจุดซ้ำ (data URI) — เลื่อนลงทีละ 1 แผ่นแล้ววนต่อแบบไร้รอยต่อ
     ⇒ หิมะหนาตาทั้งจอด้วย element เดียวต่อชั้น (เบาเครื่องกว่าสร้างเกล็ดทีละเม็ดหลายร้อยเม็ด)
     🔑 จุดอยู่ห่างขอบแผ่นเท่ารัศมี ⇒ ไม่มีครึ่งวงกลมโดนตัดที่รอยต่อ */
  function snowTile(size, n, rMin, rMax, seed){
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let c = '';
    for(let i = 0; i < n; i++){
      const r = rMin + rnd() * (rMax - rMin);
      const x = r + rnd() * (size - 2 * r), y = r + rnd() * (size - 2 * r);
      c += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#fff" fill-opacity="' + (.6 + rnd() * .4).toFixed(2)
        + '" stroke="#8fb6da" stroke-opacity=".35" stroke-width=".7"/>';
    }
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '">' + c + '</svg>') + '")';
  }

  /* 🎅 หมวกซานต้าบนนกฮูก — 🔒 กรอบเดียวกับหมวกแม่มดของฮาโลวีน (ผู้ใช้ติว่าหมวกเดิมเยื้อง/เอียงไม่เข้าหัว)
     ปีกหมวกขนฟู (x 2–62 · y 31–44) = ความกว้างหัวนกฮูกพอดี ทับพู่หูทั้ง 2 ข้าง · ตัวหมวกตั้งตรงกลางหัว ปลายพับไปทางขวา + ปอมปอม
     ⚠ ตำแหน่ง/ขนาดต่อจุดอยู่ใน CSS (คิดจากสัดส่วนรูปนกฮูก 72×76 ทุกจุด) */
  const HAT = '<svg viewBox="0 0 70 46" aria-hidden="true">'
    + '<path d="M9 35 C8 19 18 6 33 5 C45 4.4 55 10 60 19 C62.5 23.5 63.6 27.5 63 31 C59 28 55.5 24.6 50.5 22.6 C53 27 54.6 31 55.5 35 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M50.5 22.6 C53 27 54.6 31 55.5 35 L46.5 35 C48.3 30.5 49.6 26.5 50.5 22.6 Z" fill="#c22f2b" opacity=".85"/>'
    + '<path d="M15.5 29 C15.5 19.5 21.5 12 30 9.6" stroke="#ff958c" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".75"/>'
    + '<rect x="2" y="31" width="60" height="13" rx="6.5" fill="#ffffff" stroke="#c4d2e2" stroke-width="1.5"/>'
    + '<path d="M9 36 q2.6-2 5.2 0 M22 39 q2.6-2 5.2 0 M35 36 q2.6-2 5.2 0 M48 39 q2.6-2 5.2 0" stroke="#d5e0ec" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
    + '<circle cx="63" cy="31.5" r="6.2" fill="#ffffff" stroke="#c4d2e2" stroke-width="1.5"/>'
    + '<path d="M59.6 34 q3.4 2.4 6.8 0" stroke="#d5e0ec" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';

  /* 💡 สายไฟประดับใต้แถบบน — **วาดตามความกว้างจอจริง** (ระยะหลอดคงที่ 58px)
     ⚠ ของเดิมยืดภาพ 1200 หน่วยเต็มจอ (preserveAspectRatio none) ⇒ จอแคบหลอดไฟถูกบีบจนผอมเป็นเส้น */
  const BULB_C = ['#ff4d4d', '#ffd23f', '#4dc3ff', '#6be36b', '#ff8fd8', '#ffa23f'];
  function lightsSvg(w){
    const STEP = 58, n = Math.ceil(w / STEP) + 1, W = n * STEP;
    let d = 'M0 4';
    for(let i = 0; i < n; i++) d += ' Q' + (i * STEP + STEP / 2) + ' 20 ' + ((i + 1) * STEP) + ' 4';
    let s = '<svg viewBox="0 0 ' + W + ' 46" width="' + W + '" height="46" aria-hidden="true">'
      + '<path d="' + d + '" fill="none" stroke="#2c5e3f" stroke-width="2.4" stroke-linecap="round"/>';
    for(let i = 0; i < n; i++){
      const x = i * STEP + STEP / 2, y = 12, c = BULB_C[i % BULB_C.length];
      s += '<g class="fxm-bulb fxm-b' + (i % 3) + '">'
        + '<circle class="fxm-halo" cx="' + x + '" cy="' + (y + 13) + '" r="12" fill="' + c + '"/>'
        + '<path d="M' + x + ' ' + (y + 3) + ' C' + (x + 6.5) + ' ' + (y + 5) + ' ' + (x + 7) + ' ' + (y + 16) + ' ' + x + ' ' + (y + 21)
        + ' C' + (x - 7) + ' ' + (y + 16) + ' ' + (x - 6.5) + ' ' + (y + 5) + ' ' + x + ' ' + (y + 3) + ' Z" fill="' + c + '"/>'
        + '<ellipse cx="' + (x - 2.2) + '" cy="' + (y + 10) + '" rx="1.5" ry="3.4" fill="#fff" opacity=".65"/></g>'
        + '<rect x="' + (x - 3.4) + '" y="' + (y - 1) + '" width="6.8" height="5.5" rx="1.4" fill="#4a5568"/>';
    }
    return s + '</svg>';
  }

  /* 🌿 ใบฮอลลี่ (ใบหยัก 3 แฉกต่อข้าง) — จากโคน (x1,y1) ไปปลาย (x2,y2) กว้างครึ่งใบ w */
  function leaf(x1, y1, x2, y2, w, fill, dark){
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const P = (t, k) => (x1 + ux * L * t + nx * k * w).toFixed(1) + ' ' + (y1 + uy * L * t + ny * k * w).toFixed(1);
    const side = sg => 'Q' + P(.1, .75 * sg) + ' ' + P(.22, sg) + ' Q' + P(.36, .5 * sg) + ' ' + P(.5, sg)
      + ' Q' + P(.64, .5 * sg) + ' ' + P(.78, sg) + ' Q' + P(.9, .5 * sg) + ' ' + P(1, 0);
    const back = 'Q' + P(.9, -.5) + ' ' + P(.78, -1) + ' Q' + P(.64, -.5) + ' ' + P(.5, -1)
      + ' Q' + P(.36, -.5) + ' ' + P(.22, -1) + ' Q' + P(.1, -.75) + ' ' + P(0, 0);
    return '<path d="M' + P(0, 0) + ' ' + side(1) + ' ' + back + ' Z" fill="' + fill + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M' + P(.05, 0) + ' L' + P(.92, 0) + '" stroke="' + dark + '" stroke-width="1.1" opacity=".7"/>';
  }
  const BERRY = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e8323a" stroke="#a81e25" stroke-width="1"/>'
    + '<circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .32) + '" fill="#fff" opacity=".7"/>';
  const HOLLY = '<svg viewBox="0 0 64 44" aria-hidden="true">'
    + leaf(32, 26, 4, 12, 8, '#3fae5f', '#1f6e3d') + leaf(32, 26, 60, 12, 8, '#2f9e52', '#1f6e3d') + leaf(32, 26, 30, 4, 6.5, '#46b866', '#1f6e3d')
    + BERRY(27, 28, 5) + BERRY(37, 28, 5) + BERRY(32, 35, 5) + '</svg>';

  /* 🔴 ลูกบอลประดับ — แขวนเชือก แกว่งเบาๆ (ข้างจอหน้าหมวด/หน้าทำโจทย์) */
  const BAUBLE = (c, d) => '<svg viewBox="0 0 30 40" aria-hidden="true">'
    + '<circle cx="15" cy="4.5" r="2.6" fill="none" stroke="#c9a23a" stroke-width="1.4"/>'
    + '<rect x="11" y="6.5" width="8" height="5.5" rx="1.4" fill="#f4c542" stroke="#c9a23a" stroke-width="1"/>'
    + '<circle cx="15" cy="24" r="12.5" fill="' + c + '" stroke="' + d + '" stroke-width="1.4"/>'
    + '<path d="M3.6 23 Q9 19 15 23 T26.4 23" stroke="#fff" stroke-width="2.2" fill="none" opacity=".85"/>'
    + '<path d="M5 28.5 Q10 26 15 28.5 T25 28.5" stroke="#ffe07a" stroke-width="1.6" fill="none" stroke-dasharray="1 3" stroke-linecap="round"/>'
    + '<ellipse cx="10" cy="18" rx="2.8" ry="4" fill="#fff" opacity=".55" transform="rotate(30 10 18)"/></svg>';

  /* 🎁 กล่องของขวัญใบเดียว (มุมการ์ดคำถาม) */
  const GIFT1 = '<svg viewBox="0 0 50 50" aria-hidden="true">'
    + '<rect x="7" y="20" width="36" height="27" rx="3" fill="#e8403b" stroke="#a62b26" stroke-width="1.6"/>'
    + '<rect x="4" y="14" width="42" height="9" rx="2.5" fill="#d0312d" stroke="#a62b26" stroke-width="1.6"/>'
    + '<rect x="22" y="14" width="6" height="33" fill="#3fae5f"/>'
    + '<path d="M25 14 C16 2 6 8 12 13 C15 15 21 15 25 14 C29 15 35 15 38 13 C44 8 34 2 25 14 Z" fill="#3fae5f" stroke="#1f6e3d" stroke-width="1.4"/>'
    + '<circle cx="25" cy="14" r="3" fill="#2f9e52"/>'
    + '<circle cx="14" cy="31" r="2" fill="#fff" opacity=".75"/><circle cx="35" cy="38" r="2" fill="#fff" opacity=".75"/><circle cx="15" cy="41" r="1.6" fill="#fff" opacity=".75"/></svg>';

  /* 🌲 ต้นสนหิมะเกาะ (ประดับเนิน) — ไกล = สีจาง/เล็ก (คุมด้วยคลาส) */
  const PINE = (c, d) => '<svg viewBox="0 0 40 64" aria-hidden="true">'
    + '<rect x="17" y="52" width="6" height="10" rx="1.5" fill="#7a4f30"/>'
    + '<path d="M20 2 L34 24 L28 24 L37 40 L30 40 L39 55 L1 55 L10 40 L3 40 L12 24 L6 24 Z" fill="' + c + '" stroke="' + d + '" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M7 24 Q20 28 33 24 M4.5 40 Q20 44 35.5 40 M2 55 Q20 59 38 55" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
    + '<path d="M20 2 L25 10 Q20 12 15 10 Z" fill="#fff"/></svg>';

  /* 🎄 ต้นคริสต์มาส — 3 ชั้นมีเงาซีกขวา · หิมะเกาะปลายกิ่ง · สายมุก · ลูกบอลมีประกาย · ไฟกะพริบ · ดาวเรืองแสง */
  const TREE = '<svg viewBox="0 0 120 165" aria-hidden="true">'
    + '<ellipse cx="60" cy="156" rx="44" ry="6" fill="#9fbcd8" opacity=".45"/>'
    + '<rect x="53" y="136" width="14" height="18" rx="3" fill="#8d5a3a" stroke="#5e3a22" stroke-width="1.6"/>'
    /* ชั้นล่าง → บน (ชั้นบนทับชั้นล่าง) */
    + '<path d="M60 62 L108 132 Q84 142 60 137 Q36 142 12 132 Z" fill="#2f9e5b" stroke="#1d6b3e" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M60 62 L108 132 Q84 142 60 137 Z" fill="#24854b" opacity=".55"/>'
    + '<path d="M14 131 Q37 141 60 136 Q83 141 106 131" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'
    + '<path d="M60 36 L97 92 Q78 100 60 96 Q42 100 23 92 Z" fill="#34ac63" stroke="#1d6b3e" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M60 36 L97 92 Q78 100 60 96 Z" fill="#24854b" opacity=".5"/>'
    + '<path d="M25 91 Q42 99 60 95 Q78 99 95 91" stroke="#fff" stroke-width="4.6" fill="none" stroke-linecap="round"/>'
    + '<path d="M60 14 L84 54 Q72 60 60 57 Q48 60 36 54 Z" fill="#3cba6b" stroke="#1d6b3e" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M60 14 L84 54 Q72 60 60 57 Z" fill="#24854b" opacity=".45"/>'
    + '<path d="M38 53.5 Q49 59.5 60 56.5 Q71 59.5 82 53.5" stroke="#fff" stroke-width="4.2" fill="none" stroke-linecap="round"/>'
    /* สายมุกทอง */
    + '<path d="M42 48 Q60 56 78 44 M30 84 Q60 98 90 80 M20 124 Q62 140 100 118" stroke="#f6d36a" stroke-width="2.6" fill="none" stroke-dasharray=".1 5.4" stroke-linecap="round"/>'
    /* ลูกบอล (มีจุดสะท้อน) */
    + [[48, 72, '#e8403b'], [74, 70, '#4aa3df'], [60, 44, '#f4c542'], [36, 112, '#ff8fd8'], [84, 110, '#f4c542'], [60, 118, '#e8403b'], [52, 88, '#a77be8']]
        .map(([x, y, c]) => '<circle cx="' + x + '" cy="' + y + '" r="5.4" fill="' + c + '" stroke="rgba(0,0,0,.18)" stroke-width="1"/>'
          + '<circle cx="' + (x - 1.8) + '" cy="' + (y - 1.8) + '" r="1.6" fill="#fff" opacity=".8"/>').join('')
    /* ไฟดวงเล็กกะพริบ 3 จังหวะ */
    + [[66, 30], [44, 62], [80, 84], [28, 100], [70, 102], [96, 124], [24, 126], [46, 128]]
        .map(([x, y], i) => '<circle class="fxm-tl fxm-b' + (i % 3) + '" cx="' + x + '" cy="' + y + '" r="2.6" fill="' + BULB_C[(i * 2) % BULB_C.length] + '"/>').join('')
    /* ดาวบนยอด + แสงเรือง */
    + '<circle class="fxm-starglow" cx="60" cy="12" r="15" fill="#ffe680"/>'
    + '<path class="fxm-star" d="M60 0 l3.8 7.7 8.5.9-6.3 5.7 1.9 8.4-7.9-4.5-7.9 4.5 1.9-8.4-6.3-5.7 8.5-.9Z" fill="#ffd23f" stroke="#e0a020" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* ⛄ ตุ๊กตาหิมะ — ลูกกลม 3 ลูกมีเงา · หมวกทรงสูงติดฮอลลี่ · ผ้าพันคอลายทาง · แขนข้างหนึ่งโบกมือ */
  const SNOWMAN = '<svg viewBox="0 0 100 132" aria-hidden="true">'
    + '<ellipse cx="50" cy="126" rx="34" ry="5" fill="#9fbcd8" opacity=".5"/>'
    + '<g class="fxm-sm-wave"><path d="M70 62 L88 46" stroke="#7a4f30" stroke-width="3.4" stroke-linecap="round"/><path d="M83 51 L86 42 M86 48 L93 46" stroke="#7a4f30" stroke-width="2.6" stroke-linecap="round"/>'
    +   '<circle cx="89" cy="44" r="5" fill="#e8403b"/></g>'
    + '<path d="M30 66 L12 76" stroke="#7a4f30" stroke-width="3.4" stroke-linecap="round"/><path d="M17 73 L10 68 M15 74 L9 80" stroke="#7a4f30" stroke-width="2.6" stroke-linecap="round"/>'
    + '<circle cx="50" cy="98" r="27" fill="#ffffff" stroke="#b6cbe0" stroke-width="2.2"/>'
    + '<path d="M70 82 A27 27 0 0 1 50 125 A30 30 0 0 0 70 82 Z" fill="#dfeaf6"/>'
    + '<circle cx="50" cy="61" r="20" fill="#ffffff" stroke="#b6cbe0" stroke-width="2.2"/>'
    + '<path d="M64 48 A20 20 0 0 1 50 81 A23 23 0 0 0 64 48 Z" fill="#dfeaf6"/>'
    + '<circle cx="50" cy="31" r="15.5" fill="#ffffff" stroke="#b6cbe0" stroke-width="2.2"/>'
    + '<circle cx="50" cy="64" r="2.6" fill="#2f2f38"/><circle cx="50" cy="74" r="2.6" fill="#2f2f38"/><circle cx="50" cy="94" r="2.8" fill="#2f2f38"/><circle cx="50" cy="105" r="2.8" fill="#2f2f38"/>'
    /* ผ้าพันคอแดงลายเขียว */
    + '<path d="M33 44 Q50 52 67 44 L67 50 Q50 58 33 50 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.4"/>'
    + '<path d="M58 50 L62 68 L54 68 L52 51 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.4"/>'
    + '<path d="M41 47 L40 52 M50 49 L50 54 M59 47 L60 52 M53.4 58 L60.6 58 M54.4 63 L61.4 63" stroke="#3fae5f" stroke-width="2.2"/>'
    /* หน้า */
    + '<circle cx="44.5" cy="28" r="2.4" fill="#2f2f38"/><circle cx="55.5" cy="28" r="2.4" fill="#2f2f38"/>'
    + '<circle cx="45.2" cy="27.2" r=".8" fill="#fff"/><circle cx="56.2" cy="27.2" r=".8" fill="#fff"/>'
    + '<circle cx="40" cy="34" r="2.6" fill="#ffb3c7"/><circle cx="60" cy="34" r="2.6" fill="#ffb3c7"/>'
    + '<path d="M49 32 L64 35.5 L49 36 Z" fill="#ff8a2a" stroke="#d9651a" stroke-width=".8" stroke-linejoin="round"/>'
    + '<path d="M44 38.5 Q50 42.5 56 38.5" stroke="#2f2f38" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    /* หมวกทรงสูง + ฮอลลี่ */
    + '<rect x="33" y="17" width="34" height="5" rx="2.5" fill="#2f2f38"/><rect x="38" y="1" width="24" height="18" rx="3" fill="#2f2f38"/>'
    + '<rect x="38" y="12" width="24" height="4" fill="#e8403b"/>'
    + '<path d="M58 12 l6 -4 l-1 5 z M58 12 l7 1 l-4 3 z" fill="#3fae5f"/><circle cx="58" cy="13.4" r="2" fill="#e8323a"/></svg>';

  /* 🎁 กองกล่องของขวัญใต้ต้นไม้ — 3 ใบ 3 ลาย (จุด/ทาง/เรียบ) มีโบว์ */
  const GIFTS = '<svg viewBox="0 0 110 62" aria-hidden="true">'
    + '<ellipse cx="55" cy="58" rx="52" ry="4" fill="#9fbcd8" opacity=".45"/>'
    + '<rect x="6" y="24" width="40" height="34" rx="3" fill="#e8403b" stroke="#a62b26" stroke-width="1.6"/>'
    + '<rect x="3" y="18" width="46" height="9" rx="2.5" fill="#d0312d" stroke="#a62b26" stroke-width="1.6"/>'
    + '<rect x="23" y="18" width="6" height="40" fill="#f4c542"/>'
    + '<path d="M26 18 C17 6 8 11 13 16 C16 18 22 18 26 18 C30 18 36 18 39 16 C44 11 35 6 26 18 Z" fill="#f4c542" stroke="#c9952a" stroke-width="1.3"/>'
    + '<rect x="52" y="32" width="30" height="26" rx="3" fill="#4aa3df" stroke="#2c74a8" stroke-width="1.6"/>'
    + [[58, 38], [74, 38], [66, 46], [58, 53], [75, 53]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#fff"/>').join('')
    + '<rect x="64" y="32" width="6" height="26" fill="#ffffff" opacity=".9"/>'
    + '<path d="M67 32 C61 24 55 28 59 31 Q63 33 67 32 Q71 33 75 31 C79 28 73 24 67 32 Z" fill="#fff" stroke="#c4d2e2" stroke-width="1.2"/>'
    + '<rect x="85" y="40" width="22" height="18" rx="2.5" fill="#3fae5f" stroke="#1f6e3d" stroke-width="1.5"/>'
    + '<path d="M85 46 L107 46 M85 52 L107 52" stroke="#c9f0d4" stroke-width="2"/>'
    + '<rect x="94" y="40" width="4.4" height="18" fill="#e8403b"/>'
    + '<path d="M96 40 C91 34 87 37 90 39.5 Q93 41 96 40 Q99 41 102 39.5 C105 37 101 34 96 40 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.1"/></svg>';

  /* 🏠 บ้านมุงหิมะ — หลังคาแดงหิมะหนา หน้าต่างไฟเหลืองอุ่น พวงหรีดที่ประตู ไฟประดับชายคา ควันปล่องไฟลอย */
  const HOUSE = '<svg viewBox="0 0 150 132" aria-hidden="true">'
    + '<g class="fxm-smoke"><circle cx="107" cy="15" r="5"/><circle cx="107" cy="15" r="5"/><circle cx="107" cy="15" r="5"/></g>'
    + '<rect x="99" y="22" width="15" height="28" fill="#a0523a" stroke="#6e3524" stroke-width="1.6"/>'
    + '<path d="M96 25 Q106 15 117 25 Q114 29 106.5 27.4 Q99 29 96 25 Z" fill="#fff" stroke="#c7d9ea" stroke-width="1.2"/>'
    + '<rect x="22" y="62" width="106" height="60" fill="#f2c590" stroke="#a8693a" stroke-width="2"/>'
    + '<path d="M22 76 H128 M22 90 H128 M22 104 H128" stroke="#dca46c" stroke-width="1.4"/>'
    + '<path d="M12 66 L75 20 L138 66 Z" fill="#c4483d" stroke="#86291f" stroke-width="2" stroke-linejoin="round"/>'
    /* หิมะบนหลังคา: แผ่นหนาตามสันหลังคา ชายคาย้อยเป็นติ่ง */
    + '<path d="M6 66 Q8 58 16 60 L75 15 L134 60 Q142 58 144 66 Q140 72 134 69 Q130 75 124 70 Q118 74 113 69 Q105 73 100 68 L75 40 L50 68 Q45 73 37 69 Q32 74 26 70 Q20 75 16 69 Q10 72 6 66 Z" fill="#ffffff" stroke="#c7d9ea" stroke-width="1.4" stroke-linejoin="round"/>'
    /* ไฟชายคา */
    + [[24, 74], [36, 74], [48, 74], [102, 74], [114, 74], [126, 74]].map(([x, y], i) =>
        '<circle class="fxm-tl fxm-b' + (i % 3) + '" cx="' + x + '" cy="' + y + '" r="2.4" fill="' + BULB_C[i % BULB_C.length] + '"/>').join('')
    /* หน้าต่างไฟอุ่น */
    + '<rect class="fxm-winglow" x="30" y="80" width="34" height="28" rx="5" fill="#ffd86b"/>'
    + '<rect x="34" y="84" width="26" height="20" rx="3" fill="#ffe7a0" stroke="#8a4a2a" stroke-width="2.6"/>'
    + '<path d="M47 84 V104 M34 94 H60" stroke="#8a4a2a" stroke-width="2.2"/>'
    + '<path d="M31 106 Q47 101 63 106 Q61 110 47 109 Q33 110 31 106 Z" fill="#fff" stroke="#c7d9ea" stroke-width="1"/>'
    /* ประตู + พวงหรีด */
    + '<path d="M84 122 V94 Q84 82 98 82 Q112 82 112 94 V122 Z" fill="#8a4a2a" stroke="#5e2f18" stroke-width="2"/>'
    + '<circle cx="107" cy="104" r="1.8" fill="#f4c542"/>'
    + '<circle cx="98" cy="96" r="6.6" fill="none" stroke="#2f9e52" stroke-width="4"/>'
    + '<circle cx="94" cy="92" r="1.3" fill="#e8323a"/><circle cx="102.5" cy="93" r="1.3" fill="#e8323a"/><circle cx="96" cy="101.5" r="1.3" fill="#e8323a"/>'
    + '<path d="M98 102 l-3.4 4 M98 102 l3.4 4" stroke="#e8323a" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M14 126 Q75 112 136 126 Q136 132 75 132 Q14 132 14 126 Z" fill="#ffffff"/></svg>';

  /* 🐧 เพนกวินแอบมุมการ์ด (หมวกไหมพรมเขียว ผ้าพันคอแดง โบกปีก) */
  const PENGUIN = '<svg viewBox="0 0 64 72" aria-hidden="true">'
    + '<g class="fxm-pg-wave"><ellipse cx="11" cy="38" rx="5" ry="11.5" fill="#2d3c5a" transform="rotate(-38 11 38)"/></g>'
    + '<ellipse cx="53" cy="47" rx="5" ry="11" fill="#2d3c5a" transform="rotate(20 53 47)"/>'
    + '<ellipse cx="32" cy="44" rx="20" ry="24" fill="#2d3c5a"/>'
    + '<ellipse cx="32" cy="50" rx="13.5" ry="17" fill="#ffffff"/>'
    + '<ellipse cx="25" cy="68" rx="6" ry="3" fill="#ffa53d"/><ellipse cx="39" cy="68" rx="6" ry="3" fill="#ffa53d"/>'
    + '<circle cx="32" cy="25" r="16" fill="#2d3c5a"/>'
    + '<path d="M32 19 C27 13 17 16 19.5 25.5 C21 31.5 27 34.5 32 34.5 C37 34.5 43 31.5 44.5 25.5 C47 16 37 13 32 19 Z" fill="#ffffff"/>'
    + '<circle cx="27" cy="24.5" r="2.6" fill="#22223a"/><circle cx="37" cy="24.5" r="2.6" fill="#22223a"/>'
    + '<circle cx="27.9" cy="23.6" r=".9" fill="#fff"/><circle cx="37.9" cy="23.6" r=".9" fill="#fff"/>'
    + '<circle cx="23" cy="29.5" r="2.3" fill="#ffb3c7"/><circle cx="41" cy="29.5" r="2.3" fill="#ffb3c7"/>'
    + '<path d="M28.6 28.6 L35.4 28.6 L32 32.8 Z" fill="#ffa53d" stroke="#d9781a" stroke-width=".8" stroke-linejoin="round"/>'
    + '<path d="M17 38 Q32 45 47 38 L47 43.5 Q32 50.5 17 43.5 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.2"/>'
    + '<path d="M40 43 L44.5 55 L38.5 55 L36 44.5 Z" fill="#e8403b" stroke="#a62b26" stroke-width="1.2"/>'
    + '<path d="M17.5 16.5 Q32 -1 46.5 16.5 Z" fill="#3fae5f" stroke="#1f6e3d" stroke-width="1.4"/>'
    + '<rect x="15.5" y="13.6" width="33" height="5.6" rx="2.8" fill="#e9f6ec" stroke="#b6dcc0" stroke-width="1"/>'
    + '<circle cx="32" cy="3.4" r="4" fill="#ffffff" stroke="#c4d2e2" stroke-width="1"/></svg>';

  /* 🍪 ขนมปังขิงโบกมือ — ขอบรวมเป็นชิ้นเดียว (วาดเงาทึบก่อนแล้วทับด้วยสีเนื้อ) · ไอซิ่งขาว กระดุมเยลลี่ */
  const GB_SHAPES = (extra) => '<circle cx="32" cy="17" r="12"' + extra + '/>'
    + '<rect x="20" y="26" width="24" height="29" rx="10"' + extra + '/>'
    + '<rect x="42" y="30" width="17" height="9.5" rx="4.75" transform="rotate(22 44 34)"' + extra + '/>'
    + '<rect x="18.5" y="47" width="11" height="23" rx="5.5" transform="rotate(14 24 50)"' + extra + '/>'
    + '<rect x="34.5" y="47" width="11" height="23" rx="5.5" transform="rotate(-14 40 50)"' + extra + '/>';
  const GINGER = '<svg viewBox="0 0 64 80" aria-hidden="true">'
    + '<g class="fxm-gb-wave"><rect x="5" y="22" width="18" height="9.5" rx="4.75" transform="rotate(-38 20 28)" fill="#c98a4b" stroke="#8f5526" stroke-width="2.6"/>'
    +   '<path d="M7.8 17.6 l2.4 2.8 l1.2-3.6 l2.4 2.8" transform="rotate(-38 20 28)" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
    + '<g fill="#8f5526" stroke="#8f5526" stroke-width="5" stroke-linejoin="round">' + GB_SHAPES('') + '</g>'
    + '<g fill="#c98a4b">' + GB_SHAPES('') + '</g>'
    + '<path d="M51 30.5 l1.8 3 l1.6-3.2 l1.8 3" transform="rotate(22 44 34)" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M19.5 65 l3 1.6 l3-1.6 l3 1.6 M35.5 66.6 l3-1.6 l3 1.6 l3-1.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="27.6" cy="15" r="2.1" fill="#3b2412"/><circle cx="36.4" cy="15" r="2.1" fill="#3b2412"/>'
    + '<circle cx="28.3" cy="14.3" r=".7" fill="#fff"/><circle cx="37.1" cy="14.3" r=".7" fill="#fff"/>'
    + '<circle cx="24.6" cy="20" r="2.2" fill="#ff9fb5"/><circle cx="39.4" cy="20" r="2.2" fill="#ff9fb5"/>'
    + '<path d="M27.6 21 Q32 25 36.4 21" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M26 28.6 l3 2.2 l3-2.2 l3 2.2 l3-2.2" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="32" cy="37" r="2.6" fill="#e8403b"/><circle cx="32" cy="45" r="2.6" fill="#3fae5f"/></svg>';

  /* 🦌 กวางเรนเดียร์ท่าบิน (หันขวา) — ขาหน้า/หลังเป็นกลุ่มแยก (ควบขาด้วย CSS) · `rud` = รูดอล์ฟจมูกแดงเรืองแสง */
  const LEG = (d, c) => '<path d="' + d + '" stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const DEER = (tx, ty, rud) => '<g transform="translate(' + tx + ' ' + ty + ')">'
    + '<g class="fxm-leg fxm-leg-b">' + LEG('M-14 5 L-25 14 L-31 12', '#7a4b28') + LEG('M-8 8 L-16 19 L-22 18', '#8a5631') + '</g>'
    + '<g class="fxm-leg fxm-leg-f">' + LEG('M11 7 L22 15 L27 11', '#7a4b28') + LEG('M16 5 L28 9 L32 5', '#8a5631') + '</g>'
    + '<ellipse cx="-22" cy="-4" rx="5.4" ry="3.8" fill="#fff" transform="rotate(-25 -22 -4)"/>'
    + '<ellipse cx="0" cy="0" rx="23" ry="12.5" fill="#a8703d" stroke="#7a4b28" stroke-width="1.8"/>'
    + '<ellipse cx="2" cy="5" rx="14" ry="5.6" fill="#e3b47c"/>'
    + '<path d="M-6 -12.2 Q-9.6 0 -6 12.2" stroke="#d6312c" stroke-width="4.2" fill="none"/>'
    + '<circle cx="-8" cy="-2.4" r="2.6" fill="#f4c542" stroke="#c4922a" stroke-width=".8"/><circle cx="-8" cy="5" r="2.6" fill="#f4c542" stroke="#c4922a" stroke-width=".8"/>'
    + '<path d="M13 -4 Q19 -13 22 -21" stroke="#a8703d" stroke-width="11" fill="none" stroke-linecap="round"/>'
    + '<g stroke="#d9ae6c" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'
    +   '<path d="M22 -30 L17 -42 M18.6 -38 L11 -42 M19.8 -35 L24 -44"/>'
    +   '<path d="M27.5 -31 L27.5 -44 M27.5 -40 L21.5 -46 M27.5 -37 L33.5 -43"/></g>'
    + '<ellipse cx="18" cy="-28.5" rx="5" ry="2.4" fill="#8a5631" transform="rotate(-25 18 -28.5)"/>'
    + '<ellipse cx="27" cy="-25" rx="9.6" ry="8" fill="#a8703d" stroke="#7a4b28" stroke-width="1.6"/>'
    + '<ellipse cx="35" cy="-21.5" rx="7.6" ry="5.6" fill="#c99158" stroke="#7a4b28" stroke-width="1.4"/>'
    + '<path d="M15 -9.5 L23.5 -6.5" stroke="#d6312c" stroke-width="3.8" stroke-linecap="round"/><circle cx="20" cy="-5" r="2.5" fill="#f4c542" stroke="#c4922a" stroke-width=".8"/>'
    + '<circle cx="27" cy="-27" r="2" fill="#2a1a10"/><circle cx="27.7" cy="-27.7" r=".7" fill="#fff"/>'
    + '<circle cx="30.5" cy="-20.5" r="1.9" fill="#ffb3a7" opacity=".85"/>'
    + (rud ? '<circle class="fxm-rnose" cx="42.4" cy="-22" r="8.5" fill="#ff5a5a"/>'
           + '<circle cx="42.4" cy="-22" r="4" fill="#ff2e2e" stroke="#c41414" stroke-width="1"/><circle cx="41.3" cy="-23.3" r="1.2" fill="#fff" opacity=".85"/>'
           : '<circle cx="42" cy="-22" r="3" fill="#3a2418"/>')
    + '</g>';
  /* 🛷 เลื่อนซานต้า — พนักพิงสูงด้านหลังมีถุงของขวัญ · ซานต้านั่งโบกมือ · ด้านหน้าโค้งขึ้น · ไม้เลื่อนทองม้วนปลาย */
  const SLEIGH = '<g>'
    + '<path d="M28 58 Q22 38 38 31 Q54 26 60 44 Q62 54 56 60 Z" fill="#8b5a2b" stroke="#5e3a18" stroke-width="1.8"/>'
    + '<rect x="33" y="22" width="13" height="12" rx="2" fill="#3fae5f" stroke="#1f6e3d" stroke-width="1.2" transform="rotate(-14 39 28)"/>'
    + '<rect x="45" y="24" width="11" height="10" rx="2" fill="#4aa3df" stroke="#2c74a8" stroke-width="1.2" transform="rotate(10 50 29)"/>'
    + '<path d="M38.4 22.6 L40 33 M49 24.4 L48 34" stroke="#f4c542" stroke-width="2"/>'
    + '<path d="M36 33 Q46 30 56 34" stroke="#5e3a18" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    /* ซานต้า (ตัวล่างซ่อนหลังผนังเลื่อน) */
    + '<ellipse cx="92" cy="66" rx="17" ry="15" fill="#e23d3a" stroke="#9e2622" stroke-width="1.6"/>'
    + '<path d="M80 58 Q92 63 104 58" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
    + '<g class="fxm-santa-arm"><path d="M100 60 Q110 52 113 41" stroke="#e23d3a" stroke-width="8" fill="none" stroke-linecap="round"/>'
    +   '<path d="M108.5 46.5 L115.5 45" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="113.6" cy="38.4" r="4.6" fill="#2f9e52"/></g>'
    + '<path d="M80.5 44 Q80 60 92 62 Q104 60 103.5 44 Z" fill="#fff" stroke="#d6dee8" stroke-width="1.2"/>'
    + '<circle cx="92" cy="42" r="9" fill="#ffd9b8"/>'
    + '<circle cx="88.6" cy="40.6" r="1.5" fill="#3b2a20"/><circle cx="95.4" cy="40.6" r="1.5" fill="#3b2a20"/>'
    + '<circle cx="85.6" cy="44.6" r="2" fill="#ffaaa0"/><circle cx="98.4" cy="44.6" r="2" fill="#ffaaa0"/>'
    + '<circle cx="92" cy="44.4" r="2.1" fill="#f59a8a"/>'
    + '<path d="M85 48 Q88.5 45 92 47.6 Q95.5 45 99 48 Q95.5 51 92 49.4 Q88.5 51 85 48 Z" fill="#fff"/>'
    + '<path d="M82.5 35.5 C83 25 89 20.4 97 21.6 C100.5 22.2 102.6 26 103 35.5 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="1.4"/>'
    + '<path d="M90 22.4 Q78 18 72 28 L76.4 30.6 Q81 25 89.6 27.6 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<circle cx="72.6" cy="29.6" r="4.2" fill="#fff" stroke="#d6dee8" stroke-width="1"/>'
    + '<rect x="80" y="33" width="25" height="6.4" rx="3.2" fill="#fff" stroke="#d6dee8" stroke-width="1"/>'
    /* ตัวเลื่อน */
    + '<path d="M24 56 C22 90 36 98 56 98 L128 98 C146 98 152 86 152 72 C152 63 146 60 141 63 C138 74 132 78 122 78 L74 78 L72 58 C58 52 40 52 24 56 Z" fill="#d9342f" stroke="#8f1f1b" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<path d="M30 88 C52 93 104 93 144 86" stroke="#f4c542" stroke-width="3.6" fill="none" stroke-linecap="round"/>'
    + '<path d="M28 61 C40 57 58 57 70 61" stroke="#f4c542" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<circle cx="48" cy="76" r="5.4" fill="none" stroke="#f4c542" stroke-width="2.2"/><circle cx="48" cy="76" r="1.6" fill="#f4c542"/>'
    + '<path d="M48 98 L46 108 M112 98 L114 108" stroke="#c4922a" stroke-width="3.4" stroke-linecap="round"/>'
    + '<path d="M20 108 L132 108 C150 108 158 100 156 90 C155 84 149 84 148 89" stroke="#e8b33a" stroke-width="4.2" fill="none" stroke-linecap="round"/>'
    + '</g>';
  /* ✨ ประกายตามหลังเลื่อน */
  const SPARK = (x, y, r) => '<path d="M' + x + ' ' + (y - r) + ' Q' + (x + r * .18) + ' ' + (y - r * .18) + ' ' + (x + r) + ' ' + y
    + ' Q' + (x + r * .18) + ' ' + (y + r * .18) + ' ' + x + ' ' + (y + r) + ' Q' + (x - r * .18) + ' ' + (y + r * .18) + ' ' + (x - r) + ' ' + y
    + ' Q' + (x - r * .18) + ' ' + (y - r * .18) + ' ' + x + ' ' + (y - r) + ' Z"/>';
  /* ทีมเลื่อน: ประกาย → เลื่อน → บังเหียน → กวาง 2 ตัว (ตัวหน้าคือรูดอล์ฟ) · พิกัดในกรอบกว้าง 360 */
  const TEAM = '<g class="fxm-trail" fill="#ffe07a">' + SPARK(10, 74, 6) + SPARK(4, 94, 4) + SPARK(16, 50, 3.4) + '<circle cx="2" cy="62" r="1.8"/></g>'
    + SLEIGH
    + '<path d="M110 64 Q150 56 180 68 M110 62 Q190 42 270 58" stroke="#7a4b28" stroke-width="1.8" fill="none"/>'
    + '<path d="M204 66 L254 64" stroke="#d6312c" stroke-width="2.6" stroke-linecap="round"/>'
    + DEER(196, 70, false) + DEER(280, 66, true);

  /* ⏳ ป้ายนับถอยหลัง — ทีมเลื่อนบินข้ามจอ **ห้อยป้ายไว้ใต้ทีม** (เชือกจากใต้เลื่อน + ใต้ท้องกวางตัวหลัง)
     🎄 ป้าย: แผ่นเขียวขอบลายแคนดี้เคน · หิมะเกาะขอบบนมีหยดน้ำแข็ง · ฮอลลี่มุมซ้าย · กระดิ่งทองมุมขวา
     ⚠ ข้อความภาษาไทย + "กำลังจะมา" (ยังไม่ถึงวันงาน · กติกาเดียวกับฮาโลวีน CD1) */
  const TEASER = d => '<svg viewBox="0 0 360 230" aria-hidden="true">'
    + TEAM
    + '<g class="fxm-tz-sign">'
    +   '<path d="M50 108 L74 146 M196 82 L286 146" stroke="#c9a26b" stroke-width="2.4" stroke-linecap="round"/>'
    +   '<rect x="40" y="144" width="280" height="80" rx="14" fill="#237a48"/>'
    +   '<rect x="40" y="144" width="280" height="80" rx="14" fill="none" stroke="#e23d3a" stroke-width="7"/>'
    +   '<rect x="40" y="144" width="280" height="80" rx="14" fill="none" stroke="#ffffff" stroke-width="7" stroke-dasharray="9 9"/>'
    +   '<rect x="49" y="153" width="262" height="62" rx="8" fill="#2a8a52"/>'
    +   '<path d="M34 152 Q34 139 48 141 Q58 133 70 140 Q82 134 94 140 Q108 133 120 140 Q134 134 146 140 Q160 133 172 140 Q186 134 198 140 Q212 133 224 140 Q238 134 250 140 Q264 133 276 140 Q290 134 302 140 Q316 135 326 146 Q328 154 320 152'
    +     ' Q316 151 312 151 Q308 160 304 151 L262 151 Q258 157 254 151 L200 151 Q196 159 192 151 L132 151 Q128 157 124 151 L84 151 Q80 160 76 151 L50 151 Q42 158 34 152 Z" fill="#ffffff" stroke="#c7d9ea" stroke-width="1.2" stroke-linejoin="round"/>'
    +   '<g transform="translate(26 132) scale(.62)">' + HOLLY.replace('<svg viewBox="0 0 64 44" aria-hidden="true">', '').replace('</svg>', '') + '</g>'
    +   '<g transform="translate(322 146)"><path d="M-9 4 Q-9 -8 0 -9 Q9 -8 9 4 L11 7 H-11 Z" fill="#f4c542" stroke="#c4922a" stroke-width="1.4" stroke-linejoin="round"/>'
    +     '<circle cx="0" cy="9" r="2.6" fill="#c4922a"/><path d="M-4 -5 Q-5 0 -4.6 3" stroke="#fff6c8" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>'
    +   '<text class="fxm-tz-d" x="180" y="188" text-anchor="middle">' + (d === 1 ? 'พรุ่งนี้แล้ว!' : 'อีก ' + d + ' วัน!') + '</text>'
    +   '<text class="fxm-tz-w" x="180" y="211" text-anchor="middle">คริสต์มาสกำลังจะมา</text>'
    + '</g></svg>';

  /* 🎆 พลุ (ช่วงปีใหม่ · หน้าเลือกเด็ก) — จรวดพุ่งขึ้น → แสงวาบ → วงประกายหัวสว่างหางจาง (ชั้นนอก) + จุดสี (ชั้นใน)
     → ประกายระยิบร่วงลงช้าๆ · ทุกลูกวนคนละจังหวะ และ **ย้ายจุดระเบิด/เปลี่ยนสีทุกรอบ** (animationiteration)
     ⚡ CSS transform/opacity ล้วน (ไม่มี canvas / rAF) · ~30 ชิ้นต่อลูก × 4 ลูก */
  const FW_PAL = [['#ffd23f', '#ff8a3d'], ['#ff5aa5', '#ffd1ec'], ['#5ad1ff', '#ffffff'], ['#7ee36b', '#fff59d'],
                  ['#b98cff', '#ffc2f0'], ['#ff5a5a', '#ffd23f'], ['#ffffff', '#7fd8ff']];
  /* จุดระเบิด [x vw, y vh] — สองข้างการ์ด + เหนือการ์ด (หลังป้ายปีใหม่) · ต่ำกว่าสายไฟ (y ≥ 22vh) ไม่ให้ไปแตกหลังแถบบน */
  const FW_SPOTS = [[12, 28], [86, 26], [20, 46], [80, 42], [50, 22], [8, 56], [92, 54], [30, 27], [70, 29], [15, 38], [85, 36]];
  function burstHtml(){
    /* จรวด · แสงวาบ · แสงเรืองค้าง (ย้อมสีพลุ) */
    let h = '<i class="fw-rk"></i><i class="fw-hl"></i><i class="fw-fl"></i>';
    const ring = (cls, n, k, off) => {
      for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2 + off;
        h += '<i class="' + cls + '" style="--x:calc(var(--R) * ' + (Math.cos(t) * k).toFixed(3) + ');--y:calc(var(--R) * ' + (Math.sin(t) * k).toFixed(3)
          + ');--a:' + (t * 180 / Math.PI + 90).toFixed(1) + 'deg"></i>';
      }
    };
    ring('fw-p', 16, 1, .2);          /* วงนอก: ประกายหางยาว สีที่ 1 */
    ring('fw-p fw-p2', 10, .62, .5);  /* วงใน: ประกายหางสั้น สีที่ 2 (เหลื่อมมุมกับวงนอก) */
    for(let i = 0; i < 8; i++){
      const t = i / 8 * Math.PI * 2;
      h += '<i class="fw-d" style="--x:calc(var(--R) * ' + (Math.cos(t) * .34).toFixed(3) + ');--y:calc(var(--R) * ' + (Math.sin(t) * .34).toFixed(3) + ')"></i>';
    }
    for(let i = 0; i < 8; i++){
      const t = i / 8 * Math.PI * 2 + .5;
      h += '<i class="fw-g" style="--x:calc(var(--R) * ' + (Math.cos(t) * .8).toFixed(3) + ');--y:calc(var(--R) * ' + (Math.sin(t) * .8).toFixed(3)
        + ');animation-delay:calc(var(--D) + ' + (i * .07).toFixed(2) + 's)"></i>';
    }
    return h;
  }
  function fireworks(){
    const box = document.createElement('span');
    box.className = 'fxm-fws';
    let spot = Math.floor(Math.random() * FW_SPOTS.length), pal = Math.floor(Math.random() * FW_PAL.length);
    const place = fw => {
      spot = (spot + 3) % FW_SPOTS.length; pal = (pal + 2) % FW_PAL.length;
      const [x, y] = FW_SPOTS[spot], [c1, c2] = FW_PAL[pal];
      fw.style.left = (x + (Math.random() * 4 - 2)).toFixed(1) + 'vw';
      fw.style.top = (y + (Math.random() * 4 - 2)).toFixed(1) + 'vh';
      fw.style.setProperty('--c1', c1); fw.style.setProperty('--c2', c2);
    };
    [[4.2, 0], [5, 1.2], [4.6, 2.5], [5.4, 3.6]].forEach(([T, D]) => {
      const fw = document.createElement('span');
      fw.className = 'fxm-fw';
      fw.style.setProperty('--T', T + 's'); fw.style.setProperty('--D', D + 's');
      fw.innerHTML = burstHtml();
      place(fw);
      /* ย้ายจุด/เปลี่ยนสีตอนลูกนี้มืดสนิท (รอบใหม่เริ่มที่จรวด ซึ่งอยู่จุดเดียวกับระเบิด) */
      const fl = fw.querySelector('.fw-fl');
      if(fl) fl.addEventListener('animationiteration', () => place(fw));
      box.appendChild(fw);
    });
    return box;
  }

  function stick(sel, cls, svg, before){
    document.querySelectorAll(sel).forEach(host=>{
      if(host.querySelector(':scope > .' + cls)) return;
      const s = document.createElement('span');
      s.className = 'fd ' + cls; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = svg;
      if(before) host.insertBefore(s, host.firstChild); else host.appendChild(s);
    });
  }

  window.OwlAppFest.register({
    id: 'xmas',
    night: NY,
    day: !NY,
    /* ⏳ ช่วงก่อนเทศกาล — ทีมเลื่อนซานต้าลากป้ายบินข้ามจอ · 🔒 ธีมหลักไม่เปลี่ยนอะไรเลย (CD1-CD8) */
    teaser(layer, days){
      /* 🧪 ทางให้ชุดเทสวาดป้ายด้วยจำนวนวันอื่น (อ่านอย่างเดียว) — **เครื่องพัฒนาเท่านั้น** (กติกาเดียวกับฮาโลวีน) */
      if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:')
        window.__festTeaser = (host, d) => { host.innerHTML = TEASER(Math.max(1, d | 0)); };
      const wrap = document.createElement('span'); wrap.className = 'fxm-tz-fly';
      const inner = document.createElement('span'); inner.className = 'fxm-tz-in';
      inner.innerHTML = TEASER(Math.max(1, days | 0));
      wrap.appendChild(inner); layer.appendChild(wrap);
    },
    /* ❄️ เกล็ดหิมะใหญ่ลอยส่าย (ชั้นหน้าสุด) — ชั้นจุดหิมะเล็กๆ อยู่ใน .fxm-snow (หนาตาทั้งจอ) */
    floater(){
      const near = Math.random();
      const flake = near > .3;
      return {html: flake ? FLAKE((.6 + near * .4).toFixed(2)) : DOT, cls:'fxm-flake',
              size: Math.round(flake ? 12 + near * 22 : 6 + near * 6), dur: 9 + (1 - near) * 8 + Math.random() * 3,
              vars: {'--dx': ((Math.random() - .5) * 16).toFixed(1) + 'vw', '--sw': (2.2 + Math.random() * 1.6).toFixed(2) + 's'}};
    },
    decor(layer){
      document.body.classList.add('fxm-ph-' + PH);
      /* ลูกโป่ง/ดาวที่เกิดก่อนไฟล์นี้โหลดเสร็จ ⇒ เก็บทิ้ง (หิมะมาแทน) */
      document.querySelectorAll('#bg-decor .bg-floater:not(.fxm-flake)').forEach(el => el.remove());
      layer.innerHTML = '<span class="fxm-aurora"></span>'
        + (NY ? '<span class="fxm-fwslot"></span>' : '')
        /* 🏔️ ฉากหน้าเลือกเด็ก: เนินไกล → ต้นสน → เนินกลาง → บ้าน → เนินหน้า → ต้นคริสต์มาส/ของขวัญ/ตุ๊กตาหิมะ */
        + '<span class="fxm-scene">'
        +   '<span class="fxm-hill fxm-hill1"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46 C120 22 240 18 360 34 C470 48 560 30 680 22 C800 14 900 30 1000 26 V100 H0 Z"/></svg></span>'
        +   [['fxm-pine fxm-pf fxm-pf1'], ['fxm-pine fxm-pf fxm-pf2'], ['fxm-pine fxm-pf fxm-pf3'], ['fxm-pine fxm-pf fxm-pf4'], ['fxm-pine fxm-pf fxm-pf5'], ['fxm-pine fxm-pf fxm-pf6']]
              .map(([c]) => '<span class="' + c + '">' + PINE('#6fae8c', '#4e8a6c') + '</span>').join('')
        +   '<span class="fxm-hill fxm-hill2"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 C140 40 260 44 380 54 C520 66 640 44 780 40 C880 37 950 42 1000 46 V100 H0 Z"/></svg></span>'
        +   '<span class="fxm-house">' + HOUSE + '</span>'
        +   [['fxm-pine fxm-pm fxm-pm1'], ['fxm-pine fxm-pm fxm-pm2'], ['fxm-pine fxm-pm fxm-pm3']]
              .map(([c]) => '<span class="' + c + '">' + PINE('#2f9e5b', '#1d6b3e') + '</span>').join('')
        +   '<span class="fxm-hill fxm-hill3"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C160 30 330 36 480 48 C640 60 800 40 1000 44 V100 H0 Z"/>'
        +     '<path class="fxm-hl" d="M0 50 C160 30 330 36 480 48 C640 60 800 40 1000 44" fill="none" vector-effect="non-scaling-stroke"/></svg></span>'
        +   '<span class="fxm-tree">' + TREE + '</span>'
        +   '<span class="fxm-gifts">' + GIFTS + '</span>'
        +   '<span class="fxm-snowman">' + SNOWMAN + '</span>'
        + '</span>'
        /* 🛷 ซานต้าบินผ่านเป็นระยะ (ช่วงคริสต์มาส/หน้าหนาว) · 🎆 พลุ (ช่วงปีใหม่) */
        + (NY ? '' : '<span class="fxm-sleigh"><span class="fxm-sleigh-in"><svg viewBox="0 8 360 108" aria-hidden="true">' + TEAM + '</svg></span></span>')
        /* ❄️ หิมะตกอยู่หน้าฉาก (ตกผ่านหน้าเนิน/บ้าน/ต้นไม้) */
        + '<span class="fxm-snow fxm-snow1"></span><span class="fxm-snow fxm-snow2"></span>'
        /* 🔴 ลูกบอลแขวนข้างจอ (หน้าหมวด/หน้าทำโจทย์ — หน้าเลือกเด็กมีฉากเต็มอยู่แล้ว) + ตุ๊กตาหิมะเล็กมุมซ้ายล่าง */
        + '<span class="fxm-hang fxm-hang-l"><i></i>' + BAUBLE('#e8403b', '#a62b26') + '</span>'
        + '<span class="fxm-hang fxm-hang-r"><i></i>' + BAUBLE('#3fae5f', '#1f6e3d') + '</span>'
        + '<span class="fxm-mini-sm">' + SNOWMAN + '</span>'
        + '<span class="fxm-lights"></span>';
      /* ❄️ ลายจุดหิมะ 2 ชั้น (เล็ก-ช้า = ไกล · ใหญ่-เร็ว = ใกล้) */
      const s1 = layer.querySelector('.fxm-snow1'), s2 = layer.querySelector('.fxm-snow2');
      if(s1) s1.style.backgroundImage = snowTile(260, 26, 1.4, 2.8, 7);
      if(s2) s2.style.backgroundImage = snowTile(340, 12, 3, 5, 31);
      /* 🎆 พลุอยู่หลังเนินหิมะ (เนินบังขอบล่างเหมือนเส้นขอบฟ้า) */
      const slot = layer.querySelector('.fxm-fwslot');
      if(slot) slot.replaceWith(fireworks());
      /* 💡 สายไฟห้อยใต้แถบบนจริง — แถบบนเป็น sticky และขึ้น 2 แถวบนจอแคบ (สูง ~115px)
         ⇒ วัดความสูงจริงทุกครั้งที่จอเปลี่ยนขนาด + วาดหลอดใหม่ตามความกว้างจอ (ระยะหลอดคงที่ ไม่ยืด) */
      let lw = 0;
      const hang = () => {
        const L = layer.querySelector('.fxm-lights'), hd = document.querySelector('.app-header');
        if(!L) return;
        if(hd){
          const hb = Math.max(0, Math.round(hd.getBoundingClientRect().bottom) - 3);
          L.style.top = hb + 'px';
          layer.style.setProperty('--hb', hb + 'px');      /* ลูกบอลแขวนข้างจอห้อยจากสายไฟ */
        }
        const w = window.innerWidth || 1280;
        if(w > lw){ lw = w + 200; L.innerHTML = lightsSvg(lw); }
      };
      hang();
      if(!hangOn){ hangOn = true; window.addEventListener('resize', () => requestAnimationFrame(hang)); }
      /* 🎅 หมวกซานต้าบนนกฮูกทุกตัว: โลโก้แถบบน · หน้าเลือกเด็ก · หน้าทำโจทย์ · นกฮูกมุมขวาล่าง */
      stick('.brand', 'fd-xmhat', HAT);
      /* โลโก้แถบบน: ตัวนกฮูกเด้ง (animation อยู่ที่ img) แต่หมวกเป็นพี่น้อง ⇒ สั่งเริ่มจังหวะพร้อมกันใหม่ ไม่งั้นหมวกลอยห่างหัว
         (วิธีเดียวกับหมวกแม่มดของฮาโลวีน) */
      document.querySelectorAll('.brand').forEach(b => {
        const im = b.querySelector('.brand-emoji'), h = b.querySelector(':scope > .fd-xmhat');
        if(!im || !h) return;
        im.style.animation = 'none'; h.style.animation = 'none';
        void im.offsetWidth;
        im.style.animation = ''; h.style.animation = '';
      });
      stick('#child-select-view .cs-mascot', 'fd-xmhat', HAT);
      stick('#home-view .hero-mascot', 'fd-xmhat', HAT);
      stick('#mascot', 'fd-xmhat', HAT);
      /* 🎄 การ์ดหน้าเลือกเด็ก: หิมะเกาะขอบบน · ฮอลลี่มุมซ้ายบน · เพนกวินแอบมุมขวาบน · ขนมปังขิงโบกมือมุมซ้ายล่าง */
      stick('#child-select-view .cs-inner', 'fd-xmcap', '<svg viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path d="' + (() => {
        const W = 400, B = 20;
        let d = 'M0 ' + B + ' L0 13';
        for(let x = 0, i = 0; x < W; x += 25, i++) d += ' Q' + (x + 12.5) + ' ' + (2 + (i * 7) % 5) + ' ' + (x + 25) + ' 13';
        d += ' L' + W + ' ' + B;
        [[372, 9], [331, 6], [296, 11], [248, 7], [205, 10], [160, 6], [118, 12], [77, 7], [36, 10]]
          .forEach(([x, l]) => { d += ' L' + (x + 5) + ' ' + B + ' Q' + x + ' ' + (B + l + 2) + ' ' + (x - 5) + ' ' + B; });
        return d + ' Z';
      })() + '" fill="#ffffff" stroke="#c7d9ea" stroke-width="1.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>');
      stick('#child-select-view .cs-inner', 'fd-xmholly', HOLLY);
      stick('#child-select-view .cs-inner', 'fd-xmpeek', PENGUIN);
      stick('#child-select-view .cs-inner', 'fd-xmgb', GINGER);
      /* 🎆 ป้าย "สวัสดีปีใหม่ <ค.ศ.>" (ผู้ใช้สั่ง 2026-12-03: ใช้ ค.ศ. ทั้งระบบ) (ช่วงปีใหม่) — 🔒 **อยู่ในกระแสเอกสารเหนือการ์ด** ไม่ใช่ชั้นฉากหลัง
         ของเดิมอยู่ชั้นฉากหลัง (z 0) ⇒ ถูกการ์ด/แถบบนบัง (ผู้ใช้แจ้ง) · ตอนนี้ดันการ์ดลงเองตามความสูงป้ายจริงทุกขนาดจอ */
      if(NY){
        const view = document.getElementById('child-select-view');
        if(view && !view.querySelector(':scope > .fxm-nyb')){
          const b = document.createElement('div');
          b.className = 'fxm-nyb';
          b.innerHTML = '<span class="fxm-nyb-in"><span class="fxm-nyb-t">สวัสดีปีใหม่</span> <span class="fxm-nyb-y">' + NEWYEAR + '</span>'
            + '<span class="fxm-nyb-s fxm-nyb-s1" aria-hidden="true"><svg viewBox="-10 -10 20 20"><g fill="#ffe07a">' + SPARK(0, 0, 9) + '</g></svg></span>'
            + '<span class="fxm-nyb-s fxm-nyb-s2" aria-hidden="true"><svg viewBox="-10 -10 20 20"><g fill="#ffffff">' + SPARK(0, 0, 9) + '</g></svg></span>'
            + '<span class="fxm-nyb-s fxm-nyb-s3" aria-hidden="true"><svg viewBox="-10 -10 20 20"><g fill="#ffd1ec">' + SPARK(0, 0, 9) + '</g></svg></span></span>';
          view.insertBefore(b, view.firstChild);
        }
      }
      /* 🎄 ป้าย "สุขสันต์วันคริสต์มาส" ช่วงคริสต์มาส (16-26 ธ.ค. · ผู้ใช้สั่ง 2026-12-04) — โครงเดียวกับป้ายปีใหม่ (อยู่ในกระแสเอกสารเหนือการ์ด)
         แต่เป็นริบบิ้นเขียวขอบทอง + ฮอลลี่ 2 ข้าง · ช่วงหน้าหนาว (6-31 ม.ค.) ไม่มีป้าย */
      if(PH === 'xmas'){
        const view = document.getElementById('child-select-view');
        if(view && !view.querySelector(':scope > .fxm-nyb')){
          const b = document.createElement('div');
          b.className = 'fxm-nyb fxm-xmb';
          b.innerHTML = '<span class="fxm-nyb-in"><span class="fxm-nyb-t">สุขสันต์วันคริสต์มาส</span>'
            + '<span class="fxm-nyb-s fxm-xmb-h1" aria-hidden="true">' + HOLLY + '</span>'
            + '<span class="fxm-nyb-s fxm-xmb-h2" aria-hidden="true">' + HOLLY + '</span>'
            + '<span class="fxm-nyb-s fxm-nyb-s3" aria-hidden="true"><svg viewBox="-10 -10 20 20"><g fill="#fff3b0">' + SPARK(0, 0, 9) + '</g></svg></span></span>';
          view.insertBefore(b, view.firstChild);
        }
      }
      /* หน้าหมวด: ฮอลลี่หน้าหัวข้อแต่ละกลุ่ม · การ์ดคำถาม: ฮอลลี่มุมซ้ายบน + กล่องของขวัญมุมขวาล่าง · footer: ลูกบอลเล็ก */
      stick('#home-view .cat-section-title', 'fd-xmsec', HOLLY);
      stick('.question-card', 'fd-xmqholly', HOLLY);
      stick('.question-card', 'fd-xmqgift', GIFT1);
      stick('footer', 'fd-xmfoot', BAUBLE('#e8403b', '#a62b26'));
    },
  });
})();
