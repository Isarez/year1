/* ================= 🎃 ธีมฮาโลวีนของทั้งแอป (ข้อ 58.13) =================
   โหลดโดย js/app-festival.js เฉพาะช่วง 1 ต.ค. – 2 พ.ย. · คู่กับ css/events/halloween.css
   ⚠ ของประดับทุกชิ้น `pointer-events:none` + aria-hidden — ห้ามบังปุ่ม/การ์ด/โจทย์
   ⚠ ธีมเด็ก 5 ขวบ: โครงกระดูก/ผี/แม่มด ต้อง "น่ารัก" ตาโต ยิ้ม ไม่มีอะไรน่ากลัว
   ⚠ ไอคอนเป็น SVG ทั้งหมด (กฎถาวรของโปรเจกต์) */
(function(){
  if(!window.OwlAppFest) return;

  /* ---------- ภาพ SVG ของชุดนี้ ---------- */
  const PUMPKIN = (face) => '<svg viewBox="0 0 64 64" aria-hidden="true">'
    + '<ellipse cx="32" cy="38" rx="26" ry="21" fill="#f08a24" stroke="#b85d14" stroke-width="3"/>'
    + '<path d="M22 22c-4 10-4 22 0 32M42 22c4 10 4 22 0 32" stroke="#c4661a" stroke-width="2.6" fill="none"/>'
    + '<path d="M32 17v-9" stroke="#4d7a33" stroke-width="5" stroke-linecap="round"/>'
    + '<path d="M32 12c5-4 10-3 12-1-3 3-8 4-12 3z" fill="#6f9c4e"/>'
    + (face ? '<path d="M18 34l5-7 5 7zM36 34l5-7 5 7z" fill="#ffe07a"/><path d="M20 44q12 9 24 0" stroke="#ffe07a" stroke-width="4" fill="none" stroke-linecap="round"/>' : '')
    + '</svg>';
  const GHOST = '<svg viewBox="0 0 64 64" aria-hidden="true">'
    + '<path d="M12 58V30a20 20 0 0 1 40 0v28l-6.6-5-6.7 5-6.7-5-6.7 5-6.6-5z" fill="#f7f3ff" stroke="#9b8fc2" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<circle cx="25" cy="31" r="3.2" fill="#3b3348"/><circle cx="39" cy="31" r="3.2" fill="#3b3348"/>'
    + '<ellipse cx="32" cy="39" rx="2.6" ry="2" fill="#3b3348"/>'
    + '<circle cx="20" cy="37" r="2.4" fill="#ffb3c7"/><circle cx="44" cy="37" r="2.4" fill="#ffb3c7"/>'
    + '<path d="M8 36c-4 0-6-3-5-6M56 36c4 0 6-3 5-6" stroke="#9b8fc2" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  /* โครงกระดูกน่ารัก — หัวกะโหลกกลมใหญ่ยิ้ม ตาโตมีประกาย โบกมือ (ไม่มีอะไรน่ากลัว) */
  const SKELETON = '<svg viewBox="0 0 64 80" aria-hidden="true">'
    + '<g stroke="#8a86a8" stroke-width="2.2" stroke-linecap="round" fill="#fbfaff">'
    + '<path d="M32 40v18M22 46h20M24 52h16" fill="none" stroke-width="3.4"/>'
    + '<path d="M22 46l-8-10M42 46l8 6" fill="none" stroke-width="3.4"/>'
    + '<circle cx="13" cy="34" r="3.4"/><circle cx="51" cy="53" r="3.4"/>'
    + '<path d="M32 58l-7 14M32 58l7 14" fill="none" stroke-width="3.4"/>'
    + '<ellipse cx="24" cy="74" rx="5" ry="3"/><ellipse cx="40" cy="74" rx="5" ry="3"/>'
    + '<path d="M14 22a18 17 0 0 1 36 0c0 7-3 11-7 13v4H21v-4c-4-2-7-6-7-13z"/></g>'
    + '<ellipse cx="25" cy="22" rx="5" ry="6" fill="#3b3348"/><ellipse cx="39" cy="22" rx="5" ry="6" fill="#3b3348"/>'
    + '<circle cx="26.6" cy="19.6" r="1.8" fill="#fff"/><circle cx="40.6" cy="19.6" r="1.8" fill="#fff"/>'
    + '<path d="M26 32q6 4 12 0" stroke="#3b3348" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<circle cx="19" cy="29" r="2.2" fill="#ffb3c7"/><circle cx="45" cy="29" r="2.2" fill="#ffb3c7"/></svg>';
  const HAT = '<svg viewBox="0 0 64 48" aria-hidden="true">'
    + '<ellipse cx="32" cy="40" rx="30" ry="7" fill="#6b4a8a" stroke="#3f2a5a" stroke-width="2"/>'
    + '<path d="M16 39 30 4q6-2 10 4l-4 2 6 29z" fill="#6b4a8a" stroke="#3f2a5a" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M17 33h30v6H17z" fill="#ffb45a"/><circle cx="32" cy="36" r="3" fill="#ffe07a"/></svg>';
  const BAT = '<svg viewBox="0 0 64 36" aria-hidden="true">'
    + '<g class="fb-w"><path d="M32 20c-8-3-14-3-22 3 1-7-2-12-8-14 9-2 16 1 22 6 2-3 5-5 8-5z" fill="#5e3d8f"/></g>'
    + '<g class="fb-w fb-r"><path d="M32 20c8-3 14-3 22 3-1-7 2-12 8-14-9-2-16 1-22 6-2-3-5-5-8-5z" fill="#5e3d8f"/></g>'
    + '<ellipse cx="32" cy="18" rx="7" ry="8" fill="#6b4a8a"/>'
    + '<path d="M26 12l2-7 4 5zM38 12l-2-7-4 5z" fill="#6b4a8a"/>'
    + '<circle cx="29" cy="17" r="2.2" fill="#fff"/><circle cx="35" cy="17" r="2.2" fill="#fff"/>'
    + '<circle cx="29.4" cy="17.4" r="1.1" fill="#2a2030"/><circle cx="35.4" cy="17.4" r="1.1" fill="#2a2030"/></svg>';
  /* 🧹 แม่มดน้อยขี่ไม้กวาด — หน้ากลมตาโต แก้มชมพู หมวกม่วงคาดส้ม ผ้าคลุมพลิ้ว แมวดำนั่งท้ายไม้กวาด + ประกายดาวตามหลัง */
  const WITCH = '<svg viewBox="0 0 200 110" aria-hidden="true">'
    + '<g class="fw-trail" fill="#ffe07a"><path d="M20 70l2.4 5 5 2.4-5 2.4-2.4 5-2.4-5-5-2.4 5-2.4z"/>'
    + '<path d="M40 86l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z" opacity=".8"/><circle cx="8" cy="84" r="2.4" opacity=".6"/></g>'
    + '<path d="M44 78 168 70" stroke="#8a5a36" stroke-width="5" stroke-linecap="round"/>'
    + '<path d="M58 68c-14 0-24 6-30 14 8 1 12 5 20 4 6 1 10-3 12-8z" fill="#f2c25a" stroke="#c8913a" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M36 76 58 74M38 82l20-4" stroke="#c8913a" stroke-width="1.6"/>'
    + '<rect x="56" y="68" width="7" height="12" rx="2" fill="#9c6ad6" transform="rotate(-4 59 74)"/>'
    /* แมวดำนั่งท้ายไม้กวาด */
    + '<g><ellipse cx="80" cy="68" rx="10" ry="8" fill="#2d2833"/><circle cx="80" cy="56" r="7.5" fill="#2d2833"/>'
    + '<path d="M74 52l1-8 5 5zM86 52l-1-8-5 5z" fill="#2d2833"/><path d="M70 70c-8 0-10-10-4-14" stroke="#2d2833" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<circle cx="77.4" cy="56" r="1.8" fill="#ffe07a"/><circle cx="82.6" cy="56" r="1.8" fill="#ffe07a"/></g>'
    /* ผ้าคลุม + ชุด */
    + '<path class="fw-cape" d="M104 50c-14 4-24 14-30 24 10-2 18 0 26 4z" fill="#8a5bb0"/>'
    + '<path d="M100 48c-6 8-8 18-6 26h34c2-10 0-20-6-26z" fill="#6b4a8a" stroke="#4a3070" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M104 62h20" stroke="#ffb45a" stroke-width="4" stroke-linecap="round"/>'
    + '<path d="M116 74l4 10h9" stroke="#3b3348" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M126 56l16 10" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round"/>'
    /* หัว: ผมส้มสองข้าง หน้ากลม ตาโตมีประกาย แก้ม ยิ้ม */
    + '<path d="M100 34c-6 6-8 14-4 20M126 34c6 6 8 14 4 20" stroke="#ff8a3a" stroke-width="6" fill="none" stroke-linecap="round"/>'
    + '<circle cx="113" cy="36" r="14" fill="#ffe1c2" stroke="#e8b48a" stroke-width="1.6"/>'
    + '<ellipse cx="108" cy="36" rx="2.6" ry="3.2" fill="#3b3348"/><ellipse cx="119" cy="36" rx="2.6" ry="3.2" fill="#3b3348"/>'
    + '<circle cx="109" cy="35" r="1" fill="#fff"/><circle cx="120" cy="35" r="1" fill="#fff"/>'
    + '<circle cx="104" cy="42" r="2.6" fill="#ffb3c7"/><circle cx="123" cy="42" r="2.6" fill="#ffb3c7"/>'
    + '<path d="M109 43q4.5 4 9 0" stroke="#3b3348" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    /* หมวกแม่มดทรงงอ + คาดส้ม + หัวเข็มขัด + ดาว */
    + '<ellipse cx="113" cy="24" rx="24" ry="5.5" fill="#5e3d8f" stroke="#3f2a5a" stroke-width="2"/>'
    + '<path d="M101 23 110 2q7-4 12 3l-5 1 6 17z" fill="#5e3d8f" stroke="#3f2a5a" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M102 18h21v5h-21z" fill="#ffb45a"/><rect x="109" y="17" width="7" height="7" rx="1.5" fill="none" stroke="#ffe07a" stroke-width="1.6"/>'
    + '<path d="M118 8l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#ffe07a"/>'
    + '</svg>';
  /* 🎈 ลูกโป่งฟักทอง (ธีมสว่าง) — พูฟักทอง 3 กลีบ + หน้ายิ้ม + ขั้วเขียว + เชือก
     ⚠ ต้องมี width/height เป็น em เหมือนลูกโป่งเดิม (ขนาดคุมด้วย font-size) — ไม่ใส่ = ลูกโป่งไม่ขึ้นเลย (บั๊กรอบก่อน) */
  const BALLOON = (c, d) => '<svg viewBox="0 0 30 42" width="1.25em" height="1.75em" aria-hidden="true">'
    + '<ellipse cx="9" cy="17" rx="8" ry="11" fill="' + d + '"/><ellipse cx="21" cy="17" rx="8" ry="11" fill="' + d + '"/>'
    + '<ellipse cx="15" cy="17" rx="9" ry="12" fill="' + c + '"/>'
    + '<path d="M10.5 7c-2 6-2 14 0 20M19.5 7c2 6 2 14 0 20" stroke="' + d + '" stroke-width="1.2" fill="none" opacity=".7"/>'
    + '<ellipse cx="8" cy="11" rx="2.2" ry="3.4" fill="#fff" opacity=".35"/>'
    + '<path d="M13.6 6.4V3.2q1.4-2 3-1" stroke="#4d7a33" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M9 15.5l2.4-3 2.4 3zM16.2 15.5l2.4-3 2.4 3z" fill="#5a2e10" opacity=".8"/>'
    + '<path d="M10 20.5q5 4 10 0" stroke="#5a2e10" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>'
    + '<polygon points="12.6,28.6 17.4,28.6 15,31.6" fill="' + d + '"/>'
    + '<path d="M15 31.6Q13 36 15 42" stroke="#8A7B6C" stroke-width="1" fill="none"/></svg>';

  /* วางของประดับลงใน element ของหน้า (ครั้งเดียวต่อที่) — ลอยอยู่นอกกระแสเอกสาร ไม่ดันเลย์เอาต์ */
  function stick(sel, cls, svg){
    document.querySelectorAll(sel).forEach(host=>{
      if(host.querySelector(':scope > .' + cls)) return;
      const s = document.createElement('span');
      s.className = 'fd ' + cls; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = svg;
      host.appendChild(s);
    });
  }

  /* 🪧 ป้ายห้อย "ท้ายไม้กวาด" ของช่วงนับถอยหลัง
     🔒 **วาดรวมใน SVG เดียวกับแม่มด** — ของเดิมแยกเป็น element ต่างหากแล้วใส่ animation ของตัวเอง
        ⇒ แกว่งคนละจังหวะกับตัวแม่มดและดูไม่ติดกับไม้กวาด (ผู้ใช้แจ้ง 2026-09-23)
        อยู่ SVG เดียวกัน = เชือกต่อกับด้ามไม้กวาดจริง และขยับพร้อมกันเสมอโดยไม่ต้องจูนอะไร
     🎃 ธีม: แผ่นไม้ม่วงเข้มขอบส้มเรืองแสง · ใยแมงมุมมุมซ้าย · ค้างคาวน้อยเกาะขอบขวา ·
        ฟักทองยิ้มคั่นบรรทัด — ทุกตัวยิ้ม ไม่มีอะไรน่ากลัว (ธีมเด็ก 5 ขวบ)
     ⚠ ด้ามไม้กวาดใน WITCH คือเส้น `M44 78 168 70` ⇒ เชือกต้องเริ่มจากช่วง x 40-100 บนเส้นนั้น */
  /* ⚠ ข้อความบนป้ายเป็น **ภาษาไทย** — เด็ก 5 ขวบอ่านอังกฤษไม่ออก และทั้งแอปเป็นไทยอยู่แล้ว
     ⚠ ต้องเป็นคำว่า "กำลังจะมา" ไม่ใช่คำต้อนรับ — ตอนนี้ยังไม่ถึงวันงาน (เคยเขียน
       "Welcome to Halloween" ซึ่งผิดความหมายด้วย เพราะป้ายนี้โผล่เฉพาะช่วงก่อนเทศกาล) */
  const TEASER = (d) => '<svg viewBox="0 0 200 182" aria-hidden="true">'
    + WITCH.replace('<svg viewBox="0 0 200 110" aria-hidden="true">', '<g>').replace(/<\/svg>$/, '</g>')
    /* กลุ่มป้าย — แกว่งรอบ "จุดผูกบนด้ามไม้กวาด" (คาบเดียวกับตัวแม่มดโยก ⇒ ขยับพร้อมกัน) */
    + '<g class="fsn-swing">'
    +   '<path d="M46 79 44 116M64 77 122 114" stroke="#c9b28e" stroke-width="2.6" stroke-linecap="round"/>'
    +   '<rect x="12" y="112" width="144" height="58" rx="12" fill="#3f2a5a" stroke="#ffb45a" stroke-width="3.6"/>'
    +   '<rect x="18" y="118" width="132" height="46" rx="8" fill="#5a3d84"/>'
    +   '<path d="M20 130h128M20 146h128" stroke="#4a3070" stroke-width="1.6" opacity=".5"/>'
    /* 🕸️ ใยแมงมุมมุมซ้ายบนของป้าย */
    +   '<g stroke="#e9dcff" stroke-width="1.4" fill="none" opacity=".75">'
    +     '<path d="M12 112h22M12 112v20M12 112l16 16"/>'
    +     '<path d="M12 120q8 0 10-8M12 128q16 0 18-16"/></g>'
    /* 🦇 ค้างคาวน้อยเกาะขอบขวาบน (ยิ้ม ตาโต) */
    +   '<g transform="translate(140 106)">'
    +     '<path d="M0 6c-5-2-9-2-14 2 .6-4.4-1.2-7.6-5-9 5.7-1.3 10 .6 14 3.8 1.3-1.9 3.2-3.2 5-3.2z" fill="#5e3d8f"/>'
    +     '<path d="M0 6c5-2 9-2 14 2-.6-4.4 1.2-7.6 5-9-5.7-1.3-10 .6-14 3.8-1.3-1.9-3.2-3.2-5-3.2z" fill="#5e3d8f"/>'
    +     '<ellipse cx="0" cy="5" rx="4.4" ry="5" fill="#6b4a8a"/>'
    +     '<path d="M-3.6 1l1.2-4.4L0-.4zM3.6 1l-1.2-4.4L0-.4z" fill="#6b4a8a"/>'
    +     '<circle cx="-1.6" cy="4.4" r="1.4" fill="#fff"/><circle cx="1.6" cy="4.4" r="1.4" fill="#fff"/></g>'
    /* ⚠ เคยมีฟักทองจิ๋วมุมป้ายด้วย — ถอดออกแล้ว มันเบียดท้ายบรรทัด "Welcome to Halloween" เสมอ
       ไม่ว่าจะย้ายมุมไหน (ป้ายกว้างพอสำหรับข้อความเท่านั้น) · ใยแมงมุม + ค้างคาวพอแล้ว */
    +   '<text class="fsn-d" x="84" y="137" text-anchor="middle">'
    +     (d === 1 ? 'พรุ่งนี้แล้ว!' : 'อีก ' + d + ' วัน!') + '</text>'
    +   '<text class="fsn-w" x="84" y="158" text-anchor="middle">ฮาโลวีนกำลังจะมา</text>'
    + '</g></svg>';

  window.OwlAppFest.register({
    id: 'halloween',
    night: true,
    /* ⏳ ช่วงก่อนเทศกาล (ยังเป็นธีมหลักอยู่) — แม่มดบินข้ามจอลากป้ายนับถอยหลัง
       🔒 ชิ้นเดียวเท่านั้น · `pointer-events:none` · ธีมหลักไม่เปลี่ยนอะไรเลย
       🔒 พอถึงวันเริ่มเทศกาล ตัวนับหายไปเอง (ตัวโหลดไม่เรียก teaser แล้ว) แล้วธีมเทศกาลมาแทน */
    teaser(layer, days){
      /* 🧪 ทางให้ชุดเทสวาดป้ายด้วยจำนวนวันอื่น เพื่อวัดว่าข้อความล้นกรอบไหม (อ่านอย่างเดียว)
         🔒 **เปิดเฉพาะเครื่องพัฒนา** — กติกาเดียวกับ `DEV_API_ENABLED` ของโหมดบ้าน:
            เครื่องมือเทสห้ามหลุดขึ้น production (บทเรียน v3.2.3/v3.2.4)
         ⚠ ต้องคำนวณจาก `location.hostname` เอง **ห้ามอ่านจาก `window.*`** — ไฟล์นี้โหลดทีหลัง
            เด็กตั้งค่าดักไว้ก่อนได้ · `location.hostname` เขียนทับไม่ได้ */
      if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:')
        window.__festTeaser = (host, d) => { host.innerHTML = TEASER(Math.max(1, d | 0)); };
      const wrap = document.createElement('span');
      wrap.className = 'fsn-fly';
      const inner = document.createElement('span');
      inner.className = 'fsn-in';
      inner.innerHTML = TEASER(Math.max(1, days | 0));
      wrap.appendChild(inner);
      layer.appendChild(wrap);
    },
    /* 🦇 กลางคืน: ดาวลอย → ค้างคาวบินข้ามจอ · กลางวัน: ลูกโป่งส้ม/ม่วงหน้าฟักทอง */
    floater(night){
      /* ค้างคาวลอยขึ้นจากขอบล่างแทนดาว (ทางเดียวกับดาว/ลูกโป่งเดิม) · ส่ายซ้ายขวาเบาๆ ระหว่างทาง */
      if(night) return {html: BAT, cls: 'fest-bat', vars: {'--bx': ((Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 5)).toFixed(1) + 'vw'}};
      /* ส่วนใหญ่ฟักทองส้ม · แซมม่วง/เหลืองบ้าง */
      const r = Math.random(), P = r < .65 ? ['#f5922e', '#d9721a'] : r < .85 ? ['#a67de0', '#8457c4'] : ['#ffc93c', '#e8a91e'];
      return {html: BALLOON(P[0], P[1]), cls: 'fest-pk'};
    },
    decor(layer){
      /* ฉากหลังคงที่: แม่มดขี่ไม้กวาดบินผ่านดวงจันทร์เป็นระยะ + ฟักทองมุมล่างซ้าย/ขวา + ผีน้อยลอย */
      /* ดาว/ลูกโป่งปกติที่เกิดก่อนไฟล์นี้โหลดเสร็จ (ไม่กี่วินาทีแรก) ⇒ เก็บทิ้ง ของใหม่จะเป็นค้างคาว/ลูกโป่งฟักทองเอง */
      document.querySelectorAll('#bg-decor .bg-floater:not(.fest-bat):not(.fest-pk)').forEach(el => el.remove());
      layer.innerHTML = '<span class="fdl-witch"><span class="fdl-witch-in">' + WITCH + '</span></span>'
        + '<span class="fdl-pk fdl-pk-l">' + PUMPKIN(true) + '</span>'
        + '<span class="fdl-pk fdl-pk-l2">' + PUMPKIN(false) + '</span>'
        + '<span class="fdl-pk fdl-pk-r">' + PUMPKIN(true) + '</span>'
        + '<span class="fdl-ghost">' + GHOST + '</span>'
        + '<span class="fdl-ghost2">' + GHOST + '</span>'
        + '<span class="fdl-skel">' + SKELETON + '</span>';
      /* ของประดับตามจุดต่างๆ ของหน้า (หน้าพวกนี้อยู่ใน index.html ตลอด แค่ซ่อน/โชว์) */
      stick('.brand', 'fd-hat', HAT);                           /* หมวกแม่มดบนโลโก้นกฮูก */
      /* โลโก้แถบบน: ตัวนกฮูกเด้ง (animation อยู่ที่ img) แต่หมวกเป็นพี่น้อง ⇒ สั่งเริ่มจังหวะพร้อมกันใหม่ ไม่งั้นหมวกลอยห่างหัว */
      document.querySelectorAll('.brand').forEach(b => {
        const im = b.querySelector('.brand-emoji'), h = b.querySelector(':scope > .fd-hat');
        if(!im || !h) return;
        im.style.animation = 'none'; h.style.animation = 'none';
        void im.offsetWidth;
        im.style.animation = ''; h.style.animation = '';
      });
      stick('#child-select-view .cs-mascot', 'fd-hat', HAT);    /* หมวกแม่มดบนนกฮูกกลางจอหน้าแรก */
      stick('#home-view .hero-mascot', 'fd-hat', HAT);          /* หมวกแม่มดบนนกฮูกกลางจอหน้าทำโจทย์ */
      stick('#child-select-view .cs-inner', 'fd-peek', GHOST);  /* ผีน้อยแอบมุมการ์ด */
      stick('#child-select-view .cs-inner', 'fd-skel', SKELETON);
      stick('#home-view .cat-section-title', 'fd-pk', PUMPKIN(true));
      stick('.question-card', 'fd-qpk', PUMPKIN(true));
      stick('.question-card', 'fd-qbat', BAT);
      stick('footer', 'fd-fpk', PUMPKIN(false));
    },
  });
})();
