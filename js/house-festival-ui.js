/* ================= 🎉 หน้าจอเทศกาลของโหมดบ้าน (ข้อ 58.12) =================
   ① popup ต้อนรับ (โผล่ครั้งแรกของเทศกาลนั้นในปีนั้น · ต่อเด็ก 1 คน)
   ② หน้ารายละเอียดแบบ carousel แบ่งหัวข้อ — ของเด่นอยู่หน้าแรก · เปิดซ้ำได้จากปุ่มเทศกาลมุมขวาบน
   ③ แผงแลกของด้วยเงินเทศกาล (ท็อฟฟี่) — เปิดจากการคุยกับ NPC ที่ติดธง `exchange`
   ④ ตัวนับเงินเทศกาลบน HUD (ข้างยอดเหรียญ)

   🔑 **ไฟล์นี้ใช้ได้ทุกเทศกาล ไม่รู้จักฮาโลวีนเลย** — ข้อความมาจากไฟล์เทศกาล (`welcome` · `highlights` ·
      `activities` · `currency` · `exchange`) ส่วนรายการของดึงจากคลังจริงที่ติดป้าย `ev` เท่านั้น
   🔒 ไม่มีเทศกาล / ไฟล์เทศกาลหาย = ไม่สร้างอะไรเลย (ไม่มีปุ่ม ไม่มี popup)
   🔒 ไอคอนทุกตัวเป็น SVG (กฎถาวร) · ชื่อ/ข้อความใส่ผ่าน textContent เสมอ
   🔒 แลกของต้องมีขั้นยืนยันก่อนหักท็อฟฟี่ (บทเรียนร้านค้า 2026-08-24: เด็กแตะพลาดแล้วเสียของ) */
(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const EV = () => window.HouseEvent;
  const K = () => window.HouseFestKit;
  const IC = (id, size) => (window.HouseIcons && window.HouseIcons.html(id, size || 44)) || '';
  const active = () => !!(EV() && EV().id());
  const get = (k, fb) => EV() ? EV().get(k, fb) : fb;
  const safeSvg = s => (typeof s === 'string' && /^<svg[\s>]/.test(s)) ? s : '';
  const click = () => { if(typeof playClick === 'function') playClick(); };

  /* ---------- ข้อมูล: ของเทศกาลแยกหมวด (อ่านจากคลังจริง) ---------- */
  function shows(ev, kind, key){ return EV() ? EV().shows(ev, kind, key) : false; }
  function itemsFurn(){
    const k = K(); if(!k) return [];
    return k.furnItems().filter(it => it.ev && !it.noShop && shows(it.ev, 'furn', it.id))
      .map(it => ({svg: IC('furn-' + it.id), name: it.name}));
  }
  function itemsFit(){
    const S = window.HouseShop, k = K(); if(!S || !k) return [];
    const out = [];
    /* 🍬 ของแลกท็อฟฟี่ (หมวกผีน้อย · ไม้กายสิทธิ์ฟักทอง) ก็โชว์ในหน้านี้ด้วย พร้อมบอกว่าได้จากไหน
       (เดิมอยู่แต่หน้า "แลกของ" ผู้ใช้เปิดหน้าชุดแต่งตัวแล้วหาไม่เจอ) */
    /* ⚠ ของแลกท็อฟฟี่ (หมวกผีน้อย · ไม้กายสิทธิ์ฟักทอง) อยู่หน้า "แลกของ" ที่เดียว — ผู้ใช้สั่งเอาออกจากหน้านี้ 2026-09-19 */
    Object.keys(S.FIT_EV || {}).forEach(key=>{
      if((S.FIT_TOFFEE || {})[key]) return;
      if(!shows(S.FIT_EV[key], 'fit', key)) return;
      const [row, i] = key.split(':');
      const nm = ((S.FIT_NAMES || {})[row] || [])[+i] || '';
      out.push({svg: k.outfitIcon(row, +i), name: nm, small: true});
    });
    return out;
  }
  function itemsPet(){
    const S = window.HouseShop, k = K(); if(!k) return [];
    const out = [];
    k.petTypes().forEach(p=>{
      if(p.ev && shows(p.ev, 'pet', p.id)) out.push({svg: IC('pet-' + p.id), name: p.label + ' (สัตว์เลี้ยงใหม่!)', star: true});
      (p.colors || []).forEach((c, i)=>{
        if(c.ev && shows(c.ev, 'petColor', p.id + ':' + i))
          out.push({svg: (window.HouseIcons.petTint && window.HouseIcons.petTint(p.id, c.c, c.eye, 44)) || IC('pet-' + p.id),
                    name: p.label + ' สี' + c.n});
      });
    });
    ((S && S.PET_COLLARS) || []).forEach(c=>{
      if(c.ev && !c.toffee && shows(c.ev, 'collar', c.id)) out.push({svg: IC('collar-' + c.id), name: c.name});
    });
    return out;
  }
  function itemsFishSeed(){
    const P = window.HousePlay; if(!P) return [];
    const out = [];
    (P.FISH || []).forEach(f=>{ if(f.ev && shows(f.ev, 'fish', f.id)) out.push({svg: IC('fish-' + f.id), name: f.n}); });
    (P.SEEDS || []).forEach(sd=>{ if(sd.ev && shows(sd.ev, 'seed', sd.id)) out.push({svg: IC('seed-' + sd.id), name: 'เมล็ด' + sd.n}); });
    return out;
  }
  /* ของแลกด้วยเงินเทศกาล — `exchange:[{kind:'furn', id} | {kind:'fit', key:'hat:21'} | {kind:'collar', id}]` */
  function exItems(){
    const S = window.HouseShop, k = K(); if(!S || !k) return [];
    const list = get('exchange', []);
    if(!Array.isArray(list)) return [];
    return list.map(x=>{
      if(x.kind === 'furn'){
        const it = k.furnItems().filter(f => f.id === x.id)[0]; if(!it) return null;
        return {x, name: it.name, cost: it.toffee | 0, svg: IC('furn-' + it.id),
                owned: () => S.furnCount(it.id) > 0, give: () => S.grantFree(it.id)};
      }
      if(x.kind === 'fit'){
        const [row, i] = String(x.key).split(':'); const cost = (S.FIT_TOFFEE || {})[x.key] | 0;
        if(!cost) return null;
        return {x, name: ((S.FIT_NAMES || {})[row] || [])[+i] || '', cost, svg: k.outfitIcon(row, +i), small: true,
                owned: () => S.ownsFit(row, +i), give: () => S.grantFit(row, +i)};
      }
      if(x.kind === 'collar'){
        const c = (S.PET_COLLARS || []).filter(v => v.id === x.id)[0]; if(!c || !c.toffee) return null;
        return {x, name: c.name, cost: c.toffee | 0, svg: IC('collar-' + c.id),
                owned: () => S.ownsCollar(c.id), give: () => S.grantCollar(c.id)};
      }
      return null;
    }).filter(Boolean);
  }

  /* ---------- โครง DOM (สร้างครั้งเดียว ใส่ไว้ใน #house-view) ---------- */
  function ensureDom(){
    const hv = $('house-view'); if(!hv) return false;
    if(!$('hfe-modal')){
      const m = document.createElement('div');
      m.id = 'hfe-modal'; m.className = 'hfe-modal'; m.hidden = true;
      m.innerHTML = '<div class="hfe-card" role="dialog" aria-modal="true">'
        + '<button type="button" class="hfe-x" id="hfe-x" aria-label="ปิด">✕</button>'
        + '<div class="hfe-body" id="hfe-body"></div></div>';
      hv.appendChild(m);
      $('hfe-x').onclick = ()=>{ click(); close(); };
      m.addEventListener('click', e=>{ if(e.target === m){ click(); close(); } });
    }
    /* ตัวนับเงินเทศกาล ต่อท้ายยอดเหรียญ (แถวเดียวกัน) */
    const coins = $('house-coins');
    if(coins && !$('hfe-cur')){
      const c = document.createElement('div');
      c.id = 'hfe-cur'; c.className = 'house-coins hfe-cur'; c.hidden = true;
      c.setAttribute('aria-live', 'polite');
      c.innerHTML = '<span class="hfe-cur-ic" id="hfe-cur-ic"></span><span id="hfe-cur-n">0</span>';
      coins.parentNode.insertBefore(c, coins.nextSibling);
    }
    /* ปุ่มเทศกาล (เปิดได้ตลอด) — ข้างปุ่มกล้องมุมขวาบน ใช้คลาสเดียวกับปุ่มกล้อง
       🔒 เปิดที่หน้า welcome ก่อนเสมอ เหมือนตอนเข้าเมืองครั้งแรก (ผู้ใช้สั่ง 2026-09-19) แล้วค่อยกดไปหน้ารายละเอียด */
    const cam = $('house-photo-btn');
    if(cam && !$('hfe-btn')){
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'hfe-btn'; b.className = 'icon-btn house-gear-btn hfe-btn'; b.hidden = true;
      b.onclick = ()=>{ click(); openWelcome(); };
      cam.parentNode.insertBefore(b, cam);
    }
    return true;
  }
  function refresh(){
    if(!ensureDom()) return;
    const on = active();
    const cur = get('currency', null);
    const w = on && K() ? K().wallet() : null;
    const c = $('hfe-cur'), b = $('hfe-btn');
    if(c){
      c.hidden = !(on && cur && w && document.body.classList.contains('house-open'));
      if(!c.hidden){
        $('hfe-cur-ic').innerHTML = safeSvg(cur.icon);
        $('hfe-cur-n').textContent = String(w.n);
        c.title = (cur.name || '') + ' ' + w.n;
      }
    }
    if(b){
      b.hidden = !on;
      if(on){
        b.innerHTML = safeSvg(get('badge', '')).replace('<svg', '<svg class="house-btn-ic"');
        const nm = EV().name() || 'เทศกาล';
        b.setAttribute('aria-label', 'เทศกาล' + nm); b.dataset.tooltip = 'เทศกาล' + nm;
      }
    }
  }

  function open(){
    const m = $('hfe-modal'); if(!m) return;
    /* 🔒 popup ต้อนรับ/รายละเอียดเป็น carousel ⇒ **สูงคงที่ทุกหน้า** (ผู้ใช้สั่ง · เทส FS20)
       แต่หน้าแลกของไม่ใช่ carousel ⇒ สูงตามจำนวนของจริง ไม่งั้นเหลือที่ว่างครึ่งล่าง */
    const card = m.querySelector('.hfe-card'), body = $('hfe-body');
    if(card) card.classList.toggle('hfe-card-fit', !!body && /hfe-exchange|hfe-fit/.test(body.className));
    m.hidden = false;
    document.body.classList.add('hfe-open');
  }
  function close(){
    if(prevSlot) hidePrev();              /* 🪷 กรอบพรีวิว 3D ของหน้าประดิษฐ์ต้องปิดตามการ์ดเสมอ */
    const m = $('hfe-modal'); if(m) m.hidden = true; document.body.classList.remove('hfe-open');
  }
  const isOpen = () => { const m = $('hfe-modal'); return !!m && !m.hidden; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; };

  /* 📅 ช่วงวันของเทศกาล (อ่านจากปฏิทินกลาง js/shared/festivals.js — ห้ามเขียนวันซ้ำในไฟล์เทศกาล)
     เช่น "เล่นและแลกของได้ตั้งแต่วันที่ 1 ต.ค. – 2 พ.ย. 2026" · ข้ามปี (ธ.ค.→ม.ค.) ใช้ปีของวันเริ่ม
     📅 เลขปีเป็น **ค.ศ.** (ผู้ใช้สั่ง 2026-12-03 ให้ใช้ ค.ศ. ทั้งระบบ — เดิมบวก 543 เป็น พ.ศ.) */
  const TH_MON = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  function dateRange(){
    const F = window.OwlFestival, id = EV().id();
    const f = F && id ? F.info(id) : null; if(!f || !f.from || !f.to) return '';
    const [fm, fd] = f.from.split('-').map(Number), [tm, td] = f.to.split('-').map(Number);
    const now = new Date(), cur = (now.getMonth() + 1) * 100 + now.getDate();
    let y = now.getFullYear(); if(fm * 100 + fd > tm * 100 + td && cur <= tm * 100 + td) y--;
    /* 🌕 ปฏิทินบอกปีของรอบนี้มาเอง (เทศกาลรายปี เช่น ลอยกระทง) ⇒ เชื่อค่านั้น ไม่ต้องเดาจากวันนี้ */
    if(typeof f.year === 'number') y = f.year;
    const ty = (fm * 100 + fd > tm * 100 + td) ? y + 1 : y;
    return 'เล่นและแลกของได้ตั้งแต่วันที่ ' + fd + ' ' + TH_MON[fm - 1] + (ty !== y ? ' ' + y : '')
         + ' – ' + td + ' ' + TH_MON[tm - 1] + ' ' + ty;
  }

  /* ---------- ① popup ต้อนรับ ---------- */
  function openWelcome(){
    if(!active() || !ensureDom()) return;
    const wl = get('welcome', {}) || {};
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-welcome';
    /* ฉากหัว popup (ไฟล์เทศกาลส่ง `welcome.scene` เป็น SVG · ไม่มี = แถบสีพื้นเรียบ) */
    const sc = el('div', 'hfe-scene'); sc.innerHTML = safeSvg(wl.scene);
    body.appendChild(sc);
    const art = el('div', 'hfe-art'); art.innerHTML = safeSvg(wl.art) || safeSvg(get('badge', ''));
    body.appendChild(art);
    body.appendChild(el('h2', 'hfe-title', wl.title || ('เทศกาล' + EV().name() + 'มาแล้ว!')));
    const dr = dateRange(); if(dr) body.appendChild(el('p', 'hfe-dates', dr));
    if(wl.text) body.appendChild(el('p', 'hfe-text', wl.text));
    /* ของเด่น 3 อย่าง (จาก `highlights` ตัวเดียวกับหน้ารายละเอียด · ชื่อสั้น `short`) — ให้เห็นก่อนว่ามีอะไรใหม่ */
    const hl = get('highlights', []);
    if(Array.isArray(hl) && hl.length){
      const tz = el('div', 'hfe-teasers');
      hl.slice(0, 3).forEach(h=>{
        const c = el('div', 'hfe-teaser');
        const ic = el('span', 'hfe-teaser-ic'); ic.innerHTML = safeSvg(h.icon) || (h.ico ? IC(h.ico, 48) : '');
        c.appendChild(ic); c.appendChild(el('span', 'hfe-teaser-n', h.short || h.title || ''));
        tz.appendChild(c);
      });
      body.appendChild(tz);
    }
    const row = el('div', 'hfe-btns');
    const go = el('button', 'hpl-btn hfe-go', wl.go || 'ดูว่ามีอะไรบ้าง');
    go.type = 'button'; go.onclick = ()=>{ click(); openDetails(0); };
    const later = el('button', 'hfe-later', 'ไว้ทีหลัง');
    later.type = 'button'; later.onclick = ()=>{ click(); close(); };
    row.appendChild(go); row.appendChild(later);
    body.appendChild(row);
    open();
  }

  /* ---------- ② รายละเอียดแบบ carousel ---------- */
  function pages(){
    const cur = get('currency', null);
    const out = [];
    const hl = get('highlights', []);
    if(Array.isArray(hl) && hl.length) out.push({title: 'ไฮไลต์เทศกาล', rows: hl});
    const f = itemsFurn(); if(f.length) out.push({title: 'ของตกแต่งบ้าน', sub: 'ซื้อได้ที่ร้านที่มีป้ายเทศกาล', grid: f});
    const ft = itemsFit(); if(ft.length) out.push({title: 'ชุดแต่งตัว', sub: 'ซื้อได้ที่ห้างแฟชั่น', grid: ft});
    const pt = itemsPet(); if(pt.length) out.push({title: 'สัตว์เลี้ยง', sub: 'ซื้อได้ที่ร้านสัตว์เลี้ยง', grid: pt});
    const fs = itemsFishSeed(); if(fs.length) out.push({title: 'ปลาและผักพิเศษ', sub: 'ตกได้/ปลูกได้เฉพาะช่วงเทศกาล', grid: fs});
    const ex = exItems();
    if(cur && ex.length) out.push({title: 'แลกของฟรีด้วย' + (cur.name || ''), sub: cur.how || '',
                                   grid: ex.map(e => ({svg: e.svg, name: e.name, cost: e.cost, small: e.small}))});
    const ac = get('activities', []);
    if(Array.isArray(ac) && ac.length) out.push({title: 'กิจกรรมในเมือง', rows: ac});
    return out;
  }
  let page = 0;
  function openDetails(i){
    if(!active() || !ensureDom()) return;
    const ps = pages();
    if(!ps.length){ close(); return; }
    page = Math.max(0, Math.min(ps.length - 1, i | 0));
    const cur = get('currency', null);
    const P = ps[page];
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details';
    /* หัวหน้าแบบแถบฉาก (ใช้ `welcome.scene` ชุดเดียวกับหน้าต้อนรับ) + ป้ายเลขหน้า + หัวข้อสีขาวทับฉาก */
    const hd = el('div', 'hfe-dhead');
    const bg = el('div', 'hfe-dhead-bg'); bg.innerHTML = safeSvg((get('welcome', {}) || {}).scene);
    hd.appendChild(bg);
    hd.appendChild(el('div', 'hfe-kicker', 'เทศกาล' + EV().name() + ' · ' + (page + 1) + '/' + ps.length));
    hd.appendChild(el('h2', 'hfe-title', P.title));
    body.appendChild(hd);
    if(P.sub) body.appendChild(el('p', 'hfe-sub', P.sub));
    if(P.rows){
      const list = el('div', 'hfe-rows');
      P.rows.forEach(r=>{
        const row = el('div', 'hfe-row');
        const ic = el('span', 'hfe-row-ic'); ic.innerHTML = safeSvg(r.icon) || (r.ico ? IC(r.ico, 52) : '');
        const tx = el('div', 'hfe-row-tx');
        tx.appendChild(el('b', '', r.title || ''));
        if(r.text) tx.appendChild(el('span', '', r.text));
        row.appendChild(ic); row.appendChild(tx); list.appendChild(row);
      });
      body.appendChild(list);
    }
    if(P.grid){
      const g = el('div', 'hfe-grid');
      P.grid.forEach(it=>{
        const c = el('div', 'hfe-cell' + (it.star ? ' hfe-star' : ''));
        const ic = el('span', 'hfe-cell-ic' + (it.small ? ' hfe-small' : ''));
        ic.innerHTML = it.svg || '';
        c.appendChild(ic);
        c.appendChild(el('span', 'hfe-cell-n', it.name || ''));
        if(it.cost){
          const pr = el('span', 'hfe-cell-cost');
          const ci = el('span', 'hfe-mini'); ci.innerHTML = safeSvg(cur && cur.icon);
          pr.appendChild(ci); pr.appendChild(document.createTextNode(String(it.cost)));
          c.appendChild(pr);
        }
        g.appendChild(c);
      });
      body.appendChild(g);
    }
    /* แถบเปลี่ยนหน้า: ปุ่มก่อนหน้า · จุดบอกหน้า (แตะไปหน้านั้นได้) · ปุ่มถัดไป */
    const nav = el('div', 'hfe-nav');
    /* หน้าแรกของรายละเอียด: ‹ = กลับไปหน้า welcome */
    const prev = el('button', 'hfe-arrow', '‹'); prev.type = 'button';
    prev.setAttribute('aria-label', page === 0 ? 'กลับหน้าแรก' : 'หน้าก่อน');
    prev.onclick = ()=>{ click(); if(page === 0) openWelcome(); else openDetails(page - 1); };
    const dots = el('div', 'hfe-dots');
    ps.forEach((_, j)=>{ const d = el('button', 'hfe-dot' + (j === page ? ' on' : '')); d.type = 'button';
      d.setAttribute('aria-label', 'หน้า ' + (j + 1)); d.onclick = ()=>{ click(); openDetails(j); }; dots.appendChild(d); });
    const last = page === ps.length - 1;
    const next = el('button', 'hfe-arrow hfe-next', last ? 'เล่นเลย!' : '›'); next.type = 'button';
    next.setAttribute('aria-label', last ? 'ปิด' : 'หน้าถัดไป');
    next.onclick = ()=>{ click(); if(last) close(); else openDetails(page + 1); };
    nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
    body.appendChild(nav);
    open();
  }

  /* ---------- ③ แผงแลกของด้วยเงินเทศกาล ---------- */
  let exSel = null;
  function openExchange(){
    if(!active() || !ensureDom()) return;
    const cur = get('currency', null); if(!cur) return;
    const w = K().wallet() || {n: 0};
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-exchange';
    const exT = get('exchangeTitle', 'แลกของฟรี');
    body.appendChild(el('h2', 'hfe-title', exT));
    const bal = el('div', 'hfe-bal');
    const bi = el('span', 'hfe-mini'); bi.innerHTML = safeSvg(cur.icon);
    bal.appendChild(document.createTextNode('หนูมี ')); bal.appendChild(bi);
    bal.appendChild(document.createTextNode(' ' + w.n + ' ' + (cur.name || '')));
    body.appendChild(bal);
    if(cur.how) body.appendChild(el('p', 'hfe-sub', cur.how));
    const g = el('div', 'hfe-grid hfe-ex-grid');
    /* 🔢 เรียง "แลกได้ตอนนี้" ขึ้นก่อน → "ยังไม่พอ" (ถูกสุดก่อน) → "ได้แล้ว" ไปท้ายสุด
       เด็กจะได้เห็นของที่กดได้จริงก่อน ไม่ต้องไล่อ่านทั้งตารางแล้วเจอแต่ของที่ยังแลกไม่ได้
       ⚠ ลำดับในไฟล์เทศกาลยังเป็นตัวตัดสินภายในกลุ่มเดียวกัน (ของเด่นอยู่ต้นลิสต์) */
    const rank = it => it.owned() ? 2 : (w.n < it.cost ? 1 : 0);
    const items = exItems().slice().sort((a2, b2)=>{
      const d2 = rank(a2) - rank(b2);
      return d2 || (rank(a2) === 1 ? a2.cost - b2.cost : 0);
    });
    items.forEach(it=>{
      const own = it.owned(), poor = w.n < it.cost;
      const c = el('button', 'hfe-cell hfe-ex' + (own ? ' hfe-owned' : (poor ? ' hfe-poor' : ' hfe-can')));
      c.type = 'button';
      const ic = el('span', 'hfe-cell-ic' + (it.small ? ' hfe-small' : '')); ic.innerHTML = it.svg || '';
      c.appendChild(ic);
      c.appendChild(el('span', 'hfe-cell-n', it.name));
      const pr = el('span', 'hfe-cell-cost');
      if(own) pr.textContent = '✓ ได้แล้ว';
      else {
        const ci = el('span', 'hfe-mini'); ci.innerHTML = safeSvg(cur.icon);
        pr.appendChild(ci); pr.appendChild(document.createTextNode(String(it.cost)));
      }
      c.appendChild(pr);
      /* 🏷️ ป้ายสถานะ — บอกตั้งแต่บนการ์ดว่ากดได้ไหม ไม่ต้องกดก่อนแล้วค่อยรู้ว่าไม่พอ
         (ของเดิมทุกใบหน้าตาเหมือนกัน เด็กกดแล้วเจอ "ยังไม่พอ" ทีละใบ) */
      if(!own) c.appendChild(el('span', 'hfe-tag' + (poor ? ' hfe-tag-poor' : ''),
                                poor ? ('ขาดอีก ' + (it.cost - w.n)) : 'แลกได้!'));
      c.onclick = ()=>{
        click();
        if(own){ toast('🎁', 'หนูมี' + it.name + 'แล้วนะ'); return; }
        if(poor){ toast('🍬', 'ยังมี' + (cur.name || '') + 'ไม่พอ ทำเควสต์ในเมืองเพิ่มอีกนิดนะ (อีก ' + (it.cost - w.n) + ')'); return; }
        askConfirm(it, cur);
      };
      g.appendChild(c);
    });
    body.appendChild(g);
    open();
  }
  function askConfirm(it, cur){
    exSel = it;
    const body = $('hfe-body');
    const old = body.querySelector('.hfe-confirm'); if(old) old.remove();
    const w = K().wallet() || {n: 0};
    const box = el('div', 'hfe-confirm');
    const ic = el('span', 'hfe-cf-ic' + (it.small ? ' hfe-small' : '')); ic.innerHTML = it.svg || '';
    box.appendChild(ic);
    box.appendChild(el('b', '', 'แลก' + it.name + 'ไหม?'));
    const tx = el('span', 'hfe-cf-tx', 'ใช้ ' + it.cost + ' ' + (cur.name || '') + ' · แลกแล้วเหลือ ' + (w.n - it.cost));
    box.appendChild(tx);
    const row = el('div', 'hfe-btns');
    const yes = el('button', 'hpl-btn hfe-go', 'แลกเลย!'); yes.type = 'button';
    const no = el('button', 'hfe-later', 'ยกเลิก'); no.type = 'button';
    yes.onclick = ()=>{
      click();
      const sel = exSel; exSel = null;
      const w2 = K().wallet() || {n: 0};
      if(!sel || sel.owned() || w2.n < sel.cost){ openExchange(); return; }
      if(!sel.give()){ toast('✋', 'แลกชิ้นนี้ไม่ได้ตอนนี้นะ'); openExchange(); return; }
      K().addCur(-sel.cost);
      toast('🎁', 'ได้' + sel.name + 'แล้ว! ' + (sel.x.kind === 'furn' ? 'ไปวางได้ในโหมดตกแต่งบ้าน'
                    : sel.x.kind === 'fit' ? 'ไปใส่ได้ที่ปุ่มแต่งตัว' : 'ไปใส่ให้น้องได้ที่เมนูสัตว์เลี้ยง'));
      openExchange();
    };
    no.onclick = ()=>{ click(); exSel = null; box.remove(); };
    row.appendChild(yes); row.appendChild(no); box.appendChild(row);
    body.appendChild(box);
  }
  function toast(ic, msg){ if(typeof showToast === 'function') showToast(ic, msg); }

  /* ================= ⑤ กิจกรรมประดิษฐ์ของเทศกาล (`craft` · ข้อ 59 — ลอยกระทง = ทำกระทงแล้วไปลอย) =================
     ทำตามขั้นที่ไฟล์เทศกาลกำหนด → ถือของเดินไป "จุดปล่อย" (ท่าน้ำ) → ถึงแล้วปล่อยลงน้ำจริง (ลอยไหลไป)
     → ได้ของแบบเดียวกันเป็นของตกแต่งถาวร (`item(ch)` = id เฟอร์นิเจอร์ในไฟล์หลัก) + เงินเทศกาลโบนัส
     🔑 ไฟล์นี้ไม่รู้จักกระทงเลย — ชื่อขั้น/ตัวเลือก/ไอคอน/ข้อความ/จุดปล่อยมาจาก `craft:{…}` ในไฟล์เทศกาล
     🔒 state = house save `festCraft:{<id เทศกาล>:{day, n, carry, made:[]}}` (ย้ายเครื่องได้ · แยกตามเทศกาล)
     🔒 วันละ `daily` ชิ้น (ผู้ใช้สั่ง: ฟรีวันละ 1) · ถืออยู่ = ยังทำชิ้นใหม่ไม่ได้ (ต้องไปปล่อยก่อน)
     🔒 **ห้ามทำของหาย**: ถือค้างอยู่แล้วเทศกาลจบ ⇒ เข้าเมืองครั้งถัดไปได้ของที่ระลึกให้เอง (ดู settleOrphans)
     🔒 ไม่มีถูก/ผิด ไม่มีจับเวลา (กติกาเหล็กข้อ 2) — ทุกตัวเลือกได้ของสวยเหมือนกันหมด */
  const W = () => window.HouseWorld;
  const craftCfg = () => { const c = get('craft', null); return (c && Array.isArray(c.steps) && typeof c.item === 'function') ? c : null; };
  let crCache = null;                       /* สถานะวันนี้ (แคช — ป้ายเหนือหัวถามทุกเฟรม) */
  function crLoad(){
    const k = K(), id = EV() && EV().id();
    if(!k || !id) return null;
    const all = (k.load().festCraft) || {};
    const st = Object.assign({day:'', n:0, carry:null, made:[]}, all[id] || {});
    if(st.day !== k.dayKey()){ st.day = k.dayKey(); st.n = 0; }
    return (crCache = st);
  }
  function crSave(st){
    const k = K(), id = EV() && EV().id(); if(!k || !id) return;
    const all = Object.assign({}, k.load().festCraft || {});
    /* `made` เก็บแบบไม่ซ้ำ — แผงตกแต่งบ้านอ่านลิสต์นี้ตัดสินว่าโชว์กระทงแบบไหน ห้ามตัดแบบเก่าทิ้ง */
    all[id] = {day: st.day, n: st.n | 0, carry: st.carry || null, made: Array.from(new Set(st.made || [])).slice(-60)};
    k.save({festCraft: all});
    crCache = st;
  }
  const crState = () => crCache || crLoad();
  function craftReady(){
    const c = craftCfg(); if(!c || !active()) return false;
    const st = crState(); if(!st) return false;
    return !st.carry && st.n < Math.max(1, c.daily | 0);
  }
  function craftAct(){
    const c = craftCfg(); if(!c || !active()) return null;
    const st = crState() || {};
    return {label: c.title || 'ประดิษฐ์ของ', svg: safeSvg(c.icon),
            desc: st.carry ? (c.busyDesc || '') : (craftReady() ? (c.desc || '') : (c.doneDesc || ''))};
  }
  /* ---------- กรอบพรีวิว 3D วางทับช่องในการ์ด (ใช้กรอบเดียวกับร้าน — ห้ามเปิด WebGL context ใหม่) ---------- */
  let prevSlot = null, prevRaf = 0;
  /* ⚠ ตามช่องทุกเฟรม (การ์ดเลื่อนขึ้นตอนเปิด/เลื่อนดูในกล่องได้) · ช่องโดนตัดขอบกล่อง = ซ่อนกรอบไว้ก่อน
     ไม่งั้นกรอบ 3D ลอยทับปุ่ม/ข้อความที่อยู่นอกช่อง */
  function placePrev(){
    const card = $('house-prev-card');
    if(!card || !prevSlot || !prevSlot.isConnected) return;
    const r = prevSlot.getBoundingClientRect();
    const box = prevSlot.closest('.hfe-card');
    const b = box ? box.getBoundingClientRect() : null;
    const inside = !b || (r.top >= b.top - 1 && r.bottom <= b.bottom + 1);
    Object.assign(card.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
                               right: 'auto', transform: 'none', zIndex: '97', visibility: inside ? '' : 'hidden'});
  }
  function prevLoop(){
    prevRaf = 0;
    if(!prevSlot) return;
    placePrev();
    prevRaf = requestAnimationFrame(prevLoop);
  }
  function showPrev(g, slot){
    prevSlot = slot;
    if(!g){ hidePrev(); return; }
    const c = craftCfg() || {};
    if(K().preview(g, c.preview || null)){ placePrev(); if(!prevRaf) prevRaf = requestAnimationFrame(prevLoop); }
  }
  function hidePrev(){
    prevSlot = null;
    if(prevRaf){ cancelAnimationFrame(prevRaf); prevRaf = 0; }
    if(K() && K().preview) K().preview(null);
    const card = $('house-prev-card');
    if(card) ['left', 'top', 'width', 'height', 'right', 'transform', 'zIndex', 'visibility'].forEach(p => { card.style[p] = ''; });
  }

  let crCh = null, crStep = 0, crTaps = null;
  function openCraft(){
    const c = craftCfg(); if(!c || !active() || !ensureDom()) return;
    const st = crLoad();
    if(st && st.carry){ craftBusyCard(c); return; }
    if(!craftReady()){ craftDoneCard(c, st); return; }
    crCh = {}; crStep = 0; crTaps = null;
    craftStepCard(c);
  }
  function craftHead(body, c, kicker){
    const hd = el('div', 'hfe-dhead');
    const bg = el('div', 'hfe-dhead-bg'); bg.innerHTML = safeSvg((get('welcome', {}) || {}).scene);
    hd.appendChild(bg);
    if(kicker) hd.appendChild(el('div', 'hfe-kicker', kicker));
    hd.appendChild(el('h2', 'hfe-title', c.title || ''));
    body.appendChild(hd);
  }
  /* ค่าของขั้นที่ยังไม่ได้เลือก = ตัวเลือกแรก (พรีวิวต้องวาดได้ตั้งแต่ขั้นแรก) */
  function chFull(c){
    const ch = Object.assign({}, crCh);
    c.steps.forEach(s=>{ if(s.opts && ch[s.key] == null) ch[s.key] = s.opts[0].id; });
    return ch;
  }
  function craftStepCard(c){
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details hfe-craft';
    const S = c.steps[crStep];
    craftHead(body, c, 'ขั้นที่ ' + (crStep + 1) + '/' + c.steps.length);
    body.appendChild(el('p', 'hfe-sub hfe-cr-q', S.title || ''));
    if(S.hint) body.appendChild(el('p', 'hfe-cr-hint', S.hint));
    const wrap = el('div', 'hfe-cr-wrap');
    const slot = el('div', 'hfe-cr-prev');
    wrap.appendChild(slot);
    const opts = el('div', 'hfe-cr-opts');
    const done = () => S.taps ? S.taps.every(t => (crTaps[t.id] | 0) >= t.n) : crCh[S.key] != null;
    const stage = () => crCh[S.key] != null ? crStep : crStep - 1;
    /* ขั้นแตะ (ธูปเทียน) ส่งจำนวนที่แตะแล้วไปด้วย ⇒ แตะ 1 ขึ้น 1 ทันที ไม่ต้องรอแตะครบ (ผู้ใช้สั่ง 2026-10-28) */
    const redraw = () => {
      const g = K().buildFurn(c.item(chFull(c)), S.taps ? {stage: crStep, taps: Object.assign({}, crTaps)}
                                                        : {stage: Math.max(0, stage())});
      showPrev(g, slot);
      next.disabled = !done();
      next.classList.toggle('hfe-cr-wait', !done());
    };
    if(S.taps){
      /* ขั้น "แตะให้ครบจำนวน" (ปักเทียน 1 · ธูป 3) — ได้ฝึกนับ · แตะเกินไม่เป็นไร ไม่มีผิด */
      if(!crTaps) crTaps = {};
      S.taps.forEach(t=>{
        const b = el('button', 'hfe-cr-opt hfe-cr-tap'); b.type = 'button';
        const ic = el('span', 'hfe-cr-ic'); ic.innerHTML = safeSvg(t.icon); b.appendChild(ic);
        const nm = el('span', 'hfe-cr-n', ''); b.appendChild(nm);
        const dots = el('span', 'hfe-cr-dots'); b.appendChild(dots);
        const paint = () => {
          const k = Math.min(t.n, crTaps[t.id] | 0);
          nm.textContent = t.name + ' ' + k + '/' + t.n;
          dots.innerHTML = '';
          for(let i = 0; i < t.n; i++) dots.appendChild(el('i', i < k ? 'on' : ''));
          b.classList.toggle('hfe-cr-ok', k >= t.n);
        };
        paint();
        b.onclick = ()=>{ click(); crTaps[t.id] = Math.min(t.n, (crTaps[t.id] | 0) + 1); paint(); redraw(); };
        opts.appendChild(b);
      });
    }else{
      S.opts.forEach(o=>{
        const b = el('button', 'hfe-cr-opt' + (crCh[S.key] === o.id ? ' on' : '')); b.type = 'button';
        const ic = el('span', 'hfe-cr-ic'); ic.innerHTML = safeSvg(o.icon); b.appendChild(ic);
        b.appendChild(el('span', 'hfe-cr-n', o.name || ''));
        b.onclick = ()=>{ click(); crCh[S.key] = o.id;
          opts.querySelectorAll('.hfe-cr-opt').forEach(x => x.classList.toggle('on', x === b)); redraw(); };
        opts.appendChild(b);
      });
    }
    wrap.appendChild(opts);
    body.appendChild(wrap);
    const nav = el('div', 'hfe-nav');
    const prev = el('button', 'hfe-arrow', '‹'); prev.type = 'button';
    prev.setAttribute('aria-label', crStep === 0 ? 'ปิด' : 'ขั้นก่อน');
    prev.onclick = ()=>{ click(); if(crStep === 0){ closeCraft(); return; } crStep--; crTaps = null; craftStepCard(c); };
    const dots = el('div', 'hfe-dots');
    c.steps.forEach((_, j)=> dots.appendChild(el('span', 'hfe-dot' + (j === crStep ? ' on' : ''))));
    const last = crStep === c.steps.length - 1;
    const next = el('button', 'hfe-arrow hfe-next', last ? (c.finish || 'เสร็จแล้ว!') : 'ถัดไป ›'); next.type = 'button';
    next.onclick = ()=>{
      if(!done()){ toast('👆', S.taps ? (S.hint || 'แตะให้ครบก่อนนะ') : 'เลือกก่อน 1 อย่างนะ'); return; }
      click();
      if(last){ craftFinish(c); return; }
      crStep++; crTaps = null; craftStepCard(c);
    };
    nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
    body.appendChild(nav);
    open();
    redraw();
  }
  function closeCraft(){ hidePrev(); close(); }
  /* ทำเสร็จ ⇒ "ถือ" ไว้ + ชี้ทางไปจุดปล่อยที่ใกล้ที่สุด (วัดด้วยเส้นทางเดินจริง ไม่ใช่เส้นตรง) */
  function nearestSpot(c){
    const w = W(); if(!w) return null;
    const me = w.tile();
    let best = null, bd = Infinity;
    (c.spots || []).forEach(s=>{
      const d = w.pathLen(me, {x: s.x, z: s.z});
      if(d >= 0 && d < bd){ bd = d; best = s; }
    });
    return best || (c.spots || [])[0] || null;
  }
  function craftFinish(c){
    const ch = chFull(c), id = c.item(ch);
    const st = crLoad();
    st.carry = {id, ch};
    crSave(st);
    hidePrev();
    craftCarryStart(c);
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details hfe-craft hfe-fit';
    craftHead(body, c, '');
    const sl = el('div', 'hfe-cr-prev hfe-cr-big'); body.appendChild(sl);
    const T2 = c.text || {};
    body.appendChild(el('p', 'hfe-text', T2.made || 'เสร็จแล้ว! ถือไปที่จุดที่มีลูกศรชี้ได้เลย'));
    const row = el('div', 'hfe-btns');
    const go = el('button', 'hpl-btn hfe-go', T2.goBtn || 'พาไปเลย'); go.type = 'button';
    go.onclick = ()=>{ click(); closeCraft(); craftWalk(c); };
    const self = el('button', 'hfe-later', T2.selfBtn || 'เดินไปเอง'); self.type = 'button';
    self.onclick = ()=>{ click(); closeCraft(); };
    row.appendChild(go); row.appendChild(self); body.appendChild(row);
    open();
    showPrev(K().buildFurn(id), sl);
  }
  function craftBusyCard(c){
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details hfe-craft hfe-fit';
    craftHead(body, c, '');
    const T2 = c.text || {};
    body.appendChild(el('p', 'hfe-text', T2.busy || 'หนูถืออยู่นะ ไปที่จุดที่ลูกศรชี้ได้เลย'));
    const row = el('div', 'hfe-btns');
    const go = el('button', 'hpl-btn hfe-go', T2.goBtn || 'พาไปเลย'); go.type = 'button';
    go.onclick = ()=>{ click(); close(); if(!crWatch) craftCarryStart(c); craftWalk(c); };
    row.appendChild(go); body.appendChild(row);
    open();
  }
  function craftDoneCard(c, st){
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details hfe-craft hfe-fit';
    craftHead(body, c, '');
    const T2 = c.text || {};
    body.appendChild(el('p', 'hfe-text', T2.done || 'วันนี้ทำครบแล้ว พรุ่งนี้มาใหม่นะ'));
    const mine = Array.from(new Set((st && st.made) || []));
    if(mine.length){
      body.appendChild(el('p', 'hfe-sub', (T2.gallery || 'ของที่หนูทำแล้ว') + ' ' + mine.length + ' ชิ้น'));
      const g = el('div', 'hfe-grid');
      const items = K().furnItems();
      mine.forEach(id=>{ const it = items.filter(f => f.id === id)[0]; if(!it) return;
        const cell = el('div', 'hfe-cell'); const ic = el('span', 'hfe-cell-ic'); ic.innerHTML = IC('furn-' + id);
        cell.appendChild(ic); cell.appendChild(el('span', 'hfe-cell-n', it.name)); g.appendChild(cell); });
      body.appendChild(g);
    }
    const row = el('div', 'hfe-btns');
    const ok = el('button', 'hpl-btn hfe-go', 'ตกลง'); ok.type = 'button';
    ok.onclick = ()=>{ click(); close(); };
    row.appendChild(ok); body.appendChild(row);
    open();
  }
  /* ---------- ถือของเดินไป → ถึงจุดปล่อยแล้วปล่อยเอง ---------- */
  let crWatch = null, crBusy = false;
  function craftCarryStart(c){
    const st = crState(); if(!st || !st.carry || !W()) return;
    const id = st.carry.id;
    K().carry(() => K().buildFurn(id));
    const s = nearestSpot(c);
    if(s) W().guideTo({x: s.x, z: s.z});
    clearInterval(crWatch);
    crWatch = setInterval(()=>craftTick(c), 300);
  }
  function craftWalk(c){
    const s = nearestSpot(c), w = W(); if(!s || !w) return;
    if(w.scene() === 'in'){ w.goOutside(); toast('🚪', 'ออกจากบ้านก่อน แล้วค่อยเดินไปท่าน้ำนะ'); return; }
    w.walkTo(s.x, s.z);
  }
  function craftTick(c){
    const w = W(), st = crState();
    if(!w || !st || !st.carry){ clearInterval(crWatch); crWatch = null; return; }
    if(crBusy || w.scene() !== 'out' || !K().ready() || isOpen()) return;
    const me = w.tile();
    const s = (c.spots || []).filter(p => Math.abs(p.x - me.x) <= 1 && Math.abs(p.z - me.z) <= 1)[0];
    if(s) craftRelease(c, s);
  }
  function craftRelease(c, spot){
    const w = W(), k = K(), st = crState();
    if(!st || !st.carry) return;
    crBusy = true;
    clearInterval(crWatch); crWatch = null;
    const id = st.carry.id;
    w.guideTo(null);
    w.faceTo(spot.wx, spot.wz);
    w.pose(c.pose || 'plant', 1400);
    setTimeout(()=>{
      k.carry(null);
      /* ของที่ปล่อยลงน้ำ = โมเดลเดียวกับของที่ได้เก็บ · merge ก่อนลอย (ลด draw call) */
      const g = k.buildFurn(id);
      if(g){
        k.merge(g);
        const sc = c.floatScale || 1.25;
        g.scale.setScalar(sc);
        g.position.set(w.wx(spot.wx), k.waterY() + .02, w.wz(spot.wz));
        w.spawn(g);
        drift(g, spot, sc);
      }
      /* ให้ของ + โบนัส (ของที่ระลึกได้ครั้งละ 1 ชิ้นเสมอ ไม่ติดเพดาน) */
      const S2 = window.HouseShop;
      if(S2 && S2.grantFree) S2.grantFree(id);
      const bonus = c.bonus | 0;
      if(bonus && k.wallet()) k.addCur(bonus);
      st.n = (st.n | 0) + 1; st.carry = null; st.made = (st.made || []).concat([id]);
      crSave(st);
      if(typeof playCorrect === 'function') playCorrect();
      setTimeout(()=>{ crBusy = false; craftResult(c, id, bonus); }, 1500);
    }, 700);
  }
  /* ลอยไหลไปตามทิศของจุดนั้น (`flow:[dx,dz]` ช่อง/วินาที) เฉพาะบนผิวน้ำ — ชนฝั่งแล้วลอยวนอยู่กับที่
     ⚠ ใช้นาฬิกาจริง (performance.now) ไม่ใช่ dt ของลูปวาด (เครื่องช้าเวลาในเกมเดินช้ากว่าจริงหลายเท่า)
     หายไปเองหลัง ~24 วิ (ย่อลงก่อนหาย ไม่หายวับ) · ออกจากเมืองระหว่างลอย = หายไปพร้อมฉาก */
  function drift(g, spot, sc){
    const w = W(), t0 = performance.now(), LIFE = 24000;
    const fl = spot.flow || [0, 0];
    const bx = g.position.x, bz = g.position.z;
    let px = 0, pz = 0, last = t0;
    const step = ()=>{
      if(!g.parent){ return; }
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000), age = now - t0;
      last = now;
      const nx = px + fl[0] * dt * .35, nz = pz + fl[1] * dt * .35;
      const tx = Math.round(spot.wx + nx), tz = Math.round(spot.wz + nz);
      if(w.isWater(tx, tz)){ px = nx; pz = nz; }
      const s = age / 1000;
      g.position.x = bx + px + Math.sin(s * .9) * .08;
      g.position.z = bz + pz + Math.cos(s * .7) * .08;
      g.position.y = K().waterY() + .02 + Math.sin(s * 2.1) * .025;
      g.rotation.y = s * .25;
      if(age > LIFE - 2500) g.scale.setScalar(sc * Math.max(.01, (LIFE - age) / 2500));
      if(age >= LIFE){ w.despawn(g); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function craftResult(c, id, bonus){
    if(!ensureDom()) return;
    const T2 = c.text || {}, cur = get('currency', null);
    const body = $('hfe-body'); body.innerHTML = '';
    body.className = 'hfe-body hfe-details hfe-craft hfe-fit';
    craftHead(body, c, '');
    body.appendChild(el('p', 'hfe-cr-q', T2.released || 'ปล่อยแล้ว!'));
    const wishes = Array.isArray(T2.wish) ? T2.wish : [];
    if(wishes.length) body.appendChild(el('p', 'hfe-text', wishes[Math.floor(Math.random() * wishes.length)]));
    const it = K().furnItems().filter(f => f.id === id)[0];
    const gift = el('div', 'hfe-cr-gift');
    const ic = el('span', 'hfe-cell-ic'); ic.innerHTML = IC('furn-' + id, 64); gift.appendChild(ic);
    const tx = el('div', 'hfe-row-tx');
    tx.appendChild(el('b', '', (T2.gotItem || 'ได้ของที่ระลึก: ') + (it ? it.name : '')));
    tx.appendChild(el('span', '', T2.where || 'ไปวางได้ในโหมดตกแต่งบ้าน'));
    if(bonus && cur){
      const pr = el('span', 'hfe-cell-cost');
      const ci = el('span', 'hfe-mini'); ci.innerHTML = safeSvg(cur.icon);
      pr.appendChild(document.createTextNode('+ ' + bonus + ' ')); pr.appendChild(ci);
      pr.appendChild(document.createTextNode(' ' + (cur.name || '')));
      tx.appendChild(pr);
    }
    gift.appendChild(tx); body.appendChild(gift);
    const row = el('div', 'hfe-btns');
    const ok = el('button', 'hpl-btn hfe-go', 'เย้!'); ok.type = 'button';
    ok.onclick = ()=>{ click(); close(); };
    row.appendChild(ok); body.appendChild(row);
    open();
  }
  /* 🔒 ของที่ถือค้างไว้ของเทศกาลที่จบไปแล้ว (หรือเทศกาลอื่น) ⇒ ให้ของที่ระลึกไปเลย ห้ามหาย (กติกาเหล็กข้อ 3) */
  function settleOrphans(){
    const k = K(), S2 = window.HouseShop; if(!k || !S2 || !S2.grantFree) return;
    const all = Object.assign({}, k.load().festCraft || {});
    const now = EV() && EV().id();
    let dirty = false;
    Object.keys(all).forEach(fid=>{
      const r = all[fid];
      if(fid === now || !r || !r.carry || !r.carry.id) return;
      S2.grantFree(r.carry.id);
      all[fid] = Object.assign({}, r, {carry: null, made: (r.made || []).concat([r.carry.id])});
      dirty = true;
    });
    if(dirty) k.save({festCraft: all});
  }

  /* ---------- ④ เริ่ม/หยุดตอนเข้า-ออกเมือง ---------- */
  let welcomeT = null, carryT = null;
  function seenKey(){ return (EV() ? EV().id() : '') + '-' + new Date().getFullYear(); }
  function start(){
    settleOrphans();
    crCache = null;
    if(!active() || !K()) { refresh(); return; }
    refresh();
    /* 🪷 ถือของค้างไว้ตั้งแต่รอบก่อน (ออกจากเมืองก่อนไปปล่อย) ⇒ ถือต่อ + ลูกศรชี้ทางเหมือนเดิม */
    const cc = craftCfg();
    if(cc){
      const st = crLoad();
      /* ⚠ รอจนเมืองพร้อมจริง (เครื่องช้าอาจเกิน 1.5 วิ) — ไม่งั้นไม่มีตัวเฝ้าท่าน้ำ = ถือค้างลอยไม่ได้ */
      if(st && st.carry){
        const resume = n => { if(K().ready()) craftCarryStart(cc); else if(n < 60) carryT = setTimeout(()=>resume(n + 1), 1000); };
        carryT = setTimeout(()=>resume(0), 1500);
      }
    }
    clearTimeout(welcomeT);
    /* popup ต้อนรับ: ครั้งแรกของเทศกาลนี้ในปีนี้ (ต่อเด็ก) · รอให้บทเรียนสอนเล่นจบก่อน ไม่ซ้อนกัน */
    const tryShow = (n)=>{
      if(isOpen()) return;
      /* 🐞 เดิมเมืองยังไม่พร้อมตอน 1.2 วิ (เครื่องช้า/iPad) = popup ไม่เด้งเลยทั้งรอบ ⇒ รอจนพร้อมแล้วค่อยเด้ง */
      if(!K().ready()){ if(n < 60) welcomeT = setTimeout(()=>tryShow(n + 1), 1000); return; }
      if(K().tutorBusy()){ if(n < 40) welcomeT = setTimeout(()=>tryShow(n + 1), 3000); return; }
      const d = K().load();
      const seen = Array.isArray(d.festSeen) ? d.festSeen : [];
      if(seen.indexOf(seenKey()) >= 0) return;
      K().save({festSeen: seen.concat([seenKey()])});
      openWelcome();
    };
    welcomeT = setTimeout(()=>tryShow(0), 1200);
  }
  function stop(){
    clearTimeout(welcomeT); clearTimeout(carryT); close();
    clearInterval(crWatch); crWatch = null; crBusy = false; crCache = null;
    if(K() && K().carry) K().carry(null);
    if(W() && W().guideTo) W().guideTo(null);
    refresh();
  }

  window.HouseFestUI = {start, stop, refresh, openWelcome, openDetails, openExchange, close, isOpen, pages, exItems,
    craftAct, craftReady, openCraft,
    craftState: () => { const st = crLoad(); return st ? JSON.parse(JSON.stringify(st)) : null; }};
})();
