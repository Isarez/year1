/* ================= 🎄 กิจกรรมเทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 ของ QUEST-DESIGN.md) =================
   ไฟล์คู่ของ js/events/xmas.js — โหลดต่อท้ายผ่าน `more:[…]` ในปฏิทิน (js/shared/festivals.js)
   ไฟล์นี้พัง/หาย = เมืองคริสต์มาสยังเปิดได้ (แค่ไม่มีกิจกรรมส่วนนี้) · ทุกทางเข้าถูกเรียกผ่าน HouseEvent.call (try/catch)

   กิจกรรม (ผู้ใช้สั่ง 2026-11-30):
     🎁 ของขวัญรายวันจากซานต้า — เปิดได้วันละ 1 กล่อง · ของพิเศษนับจาก "จำนวนกล่องที่เปิด" ไม่ใช่วันที่
        (เด็กที่มาไม่ทุกวันก็ได้ของครบ ไม่ต้องกลัวพลาด · กติกาเหล็กข้อ 2)
     🎄 ช่วยพี่เอลฟ์ประดับต้นคริสต์มาส — แขวนลูกบอลตามแพทเทิร์นสี วันละ 4 ลูก ต้นในเมืองสวยขึ้นทุกวัน
     ⛄ ตุ๊กตาหิมะของหนู — ปั้นได้ตัวเดียว ตั้งหน้าบ้าน · ของแต่งได้จากเควสต์ของน้องหิมะ/พี่เอลฟ์ (วันละ 1-2 ชิ้น)
     ❄️ ปาหิมะใส่เป้า — เป้าโผล่รอบตัว แตะแล้วปาก้อนหิมะจริง (ไม่มีแพ้ · เป้าไม่โดนก็แค่หลบลงไป)
     🎆 จุดพลุนับถอยหลังปีใหม่ (ช่วงปีใหม่) · 🦌 ตามหากวาง (ใช้เกมซ่อนแอบ) · ⛸️ ลานสเก็ต (บ่อน้ำแข็ง)
   🔒 state อยู่ใน house save (ย้ายเครื่องได้): `xmasFest:{gift:{n, day}, tree:{n, day}, ball:{day}}` · `snowman:{parts:[], wear:{}}`
   🔒 ไม่จ่ายเหรียญ — ให้เป็นแคนดี้เคน (เงินเทศกาล) / ของตกแต่ง เท่านั้น · ห้ามจับเวลากดดัน · ห้ามคำว่า "แพ้"
   🔒 ไอคอนเป็น SVG ทั้งหมด · ข้อความใส่ผ่าน textContent */
(function(){
  'use strict';
  const A = window.XmasArt || {};
  const K = () => window.HouseFestKit;
  const W = () => window.HouseWorld;
  const $ = id => document.getElementById(id);
  const click = () => { if(typeof playClick === 'function') playClick(); };
  const toast = (ic, msg) => { if(typeof showToast === 'function') showToast(ic, msg); };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; };
  const CANE = A.CANE_ICON || '🍬';
  const NY = !!A.NY;

  /* ---------- state ---------- */
  function load(){ const k = K(); const d = k ? k.load() : {}; return Object.assign({gift:{n:0, day:''}, tree:{n:0, day:''}, ball:{day:''}}, d.xmasFest || {}); }
  function save(st){ const k = K(); if(k) k.save({xmasFest: st}); }
  function snowLoad(){ const k = K(); const d = k ? k.load() : {}; const s = d.snowman || {}; return {parts: Array.isArray(s.parts) ? s.parts.slice() : [], wear: Object.assign({}, s.wear || {})}; }
  function snowSave(sm){ const k = K(); if(k) k.save({snowman: sm}); }
  const day = () => { const k = K(); return k && k.dayKey ? k.dayKey() : new Date().toDateString(); };
  const built = () => !!(window.HouseShop && window.HouseShop.furnCount && window.HouseShop.furnCount('xm-snowman') > 0);

  /* ---------- กล่องลอย (ใช้คลาสชุดเดียวกับหน้าจอเทศกาล ⇒ หน้าตาเข้าชุดกัน) ---------- */
  function modal(){
    let m = $('xmp-modal');
    if(!m){
      const hv = $('house-view'); if(!hv) return null;
      m = el('div', 'hfe-modal xmp-modal'); m.id = 'xmp-modal'; m.hidden = true;
      m.innerHTML = '<div class="hfe-card hfe-card-fit xmp-card" role="dialog" aria-modal="true">'
        + '<button type="button" class="hfe-x" id="xmp-x" aria-label="ปิด">✕</button><div class="hfe-body" id="xmp-body"></div></div>';
      hv.appendChild(m);
      $('xmp-x').onclick = ()=>{ click(); close(); };
      m.addEventListener('click', e=>{ if(e.target === m){ click(); close(); } });
    }
    return m;
  }
  function open(build){
    const m = modal(); if(!m) return;
    const body = $('xmp-body'); body.innerHTML = ''; body.className = 'hfe-body xmp-body';
    build(body);
    m.hidden = false; document.body.classList.add('hfe-open');
  }
  function close(){ const m = $('xmp-modal'); if(m) m.hidden = true; document.body.classList.remove('hfe-open'); }
  const isOpen = () => { const m = $('xmp-modal'); return !!m && !m.hidden; };
  function btn(txt, cls, fn){ const b = el('button', cls || 'hpl-btn hfe-go', txt); b.type = 'button'; b.onclick = ()=>{ click(); fn(); }; return b; }

  /* ================= 🎁 ของขวัญรายวันจากซานต้า ================= */
  /* ของพิเศษตามลำดับกล่อง (นับจากจำนวนกล่องที่เปิด — มาไม่ทุกวันก็ได้ครบ) · กล่องอื่น = แคนดี้เคน */
  const GIFT_ITEMS = {1:'xm-snowman-mini', 4:'xm-stocking', 8:'xm-star-lamp', 12:'xm-penguin'};
  const SPECIAL = {'12-24':'คืนคริสต์มาสอีฟ', '12-25':'วันคริสต์มาส', '12-31':'คืนส่งท้ายปีเก่า', '01-01':'วันปีใหม่'};
  function giftReady(){ return load().gift.day !== day(); }
  function nextItemIn(n){ const ks = Object.keys(GIFT_ITEMS).map(Number).filter(x => x > n).sort((a, b) => a - b); return ks.length ? ks[0] - n : 0; }
  function itemName(id){ const k = K(); const it = k ? k.furnItems().filter(f => f.id === id)[0] : null; return it ? it.name : ''; }
  function itemIcon(id, size){ return (window.HouseIcons && window.HouseIcons.html('furn-' + id, size || 72)) || ''; }
  function openGift(){
    open(body=>{
      const st = load();
      body.appendChild(el('h2', 'hfe-title', 'ของขวัญจากซานต้า'));
      body.appendChild(el('p', 'hfe-sub', 'เปิดได้วันละ 1 กล่อง · หนูเปิดไปแล้ว ' + st.gift.n + ' กล่อง'));
      const box = el('div', 'xmp-gift');
      if(st.gift.day === day()){
        box.innerHTML = A.GIFT_SVG || '';
        box.classList.add('xmp-gift-done');
        body.appendChild(box);
        const left = nextItemIn(st.gift.n);
        body.appendChild(el('p', 'xmp-line', 'วันนี้เปิดแล้ว พรุ่งนี้ซานต้ามีกล่องใหม่ให้นะ'
          + (left ? ' · อีก ' + left + ' กล่องจะได้ของพิเศษ!' : '')));
        body.appendChild(btn('เยี่ยม!', 'hpl-btn hfe-go', close));
        return;
      }
      const b = el('button', 'xmp-gift xmp-gift-btn'); b.type = 'button';
      b.innerHTML = A.GIFT_SVG || ''; b.setAttribute('aria-label', 'แตะเพื่อเปิดของขวัญ');
      body.appendChild(b);
      const hint = el('p', 'xmp-line', 'แตะกล่องเพื่อเปิดเลย!');
      body.appendChild(hint);
      b.onclick = ()=>{
        if(b.disabled) return; b.disabled = true; click();
        b.classList.add('xmp-shake');
        setTimeout(()=> reveal(body), 900);
      };
    });
  }
  function reveal(body){
    const st = load();
    if(st.gift.day === day()) return;
    const n = st.gift.n + 1;
    st.gift = {n, day: day()};
    save(st);
    const md = (()=>{ const d = new Date(); return ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
    let ic = '', msg = '';
    const id = GIFT_ITEMS[n];
    if(id && window.HouseShop && window.HouseShop.grantFree && window.HouseShop.grantFree(id)){
      ic = itemIcon(id, 96); msg = 'ได้' + itemName(id) + '! ไปวางในบ้านได้ที่โหมดตกแต่งบ้าน';
    }else{
      const c = 4 + (n % 3) * 2;
      if(K()) K().addCur(c);
      ic = CANE.replace('<svg', '<svg width="96" height="96"'); msg = 'ได้แคนดี้เคน ' + c + ' อัน! เก็บไว้แลกของกับซานต้านะ';
    }
    if(SPECIAL[md]){ if(K()) K().addCur(10); msg += ' · วันนี้' + SPECIAL[md] + ' ซานต้าแถมให้อีก 10 อัน!'; }
    if(typeof playCongrats === 'function') playCongrats(); else if(typeof playCorrect === 'function') playCorrect();
    body.innerHTML = '';
    body.appendChild(el('h2', 'hfe-title', 'เปิดของขวัญแล้ว!'));
    const pr = el('div', 'xmp-prize'); pr.innerHTML = ic; body.appendChild(pr);
    body.appendChild(el('p', 'xmp-line', msg));
    const left = nextItemIn(n);
    if(left) body.appendChild(el('p', 'hfe-sub', 'อีก ' + left + ' กล่องจะได้ของพิเศษนะ'));
    body.appendChild(btn('ขอบคุณซานต้า!', 'hpl-btn hfe-go', close));
    if(window.HouseFestUI && window.HouseFestUI.refresh) window.HouseFestUI.refresh();
  }

  /* ================= 🎆 จุดพลุนับถอยหลังปีใหม่ (ช่วงปีใหม่) ================= */
  let countT = null;
  function fireworksShow(){
    const w = W(); if(!w || countT) return;
    close();
    let n = 5;
    const tick = ()=>{
      if(n > 0){ w.bigCount(n); if(typeof playClick === 'function') playClick(); n--; countT = setTimeout(tick, 900); return; }
      w.bigCount(null); countT = null;
      if(window.XmasFX && window.XmasFX.fireworks) window.XmasFX.fireworks(14);
      if(typeof playCongrats === 'function') playCongrats();
      toast(A.FIREWORK_SVG || '🎆', 'สวัสดีปีใหม่ ' + (A.NEWYEAR || new Date().getFullYear()) + '! ขอให้หนูมีความสุขมากๆ นะ');
    };
    tick();
  }

  /* ================= 🎄 ช่วยพี่เอลฟ์ประดับต้นคริสต์มาส ================= */
  const ORN_N = A.ORN_N || 48;
  const ROUNDS = 4;
  const OC = [{c:'#e23d3a', n:'แดง'}, {c:'#f4c542', n:'ทอง'}, {c:'#4aa3df', n:'ฟ้า'}, {c:'#45b66f', n:'เขียว'}, {c:'#ff8fd8', n:'ชมพู'}, {c:'#b47fe2', n:'ม่วง'}];
  const ball = (c, sz) => '<svg viewBox="0 0 40 44" width="' + (sz || 46) + '" height="' + Math.round((sz || 46) * 1.1) + '" aria-hidden="true">'
    + '<rect x="16" y="2" width="8" height="6" rx="1.5" fill="#c9a03a"/><circle cx="20" cy="25" r="16" fill="' + c + '" stroke="rgba(0,0,0,.18)" stroke-width="2"/>'
    + '<ellipse cx="14" cy="19" rx="4.5" ry="3" fill="#fff" opacity=".55"/><path d="M6 27 Q20 33 34 27" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/></svg>';
  const QBALL = '<svg viewBox="0 0 40 44" width="46" height="51" aria-hidden="true"><rect x="16" y="2" width="8" height="6" rx="1.5" fill="#c9a03a"/>'
    + '<circle cx="20" cy="25" r="16" fill="#fffaf0" stroke="#d9c7a0" stroke-width="2" stroke-dasharray="4 3"/><text x="20" y="32" text-anchor="middle" font-size="20" font-weight="700" fill="#c9a03a">?</text></svg>';
  /* แพทเทิร์นไล่ความยากทีละรอบ: AB → AAB → ABC → ABB (ทุกชั้นเล่นได้ · ไม่มีผิด/ถูกที่ลงโทษ) */
  const PAT = [[0, 1], [0, 0, 1], [0, 1, 2], [0, 1, 1]];
  function rnd(n){ return Math.floor(Math.random() * n); }
  function makeRound(r){
    const unit = PAT[r % PAT.length];
    const kinds = Math.max.apply(null, unit) + 1;
    const pick = []; while(pick.length < kinds){ const c = rnd(OC.length); if(pick.indexOf(c) < 0) pick.push(c); }
    const seq = [];
    const len = unit.length * 2 + 1;
    for(let i = 0; i < len; i++) seq.push(pick[unit[i % unit.length]]);
    const ans = seq.pop();
    const opts = [ans];
    while(opts.length < 3){ const c = rnd(OC.length); if(opts.indexOf(c) < 0) opts.push(c); }
    opts.sort(() => Math.random() - .5);
    return {seq, ans, opts};
  }
  function treeAct(){
    const st = load();
    if(st.tree.day === day()) return {label:'ประดับต้นคริสต์มาส', desc:'วันนี้ช่วยแล้ว ต้นสวยขึ้นเยอะเลย', run: ()=> toast(A.TREE_SVG ? A.TREE_SVG('') : '🎄', 'วันนี้ช่วยพี่เอลฟ์แล้ว พรุ่งนี้มาแขวนลูกบอลเพิ่มนะ')};
    return {label:'ประดับต้นคริสต์มาส', desc:'แขวนลูกบอลตามแพทเทิร์นสี วันละ ' + ROUNDS + ' ลูก', run: openTree};
  }
  function openTree(){
    let r = 0;
    const show = ()=> open(body=>{
      const st = load();
      body.appendChild(el('h2', 'hfe-title', 'ช่วยประดับต้นคริสต์มาส'));
      body.appendChild(el('p', 'hfe-sub', 'ลูกบอลลูกต่อไปต้องเป็นสีอะไร? (ลูกที่ ' + (r + 1) + ' จาก ' + ROUNDS + ')'));
      const R = makeRound(r);
      const row = el('div', 'xmp-pat');
      R.seq.forEach(c=>{ const s = el('span', 'xmp-ball'); s.innerHTML = ball(OC[c].c); row.appendChild(s); });
      const q = el('span', 'xmp-ball xmp-q'); q.innerHTML = QBALL; row.appendChild(q);
      body.appendChild(row);
      const opts = el('div', 'xmp-opts');
      const msg = el('p', 'xmp-line', '');
      R.opts.forEach(c=>{
        const b = el('button', 'xmp-opt'); b.type = 'button';
        b.innerHTML = ball(OC[c].c, 58);
        const lb = el('span', 'xmp-opt-n', OC[c].n); b.appendChild(lb);
        b.onclick = ()=>{
          click();
          if(c !== R.ans){ b.classList.add('xmp-nope'); msg.textContent = 'ลองดูแพทเทิร์นอีกทีนะ สีไหนมาต่อ?'; setTimeout(()=> b.classList.remove('xmp-nope'), 500); return; }
          if(typeof playCorrect === 'function') playCorrect();
          q.innerHTML = ball(OC[c].c); q.classList.add('xmp-pop');
          const s2 = load(); s2.tree.n = Math.min(ORN_N, (s2.tree.n | 0) + 1); save(s2);
          if(window.XmasFX && window.XmasFX.tree) window.XmasFX.tree(s2.tree.n);
          opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
          msg.textContent = 'ถูกต้อง! พี่เอลฟ์แขวนลูกบอลบนต้นให้แล้ว';
          setTimeout(()=>{ r++; if(r < ROUNDS) show(); else finishTree(); }, 1000);
        };
        opts.appendChild(b);
      });
      body.appendChild(opts);
      body.appendChild(msg);
      body.appendChild(el('p', 'hfe-sub', 'บนต้นมีลูกบอลแล้ว ' + (st.tree.n | 0) + '/' + ORN_N + ' ลูก'));
    });
    show();
  }
  function finishTree(){
    const st = load(); st.tree.day = day(); save(st);
    if(K()) K().addCur(4);
    syncStar();
    if(typeof playCongrats === 'function') playCongrats();
    open(body=>{
      body.appendChild(el('h2', 'hfe-title', 'ต้นคริสต์มาสสวยขึ้นแล้ว!'));
      const pr = el('div', 'xmp-prize'); pr.innerHTML = A.TREE_SVG ? A.TREE_SVG('') : ''; body.appendChild(pr);
      body.appendChild(el('p', 'xmp-line', 'ขอบคุณที่ช่วยนะ พี่เอลฟ์ให้แคนดี้เคน 4 อัน · บนต้นมีลูกบอล ' + st.tree.n + '/' + ORN_N + ' ลูกแล้ว'));
      body.appendChild(btn('เยี่ยม!', 'hpl-btn hfe-go', close));
    });
  }
  /* ⭐ ดาวบนยอดต้น: ขึ้นเมื่อประดับครบ หรือถึงคืนคริสต์มาสอีฟ (24 ธ.ค.) แล้ว หรือพ้นช่วงคริสต์มาสไปแล้ว */
  function syncStar(){
    const fx = window.XmasFX; if(!fx) return;
    const st = load(), d = new Date();
    const eve = (d.getMonth() === 11 && d.getDate() >= 24) || d.getMonth() === 0 || A.PH !== 'xmas';
    if(fx.tree) fx.tree(st.tree.n | 0);
    if(fx.star) fx.star(eve || (st.tree.n | 0) >= ORN_N);
  }

  /* ================= ⛄ ตุ๊กตาหิมะของหนู ================= */
  const parts = () => (K() && K().snowParts ? K().snowParts() : []);
  const SLOT_NAME = {hat:'หมวก', scarf:'ผ้าพันคอ', nose:'จมูก', mouth:'ปาก', arms:'แขน', buttons:'กระดุม', eyes:'ตา', hold:'ของถือ'};
  const SLOTS = ['hat', 'scarf', 'nose', 'mouth', 'eyes', 'arms', 'buttons', 'hold'];
  /* ไอคอนชิ้นส่วน (SVG เล็ก · ทรงต่างกันที่เงารวม) */
  const PART_ICON = {
    'nose.carrot':  '<path d="M10 32 L54 22 L14 44 Z" fill="#ff8a2a" stroke="#c4661a" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 30 l4 6 M32 28 l4 6" stroke="#c4661a" stroke-width="2"/>',
    'mouth.smile':  [12, 20, 28, 36, 44, 52].map((x, i) => '<circle cx="' + x + '" cy="' + (30 + Math.sin(i / 5 * Math.PI) * 12).toFixed(1) + '" r="4" fill="#2f2f38"/>').join(''),
    'arms.stick':   '<path d="M8 50 L56 14 M38 28 L48 30 M24 38 L20 28" stroke="#8d5a3a" stroke-width="4" stroke-linecap="round"/>',
    'arms.mitten':  '<path d="M8 52 L40 26" stroke="#8d5a3a" stroke-width="4" stroke-linecap="round"/><path d="M38 14 Q54 10 56 24 Q56 34 46 34 Q38 34 36 26 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4"/><path d="M40 16 Q34 10 30 16 Q30 22 36 22" fill="#e23d3a" stroke="#9e2622" stroke-width="2.2"/>',
    'scarf.red':    '<path d="M8 24 Q32 34 56 24 L56 32 Q32 42 8 32 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4"/><path d="M38 34 L44 56 L34 56 L32 36" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4" stroke-linejoin="round"/>',
    'scarf.blue':   '<path d="M8 24 Q32 34 56 24 L56 32 Q32 42 8 32 Z" fill="#4aa3df" stroke="#2f7ab0" stroke-width="2.4"/><path d="M38 34 L44 56 L34 56 L32 36" fill="#4aa3df" stroke="#2f7ab0" stroke-width="2.4" stroke-linejoin="round"/>',
    'scarf.green':  '<path d="M8 24 Q32 34 56 24 L56 32 Q32 42 8 32 Z" fill="#2f9e5b" stroke="#1f6e45" stroke-width="2.4"/><path d="M38 34 L44 56 L34 56 L32 36" fill="#2f9e5b" stroke="#1f6e45" stroke-width="2.4" stroke-linejoin="round"/>',
    'scarf.stripe': '<path d="M8 24 Q32 34 56 24 L56 32 Q32 42 8 32 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4"/><path d="M38 34 L44 56 L34 56 L32 36" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 42 L42 42 M38 50 L44 50 M20 28 V36 M44 27 V35" stroke="#fff" stroke-width="3"/>',
    'hat.top':      '<rect x="10" y="40" width="44" height="8" rx="3" fill="#2f2f38"/><rect x="18" y="12" width="28" height="30" rx="3" fill="#2f2f38"/><rect x="18" y="32" width="28" height="6" fill="#e23d3a"/>',
    'hat.santa':    '<path d="M12 44 Q14 16 38 12 Q50 12 54 22 L48 26 Q42 20 34 22 Q22 26 22 44 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4"/><rect x="8" y="40" width="40" height="10" rx="5" fill="#fff" stroke="#d8dee6" stroke-width="2"/><circle cx="52" cy="26" r="6" fill="#fff" stroke="#d8dee6" stroke-width="2"/>',
    'hat.beanie':   '<path d="M10 44 Q10 14 32 14 Q54 14 54 44 Z" fill="#e23d3a" stroke="#9e2622" stroke-width="2.4"/><rect x="8" y="40" width="48" height="10" rx="5" fill="#fff" stroke="#d8dee6" stroke-width="2"/><circle cx="32" cy="12" r="7" fill="#fff" stroke="#d8dee6" stroke-width="2"/>',
    'hat.bucket':   '<path d="M14 50 L20 16 H44 L50 50 Z" fill="#9aa3ad" stroke="#6b7680" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 22 Q32 0 50 22" fill="none" stroke="#6b7680" stroke-width="2.4"/>',
    'hat.crown':    '<path d="M10 48 V20 L22 32 L32 14 L42 32 L54 20 V48 Z" fill="#f4c542" stroke="#c99a1e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="38" r="4" fill="#e23d3a"/>',
    'buttons.coal': [16, 32, 48].map(y => '<circle cx="32" cy="' + y + '" r="7" fill="#2f2f38"/>').join(''),
    'buttons.red':  [16, 32, 48].map(y => '<circle cx="32" cy="' + y + '" r="7" fill="#e23d3a" stroke="#9e2622" stroke-width="2"/>').join(''),
    'eyes.button':  [18, 46].map(x => '<circle cx="' + x + '" cy="32" r="11" fill="#4aa3df" stroke="#2f7ab0" stroke-width="2.4"/><circle cx="' + (x - 3) + '" cy="29" r="2" fill="#fff"/><circle cx="' + (x + 3) + '" cy="35" r="2" fill="#fff"/>').join(''),
    'hold.broom':   '<path d="M48 6 L22 42" stroke="#a8774a" stroke-width="4" stroke-linecap="round"/><path d="M22 38 L8 58 Q18 62 28 56 L30 44 Z" fill="#e0b060" stroke="#b88a3a" stroke-width="2.2" stroke-linejoin="round"/>',
    'hold.star':    '<path d="M16 58 L36 26" stroke="#f4c542" stroke-width="4" stroke-linecap="round"/><path d="M40 6 l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffd23f" stroke="#c99a1e" stroke-width="2" stroke-linejoin="round"/>',
    'hold.lantern': '<path d="M32 4 V14" stroke="#6b7680" stroke-width="3"/><path d="M22 14 H42 L38 20 H26 Z" fill="#2f2f38"/><rect x="22" y="20" width="20" height="24" rx="5" fill="#ffe39a" stroke="#e0a830" stroke-width="2.4"/><path d="M22 44 H42 L38 50 H26 Z" fill="#2f2f38"/>',
  };
  const partSvg = (id, sz) => '<svg viewBox="0 0 64 64" width="' + (sz || 44) + '" height="' + (sz || 44) + '" aria-hidden="true">' + (PART_ICON[id] || '') + '</svg>';
  const partName = id => { const p = parts().filter(x => x.id === id)[0]; return p ? p.name : ''; };
  /* ให้ของแต่งชิ้นถัดไป (ตามลำดับในคลัง) — คืน id หรือ '' ถ้าได้ครบทุกชิ้นแล้ว */
  function grantNextPart(){
    const sm = snowLoad();
    const nx = parts().filter(p => sm.parts.indexOf(p.id) < 0)[0];
    if(!nx) return '';
    sm.parts.push(nx.id);
    const [slot, val] = nx.id.split('.');
    if(!sm.wear[slot]) sm.wear[slot] = val;          /* ช่องยังว่าง = ใส่ให้เลย เห็นผลทันที */
    snowSave(sm);
    if(built() && K() && K().rebuildDecor) K().rebuildDecor();
    return nx.id;
  }
  function snowAct(){
    if(!built()) return {label:'ปั้นตุ๊กตาหิมะ', desc:'ปั้นตุ๊กตาหิมะของหนูไว้หน้าบ้าน (ปั้นได้ตัวเดียว)', run: openBuild};
    return {label:'แต่งตุ๊กตาหิมะของหนู', desc:'เลือกหมวก ผ้าพันคอ และของแต่งที่หนูได้มา', run: openDress};
  }
  function openBuild(){
    let step = 0;
    const STEPS = ['กลิ้งก้อนหิมะก้อนใหญ่', 'กลิ้งก้อนกลางวางซ้อน', 'ปั้นหัวกลมๆ วางบนสุด'];
    const show = ()=> open(body=>{
      body.appendChild(el('h2', 'hfe-title', 'มาปั้นตุ๊กตาหิมะกัน!'));
      body.appendChild(el('p', 'hfe-sub', 'แตะก้อนหิมะทีละขั้น (' + (step + 1) + '/3)'));
      const stage = el('div', 'xmp-build');
      for(let i = 0; i < 3; i++){
        const s = el('span', 'xmp-snowball' + (i < step ? ' on' : '') + (i === step ? ' next' : ''));
        s.style.setProperty('--sz', [96, 72, 52][i] + 'px');
        stage.appendChild(s);
      }
      body.appendChild(stage);
      body.appendChild(btn(STEPS[step], 'hpl-btn hfe-go', ()=>{
        step++;
        if(typeof playCorrect === 'function') playCorrect();
        if(step < 3) show(); else doneBuild();
      }));
    });
    show();
  }
  function doneBuild(){
    const S = window.HouseShop, k = K();
    if(S && S.grantFree) S.grantFree('xm-snowman');
    const placed = k && k.autoPlaceOut ? k.autoPlaceOut('xm-snowman') : false;
    if(typeof playCongrats === 'function') playCongrats();
    open(body=>{
      body.appendChild(el('h2', 'hfe-title', 'ตุ๊กตาหิมะของหนูเสร็จแล้ว!'));
      const pr = el('div', 'xmp-prize'); pr.innerHTML = A.SNOWMAN_SVG || ''; body.appendChild(pr);
      body.appendChild(el('p', 'xmp-line', placed
        ? 'ตั้งไว้หน้าบ้านหนูแล้ว ทำงานให้น้องหิมะหรือพี่เอลฟ์วันละ 1-2 อย่าง จะได้ของแต่งทีละชิ้นนะ'
        : 'ไปวางหน้าบ้านได้ที่โหมดตกแต่งบ้าน หมวด "ตกแต่งสวน" นะ'));
      body.appendChild(btn('เย้!', 'hpl-btn hfe-go', close));
    });
  }
  let rebuildT = null;
  function openDress(){
    open(body=>{
      const sm = snowLoad();
      body.appendChild(el('h2', 'hfe-title', 'แต่งตุ๊กตาหิมะของหนู'));
      body.appendChild(el('p', 'hfe-sub', 'ได้ของแต่งแล้ว ' + sm.parts.length + '/' + parts().length + ' ชิ้น · แตะเพื่อใส่/ถอด'));
      const grid = el('div', 'xmp-slots');
      SLOTS.forEach(slot=>{
        const all = parts().filter(p => p.slot === slot);
        if(!all.length) return;
        const row = el('div', 'xmp-slot');
        row.appendChild(el('b', 'xmp-slot-n', SLOT_NAME[slot] || slot));
        const opts = el('div', 'xmp-slot-o');
        all.forEach(p=>{
          const own = sm.parts.indexOf(p.id) >= 0, val = p.id.split('.')[1];
          const b = el('button', 'xmp-part' + (own ? '' : ' xmp-lock') + (sm.wear[slot] === val ? ' on' : ''));
          b.type = 'button'; b.innerHTML = partSvg(p.id); b.title = p.name; b.setAttribute('aria-label', p.name);
          b.onclick = ()=>{
            click();
            if(!own){ toast(partSvg(p.id, 40), p.name + ' ยังไม่ได้นะ ทำงานให้น้องหิมะหรือพี่เอลฟ์จะได้ของแต่งทีละชิ้น'); return; }
            const s2 = snowLoad();
            s2.wear[slot] = s2.wear[slot] === val ? '' : val;
            snowSave(s2);
            opts.querySelectorAll('.xmp-part').forEach(x => x.classList.remove('on'));
            if(s2.wear[slot]) b.classList.add('on');
            clearTimeout(rebuildT);
            rebuildT = setTimeout(()=>{ if(K() && K().rebuildDecor) K().rebuildDecor(); }, 350);
          };
          opts.appendChild(b);
        });
        row.appendChild(opts);
        grid.appendChild(row);
      });
      body.appendChild(grid);
      body.appendChild(btn('เสร็จแล้ว', 'hpl-btn hfe-go', close));
    });
  }

  /* ================= ❄️ ปาหิมะใส่เป้า (เล่นในโลก 3D) ================= */
  const BALL_N = 10;            /* เป้าทั้งหมดต่อรอบ */
  const UP_MS = 5200;           /* เป้าตั้งรอให้ปานานพอสำหรับเด็ก 5 ขวบ — ไม่โดนก็แค่หลบลง ไม่มีบทลงโทษ */
  let G = null;                 /* เกมที่กำลังเล่น */
  function buildTarget(){
    const w = W(), k = w.kit(), T = window.THREE;
    const g = new T.Group();
    const post = k.cyl(.04, .05, .55, 0x8d5a3a, 6); post.position.y = .28; g.add(post);
    const body = k.sphere(.28, 0xf6fbff, 12); body.scale.y = .9; body.position.y = .62; g.add(body);
    const hd = k.sphere(.2, 0xf6fbff, 12); hd.position.y = 1.02; g.add(hd);
    /* เป้าแดง-ขาวกลางท้อง (หันเข้ากล้อง) */
    [[.2, 0xe23d3a], [.14, 0xffffff], [.08, 0xe23d3a]].forEach(([r, c], i)=>{
      const d = k.cyl(r, r, .03, c, 18); d.rotation.x = Math.PI / 2; d.position.set(0, .62, .26 + i * .012); g.add(d); });
    [-1, 1].forEach(s=>{ const e = k.sphere(.03, 0x2f2f38, 6); e.position.set(s * .07, 1.07, .18); g.add(e); });
    const no = k.cone(.035, .16, 0xff8a2a, 6); no.rotation.x = Math.PI / 2; no.position.set(0, 1.02, .26); g.add(no);
    const hat = k.cyl(.13, .13, .16, 0xe23d3a, 10); hat.position.y = 1.24; g.add(hat);
    const br = k.cyl(.2, .2, .03, 0xe23d3a, 12); br.position.y = 1.16; g.add(br);
    return g;
  }
  function spots(){
    const w = W(), t = w.tile(), out = [];
    for(let r = 3; r <= 5; r++) for(let dz = -r; dz <= r; dz++) for(let dx = -r; dx <= r; dx++){
      if(Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const x = t.x + dx, z = t.z + dz;
      if(!w.walkable(x, z) || (w.isBridge && w.isBridge(x, z))) continue;
      if(w.visibleSpot && !w.visibleSpot(x, z)) continue;
      out.push({x, z});
    }
    return out.sort(() => Math.random() - .5).slice(0, 8);
  }
  function startBall(){
    const w = W(); if(!w || G) return;
    if(w.scene() !== 'out'){ toast(A.SNOWBALL_SVG || '❄️', 'ออกไปนอกบ้านก่อนนะ แล้วค่อยมาปาหิมะกัน'); return; }
    const sp = spots();
    if(sp.length < 3){ toast(A.SNOWBALL_SVG || '❄️', 'ตรงนี้แคบไปหน่อย ลองเดินไปที่โล่งๆ แล้วเริ่มใหม่นะ'); return; }
    if(window.HousePlay && window.HousePlay.close) window.HousePlay.close();
    close();
    G = {sp, i:0, hit:0, cur:null, t0:0, home: w.tile(), balls:[], raf:0, last: performance.now()};
    toast(A.SNOWBALL_SVG || '❄️', 'เป้าตุ๊กตาหิมะจะโผล่รอบตัวหนู แตะเป้าแล้วปาก้อนหิมะเลย!');
    setTimeout(nextTarget, 900);
    G.raf = requestAnimationFrame(loop);
  }
  function nextTarget(){
    if(!G) return;
    const w = W();
    if(G.cur){ w.despawn(G.cur.g); G.cur = null; }
    if(G.i >= BALL_N){ endBall(); return; }
    const s = G.sp[G.i % G.sp.length];
    const g = buildTarget();
    g.position.set(w.wx(s.x), w.groundY(s.x, s.z), w.wz(s.z));
    g.rotation.y = Math.PI / 4;                       /* หันหน้าเข้ากล้อง iso */
    g.scale.setScalar(.01);
    g.userData.hPick = {game:'fest', kind:'snowball', i: G.i, x: s.x, z: s.z};
    w.spawn(g);
    G.cur = {g, s, t0: performance.now(), hit:false, gone:false};
    G.i++;
  }
  function loop(now){
    if(!G) return;
    const w = W();
    const dt = Math.min(.05, (now - G.last) / 1000); G.last = now;
    /* เดินหนีไปไกล/เข้าบ้าน/ออกเมือง = จบรอบเงียบๆ (นับเท่าที่ปาโดน) */
    const t = w.tile();
    if(w.scene() !== 'out' || Math.abs(t.x - G.home.x) + Math.abs(t.z - G.home.z) > 9){ endBall(true); return; }
    const c = G.cur;
    if(c){
      const age = now - c.t0;
      let sc = 1;
      if(c.hit){ const u = Math.max(0, Math.min(1, (now - c.hitT) / 500)); sc = 1 - u; c.g.rotation.z = u * 1.4; if(u >= 1 && !c.gone){ c.gone = true; setTimeout(nextTarget, 350); } }
      else if(age < 320) sc = age / 320;
      else if(age > UP_MS){ const u = Math.min(1, (age - UP_MS) / 400); sc = 1 - u; if(u >= 1 && !c.gone){ c.gone = true; setTimeout(nextTarget, 300); } }
      else c.g.position.y = w.groundY(c.s.x, c.s.z) + Math.abs(Math.sin(age * .004)) * .05;
      c.g.scale.setScalar(Math.max(.01, sc));
    }
    /* ก้อนหิมะที่ลอยอยู่ (โค้งเป็นวิถีโยน) */
    for(let i = G.balls.length - 1; i >= 0; i--){
      const b = G.balls[i];
      b.t += dt / .45;
      const u = Math.min(1, b.t);
      b.m.position.set(b.a.x + (b.b.x - b.a.x) * u, b.a.y + (b.b.y - b.a.y) * u + Math.sin(u * Math.PI) * 1.2, b.a.z + (b.b.z - b.a.z) * u);
      if(u >= 1){
        w.despawn(b.m); G.balls.splice(i, 1);
        if(b.cb) b.cb();
      }
    }
    G.raf = requestAnimationFrame(loop);
  }
  function throwAt(target, cb){
    const w = W(), k = w.kit(), T = window.THREE;
    const t = w.tile();
    const m = k.sphere(.11, 0xffffff, 10);
    const a = new T.Vector3(w.wx(t.x), 1.0, w.wz(t.z));
    const b = new T.Vector3(target.g.position.x, .62, target.g.position.z);
    m.position.copy(a);
    w.spawnFx(m);
    G.balls.push({m, a, b, t:0, cb});
  }
  function pick(p){
    if(!p || p.kind !== 'snowball' || !G || !G.cur || G.cur.hit || G.cur.gone) return false;
    if(p.i !== G.i - 1) return true;
    const w = W(), c = G.cur;
    w.faceTo(c.s.x, c.s.z);
    w.pose('cast', 700);
    c.hit = true; c.hitT = performance.now() + 450;      /* ล้มตอนก้อนหิมะถึงเป้า */
    throwAt(c, ()=>{
      G && (G.hit++);
      if(typeof playCorrect === 'function') playCorrect();
      /* ละอองหิมะกระจาย */
      const k = w.kit(), T = window.THREE;
      for(let i = 0; i < 8; i++){
        const s = k.sphere(.05, 0xffffff, 6);
        s.position.set(c.g.position.x + (Math.random() - .5) * .5, .6 + Math.random() * .5, c.g.position.z + (Math.random() - .5) * .5);
        w.spawnFx(s); setTimeout(()=> w.despawn(s), 500);
      }
    });
    return true;
  }
  function endBall(quiet){
    if(!G) return;
    const w = W(), g0 = G;
    cancelAnimationFrame(g0.raf);
    if(g0.cur) w.despawn(g0.cur.g);
    g0.balls.forEach(b => w.despawn(b.m));
    G = null;
    const st = load(), first = st.ball.day !== day();
    let bonus = 0;
    if(first && g0.hit > 0){ bonus = 2 + Math.floor(g0.hit / 2); st.ball.day = day(); save(st); if(K()) K().addCur(bonus); }
    if(!quiet && typeof playCongrats === 'function') playCongrats();
    toast(A.SNOWBALL_SVG || '❄️', (quiet ? 'พักปาหิมะก่อนนะ · ' : 'ครบแล้ว! ') + 'ปาโดน ' + g0.hit + ' เป้า'
      + (bonus ? ' ได้แคนดี้เคน ' + bonus + ' อัน!' : (first ? '' : ' · วันนี้ได้แคนดี้เคนจากเกมนี้ไปแล้ว เล่นสนุกต่อได้เลย')));
  }

  /* ================= 🧭 ทางลัดเดินไปหาคนเทศกาล (แผงกิจกรรม) ================= */
  const MEET = {santa:{x:22, z:41}, snowy:{x:20, z:43}, elf:{x:16, z:46}, rudolph:{x:26, z:41}, ice:{x:7, z:18}};
  function goTo(key){ const w = W(), m = MEET[key]; if(!w || !m) return; if(window.HousePlay && window.HousePlay.close) window.HousePlay.close(); w.walkTo(m.x, m.z); }

  /* ================= ทางเข้าจากแกนหลัก (hook ทั่วไป) ================= */
  window.XmasPlay = {
    /* ตัวเลือกเพิ่มในเมนู "อยากทำอะไรดี?" ของคนเทศกาล */
    acts(id){
      const out = [];
      if(id === 'fest-santa'){
        out.push({k:'gift', svg: A.GIFT_SVG, label: giftReady() ? 'เปิดของขวัญวันนี้' : 'ดูของขวัญ',
                  desc: giftReady() ? 'ซานต้ามีของขวัญให้วันละ 1 กล่อง' : 'วันนี้เปิดแล้ว พรุ่งนี้มาใหม่นะ', run: openGift});
        if(NY) out.push({k:'fireworks', svg: A.FIREWORK_SVG, label:'จุดพลุฉลองปีใหม่', desc:'นับถอยหลัง 5 4 3 2 1 แล้วพลุเต็มฟ้า!', run: fireworksShow});
      }
      if(id === 'fest-rudolph'){
        out.push({k:'seek', svg: A.REINDEER_FACE ? A.REINDEER_FACE('#e23d3a') : '', label:'ตามหาเพื่อนกวาง',
                  desc:'กวาง 5 ตัวแอบอยู่ในเมือง ช่วยรูดอล์ฟตามหาหน่อย', run: ()=>{
          const P = window.HousePlay; if(!P || !P.seekStart) return;
          if(P.seekStart()) toast(A.REINDEER_FACE ? A.REINDEER_FACE('#e23d3a') : '🦌', 'กวางไปแอบแล้ว! ออกไปตามหาให้เจอนะ');
          else toast(A.REINDEER_FACE ? A.REINDEER_FACE('#e23d3a') : '🦌', 'วันนี้ตามหากวางไปแล้ว หรือกำลังตามหาอยู่ ดูความคืบหน้าได้ที่แผงกิจกรรมนะ');
        }});
      }
      if(id === 'fest-elf'){ const t = treeAct(); out.push({k:'tree', svg: A.TREE_SVG ? A.TREE_SVG('') : '', label:t.label, desc:t.desc, run:t.run}); }
      if(id === 'fest-snowy'){
        const s = snowAct();
        out.push({k:'snowman', svg: A.SNOWMAN_SVG, label:s.label, desc:s.desc, run:s.run});
        out.push({k:'snowball', svg: A.SNOWBALL_SVG, label:'ปาหิมะใส่เป้า', desc:'เป้าโผล่รอบตัว แตะแล้วปาก้อนหิมะ', run: startBall});
      }
      return out;
    },
    /* เควสต์จบ — งานของน้องหิมะ/พี่เอลฟ์ได้ของแต่งตุ๊กตาหิมะ 1 ชิ้น (วันละ 1-2 ชิ้นตามที่ผู้ใช้สั่ง) */
    questDone(info){
      if(!info || info.redo || (info.npc !== 'fest-snowy' && info.npc !== 'fest-elf')) return;
      const id = grantNextPart();
      setTimeout(()=>{
        if(id) toast(partSvg(id, 40), 'ได้ของแต่งตุ๊กตาหิมะ: ' + partName(id) + '!' + (built() ? '' : ' ไปปั้นตุ๊กตาหิมะกับน้องหิมะได้เลย'));
        else { if(K()) K().addCur(5); toast(CANE, 'ได้ของแต่งตุ๊กตาหิมะครบทุกชิ้นแล้ว! ได้แคนดี้เคนแทน 5 อัน'); }
      }, 1600);
    },
    /* แถวในแผงกิจกรรม 🎈 */
    rows(){
      const st = load(), sm = snowLoad();
      return [
        {icon: A.GIFT_SVG, title:'ของขวัญจากซานต้า',
         sub: giftReady() ? 'วันนี้ยังไม่ได้เปิด! ซานต้ารออยู่ที่หมู่บ้านซานต้าหน้าบ้านหนู' : 'วันนี้เปิดแล้ว · เปิดไปแล้ว ' + st.gift.n + ' กล่อง',
         btns: giftReady() ? [{label:'พาไปหาซานต้า', ico:'ui-compass', fn: ()=> goTo('santa')}] : []},
        {icon: A.SNOWMAN_SVG, title:'ตุ๊กตาหิมะของหนู',
         sub: (built() ? 'ปั้นแล้ว' : 'ยังไม่ได้ปั้น') + ' · ของแต่ง ' + sm.parts.length + '/' + parts().length + ' ชิ้น · ทำงานให้น้องหิมะ/พี่เอลฟ์ได้ทีละชิ้น',
         btns:[{label:'พาไปหาน้องหิมะ', ico:'ui-compass', fn: ()=> goTo('snowy')}]},
        {icon: A.SNOWBALL_SVG, title:'ปาหิมะใส่เป้า',
         sub: G ? 'กำลังเล่นอยู่ · ปาโดน ' + G.hit + ' เป้า' : 'เป้าตุ๊กตาหิมะ ' + BALL_N + ' เป้าโผล่รอบตัวหนู แตะเป้าแล้วปาก้อนหิมะ' + (st.ball.day === day() ? '' : ' · วันนี้ได้แคนดี้เคนด้วย'),
         btns: G ? [] : [{label:'เริ่มเล่น', fn: startBall}]},
        {icon: A.TREE_SVG ? A.TREE_SVG('') : '🎄', title:'ต้นคริสต์มาสกลางทุ่ง',
         sub: 'ลูกบอลบนต้น ' + (st.tree.n | 0) + '/' + ORN_N + (st.tree.day === day() ? ' · วันนี้ช่วยแล้ว' : ' · วันนี้ยังไม่ได้ช่วยพี่เอลฟ์'),
         btns: st.tree.day === day() ? [] : [{label:'พาไปหาพี่เอลฟ์', ico:'ui-compass', fn: ()=> goTo('elf')}]},
        /* 🧊 น้ำทั้งเมืองเป็นน้ำแข็ง + ปิดตกปลา (ข้อ 60.10) ⇒ ห้ามชวน "ตกปลาที่ริมทะเล" (ไปแล้วไม่มีจุดตก = ทางตัน) */
        {icon: A.SKATE_SVG, title:'ลานสเก็ตน้ำแข็ง',
         sub: (window.HouseEvent && window.HouseEvent.get('waterIce', false)
               ? 'บ่อ แม่น้ำ และทะเลกลายเป็นน้ำแข็งหมดแล้ว เดินขึ้นไปตรงไหนก็ได้ หนูจะไถลสเก็ต'
               : 'บ่อน้ำใหญ่กลายเป็นน้ำแข็งแล้ว เดินขึ้นไปแล้วหนูจะไถลสเก็ต')
             + ((W() && W().fishingOn && !W().fishingOn()) ? ' · ช่วงนี้ปลาไปนอนใต้น้ำแข็ง ยังตกปลาไม่ได้นะ' : ' · ตกปลาได้ที่ริมทะเลนะ'),
         btns:[{label:'พาไปลานสเก็ต', ico:'ui-compass', fn: ()=> goTo('ice')}]},
      ];
    },
    pick,
    enter(){ setTimeout(syncStar, 1500); },
    exit(){ if(G) endBall(true); close(); clearTimeout(countT); countT = null; if(W() && W().bigCount) W().bigCount(null); },
    fxReady(){ setTimeout(syncStar, 0); },
    /* 🧪 สำหรับชุดเทส — 🔒 **เฉพาะเครื่องพัฒนา** (ผูก hostname · บทเรียน debug API หลุดขึ้น production 3 รอบ)
       มีทางให้ของแต่งตุ๊กตาหิมะโดยไม่ทำเควสต์ ⇒ ห้ามโผล่บน owlkids.net เด็ดขาด */
    ...((/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:') ? {_t: {openGift, openTree, openDress, openBuild, startBall, endBall, grantNextPart, state: load, snow: snowLoad, isOpen, close,
         ballGame: ()=> G ? {i:G.i, hit:G.hit, up: !!(G.cur && !G.cur.hit && !G.cur.gone)} : null}} : {}),
  };
})();
