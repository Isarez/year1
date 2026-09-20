/* ================================================================================
   หมวด/เกมของระดับชั้น ป.4
   ถูกนำไปต่อเป็นอาเรย์ CATS ตัวเดียวใน js/data-cats.js (ลำดับ = ลำดับการ์ดในหน้าหลัก)
   ================================================================================ */

const CATS_P4 = [
  /* ===================== ระดับชั้น ป.4 (grade:'p4') =====================
     อ้างอิงตัวชี้วัดหลักสูตรแกนกลาง ป.4 — คณิต: จำนวนเกิน 100,000 / คูณ-หารหลายหลัก / เศษส่วน-ทศนิยม-มุม-พื้นที่
     ภาษาไทย: ชนิดของคำ 7 ชนิด, คำเป็น-คำตาย, สำนวน-สุภาษิต, อ่านจับใจความ | English: Present Simple, jobs/routine, reading
     โจทย์ tier 1-2 = เนื้อหา ป.4, tier 3 = เนื้อหาเร่ง ป.5 (ห้ามเกิน 1 ชั้น) */
  /* ---------- คณิต ป.4 ---------- */
  {
    id:'p4-math1', name:'คณิต ป.4 · จำนวนนับและค่าประจำหลัก', emoji:'🔷', icon:'assets/icons/p4-math1.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-math2', name:'คณิต ป.4 · คูณ หาร และโจทย์ระคน', emoji:'🟠', icon:'assets/icons/p4-math2.svg', color:'#5E3FE0', light:'#E9E3FF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-math3', name:'คณิต ป.4 · เศษส่วน ทศนิยม มุม และพื้นที่', emoji:'📐', icon:'assets/icons/p4-math3.svg', color:'#4A2FC0', light:'#E9E3FF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ภาษาไทย ป.4 (ชนิดของคำ 7 ชนิด / คำเป็น-คำตาย-คำพ้อง-สำนวน / อ่านจับใจความ) ---------- */
  {
    id:'p4-thai1', name:'ภาษาไทย ป.4 · ชนิดของคำและคำเป็นคำตาย', emoji:'📕', icon:'assets/icons/p4-thai1.svg', color:'#EF5DA8', light:'#FCE0EF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-thai2', name:'ภาษาไทย ป.4 · สำนวน สุภาษิต และคำในบทร้อยกรอง', emoji:'📓', icon:'assets/icons/p4-thai2.svg', color:'#E14E9A', light:'#FCE0EF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-thai3', name:'ภาษาไทย ป.4 · อ่านจับใจความและใช้พจนานุกรม', emoji:'📰', icon:'assets/icons/p4-thai3.svg', color:'#D63D8C', light:'#FCE0EF', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- English ป.4 (คำศัพท์อาชีพ-กิจวัตร / Present Simple-ไวยากรณ์ / อ่านเรื่องและบทสนทนา) ---------- */
  {
    id:'p4-eng1', name:'English ป.4 · Jobs, Food & Daily Life', emoji:'🎓', icon:'assets/icons/p4-eng1.svg', color:'#0FB5AE', light:'#D5F5F2', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-eng2', name:'English ป.4 · Present Simple & Grammar', emoji:'🖋️', icon:'assets/icons/p4-eng2.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-eng3', name:'English ป.4 · Reading & Conversation', emoji:'🗞️', icon:'assets/icons/p4-eng3.svg', color:'#0A7A75', light:'#D5F5F2', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- สังคมศึกษา ป.4 (ภูมิศาสตร์-แผนที่ / ประวัติศาสตร์สุโขทัย-หน้าที่พลเมือง-เศรษฐศาสตร์) ---------- */
  {
    id:'p4-social1', name:'สังคม ป.4 · แผนที่และภูมิศาสตร์ไทย', emoji:'🧭', icon:'assets/icons/p4-social1.svg', color:'#F6A609', light:'#FEEFC9', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-social2', name:'สังคม ป.4 · ประวัติศาสตร์ พลเมือง และเศรษฐกิจ', emoji:'🏺', icon:'assets/icons/p4-social2.svg', color:'#E5893B', light:'#FBEAD5', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- วิทยาศาสตร์ ป.4 (สิ่งมีชีวิตและการจำแนก / แรง มวล-น้ำหนัก แสง ดวงจันทร์) ---------- */
  {
    id:'p4-sci1', name:'วิทยาศาสตร์ ป.4 · สิ่งมีชีวิตและการจำแนก', emoji:'🔭', icon:'assets/icons/p4-sci1.svg', color:'#2FA36B', light:'#D9F2E4', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-sci2', name:'วิทยาศาสตร์ ป.4 · แรง มวล แสง และดวงจันทร์', emoji:'⚛️', icon:'assets/icons/p4-sci2.svg', color:'#3FA9C9', light:'#D9F0F8', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เชาวน์ ป.4 (ตรรกะ-แบบรูปเลข / มิติสัมพันธ์-การให้เหตุผล) ---------- */
  {
    id:'p4-iq1', name:'เชาวน์ ป.4 · แบบรูปและการให้เหตุผล', emoji:'♟️', icon:'assets/icons/p4-iq1.svg', color:'#2FB673', light:'#D6F3E4', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-iq2', name:'เชาวน์ ป.4 · มิติสัมพันธ์และการวิเคราะห์', emoji:'🧿', icon:'assets/icons/p4-iq2.svg', color:'#1F9C60', light:'#D6F3E4', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ดนตรี ป.4 (เครื่องดนตรี-วงดนตรี / โน้ตและจังหวะ) ---------- */
  {
    id:'p4-music1', name:'ดนตรี ป.4 · วงดนตรีและบทเพลง', emoji:'🎸', icon:'assets/icons/p4-music1.svg', color:'#4C8DF0', light:'#DEEAFC', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-music2', name:'ดนตรี ป.4 · โน้ตสากลและจังหวะ', emoji:'🪈', icon:'assets/icons/p4-music2.svg', color:'#2F6BC4', light:'#DEEAFC', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ศิลปะ ป.4 (ทัศนธาตุ-วรรณะสี / งานทัศนศิลป์และศิลปะไทย) ---------- */
  {
    id:'p4-art1', name:'ศิลปะ ป.4 · ทัศนธาตุและวรรณะสี', emoji:'🎬', icon:'assets/icons/p4-art1.svg', color:'#FF7A45', light:'#FFE4D6', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-art2', name:'ศิลปะ ป.4 · งานสร้างสรรค์และศิลปะพื้นบ้าน', emoji:'🪡', icon:'assets/icons/p4-art2.svg', color:'#D9542F', light:'#FFE4D6', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ธรรมชาติ ป.4 (ทรัพยากร-สิ่งแวดล้อม / ระบบสุริยะและปรากฏการณ์ท้องฟ้า) ---------- */
  {
    id:'p4-nature1', name:'ธรรมชาติ ป.4 · ทรัพยากรและระบบนิเวศ', emoji:'🍀', icon:'assets/icons/p4-nature1.svg', color:'#6FBF3B', light:'#E6F6D8', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p4-nature2', name:'ธรรมชาติ ป.4 · ระบบสุริยะและท้องฟ้า', emoji:'🪐', icon:'assets/icons/p4-nature2.svg', color:'#4F9E2F', light:'#E6F6D8', grade:'p4', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เกมโต้ตอบ AR ป.4 (ใช้ engine เดิม — ประโยคยาว 5-7 คำ / คิดเลขคูณ-หารเลขใหญ่) ---------- */
  {
    id:'p4-math-ar', name:'คิดเลขเร็ว ป.4', emoji:'⚡', icon:'assets/icons/p4-math-ar.svg', color:'#5E3FE0', light:'#E9E3FF',
    type:'ar', mode:'math', levels:10, mathTiers:[[2,9],[3,12],[6,15]], mathOps:['×','÷'], mathChoices:4, grade:'p4', isNew:true
  },
  {
    id:'p4-thai-sentence', name:'ภาษาไทย ป.4 · ต่อประโยคซับซ้อน', emoji:'🪶', icon:'assets/icons/p4-thai-sentence.svg', color:'#D63D8C', light:'#FCE0EF',
    type:'ar', lang:'th', sentenceLens:[5,6,7], levels:10, grade:'p4', isNew:true
  },
  {
    id:'p4-eng-sentence', name:'English ป.4 · Build Long Sentences', emoji:'✒️', icon:'assets/icons/p4-eng-sentence.svg', color:'#0A7A75', light:'#D5F5F2',
    type:'ar', lang:'en', sentenceLens:[5,6,7], levels:10, grade:'p4', isNew:true
  },
  {
    id:'p4-eng-match', name:'English ป.4 · โยงเส้นคำศัพท์', emoji:'🗃️', icon:'assets/icons/p4-eng-match.svg', color:'#0A8F89', light:'#D5F5F2',
    type:'ar', mode:'match', lang:'en', matchSet:'enAdv', levels:10, grade:'p4', isNew:true
  },

  /* ---------- เกมฟังคำศัพท์ ป.4 (ใช้ listen engine เดิม ไม่มีตัวช่วยเฉลย) ---------- */
  {
    id:'p4-listen-en', name:'ฟังคำอังกฤษ ป.4', emoji:'🎚️', icon:'assets/icons/p4-listen-en.svg', color:'#6C5CE7', light:'#E6E1FB',
    type:'listen', mode:'nohint', wordLens:[5,6,7], levels:10, grade:'p4', isNew:true
  },
  {
    id:'p4-listen-th', name:'ฟังสะกดคำไทย ป.4', emoji:'🔉', icon:'assets/icons/p4-listen-th.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'nohint', lang:'th', wordLens:[5,6,7], levels:10, grade:'p4', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.4 — ประโยคไทยยาว 7-8 คำ 2 ช่องว่างตั้งแต่ด่านกลาง */
    id:'p4-cloze1', name:'ฟังประโยคเติมคำ ป.4 · 1', emoji:'🔔', icon:'assets/icons/p4-cloze1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en5', clozeBlanks:[1,2,2], clozeDecoys:[4,4,5], levels:10, grade:'p4', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.4 — ประโยคอังกฤษยาว มี tense/คำเชื่อม */
    id:'p4-cloze2', name:'ฟังประโยคเติมคำ ป.4 · 2', emoji:'✉️', icon:'assets/icons/p4-cloze2.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en5', clozeBlanks:[2,2,2], clozeDecoys:[4,5,5], levels:10, grade:'p4', isNew:true
  },

  /* ---------- เกมฝึกทักษะ ป.4 (reuse engine เดิม — เปิดโหมดเล่นด้วยมือหน้ากล้องทุกเกมที่เป็นกลไกแตะ) ---------- */
  { id:'p4-fraction', name:'เศษส่วน-ทศนิยม ป.4', emoji:'🍰', icon:'assets/icons/p4-fraction.svg', color:'#E1503A', light:'#FBDBD4', type:'skill', mode:'fraction', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-money', name:'ร้านค้าใหญ่ ป.4', emoji:'💵', icon:'assets/icons/p4-money.svg', color:'#D98E2B', light:'#FBEBCB', type:'skill', mode:'money', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-balance', name:'ตาชั่งมวลและน้ำหนัก', emoji:'⚙️', icon:'assets/icons/p4-balance.svg', color:'#7C8CFF', light:'#E4E8FF', type:'skill', mode:'balance', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-memory', name:'จับคู่โดมิโน ป.4', emoji:'🎴', icon:'assets/icons/p4-memory.svg', color:'#E0764C', light:'#FBE3D4', type:'skill', mode:'memory', levels:3, memoryPairs:[8,12,16], handPlay:true, grade:'p4', isNew:true },
  { id:'p4-timeline', name:'เส้นเวลาประวัติศาสตร์ไทย', emoji:'⌛', icon:'assets/icons/p4-timeline.svg', color:'#B07A2E', light:'#F5E7CE', type:'skill', mode:'timeline', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-coord', name:'อ่านพิกัดแผนที่ ป.4', emoji:'🗼', icon:'assets/icons/p4-coord.svg', color:'#C77D2E', light:'#F6E7CF', type:'skill', mode:'coord', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-world', name:'โลกหมุนและฤดูกาล', emoji:'🌏', icon:'assets/icons/p4-world.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'world', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-ef', name:'เชาวน์ ป.4 · นกฮูกสั่ง', emoji:'🦚', icon:'assets/icons/p4-ef.svg', color:'#17A65B', light:'#D6F3E4', type:'skill', mode:'ef', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-vertsort', name:'แยกสัตว์มี-ไม่มีกระดูกสันหลัง', emoji:'🦴', icon:'assets/icons/p4-vertsort.svg', color:'#2FA36B', light:'#D9F2E4', type:'skill', mode:'sort', sortSet:'vertebrate', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-wordsort', name:'แยกชนิดของคำไทย', emoji:'📒', icon:'assets/icons/p4-wordsort.svg', color:'#E14E9A', light:'#FCE0EF', type:'skill', mode:'sort', sortSet:'thaiword', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-anglesort', name:'แยกชนิดของมุม', emoji:'📏', icon:'assets/icons/p4-anglesort.svg', color:'#6A4FE0', light:'#E7E2FC', type:'skill', mode:'sort', sortSet:'angletype', levels:10, handPlay:true, grade:'p4', isNew:true },

  /* ---------- mechanic ใหม่ของ ป.4 (engine ใหม่ 3 แบบ ตรงตัวชี้วัด ค 2.1 / ค 3.1) ---------- */
  { id:'p4-chart', name:'อ่านแผนภูมิแท่ง', emoji:'📊', icon:'assets/icons/p4-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-area', name:'พื้นที่ตารางหน่วย', emoji:'🔶', icon:'assets/icons/p4-area.svg', color:'#E0904C', light:'#FBE7D4', type:'skill', mode:'area', levels:10, handPlay:true, grade:'p4', isNew:true },
  { id:'p4-angle', name:'มุมมหัศจรรย์', emoji:'🈷️', icon:'assets/icons/p4-angle.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'angle', levels:10, grade:'p4', isNew:true },
  /* ---------- 🔌🧩 ต่อวงจรไฟฟ้า + แท็งแกรม — **เปิดให้เล่นตั้งแต่ ป.1** (ผู้ใช้สั่ง 2026-08-17) ----------
     เดิมมีเฉพาะ ป.5-6 ⇒ เด็กชั้นเล็กเล่นไม่ได้เลย และในโหมดบ้าน `pickCat()` หาหมวดของชั้นตัวเองไม่เจอ
     จึงไม่เคยถูกแจกเป็นเควสต์ (ห้ามแก้ด้วยการผ่อนกฎให้ข้ามชั้น — กติกาที่ล็อกไว้)
     ⚠ ชั้นเล็กได้เนื้อหาที่ง่ายกว่าผ่าน `circuitMax` (ขนาดกระดาน) และ `tangramMax` (จำนวนชิ้น)
     ⚠ ใช้ไอคอนร่วมกับรุ่น ป.5-6 โดยตั้งใจ — เป็นเกมเดียวกัน คนละระดับความยาก */
  { id:'p4-circuit', name:'ต่อวงจรไฟฟ้า ป.4', emoji:'🔌', icon:'assets/icons/p6-circuit.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'circuit', circuitMax:4, levels:10, grade:'p4', isNew:true },
  { id:'p4-tangram', name:'ต่อรูปทรง ป.4', emoji:'🔻', icon:'assets/icons/p6-tangram.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'tangram', tangramMax:4, levels:10, grade:'p4', isNew:true },
  /* ---------- กลไกเกมใหม่ (2026-09-21) — ใช้ engine quiz เดิม จึงเล่นได้ทั้งหน้าทำโจทย์และโหมดบ้าน ---------- */
  { id:'p4-spell', name:'หาคำสะกดผิด ป.4', emoji:'☑️', icon:'assets/icons/p4-spell.svg', color:'#DB2777', light:'#FCE1EC', grade:'p4', poolPick:10, isNew:true, questions:[] },
  { id:'p4-est', name:'ประมาณค่า ป.4', emoji:'🩶', icon:'assets/icons/p4-est.svg', color:'#0D9488', light:'#D3F2EC', grade:'p4', poolPick:10, isNew:true, questions:[] },
  { id:'p4-cause', name:'จับคู่เหตุ-ผล ป.4', emoji:'🪬', icon:'assets/icons/p4-cause.svg', color:'#EA580C', light:'#FDE4DA', grade:'p4', poolPick:10, isNew:true, questions:[] },
];
