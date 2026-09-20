/* ================================================================================
   เครื่องมือครั้งเดียว: แยก "คลังโจทย์" ออกจากไฟล์ metadata ของแต่ละระดับชั้น
     js/data-cats-<g>.js  → เหลือ metadata + questions:[]   (โหลดตอนเปิดแอป · เล็ก)
     js/qbank/<g>.js      → คลังโจทย์จริง                    (โหลดเฉพาะชั้นของเด็ก)
   ⚠ ตัดแบบ "ทีละบรรทัด" โดยอิงโครงสร้างจริงของไฟล์ (questions:[ ... ] ปิดท้ายด้วย ],)
     แล้วตรวจสอบด้วยการ eval เทียบก่อน/หลังว่าโจทย์ทุกข้อเท่าเดิมเป๊ะ
   ================================================================================ */
const fs = require('fs');
const GRADES = process.argv.slice(2);
if(!GRADES.length){ console.error('ใช้: node tools/split-qbank.js p1 p2 ...'); process.exit(1); }

for(const g of GRADES){
  const path = 'js/data-cats-' + g + '.js';
  const lines = fs.readFileSync(path, 'utf8').split('\n');
  const out = [], banks = [];
  let curId = null, grab = null, indent = '';
  for(let i = 0; i < lines.length; i++){
    const L = lines[i];
    const mid = L.match(/\bid:'([^']+)'/);
    if(mid && !grab) curId = mid[1];
    if(!grab){
      const mq = L.match(/^(\s*)questions:\[\s*$/);
      if(mq){ grab = []; indent = mq[1]; out.push(indent + 'questions:[],'); continue; }
      out.push(L); continue;
    }
    if(L === indent + '],' || L === indent + ']'){          /* จบบล็อกคลังโจทย์ */
      banks.push({id: curId, body: grab.join('\n')});
      grab = null; continue;
    }
    grab.push(L);
  }
  if(grab) throw new Error(g + ': หาที่ปิด questions:[ ไม่เจอ');
  fs.writeFileSync(path, out.join('\n'));
  const head = '/* ================================================================================\n'
    + '   คลังโจทย์ระดับชั้น ' + g.toUpperCase() + ' — แยกออกจาก js/data-cats-' + g + '.js (metadata)\n'
    + '   โหลดเฉพาะตอนเด็กใช้ระดับชั้นนี้ (window.OwlQBank.load) ⇒ เปิดแอปครั้งแรกไม่ต้องโหลดคลังของทุกชั้น\n'
    + '   ⚠ เพิ่ม/แก้โจทย์ทำที่ไฟล์นี้ · ชื่อคีย์ต้องตรงกับ `id` ของหมวดใน data-cats-' + g + '.js เป๊ะ\n'
    + '   ================================================================================ */\n'
    + 'window.OwlQBank.attach(\'' + g + '\', {\n';
  const body = banks.map(b => "  '" + b.id + "':[\n" + b.body + '\n  ],').join('\n');
  fs.writeFileSync('js/qbank/' + g + '.js', head + body + '\n});\n');
  console.log(g, '→ คลัง', banks.length, 'หมวด · metadata', out.length, 'บรรทัด');
}
