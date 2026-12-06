/* ================= 🎉 ปฏิทินเทศกาล (ข้อ 58 ของ QUEST-DESIGN.md) =================
   ไฟล์เล็กที่สุดของระบบเทศกาล — บอกแค่ว่า "วันนี้เป็นเทศกาลอะไร" และไฟล์ของเทศกาลนั้นอยู่ไหน
   ⚠ ไม่มีเนื้อหาเทศกาลอยู่ที่นี่เลย (แสง/ของประดับ/ของขาย อยู่ใน js/events/<id>.js)
   ⚠ วางไว้ใน js/shared/ เพราะหน้าหลักจะใช้ต่อในอนาคต (ธีมพื้นหลัง · ผู้ใช้สั่งไว้ Q4) — ตอนนี้โหมดบ้านใช้คนเดียว
   ⚠ หน้าครูไม่โหลดไฟล์นี้

   🔒 กติกา
   - ช่วงวันเป็น 'MM-DD' วนทุกปี · ข้ามปีได้ (from > to เช่น 12-20 → 01-05)
   - 🌕 **เทศกาลตามปฏิทินจันทรคติ (ลอยกระทง · ตรุษจีน ฯลฯ) วันไม่ตรงกันทุกปี** ⇒ ใช้ `dates:{<ปี ค.ศ.>:['MM-DD','MM-DD']}`
     แทน from/to — **ปีที่ไม่ได้ใส่ไว้ = ไม่เปิดเทศกาลนั้นเลย** (ไม่วนซ้ำวันเดิมให้ผิดวันจริง)
     ⇒ ปีหน้าต้องมาเติมปีใหม่เอง (ผู้ใช้สั่ง 2026-10-25: "ปีหน้าหรือปีอื่นๆ อาจจะตั้งใหม่อีกที")
     · ปีของช่วงที่ข้ามปีนับจาก **ปีของวันเริ่ม**
   - **ห้ามให้ช่วงวันทับกัน** — เทศกาลก่อนต้องปิดก่อนเทศกาลใหม่เปิด (ผู้ใช้สั่ง Q12 · มีเทสไล่ทุกคู่)
   - เพิ่มเทศกาลใหม่ = เติม 1 บรรทัดที่นี่ + สร้างไฟล์ js/events/<id>.js
   - บังคับเทศกาลเพื่อเทสได้ **เฉพาะ localhost** (`?fest=<id>` หรือ `?fest=none`) — production อ่านแค่วันที่เครื่อง */
(function(){
  const FESTIVALS = [
    /* 🎃 ผู้ใช้กำหนดช่วงวัน 2026-09-18 */
    {id:'halloween', from:'10-01', to:'11-02', name:'ฮาโลวีน',
     teaser:7,                                   /* โชว์ตัวนับถอยหลังบนธีมหลักกี่วันก่อนเริ่ม (0/ไม่ใส่ = ไม่โชว์) */
     file:'js/events/halloween.js',              /* โหมดบ้าน (โหลดตอนเข้าเมือง) */
     app:'js/events/halloween-app.js',           /* ธีมหน้าหลักทั้งแอป (โหลดตอนเปิดแอป) */
     css:'css/events/halloween.css'},
    /* 🪷 ลอยกระทง — ผู้ใช้กำหนดช่วงวัน 2026-10-25 (เฉพาะปี 2569) · ปีอื่นยังไม่ตั้ง = ไม่เปิด */
    {id:'loykrathong', dates:{2026:['11-22', '11-28']}, name:'ลอยกระทง',
     teaser:7,
     file:'js/events/loykrathong.js',
     app:'js/events/loykrathong-app.js',
     css:'css/events/loykrathong.css'},
    /* 🎄 คริสต์มาส + ปีใหม่ — ผู้ใช้กำหนด 2026-11-30: เทศกาลเดียว 16 ธ.ค. – 31 ม.ค. (ข้ามปี · วนทุกปี)
       แบ่ง 3 ช่วง (`phases`) — ไฟล์เทศกาลถาม `OwlFestival.phase()` เอง แกนหลักไม่รู้จักช่วงเลย
         xmas   16–26 ธ.ค.  คริสต์มาส · กลางวัน · หิมะตก
         ny     27 ธ.ค.–5 ม.ค. ปีใหม่ · กลางคืน · พลุในเมือง
         winter 6–31 ม.ค.   หน้าหนาว · กลางวัน · หิมะตก */
    {id:'xmas', from:'12-16', to:'01-31', name:'คริสต์มาสและปีใหม่',
     teaser:7,
     phases:[{id:'xmas', from:'12-16', to:'12-26'}, {id:'ny', from:'12-27', to:'01-05'}, {id:'winter', from:'01-06', to:'01-31'}],
     file:'js/events/xmas.js',
     more:['js/events/xmas-play.js'],         /* หน้าจอ/กติกากิจกรรมคริสต์มาส (โหลดต่อหลังไฟล์หลัก) */
     app:'js/events/xmas-app.js',
     css:'css/events/xmas.css'},
  ];

  const md = s => { const p = String(s).split('-'); return (+p[0])*100 + (+p[1]); };
  const DAY = 86400000;
  const dayNo = (y, mo, d) => Math.round(new Date(y, mo - 1, d).getTime() / DAY);
  const dayOf = d => Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY);
  /* ช่วงวันจริง (เป็นเลขวัน) ของเทศกาลนี้ที่ "เริ่มในปี y" — ไม่มีในปีนั้น = null
     🌕 `dates` = ระบุรายปี (ลอยกระทง) · ไม่มี `dates` = from/to วนทุกปี (ฮาโลวีน) */
  function spanOf(f, y){
    const r = f.dates ? f.dates[y] : (f.from && f.to ? [f.from, f.to] : null);
    if(!r || !r[0] || !r[1]) return null;
    const [fm, fd] = String(r[0]).split('-').map(Number), [tm, td] = String(r[1]).split('-').map(Number);
    const cross = md(r[0]) > md(r[1]);
    return {y, from: r[0], to: r[1], a: dayNo(y, fm, fd), b: dayNo(cross ? y + 1 : y, tm, td)};
  }
  function hitSpan(f, d){
    const t = dayOf(d), y = d.getFullYear();
    for(const yy of [y - 1, y]){ const s = spanOf(f, yy); if(s && t >= s.a && t <= s.b) return s; }
    return null;
  }
  /* ⚠ ชื่อเดิม `inRange(f, m)` รับแค่เดือน-วัน — เทศกาลรายปีต้องรู้ปีด้วย ⇒ รับ Date แทน */
  const inRange = (f, d) => !!hitSpan(f, d);
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  function forced(){
    if(!DEV) return undefined;
    try{
      const q = new URLSearchParams(location.search).get('fest');
      /* 🧪 เบราว์เซอร์อัตโนมัติ (ชุดเทส) บนเครื่อง = **ไม่มีเทศกาล** ถ้าไม่สั่ง `?fest=` ตรงๆ
         ไม่งั้นชุดเทสเดิมทั้งหมดจะแดงเฉพาะช่วงเทศกาล (กลางคืน · ของประดับบล็อกช่อง · ร้านมีของเพิ่ม) */
      if(q == null) return navigator.webdriver ? null : undefined;
      if(q === 'none' || q === '') return null;
      /* ⏳ สั่งดูช่วงนับถอยหลัง = "ยังไม่ใช่เทศกาล" เสมอ — ไม่งั้นเทสนับถอยหลังพังเองทุกครั้งที่วันจริงอยู่ในเทศกาล */
      if(q === 'soon' || q.indexOf('soon:') === 0) return null;
      return FESTIVALS.some(f => f.id === q) ? q : undefined;
    }catch(e){ return undefined; }
  }
  function today(date){
    if(!date){ const f = forced(); if(f !== undefined) return f; }
    const d = date || new Date();
    const hit = FESTIVALS.filter(f => inRange(f, d))[0];
    return hit ? hit.id : null;
  }
  /* ข้อมูลของเทศกาล + `from`/`to` ของ "รอบที่เกี่ยวกับวันนี้" (กำลังเปิด → ไม่งั้นรอบถัดไป → ไม่งั้นรอบล่าสุด)
     ⇒ หน้าจอที่บอกช่วงวัน (popup ต้อนรับ) ใช้ได้กับทั้งเทศกาลวนทุกปีและเทศกาลรายปี */
  function info(id, date){
    const f = FESTIVALS.filter(v => v.id === id)[0];
    if(!f) return null;
    const out = Object.assign({}, f);
    const s = occurrence(f, date || new Date());
    if(s){ out.from = s.from; out.to = s.to; out.year = s.y; }
    return out;
  }
  function occurrence(f, d){
    const now = hitSpan(f, d); if(now) return now;
    const t = dayOf(d), y = d.getFullYear();
    let next = null, last = null;
    for(let yy = y - 1; yy <= y + 2; yy++){
      const s = spanOf(f, yy); if(!s) continue;
      if(s.a > t && (!next || s.a < next.a)) next = s;
      if(s.b < t && (!last || s.b > last.b)) last = s;
    }
    if(next || last || !f.dates) return next || last;
    /* รายปีที่ไม่มีรอบใกล้ๆ เลย = ใช้รอบล่าสุดที่ตั้งไว้ */
    const ys = Object.keys(f.dates).map(Number).sort((a, b) => b - a);
    return ys.length ? spanOf(f, ys[0]) : null;
  }

  /* ================= ⏳ ช่วง "ใกล้ถึงเทศกาล" (ตัวนับถอยหลังบนธีมหลัก) =================
     คืน {id, days} เมื่อเหลืออีกไม่เกิน `teaser` วันจะถึงวันเริ่มเทศกาล · ไม่เข้าเงื่อนไข = null
     🔒 **ยังไม่ใช่เทศกาล** — ธีมหลักต้องเหมือนเดิมทุกอย่าง ตัวนับเป็นของประดับชิ้นเดียวที่เพิ่มเข้ามา
     🔒 อยู่ในเทศกาลแล้ว = ไม่มีตัวนับ (ของจริงมาแล้ว) */
  /* อีกกี่วันถึงวันเริ่มรอบถัดไป · เทศกาลรายปีที่ยังไม่ได้ตั้งปีถัดไป = Infinity (ไม่มีตัวนับ) */
  function daysTo(f, d){
    const t = dayOf(d), y = d.getFullYear();
    let best = Infinity;
    for(let yy = y; yy <= y + 1; yy++){
      const s = spanOf(f, yy);
      if(s && s.a >= t) best = Math.min(best, s.a - t);
    }
    return best;
  }
  /* 🧪 บังคับช่วงนับถอยหลังเพื่อเทส (localhost เท่านั้น): `?fest=soon` = เทศกาลถัดไป
     · `?fest=soon:<id>` = เจาะจงเทศกาล · คืน undefined = ไม่ได้บังคับ ให้คิดจากวันจริง */
  function forcedSoon(){
    if(!DEV) return undefined;
    try{
      const q = new URLSearchParams(location.search).get('fest');
      if(q == null) return navigator.webdriver ? null : undefined;   /* ชุดเทสเดิม = ไม่มีอะไรโผล่ */
      if(q === 'soon') return FESTIVALS[0] ? {id: FESTIVALS[0].id, days: FESTIVALS[0].teaser | 0} : null;
      if(q.indexOf('soon:') === 0){
        const f = info(q.slice(5));
        return f ? {id: f.id, days: Math.max(1, f.teaser | 0)} : null;
      }
      return null;                                                   /* สั่งเทศกาลอื่น/none = ไม่มีตัวนับ */
    }catch(e){ return undefined; }
  }
  function soon(date){
    if(!date){ const f = forcedSoon(); if(f !== undefined) return f; }
    const d = date || new Date();
    if(today(date)) return null;                     /* อยู่ในเทศกาลแล้ว */
    if(FESTIVALS.some(f => inRange(f, d))) return null;
    let best = null;
    FESTIVALS.forEach(f=>{
      const t = f.teaser | 0; if(t < 1) return;
      const n = daysTo(f, d);
      if(n >= 1 && n <= t && (!best || n < best.days)) best = {id: f.id, days: n};
    });
    return best;
  }

  /* ================= 🗓️ ช่วงย่อยภายในเทศกาล (`phases`) =================
     เทศกาลยาวที่หน้าตาเปลี่ยนกลางทาง (คริสต์มาส → ปีใหม่ → หน้าหนาว) — คืน id ของช่วง หรือ null
     🔑 ทั่วไป: แกนหลักไม่รู้จักชื่อช่วงเลย ไฟล์เทศกาลถามเองแล้วตัดสินหน้าตา
     🧪 บังคับช่วงเพื่อเทสได้ **เฉพาะ localhost** (`?phase=<id>`) แบบเดียวกับ `?fest=` */
  function forcedPhase(f){
    if(!DEV) return undefined;
    try{
      const q = new URLSearchParams(location.search).get('phase');
      if(q && (f.phases || []).some(p => p.id === q)) return q;
    }catch(e){}
    return undefined;
  }
  function phase(id, date){
    const f = FESTIVALS.filter(v => v.id === (id || today(date)))[0];
    if(!f || !Array.isArray(f.phases) || !f.phases.length) return null;
    if(!date){ const q = forcedPhase(f); if(q !== undefined) return q; }
    const d = date || new Date();
    for(const p of f.phases){ if(inRange(p, d)) return p.id; }
    return f.phases[0].id;            /* นอกทุกช่วง (เช่นบังคับเทศกาลเพื่อเทส) = ช่วงแรก */
  }

  /* 🏷️ ป้ายประจำเทศกาล (SVG) — ของเทศกาลในร้านต้องติดป้าย **ของเทศกาลตัวเอง** แม้เทศกาลนั้นจะไม่ได้เปิดอยู่
     (ผู้ใช้แจ้ง 2026-12-06: ของฮาโลวีน/ลอยกระทงที่เด็กมีแล้วขึ้นป้ายคริสต์มาสหมด เพราะเดิมร้านหยิบป้ายจาก "เทศกาลที่เปิดอยู่"
      ซึ่งอยู่ในไฟล์เทศกาลที่โหลดเฉพาะตอนเทศกาลนั้นเปิด) ⇒ เก็บป้ายทุกเทศกาลไว้ที่ปฏิทินกลาง (โหลดเสมอ)
     ⚠ ภาพชุดเดียวกับ `badge` ในไฟล์ `js/events/<id>.js` — แก้ป้ายที่ไหนให้แก้ทั้ง 2 ที่ (เทส FS34 เทียบให้) */
  const BADGES = {"halloween": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><ellipse cx=\"32\" cy=\"38\" rx=\"26\" ry=\"21\" fill=\"#f08a24\" stroke=\"#b85d14\" stroke-width=\"3\"/><path d=\"M22 22c-4 10-4 22 0 32M42 22c4 10 4 22 0 32\" stroke=\"#c4661a\" stroke-width=\"2.6\" fill=\"none\"/><path d=\"M32 17v-9\" stroke=\"#4d7a33\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M18 34l5-7 5 7zM36 34l5-7 5 7z\" fill=\"#ffe07a\"/><path d=\"M20 44q12 9 24 0\" stroke=\"#ffe07a\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/></svg>", "loykrathong": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M27 32 L25.4 17 M37 32 L38.6 17\" stroke=\"#b5523b\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"25.4\" cy=\"16.6\" r=\"1.8\" fill=\"#ff6a3d\"/><circle cx=\"38.6\" cy=\"16.6\" r=\"1.8\" fill=\"#ff6a3d\"/><rect x=\"29.4\" y=\"18\" width=\"5.2\" height=\"15\" rx=\"1.8\" fill=\"#fffaf0\" stroke=\"#d9cbb0\" stroke-width=\"1\"/><path d=\"M32 7 Q35.8 12 32 16 Q28.2 12 32 7 Z\" fill=\"#ffc53d\" stroke=\"#f08a24\" stroke-width=\"1.1\"/><path d=\"M8 41 L11.6 30 L15.2 41 L18.8 28 L22.4 41 L26 27 L29.6 41 L32 26 L34.4 41 L38 27 L41.6 41 L45.2 28 L48.8 41 L52.4 30 L56 41 Z\" fill=\"#86c95e\" stroke=\"#4f8a35\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M5 41 H59 Q57 53 46 55 H18 Q7 53 5 41 Z\" fill=\"#7cb84f\" stroke=\"#4f8a35\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><circle cx=\"16\" cy=\"40\" r=\"4.4\" fill=\"#ff8fb8\" stroke=\"#d9608a\" stroke-width=\"1\"/><circle cx=\"16\" cy=\"40\" r=\"1.6\" fill=\"#ffd34d\"/><circle cx=\"25\" cy=\"40\" r=\"4.4\" fill=\"#ff8fb8\" stroke=\"#d9608a\" stroke-width=\"1\"/><circle cx=\"25\" cy=\"40\" r=\"1.6\" fill=\"#ffd34d\"/><circle cx=\"39\" cy=\"40\" r=\"4.4\" fill=\"#ff8fb8\" stroke=\"#d9608a\" stroke-width=\"1\"/><circle cx=\"39\" cy=\"40\" r=\"1.6\" fill=\"#ffd34d\"/><circle cx=\"48\" cy=\"40\" r=\"4.4\" fill=\"#ff8fb8\" stroke=\"#d9608a\" stroke-width=\"1\"/><circle cx=\"48\" cy=\"40\" r=\"1.6\" fill=\"#ffd34d\"/></svg>", "xmas": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M32 6 L46 24 H39 L50 38 H42 L54 52 H10 L22 38 H14 L25 24 H18 Z\" fill=\"#2f9e5b\" stroke=\"#1f6e45\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M15 50 H49 M20 37 H44 M25 23 H39\" stroke=\"#f6fbff\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"28\" y=\"52\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#8d5a3a\"/><circle cx=\"25\" cy=\"44\" r=\"2.8\" fill=\"#e23d3a\"/><circle cx=\"38\" cy=\"31\" r=\"2.8\" fill=\"#f4c542\"/><circle cx=\"40\" cy=\"46\" r=\"2.8\" fill=\"#4aa3df\"/><circle cx=\"28\" cy=\"31\" r=\"2.4\" fill=\"#ff8fd8\"/><path d=\"M32 1 L34 6 L39 6 L35 9 L36.6 14 L32 11 L27.4 14 L29 9 L25 6 L30 6 Z\" fill=\"#ffd23f\" stroke=\"#e0a020\" stroke-width=\"1\"/></svg>"};
  window.OwlFestival = {
    list: FESTIVALS.map(f => Object.assign({}, f)),
    today, info, soon, daysTo, phase,
    badge: id => BADGES[id] || '',
    name:  id => { const f = FESTIVALS.filter(v => v.id === id)[0]; return f ? f.name : ''; },
    inRange: (id, date) => { const f = FESTIVALS.filter(v => v.id === id)[0]; if(!f) return false;
      return inRange(f, date || new Date()); },
  };
})();
