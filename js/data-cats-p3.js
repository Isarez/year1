/* ================================================================================
   หมวด/เกมของระดับชั้น ป.3
   ถูกนำไปต่อเป็นอาเรย์ CATS ตัวเดียวใน js/data-cats.js (ลำดับ = ลำดับการ์ดในหน้าหลัก)
   ================================================================================ */

const CATS_P3 = [
  /* ===================== ระดับชั้น ป.3 (grade:'p3') ===================== */
  /* หมวดใหม่ของระดับ ป.3 — reuse engine เดิม แยก id/progress จาก ป.1-2 (ไม่ใส่ field icon → การ์ด fallback ใช้ cat.emoji)
     Phase 3.1 (คณิต — แกนของ ป.3): จำนวนไม่เกิน 100,000 / บวก-ลบระคนมีทด / คูณ-หาร (แม่สูง+มีเศษ)
     + calculation engine (ar-math ×÷ ตัวเลขใหญ่ขึ้น) + หมวดใหม่ "เศษส่วนแสนสนุก" (reuse fraction engine — แนวคิดใหม่แกนของ ป.3) */
  /* ---------- คณิต ป.3 ---------- */
  {
    id:'p3-math1', name:'คณิต ป.3 · จำนวนไม่เกิน 100,000', emoji:'#️⃣', icon:'assets/icons/p3-math1.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-math2', name:'คณิต ป.3 · บวก ลบ ระคน', emoji:'🧾', icon:'assets/icons/p3-math2.svg', color:'#5E3FE0', light:'#E9E3FF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-math3', name:'คณิต ป.3 · คูณ หาร', emoji:'🟰', icon:'assets/icons/p3-math3.svg', color:'#4A2FC0', light:'#E9E3FF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    /* calculation engine: ar-math + mathOps ×÷ ตัวเลขใหญ่ขึ้นกว่า ป.2 (ต่อยอด calculation chain) */
    id:'p3-math-ar', name:'คิดเลขเร็ว ป.3', emoji:'🔣', icon:'assets/icons/p3-math-ar.svg', color:'#5E3FE0', light:'#E9E3FF',
    type:'ar', mode:'math', levels:10, mathTiers:[[2,9],[3,12],[6,12]], mathOps:['×','÷'], mathChoices:4, grade:'p3', isNew:true
  },
  {
    /* หมวดใหม่ "เศษส่วนแสนสนุก" — reuse fraction engine (แบ่งพิซซ่า/เค้ก) เนื้อหาแกนใหม่ของ ป.3 */
    id:'p3-fraction', name:'เศษส่วนแสนสนุก', emoji:'🥧', icon:'assets/icons/p3-fraction.svg', color:'#E1503A', light:'#FBDBD4', type:'skill', mode:'fraction', levels:10, handPlay:true, grade:'p3', isNew:true
  },

  /* ---------- Phase 3.2: ร้านค้า (reuse money engine) + วิชาภาษา/สังคม/เชาวน์ (reuse quiz engine) ---------- */
  { id:'p3-money', name:'ร้านค้าจำลอง ป.3', emoji:'💴', icon:'assets/icons/p3-money.svg', color:'#D98E2B', light:'#FBEBCB', type:'skill', mode:'money', levels:10, handPlay:true, grade:'p3', isNew:true },

  /* ---------- ภาษาไทย ป.3 (ชนิดของคำ-มาตราตัวสะกด / คำและสำนวน / อ่านจับใจความเชิงเหตุผล) ---------- */
  {
    id:'p3-thai1', name:'ภาษาไทย ป.3 · ชนิดของคำ-มาตราตัวสะกด', emoji:'📔', icon:'assets/icons/p3-thai1.svg', color:'#EF5DA8', light:'#FCE0EF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-thai2', name:'ภาษาไทย ป.3 · คำและสำนวน', emoji:'🔖', icon:'assets/icons/p3-thai2.svg', color:'#E14E9A', light:'#FCE0EF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-thai3', name:'ภาษาไทย ป.3 · อ่านจับใจความ', emoji:'🗨️', icon:'assets/icons/p3-thai3.svg', color:'#D63D8C', light:'#FCE0EF', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  {
    /* AR ป.3 — ต่อประโยคไทยยาว 4-6 คำ (sentenceLens ทำให้ยากกว่า ป.1-2 ที่ใช้ 3-4-5 คำ) */
    id:'p3-thai-sentence', name:'ภาษาไทย ป.3 · ต่อประโยคยาว', emoji:'📃', icon:'assets/icons/p3-thai-sentence.svg', color:'#D63D8C', light:'#FCE0EF',
    type:'ar', lang:'th', sentenceLens:[4,5,6], levels:10, grade:'p3', isNew:true
  },

  /* ---------- English ป.3 (คำศัพท์เดือน-อากาศ / ไวยากรณ์ประโยค / อ่านเรื่องสั้น) ---------- */
  {
    id:'p3-eng1', name:'English ป.3 · Months & Weather', emoji:'🗺️', icon:'assets/icons/p3-eng1.svg', color:'#0FB5AE', light:'#D5F5F2', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-eng2', name:'English ป.3 · Grammar & Sentences', emoji:'🅱️', icon:'assets/icons/p3-eng2.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-eng3', name:'English ป.3 · Reading', emoji:'🎏', icon:'assets/icons/p3-eng3.svg', color:'#0A7A75', light:'#D5F5F2', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  {
    /* AR ป.3 — English sentence builder 4-6 words */
    id:'p3-eng-sentence', name:'English ป.3 · ต่อประโยคยาว', emoji:'🖊️', icon:'assets/icons/p3-eng-sentence.svg', color:'#0A7A75', light:'#D5F5F2',
    type:'ar', lang:'en', sentenceLens:[4,5,6], levels:10, grade:'p3', isNew:true
  },
  {
    /* AR ป.3 — โยงเส้นคำอังกฤษกับรูป (ป.1/ป.2 เป็นภาษาไทย ป.3 ต่อยอดเป็นอังกฤษ) */
    id:'p3-eng-match', name:'English ป.3 · โยงเส้นคำ-รูป', emoji:'🗂️', icon:'assets/icons/p3-eng-match.svg', color:'#0A8F89', light:'#D5F5F2',
    type:'ar', mode:'match', lang:'en', levels:10, grade:'p3', isNew:true
  },

  /* ---------- สังคมศึกษา ป.3 (หน้าที่พลเมือง-ชุมชน / สิทธิ-หน้าที่-การอยู่ร่วมกัน) ---------- */
  {
    id:'p3-social1', name:'สังคม ป.3 · ชุมชนและหน้าที่', emoji:'🏙️', icon:'assets/icons/p3-social1.svg', color:'#F6A609', light:'#FEEFC9', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-social2', name:'สังคม ป.3 · สิทธิ หน้าที่ และการอยู่ร่วมกัน', emoji:'🗳️', icon:'assets/icons/p3-social2.svg', color:'#E5893B', light:'#FBEAD5', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- เชาวน์ปัญญา ป.3 (ตรรกะ-แบบรูป / ความจำ-มิติสัมพันธ์) ---------- */
  {
    id:'p3-iq1', name:'เชาวน์ ป.3 · ตรรกะและแบบรูป', emoji:'💫', icon:'assets/icons/p3-iq1.svg', color:'#2FB673', light:'#D6F3E4', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-iq2', name:'เชาวน์ ป.3 · ความจำและการจับคู่', emoji:'🔆', icon:'assets/icons/p3-iq2.svg', color:'#1F9C60', light:'#D6F3E4', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- เกมฝึกทักษะ ป.3 (reuse engine เดิม แยก id/progress) ---------- */
  { id:'p3-memory', name:'จับคู่โดมิโน ป.3', emoji:'🀄', icon:'assets/icons/p3-memory.svg', color:'#E0764C', light:'#FBE3D4', type:'skill', mode:'memory', levels:3, memoryPairs:[8,12,16], handPlay:true, grade:'p3', isNew:true },

  /* ---------- Phase 3.3: หมวดใหม่ "เส้นเวลามหัศจรรย์" (timeline engine ใหม่ — ต้นสายที่ ป.4-6 ใช้ต่อ) ---------- */
  { id:'p3-timeline', name:'เส้นเวลามหัศจรรย์', emoji:'🏛️', icon:'assets/icons/p3-timeline.svg', color:'#B07A2E', light:'#F5E7CE', type:'skill', mode:'timeline', levels:10, handPlay:true, grade:'p3', isNew:true },

  /* ---------- Phase 3.4: sort engine (ลากใส่ตะกร้า) — นักสืบแม่เหล็ก (วิทย์) + จัดหมวดหมู่คำอังกฤษ ---------- */
  { id:'p3-magnet', name:'นักสืบแม่เหล็ก', emoji:'🧲', icon:'assets/icons/p3-magnet.svg', color:'#3FA9C9', light:'#D9F0F8', type:'skill', mode:'sort', sortSet:'magnet', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-engsort', name:'English ป.3 · จัดหมวดหมู่คำ', emoji:'🏷️', icon:'assets/icons/p3-engsort.svg', color:'#0A7A75', light:'#D5F5F2', type:'skill', mode:'sort', sortSet:'engword', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-mathsort', name:'แยกเลขคู่-เลขคี่', emoji:'🧮', icon:'assets/icons/p3-mathsort.svg', color:'#6A4FE0', light:'#E7E2FC', type:'skill', mode:'sort', sortSet:'evenodd', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-thaisort', name:'แยกพยัญชนะ-สระ', emoji:'🔤', icon:'assets/icons/p3-thaisort.svg', color:'#E14E9A', light:'#FCE0EF', type:'skill', mode:'sort', sortSet:'thaichar', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-scisort', name:'แยกสิ่งมีชีวิต-ไม่มีชีวิต', emoji:'🦠', icon:'assets/icons/p3-scisort.svg', color:'#2FA36B', light:'#D9F2E4', type:'skill', mode:'sort', sortSet:'living', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-coord', name:'ขุมทรัพย์พิกัด', emoji:'💎', icon:'assets/icons/p3-coord.svg', color:'#C77D2E', light:'#F6E7CF', type:'skill', mode:'coord', levels:10, handPlay:true, grade:'p3', isNew:true },
  {
    id:'p3-engclock', name:'English ป.3 · บอกเวลา (What time is it?)', emoji:'🕰️', icon:'assets/icons/p3-engclock.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- Phase 3.4b: หมวดใหม่ "โลกหมุน" (world engine ใหม่ — วิทย์ กลางวัน/กลางคืน) ---------- */
  { id:'p3-world', name:'โลกหมุน กลางวัน-กลางคืน', emoji:'🌎', icon:'assets/icons/p3-world.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'world', levels:10, handPlay:true, grade:'p3', isNew:true },

  /* ---------- Phase 3.5: วิทยาศาสตร์ ป.3 (quiz) — แรง/แสง/พลังงาน + สิ่งมีชีวิต/พืช ---------- */
  {
    id:'p3-sci1', name:'วิทยาศาสตร์ ป.3 · แรง แสง พลังงาน', emoji:'⚗️', icon:'assets/icons/p3-sci1.svg', color:'#3FA9C9', light:'#D9F0F8', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-sci2', name:'วิทยาศาสตร์ ป.3 · สิ่งมีชีวิตและพืช', emoji:'🧬', icon:'assets/icons/p3-sci2.svg', color:'#2FA36B', light:'#D9F2E4', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- Phase 3.5: เกมฝึกทักษะต่อยอด ป.3 (reuse engine เดิม) ---------- */
  {
    /* ฟังคำอังกฤษ ป.3 — คำ 4-5 ตัวอักษร (ต่อจาก ป.2 ที่จบที่ 5 และก่อน ป.4 ที่ไปถึง 7) */
    id:'p3-listen-en', name:'ฟังคำอังกฤษ ป.3', emoji:'📻', icon:'assets/icons/p3-listen-en.svg', color:'#6C5CE7', light:'#E6E1FB',
    type:'listen', mode:'nohint', wordLens:[4,5,5], levels:10, grade:'p3', isNew:true
  },
  {
    /* ฟังสะกดคำไทย ป.3 — คำ 4-6 ตัวอักษร */
    id:'p3-listen-th', name:'ฟังสะกดคำไทย ป.3', emoji:'📢', icon:'assets/icons/p3-listen-th.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'nohint', lang:'th', wordLens:[4,5,6], levels:10, grade:'p3', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.3 — ประโยคไทยมีเหตุ-ผล 6-7 คำ */
    id:'p3-cloze1', name:'ฟังประโยคเติมคำ ป.3 · 1', emoji:'🗞', icon:'assets/icons/p3-cloze1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en4', clozeBlanks:[1,1,2], clozeDecoys:[3,4,4], levels:10, grade:'p3', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.3 — ประโยคอังกฤษ 5-6 คำ */
    id:'p3-cloze2', name:'ฟังประโยคเติมคำ ป.3 · 2', emoji:'📧', icon:'assets/icons/p3-cloze2.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en4', clozeBlanks:[1,2,2], clozeDecoys:[4,4,5], levels:10, grade:'p3', isNew:true
  },
  { id:'p3-iq3', name:'เชาวน์ ป.3 · นกฮูกสั่ง', emoji:'🦉', icon:'assets/icons/p3-iq3.svg', color:'#17A65B', light:'#D6F3E4', type:'skill', mode:'ef', levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-code1', name:'พาหุ่นยนต์ ป.3 · 1', emoji:'👾', icon:'assets/icons/p3-code1.svg', color:'#2BB3A3', light:'#D6F5F1', type:'skill', mode:'code', codeSet:'p3a', codeLoop:true, levels:10, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-code2', name:'พาหุ่นยนต์ ป.3 · 2', emoji:'🛸', icon:'assets/icons/p3-code2.svg', color:'#2596A0', light:'#D6F1F5', type:'skill', mode:'code', codeSet:'p3b', codeLoop:true, levels:8, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-code3', name:'พาหุ่นยนต์ ป.3 · 3', emoji:'🎛️', icon:'assets/icons/p3-code3.svg', color:'#1F7E88', light:'#D6EDF0', type:'skill', mode:'code', codeSet:'p3c', codeLoop:true, levels:8, handPlay:true, grade:'p3', isNew:true },
  { id:'p3-code4', name:'ถ้าเจอกำแพงให้เลี้ยว', emoji:'🔀', icon:'assets/icons/p3-code4.svg', color:'#1B6E77', light:'#D3EBEE', type:'skill', mode:'code', codeSet:'p3if', codeLoop:true, codeCond:true, levels:10, handPlay:true, grade:'p3', isNew:true },

  /* ---------- ดนตรี ป.3 (quiz) ---------- */
  {
    id:'p3-music1', name:'ดนตรี ป.3 · เครื่องดนตรีและการบรรเลง', emoji:'📯', icon:'assets/icons/p3-music1.svg', color:'#4C8DF0', light:'#DEEAFC', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-music2', name:'ดนตรี ป.3 · โน้ตและจังหวะ', emoji:'🪘', icon:'assets/icons/p3-music2.svg', color:'#2F6BC4', light:'#DEEAFC', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- ศิลปะ ป.3 (quiz) ---------- */
  {
    id:'p3-art1', name:'ศิลปะ ป.3 · องค์ประกอบและสี', emoji:'🩰', icon:'assets/icons/p3-art1.svg', color:'#FF7A45', light:'#FFE4D6', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-art2', name:'ศิลปะ ป.3 · เส้น รูปทรง และงานสร้างสรรค์', emoji:'🧵', icon:'assets/icons/p3-art2.svg', color:'#D9542F', light:'#FFE4D6', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- ธรรมชาติ ป.3 (quiz) — สิ่งแวดล้อม/โลกและท้องฟ้า ---------- */
  {
    id:'p3-nature1', name:'ธรรมชาติ ป.3 · สิ่งแวดล้อมและการอนุรักษ์', emoji:'🪺', icon:'assets/icons/p3-nature1.svg', color:'#6FBF3B', light:'#E6F6D8', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p3-nature2', name:'ธรรมชาติ ป.3 · ดิน หิน น้ำ และท้องฟ้า', emoji:'🌴', icon:'assets/icons/p3-nature2.svg', color:'#4F9E2F', light:'#E6F6D8', grade:'p3', poolPick:10, isNew:true,
    questions:[],
  },
  /* ---------- 🔌🧩 ต่อวงจรไฟฟ้า + แท็งแกรม — **เปิดให้เล่นตั้งแต่ ป.1** (ผู้ใช้สั่ง 2026-08-17) ----------
     เดิมมีเฉพาะ ป.5-6 ⇒ เด็กชั้นเล็กเล่นไม่ได้เลย และในโหมดบ้าน `pickCat()` หาหมวดของชั้นตัวเองไม่เจอ
     จึงไม่เคยถูกแจกเป็นเควสต์ (ห้ามแก้ด้วยการผ่อนกฎให้ข้ามชั้น — กติกาที่ล็อกไว้)
     ⚠ ชั้นเล็กได้เนื้อหาที่ง่ายกว่าผ่าน `circuitMax` (ขนาดกระดาน) และ `tangramMax` (จำนวนชิ้น)
     ⚠ ใช้ไอคอนร่วมกับรุ่น ป.5-6 โดยตั้งใจ — เป็นเกมเดียวกัน คนละระดับความยาก */
  { id:'p3-circuit', name:'ต่อวงจรไฟฟ้า ป.3', emoji:'🔌', icon:'assets/icons/p6-circuit.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'circuit', circuitMax:4, levels:10, grade:'p3', isNew:true },
  { id:'p3-tangram', name:'ต่อรูปทรง ป.3', emoji:'🔷', icon:'assets/icons/p6-tangram.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'tangram', tangramMax:4, levels:10, grade:'p3', isNew:true },
  /* ---------- กลไกเกมใหม่ (2026-09-21) — ใช้ engine quiz เดิม จึงเล่นได้ทั้งหน้าทำโจทย์และโหมดบ้าน ---------- */
  { id:'p3-spell', name:'หาคำสะกดผิด ป.3', emoji:'🧐', icon:'assets/icons/p3-spell.svg', color:'#D97706', light:'#FFF0D6', grade:'p3', poolPick:10, isNew:true, questions:[] },
  { id:'p3-sign', name:'เติมเครื่องหมาย ป.3', emoji:'✴️', icon:'assets/icons/p3-sign.svg', color:'#2563EB', light:'#DDEAFE', grade:'p3', poolPick:10, isNew:true, questions:[] },
  { id:'p3-est', name:'ประมาณค่า ป.3', emoji:'🔘', icon:'assets/icons/p3-est.svg', color:'#1D4ED8', light:'#DDEAFE', grade:'p3', poolPick:10, isNew:true, questions:[] },
];
