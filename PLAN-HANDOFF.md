# 🧭 แผนงานส่งต่อ (Handoff) — งานค้าง 2 สาย · อัปเดต 2026-12-01

> ไฟล์นี้ให้ **session อื่นอ่านแล้วทำต่อได้ทันที** โดยไม่ต้องย้อนอ่านแชตเดิม
> อ่าน `CLAUDE.md` ก่อนเสมอ (กฎโปรเจกต์) · งานโหมดบ้านต้องเรียก skill `house-mode` + อ่าน `QUEST-DESIGN.md` หัวข้อ "⭐ สรุปบริบท"
> ⚠ **หลาย session/agent ทำงานบน repo เดียวกัน** — เช็ค `git status` / `git worktree list` / `git log` ของจริงก่อนลงมือทุกครั้ง อย่าเชื่อไฟล์นี้อย่างเดียว
> ⚠ **โควตาการใช้งานหมดบ่อย** ถ้าเปิด agent พร้อมกันหลายตัว — เปิดไม่เกิน ~3 ตัวพร้อมกัน และสั่งให้ commit เป็นช่วงๆ เสมอ

| สาย | branch / ที่อยู่ | สถานะ |
|---|---|---|
| A 🎄 เทศกาลคริสต์มาส + ปีใหม่ | `feature/xmas` (main working tree) | ✅ ทำงานได้ครบ · เทสผ่าน · **เหลือตรวจด้วยตา + เตรียม release** |
| B 📚 คลังโจทย์ "หลายวิธีคิด" | worktree ของ agent (`.claude/worktrees/…`) แยกต่อชั้น | 🟡 engine เสร็จ · เตรียม ป.1/ป.1 กำลังทำ · **ป.2-ป.6 + โหมดเกมใหม่ยังไม่เริ่ม** |

---

## A. 🎄 เทศกาลคริสต์มาส + ปีใหม่ (ข้อ 60 ของ `QUEST-DESIGN.md`)

**ผู้ใช้สั่ง (2026-11-30)** — ดูตาราง 60.1 · สรุป: 16 ธ.ค.–31 ม.ค. ทุกปี · 3 ช่วง (คริสต์มาสกลางวัน / ปีใหม่กลางคืน+พลุ / หน้าหนาว) ·
หิมะตกเฉพาะรอบจอ สีพื้นเมืองเดิม + กองหิมะ · ซานต้า+กวาง · เงินเทศกาล 🍬 แคนดี้เคน · กิจกรรม 8 อย่าง · กวางเรนเดียร์เป็นสัตว์เลี้ยง · ตุ๊กตาหิมะหน้าบ้านเก็บถาวร

### A.1 ทำเสร็จแล้ว (commit บน `feature/xmas`)
- ไฟล์ใหม่: `js/events/xmas.js` · `js/events/xmas-play.js` · `js/events/xmas-app.js` · `css/events/xmas.css` · `tests/house-xmas.spec.js` (XM1-XM9 ผ่าน desktop)
- แก้ไฟล์หลัก: `js/shared/festivals.js` (phases · more) · `js/house-event.js` (โหลดไฟล์คู่) · `js/app-festival.js` (`day:true`) · `js/house.js` (hook ใหม่ · ลานน้ำแข็ง · ท่าสเก็ต · กวาง · ปลอกคอ · decorKit/HouseFestKit) · `js/house-play.js` (seekText · playRows · pick) · `js/house-quests.js` (ตกปลาทะเลเมื่อบ่อเป็นน้ำแข็ง) · `js/house-furniture.js` (ของ `xm-*` 17 ชิ้น + ตุ๊กตาหิมะ) · `js/house-avatar.js` + `js/house-map.js` + `js/house-shop.js` (ชุด 8 แบบ · ราคา · FURN_MAX) · `js/house-icons.js` (ไอคอนครบ) · `js/shared/char-colors.js` + `js/house-pet-care.js` + `js/house-quest-data.js` (กวาง)
- เทสเทศกาลเดิม (`house-festival` FS · `house-loykrathong` LK · `fest-countdown`) ผ่านทั้งหมดเมื่อรันตอนเครื่องไม่โหลดหนัก — LK4 ถูกผ่อนจาก "จำนวนชุดเท่ากันเป๊ะ" เป็น "ไม่น้อยกว่า" (กติกาต่อท้ายได้)
- เอกสาร: `QUEST-DESIGN.md` ข้อ 60 · `CLAUDE.md` (หัวข้อระบบเทศกาล) · skill `house-mode`

### A.2 ยังเหลือ (ทำตามลำดับ)
1. **ตรวจด้วยตา** (ต้องดูภาพจริงทุกครั้ง — กติกาโปรเจกต์):
   `XM_OUT=/tmp/xm npx playwright test --config=tools/pw-review.config.js tests/_xmui.spec.js` แล้วเปิดภาพ `ui-*.png`
   - การ์ดกิจกรรม: ของขวัญ · ต้นไม้ (แพทเทิร์นลูกบอล) · ปั้น/แต่งตุ๊กตาหิมะ · แผงกิจกรรม 🎈 (แถวเทศกาล 5 แถว) · แลกของกับซานต้า · popup ต้อนรับ/carousel
   - ⛄ ตุ๊กตาหิมะในบ้าน (ทั้งตัวเปล่าและตอนใส่ของแต่งครบ) · 🦌 กวางเรนเดียร์ทุกสี + ตำแหน่งปลอกคอ (`PET_COLLAR` ใน house.js — ค่า `reindeer` ยังเดาจากโมเดล ต้องดูภาพ)
   - 👕 ชุดใหม่ hat 25-27 · pattern 23-24 · bag 16 · hold 25-26 **ทั้ง 2 เพศ** (ผมทะลุหมวกไหม · ของถือชนตัวไหม)
   - ⛸️ ท่าสเก็ต (กางแขน) มองจากหลายมุม · 🎆 พลุช่วงปีใหม่ `XM_PH=ny` ต้องอยู่ในจอ · 🌙 แสงกลางคืนช่วงปีใหม่
   - หน้าแรก: สายไฟประดับใต้แถบบน (`.fxm-lights` top 68px — ยังไม่เคยเห็นในภาพ) · จอแคบ/แท็บเล็ต
2. รัน `tests/house-xmas.spec.js` บน project **tablet** ด้วย (ตอนนี้รันแค่ desktop)
3. 📱 วัดเฟรมเรตบน iPad จริง `?fps=1` (หิมะ 360 เกล็ด + กองหิมะ ≤520 + พลุ) — ถ้าตกเยอะ ลด `NS` / จำนวนกองหิมะใน `ambient()` ของ `js/events/xmas.js`
4. **ถามผู้ใช้ก่อน merge เข้า `main`** (กฎ: feature ใหม่ต้องถามก่อน merge) → release **v3.5.0** ตามขั้นตอนใน `CLAUDE.md`
   (version · changelog สำหรับผู้ปกครอง · LOG.md · README · `?v=` ใน index.html + teacher/index.html · **`APP_ASSET_VER` ใน js/app-core.js** · `gh release create` หลัง push) — **ต้องขึ้นก่อน 9 ธ.ค.** (ป้ายนับถอยหลังเริ่ม 7 วันก่อน 16 ธ.ค.) · ห้าม push ก่อนผู้ใช้ตอบ "cf"
5. ⚠ ข้อสังเกตที่เจอระหว่างทำ (ยังไม่แก้ เพราะเป็นของฮาโลวีน): `js/events/halloween.js` มีคีย์ `lamp` ซ้ำ 2 ตัว (object สีไฟ + function ของแต่งเสา) ตัวหลังชนะ ⇒ สีไฟเสาส้มของฮาโลวีนไม่เคยทำงาน — ถามผู้ใช้ก่อนแก้

---

## B. 📚 คลังโจทย์ "หลายวิธีคิด" (ผู้ใช้สั่ง "ทำและแก้ทั้งหมด")

### B.1 เอกสารต้นทาง (อยู่ใน repo แล้ว)
- รายงานวิจัย: `research/วิธีคิด/รายงาน.md` (ข้อ 3.3 = 38 วิธีคิด · 3.5 = ควรเติมอะไรชั้นไหน · 4.2 = ระลอกงาน · 4.3 = เป้า/เกณฑ์ผ่าน · 4.4 = checklist คุณภาพ)
- **brief ที่ใช้สั่ง agent ทุกตัว: `research/วิธีคิด/BRIEF-agents.md`** (มติ · สคีมาฟิลด์ใหม่ · กฎ) — ⚠ ในไฟล์ยังชี้ path สแครชแพดเก่าที่อาจหายไปแล้ว ให้ใช้ไฟล์ใน repo แทน
- มติที่ใช้ (ผู้ใช้สั่งทำทั้งหมด = ใช้ข้อแนะนำของรายงาน): ผสมลงหมวดเดิม ไม่เปิดหมวดใหม่ · เป้า ~+6,600 ข้อ · ซ่อมของเดิม (ตัวลวงที่เดาได้ · ข้อซ้ำ · คู่แฝด) · ติด `k` ทุกข้อใหม่ · จำนวนลบ ป.6 = tier 5

### B.2 สถานะงาน (เช็คจริงด้วย `git worktree list` + `git -C <worktree> log --oneline -5`)
| งาน | branch (worktree) | สถานะ |
|---|---|---|
| ⚙️ engine ระลอก 0 | `worktree-agent-a5b36f524398fa84c` @ `a83dbc9` | ✅ เสร็จ — ตัวสุ่มไม่ซ้ำ (`js/quiz-seen.js` · คีย์ `p1quiz_seen_<id>` · รวมใน export/import) · ตัววาด `passage/grid/bars/numline` (`js/quiz-extras.js` ใช้ร่วมกับการ์ดเควสต์) · ปุ่ม 🔊 ฟังโจทย์ · แถวแพทเทิร์นกลับเป็น emoji · `tools/qmetrics.js` · `checkq` ตรวจฟิลด์ใหม่ · เทส `tests/quiz-extras.spec.js` (QX1-QX8) |
| 🧒 เตรียม ป.1 | `worktree-agent-ab955f3cd30caf11e` | 🟡 กำลังทำ (agent ถูกขัดเพราะโควตาหลายรอบ — ดู commit ล่าสุด) |
| 1️⃣ ป.1 | `worktree-agent-aa0e7e9824cab9bdf` | 🟡 กำลังทำ |
| 2️⃣-6️⃣ ป.2 – ป.6 | — | ⬜ ยังไม่เริ่ม (เปิดแล้วถูกตัดตั้งแต่อ่าน brief ไม่มีไฟล์ค้าง) |
| 🎮 ระลอก 4 โหมดใหม่ของเกม engine | — | ⬜ ยังไม่เริ่ม |

### B.3 วิธีทำต่อ
1. **ชั้นที่ยังไม่เริ่ม** — เปิด agent ชนิด `question-author` ทีละชั้น (ไม่เกิน ~3 พร้อมกัน) `isolation: worktree` · prompt แบบเดียวกับชั้นอื่น:
   อ่าน `research/วิธีคิด/BRIEF-agents.md` + รายงานข้อ 3.3-3.5/4.2-4.4 + `CLAUDE.md` + หลักสูตรชั้นนั้นใน `research/curriculum/ปN/` ·
   แก้ได้เฉพาะ `js/qbank/pN.js` · วัดก่อน/หลังด้วย `node tools/qmetrics.js` (มีใน branch engine — ถ้า worktree ยังไม่มี ให้คัดลอกมา) ·
   ซ่อมระลอก 0 → เติม ~900-1,100 ข้อ (ป.2 ~900 · ป.3/ป.4 ~1,000 · ป.5/ป.6 ~1,100) · ผ่านเกณฑ์ข้อ 4.3 ทุกหมวด · `node tools/checkq.js` 0 error ·
   **ห้ามรัน `npx playwright test`** (พอร์ต 8899 ใช้ร่วม) · commit เป็นช่วงๆ ใน worktree branch ตัวเอง · ห้าม push/merge
   ⚠ `k` ต้องเป็นรหัสเต็ม (`R6a/R6b/R6c/R6L` ไม่ใช่ `R6` เปล่า — `checkq` ของ engine ไม่ยอมรับ)
   ⚠ จุดเน้นเฉพาะชั้น: ป.3 = แนว NT · ป.4 = ระดับ TIMSS · ป.6 = แนว O-NET + ย้ายโจทย์จำนวนลบเป็น tier 5
2. **โหมดเกมใหม่ (ระลอก 4)** — agent `general-purpose` (worktree) · รายงานข้อ 2.6 + 4.6: ตาชั่งแทนค่า · ไล่โปรแกรม/หาบั๊ก · ทำนายวงจรไฟ ·
   แผนภูมิ "ข้อไหนจริง" · เงิน "เหรียญน้อยสุด/ซื้ออะไรได้" · ทายเกณฑ์จัดหมวด · นาฬิกา "ระยะเวลา/นาฬิกาผิด" — เป็นด่านเพิ่มในหมวดเดิม ·
   ต้องเล่นได้ในการ์ดเควสต์โหมดบ้าน (`OwlGames` mount) · ห้ามจับเวลา · เทสด้วยพอร์ตของตัวเอง (ไม่ใช่ 8899) · โหลด skill `game-engines-skill`
3. **รวมงาน** (เมื่อทุกชั้นเสร็จ): สร้าง `feature/thinking-qbank` จาก `main` → merge branch engine ก่อน → merge ทีละชั้น (คนละไฟล์ ไม่น่าชน) →
   `node tools/checkq.js` + `node tools/qmetrics.js --fail` → รันเทสที่เกี่ยว (`quiz-extras` · `curriculum` · `new-mechanics` · `smoke` · `teacher` · `house-quests` · `house-qbrowse` · `pre-phase5`) →
   สุ่มตรวจความถูกต้อง ≥10% ด้วย agent `data-audit` → **ถามผู้ใช้ก่อน merge เข้า main**
4. **อัปเดต `CLAUDE.md` ตอนรวมงาน** (engine agent ไม่ได้แก้เอง): เพิ่ม `js/quiz-seen.js` + `js/quiz-extras.js` ในลำดับโหลด (หลัง `app-core.js` ก่อน `game-quiz.js`) และรายการ syntax check ·
   คีย์ `p1quiz_seen_<id>` · วิธีใช้ `tools/qmetrics.js` · กฎ "แถวแพทเทิร์นเป็น emoji ล้วน" · สคีมาฟิลด์ใหม่ (`k/passage/pid/grid/bars/numline/say`)
5. ข้อที่ยังต้องให้ผู้ใช้ตัดสิน (จากรายงาน engine): โหมดบ้านยังใช้ตัวสุ่มแบบ seed เดิม (ไม่ใช้ประวัติ "เคยเห็น") · ปุ่มฟังโจทย์ทำให้การ์ดสูงขึ้น ~50px
6. 🗑️ เมื่อรวมงานเสร็จ ลบ worktree ที่ไม่ใช้แล้ว: `git worktree remove .claude/worktrees/<ชื่อ>` (เช็คว่ารวมแล้วจริงก่อน)
