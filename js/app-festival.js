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
  /* ⏳ ยังไม่ถึงเทศกาลแต่ใกล้แล้ว — โหลดไฟล์ของเทศกาลนั้นมา **เฉพาะตัวนับถอยหลัง**
     🔒 ธีมหลักต้องไม่เปลี่ยนอะไรเลย: ไม่บังคับกลางคืน · ไม่เปลี่ยนของลอย · ไม่แปะของประดับ
        (ตัวนับคือ "ป้ายบอกว่าอีกไม่กี่วันจะมีเทศกาล" ไม่ใช่ตัวเทศกาลเอง) */
  const near = (!want && F && F.soon) ? F.soon() : null;
  const want2 = want || (near ? near.id : null);
  const info = want2 ? F.info(want2) : null;
  let spec = null;
  const ver = () => (window.APP_ASSET_VER || '');

  function safe(fn, fb){ try{ const r = fn(); return r === undefined ? fb : r; }catch(e){ if(window.console) console.warn('[app-festival]', e); return fb; } }
  /* ⏳ โหมดนับถอยหลัง — เรียกเฉพาะ `teaser()` ของไฟล์เทศกาล แล้วจบ */
  function applySoon(){
    if(!spec || typeof spec.teaser !== 'function') return;
    document.body.classList.add('fest-soon', 'fest-soon-' + spec.id);
    const layer = ensureLayer('fest-app-soon', 'fest-app-soon');
    safe(() => spec.teaser(layer, near.days));
  }
  function ensureLayer(id, cls){
    let layer = document.getElementById(id);
    if(!layer){
      layer = document.createElement('div');
      layer.id = id; layer.className = cls; layer.setAttribute('aria-hidden', 'true');
      const bg = document.getElementById('bg-decor');
      if(bg && bg.parentNode) bg.parentNode.insertBefore(layer, bg.nextSibling); else document.body.appendChild(layer);
    }
    return layer;
  }
  function apply(){
    if(!spec) return;
    document.body.classList.add('fest-on', 'fest-' + spec.id);
    /* 🌙 กลางคืนเป็นค่าเริ่มต้นช่วงเทศกาล — สลับกลางวันได้ แต่ **ไม่บันทึก** (ค่าธีมใช้ร่วมกับหน้าครู)
       จบเทศกาลแล้วเปิดแอปใหม่ = ได้ธีมที่ผู้ใช้เลือกไว้เดิมกลับมาเอง */
    /* ☀️ `day:true` = บังคับกลางวันช่วงเทศกาลแบบเดียวกัน (ข้อ 60: คริสต์มาสกลางวัน · ปีใหม่กลางคืน) */
    if(spec.night || spec.day){
      window.OWL_THEME_NOSAVE = true;
      const want = !!spec.night;
      if(typeof setTheme === 'function' && (typeof isNightMode === 'function' && isNightMode()) !== want) setTheme(want, false);
    }
    if(typeof spec.decor === 'function') safe(() => spec.decor(ensureLayer('fest-app-decor', 'fest-app-decor')));
  }
  window.OwlAppFest = {
    register(sp){
      if(!sp || sp.id !== want2 || spec) return false;
      spec = sp;
      if(near) applySoon(); else apply();
      return true;
    },
    id: () => (spec && !near) ? spec.id : null,      /* ⚠ ช่วงนับถอยหลัง "ยังไม่ใช่เทศกาล" */
    active: () => !!spec && !near,
    /* ⏳ ช่วงนับถอยหลัง: {id, days} — หน้าอื่นถามได้ว่าอีกกี่วันจะถึงเทศกาลไหน */
    soon: () => near ? {id: near.id, days: near.days} : null,
    /* โหมดบ้านถาม: แอปคุมกลางคืนอยู่แล้วหรือยัง (ถ้าใช่ บ้านไม่ต้องล็อก/คืนธีมเอง) */
    /* ⚠ ชื่อเดิม แต่หมายถึง "แอปคุมธีมของเทศกาลอยู่" ทั้งกลางคืน (`night`) และกลางวัน (`day`) */
    nightLocked: () => !!(spec && (spec.night || spec.day) && !near),
    /* พื้นหลังลอย (js/app-ui.js spawnFloater) — คืน {html, cls?, vars?} หรือ null = ของปกติ */
    floater: night => (spec && !near && typeof spec.floater === 'function') ? safe(() => spec.floater(!!night), null) : null,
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
