/* ================================================================================
   👀 ตัวสุ่มโจทย์ "ข้อที่ยังไม่เคยเห็นก่อน" (ระลอก 0 ของงานวิจัยคลังโจทย์ · 2026-12-01)

   ปัญหา: ตัวสุ่มเดิมไม่จำว่าเด็กเห็นข้อไหนไปแล้ว ⇒ เล่นหมวดเดิมรอบที่ 5 เจอข้อเก่า 53% · รอบ 10 เจอ 77%
   (research/วิธีคิด/รายงาน.md ข้อ 2.5) ⇒ เด็กรู้สึกว่า "ซ้ำ" ทั้งที่คลังมีข้อใหม่รออยู่

   วิธี: จด "เคยเห็นแล้ว" เป็น **bitset ต่อหมวด** ลง localStorage ของเด็กแต่ละคน
   - 1 ข้อ = 1 ช่อง (bit) · ช่องของข้อคำนวณจาก **hash ของเนื้อโจทย์** (ข้อความ + ตัวเลือก + รูป/ตาราง/เรื่อง)
     🔒 **ห้ามใช้ index ในอาเรย์** — ทีมเขียนโจทย์แทรกข้อใหม่กลางอาเรย์ตามระดับความยาก
        ถ้าผูกกับ index ข้อเดิมทั้งหมวดจะเลื่อนช่อง = ประวัติเพี้ยนทั้งหมวด
     🔒 **ห้ามเก็บเป็นรายการ hash ทีละข้อ** — 11,000 ข้อ × เด็ก 10 คน กินโควตา 5 MB ไปหลายร้อย KB
   - จำนวนช่อง B = 2^k ที่ ≥ 1.25 × จำนวนข้อ (32-512) · ชนกันแก้ด้วย linear probing เรียงตาม hash
     ⇒ ไม่มีข้อไหนแชร์ช่องกัน · แทรก/ลบข้อกระทบแค่ข้อที่อยู่ "กลุ่มช่องติดกัน" เดียวกัน (เพี้ยนนิดเดียว ไม่พัง)
   - หมวดโตจนต้องใช้ B ใหม่ = เริ่มรอบใหม่ของหมวดนั้น (ข้อใหม่เข้ามาเยอะอยู่แล้ว ไม่เสียอะไร)

   🧮 ขนาด (worst case): หมวดละ ≤ 256 ช่อง = 32 ไบต์ = base64 44 ตัวอักษร + ชื่อหมวด ~8 + JSON ~6
      × หมวดควิซทุกชั้น ~185 หมวด ≈ **11 KB ต่อเด็ก** (เพดานเด็ก 10 คน ⇒ ~110 KB จาก 5 MB)

   💾 คีย์: `p1quiz_seen_<childId>` = {"v":1,"c":{"<catId>":"<base64 bitset>", …}}
      ⚠ อยู่ในระบบย้ายข้อมูล (export/import) + รีเซ็ต/ลบเด็ก ใน js/app-ui.js แล้ว — เพิ่มคีย์ใหม่ต้องไปเติมที่นั่นด้วย

   ⚠ ไฟล์นี้ไม่แตะ DOM · โหลดหลัง js/app-core.js (อ่าน `activeChild`) และก่อน js/game-quiz.js
   ================================================================================ */
window.OwlQuizSeen = (function(){
  'use strict';
  const PREFIX = 'p1quiz_seen_';
  const PID_CAP = 3;
  const CHAL_TIER = 5;                  /* tier ≥ 5 = "โจทย์ท้าทาย" (เนื้อหาเกินหลักสูตรที่เก็บไว้ไม่ลบ เช่น จำนวนลบของ ป.6) */                    /* ข้อจากเรื่องอ่านเดียวกันต่อรอบ ไม่เกินนี้ (กันเรื่องเดียวกินทั้งรอบ) */

  function childId(){
    try{ return (typeof activeChild !== 'undefined' && activeChild && activeChild.id) || 'guest'; }
    catch(e){ return 'guest'; }
  }
  function keyFor(id){ return PREFIX + (id || childId()); }

  /* ---------- hash ของโจทย์ (FNV-1a 32 บิต) ---------- */
  function fnv(str){
    let h = 0x811c9dc5;
    for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  /* เนื้อโจทย์ที่ใช้แยกข้อ — ⚠ ต้องรวมรูป/แพทเทิร์น/ตาราง/เรื่องด้วย
     (หมวดเชาว์มีข้อภาพที่ q ว่างและตัวเลือก ก/ข/ค/ง เหมือนกันทุกข้อ ถ้าดูแค่ข้อความจะกลายเป็นข้อเดียวกันหมด) */
  function sig(q){
    const flat = a => Array.isArray(a) ? a.map(r => Array.isArray(r) ? r.join('\u0002') : String(r)).join('\u0003') : '';
    return [q.q || '', (q.choices || []).join('\u0001'), q.img || '', flat(q.pattern), flat(q.grid),
            q.passage || '', q.say || ''].join('\u0004');
  }
  const hCache = new WeakMap();
  function hash(q){
    if(!q || typeof q !== 'object') return 0;
    let h = hCache.get(q);
    if(h == null){ h = fnv(sig(q)); hCache.set(q, h); }
    return h;
  }
  function sizeFor(n){ let b = 32; while(b < n * 1.25 && b < 512) b *= 2; return b; }

  /* ---------- ผังช่องของหมวด (cache ตามอาเรย์ questions — attach() เปลี่ยนอาเรย์ใหม่ cache ก็หมดอายุเอง) ---------- */
  const layoutCache = new WeakMap();
  function layout(cat){
    const qs = (cat && cat.questions) || [];
    let L = layoutCache.get(qs);
    if(L && L.n === qs.length) return L;
    const B = sizeFor(qs.length);
    const order = qs.map((q, i) => ({q, i, h: hash(q)}));
    order.sort((a, b) => ((a.h % B) - (b.h % B)) || (a.h - b.h) || (a.i - b.i));
    const used = new Uint8Array(B), slot = new Map();
    order.forEach(o => {
      let s = o.h % B, guard = 0;
      while(used[s] && guard++ < B) s = (s + 1) % B;
      used[s] = 1; slot.set(o.q, s);
    });
    L = {n: qs.length, B, slot};
    layoutCache.set(qs, L);
    return L;
  }

  /* ---------- อ่าน/เขียน localStorage (จำไว้ในหน่วยความจำรายเด็ก) ---------- */
  let memId = null, mem = null;
  function data(){
    const id = childId();
    if(memId === id && mem) return mem;
    memId = id; mem = null;
    try{ mem = JSON.parse(localStorage.getItem(keyFor(id)) || 'null'); }catch(e){ mem = null; }
    if(!mem || typeof mem !== 'object' || typeof mem.c !== 'object' || !mem.c) mem = {v:1, c:{}};
    return mem;
  }
  function persist(){
    try{ localStorage.setItem(keyFor(memId), JSON.stringify(mem)); }catch(e){}
  }
  /* ล้างที่จำไว้ในหน่วยความจำ (หลังนำเข้า/ลบข้อมูล หรือเทสเขียน localStorage ตรงๆ) */
  function forget(){ memId = null; mem = null; }

  function b64enc(u8){ let s = ''; for(let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function b64dec(str, nBytes){
    try{
      const s = atob(str);
      if(s.length !== nBytes) return null;            /* ขนาดไม่ตรง = หมวดเปลี่ยนขนาด ⇒ เริ่มรอบใหม่ */
      const u8 = new Uint8Array(nBytes);
      for(let i = 0; i < nBytes; i++) u8[i] = s.charCodeAt(i);
      return u8;
    }catch(e){ return null; }
  }
  function bits(cat, L){
    const d = data(), raw = d.c[cat.id];
    return (raw && b64dec(raw, L.B >> 3)) || new Uint8Array(L.B >> 3);
  }
  const isSet = (u8, s) => !!(u8[s >> 3] & (1 << (s & 7)));

  function isSeen(cat, q){
    if(!cat || !cat.id || !q) return false;
    const L = layout(cat), s = L.slot.get(q);
    return s != null && isSet(bits(cat, L), s);
  }
  function mark(cat, q){
    if(!cat || !cat.id || !q) return;
    const L = layout(cat), s = L.slot.get(q);
    if(s == null) return;
    const u8 = bits(cat, L);
    if(isSet(u8, s)) return;
    u8[s >> 3] |= (1 << (s & 7));
    data().c[cat.id] = b64enc(u8);
    persist();
  }
  function reset(cat){
    const d = data();
    if(cat && cat.id && d.c[cat.id]){ delete d.c[cat.id]; persist(); }
  }
  /* ล้างเฉพาะบางข้อ (เริ่มรอบใหม่ของ tier เดียว) */
  function resetSome(cat, qs){
    if(!cat || !cat.id || !qs.length) return;
    const L = layout(cat), u8 = bits(cat, L);
    qs.forEach(q => { const s = L.slot.get(q); if(s != null) u8[s >> 3] &= ~(1 << (s & 7)); });
    data().c[cat.id] = b64enc(u8);
    persist();
  }
  /* ข้อที่เห็นแล้วกี่ข้อ (ใช้ในเทส/หน้าเทส) */
  function seenCount(cat){
    if(!cat || !cat.questions) return 0;
    const L = layout(cat), u8 = bits(cat, L);
    return cat.questions.filter(q => isSet(u8, L.slot.get(q))).length;
  }

  /* ---------- ตัวสุ่ม ---------- */
  function shuffle(a, rand){
    for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* เลือก N ข้อจากหมวด:
     ① เกลี่ยจำนวนต่อ tier เหมือนของเดิม (เศษให้ tier ง่ายก่อน) แล้วเรียงง่าย→ยาก
     ② ในแต่ละ tier หยิบ "ข้อที่ยังไม่เคยเห็น" ก่อนเสมอ
     ③ ข้อที่ยังไม่เห็นเหลือไม่พอโควตา = เริ่มรอบใหม่ (ล้าง bitset หลังเลือกเสร็จ)
        ⚠ ทำ "ราย tier" — แต่ละ tier หมดไม่พร้อมกัน ถ้ารอให้ทั้งหมวดหมดค่อยเริ่มใหม่
          เด็กจะเจอข้อของ tier ที่หมดก่อนซ้ำไปหลายรอบ (วัดจริงก่อนแก้: รอบที่ 8 ซ้ำ 6/10)
     ④ ข้อที่มี `k` (รหัสวิธีคิด): 1 รอบต้องได้ ≥ 3 วิธีคิดถ้าคลังมีให้ (สลับข้อที่ k ซ้ำออก)
     ⑤ ข้อที่มี `pid` เดียวกัน (เรื่องอ่านเดียวกัน) มาด้วยกันติดกัน ไม่เกิน PID_CAP ข้อ เรียงตามลำดับในคลัง
     opt = {rand, filter(q) → false = ห้ามหยิบ, noReset = ห้ามล้าง bitset (ใช้ดูผลเฉยๆ)} */
  function pick(cat, N, opt){
    opt = opt || {};
    const rand = opt.rand || Math.random;
    const all = (cat && cat.questions) || [];
    if(!all.length) return [];
    const L = layout(cat), u8 = bits(cat, L);
    let items = all.map((q, i) => ({q, i, tier: q.tier || 1, k: q.k || '', pid: q.pid || '',
                                    seen: isSet(u8, L.slot.get(q))}));
    if(opt.filter){
      const ok = items.filter(x => opt.filter(x.q));
      if(ok.length >= Math.min(N, items.length)) items = ok;   /* กรองแล้วไม่พอ = ไม่กรอง (ห้ามให้ข้อขาด) */
    }
    N = Math.min(N, items.length);
    const cycleReset = [];        /* กลุ่มข้อที่จะเริ่มรอบใหม่หลังเลือกเสร็จ */

    /* หน่วยเลือก: ข้อเดี่ยว หรือ "กลุ่มเรื่องเดียวกัน" (pid) */
    const units = [], byPid = {};
    items.forEach(x => {
      if(x.pid){
        if(!byPid[x.pid]){ byPid[x.pid] = {members:[], tier:x.tier, pid:x.pid}; units.push(byPid[x.pid]); }
        byPid[x.pid].members.push(x);
      }else units.push({members:[x], tier:x.tier, pid:''});
    });
    units.forEach(u => {
      u.unseen = u.members.filter(x => !x.seen).length;
      u.r = rand();
    });
    /* ลำดับความอยากหยิบ: มีข้อที่ยังไม่เห็น → สุ่ม */
    const pref = (a, b) => ((b.unseen > 0) - (a.unseen > 0)) || (a.r - b.r);

    const chosen = [];            /* [{unit, take:[items]}] */
    const used = new Set();
    let count = 0;
    function take(u, room){
      if(room <= 0 || used.has(u)) return 0;
      let ms = u.members.slice();
      if(ms.length > 1){
        const fresh = shuffle(ms.filter(x => !x.seen), rand), old = shuffle(ms.filter(x => x.seen), rand);
        ms = fresh.concat(old).slice(0, Math.min(PID_CAP, room));
        ms.sort((a, b) => a.i - b.i);
      }
      used.add(u);
      chosen.push({unit:u, take:ms});
      count += ms.length;
      return ms.length;
    }
    /* 🌟 โจทย์ท้าทาย (tier ≥ CHAL_TIER) ไม่เข้าการเกลี่ยเท่ากันราย tier — หมวดหนึ่งมีแค่ไม่กี่ข้อ
       ถ้าเกลี่ยเท่า tier อื่น เด็กจะเจอเนื้อหาเกินชั้น 2-3 ข้อ "ทุกรอบ" และเป็นข้อเดิมวนซ้ำ
       ⇒ รอบละไม่เกิน 1 ข้อ · โอกาสโผล่ = สัดส่วนของมันในคลัง (4 ข้อจาก 104 ⇒ ~4 ใน 10 รอบ) · อยู่ท้ายรอบเสมอ (tier สูงสุด)
       ⚠ หมวดที่ทั้งหมวดเป็น tier ≥ 5 (ไม่มีจริงตอนนี้) = ไม่มี "ข้อปกติ" ให้เกลี่ย ⇒ ถือเป็นข้อปกติทั้งหมด */
    const hasNormal = units.some(u => u.tier < CHAL_TIER);
    const isChal = u => hasNormal && u.tier >= CHAL_TIER;
    const chalUnits = units.filter(isChal), normUnits = units.filter(u => !isChal(u));
    const chalItems = items.filter(x => hasNormal && x.tier >= CHAL_TIER);
    const chalN = (chalUnits.length && rand() < chalItems.length / items.length * N) ? 1 : 0;
    const cap = N - chalN;              /* โควตาของข้อปกติ */
    const tiers = [...new Set(normUnits.map(u => u.tier))].sort((a, b) => a - b);
    if(tiers.length <= 1){
      const normItems = items.filter(x => chalItems.indexOf(x) < 0);
      if(normItems.filter(x => !x.seen).length < cap) cycleReset.push(normItems);
      normUnits.slice().sort(pref).forEach(u => take(u, cap - count));
    }else{
      const per = Math.floor(cap / tiers.length);
      /* เศษที่หารไม่ลงตัว: ให้ tier ที่ "ยังไม่เห็นเหลือเยอะสุด" ก่อน (เท่ากัน = tier ง่ายก่อน เหมือนของเดิม)
         ⚠ ถ้าให้ tier ง่ายทุกรอบ tier ง่ายจะหมดก่อนแล้ววนซ้ำ ทั้งที่ tier ยากยังมีข้อใหม่ (คลัง 40 ข้อ
           จะได้ข้อไม่ซ้ำแค่ 38 ใน 4 รอบ) — สลับแบบนี้ 4 รอบได้ครบ 40 และยังเกลี่ยทุก tier เท่าเดิม */
      const unseenOf = t => items.filter(x => x.tier === t && !x.seen).length;
      const extraTiers = tiers.slice().sort((a, b) => (unseenOf(b) - unseenOf(a)) || (a - b))
                              .slice(0, cap - per * tiers.length);
      tiers.forEach(t => {
        const want = per + (extraTiers.indexOf(t) >= 0 ? 1 : 0);
        const inTier = items.filter(x => x.tier === t);
        if(inTier.filter(x => !x.seen).length < want) cycleReset.push(inTier);
        let got = 0;
        normUnits.filter(u => u.tier === t).sort(pref).forEach(u => { if(got < want) got += take(u, Math.min(want - got, cap - count)); });
      });
      /* tier ที่มีข้อน้อยกว่าโควตา ⇒ เติมจากที่เหลือให้ครบ N เสมอ (กติกาเดิมของ pickQuizQuestions) */
      if(count < cap) normUnits.slice().sort(pref).forEach(u => take(u, cap - count));
    }
    if(chalN){
      if(!chalItems.some(x => !x.seen)) cycleReset.push(chalItems);
      chalUnits.slice().sort(pref).some(u => take(u, 1) > 0);
    }
    /* ข้อปกติมีไม่พอ N จริงๆ ⇒ ยอมเติมด้วยอะไรก็ได้ที่เหลือ (รวมข้อท้าทาย) — ห้ามให้ข้อขาด */
    if(count < N) units.slice().sort(pref).forEach(u => take(u, N - count));

    /* ④ กระจายวิธีคิด — สลับข้อเดี่ยวที่ k ซ้ำ (หรือไม่มี k) ออก ใส่ข้อที่ k ยังไม่มีในรอบ */
    const kAll = new Set(items.filter(x => x.k).map(x => x.k));
    const target = Math.min(3, kAll.size);
    for(let guard = 0; guard < 6 && target > 0; guard++){
      const cnt = {};
      chosen.forEach(c => c.take.forEach(x => { cnt[x.k] = (cnt[x.k] || 0) + 1; }));
      const have = Object.keys(cnt).filter(k => k).length;
      if(have >= target) break;
      const cands = units.filter(u => !used.has(u) && !isChal(u) && u.members.length === 1 && u.members[0].k && !cnt[u.members[0].k])
                         .sort(pref);
      const victims = chosen.filter(c => c.take.length === 1 && c.unit.members.length === 1 && !isChal(c.unit)
                                         && (!c.take[0].k || cnt[c.take[0].k] >= 2));
      if(!cands.length || !victims.length) break;
      /* ตัวที่ถูกสลับออก: เลือก tier เดียวกับข้อที่จะใส่ก่อน · k ที่ซ้ำมากสุดก่อน · ที่เห็นแล้วก่อน */
      let best = null;
      cands.some(u => {
        const vs = victims.slice().sort((a, b) =>
          ((b.unit.tier === u.tier) - (a.unit.tier === u.tier))
          || ((cnt[b.take[0].k] || 0) - (cnt[a.take[0].k] || 0))
          || (b.take[0].seen - a.take[0].seen));
        if(vs.length){ best = {u, v: vs[0]}; return vs[0].unit.tier === u.tier; }
        return false;
      });
      if(!best) break;
      const at = chosen.indexOf(best.v);
      used.delete(best.v.unit); used.add(best.u);
      chosen[at] = {unit: best.u, take: best.u.members.slice()};
    }

    /* เรียงง่าย→ยาก (stable) — กลุ่มเรื่องเดียวกันยังติดกันเพราะเรียงทั้งก้อน
       ⚠ เรื่องอ่านของจริงมีข้อ "คนละ tier" ในเรื่องเดียวกันเสมอ (ข้อแรกตอบจากเรื่องตรงๆ ข้อถัดไปต้องตีความ — คลัง ป.1 เป็น 1,2,2 ทุกเรื่อง)
         ⇒ วางทั้งก้อนตาม tier ที่ **ง่ายสุดของข้อที่หยิบมาจริง** (ไม่ใช่ tier ของข้อแรกในคลัง — ข้อนั้นอาจไม่ถูกหยิบ)
           และวางก้อนที่คร่อมหลาย tier ไว้ **ท้าย** ข้อเดี่ยวของ tier นั้น ⇒ ลำดับรวมยังไล่ง่าย→ยาก: 1,1,[1,2,2],2,2
         (ของเดิมวางตาม tier ของข้อแรกแล้วไม่ดูข้างใน ⇒ ได้ 1,[1,2,2],1,2 — เทส poolPick ใน new-mechanics จับได้ตอนรวมคลัง ป.1) */
    const minTier = c => Math.min.apply(null, c.take.map(x => x.tier));
    const spans = c => c.take.some(x => x.tier !== c.take[0].tier) ? 1 : 0;
    const ordered = chosen.map((c, i) => ({c, i}))
      .sort((a, b) => (minTier(a.c) - minTier(b.c)) || (spans(a.c) - spans(b.c)) || (a.i - b.i));
    const out = [];
    ordered.forEach(o => o.c.take.forEach(x => out.push(x.q)));

    /* ข้อที่เพิ่งเลือกจะถูกจดใหม่ตอนแสดงผล (mark) เป็นจุดเริ่มรอบใหม่ */
    if(!opt.noReset) cycleReset.forEach(grp => resetSome(cat, grp.map(x => x.q)));
    return out;
  }

  return {pick, mark, isSeen, reset, seenCount, forget, hash, sizeFor, keyFor, PREFIX,
          _layout: layout, _sig: sig};
})();
