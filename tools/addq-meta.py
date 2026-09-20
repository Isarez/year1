# -*- coding: utf-8 -*-
"""แทรกโจทย์ใหม่ต่อท้ายชุด questions ของหมวดในไฟล์ metadata (เช่น iq1-iq4 ที่สร้างด้วยฟังก์ชัน)
   ใช้: python3 tools/addq-meta.py <ไฟล์ js> <catId> <ไฟล์โจทย์.txt>"""
import sys, re, io
path, cid, src = sys.argv[1], sys.argv[2], sys.argv[3]
s = io.open(path, encoding='utf-8').read()
i = s.index("id:'%s'" % cid)
j = s.index('\n    ])', i)          # ปิดท้ายอาเรย์ .concat([...]) ของหมวดนี้
new = [l.rstrip() for l in io.open(src, encoding='utf-8').read().split('\n') if l.strip().startswith('{q:')]
sig = lambda l: re.sub(r"\s+", '', (re.search(r"\{q:'((?:[^'\\]|\\.)*)'", l).group(1) if re.search(r"\{q:'((?:[^'\\]|\\.)*)'", l) else '')
                       + '|' + (re.search(r"choices:\[(.*?)\]", l).group(1) if re.search(r"choices:\[(.*?)\]", l) else ''))
old = set(sig(l) for l in s[i:j].split('\n') if l.strip().startswith('{q:'))
dup = [l for l in new if sig(l) in old]
if dup: print('❌ ซ้ำของเดิม:', dup[0][:70]); sys.exit(1)
head = s[:j].rstrip()
if not head.endswith(','): head += ','
io.open(path, 'w', encoding='utf-8').write(head + '\n' + '\n'.join('      ' + l.strip() for l in new) + s[j:])
print('✅ %s +%d ข้อ' % (cid, len(new)))
