/* ================= 🎄 ธีมคริสต์มาส + ปีใหม่ของทั้งแอป (ข้อ 60 · แบบเดียวกับข้อ 58.13/59) =================
   โหลดโดย js/app-festival.js เฉพาะช่วงเทศกาล (16 ธ.ค. – 31 ม.ค.) · คู่กับ css/events/xmas.css
   ผู้ใช้สั่ง 2026-11-30:
     • หิมะตกทั้งแอป (แทนลูกโป่ง/ดาวลอย) · ไฟประดับวิบวับขอบบน · หมวกซานต้าบนนกฮูก
     • หน้าเลือกเด็ก: พื้นหิมะล่างจอ + ต้นคริสต์มาส + ตุ๊กตาหิมะ (เฉพาะหน้านี้)
     • ช่วงปีใหม่ (27 ธ.ค. – 5 ม.ค.) เป็นกลางคืน + พลุบนฟ้าหน้าเลือกเด็ก · ช่วงอื่นกลางวัน (ไม่บันทึกธีม)
   ⚠ ของประดับทุกชิ้น `pointer-events:none` + aria-hidden — ห้ามบังปุ่ม/การ์ด/โจทย์
   ⚠ ไอคอนเป็น SVG ทั้งหมด · ธีมเด็ก 5 ขวบ: สดใส ยิ้มแย้ม · พลุไม่มีเสียงระเบิด */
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

  /* 🎅 หมวกซานต้าบนนกฮูก (แถบบน + หน้าเลือกเด็ก + หน้าทำโจทย์) */
  const HAT = '<svg viewBox="0 0 40 34" aria-hidden="true">'
    + '<path d="M6 26 Q8 8 24 6 Q32 6 35 14 L30 16 Q26 12 22 13 Q14 15 14 26 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<rect x="3" y="23" width="26" height="7" rx="3.5" fill="#ffffff" stroke="#d8dee6" stroke-width="1.2"/>'
    + '<circle cx="34" cy="15" r="4.4" fill="#ffffff" stroke="#d8dee6" stroke-width="1.2"/></svg>';

  /* 💡 สายไฟประดับขอบบนจอ — หลอดสีสลับ วิบวับทีละจังหวะ (ไม่กะพริบรัว) */
  const LIGHTS = (()=>{
    const C = ['#ff5a5a', '#ffd23f', '#5ad1ff', '#7ee36b', '#ff8fd8'];
    let s = '<svg viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M0 6 Q50 26 100 6 T200 6 T300 6 T400 6 T500 6 T600 6 T700 6 T800 6 T900 6 T1000 6 T1100 6 T1200 6" fill="none" stroke="#2f6e45" stroke-width="2.4"/>';
    for(let i = 0; i < 24; i++){
      const x = 25 + i * 50, y = 6 + (i % 2 ? 6 : 15);
      s += '<g class="fxm-bulb fxm-b' + (i % 3) + '"><rect x="' + (x - 3) + '" y="' + (y - 4) + '" width="6" height="5" rx="1" fill="#556"/>'
        + '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="5.5" ry="8" fill="' + C[i % C.length] + '"/></g>';
    }
    return s + '</svg>';
  })();

  /* 🏔️ พื้นหิมะล่างจอ (หน้าเลือกเด็ก) + ต้นคริสต์มาส + ตุ๊กตาหิมะ + กล่องของขวัญ */
  const TREE = '<svg viewBox="0 0 100 130" aria-hidden="true">'
    + '<rect x="44" y="108" width="12" height="16" rx="2" fill="#8d5a3a"/>'
    + '<path d="M50 8 L74 46 H62 L82 78 H68 L90 110 H10 L32 78 H18 L38 46 H26 Z" fill="#2f9e5b" stroke="#1f6e45" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M14 106 Q50 116 86 106 M24 74 Q50 82 76 74 M32 42 Q50 48 68 42" fill="none" stroke="#f6fbff" stroke-width="5" stroke-linecap="round"/>'
    + [[38, 92, '#e23d3a'], [62, 88, '#4aa3df'], [50, 62, '#f4c542'], [42, 36, '#ff8fd8'], [66, 60, '#7ee36b'], [30, 64, '#f4c542']].map(([x, y, c], i) =>
        '<circle class="fxm-orn fxm-b' + (i % 3) + '" cx="' + x + '" cy="' + y + '" r="5" fill="' + c + '"/>').join('')
    + '<path d="M50 0 l3.4 7 7.6.6-5.8 5 1.8 7.4-7-4-7 4 1.8-7.4-5.8-5 7.6-.6Z" fill="#ffd23f" stroke="#e0a020" stroke-width="1.2" class="fxm-star"/></svg>';
  const SNOWMAN = '<svg viewBox="0 0 80 100" aria-hidden="true">'
    + '<circle cx="40" cy="74" r="22" fill="#f6fbff" stroke="#aac4dc" stroke-width="2.4"/><circle cx="40" cy="40" r="16" fill="#f6fbff" stroke="#aac4dc" stroke-width="2.4"/>'
    + '<rect x="24" y="22" width="32" height="5" rx="2" fill="#2f2f38"/><rect x="29" y="4" width="22" height="20" rx="3" fill="#2f2f38"/><rect x="29" y="16" width="22" height="4" fill="#e23d3a"/>'
    + '<circle cx="34" cy="38" r="2.4" fill="#2f2f38"/><circle cx="46" cy="38" r="2.4" fill="#2f2f38"/><path d="M40 42 L54 45 L40 46.4 Z" fill="#ff8a2a"/>'
    + '<path d="M33 49 Q40 53 47 49" stroke="#2f2f38" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M24 56 Q40 64 56 56 L56 62 Q40 70 24 62 Z" fill="#e23d3a"/><path d="M48 62 L52 76 L45 76 Z" fill="#e23d3a"/>'
    + '<path d="M18 66 L4 54 M62 66 L76 54" stroke="#8d5a3a" stroke-width="3" stroke-linecap="round"/>'
    + '<circle cx="40" cy="70" r="2.6" fill="#2f2f38"/><circle cx="40" cy="80" r="2.6" fill="#2f2f38"/></svg>';
  const GIFTS = '<svg viewBox="0 0 90 50" aria-hidden="true">'
    + '<rect x="4" y="18" width="34" height="30" rx="3" fill="#e23d3a"/><rect x="18" y="18" width="6" height="30" fill="#f4c542"/><path d="M21 18 Q10 6 8 13 Q9 18 21 18 Q33 18 34 13 Q32 6 21 18Z" fill="#f4c542"/>'
    + '<rect x="44" y="28" width="26" height="20" rx="3" fill="#4aa3df"/><rect x="54" y="28" width="6" height="20" fill="#ffffff"/>'
    + '<rect x="70" y="34" width="16" height="14" rx="2" fill="#7ee36b"/><rect x="76" y="34" width="4" height="14" fill="#e23d3a"/></svg>';
  const GROUND = '<svg viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">'
    + '<path d="M0 60 Q150 20 320 52 T660 46 T980 40 T1200 50 V160 H0 Z" fill="#e7f1fa"/>'
    + '<path d="M0 92 Q200 62 420 88 T820 82 T1200 86 V160 H0 Z" fill="#f6fbff"/>'
    + '<path d="M0 92 Q200 62 420 88 T820 82 T1200 86" fill="none" stroke="#d2e4f2" stroke-width="3"/></svg>';

  /* 🎆 พลุบนฟ้า (ช่วงปีใหม่ · หน้าเลือกเด็ก) — ดอกไม้ไฟ SVG บานแล้วจาง วนต่างจังหวะกัน */
  const BURST = (c1, c2) => '<svg viewBox="0 0 100 100" aria-hidden="true">'
    + Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6;
        return '<path d="M50 50 L' + (50 + Math.cos(a) * 44).toFixed(1) + ' ' + (50 + Math.sin(a) * 44).toFixed(1) + '" stroke="' + (i % 2 ? c1 : c2) + '" stroke-width="4" stroke-linecap="round"/>'
          + '<circle cx="' + (50 + Math.cos(a) * 46).toFixed(1) + '" cy="' + (50 + Math.sin(a) * 46).toFixed(1) + '" r="3.4" fill="' + (i % 2 ? c2 : c1) + '"/>'; }).join('')
    + '<circle cx="50" cy="50" r="7" fill="#fff6c8"/></svg>';

  /* ⏳ ป้ายนับถอยหลัง — เลื่อนซานต้า + กวางลากป้ายข้ามฟ้า */
  const TEASER = d => '<svg viewBox="0 0 260 150" aria-hidden="true">'
    + '<g class="fxm-tz-deer"><rect x="196" y="40" width="30" height="16" rx="7" fill="#9a6a42"/><rect x="198" y="54" width="4" height="12" fill="#7a4f30"/><rect x="220" y="54" width="4" height="12" fill="#7a4f30"/>'
    + '<rect x="222" y="26" width="8" height="18" rx="3" fill="#9a6a42"/><rect x="224" y="20" width="18" height="12" rx="5" fill="#9a6a42"/><circle cx="243" cy="26" r="3.6" fill="#ff3b3b"/>'
    + '<path d="M228 20 L224 10 M226 14 L220 12 M236 20 L238 10 M237 14 L243 12" stroke="#c9a26b" stroke-width="2.4" stroke-linecap="round"/></g>'
    + '<path d="M152 56 L198 48" stroke="#c9a26b" stroke-width="2"/>'
    + '<g><path d="M92 40 H110 V54 H150 Q158 54 158 46 Q166 46 164 58 Q160 70 148 70 H96 Q90 70 90 62 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2"/>'
    + '<path d="M88 78 H152 Q164 78 160 68" stroke="#f4c542" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
    + '<circle cx="118" cy="36" r="9" fill="#ffe1c2"/><path d="M108 30 Q112 16 126 18 Q132 20 132 28 Z" fill="#e23d3a"/><rect x="107" y="28" width="22" height="5" rx="2.5" fill="#fff"/>'
    + '<path d="M110 40 Q118 52 126 40" fill="#fff"/><ellipse cx="102" cy="40" rx="8" ry="10" fill="#a8774a"/></g>'
    + '<path d="M60 54 L92 50 M60 96 L92 64" stroke="#d9c8a0" stroke-width="2"/>'
    + '<rect x="4" y="48" width="96" height="56" rx="12" fill="#c62f2b" stroke="#f4c542" stroke-width="3.4"/>'
    + '<rect x="10" y="54" width="84" height="44" rx="8" fill="#e23d3a"/>'
    + '<text class="fxm-tz-d" x="52" y="75" text-anchor="middle">' + (d === 1 ? 'พรุ่งนี้แล้ว!' : 'อีก ' + d + ' วัน!') + '</text>'
    + '<text class="fxm-tz-w" x="52" y="92" text-anchor="middle">คริสต์มาสกำลังมา</text></svg>';

  function stick(sel, cls, svg){
    document.querySelectorAll(sel).forEach(host=>{
      if(host.querySelector(':scope > .' + cls)) return;
      const s = document.createElement('span');
      s.className = 'fd ' + cls; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = svg;
      host.appendChild(s);
    });
  }

  window.OwlAppFest.register({
    id: 'xmas',
    night: NY,
    day: !NY,
    teaser(layer, days){
      if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:')
        window.__festTeaser = (host, d) => { host.innerHTML = TEASER(Math.max(1, d | 0)); };
      const wrap = document.createElement('span'); wrap.className = 'fxm-tz-fly';
      const inner = document.createElement('span'); inner.className = 'fxm-tz-in';
      inner.innerHTML = TEASER(Math.max(1, days | 0));
      wrap.appendChild(inner); layer.appendChild(wrap);
    },
    /* ❄️ หิมะตกแทนลูกโป่ง/ดาวทั้งกลางวันและกลางคืน — ใกล้ = ใหญ่ ตกเร็ว · ไกล = เล็ก ตกช้า โปร่งกว่า */
    floater(){
      const near = Math.random();
      const flake = near > .35;
      return {html: flake ? FLAKE((.55 + near * .45).toFixed(2)) : DOT, cls:'fxm-flake',
              size: Math.round(flake ? 10 + near * 20 : 5 + near * 6), dur: 9 + (1 - near) * 8 + Math.random() * 3,
              vars: {'--dx': ((Math.random() - .5) * 16).toFixed(1) + 'vw', '--sw': (2.2 + Math.random() * 1.6).toFixed(2) + 's'}};
    },
    decor(layer){
      /* ลูกโป่ง/ดาวที่เกิดก่อนไฟล์นี้โหลดเสร็จ ⇒ เก็บทิ้ง (หิมะมาแทน) */
      document.querySelectorAll('#bg-decor .bg-floater:not(.fxm-flake)').forEach(el => el.remove());
      layer.innerHTML = '<span class="fxm-lights">' + LIGHTS + '</span>'
        + '<span class="fxm-ground">' + GROUND + '</span>'
        + '<span class="fxm-tree">' + TREE + '</span>'
        + '<span class="fxm-snowman">' + SNOWMAN + '</span>'
        + '<span class="fxm-gifts">' + GIFTS + '</span>'
        + (NY ? [['#ff5a5a', '#ffd23f', 12, 18, 0], ['#5ad1ff', '#ffffff', 70, 12, 1.3], ['#7ee36b', '#ff8fd8', 40, 26, 2.4], ['#ffd23f', '#ff8fd8', 86, 30, 3.1]]
            .map(([a, b, x, y, dl]) => '<span class="fxm-fw" style="left:' + x + 'vw;top:' + y + 'vh;animation-delay:' + dl + 's">' + BURST(a, b) + '</span>').join('')
            + '<span class="fxm-ny"><b>สวัสดีปีใหม่</b><i>' + (NEWYEAR + 543) + '</i></span>' : '');
      /* 💡 สายไฟห้อยใต้แถบบนจริง — แถบบนเป็น sticky และขึ้น 2 แถวบนจอแคบ (สูง ~115px)
         ค่าคงที่ 68px ทำให้สายไฟถูกแถบบังหมดบนมือถือ (เจอจากภาพจริง) ⇒ วัดความสูงจริงทุกครั้งที่จอเปลี่ยนขนาด */
      const hang = () => {
        const L = layer.querySelector('.fxm-lights'), hd = document.querySelector('.app-header');
        if(L && hd) L.style.top = Math.max(0, Math.round(hd.getBoundingClientRect().bottom) - 2) + 'px';
      };
      hang();
      if(!hangOn){ hangOn = true; window.addEventListener('resize', () => requestAnimationFrame(hang)); }
      stick('.brand', 'fd-xmhat', HAT);
      stick('#child-select-view .cs-mascot', 'fd-xmhat', HAT);
      stick('#home-view .hero-mascot', 'fd-xmhat', HAT);
    },
  });
})();
