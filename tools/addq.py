# -*- coding: utf-8 -*-
"""แทรกโจทย์ใหม่ต่อท้ายคลังของหมวดหนึ่งในไฟล์ js/qbank/<ชั้น>.js
   ใช้: python3 tools/addq.py <ชั้น> <catId> <ไฟล์โจทย์.txt>   (ไฟล์ = บรรทัดละ 1 ข้อ ขึ้นต้นด้วย {q:)
   ตรวจให้อัตโนมัติ: ข้อความโจทย์ต้องไม่ซ้ำของเดิมในหมวดเดียวกัน"""
import sys, re, io
g, cid, src = sys.argv[1], sys.argv[2], sys.argv[3]
path = 'js/qbank/%s.js' % g
s = io.open(path, encoding='utf-8').read()
key = "  '%s':[" % cid
i = s.index(key)
j = s.index('\n  ],', i)
block = s[i:j]
new = [l.rstrip() for l in io.open(src, encoding='utf-8').read().split('\n') if l.strip().startswith('{q:')]
# "ซ้ำ" = ทั้งบรรทัดโจทย์+ตัวเลือกเหมือนกัน (ข้อความโจทย์ซ้ำแต่ตัวเลือกคนละชุด = คนละข้อ ใช้ได้)
sig = lambda l: re.sub(r"\s+", '', (re.search(r"\{q:'((?:[^'\\]|\\.)*)'", l).group(1) if re.search(r"\{q:'((?:[^'\\]|\\.)*)'", l) else '')
                       + '|' + (re.search(r"choices:\[(.*?)\]", l).group(1) if re.search(r"choices:\[(.*?)\]", l) else ''))
old_qs = set(sig(l) for l in block.split('\n') if l.strip().startswith('{q:'))
dup = [l for l in new if sig(l) in old_qs]
if dup:
    print('❌ ซ้ำของเดิม %d ข้อ:' % len(dup)); [print('   ', d[:70]) for d in dup[:5]]; sys.exit(1)
seen = set(); dup2 = []
for l in new:
    q = sig(l)
    if q in seen: dup2.append(l[:60])
    seen.add(q)
if dup2:
    print('❌ ซ้ำกันเองในไฟล์ใหม่:', dup2[:5]); sys.exit(1)
# ข้อสุดท้ายของเดิมอาจไม่มีจุลภาคปิดท้าย ⇒ ต้องเติมก่อนต่อของใหม่ ไม่งั้นไฟล์พัง
head = s[:j].rstrip()
# ⚠ บล็อกเปล่า (`'cat':[`) ลงท้ายด้วย `[` — ถ้าเติมจุลภาคจะได้ `[,` = ช่องว่างในอาเรย์
#   ที่ JSON.stringify/forEach ข้ามไปเงียบๆ (เคยพลาดมาแล้ว 21 หมวดรวดเมื่อ 2026-09-21)
if not head.endswith(',') and not head.endswith('['): head += ','
add = '\n' + '\n'.join('      ' + l.strip() for l in new)
s = head + add + s[j:]
io.open(path, 'w', encoding='utf-8').write(s)
print('✅ %s/%s +%d ข้อ' % (g, cid, len(new)))
