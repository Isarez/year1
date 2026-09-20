/* ตรวจคลังโจทย์ทุกชั้น: ตัวเลือกต้องมี 4 ตัวไม่ซ้ำ · index คำตอบถูกช่วง · มีคำอธิบาย · โจทย์ไม่ซ้ำในหมวดเดียวกัน
   ใช้: node tools/checkq.js            (ตรวจทุกไฟล์ใน js/qbank/) */
const fs = require('fs');
let bad = 0, n = 0, cats = 0;
fs.readdirSync('js/qbank').filter(f=>f.endsWith('.js')).forEach(f=>{
  global.window = {OwlQBank:{attach:(gid, map)=>{
    Object.keys(map).forEach(id=>{
      const arr = map[id]; cats++;
      const seen = new Set();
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
        const sig = String(q.q) + '|' + (q.choices||[]).join('|') + '|' + (q.img || '');
        if(seen.has(sig)){ console.log('❌ โจทย์ซ้ำทั้งชุดในหมวด ' + where); bad++; }
        seen.add(sig);
      });
    });
  }}};
  new Function('window', fs.readFileSync('js/qbank/' + f, 'utf8'))(global.window);
});
console.log((bad ? '❌ พบปัญหา ' + bad + ' จุด' : '✅ ผ่านหมด') + ' · ตรวจ ' + n + ' ข้อ / ' + cats + ' หมวด');
process.exit(bad ? 1 : 0);
