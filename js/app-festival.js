/* ================= 🎉 ธีมเทศกาลของทั้งแอป (หน้าเลือกเด็ก → หน้าหมวด → หน้าทำโจทย์) · ข้อ 58.13 =================
   ตัวโหลดกลางที่เล็กที่สุด — ดูปฏิทิน (js/shared/festivals.js) แล้วโหลดเฉพาะเทศกาลที่เปิดวันนี้:
     • `app`  = js/events/<id>-app.js  (ค้างคาว/ของประดับลอย/บังคับกลางคืน · เรียก OwlAppFest.register)
     • `css`  = css/events/<id>.css    (ของประดับตามจุดต่างๆ · ทุกกฎครอบด้วย body.fest-<id>)
   🔒 ไม่มีเทศกาล / ไฟล์หาย / ไฟล์พัง = แอปปกติทุกอย่าง (ไม่มีอะไรถูกบันทึก)
   🔒 ห้ามใส่เนื้อหาเทศกาลที่นี่ · ห้าม if(id==='halloween') — ต้องการพฤติกรรมใหม่ให้เพิ่ม hook ทั่วไป
   🔒 เปิด/ปิดพร้อมกับโหมดบ้านเสมอ (ใช้ปฏิทินตัวเดียวกัน) · หน้าครูไม่โหลดไฟล์นี้ */
(function(){
  const F = window.OwlFestival;
  const want = F ? F.today() : null;
  const info = want ? F.info(want) : null;
  let spec = null;
  const ver = () => (window.APP_ASSET_VER || '');

  function safe(fn, fb){ try{ const r = fn(); return r === undefined ? fb : r; }catch(e){ if(window.console) console.warn('[app-festival]', e); return fb; } }
  function apply(){
    if(!spec) return;
    document.body.classList.add('fest-on', 'fest-' + spec.id);
    /* 🌙 กลางคืนเป็นค่าเริ่มต้นช่วงเทศกาล — สลับกลางวันได้ แต่ **ไม่บันทึก** (ค่าธีมใช้ร่วมกับหน้าครู)
       จบเทศกาลแล้วเปิดแอปใหม่ = ได้ธีมที่ผู้ใช้เลือกไว้เดิมกลับมาเอง */
    if(spec.night){
      window.OWL_THEME_NOSAVE = true;
      if(typeof setTheme === 'function' && !(typeof isNightMode === 'function' && isNightMode())) setTheme(true, false);
    }
    if(typeof spec.decor === 'function'){
      let layer = document.getElementById('fest-app-decor');
      if(!layer){
        layer = document.createElement('div');
        layer.id = 'fest-app-decor'; layer.className = 'fest-app-decor'; layer.setAttribute('aria-hidden', 'true');
        const bg = document.getElementById('bg-decor');
        if(bg && bg.parentNode) bg.parentNode.insertBefore(layer, bg.nextSibling); else document.body.appendChild(layer);
      }
      safe(() => spec.decor(layer));
    }
  }
  window.OwlAppFest = {
    register(sp){ if(!sp || sp.id !== want || spec) return false; spec = sp; apply(); return true; },
    id: () => spec ? spec.id : null,
    active: () => !!spec,
    /* โหมดบ้านถาม: แอปคุมกลางคืนอยู่แล้วหรือยัง (ถ้าใช่ บ้านไม่ต้องล็อก/คืนธีมเอง) */
    nightLocked: () => !!(spec && spec.night),
    /* พื้นหลังลอย (js/app-ui.js spawnFloater) — คืน {html, cls?, vars?} หรือ null = ของปกติ */
    floater: night => spec && typeof spec.floater === 'function' ? safe(() => spec.floater(!!night), null) : null,
  };
  if(!info || !info.app) return;
  if(info.css){
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = info.css + ver();
    document.head.appendChild(l);
  }
  const s = document.createElement('script');
  s.src = info.app + ver();
  s.onerror = () => {};           /* ไฟล์หาย = แอปปกติ */
  document.head.appendChild(s);
})();
