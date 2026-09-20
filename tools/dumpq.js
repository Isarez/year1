/* ดูข้อความโจทย์ที่มีอยู่แล้วของหมวด (กันเขียนซ้ำ) — ใช้: node tools/dumpq.js <ชั้น> <catId...> */
const fs = require('fs');
const g = process.argv[2], ids = process.argv.slice(3);
global.window = {OwlQBank:{attach:(gid, map)=>{
  ids.forEach(id=>{ const a = map[id] || []; console.log('### ' + id + ' (' + a.length + ')');
    a.forEach(q=>console.log(' ' + q.q.replace(/\n/g, ' '))); });
}}};
new Function('window', fs.readFileSync('js/qbank/' + g + '.js', 'utf8'))(global.window);
