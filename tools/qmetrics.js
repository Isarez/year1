/* ================================================================================
   📊 วัดคุณภาพ/ความหลากหลายของคลังโจทย์ควิซ (ต่อยอดจากสคริปต์งานวิจัย research/วิธีคิด · 2026-12-01)
   ใช้:  node tools/qmetrics.js                  ทุกชั้น
         node tools/qmetrics.js p3 p4            เฉพาะชั้น (prep p1 … p6)
         node tools/qmetrics.js --cat p3-math2   เฉพาะหมวด (ใส่ได้หลายตัว)
         node tools/qmetrics.js --json           พิมพ์เป็น JSON (เอาไปเทียบก่อน/หลังเติมโจทย์)
         node tools/qmetrics.js --fail           ออกด้วย exit 1 ถ้ามีหมวดตกเกณฑ์ข้อ 4.3 ของรายงาน
   รันจาก root ของโปรเจกต์ (อ่าน js/data-cats-*.js + js/qbank/*.js จาก process.cwd())

   คอลัมน์ต่อหมวด (เกณฑ์ผ่านจากรายงานข้อ 4.3 อยู่ในวงเล็บ):
     n        จำนวนข้อ
     k        วิธีคิดที่ติดป้ายไว้ไม่ซ้ำ (ข้อใหม่ทุกข้อต้องมี `k`) · tag% = สัดส่วนข้อที่มี k
     arch8    จำนวนวิธีคิดที่มี ≥ 8 ข้อ (ใช้ `k` ถ้ามี ไม่งั้นเดาด้วยตัวจำแนกของงานวิจัย)   (≥ 6)
     top1     สัดส่วนข้อที่ใช้แม่แบบคำถามเดียวที่ใช้บ่อยสุด                                 (≤ 15%)
     tmpl%    "templatedShare" = สัดส่วนข้อที่อยู่ในแม่แบบที่ใช้ ≥ 5 ครั้ง
     long%    สัดส่วนข้อที่ "ตัวถูกยาวที่สุด" (ยาวกว่าตัวลวงทุกตัว · นับเป็น grapheme)        (≤ 30%)
     dup      ข้อซ้ำเป๊ะในหมวด (โจทย์+ตัวเลือก+รูป) · xdup = โจทย์+เฉลยซ้ำกับหมวดอื่นในชั้นเดียวกัน (= 0)
     ctx      ข้อที่อ้าง "ข้อที่แล้ว/ข้อก่อน" (= 0 — ข้อถูกสุ่มลำดับ)
   ================================================================================ */
const fs = require('fs');
const path = require('path');
const ROOT = process.cwd();
const GRADE_FILES = ['prep', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const GID = {prep:'prep-p1', p1:'p1', p2:'p2', p3:'p3', p4:'p4', p5:'p5', p6:'p6'};

/* ---------- โหลดคลัง ---------- */
function loadCats(){
  const files = ['data-cats-prep', 'data-cats-p1', 'data-cats-p2', 'data-cats-p3', 'data-cats-p4', 'data-cats-p5', 'data-cats-p6', 'data-cats']
    .map(f => fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8')).join('\n');
  const window = {}; const document = {createElement: () => ({}), head: {appendChild(){}}};
  return new Function('window', 'document', files + '\n;return {CATS, GRADES};')(window, document);
}
function loadBanks(){
  const banks = {};
  GRADE_FILES.forEach(g => {
    const f = path.join(ROOT, 'js', 'qbank', g + '.js');
    if(!fs.existsSync(f)) return;
    const window = {OwlQBank: {attach: (gid, map) => { Object.assign(banks, map); }}};
    new Function('window', fs.readFileSync(f, 'utf8'))(window);
  });
  return banks;
}

/* ---------- แม่แบบคำถาม (norm2 ของงานวิจัย) ---------- */
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍⃣]/gu;
function tmpl(q){
  let s = String(q || '').replace(EMOJI, '');
  s = s.replace(/[๐-๙]+/g, '#').replace(/\d[\d,]*(\.\d+)?/g, '#').replace(/#\s*\/\s*#/g, '#').replace(/[▢□_＿]+/g, '▢');
  s = s.replace(/"[^"]*"|“[^”]*”|'[^']*'|‘[^’]*’|«[^»]*»|「[^」]*」/g, '«Q»');
  s = s.replace(/[A-Za-z][A-Za-z'’\-]*/g, 'w').replace(/(w[\s,.?!]*)+/g, 'w ');
  s = s.replace(/#([\s,+\-×÷=<>?▢x*/.]*#)+/g, '#').replace(/[#▢]([\s+\-×÷=<>x*/]+[#▢])+/g, 'EXPR');
  return s.replace(/\s+/g, ' ').trim();
}

/* ---------- ตัวจำแนกวิธีคิดแบบหยาบ (ของงานวิจัย — ใช้เฉพาะข้อที่ยังไม่มี `k`) ---------- */
function subjectOf(id){
  if(/^(math|p\d-math\d|p\d-sign|p\d-est|prep-est)$/.test(id)) return 'คณิต';
  if(/^(thai|thai2|p\d-thai\d|p\d-spell)$/.test(id)) return 'ไทย';
  if(/^(english|p\d-eng\d|p3-engclock)$/.test(id)) return 'อังกฤษ';
  if(/^(animals|p\d-nature\d|p\d-sci\d)$/.test(id)) return 'วิทย์';
  if(/^(behavior|p\d-manners|p\d-emotion|p\d-social\d?|days)$/.test(id)) return 'สังคม';
  if(/^(iq\d|pattern|p\d-iq\d|p\d-odd|prep-odd|p\d-cause|prep-cause)$/.test(id)) return 'เชาวน์';
  if(/^(p\d-music\d|p\d-art\d)$/.test(id)) return 'ศิลป์';
  return 'อื่นๆ';
}
function classify(q, catId){
  const s = String(q.q || ''), sub = subjectOf(catId);
  if(q.img) return 'V';
  if(q.pattern || q.grid) return 'R1';
  if(q.bars) return 'A6';
  if(q.passage) return 'R6';
  if(/ไม่เข้าพวก/.test(s)) return 'R3';
  if(/สะกดถูก|เขียนถูก|สะกดผิด|เขียนผิด|ใช้.{0,12}ผิด|ข้อใดผิด|ผิดตรงไหน|ใครพูดถูก|ใครถูก|ใครผิด|คำนวณผิด/.test(s)) return 'R7';
  if(/Which sentence is correct|ประโยคใดถูกต้อง|Choose the correct|รูปพหูพจน์|plural|past (tense|form)|รูปอดีต/i.test(s)) return 'A8';
  if(/ตัวแปร|ทดลอง|สมมติฐาน|ควบคุม|ผลการทดลอง/.test(s)) return 'R13';
  if(/คำสั่ง.*(เดิน|เลี้ยว)|ทำซ้ำ|ลูป|อัลกอริทึม|โปรแกรม|บั๊ก|ขั้นตอนวิธี|โค้ด/.test(s)) return 'R10';
  if(/ประมาณ|ใกล้เคียง|ปัดเศษ|โดยประมาณ/.test(s) && sub !== 'ไทย') return 'A7';
  if(/แบบรูป|อนุกรม|ต่อไปคือ|ถัดไป|ตัวต่อไป|นับต่อ|นับทีละ|เลขถัดไป/.test(s)) return 'R1';
  if(/(:|คู่กับ).*(เหมือน|แล้ว).*(:|คู่กับ)/.test(s)) return 'R2';
  if(/หมุน|สะท้อนในกระจก|พับ|รูปคลี่|มองจาก|มองด้าน|ซ้ายมือ|ขวามือ|เลี้ยวขวา|เลี้ยวซ้าย/.test(s)) return 'R9';
  if(/แผนภูมิ|ตาราง|กราฟ|แผนที่|ปฏิทิน/.test(s) && /\d/.test(s)) return 'A6';
  if(/ข้อเท็จจริง|ข้อคิดเห็น|น่าเชื่อถือ|หลักฐาน|สมเหตุสมผล/.test(s)) return 'R8';
  if(/ดังนั้น|แสดงว่า|ใครอยู่|นั่งติด|คิวที่|โกหก|พูดจริง/.test(s)) return 'R4';
  if(/กี่วิธี|กี่แบบ|เป็นไปได้กี่|ความน่าจะเป็น/.test(s)) return 'R12';
  if(/เรียงลำดับ|ขั้นตอนแรก|ทำอะไรก่อน|เกิดขึ้นก่อน/.test(s)) return 'R14';
  if(/จะเกิดอะไร|ผลคือ|สาเหตุ|เพราะเหตุใด|เพราะอะไร|ทำไม|เหตุใด/.test(s)) return 'R5';
  if(/ควรทำอย่างไร|ควรพูด|ควรทำ|What do you say|What should|เหมาะสมที่สุด/.test(s)) return 'A5';
  if(/(▢|_{2,}|\.\.\.)/.test(s) && (sub === 'ไทย' || sub === 'อังกฤษ')) return 'A8';
  if(/▢/.test(s) && /[=\d]/.test(s)) return 'A3';
  if(/เหลือ|รวม|แบ่ง|คนละ|ทั้งหมด|ซื้อ|จ่าย|ทอน|ราคา/.test(s) && /\d/.test(s)) return (s.match(/\d+/g) || []).length >= 3 ? 'A2' : 'A1';
  if(/มากที่สุด|น้อยที่สุด|เรียงจาก|มากกว่า|น้อยกว่า/.test(s) && sub === 'คณิต') return 'A4';
  if(/[\d)]\s*[+\-×÷]\s*[\d(]/.test(s)) return 'K4';
  if(/เขียนเป็น|แปลว่า|ภาษาอังกฤษ|อ่านว่า|In English|How do you say|What time/.test(s)) return 'K3';
  if(/ข้อใดเป็น|คำใดเป็น|คำใดมี|ชนิดใด|ประเภทใด|กลุ่มใด|จัดเป็น|Which (one|word) is|สิ่งใด|ข้อใดมี/.test(s)) return 'K2';
  return 'K1';
}

/* ---------- วัด ---------- */
const seg = new Intl.Segmenter('th', {granularity: 'grapheme'});
const glen = s => [...seg.segment(String(s))].length;
const flat = a => Array.isArray(a) ? a.map(r => Array.isArray(r) ? r.join(',') : String(r)).join('/') : '';
const sigOf = q => [q.q || '', (q.choices || []).join('|'), q.img || '', flat(q.pattern), flat(q.grid), q.passage || ''].join('‖');

function measure(cat, qs){
  const n = qs.length;
  const tcount = {}, kset = new Set(), arch = {};
  let tagged = 0, longest = 0, dup = 0, ctx = 0;
  const seen = new Set();
  qs.forEach(q => {
    const t = tmpl(q.q); tcount[t] = (tcount[t] || 0) + 1;
    if(q.k){ tagged++; kset.add(q.k); }
    const a = q.k || classify(q, cat.id); arch[a] = (arch[a] || 0) + 1;
    const L = (q.choices || []).map(glen);
    const cl = L[q.correct], others = L.filter((_, i) => i !== q.correct);
    if(others.length && cl > Math.max(...others)) longest++;
    const sg = sigOf(q); if(seen.has(sg)) dup++; seen.add(sg);
    if(/ข้อที่แล้ว|ข้อก่อน|จากข้อ(ที่)?ผ่านมา|ข้อบน/.test(String(q.q || ''))) ctx++;
  });
  const tv = Object.values(tcount).sort((a, b) => b - a);
  return {
    id: cat.id, grade: cat.grade || 'prep-p1', name: cat.name, n,
    k: kset.size, tagPct: n ? tagged / n : 0,
    arch8: Object.values(arch).filter(v => v >= 8).length,
    top1: n ? (tv[0] || 0) / n : 0,
    tmplShare: n ? tv.filter(v => v >= 5).reduce((a, b) => a + b, 0) / n : 0,
    longPct: n ? longest / n : 0, dup, ctx, xdup: 0,
  };
}

function main(){
  const args = process.argv.slice(2);
  const asJson = args.includes('--json'), failMode = args.includes('--fail');
  const catIds = []; const grades = [];
  for(let i = 0; i < args.length; i++){
    if(args[i] === '--cat'){ catIds.push(args[++i]); continue; }
    if(args[i].startsWith('--')) continue;
    grades.push(GID[args[i]] || args[i]);
  }
  const {CATS} = loadCats();
  const banks = loadBanks();
  const rows = [];
  const byGradeAns = {};                       /* ชั้น → (โจทย์+เฉลย) → หมวด */
  CATS.filter(c => !c.mode && !c.type).forEach(c => {
    const qs = banks[c.id] || c.questions || [];
    if(!qs.length) return;
    const g = c.grade || 'prep-p1';
    const m = byGradeAns[g] = byGradeAns[g] || {};
    qs.forEach(q => {
      if(q.img) return;
      const key = String(q.q || '').trim() + '=>' + (q.choices || [])[q.correct];
      (m[key] = m[key] || new Set()).add(c.id);
    });
    if(grades.length && grades.indexOf(g) < 0) return;
    if(catIds.length && catIds.indexOf(c.id) < 0) return;
    rows.push(measure(c, qs));
  });
  rows.forEach(r => {
    const m = byGradeAns[r.grade] || {};
    r.xdup = Object.values(m).filter(s => s.size > 1 && s.has(r.id)).length;
  });
  const failOf = r => [r.arch8 < 6 && 'arch8<6', r.top1 > .15 && 'top1>15%', r.longPct > .30 && 'long>30%',
                       r.dup > 0 && 'dup', r.xdup > 0 && 'xdup', r.ctx > 0 && 'ctx'].filter(Boolean);
  if(asJson){
    console.log(JSON.stringify(rows.map(r => Object.assign({fail: failOf(r)}, r)), null, 1));
  }else{
    const pct = v => (v * 100).toFixed(0).padStart(3) + '%';
    const G = ['prep-p1', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
    G.forEach(g => {
      const rs = rows.filter(r => r.grade === g);
      if(!rs.length) return;
      const N = rs.reduce((a, r) => a + r.n, 0);
      const avg = k => rs.reduce((a, r) => a + r[k] * r.n, 0) / N;
      console.log('\n=== ' + g + ' · ' + rs.length + ' หมวด · ' + N + ' ข้อ · ติด k ' + pct(avg('tagPct'))
                + ' · top1 เฉลี่ย ' + pct(avg('top1')) + ' · ตัวถูกยาวสุด ' + pct(avg('longPct'))
                + ' · ผ่านเกณฑ์ ' + rs.filter(r => !failOf(r).length).length + '/' + rs.length);
      console.log('หมวด'.padEnd(16) + '   n   k  tag% arch8  top1 tmpl% long%  dup xdup ctx  ตกเกณฑ์');
      rs.forEach(r => console.log(r.id.padEnd(16) + String(r.n).padStart(4) + String(r.k).padStart(4) + ' ' + pct(r.tagPct)
        + String(r.arch8).padStart(5) + ' ' + pct(r.top1) + ' ' + pct(r.tmplShare) + ' ' + pct(r.longPct)
        + String(r.dup).padStart(5) + String(r.xdup).padStart(5) + String(r.ctx).padStart(4) + '  ' + failOf(r).join(' ')));
    });
  }
  if(failMode && rows.some(r => failOf(r).length)) process.exit(1);
}
if(require.main === module) main();
module.exports = {loadCats, loadBanks, tmpl, classify, measure};
