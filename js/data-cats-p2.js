/* ================================================================================
   หมวด/เกมของระดับชั้น ป.2
   ถูกนำไปต่อเป็นอาเรย์ CATS ตัวเดียวใน js/data-cats.js (ลำดับ = ลำดับการ์ดในหน้าหลัก)
   ================================================================================ */

const CATS_P2 = [
  /* ===================== ระดับชั้น ป.2 (grade:'p2') ===================== */
  /* หมวดใหม่ของระดับ ป.2 — reuse engine เดิม แยก id/progress จาก ป.1 (ไม่ใส่ field icon → การ์ด fallback ใช้ cat.emoji)
     Phase 2.1 (คณิต): จำนวนไม่เกิน 1000 / บวก-ลบมีทด / คูณ-หาร (เนื้อหาใหม่ ป.2) + calculation engine (ar-math mathOps ×÷) */
  /* ---------- คณิต ป.2 ---------- */
  {
    id:'p2-math1', name:'คณิต ป.2 · จำนวนไม่เกิน 1000', emoji:'🔢', icon:'assets/icons/p2-math1.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-math2', name:'คณิต ป.2 · บวก ลบ ไม่เกิน 1000', emoji:'➕', icon:'assets/icons/p2-math2.svg', color:'#5E3FE0', light:'#E9E3FF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-math3', name:'คณิต ป.2 · คูณ หาร', emoji:'✖️', icon:'assets/icons/p2-math3.svg', color:'#4A2FC0', light:'#E9E3FF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    /* calculation engine: ar-math + mathOps ×÷ (เนื้อหาใหม่ ป.2 เป็นต้นสายที่ ป.3-6 ใช้ต่อ) */
    id:'p2-math-ar', name:'คูณ-หารมหัศจรรย์', emoji:'✳️', icon:'assets/icons/p2-math-ar.svg', color:'#5E3FE0', light:'#E9E3FF',
    type:'ar', mode:'math', levels:10, mathTiers:[[2,5],[2,9],[2,12]], mathOps:['×','÷'], mathChoices:4, grade:'p2', isNew:true
  },

  /* ---------- ภาษาไทย ป.2 (อักษร 3 หมู่ / คำควบกล้ำ-อักษรนำ-การันต์ / อ่านจับใจความ) ---------- */
  {
    id:'p2-thai1', name:'ภาษาไทย ป.2 · อักษร 3 หมู่-มาตราตัวสะกด', emoji:'📖', icon:'assets/icons/p2-thai1.svg', color:'#EF5DA8', light:'#FCE0EF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-thai2', name:'ภาษาไทย ป.2 · คำควบกล้ำ-คำตรงข้าม', emoji:'📝', icon:'assets/icons/p2-thai2.svg', color:'#E14E9A', light:'#FCE0EF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-thai3', name:'ภาษาไทย ป.2 · อ่านจับใจความ', emoji:'📘', icon:'assets/icons/p2-thai3.svg', color:'#D63D8C', light:'#FCE0EF', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    /* ฟังสะกดคำไทย ป.2 — reuse listen engine (คลัง LISTEN_WORDS_TH ร่วมกับระดับอื่น) */
    id:'p2-listen-th', name:'ฟังสะกดคำไทย ป.2', emoji:'🎙️', icon:'assets/icons/p2-listen-th.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'nohint', lang:'th', wordLens:[4,5,5], levels:10, grade:'p2', isNew:true
  },
  {
    id:'p2-thai-match', name:'ภาษาไทย ป.2 · โยงเส้นคำ-รูป', emoji:'🧷', icon:'assets/icons/p2-thai-match.svg', color:'#8E7CC3', light:'#EAE4F7',
    type:'ar', mode:'match', lang:'th', levels:10, grade:'p2', isNew:true
  },
  {
    id:'p2-thai-sentence', name:'ภาษาไทย ป.2 · ต่อประโยค', emoji:'📜', icon:'assets/icons/p2-thai-sentence.svg', color:'#F17FA8', light:'#FDE1EC',
    type:'ar', lang:'th', levels:10, grade:'p2', isNew:true
  },

  /* ---------- English ป.2 (ประโยคเดี่ยว / จำนวน 1-30 / How many-Where is / please) ---------- */
  {
    id:'p2-eng1', name:'English ป.2 · คำศัพท์-ประโยคเดี่ยว', emoji:'🔤', icon:'assets/icons/p2-eng1.svg', color:'#0FB5AE', light:'#D5F5F2', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-eng2', name:'English ป.2 · จำนวน-ตำแหน่ง', emoji:'🔡', icon:'assets/icons/p2-eng2.svg', color:'#0A8F89', light:'#D5F5F2', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-eng3', name:'English ป.2 · คำสั่ง-คำขอร้อง', emoji:'🔠', icon:'assets/icons/p2-eng3.svg', color:'#0A7A75', light:'#D5F5F2', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    /* ฟังคำอังกฤษ ป.2 — reuse listen engine (คลัง LISTEN_WORDS default en) */
    id:'p2-listen-en', name:'ฟังคำอังกฤษ ป.2', emoji:'📣', icon:'assets/icons/p2-listen-en.svg', color:'#6C5CE7', light:'#E6E1FB',
    type:'listen', mode:'nohint', wordLens:[3,4,5], levels:10, grade:'p2', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.2 — ประโยคไทย 5-6 คำ */
    id:'p2-cloze1', name:'ฟังประโยคเติมคำ ป.2 · 1', emoji:'📨', icon:'assets/icons/p2-cloze1.svg', color:'#F2765E', light:'#FDE1DA',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en3', clozeBlanks:[1,1,1], clozeDecoys:[3,3,4], levels:10, grade:'p2', isNew:true
  },
  {
    /* ฟังประโยคเติมคำ ป.2 — ประโยคอังกฤษสั้น */
    id:'p2-cloze2', name:'ฟังประโยคเติมคำ ป.2 · 2', emoji:'📩', icon:'assets/icons/p2-cloze2.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'listen', mode:'cloze', lang:'en', clozeSet:'en3', clozeBlanks:[1,2,2], clozeDecoys:[3,4,4], levels:10, grade:'p2', isNew:true
  },
  {
    id:'p2-eng-sentence', name:'English ป.2 · ต่อประโยค', emoji:'🅰️', icon:'assets/icons/p2-eng-sentence.svg', color:'#5B6EE8', light:'#E1E6FD',
    type:'ar', lang:'en', levels:10, grade:'p2', isNew:true
  },

  /* ---------- คุณธรรม / สังคมศึกษา ป.2 ---------- */
  {
    id:'p2-manners', name:'สังคม ป.2 · มารยาทและหน้าที่', emoji:'😇', icon:'assets/icons/p2-manners.svg', color:'#F6A609', light:'#FEEFC9', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-social', name:'สังคม ป.2 · ชุมชนและเงินทอง', emoji:'🏘️', icon:'assets/icons/p2-social.svg', color:'#E5893B', light:'#FBEAD5', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- เชาวน์ปัญญา ป.2 ---------- */
  {
    id:'p2-iq1', name:'เชาวน์ ป.2 · ตรรกะและแบบรูป', emoji:'🧠', icon:'assets/icons/p2-iq1.svg', color:'#2FB673', light:'#D6F3E4', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-iq2', name:'เชาวน์ ป.2 · ความจำและมิติ', emoji:'🤔', icon:'assets/icons/p2-iq2.svg', color:'#1F9C60', light:'#D6F3E4', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    /* reuse EF engine (นกฮูกสั่ง) — แยก id/progress จาก ป.1
       ✋ handPlay: ตอบด้วยแบมือ/กำมือหน้ากล้องได้เหมือนชั้นอื่น (เพิ่ม 2026-08-17) */
    id:'p2-iq3', name:'เชาวน์ ป.2 · นกฮูกสั่ง', emoji:'🦉', icon:'assets/icons/p2-iq3.svg', color:'#17A65B', light:'#D6F3E4',
    type:'skill', mode:'ef', levels:10, handPlay:true, grade:'p2', isNew:true
  },

  /* ---------- ดนตรี ป.2 (quiz) ---------- */
  {
    id:'p2-music1', name:'ดนตรี ป.2 · เครื่องดนตรีและเสียง', emoji:'🎵', icon:'assets/icons/p2-music1.svg', color:'#4C8DF0', light:'#DEEAFC', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-music2', name:'ดนตรี ป.2 · จังหวะและโน้ต', emoji:'🎶', icon:'assets/icons/p2-music2.svg', color:'#2F6BC4', light:'#DEEAFC', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- ศิลปะ ป.2 (quiz) ---------- */
  {
    id:'p2-art1', name:'ศิลปะ ป.2 · สีสัน', emoji:'🎨', icon:'assets/icons/p2-art1.svg', color:'#FF7A45', light:'#FFE4D6', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-art2', name:'ศิลปะ ป.2 · เส้นและรูปทรง', emoji:'🖼️', icon:'assets/icons/p2-art2.svg', color:'#D9542F', light:'#FFE4D6', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- ธรรมชาติ / วิทยาศาสตร์ ป.2 (quiz) ---------- */
  {
    id:'p2-nature1', name:'ธรรมชาติ ป.2 · สิ่งมีชีวิตและพืช', emoji:'🌱', icon:'assets/icons/p2-nature1.svg', color:'#6FBF3B', light:'#E6F6D8', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },
  {
    id:'p2-nature2', name:'ธรรมชาติ ป.2 · วัสดุ แสง และดิน', emoji:'🔬', icon:'assets/icons/p2-nature2.svg', color:'#4F9E2F', light:'#E6F6D8', grade:'p2', poolPick:10, isNew:true,
    questions:[],
  },

  /* ---------- เกมฝึกทักษะ ป.2 (reuse engine เดิม แยก id/progress) ---------- */
  { id:'p2-memory', name:'จับคู่โดมิโน ป.2', emoji:'🃏', icon:'assets/icons/p2-memory.svg', color:'#E0764C', light:'#FBE3D4', type:'skill', mode:'memory', levels:3, memoryPairs:[8,12,16], grade:'p2', isNew:true },
  { id:'p2-animalsort', name:'แยกสัตว์ บก-น้ำ-ปีก', emoji:'🐾', icon:'assets/icons/p2-animalsort.svg', color:'#4E9A51', light:'#DCEFD9', type:'skill', mode:'sort', sortSet:'landsea', levels:10, grade:'p2', isNew:true },
  { id:'p2-timeline', name:'เรียงลำดับเหตุการณ์', emoji:'🗓️', icon:'assets/icons/p2-timeline.svg', color:'#C98A3A', light:'#F7E9D2', type:'skill', mode:'timeline', timelineMax:4, levels:8, grade:'p2', isNew:true },

  /* ---------- coding ป.2 (พาแมวกลับบ้าน + บัตร "ทำซ้ำ N รอบ" loop — Phase 2.2 extend code engine) ---------- */
  { id:'p2-code1', name:'พาแมววนซ้ำ 1', emoji:'🤖', icon:'assets/icons/p2-code1.svg', color:'#2BB3A3', light:'#D6F5F1', type:'skill', mode:'code', codeSet:'p2a', codeLoop:true, levels:10, grade:'p2', isNew:true },
  { id:'p2-code2', name:'พาแมววนซ้ำ 2', emoji:'🔁', icon:'assets/icons/p2-code2.svg', color:'#2596A0', light:'#D6F1F5', type:'skill', mode:'code', codeSet:'p2b', codeLoop:true, levels:8, grade:'p2', isNew:true },
  { id:'p2-code3', name:'พาแมววนซ้ำ 3', emoji:'🎮', icon:'assets/icons/p2-code3.svg', color:'#1F7E88', light:'#D6EDF0', type:'skill', mode:'code', codeSet:'p2c', codeLoop:true, levels:8, grade:'p2', isNew:true },

  /* ---------- นักวิทย์ทายผล ป.2 (reuse predict-check engine — Phase 2.3) ---------- */
  { id:'p2-sci1', name:'นักวิทย์ ป.2 · มีชีวิตไหม', emoji:'🧫', icon:'assets/icons/p2-sci1.svg', color:'#3FA9C9', light:'#D9F0F8', type:'skill', mode:'science', sciSet:'p2living', levels:10, grade:'p2', isNew:true },
  { id:'p2-sci2', name:'นักวิทย์ ป.2 · วัสดุดูดซับน้ำ', emoji:'🌡️', icon:'assets/icons/p2-sci2.svg', color:'#7C6FD6', light:'#E6E2FA', type:'skill', mode:'science', sciSet:'p2absorb', levels:10, grade:'p2', isNew:true },

  /* ---------- engine ใหม่ ป.2 (IDEA + Phase 2.2): ร้านค้า/เศษส่วน/ตาชั่ง/ปฏิทิน — view แยกของตัวเอง ---------- */
  { id:'p2-money', name:'ร้านค้านกฮูก', emoji:'🪙', icon:'assets/icons/p2-money.svg', color:'#E5A93B', light:'#FBEBCB', type:'skill', mode:'money', levels:10, grade:'p2', isNew:true },
  { id:'p2-fraction', name:'พิซซ่าเศษส่วน', emoji:'🍕', icon:'assets/icons/p2-fraction.svg', color:'#E1503A', light:'#FBDBD4', type:'skill', mode:'fraction', levels:10, grade:'p2', isNew:true },
  { id:'p2-balance', name:'ตาชั่งวิเศษ', emoji:'⚖️', icon:'assets/icons/p2-balance.svg', color:'#7C8CFF', light:'#E4E8FF', type:'skill', mode:'balance', levels:10, grade:'p2', isNew:true },
  { id:'p2-calendar', name:'ปฏิทินวิเศษ', emoji:'📅', icon:'assets/icons/p2-calendar.svg', color:'#E67E9C', light:'#FBE1EA', type:'skill', mode:'calendar', levels:10, grade:'p2', isNew:true },
  /* ---------- 🔌🧩 ต่อวงจรไฟฟ้า + แท็งแกรม — **เปิดให้เล่นตั้งแต่ ป.1** (ผู้ใช้สั่ง 2026-08-17) ----------
     เดิมมีเฉพาะ ป.5-6 ⇒ เด็กชั้นเล็กเล่นไม่ได้เลย และในโหมดบ้าน `pickCat()` หาหมวดของชั้นตัวเองไม่เจอ
     จึงไม่เคยถูกแจกเป็นเควสต์ (ห้ามแก้ด้วยการผ่อนกฎให้ข้ามชั้น — กติกาที่ล็อกไว้)
     ⚠ ชั้นเล็กได้เนื้อหาที่ง่ายกว่าผ่าน `circuitMax` (ขนาดกระดาน) และ `tangramMax` (จำนวนชิ้น)
     ⚠ ใช้ไอคอนร่วมกับรุ่น ป.5-6 โดยตั้งใจ — เป็นเกมเดียวกัน คนละระดับความยาก */
  { id:'p2-circuit', name:'ต่อวงจรไฟฟ้า ป.2', emoji:'🔌', icon:'assets/icons/p6-circuit.svg', color:'#2E86C1', light:'#D6EAF8', type:'skill', mode:'circuit', circuitMax:3, levels:10, grade:'p2', isNew:true },
  { id:'p2-tangram', name:'ต่อรูปทรง ป.2', emoji:'🔷', icon:'assets/icons/p6-tangram.svg', color:'#8E5CD6', light:'#EBE1FA', type:'skill', mode:'tangram', tangramMax:3, levels:10, grade:'p2', isNew:true },
  /* ---------- กลไกเกมใหม่ (2026-09-21) — ใช้ engine quiz เดิม จึงเล่นได้ทั้งหน้าทำโจทย์และโหมดบ้าน ---------- */
  { id:'p2-spell', name:'หาคำสะกดผิด ป.2', emoji:'🕵️', icon:'assets/icons/p2-spell.svg', color:'#E08F00', light:'#FFF0D6', grade:'p2', poolPick:10, isNew:true, questions:[] },
  { id:'p2-sign', name:'เติมเครื่องหมาย ป.2', emoji:'➰', icon:'assets/icons/p2-sign.svg', color:'#7C5CFC', light:'#E9E3FF', grade:'p2', poolPick:10, isNew:true, questions:[] },
  { id:'p2-odd', name:'หาตัวที่ไม่เข้าพวก ป.2', emoji:'🟡', icon:'assets/icons/p2-odd.svg', color:'#2FB673', light:'#D6F3E4', grade:'p2', poolPick:10, isNew:true, questions:[] },
];
