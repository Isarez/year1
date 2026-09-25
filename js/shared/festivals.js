/* ================= 🎉 ปฏิทินเทศกาล (ข้อ 58 ของ QUEST-DESIGN.md) =================
   ไฟล์เล็กที่สุดของระบบเทศกาล — บอกแค่ว่า "วันนี้เป็นเทศกาลอะไร" และไฟล์ของเทศกาลนั้นอยู่ไหน
   ⚠ ไม่มีเนื้อหาเทศกาลอยู่ที่นี่เลย (แสง/ของประดับ/ของขาย อยู่ใน js/events/<id>.js)
   ⚠ วางไว้ใน js/shared/ เพราะหน้าหลักจะใช้ต่อในอนาคต (ธีมพื้นหลัง · ผู้ใช้สั่งไว้ Q4) — ตอนนี้โหมดบ้านใช้คนเดียว
   ⚠ หน้าครูไม่โหลดไฟล์นี้

   🔒 กติกา
   - ช่วงวันเป็น 'MM-DD' วนทุกปี · ข้ามปีได้ (from > to เช่น 12-20 → 01-05)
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
  ];

  const md = s => { const p = String(s).split('-'); return (+p[0])*100 + (+p[1]); };
  function inRange(f, m){
    const a = md(f.from), b = md(f.to);
    return a <= b ? (m >= a && m <= b) : (m >= a || m <= b);   /* ข้ามปี */
  }
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  function forced(){
    if(!DEV) return undefined;
    try{
      const q = new URLSearchParams(location.search).get('fest');
      /* 🧪 เบราว์เซอร์อัตโนมัติ (ชุดเทส) บนเครื่อง = **ไม่มีเทศกาล** ถ้าไม่สั่ง `?fest=` ตรงๆ
         ไม่งั้นชุดเทสเดิมทั้งหมดจะแดงเฉพาะช่วงเทศกาล (กลางคืน · ของประดับบล็อกช่อง · ร้านมีของเพิ่ม) */
      if(q == null) return navigator.webdriver ? null : undefined;
      if(q === 'none' || q === '') return null;
      return FESTIVALS.some(f => f.id === q) ? q : undefined;
    }catch(e){ return undefined; }
  }
  function today(date){
    if(!date){ const f = forced(); if(f !== undefined) return f; }
    const d = date || new Date();
    const m = (d.getMonth() + 1) * 100 + d.getDate();
    const hit = FESTIVALS.filter(f => inRange(f, m))[0];
    return hit ? hit.id : null;
  }
  const info = id => FESTIVALS.filter(f => f.id === id)[0] || null;

  /* ================= ⏳ ช่วง "ใกล้ถึงเทศกาล" (ตัวนับถอยหลังบนธีมหลัก) =================
     คืน {id, days} เมื่อเหลืออีกไม่เกิน `teaser` วันจะถึงวันเริ่มเทศกาล · ไม่เข้าเงื่อนไข = null
     🔒 **ยังไม่ใช่เทศกาล** — ธีมหลักต้องเหมือนเดิมทุกอย่าง ตัวนับเป็นของประดับชิ้นเดียวที่เพิ่มเข้ามา
     🔒 อยู่ในเทศกาลแล้ว = ไม่มีตัวนับ (ของจริงมาแล้ว) */
  function daysTo(f, d){
    const p = String(f.from).split('-'), mo = +p[0], da = +p[1];
    const base = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    let t = new Date(d.getFullYear(), mo - 1, da);
    if(t < base) t = new Date(d.getFullYear() + 1, mo - 1, da);
    return Math.round((t - base) / 86400000);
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
    const m = (d.getMonth() + 1) * 100 + d.getDate();
    if(FESTIVALS.some(f => inRange(f, m))) return null;
    let best = null;
    FESTIVALS.forEach(f=>{
      const t = f.teaser | 0; if(t < 1) return;
      const n = daysTo(f, d);
      if(n >= 1 && n <= t && (!best || n < best.days)) best = {id: f.id, days: n};
    });
    return best;
  }

  window.OwlFestival = {
    list: FESTIVALS.map(f => Object.assign({}, f)),
    today, info, soon, daysTo,
    inRange: (id, date) => { const f = info(id); if(!f) return false;
      const d = date || new Date(); return inRange(f, (d.getMonth()+1)*100 + d.getDate()); },
  };
})();
