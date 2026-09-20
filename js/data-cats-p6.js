/* ================================================================================
   หมวด/เกมของระดับชั้น ป.6
   ถูกนำไปต่อเป็นอาเรย์ CATS ตัวเดียวใน js/data-cats.js (ลำดับ = ลำดับการ์ดในหน้าหลัก)
   ================================================================================ */

const CATS_P6 = [
  /* ===================== ระดับชั้น ป.6 (grade:'p6') ===================== */
  /* อิงตัวชี้วัดแกนกลาง ป.6 จาก research/curriculum/ป6/ — ชั้นสูงสุดของประถม เนื้อหารวบยอด + แนวคิดใหม่
     คณิต = อัตราส่วน, ห.ร.ม./ค.ร.น., ปริมาตรทรงประกอบ, พื้นที่วงกลม, มุมภายในรูปหลายเหลี่ยม, แผนภูมิวงกลม
     ไทย = ชนิดประโยค (สามัญ/รวม/ซ้อน), กลอนสุภาพ, ระดับภาษา, คำหลายความหมาย, กลวิธีโน้มน้าวใจ
     English = reading เต็มเรื่อง + Why/How, directions, จำนวนถึง 1,000, adjectives
     สังคม = รัตนโกสินทร์, ประเทศเพื่อนบ้าน, ผู้ผลิต-ผู้บริโภค-ธนาคาร-รัฐบาล, กฎหมาย-ประชาธิปไตย
     วิทย์ = สารอาหาร-ระบบย่อยอาหาร, การแยกสาร-แรงไฟฟ้า, วงจรไฟฟ้า-เงามืดเงามัว, อุปราคา-อวกาศ, หิน-มรสุม-ภัยธรรมชาติ
     ทุกหมวด quiz คลัง 24 ข้อ (tier 9/9/6) poolPick:10 — tier 3 = เนื้อหาเชื่อมต่อ ม.1 เท่านั้น */

  /* ---------- คณิต ป.6 : 5 หมวด ---------- */
  {
    id:'p6-math1', name:'คณิต ป.6 · เศษส่วน ทศนิยม และการเรียงลำดับ', emoji:'📌', icon:'assets/icons/p6-math1.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-math2', name:'คณิต ป.6 · อัตราส่วน', emoji:'📎', icon:'assets/icons/p6-math2.svg', color:'#5E3FE0', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-math3', name:'คณิต ป.6 · ห.ร.ม. และ ค.ร.น.', emoji:'🔱', icon:'assets/icons/p6-math3.svg', color:'#4A2FC0', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-math4', name:'คณิต ป.6 · ร้อยละและโจทย์หลายขั้นตอน', emoji:'💼', icon:'assets/icons/p6-math4.svg', color:'#3A24A0', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-math5', name:'คณิต ป.6 · ปริมาตร พื้นที่ และวงกลม', emoji:'🪟', icon:'assets/icons/p6-math5.svg', color:'#2C1A80', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ภาษาไทย ป.6 : 4 หมวด ---------- */
  {
    id:'p6-thai1', name:'ภาษาไทย ป.6 · ชนิดของคำและชนิดของประโยค', emoji:'📁', icon:'assets/icons/p6-thai1.svg', color:'#EF5DA8', light:'#FCE0EF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-thai2', name:'ภาษาไทย ป.6 · สำนวนและคำหลายความหมาย', emoji:'📂', icon:'assets/icons/p6-thai2.svg', color:'#E14E9A', light:'#FCE0EF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-thai3', name:'ภาษาไทย ป.6 · กลอนสุภาพและระดับภาษา', emoji:'🗄️', icon:'assets/icons/p6-thai3.svg', color:'#D63D8C', light:'#FCE0EF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-thai4', name:'ภาษาไทย ป.6 · อ่านวิเคราะห์และรู้ทันการโน้มน้าว', emoji:'📡', icon:'assets/icons/p6-thai4.svg', color:'#C22E7E', light:'#FCE0EF', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- English ป.6 : 3 หมวด ---------- */
  {
    id:'p6-eng1', name:'English ป.6 · Reading with Why & How', emoji:'🗝️', icon:'assets/icons/p6-eng1.svg', color:'#0FB5AE', light:'#D5F5F2', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-eng2', name:'English ป.6 · Directions & Big Numbers', emoji:'🚦', icon:'assets/icons/p6-eng2.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-eng3', name:'English ป.6 · Adjectives & Polite Words', emoji:'🪁', icon:'assets/icons/p6-eng3.svg', color:'#0A7A75', light:'#D5F5F2', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- สังคมศึกษา ป.6 : 4 หมวด ---------- */
  {
    id:'p6-social1', name:'สังคม ป.6 · รัตนโกสินทร์และบุคคลสำคัญ', emoji:'⚱️', icon:'assets/icons/p6-social1.svg', color:'#F6A609', light:'#FEEFC9', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-social2', name:'สังคม ป.6 · ประเทศเพื่อนบ้านและภูมิศาสตร์ไทย', emoji:'🗻', icon:'assets/icons/p6-social2.svg', color:'#E5893B', light:'#FEEFC9', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-social3', name:'สังคม ป.6 · ผู้ผลิต ผู้บริโภค และระบบเศรษฐกิจ', emoji:'🏗️', icon:'assets/icons/p6-social3.svg', color:'#D2762B', light:'#FEEFC9', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-social4', name:'สังคม ป.6 · กฎหมาย พลเมือง และประชาธิปไตย', emoji:'🧳', icon:'assets/icons/p6-social4.svg', color:'#B9631F', light:'#FEEFC9', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- วิทยาศาสตร์ ป.6 : 5 หมวด ---------- */
  {
    id:'p6-sci1', name:'วิทยาศาสตร์ ป.6 · สารอาหารและระบบย่อยอาหาร', emoji:'🩺', icon:'assets/icons/p6-sci1.svg', color:'#2FA36B', light:'#D9F2E4', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-sci2', name:'วิทยาศาสตร์ ป.6 · การแยกสารและแรงไฟฟ้า', emoji:'🥽', icon:'assets/icons/p6-sci2.svg', color:'#3FA9C9', light:'#D9F0F8', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-sci3', name:'วิทยาศาสตร์ ป.6 · วงจรไฟฟ้าและเงามืดเงามัว', emoji:'🔌', icon:'assets/icons/p6-sci3.svg', color:'#2E86C1', light:'#D6EAF8', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-sci4', name:'วิทยาศาสตร์ ป.6 · อุปราคาและเทคโนโลยีอวกาศ', emoji:'🛰️', icon:'assets/icons/p6-sci4.svg', color:'#1F8FA3', light:'#D9F0F8', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-sci5', name:'วิทยาศาสตร์ ป.6 · หิน ลมมรสุม และภัยธรรมชาติ', emoji:'🏔️', icon:'assets/icons/p6-sci5.svg', color:'#8E6E3C', light:'#F3EADA', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เชาวน์ / ศิลปะ ป.6 : 3 หมวด ---------- */
  {
    id:'p6-iq1', name:'เชาวน์ ป.6 · ตรรกะและการคิดเชิงคำนวณ', emoji:'🧰', icon:'assets/icons/p6-iq1.svg', color:'#2FB673', light:'#D6F3E4', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-iq2', name:'เชาวน์ ป.6 · มิติสัมพันธ์และแผนภูมิวงกลม', emoji:'🪆', icon:'assets/icons/p6-iq2.svg', color:'#1F9C60', light:'#D6F3E4', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p6-art1', name:'ศิลปะ ป.6 · องค์ประกอบศิลป์และงานสร้างสรรค์', emoji:'🧶', icon:'assets/icons/p6-art1.svg', color:'#FF7A45', light:'#FFE4D6', grade:'p6', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เกม AR ป.6 (ประโยคยาว 7-9 คำ) ---------- */
  {
    id:'p6-math-ar', name:'คิดเลขเร็ว ป.6', emoji:'🔋', icon:'assets/icons/p6-math-ar.svg', color:'#5E3FE0', light:'#E9E3FF',
    type:'ar', mode:'math', levels:10, mathTiers:[[4,15],[8,25],[12,40]], mathOps:['×','÷'], mathChoices:4, grade:'p6', isNew:true
  },
  {
    id:'p6-thai-sentence', name:'ภาษาไทย ป.6 · ต่อประโยคซับซ้อน', emoji:'🪝', icon:'assets/icons/p6-thai-sentence.svg', color:'#D63D8C', light:'#FCE0EF',
    type:'ar', lang:'th', sentenceLens:[7,8,9], levels:10, grade:'p6', isNew:true
  },
  {
    id:'p6-eng-sentence', name:'English ป.6 · Complex Sentences', emoji:'🎽', icon:'assets/icons/p6-eng-sentence.svg', color:'#0A7A75', light:'#D5F5F2',
    type:'ar', lang:'en', sentenceLens:[7,8,9], levels:10, grade:'p6', isNew:true
  },
  {
    id:'p6-eng-match', name:'English ป.6 · โยงเส้นคำศัพท์', emoji:'⛓️', icon:'assets/icons/p6-eng-match.svg', color:'#0A8F89', light:'#D5F5F2',
    type:'ar', mode:'match', lang:'en', matchSet:'enPro', levels:10, grade:'p6', isNew:true
  },

  /* ---------- เกมฟัง ป.6 (คำยาว 7-9 ตัวอักษร / ประโยคเติมคำ 3 ช่อง) ---------- */
  {
    id:'p6-listen-en', name:'ฟังคำอังกฤษ ป.6', emoji:'🛎️', icon:'assets/icons/p6-listen-en.svg', color:'#6C5CE7', light:'#E6E1FB',
    type:'listen', mode:'nohint', wordLens:[7,8,9], levels:10, grade:'p6', isNew:true
  },
  {
    id:'p6-listen-th', name:'ฟังสะกดคำไทย ป.6', emoji:'🪔', icon:'assets/icons/p6-listen-th.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'nohint', lang:'th', wordLens:[7,8,9], levels:10, grade:'p6', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.6 — ประโยคอังกฤษยาว มีคำถาม Why/How และคำบอกทิศทาง */
    id:'p6-cloze1', name:'ฟังประโยคเติมคำ ป.6 · 1', emoji:'🪩', icon:'assets/icons/p6-cloze1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en7', clozeBlanks:[2,3,3], clozeDecoys:[5,5,6], levels:10, grade:'p6', isNew:true
  },
  {
    id:'p6-cloze2', name:'ฟังประโยคเติมคำ ป.6 · 2', emoji:'🎰', icon:'assets/icons/p6-cloze2.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en7', clozeBlanks:[3,3,4], clozeDecoys:[5,6,6], levels:10, grade:'p6', isNew:true
  },

  /* ---------- เกมฝึกทักษะ ป.6 (reuse engine เดิม + คลังใหม่ของ ป.6) ---------- */
  { id:'p6-fraction', name:'เศษส่วน-อัตราส่วน ป.6', emoji:'🥥', icon:'assets/icons/p6-fraction.svg', color:'#E1503A', light:'#FBDBD4', type:'skill', mode:'fraction', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-money', name:'ร้านค้าและส่วนลด ป.6', emoji:'🫘', icon:'assets/icons/p6-money.svg', color:'#D98E2B', light:'#FBEBCB', type:'skill', mode:'money', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-balance', name:'ตาชั่งสมดุล ป.6', emoji:'🔧', icon:'assets/icons/p6-balance.svg', color:'#7C8CFF', light:'#E4E8FF', type:'skill', mode:'balance', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-memory', name:'จับคู่โดมิโน ป.6', emoji:'🧅', icon:'assets/icons/p6-memory.svg', color:'#E0764C', light:'#FBE3D4', type:'skill', mode:'memory', levels:3, memoryPairs:[12,14,16], handPlay:true, grade:'p6', isNew:true },
  { id:'p6-timeline', name:'เส้นเวลารัตนโกสินทร์', emoji:'🕌', icon:'assets/icons/p6-timeline.svg', color:'#B07A2E', light:'#F5E7CE', type:'skill', mode:'timeline', timelineTag:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-coord', name:'พิกัดแผนที่ประเทศไทย', emoji:'🚁', icon:'assets/icons/p6-coord.svg', color:'#C77D2E', light:'#F6E7CF', type:'skill', mode:'coord', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-chart', name:'อ่านแผนภูมิและสถิติ ป.6', emoji:'🪛', icon:'assets/icons/p6-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-area', name:'พื้นที่และปริมาตร ป.6', emoji:'🧱', icon:'assets/icons/p6-area.svg', color:'#E0904C', light:'#FBE7D4', type:'skill', mode:'area', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-angle', name:'มุมภายในรูปหลายเหลี่ยม', emoji:'🛴', icon:'assets/icons/p6-angle.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'angle', hard:'p6', levels:10, grade:'p6', isNew:true },
  { id:'p6-code', name:'เขียนโปรแกรมมีเงื่อนไข ป.6', emoji:'🛠️', icon:'assets/icons/p6-code.svg', color:'#1B6E77', light:'#D3EBEE', type:'skill', mode:'code', codeSet:'p6a', codeLoop:true, codeCond:true, levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-sci', name:'แม่เหล็กแยกสารได้ไหม?', emoji:'🧴', icon:'assets/icons/p6-sci.svg', color:'#3FA9C9', light:'#D9F0F8', type:'skill', mode:'science', sciSet:'p6magnet', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-foodsort', name:'แยกสารอาหารให้พลังงาน', emoji:'🫒', icon:'assets/icons/p6-foodsort.svg', color:'#2FA36B', light:'#D9F2E4', type:'skill', mode:'sort', sortSet:'nutrient', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-trisort', name:'จำแนกรูปสามเหลี่ยม', emoji:'🕳️', icon:'assets/icons/p6-trisort.svg', color:'#6A4FE0', light:'#E7E2FC', type:'skill', mode:'sort', sortSet:'triangle', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-ef', name:'เชาวน์ ป.6 · นกฮูกสั่ง', emoji:'🪸', icon:'assets/icons/p6-ef.svg', color:'#17A65B', light:'#D6F3E4', type:'skill', mode:'ef', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },
  { id:'p6-world', name:'โลก ฤดูกาล และมรสุม', emoji:'🧯', icon:'assets/icons/p6-world.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'world', hard:'p6', levels:10, handPlay:true, grade:'p6', isNew:true },

  /* ---------- เกมใหม่จาก IDEA.md (mechanic หมุน/สลับตำแหน่ง) — ป.5-6 ---------- */
  { id:'p5-mirror', name:'กระจกวิเศษ ป.5', emoji:'🚿', icon:'assets/icons/p5-mirror.svg', color:'#C94FB6', light:'#F7DFF3', type:'skill', mode:'mirror', levels:10, grade:'p5', isNew:true },
  { id:'p5-order', name:'เรียงลำดับวิเศษ ป.5', emoji:'🧹', icon:'assets/icons/p5-order.svg', color:'#4A9EDF', light:'#DCEEFB', type:'skill', mode:'order', orderTag:'p5', levels:10, grade:'p5', isNew:true },
  { id:'p6-circuit', name:'ต่อวงจรไฟฟ้า ป.6', emoji:'🕯️', icon:'assets/icons/p6-circuit.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'circuit', levels:10, grade:'p6', isNew:true },
  { id:'p6-tangram', name:'แท็งแกรมวิเศษ ป.6', emoji:'🪵', icon:'assets/icons/p6-tangram.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'tangram', levels:10, grade:'p6', isNew:true },
  { id:'p6-mirror', name:'กระจกวิเศษ ป.6', emoji:'🛁', icon:'assets/icons/p6-mirror.svg', color:'#C94FB6', light:'#F7DFF3', type:'skill', mode:'mirror', levels:10, grade:'p6', isNew:true },
  { id:'p6-order', name:'เรียงลำดับวิเศษ ป.6', emoji:'🧻', icon:'assets/icons/p6-order.svg', color:'#4A9EDF', light:'#DCEEFB', type:'skill', mode:'order', orderTag:'p6', levels:10, grade:'p6', isNew:true },

  /* ---------- mechanic ที่เติมให้ครบตามตัวชี้วัดของแต่ละชั้น (รีวิว ป.1-6) ---------- */
  /* ป.1: ค 2.1 บอกจำนวนเงิน · ค 3.1 อ่านแผนภูมิรูปภาพ · วันในสัปดาห์-เดือน · จัดหมวดหมู่ · ลำดับเหตุการณ์ */
  { id:'p1-money', name:'ร้านค้าเหรียญแรก ป.1', emoji:'🎟️', icon:'assets/icons/p1-money.svg', color:'#D98E2B', light:'#FBEBCB', type:'skill', mode:'money', levels:10, handPlay:true, grade:'p1', isNew:true },
  { id:'p1-chart', name:'อ่านแผนภูมิรูปภาพ ป.1', emoji:'🩹', icon:'assets/icons/p1-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', levels:10, handPlay:true, grade:'p1', isNew:true },
  { id:'p1-calendar', name:'ปฏิทินของหนู ป.1', emoji:'🪀', icon:'assets/icons/p1-calendar.svg', color:'#E67E9C', light:'#FBE1EA', type:'skill', mode:'calendar', levels:10, handPlay:true, grade:'p1', isNew:true },
  { id:'p1-sort', name:'แยกสัตว์ บก-น้ำ-ปีก ป.1', emoji:'🪤', icon:'assets/icons/p1-sort.svg', color:'#4E9A51', light:'#DCEFD9', type:'skill', mode:'sort', sortSet:'landsea', levels:10, handPlay:true, grade:'p1', isNew:true },
  { id:'p1-timeline', name:'เรียงเรื่องราว ป.1', emoji:'🛷', icon:'assets/icons/p1-timeline.svg', color:'#B07A2E', light:'#F5E7CE', type:'skill', mode:'timeline', timelineMax:4, levels:10, handPlay:true, grade:'p1', isNew:true },
  /* ป.2: ค 2.1 บอกเวลาเป็นนาที (ชั้นนี้ยังไม่มีเกมนาฬิกาเลย) · อ่านแผนภูมิรูปภาพ */
  { id:'p2-clock', name:'นาฬิกาบอกนาที ป.2', emoji:'💉', icon:'assets/icons/p2-clock.svg', color:'#4A9EDF', light:'#DCEEFB', type:'skill', mode:'clock', clockMode:2, levels:10, grade:'p2', isNew:true },
  { id:'p2-chart', name:'อ่านแผนภูมิรูปภาพ ป.2', emoji:'🫗', icon:'assets/icons/p2-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', levels:10, handPlay:true, grade:'p2', isNew:true },
  /* ป.3: ค 2.1 บอกเวลาและระยะเวลา · ชั่งน้ำหนัก · อ่านตารางและแผนภูมิ */
  { id:'p3-clock', name:'นาฬิกาและระยะเวลา ป.3', emoji:'🪥', icon:'assets/icons/p3-clock.svg', color:'#E0813F', light:'#FBE9D9', type:'skill', mode:'clock', clockMode:3, levels:10, grade:'p3', isNew:true },
  { id:'p3-balance', name:'ตาชั่งน้ำหนัก ป.3', emoji:'🪒', icon:'assets/icons/p3-balance.svg', color:'#7C8CFF', light:'#E4E8FF', type:'skill', mode:'balance', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-chart', name:'อ่านแผนภูมิแท่ง ป.3', emoji:'🧸', icon:'assets/icons/p3-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', levels:10, handPlay:true, grade:'p3', isNew:true },
  /* ป.4: ว 4.2 เขียนโปรแกรมอย่างง่าย (ชั้นนี้ยังไม่มีเกมเขียนโปรแกรมเลย) · เรียงลำดับจำนวน-เศษส่วน · ความสมมาตร */
  { id:'p4-code', name:'เขียนโปรแกรมพาหุ่นยนต์ ป.4', emoji:'🪃', icon:'assets/icons/p4-code.svg', color:'#1F7E88', light:'#D6EDF0', type:'skill', mode:'code', codeSet:'p3if', codeLoop:true, codeCond:true, levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-order', name:'เรียงลำดับวิเศษ ป.4', emoji:'🥁', icon:'assets/icons/p4-order.svg', color:'#4A9EDF', light:'#DCEEFB', type:'skill', mode:'order', orderTag:'p4', levels:10, grade:'p4', isNew:true },
  { id:'p4-mirror', name:'กระจกวิเศษ ป.4', emoji:'🪕', icon:'assets/icons/p4-mirror.svg', color:'#C94FB6', light:'#F7DFF3', type:'skill', mode:'mirror', levels:10, grade:'p4', isNew:true },
  /* ป.5: ค 2.2 จำแนกรูปสี่เหลี่ยมและปริซึม — เพิ่มแท็งแกรมให้ฝึกมองรูปทรง */
  /* 🔌 ป.5 ก็ต้องมีต่อวงจรไฟฟ้าด้วย — ไม่งั้นเป็นชั้นเดียวที่ขาดไป (เปิดครบทุกชั้น 2026-08-17) */
  { id:'p5-circuit', name:'ต่อวงจรไฟฟ้า ป.5', emoji:'🔦', icon:'assets/icons/p6-circuit.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'circuit', levels:10, grade:'p5', isNew:true },
  { id:'p5-tangram', name:'แท็งแกรมวิเศษ ป.5', emoji:'🪧', icon:'assets/icons/p5-tangram.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'tangram', levels:10, grade:'p5', isNew:true },

  /* ---------- เกมฟังประโยคเติมคำ (cloze) — ชั้นละ 2 เกม ไล่ระดับ ---------- */
  {
    id:'cloze-th1', name:'ฟังประโยคเติมคำ 1', emoji:'🔕', icon:'assets/icons/cloze-th1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en1', clozeBlanks:[1,1,1], clozeDecoys:[2,2,3], levels:10, isNew:true
  },
  {
    id:'cloze-th2', name:'ฟังประโยคเติมคำ 2', emoji:'💬', icon:'assets/icons/cloze-th2.svg', color:'#E0603F', light:'#FBDBD2',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en1', clozeBlanks:[1,1,2], clozeDecoys:[3,3,4], levels:10, isNew:true
  },
  /* ---------- กลไกเกมใหม่ (2026-09-21) — ใช้ engine quiz เดิม จึงเล่นได้ทั้งหน้าทำโจทย์และโหมดบ้าน ---------- */
  { id:'p6-sign', name:'เติมเครื่องหมาย ป.6', emoji:'➿', icon:'assets/icons/p6-sign.svg', color:'#5B21B6', light:'#E9E3FF', grade:'p6', poolPick:10, isNew:true, questions:[] },
  { id:'p6-est', name:'ประมาณค่า ป.6', emoji:'⬜', icon:'assets/icons/p6-est.svg', color:'#0369A1', light:'#DDEAFE', grade:'p6', poolPick:10, isNew:true, questions:[] },
  { id:'p6-spell', name:'หาคำสะกดผิด ป.6', emoji:'✔️', icon:'assets/icons/p6-spell.svg', color:'#BE185D', light:'#FCE1EC', grade:'p6', poolPick:10, isNew:true, questions:[] },
];
