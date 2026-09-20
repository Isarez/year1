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

  window.OwlFestival = {
    list: FESTIVALS.map(f => Object.assign({}, f)),
    today, info, inRange: (id, date) => { const f = info(id); if(!f) return false;
      const d = date || new Date(); return inRange(f, (d.getMonth()+1)*100 + d.getDate()); },
  };
})();
