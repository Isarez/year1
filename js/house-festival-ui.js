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
    if(card) card.classList.toggle('hfe-card-fit', !!body && /hfe-exchange/.test(body.className));
    m.hidden = false;
    document.body.classList.add('hfe-open');
  }
  function close(){ const m = $('hfe-modal'); if(m) m.hidden = true; document.body.classList.remove('hfe-open'); }
  const isOpen = () => { const m = $('hfe-modal'); return !!m && !m.hidden; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; };

  /* 📅 ช่วงวันของเทศกาล (อ่านจากปฏิทินกลาง js/shared/festivals.js — ห้ามเขียนวันซ้ำในไฟล์เทศกาล)
     เช่น "เล่นและแลกของได้ตั้งแต่วันที่ 1 ต.ค. – 2 พ.ย. 2569" · ข้ามปี (ธ.ค.→ม.ค.) ใช้ปีของวันเริ่ม */
  const TH_MON = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  function dateRange(){
    const F = window.OwlFestival, id = EV().id();
    const f = F && id ? F.info(id) : null; if(!f || !f.from || !f.to) return '';
    const [fm, fd] = f.from.split('-').map(Number), [tm, td] = f.to.split('-').map(Number);
    const now = new Date(), cur = (now.getMonth() + 1) * 100 + now.getDate();
    let y = now.getFullYear(); if(fm * 100 + fd > tm * 100 + td && cur <= tm * 100 + td) y--;
    const ty = (fm * 100 + fd > tm * 100 + td) ? y + 1 : y;
    return 'เล่นและแลกของได้ตั้งแต่วันที่ ' + fd + ' ' + TH_MON[fm - 1] + (ty !== y ? ' ' + (y + 543) : '')
         + ' – ' + td + ' ' + TH_MON[tm - 1] + ' ' + (ty + 543);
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

  /* ---------- ④ เริ่ม/หยุดตอนเข้า-ออกเมือง ---------- */
  let welcomeT = null;
  function seenKey(){ return (EV() ? EV().id() : '') + '-' + new Date().getFullYear(); }
  function start(){
    if(!active() || !K()) { refresh(); return; }
    refresh();
    clearTimeout(welcomeT);
    /* popup ต้อนรับ: ครั้งแรกของเทศกาลนี้ในปีนี้ (ต่อเด็ก) · รอให้บทเรียนสอนเล่นจบก่อน ไม่ซ้อนกัน */
    const tryShow = (n)=>{
      if(!K().ready() || isOpen()) return;
      if(K().tutorBusy()){ if(n < 40) welcomeT = setTimeout(()=>tryShow(n + 1), 3000); return; }
      const d = K().load();
      const seen = Array.isArray(d.festSeen) ? d.festSeen : [];
      if(seen.indexOf(seenKey()) >= 0) return;
      K().save({festSeen: seen.concat([seenKey()])});
      openWelcome();
    };
    welcomeT = setTimeout(()=>tryShow(0), 1200);
  }
  function stop(){ clearTimeout(welcomeT); close(); refresh(); }

  window.HouseFestUI = {start, stop, refresh, openWelcome, openDetails, openExchange, close, isOpen, pages, exItems};
})();
