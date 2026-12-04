/* ================= 🎉 ตัวกลางระบบเทศกาลของโหมดบ้าน (ข้อ 58 ของ QUEST-DESIGN.md) =================
   แกนหลักทุกจุดคุยกับเทศกาลผ่าน `window.HouseEvent` ตัวเดียว — **ห้าม `if(id==='halloween')` ในแกนหลัก**

   หลักแบ่งไฟล์ (58.2): "เด็กเป็นเจ้าของสิ่งนี้ได้ไหม"
   - ได้ (ของตกแต่ง · ชุดแต่งตัว · สัตว์ · สีขน · ปลอกคอ · เมล็ด · ปลา) → อยู่ไฟล์หลักถาวร ติดป้าย `ev:'<id>'`
     ขาย/โผล่ในโลกเฉพาะตอนเทศกาลนั้นเปิด (`HouseEvent.shows(ev, ...)`)
   - ไม่ได้ (แสง · ของประดับ · ชุดชาวบ้าน · เพลง · เควสต์) → อยู่ js/events/<id>.js อย่างเดียว

   🔒 ทางถอย (กติกาเหล็กข้อ 1)
   - ปฏิทินไม่มี / ไฟล์เทศกาลโหลดไม่ได้ / ช้าเกิน 3 วิ / register ผิด id ⇒ `id = null` = เมืองปกติทุกอย่าง
   - `load()` **resolve เสมอ ห้าม reject** — ถูกเรียกกลางสายโหลดของโหมดบ้าน reject แล้วเด็กเข้าเมืองไม่ได้
   - เรียกฟังก์ชันในไฟล์เทศกาลผ่าน `call()` เท่านั้น (ห่อ try/catch) — บั๊กในไฟล์เทศกาลต้องไม่ล้มเมือง
   - ตัดสินเทศกาลครั้งเดียวตอนโหลดชุดบ้าน ไม่เปลี่ยนกลางเกม (ไม่ต้อง rebuild ฉาก) */
(function(){
  const LOAD_TIMEOUT = 3000;
  let want = null;        /* ปฏิทินบอกว่าวันนี้ควรเป็นเทศกาลอะไร */
  let spec = null;        /* ของที่ไฟล์เทศกาล register มาจริง */
  let kit = null;         /* ชุดเครื่องมือ 3D ที่ house.js ส่งมาให้ (box/sphere/cyl/…) */
  let loadP = null;

  function load(ver){
    if(loadP) return loadP;
    const cal = window.OwlFestival;
    want = cal ? cal.today() : null;
    const f = want && cal.info(want);
    if(!f || !f.file){ want = null; return (loadP = Promise.resolve(null)); }
    /* โหลดสคริปต์ 1 ไฟล์ — resolve เสมอ (สำเร็จ/พัง/ช้าเกิน) ห้าม reject */
    const one = src => new Promise(res => {
      let done = false;
      const fin = () => { if(!done){ done = true; res(); } };
      const s = document.createElement('script');
      s.src = src + (ver || '');
      s.onload = fin; s.onerror = fin;
      setTimeout(fin, LOAD_TIMEOUT);
      document.head.appendChild(s);
    });
    /* 📎 `more:[…]` = ไฟล์คู่ของเทศกาล (เช่น หน้าจอกิจกรรม) โหลดต่อหลังไฟล์หลัก register แล้ว (ข้อ 60)
       ไฟล์คู่หาย/พัง = เทศกาลยังเปิดได้ (แค่ไม่มีกิจกรรมส่วนนั้น) */
    loadP = one(f.file).then(()=>{
      if(!spec || spec.id !== want){ spec = null; return null; }
      const more = Array.isArray(f.more) ? f.more : [];
      return more.reduce((p, src) => p.then(() => one(src)), Promise.resolve()).then(() => spec ? spec.id : null);
    }).catch(() => null);
    return loadP;
  }
  function register(sp){
    if(!sp || !sp.id) return false;
    if(want && sp.id !== want) return false;     /* ไฟล์ของเทศกาลอื่นหลุดมา = ไม่รับ */
    spec = sp; return true;
  }
  const id = () => spec ? spec.id : null;
  function get(key, fallback){
    return (spec && spec[key] !== undefined) ? spec[key] : fallback;
  }
  /* เรียกฟังก์ชันของไฟล์เทศกาลแบบปลอดภัย — ไม่มี/พัง = คืน fallback */
  function call(key, fallback){
    const fn = spec && spec[key];
    if(typeof fn !== 'function') return fallback;
    try{ const r = fn.apply(spec, [kit].concat([].slice.call(arguments, 2)));
      return r === undefined ? fallback : r; }
    catch(e){ if(window.console) console.warn('[festival]', key, e); return fallback; }
  }
  /* ของไฟล์หลักที่ติดป้าย ev — โชว์/ขาย/โผล่ในโลกได้ไหม
     ไม่มีป้าย = ของปกติ โชว์เสมอ · มีป้าย = เฉพาะตอนเทศกาลนั้นเปิด
     ไฟล์เทศกาลจำกัดรายการได้ด้วย `sale:{<kind>:[key,…]}` (ไม่ใส่ = ของทุกชิ้นที่ติดป้ายเทศกาลนี้) */
  function shows(ev, kind, key){
    if(!ev) return true;
    if(!spec || ev !== spec.id) return false;
    const list = spec.sale && spec.sale[kind];
    return !Array.isArray(list) || list.indexOf(key) >= 0;
  }

  window.HouseEvent = {
    load, register, id, get, call, shows,
    want: () => want,
    name: () => { const f = window.OwlFestival && spec && window.OwlFestival.info(spec.id); return f ? f.name : ''; },
    setKit: k => { kit = k; },
  };
})();
