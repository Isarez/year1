/* ================================================================================
   หมวด/เกมของระดับชั้น ป.5
   ถูกนำไปต่อเป็นอาเรย์ CATS ตัวเดียวใน js/data-cats.js (ลำดับ = ลำดับการ์ดในหน้าหลัก)
   ================================================================================ */

const CATS_P5 = [
  /* ===================== ระดับชั้น ป.5 (grade:'p5') ===================== */
  /* อิงตัวชี้วัดแกนกลาง ป.5: คณิต = เศษส่วน/ทศนิยม คูณ-หารครบวงจร + ร้อยละ + ปริมาตร-พื้นที่สี่เหลี่ยม,
     ไทย = ชนิดคำ(บุพบท สันธาน อุทาน) ราชาศัพท์ ภาษาถิ่น กาพย์ยานี 11 จับใจความ-ข้อเท็จจริง/ข้อคิดเห็น,
     English = jobs/ordinal, going to, because, reading comprehension,
     สังคม = ภูมิภาคของตนเอง+ละติจูดลองจิจูด, อยุธยา-ธนบุรี, ธนาคาร-สหกรณ์-พอเพียง, ปกครองท้องถิ่น,
     วิทย์ = การปรับตัว-โซ่อาหาร-พันธุกรรม, สสาร-การละลาย-เปลี่ยนแปลงเคมี, แรงลัพธ์-เสียดทาน-เสียง, วัฏจักรน้ำ-ดาว
     ทุกหมวด quiz ใช้คลัง 24 ข้อ (tier 1/2/3 = 9/9/6) + poolPick:10 — tier 3 = เนื้อหาเร่ง ป.6 เท่านั้น */

  /* ---------- คณิต ป.5 : 4 หมวด ---------- */
  {
    id:'p5-math1', name:'คณิต ป.5 · เศษส่วนและจำนวนคละ', emoji:'🧁', icon:'assets/icons/p5-math1.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-math2', name:'คณิต ป.5 · ทศนิยมและการแปลงหน่วย', emoji:'💠', icon:'assets/icons/p5-math2.svg', color:'#5E3FE0', light:'#E9E3FF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-math3', name:'คณิต ป.5 · ร้อยละและบัญญัติไตรยางศ์', emoji:'💹', icon:'assets/icons/p5-math3.svg', color:'#4A2FC0', light:'#E9E3FF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-math4', name:'คณิต ป.5 · ปริมาตร พื้นที่ และรูปสี่เหลี่ยม', emoji:'📦', icon:'assets/icons/p5-math4.svg', color:'#3A24A0', light:'#E9E3FF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- ภาษาไทย ป.5 : 4 หมวด ---------- */
  {
    id:'p5-thai1', name:'ภาษาไทย ป.5 · ชนิดของคำและส่วนของประโยค', emoji:'📙', icon:'assets/icons/p5-thai1.svg', color:'#EF5DA8', light:'#FCE0EF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-thai2', name:'ภาษาไทย ป.5 · คำราชาศัพท์และภาษาถิ่น', emoji:'👑', icon:'assets/icons/p5-thai2.svg', color:'#E14E9A', light:'#FCE0EF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-thai3', name:'ภาษาไทย ป.5 · สำนวน สุภาษิต และกาพย์ยานี 11', emoji:'🪷', icon:'assets/icons/p5-thai3.svg', color:'#D63D8C', light:'#FCE0EF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-thai4', name:'ภาษาไทย ป.5 · จับใจความและแยกข้อคิดเห็น', emoji:'📄', icon:'assets/icons/p5-thai4.svg', color:'#C22E7E', light:'#FCE0EF', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- English ป.5 : 3 หมวด ---------- */
  {
    id:'p5-eng1', name:'English ป.5 · Jobs & Ordinal Numbers', emoji:'🥇', icon:'assets/icons/p5-eng1.svg', color:'#0FB5AE', light:'#D5F5F2', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-eng2', name:'English ป.5 · Going to & Because', emoji:'✍️', icon:'assets/icons/p5-eng2.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-eng3', name:'English ป.5 · Reading Comprehension', emoji:'📑', icon:'assets/icons/p5-eng3.svg', color:'#0A7A75', light:'#D5F5F2', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- สังคมศึกษา ป.5 : 4 หมวด ---------- */
  {
    id:'p5-social1', name:'สังคม ป.5 · ภูมิภาคของไทยและพิกัดภูมิศาสตร์', emoji:'🌐', icon:'assets/icons/p5-social1.svg', color:'#F6A609', light:'#FEEFC9', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-social2', name:'สังคม ป.5 · อยุธยาและธนบุรี', emoji:'🏯', icon:'assets/icons/p5-social2.svg', color:'#E5893B', light:'#FEEFC9', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-social3', name:'สังคม ป.5 · ธนาคาร สหกรณ์ และพอเพียง', emoji:'🏦', icon:'assets/icons/p5-social3.svg', color:'#D2762B', light:'#FEEFC9', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-social4', name:'สังคม ป.5 · พลเมืองดีและการปกครองท้องถิ่น', emoji:'🏢', icon:'assets/icons/p5-social4.svg', color:'#B9631F', light:'#FEEFC9', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- วิทยาศาสตร์ ป.5 : 4 หมวด ---------- */
  {
    id:'p5-sci1', name:'วิทยาศาสตร์ ป.5 · การปรับตัว โซ่อาหาร และพันธุกรรม', emoji:'🦎', icon:'assets/icons/p5-sci1.svg', color:'#2FA36B', light:'#D9F2E4', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-sci2', name:'วิทยาศาสตร์ ป.5 · สสาร การละลาย และการเปลี่ยนแปลง', emoji:'🧊', icon:'assets/icons/p5-sci2.svg', color:'#3FA9C9', light:'#D9F0F8', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-sci3', name:'วิทยาศาสตร์ ป.5 · แรงลัพธ์ แรงเสียดทาน และเสียง', emoji:'💨', icon:'assets/icons/p5-sci3.svg', color:'#2E86C1', light:'#D6EAF8', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-sci4', name:'วิทยาศาสตร์ ป.5 · วัฏจักรน้ำ เมฆฝน และดวงดาว', emoji:'⛅', icon:'assets/icons/p5-sci4.svg', color:'#1F8FA3', light:'#D9F0F8', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เชาวน์ / ดนตรี / ศิลปะ / ธรรมชาติ ป.5 : 5 หมวด ---------- */
  {
    id:'p5-iq1', name:'เชาวน์ ป.5 · ตรรกะและการให้เหตุผล', emoji:'🪄', icon:'assets/icons/p5-iq1.svg', color:'#2FB673', light:'#D6F3E4', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-iq2', name:'เชาวน์ ป.5 · มิติสัมพันธ์และการอ่านข้อมูล', emoji:'🪞', icon:'assets/icons/p5-iq2.svg', color:'#1F9C60', light:'#D6F3E4', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-music1', name:'ดนตรี ป.5 · โน้ต จังหวะ และวงดนตรี', emoji:'🪇', icon:'assets/icons/p5-music1.svg', color:'#4C8DF0', light:'#DEEAFC', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-art1', name:'ศิลปะ ป.5 · วรรณะสี แสงเงา และงานพื้นบ้าน', emoji:'🪅', icon:'assets/icons/p5-art1.svg', color:'#FF7A45', light:'#FFE4D6', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p5-nature1', name:'ธรรมชาติ ป.5 · ระบบนิเวศและการอนุรักษ์', emoji:'🌿', icon:'assets/icons/p5-nature1.svg', color:'#6FBF3B', light:'#E6F6D8', grade:'p5', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- เกม AR ป.5 (ประโยคยาว 6-8 คำ / คิดเลขเร็วเศษส่วน-ร้อยละ) ---------- */
  {
    id:'p5-math-ar', name:'คิดเลขเร็ว ป.5', emoji:'🚀', icon:'assets/icons/p5-math-ar.svg', color:'#5E3FE0', light:'#E9E3FF',
    type:'ar', mode:'math', levels:10, mathTiers:[[3,12],[6,20],[8,25]], mathOps:['×','÷'], mathChoices:4, grade:'p5', isNew:true
  },
  {
    id:'p5-thai-sentence', name:'ภาษาไทย ป.5 · ต่อประโยคยาว', emoji:'🖇️', icon:'assets/icons/p5-thai-sentence.svg', color:'#D63D8C', light:'#FCE0EF',
    type:'ar', lang:'th', sentenceLens:[6,7,8], levels:10, grade:'p5', isNew:true
  },
  {
    id:'p5-eng-sentence', name:'English ป.5 · Long Sentences', emoji:'🗒️', icon:'assets/icons/p5-eng-sentence.svg', color:'#0A7A75', light:'#D5F5F2',
    type:'ar', lang:'en', sentenceLens:[6,7,8], levels:10, grade:'p5', isNew:true
  },
  {
    id:'p5-eng-match', name:'English ป.5 · โยงเส้นคำศัพท์', emoji:'📇', icon:'assets/icons/p5-eng-match.svg', color:'#0A8F89', light:'#D5F5F2',
    type:'ar', mode:'match', lang:'en', matchSet:'enAdv2', levels:10, grade:'p5', isNew:true
  },

  /* ---------- เกมฟัง ป.5 (คำยาว 6-8 ตัวอักษร / ประโยคเติมคำ 2-3 ช่อง) ---------- */
  {
    id:'p5-listen-en', name:'ฟังคำอังกฤษ ป.5', emoji:'🦻', icon:'assets/icons/p5-listen-en.svg', color:'#6C5CE7', light:'#E6E1FB',
    type:'listen', mode:'nohint', wordLens:[6,7,8], levels:10, grade:'p5', isNew:true
  },
  {
    id:'p5-listen-th', name:'ฟังสะกดคำไทย ป.5', emoji:'💭', icon:'assets/icons/p5-listen-th.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'nohint', lang:'th', wordLens:[6,7,8], levels:10, grade:'p5', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.5 — ประโยคอังกฤษยาว 8-9 คำ มีคำเชื่อมและ tense หลากหลาย */
    id:'p5-cloze1', name:'ฟังประโยคเติมคำ ป.5 · 1', emoji:'📬', icon:'assets/icons/p5-cloze1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en6', clozeBlanks:[2,2,3], clozeDecoys:[4,5,5], levels:10, grade:'p5', isNew:true
  },
  {
    id:'p5-cloze2', name:'ฟังประโยคเติมคำ ป.5 · 2', emoji:'📤', icon:'assets/icons/p5-cloze2.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en6', clozeBlanks:[3,3,3], clozeDecoys:[5,5,6], levels:10, grade:'p5', isNew:true
  },

  /* ---------- เกมฝึกทักษะ ป.5 (reuse engine เดิม + คลังข้อมูลใหม่ของ ป.5) ---------- */
  { id:'p5-fraction', name:'เศษส่วน-ทศนิยม ป.5', emoji:'🥮', icon:'assets/icons/p5-fraction.svg', color:'#E1503A', light:'#FBDBD4', type:'skill', mode:'fraction', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-money', name:'ธนาคารของหนู ป.5', emoji:'🏧', icon:'assets/icons/p5-money.svg', color:'#D98E2B', light:'#FBEBCB', type:'skill', mode:'money', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-balance', name:'ตาชั่งแรงและมวล ป.5', emoji:'⚓', icon:'assets/icons/p5-balance.svg', color:'#7C8CFF', light:'#E4E8FF', type:'skill', mode:'balance', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-memory', name:'จับคู่โดมิโน ป.5', emoji:'🎫', icon:'assets/icons/p5-memory.svg', color:'#E0764C', light:'#FBE3D4', type:'skill', mode:'memory', levels:3, memoryPairs:[12,14,16], handPlay:true, grade:'p5', isNew:true },
  { id:'p5-timeline', name:'เส้นเวลาอยุธยา-ธนบุรี', emoji:'🏰', icon:'assets/icons/p5-timeline.svg', color:'#B07A2E', light:'#F5E7CE', type:'skill', mode:'timeline', timelineTag:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-coord', name:'พิกัดภูมิศาสตร์ ป.5', emoji:'🗾', icon:'assets/icons/p5-coord.svg', color:'#C77D2E', light:'#F6E7CF', type:'skill', mode:'coord', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-world', name:'โลกและวัฏจักรน้ำ ป.5', emoji:'🌍', icon:'assets/icons/p5-world.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'world', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-ef', name:'เชาวน์ ป.5 · นกฮูกสั่ง', emoji:'🦩', icon:'assets/icons/p5-ef.svg', color:'#17A65B', light:'#D6F3E4', type:'skill', mode:'ef', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-sci', name:'สารนี้ละลายน้ำไหม?', emoji:'🫙', icon:'assets/icons/p5-sci.svg', color:'#3FA9C9', light:'#D9F0F8', type:'skill', mode:'science', sciSet:'p5soluble', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-code', name:'เขียนโปรแกรมพาหุ่นยนต์ ป.5', emoji:'💻', icon:'assets/icons/p5-code.svg', color:'#1B6E77', light:'#D3EBEE', type:'skill', mode:'code', codeSet:'p5a', codeLoop:true, codeCond:true, levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-revsort', name:'แยกการเปลี่ยนแปลงผันกลับได้', emoji:'♻️', icon:'assets/icons/p5-revsort.svg', color:'#3FA9C9', light:'#D9F0F8', type:'skill', mode:'sort', sortSet:'reversible', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-quadsort', name:'จำแนกรูปสี่เหลี่ยม', emoji:'🔲', icon:'assets/icons/p5-quadsort.svg', color:'#6A4FE0', light:'#E7E2FC', type:'skill', mode:'sort', sortSet:'quadrilateral', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-wordsort', name:'แยกบุพบท สันธาน อุทาน', emoji:'📋', icon:'assets/icons/p5-wordsort.svg', color:'#E14E9A', light:'#FCE0EF', type:'skill', mode:'sort', sortSet:'wordtype5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-chart', name:'อ่านแผนภูมิและกราฟ ป.5', emoji:'📈', icon:'assets/icons/p5-chart.svg', color:'#2F8FD6', light:'#D7ECFA', type:'skill', mode:'chart', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-area', name:'พื้นที่และปริมาตร ป.5', emoji:'🟧', icon:'assets/icons/p5-area.svg', color:'#E0904C', light:'#FBE7D4', type:'skill', mode:'area', hard:'p5', levels:10, handPlay:true, grade:'p5', isNew:true },
  { id:'p5-angle', name:'มุมและเส้นขนาน ป.5', emoji:'🔺', icon:'assets/icons/p5-angle.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'angle', hard:'p5', levels:10, grade:'p5', isNew:true },
  /* ---------- กลไกเกมใหม่ (2026-09-21) — ใช้ engine quiz เดิม จึงเล่นได้ทั้งหน้าทำโจทย์และโหมดบ้าน ---------- */
  { id:'p5-sign', name:'เติมเครื่องหมาย ป.5', emoji:'❇️', icon:'assets/icons/p5-sign.svg', color:'#6D28D9', light:'#E9E3FF', grade:'p5', poolPick:10, isNew:true, questions:[] },
  { id:'p5-est', name:'ประมาณค่า ป.5', emoji:'🔳', icon:'assets/icons/p5-est.svg', color:'#0F766E', light:'#D3F2EC', grade:'p5', poolPick:10, isNew:true, questions:[] },
  { id:'p5-cause', name:'จับคู่เหตุ-ผล ป.5', emoji:'🎗️', icon:'assets/icons/p5-cause.svg', color:'#C2410C', light:'#FDE4DA', grade:'p5', poolPick:10, isNew:true, questions:[] },
];
