/* ตรวจคลังโจทย์ทุกชั้น: ตัวเลือกต้องมี 4 ตัวไม่ซ้ำ · index คำตอบถูกช่วง · มีคำอธิบาย · โจทย์ไม่ซ้ำในหมวดเดียวกัน
   + ฟิลด์ใหม่ (2026-12-01 · วาดด้วย js/quiz-extras.js): passage/pid · grid · bars · numline · say · k
   ใช้: node tools/checkq.js            (ตรวจทุกไฟล์ใน js/qbank/)
   วัดความหลากหลาย/ตัวลวง/แม่แบบซ้ำ ใช้ node tools/qmetrics.js (คนละหน้าที่กับไฟล์นี้) */
const fs = require('fs');
let bad = 0, n = 0, cats = 0;
/* ฟิลด์ที่อนุญาต — ⚠ ห้ามฟิลด์อื่น (กติกาของ brief คลังโจทย์ "หลายวิธีคิด") */
const FIELDS = new Set(['q', 'emoji', 'img', 'pattern', 'choices', 'correct', 'explain', 'tier',
                        'k', 'passage', 'pid', 'grid', 'bars', 'numline', 'say']);
/* รหัสวิธีคิด (รายงานวิจัยข้อ 3.3): K1-K4 · A1-A10 · R1-R19 (R6 แยกเป็น R6a/R6b/R6c/R6L) · L1 · L3 */
const K_CODE = /^(K[1-4]|A([1-9]|10)|R([1-57-9]|1[0-9])|R6[abcL]|L[13])$/;
const ZWJ = /\u200D/;
const isNum = v => typeof v === 'number' && isFinite(v);
/* ตรวจฟิลด์ใหม่ของข้อเดียว — คืนรายการปัญหา (ข้อความ) */
function checkNew(q){
  const err = [];
  Object.keys(q).forEach(f => { if(!FIELDS.has(f)) err.push('ฟิลด์ไม่รู้จัก "' + f + '"'); });
  if(!Number.isInteger(q.correct)) err.push('correct ต้องเป็นจำนวนเต็มตัวเดียว (ห้ามเลือกหลายข้อ)');
  if(q.tier != null && !(Number.isInteger(q.tier) && q.tier >= 1 && q.tier <= 5)) err.push('tier ต้องเป็น 1-5');
  if(q.k != null && !(typeof q.k === 'string' && K_CODE.test(q.k))) err.push('k ไม่ใช่รหัสวิธีคิดที่รู้จัก (' + q.k + ')');
  if(q.passage != null){
    if(typeof q.passage !== 'string' || !q.passage.trim()) err.push('passage ว่าง');
    else if(q.passage.length > 600) err.push('passage ยาวเกิน 600 ตัวอักษร (' + q.passage.length + ')');
  }
  if(q.pid != null && (typeof q.pid !== 'string' || !q.pid)) err.push('pid ต้องเป็นข้อความ');
  if(q.pid && !q.passage) err.push('มี pid แต่ไม่มี passage (ทุกข้อต้องมีเรื่องครบในตัวเอง)');
  if(q.say != null && (typeof q.say !== 'string' || !q.say.trim())) err.push('say ว่าง');
  if(q.grid != null){
    const g = q.grid;
    if(!Array.isArray(g) || g.length < 1 || g.length > 5 || !g.every(r => Array.isArray(r) && r.length >= 1 && r.length <= 5))
      err.push('grid ต้องเป็นตาราง 1-5 แถว × 1-5 ช่อง');
    else{
      if(new Set(g.map(r => r.length)).size !== 1) err.push('grid ทุกแถวต้องยาวเท่ากัน');
      const cells = [].concat(...g);
      if(cells.some(c => typeof c !== 'string' || !c)) err.push('grid มีช่องว่าง/ไม่ใช่ข้อความ');
      if(cells.filter(c => String(c).replace(/\uFE0F/g, '') === '❓').length !== 1) err.push("grid ต้องมีช่อง '❓' ช่องเดียว");
      if(cells.some(c => ZWJ.test(String(c)))) err.push('grid ห้ามใช้ emoji ลำดับ ZWJ');
    }
    if(q.emoji) err.push('ข้อที่มี grid ห้ามใส่ฟิลด์ emoji (ถูกแปลงเป็น SVG คนละทรงกับตัวเลือก)');
  }
  if(q.bars != null){
    const b = q.bars;
    if(!b || typeof b !== 'object' || !Array.isArray(b.items)) err.push('bars ต้องเป็น {unit, items:[…]}');
    else{
      Object.keys(b).forEach(f => { if(f !== 'unit' && f !== 'items') err.push('bars มีฟิลด์ไม่รู้จัก "' + f + '"'); });
      if(b.unit != null && typeof b.unit !== 'string') err.push('bars.unit ต้องเป็นข้อความ');
      if(b.items.length < 2 || b.items.length > 8) err.push('bars ต้องมี 2-8 แท่ง');
      b.items.forEach((it, i) => {
        if(!it || typeof it.label !== 'string' || !it.label) err.push('bars แท่งที่ ' + (i + 1) + ' ไม่มี label');
        if(!it || !isNum(it.v) || it.v < 0) err.push('bars แท่งที่ ' + (i + 1) + ' ค่า v ต้องเป็นตัวเลข ≥ 0');
        if(it) Object.keys(it).forEach(f => { if(!['label', 'v', 'e'].includes(f)) err.push('bars แท่งที่ ' + (i + 1) + ' มีฟิลด์ไม่รู้จัก "' + f + '"'); });
      });
    }
  }
  if(q.numline != null){
    const nl = q.numline;
    if(!nl || !isNum(nl.from) || !isNum(nl.to) || !isNum(nl.step)) err.push('numline ต้องมี from/to/step เป็นตัวเลข');
    else{
      if(!(nl.to > nl.from)) err.push('numline: to ต้องมากกว่า from');
      if(!(nl.step > 0)) err.push('numline: step ต้อง > 0');
      const ticks = (nl.to - nl.from) / nl.step;
      if(nl.step > 0 && Math.abs(ticks - Math.round(ticks)) > 1e-6) err.push('numline: (to-from) หารด้วย step ไม่ลงตัว');
      if(ticks > 40) err.push('numline: ขีดเกิน 40 ขีด (อ่านไม่ออก)');
      if(!Array.isArray(nl.marks) || !nl.marks.length) err.push('numline ต้องมี marks อย่างน้อย 1 จุด');
      else nl.marks.forEach((m, i) => {
        if(!m || !isNum(m.v) || m.v < nl.from || m.v > nl.to) err.push('numline mark ' + (i + 1) + ' อยู่นอกเส้น');
      });
      Object.keys(nl).forEach(f => { if(!['from', 'to', 'step', 'marks'].includes(f)) err.push('numline มีฟิลด์ไม่รู้จัก "' + f + '"'); });
    }
  }
  return err;
}
const pidHome = {};
fs.readdirSync('js/qbank').filter(f=>f.endsWith('.js')).forEach(f=>{
  global.window = {OwlQBank:{attach:(gid, map)=>{
    Object.keys(map).forEach(id=>{
      const arr = map[id]; cats++;
      const seen = new Set();
      const pidPassage = {};           /* pid → passage (ข้อเรื่องเดียวกันต้องมีเรื่องเหมือนกันเป๊ะ) */
      arr.forEach((q, i)=>{
        n++;
        const where = f.replace('.js','') + '/' + id + ' ข้อ ' + (i+1) + ': ' + String(q && q.q).slice(0, 40);
        /* ⚠ รูโหว่ในอาเรย์ (เช่น [,{…}] จากจุลภาคเกิน) — JSON/loop ข้ามไปเงียบๆ ต้องจับให้เจอ */
        if(!q){ console.log('❌ ช่องว่างในอาเรย์ (จุลภาคเกิน) ' + where); bad++; return; }
        if(!q.q) { console.log('❌ ไม่มีคำถาม ' + where); bad++; }
        if(!Array.isArray(q.choices) || q.choices.length !== 4){ console.log('❌ ตัวเลือกไม่ใช่ 4 ตัว (' + (q.choices||[]).length + ') ' + where); bad++; }
        else if(new Set(q.choices).size !== 4){ console.log('❌ ตัวเลือกซ้ำ ' + where); bad++; }
        if(q.correct == null || q.correct < 0 || q.correct >= (q.choices||[]).length){ console.log('❌ index คำตอบผิด ' + where); bad++; }
        if(!q.explain){ console.log('❌ ไม่มีคำอธิบาย ' + where); bad++; }
        /* กันตัวเลือกที่เผลอเขียนคำอธิบาย/คำสั่งปนเข้าไป (เช่น "… ไม่ใช่", "เลือก …") — ต้องเป็นคำตอบล้วนๆ */
        if((q.choices||[]).some(c => /ไม่ใช่คำนี้|ไม่ถูกต้อง|ไม่ใช่ ·|ไม่มีรูปนี้|เลือก "/.test(String(c)))){ console.log('❌ ตัวเลือกมีข้อความอธิบายปน ' + where); bad++; }
        /* ⚠ คลังเดิมตั้งใจใช้ข้อความโจทย์ซ้ำได้ (เช่น "สิ่งใดไม่เข้าพวก?" คนละชุดตัวเลือก · "What time is it?" คนละรูป)
           ⇒ "ซ้ำ" = โจทย์ + ตัวเลือก + รูป เหมือนกันทั้งชุดเท่านั้น */
        checkNew(q).forEach(m => { console.log('❌ ' + m + ' ' + where); bad++; });
        if(q.pid){
          const own = pidPassage[q.pid];
          if(own != null && own !== q.passage){ console.log('❌ pid "' + q.pid + '" มี passage ไม่ตรงกับข้ออื่นของเรื่องเดียวกัน ' + where); bad++; }
          if(own == null) pidPassage[q.pid] = q.passage;
          const at = pidHome[q.pid];
          if(at && at !== f + '/' + id){ console.log('❌ pid "' + q.pid + '" ใช้ซ้ำข้ามหมวด (' + at + ') ' + where); bad++; }
          pidHome[q.pid] = f + '/' + id;
        }
        const sig = String(q.q) + '|' + (q.choices||[]).join('|') + '|' + (q.img || '')
                  + (q.grid ? '|' + JSON.stringify(q.grid) : '') + (q.passage ? '|' + q.passage : '');
        if(seen.has(sig)){ console.log('❌ โจทย์ซ้ำทั้งชุดในหมวด ' + where); bad++; }
        seen.add(sig);
      });
      /* 🌟 โจทย์ท้าทาย (tier 5) ต้องอยู่ท้ายหมวดเป็นก้อนเดียว — โหมดบ้านอ่านลำดับในคลังเป็นลำดับความยาก
         (ไล่ง่าย→ยาก) ข้อ tier 5 ที่ค้างกลางหมวดจะโผล่กลางเควสต์ก่อนข้อ tier 3 (เจอจริง 4 หมวดใน ป.5 ตอนรวมงาน) */
      const t5 = arr.map((q, i) => q && q.tier === 5 ? i : -1).filter(i => i >= 0);
      if(t5.length && t5[0] !== arr.length - t5.length){
        console.log('❌ ข้อ tier 5 ต้องอยู่ท้ายหมวดทั้งหมด ' + f.replace('.js','') + '/' + id + ' (ข้อที่ ' + t5.map(i => i + 1).join(',') + ' จาก ' + arr.length + ')'); bad++;
      }
    });
  }}};
  new Function('window', fs.readFileSync('js/qbank/' + f, 'utf8'))(global.window);
});
console.log((bad ? '❌ พบปัญหา ' + bad + ' จุด' : '✅ ผ่านหมด') + ' · ตรวจ ' + n + ' ข้อ / ' + cats + ' หมวด');
if(require.main === module) process.exit(bad ? 1 : 0);
module.exports = {checkNew};
