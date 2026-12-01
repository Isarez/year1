/* ================================================================================
   🧩 ส่วนเสริมของโจทย์ควิซ (ระลอก 0 ของงานวิจัยคลังโจทย์ · 2026-12-01)
   ตัววาดชุดเดียวที่ **หน้าทำโจทย์ (js/game-quiz.js) กับการ์ดเควสต์โหมดบ้าน (js/house.js) ใช้ร่วมกัน**
   ⇒ โจทย์จากคลังเดียวกันหน้าตาเหมือนกันทั้ง 2 ที่ · เพิ่มชนิดใหม่แก้ที่นี่ที่เดียว

   ฟิลด์ใหม่ของโจทย์ (ทุกตัว optional — ข้อเดิม 11,000 ข้อที่ไม่มีฟิลด์พวกนี้ต้องหน้าตาเหมือนเดิมเป๊ะ):
     passage  เรื่องให้อ่าน → กล่องเลื่อนอ่านได้เหนือคำถาม (ข้อที่ใช้เรื่องเดียวกันมี pid เดียวกัน)
     grid     ตาราง N×M ของ emoji · ช่องที่หายใช้ '❓' (ไฮไลต์ให้)
              🔒 **วาดเป็น emoji จริง ห้ามแปลงเป็น SVG** — ตัวเลือกเป็น emoji ⇒ "โจทย์กับคำตอบต้องเป็นของชุดเดียวกัน"
     bars     {unit, items:[{label, v, e?}]} → แผนภูมิแท่ง SVG (เริ่มที่ 0 เสมอ · มีตัวเลขบนแท่ง)
     numline  {from, to, step, marks:[{v, label}]} → เส้นจำนวน SVG
              ⚠ ตัวเลขใต้ขีดที่มีป้ายกำกับ (เช่น '?') ถูกซ่อน ไม่งั้นเฉลยโผล่ใต้เครื่องหมายคำถาม
     say      ข้อความที่ปุ่ม 🔊 อ่านแทน q (โจทย์ฟังเสียงในคำของเตรียม ป.1 – ป.1)
   ปุ่ม 🔊 ฟังโจทย์: อ่าน `say` ถ้ามี ไม่งั้นอ่าน (เรื่อง +) คำถาม · **ไม่อ่านตัวเลือกเด็ดขาด**
     ภาษาไทย/อังกฤษปนกันได้ — ตัดเป็นช่วงแล้วอ่านด้วยเสียงของภาษานั้น (js/shared/speech.js)
     เครื่องที่ไม่มี speechSynthesis = ไม่มีปุ่ม

   ⚠ ข้อความทุกชิ้นใส่ผ่าน textContent / escape เสมอ · ไฟล์นี้ไม่มี state ของเกม
   ⚠ โหลดหลัง js/shared/speech.js + js/shared/icons.js และก่อน js/game-quiz.js
   ================================================================================ */
window.OwlQuizExtras = (function(){
  'use strict';
  const ESC = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ESC[c]);
  const fmt = v => {
    const n = Number(v);
    if(!isFinite(n)) return esc(v);
    return Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n).toLocaleString('en-US')
                                              : String(Math.round(n * 100) / 100);
  };
  function div(cls){ const d = document.createElement('div'); d.className = cls; return d; }

  /* ฟิลด์ใหม่ที่วาดได้ — ใช้เช็คว่าข้อนี้ "มีของใหม่" ไหม */
  function hasVisual(q){
    return !!(q && ((Array.isArray(q.grid) && q.grid.length) || (q.bars && Array.isArray(q.bars.items) && q.bars.items.length)
                    || (q.numline && isFinite(q.numline.from) && isFinite(q.numline.to))));
  }

  /* ---------- 📖 เรื่องให้อ่าน ---------- */
  function passageEl(q){
    if(!q || !q.passage) return null;
    const box = div('q-passage');
    const h = div('q-passage-h'); h.textContent = 'อ่านเรื่องนี้ก่อนนะ';
    const t = div('q-passage-t'); t.textContent = String(q.passage);
    box.appendChild(h); box.appendChild(t);
    box.setAttribute('tabindex', '0');            /* เลื่อนด้วยคีย์บอร์ดได้ */
    return box;
  }

  /* ---------- 🔲 ตาราง emoji ---------- */
  function gridEl(grid){
    const rows = grid.filter(r => Array.isArray(r));
    const cols = Math.max(1, ...rows.map(r => r.length));
    const g = div('q-grid');
    g.style.setProperty('--cols', cols);
    rows.forEach(r => {
      for(let i = 0; i < cols; i++){
        const v = r[i] == null ? '' : String(r[i]);
        const c = document.createElement('span');
        const miss = v.replace(/️/g, '') === '❓' || v === '?';
        c.className = 'q-grid-cell' + (miss ? ' q-grid-missing' : '');
        c.textContent = v;                          /* 🔒 emoji จริง ห้ามแปลงเป็น SVG */
        g.appendChild(c);
      }
    });
    return g;
  }

  /* ---------- 📊 แผนภูมิแท่ง ---------- */
  const BAR_COL = [['#7EC6F5', '#3F8FCB'], ['#F6A6B2', '#D2667A'], ['#FFD36E', '#D9A231'], ['#9ED89A', '#58A452'],
                   ['#C3A6F0', '#8C68C9'], ['#F7B27A', '#D07A3B'], ['#7FD6C8', '#3EA394'], ['#F2A0D8', '#C35FA6']];
  function niceStep(max){
    if(max <= 0) return 1;
    const raw = max / 5, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }
  function barsSvg(bars){
    const items = (bars.items || []).filter(it => it && isFinite(it.v)).slice(0, 10);
    const n = Math.max(1, items.length);
    const W = Math.max(300, 58 + n * 70), H = 262;
    const L = 50, R = 12, T = 36, B = 70, PH = H - T - B, PW = W - L - R;
    const maxV = Math.max(0, ...items.map(it => Number(it.v)));
    const step = niceStep(maxV), top = Math.max(step, Math.ceil(maxV / step) * step);
    const y = v => T + PH * (1 - v / top);
    let s = '<svg class="q-bars-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + Math.round(W * 1.35) + 'px"'
          + ' role="img" aria-label="แผนภูมิแท่ง">';
    if(bars.unit) s += '<text x="8" y="20" font-size="15" font-weight="700" fill="#8A7B6C">หน่วย: ' + esc(bars.unit) + '</text>';
    for(let v = 0; v <= top + 1e-9; v += step){
      const yy = y(v).toFixed(1);
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" stroke="#E8DCC6" stroke-width="1.5"'
         + (v ? ' stroke-dasharray="5 5"' : '') + '/>'
         + '<text x="' + (L - 8) + '" y="' + (Number(yy) + 5) + '" font-size="14" text-anchor="end" fill="#8A7B6C">' + fmt(v) + '</text>';
    }
    const slot = PW / n, bw = Math.min(48, slot * .62);
    items.forEach((it, i) => {
      const c = BAR_COL[i % BAR_COL.length], v = Number(it.v);
      const x = L + slot * i + (slot - bw) / 2, yt = y(Math.max(0, v)), h = Math.max(0, T + PH - yt);
      const cx = (x + bw / 2).toFixed(1);
      if(h > 0) s += '<path d="M' + x.toFixed(1) + ' ' + (T + PH) + 'V' + (yt + Math.min(8, h)).toFixed(1)
                   + 'q0 -' + Math.min(8, h).toFixed(1) + ' ' + Math.min(8, h).toFixed(1) + ' -' + Math.min(8, h).toFixed(1)
                   + 'H' + (x + bw - Math.min(8, h)).toFixed(1)
                   + 'q' + Math.min(8, h).toFixed(1) + ' 0 ' + Math.min(8, h).toFixed(1) + ' ' + Math.min(8, h).toFixed(1)
                   + 'V' + (T + PH) + 'z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2.4" stroke-linejoin="round"/>';
      s += '<text x="' + cx + '" y="' + (yt - 7).toFixed(1) + '" font-size="17" font-weight="700" text-anchor="middle" fill="#4A3F35">'
         + fmt(v) + '</text>';
      if(it.e) s += '<text x="' + cx + '" y="' + (H - 40) + '" font-size="26" text-anchor="middle">' + esc(it.e) + '</text>';
      s += '<text x="' + cx + '" y="' + (H - 12) + '" font-size="16" font-weight="700" text-anchor="middle" fill="#4A3F35">'
         + esc(it.label) + '</text>';
    });
    s += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (T + PH) + '" stroke="#B9A88F" stroke-width="2"/>';
    return s + '</svg>';
  }

  /* ---------- 📏 เส้นจำนวน ---------- */
  function numlineSvg(nl){
    const from = Number(nl.from), to = Number(nl.to);
    let step = Math.abs(Number(nl.step)) || 1;
    if(!(to > from)) return '';
    while((to - from) / step > 40) step *= 2;         /* กันขีดถี่จนอ่านไม่ออก */
    const ticks = [];
    for(let v = from; v <= to + step * 1e-6; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
    const W = Math.max(320, Math.min(640, 44 + ticks.length * 40)), H = 118, P = 26, Y = 70;
    const x = v => P + (v - from) / (to - from) * (W - 2 * P);
    const marks = (nl.marks || []).filter(m => m && isFinite(m.v));
    const markedAt = v => marks.some(m => Math.abs(Number(m.v) - v) < step * 1e-6 && m.label != null && m.label !== '');
    const every = Math.max(1, Math.ceil(ticks.length / 12));
    let s = '<svg class="q-numline-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + Math.round(W * 1.35) + 'px"'
          + ' role="img" aria-label="เส้นจำนวน">'
          + '<line x1="' + (P - 14) + '" x2="' + (W - P + 14) + '" y1="' + Y + '" y2="' + Y + '" stroke="#6B5A49" stroke-width="3" stroke-linecap="round"/>'
          + '<path d="M' + (P - 20) + ' ' + Y + 'l9 -6v12z M' + (W - P + 20) + ' ' + Y + 'l-9 -6v12z" fill="#6B5A49"/>';
    ticks.forEach((v, i) => {
      const xx = x(v).toFixed(1);
      s += '<line x1="' + xx + '" x2="' + xx + '" y1="' + (Y - 9) + '" y2="' + (Y + 9) + '" stroke="#6B5A49" stroke-width="2.4" stroke-linecap="round"/>';
      const show = (i % every === 0 || i === ticks.length - 1) && !markedAt(v);
      if(show) s += '<text x="' + xx + '" y="' + (Y + 32) + '" font-size="17" font-weight="700" text-anchor="middle" fill="#4A3F35">' + fmt(v) + '</text>';
    });
    marks.forEach(m => {
      const xx = x(Number(m.v)), lab = m.label == null ? '' : String(m.label);
      const q = lab.replace(/️/g, '') === '?' || lab === '❓';
      s += '<circle cx="' + xx.toFixed(1) + '" cy="' + Y + '" r="8" fill="#F0A14B" stroke="#B86A1E" stroke-width="2.4"/>';
      if(lab){
        const bw = Math.max(34, 14 + lab.length * 11);
        s += '<rect x="' + (xx - bw / 2).toFixed(1) + '" y="8" width="' + bw + '" height="34" rx="12" fill="' + (q ? '#FFFFFF' : '#FFF1D6') + '"'
           + ' stroke="#E59A5B" stroke-width="2.6"' + (q ? ' stroke-dasharray="5 4"' : '') + '/>'
           + '<path d="M' + (xx - 6).toFixed(1) + ' 42l6 10 6-10z" fill="#E59A5B"/>'
           + '<text x="' + xx.toFixed(1) + '" y="32" font-size="19" font-weight="700" text-anchor="middle" fill="#C9662A">' + esc(lab) + '</text>';
      }
    });
    return s + '</svg>';
  }

  /* ส่วนภาพทั้งหมดของข้อนี้ (ตาราง/แท่ง/เส้นจำนวน) — ไม่มี = null */
  function visualEl(q){
    if(!hasVisual(q)) return null;
    const box = div('q-visual-box');
    if(Array.isArray(q.grid) && q.grid.length) box.appendChild(gridEl(q.grid));
    if(q.bars && Array.isArray(q.bars.items) && q.bars.items.length){
      const b = div('q-bars'); b.innerHTML = barsSvg(q.bars); box.appendChild(b);
    }
    if(q.numline && isFinite(q.numline.from) && isFinite(q.numline.to)){
      const svg = numlineSvg(q.numline);
      if(svg){ const b = div('q-numline'); b.innerHTML = svg; box.appendChild(b); }
    }
    return box.childNodes.length ? box : null;
  }
  /* ตัวเลือกของข้อตารางเป็น emoji ⇒ ปุ่มต้องตัวใหญ่แบบเดียวกับแพทเทิร์น */
  function emojiChoices(q){ return !!(q && Array.isArray(q.grid) && q.grid.length); }

  /* ============================= 🔊 ฟังโจทย์ ============================= */
  const TH = /[฀-๿]/, EN = /[A-Za-z]/;
  const BLANK = '…';
  function cleanText(s){
    return String(s == null ? '' : s)
      .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍⃣]/gu, ' ')
      .replace(/_{2,}|＿+|▢+|□+/g, ' ' + BLANK + ' ')
      .replace(/\s+/g, ' ').trim();
  }
  /* ข้อความที่จะอ่าน — `say` ก่อน · ไม่งั้นเรื่อง + คำถาม · **ไม่รวมตัวเลือก** */
  function speechText(q){
    if(!q) return '';
    if(q.say) return cleanText(q.say);
    return cleanText([q.passage || '', q.q || ''].filter(Boolean).join('\n'));
  }
  /* ตัดเป็นช่วงภาษา (ไทย/อังกฤษ) — ตัวเลข/วรรคตอนติดไปกับช่วงที่กำลังอ่านอยู่ */
  function segments(text){
    const out = [];
    let cur = null, buf = '';
    for(const ch of String(text)){
      const lang = TH.test(ch) ? 'th' : (EN.test(ch) ? 'en' : null);
      if(lang && cur && lang !== cur){ out.push({lang:cur, text:buf}); buf = ''; }
      if(lang) cur = lang;
      buf += ch;
    }
    if(buf) out.push({lang: cur || 'th', text: buf});
    return out.map(sg => ({lang: sg.lang,
      text: sg.text.split(BLANK).join(sg.lang === 'en' ? ' blank ' : ' ช่องว่าง ').replace(/\s+/g, ' ').trim()}))
      .filter(sg => /[\p{L}\p{N}]/u.test(sg.text));
  }
  function canSpeak(){ return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); }
  function voicesKnown(){ try{ return speechSynthesis.getVoices().length > 0; }catch(e){ return false; } }
  function thaiVoice(){ try{ return typeof pickThaiVoice === 'function' ? pickThaiVoice() : null; }catch(e){ return null; } }
  function engVoice(){ try{ return typeof pickEnglishVoice === 'function' ? pickEnglishVoice() : null; }catch(e){ return null; } }
  /* ข้อที่ "ต้องฟังเท่านั้น" (`say`) ใช้ได้บนเครื่องนี้ไหม — ไม่มีเสียงพูด/ไม่มีเสียงไทย = ห้ามหยิบมาเป็นโจทย์
     (voices ยังโหลดไม่เสร็จ = ถือว่าใช้ได้ไปก่อน · ปุ่มจะบอกเองถ้ากดแล้วไม่มีเสียง) */
  function sayOk(q){
    if(!q || !q.say) return true;
    if(!canSpeak()) return false;
    if(TH.test(q.say) && voicesKnown() && !thaiVoice()) return false;
    return true;
  }

  let speakingBtn = null, spokeAny = false;
  function setSpeaking(b){
    if(speakingBtn && speakingBtn !== b) speakingBtn.classList.remove('is-speaking');
    speakingBtn = b || null;
    if(b) b.classList.add('is-speaking');
  }
  /* ⚠ ต้องเรียก cancel()+speak() ตรงๆ ในจังหวะกดปุ่ม (iOS Safari บล็อกเสียงที่ไม่ได้อยู่ใน user gesture)
     — กติกาเดียวกับ speakListenWord() ใน js/games-listen.js */
  function speak(text, btn){
    if(!canSpeak() || !text) return false;
    const ss = window.speechSynthesis;
    const segs = segments(text);
    if(!segs.length) return false;
    if(segs.some(sg => sg.lang === 'th') && voicesKnown() && !thaiVoice()){
      if(typeof showToast === 'function') showToast('🔇', 'เครื่องนี้ไม่มีเสียงพูดภาษาไทย ให้ผู้ใหญ่ช่วยอ่านให้นะ');
      return false;
    }
    try{ ss.cancel(); }catch(e){}
    try{ if(typeof primeSpeechOnce === 'function') primeSpeechOnce(); }catch(e){}
    spokeAny = true;
    setSpeaking(btn);
    segs.forEach((sg, i) => {
      const u = new SpeechSynthesisUtterance(sg.text);
      const v = sg.lang === 'en' ? engVoice() : thaiVoice();
      if(v) u.voice = v;
      u.lang = sg.lang === 'en' ? 'en-US' : 'th-TH';
      u.rate = sg.lang === 'en' ? .85 : .9;
      if(i === segs.length - 1) u.onend = u.onerror = () => { if(speakingBtn === btn) setSpeaking(null); };
      try{ ss.speak(u); }catch(e){}
    });
    return true;
  }
  /* หยุดเสียงที่ปุ่มนี้สั่งไว้ (เปลี่ยนข้อ/ออกจากเกม) — ไม่ไปตัดเสียงของเกมอื่นถ้าเราไม่เคยพูด */
  function stop(){
    setSpeaking(null);
    if(!spokeAny || !canSpeak()) return;
    spokeAny = false;
    try{ window.speechSynthesis.cancel(); }catch(e){}
  }
  /* ปุ่ม 🔊 — big = เด็กเตรียม ป.1 – ป.1 (อ่านเองยังไม่คล่อง ปุ่มต้องเด่น มีคำกำกับ) */
  function speakButton(q, opt){
    opt = opt || {};
    const text = speechText(q);
    if(!canSpeak() || !text) return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'q-speak-btn' + (opt.big ? ' q-speak-big' : '') + (opt.cls ? ' ' + opt.cls : '');
    b.setAttribute('aria-label', 'ฟังโจทย์');
    const OI = window.OwlIcons;
    const ic = document.createElement('span');
    ic.className = 'q-speak-ic';
    ic.innerHTML = OI ? OI.htmlOr('ui-speaker', '🔊', opt.big ? 34 : 28) : '🔊';
    b.appendChild(ic);
    if(opt.big){ const t = document.createElement('span'); t.className = 'q-speak-tx'; t.textContent = 'ฟังโจทย์'; b.appendChild(t); }
    b.addEventListener('click', e => {
      e.stopPropagation();
      if(typeof playClick === 'function') try{ playClick(); }catch(er){}
      if(speakingBtn === b){ stop(); return; }    /* กดซ้ำตอนกำลังอ่าน = หยุด */
      speak(text, b);
    });
    return b;
  }

  return {passageEl, visualEl, gridEl, barsSvg, numlineSvg, hasVisual, emojiChoices,
          speechText, segments, cleanText, speak, stop, speakButton, sayOk, canSpeak};
})();
