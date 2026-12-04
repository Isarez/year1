/* ================================================================================
   เกมเขียนโปรแกรมพาหุ่นยนต์ (code) — เรียงบล็อกคำสั่ง + loop + เงื่อนไข
   รวมตัวละครหุ่นยนต์ voxel และกระดานกริดแบบ isometric
   ต้องโหลดหลัง js/app-core.js
   ================================================================================ */

/* ============================= CODE GAME ("เรียงคำสั่งหุ่นยนต์" — Phase 1.3 coding mechanic)
   เรียงบัตรคำสั่ง (เดินหน้า/เลี้ยวซ้าย-ขวา) เป็นลำดับ แล้วกด "เล่น" ให้หุ่นยนต์เดินบนกริดไปเก็บดาว
   engine เก็บ program เป็น array แบน (เผื่อขยาย loop/เงื่อนไข/parameter ให้ ป.2-6 ในอนาคต) ============================= */
let codeGame = null;
let codeTimer = null;
const CODE_DIRS = [{dr:-1,dc:0},{dr:0,dc:1},{dr:1,dc:0},{dr:0,dc:-1}]; // 0=ขึ้น 1=ขวา 2=ลง 3=ซ้าย
const CODE_CMD = { forward:{ lbl:'เดินหน้า' }, left:{ lbl:'หันซ้าย' }, right:{ lbl:'หันขวา' }, ifwall:{ lbl:'ถ้าเจอกำแพงให้เลี้ยว' } };
/* ---- SVG ไอคอนปุ่มคำสั่ง (toon สวยงาม แทน emoji) ---- */
const CMD_ICON = {
  forward:'<svg viewBox="0 0 32 32"><path d="M16 4 L27 16 H21 V27 H11 V16 H5 Z" fill="#3B9E5B" stroke="#276b3d" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 8 L22 14 H18.5" fill="none" stroke="#c8f0d4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left:'<svg viewBox="0 0 32 32"><path d="M20 27 Q10 27 10 15" fill="none" stroke="#E8934A" stroke-width="4.4" stroke-linecap="round"/><path d="M4 16 L10 8 L16 16 Z" fill="#E8934A" stroke="#bf6f28" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  right:'<svg viewBox="0 0 32 32"><path d="M12 27 Q22 27 22 15" fill="none" stroke="#E8934A" stroke-width="4.4" stroke-linecap="round"/><path d="M28 16 L22 8 L16 16 Z" fill="#E8934A" stroke="#bf6f28" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  ifwall:'<svg viewBox="0 0 32 32"><circle cx="10.5" cy="18" r="8" fill="#6cbf80" stroke="#3f8f57" stroke-width="2"/><circle cx="7.5" cy="15.5" r="2.4" fill="#a6e0ae"/><path d="M16 22 Q26 22 26 13" fill="none" stroke="#E8934A" stroke-width="3.4" stroke-linecap="round"/><path d="M30 14 L26 7.5 L22 14 Z" fill="#E8934A" stroke="#bf6f28" stroke-width="1.9" stroke-linejoin="round"/></svg>'
};
/* ---- ตัวละครหุ่นยนต์ voxel 3D (ประกอบจากบล็อกลูกบาศก์ isometric แบบเดียวกับพื้น — สไตล์ "บ้านของหนู") หัน 4 ทิศ + เดินได้ ---- */
const ROBOT_VB = 52;
/* บล็อกลูกบาศก์ isometric: top(x, y-hh)..., ด้านข้างลง H — 3 เฉด cel-shading + เส้นขอบหนา */
/* ตัวละครแมวส้ม (voxel/toon มน) — mode: front(หันหน้า/ลง) / side(มองข้างไปขวา) / back(หันหลัง/ขึ้น) */
function buildRobot(mode){
  const F='#f4a860', FL='#ffe6c4', OUT='#b06d2e', INNER='#ffb3c1', NOSE='#ff8fa3', EYE='#3a4a40', ST='#e0913f';
  let s='';
  // หาง
  s += '<path d="M38 47 Q51 44 47 31 Q45 25 39 28" fill="none" stroke="#e89a4e" stroke-width="7" stroke-linecap="round"/>';
  // ขาหน้า 2 ข้าง (ไว้ทำ animation เดิน)
  s += '<g class="rb-legL"><ellipse cx="20" cy="52" rx="5.2" ry="3.8" fill="'+FL+'" stroke="'+OUT+'" stroke-width="2"/></g>';
  s += '<g class="rb-legR"><ellipse cx="32" cy="52" rx="5.2" ry="3.8" fill="'+FL+'" stroke="'+OUT+'" stroke-width="2"/></g>';
  // ลำตัว
  s += '<ellipse cx="26" cy="40" rx="13.5" ry="12.5" fill="'+F+'" stroke="'+OUT+'" stroke-width="2.4"/>';
  if(mode!=='back') s += '<ellipse cx="26" cy="43" rx="7" ry="8" fill="'+FL+'"/>';  // ท้องขาว
  // หัว
  s += '<circle cx="26" cy="17" r="14" fill="'+F+'" stroke="'+OUT+'" stroke-width="2.4"/>';
  // หูสองข้าง
  s += '<path d="M15 9 L10 -2 L23 6 Z" fill="'+F+'" stroke="'+OUT+'" stroke-width="2" stroke-linejoin="round"/>';
  s += '<path d="M37 9 L42 -2 L29 6 Z" fill="'+F+'" stroke="'+OUT+'" stroke-width="2" stroke-linejoin="round"/>';
  if(mode!=='back'){
    s += '<path d="M16.5 6.5 L14 0.5 L20.5 5 Z" fill="'+INNER+'"/><path d="M35.5 6.5 L38 0.5 L31.5 5 Z" fill="'+INNER+'"/>'; // หูใน
    s += '<ellipse cx="26" cy="22" rx="8.5" ry="6.5" fill="'+FL+'"/>';  // ปาก
    const ex = (mode==='side') ? 4 : 0;
    s += '<circle cx="'+(20+ex)+'" cy="16" r="3.1" fill="'+EYE+'"/><circle cx="'+(32+ex-(mode==='side'?4:0))+'" cy="16" r="3.1" fill="'+EYE+'"/>';
    s += '<circle cx="'+(21+ex)+'" cy="15" r="1" fill="#fff"/><circle cx="'+(33+ex-(mode==='side'?4:0))+'" cy="15" r="1" fill="#fff"/>';
    s += '<path d="M23.5 21 L28.5 21 L26 24 Z" fill="'+NOSE+'" stroke="'+OUT+'" stroke-width="0.8" stroke-linejoin="round"/>'; // จมูก
    s += '<path d="M26 24 Q23 27 20.5 24.5 M26 24 Q29 27 31.5 24.5" fill="none" stroke="'+OUT+'" stroke-width="1.3" stroke-linecap="round"/>'; // ปากยิ้ม
    s += '<path d="M17 21 H7 M17 24 H8 M35 21 H45 M35 24 H44" stroke="'+OUT+'" stroke-width="1" stroke-linecap="round" opacity="0.65"/>'; // หนวด
    s += '<circle cx="15" cy="21" r="2.2" fill="'+NOSE+'" opacity="0.45"/><circle cx="37" cy="21" r="2.2" fill="'+NOSE+'" opacity="0.45"/>'; // แก้ม
    s += '<path d="M22 5 v4 M26 4 v4 M30 5 v4" stroke="'+ST+'" stroke-width="1.7" stroke-linecap="round" opacity="0.5"/>'; // ลายหัว
  } else {
    s += '<path d="M20 8 v6 M26 6 v7 M32 8 v6" stroke="'+ST+'" stroke-width="1.9" stroke-linecap="round" opacity="0.5"/>'; // ลายหลังหัว
    s += '<path d="M19 34 h14 M20 40 h12 M21 45 h10" stroke="'+ST+'" stroke-width="2" stroke-linecap="round" opacity="0.5"/>'; // ลายหลังตัว
  }
  return s;
}
/* ตัวชี้ทิศเป็น "ปลา" (เข้ากับแมว) หัวปลาชี้ไปทิศที่แมวหัน (มองจากบน: dir 0=↑ 1=→ 2=↓ 3=←) */
function facingArrow(dir){
  const P = [[26,-4,-90],[52,30,0],[26,62,90],[0,30,180]][dir];  // [x, y, มุมหมุน] — ปลาชี้ขวาเป็นค่าตั้งต้น
  return '<g transform="translate('+P[0]+','+P[1]+') rotate('+P[2]+')" class="rb-arrow">'+
    '<path d="M-8 0 L-13.5 -4.5 L-13.5 4.5 Z" fill="#7fc9e6" stroke="#3f8fb0" stroke-width="1.6" stroke-linejoin="round"/>'+  // หางปลา
    '<ellipse cx="-1" cy="0" rx="7.5" ry="5.2" fill="#8fd3ec" stroke="#3f8fb0" stroke-width="1.6"/>'+                          // ตัวปลา
    '<circle cx="3.5" cy="-1.4" r="1.3" fill="#22384a"/>'+                                                                     // ตา
    '<path d="M-3 -1 q2 1 4 0" fill="none" stroke="#3f8fb0" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>'+        // เหงือก
    '</g>';
}
function robotSvg(dir){
  const mode = dir===0 ? 'back' : (dir===2 ? 'front' : 'side');
  const flip = (dir===3);  // ซ้าย = มองข้างแบบกลับด้านของขวา
  const g = flip ? '<g transform="translate('+ROBOT_VB+',0) scale(-1,1)">'+buildRobot(mode)+'</g>' : buildRobot(mode);
  return '<svg class="cchar-svg" viewBox="0 0 '+ROBOT_VB+' 60">'+g+facingArrow(dir)+'</svg>';
}
/* ---- จุดหมาย: บ้านแมว (วางที่ช่องเป้าหมาย ฐานที่ y=0) ---- */
const GOAL_CHAR =
  '<ellipse cx="0" cy="2" rx="18" ry="5" fill="#000" opacity="0.10"/>'+                                         // เงา
  '<rect x="-15" y="-19" width="30" height="21" rx="5" fill="#f0d3a8" stroke="#b98a52" stroke-width="2.4"/>'+   // ตัวบ้าน
  '<path d="M-19 -17 L0 -33 L19 -17 Z" fill="#ef7a52" stroke="#c8542f" stroke-width="2.4" stroke-linejoin="round"/>'+ // หลังคา
  '<circle cx="0" cy="-16" r="2.4" fill="#ffe08a" stroke="#c8542f" stroke-width="1.4"/>'+                        // ป้ายกลมบนหลังคา
  '<path d="M-15 -2 h30" stroke="#b98a52" stroke-width="1.6"/>'+
  '<circle cx="0" cy="-5" r="8.5" fill="#4a3528"/>'+                                                            // ประตูกลม (ทางเข้าแมว)
  '<circle cx="0" cy="-5" r="8.5" fill="none" stroke="#b98a52" stroke-width="2"/>'+
  '<path d="M-11 -19 l4 -3 M11 -19 l-4 -3" stroke="#c8542f" stroke-width="0" />'+
  '<circle cx="0" cy="-9.5" r="2" fill="#fff" opacity="0.85"/><circle cx="-2.6" cy="-11.6" r="1" fill="#fff" opacity="0.85"/><circle cx="2.6" cy="-11.6" r="1" fill="#fff" opacity="0.85"/><circle cx="-4.2" cy="-9.5" r="0.9" fill="#fff" opacity="0.85"/><circle cx="4.2" cy="-9.5" r="0.9" fill="#fff" opacity="0.85"/>'; // รอยเท้าแมวเหนือประตู
function robotLevelsFor(cat){
  if(cat.codeSet==='p3a') return ROBOT_LEVELS_P3A;
  if(cat.codeSet==='p3b') return ROBOT_LEVELS_P3B;
  if(cat.codeSet==='p3c') return ROBOT_LEVELS_P3C;
  if(cat.codeSet==='p3if') return ROBOT_LEVELS_P3IF;
  if(cat.codeSet==='p5a') return ROBOT_LEVELS_P5A;
  if(cat.codeSet==='p6a') return ROBOT_LEVELS_P6A;
  if(cat.codeSet==='p2a') return ROBOT_LEVELS_P2A;
  if(cat.codeSet==='p2b') return ROBOT_LEVELS_P2B;
  if(cat.codeSet==='p2c') return ROBOT_LEVELS_P2C;
  if(cat.codeSet==='code3') return ROBOT_LEVELS3;
  if(cat.codeSet==='code2') return ROBOT_LEVELS2;
  return ROBOT_LEVELS;
}

function startCodeGame(catId){
  stopARGame();
  clearTimeout(codeTimer); codeTimer = null;
  lastGameType = 'code'; lastCatId = catId;
  const cat = catById(catId);
  codeGame = emInit({ catId, level:1, mistakes:0, totalLevels:cat.levels, set:robotLevelsFor(cat), program:[], running:false, robot:null, lv:null, loop:!!cat.codeLoop, cond:!!cat.codeCond, repeat:1, repeatMax:(cat.codeCond?10:6) }, cat);
  const repRow = $('code-repeat-row'); if(repRow) repRow.hidden = !cat.codeLoop;
  codeView.querySelectorAll('.code-cmd-cond').forEach(b=>{ b.hidden = !cat.codeCond; });
  showOnlyView(codeView);
  document.documentElement.style.setProperty('--cat-color', cat.color);
  codeView.querySelectorAll('.progress-fill').forEach(el=>el.style.setProperty('--cat-color', cat.color));
  setCatLabel('code-cat-label', cat);
  renderCodeLevel();
  window.scrollTo({top:0, behavior:'smooth'});
  setTimeout(()=>showOwlMsg('start'), 600);
}

function renderCodeLevel(){
  if(!codeGame) return;
  /* 🛟 การ์ดเควสต์ถูกปิดกลางคัน = `stop()` ล้าง state ทิ้งไปแล้ว แต่ setTimeout เลื่อนด่าน
     ที่ตั้งไว้ก่อนหน้ายังยิงตามมา ⇒ ต้องกันไว้ ไม่งั้นอ่าน property ของ null แล้วพัง
     (บั๊กจริงที่จับได้ตอนรีวิว 2026-08-17: ตอบข้อแล้วปิดการ์ดทันที เกมทายเงา throw) */
  const g = codeGame;
  clearTimeout(codeTimer); codeTimer = null;
  codeAltReset();
  const altMode = emAltMode(g, g.level);
  if(altMode && renderCodeAlt(altMode)) return;
  const lv = g.set[(g.level-1) % g.set.length];
  g.lv = lv;
  g.robot = { r:lv.start.r, c:lv.start.c, dir:lv.start.dir };
  g.program = [];
  g.running = false;
  g.repeat = 1; updateRepeatLabel();
  $('code-level-counter').textContent = g.level+'/'+g.totalLevels;
  $('code-progress-fill').style.width = ((g.level-1)/g.totalLevels*100)+'%';
  $('code-hint').textContent = g.cond
    ? 'ใส่บัตร "🌳 ถ้าเจอกำแพงให้เลี้ยว" แล้วตั้งทำซ้ำเยอะๆ แมวจะเดินเลี้ยวเองจนถึงบ้าน!'
    : g.loop
      ? 'เรียงบัตร แล้วตั้ง "🔁 ทำซ้ำ" ให้แมวเดินซ้ำหลายรอบ จนถึงบ้าน!'
      : 'เรียงบัตรคำสั่งให้แมวเดินกลับบ้าน แล้วกด "เล่น"!';
  $('code-run-btn').disabled = false;
  setCodeControlsDisabled(false);
  drawIsoBoard();
  renderCodeProgram();
}

/* ---------- กระดานกริดแบน (มองจากบน) — ธีมพาสเทลปัจจุบัน: ช่องมนลายหมากรุก + พุ่มไม้ + เพื่อน ---------- */
function isoMetrics(N){
  const CELL=62, PAD=12, TOP=26;   // TOP = เผื่อพื้นที่หัวตัวละครที่โผล่เหนือช่องบนสุด
  const vbW = N*CELL + 2*PAD;
  const vbH = N*CELL + 2*PAD + TOP;
  return {CELL, PAD, TOP, vbW, vbH, N};
}
function isoCenter(m,r,c){ return { x: m.PAD + c*m.CELL + m.CELL/2, y: m.TOP + m.PAD + r*m.CELL + m.CELL/2 }; }

/* พุ่มไม้มนนุ่ม (แทนกำแพง) — วางเต็มช่อง */
function drawBush(cx, cy){
  return '<ellipse cx="'+cx+'" cy="'+(cy+16)+'" rx="21" ry="6.5" fill="#000" opacity="0.08"/>'+
    '<circle cx="'+(cx-10)+'" cy="'+(cy+4)+'" r="13" fill="#6cbf80"/>'+
    '<circle cx="'+(cx+10)+'" cy="'+(cy+4)+'" r="13" fill="#5fb173"/>'+
    '<circle cx="'+cx+'" cy="'+(cy-6)+'" r="14.5" fill="#7ecb8f"/>'+
    '<ellipse cx="'+(cx-6)+'" cy="'+(cy-9)+'" rx="6" ry="4" fill="#a6e0ae"/>'+
    '<circle cx="'+(cx+7)+'" cy="'+(cy-1)+'" r="2.2" fill="#fff" opacity="0.45"/>';
}

function drawIsoBoard(){
  const g = codeGame, lv = g.lv, N = lv.size;
  const m = isoMetrics(N);
  g.iso = m;
  const svg = $('code-iso-svg');
  svg.setAttribute('viewBox', '0 0 '+m.vbW+' '+m.vbH);
  $('code-iso-stage').style.setProperty('--iso-aspect', m.vbW+' / '+m.vbH);
  const wallSet = new Set((lv.walls||[]).map(w=>w[0]+','+w[1]));
  const CELL=m.CELL, GAP=6, R=13;
  /* กรอบกระดานมนๆ */
  const bx=m.PAD-5, by=m.TOP+m.PAD-5, bw=N*CELL+10;
  let out = '<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bw+'" rx="20" fill="#d3ecdb" stroke="#a9d8ba" stroke-width="3.5"/>';
  let goalChar = '';
  for(let r=0;r<N;r++){
    for(let c=0;c<N;c++){
      const ct = isoCenter(m, r, c), cx = ct.x, cy = ct.y;
      const isWall = wallSet.has(r+','+c);
      const isGoal = (lv.goal.r===r && lv.goal.c===c);
      const tx = cx-CELL/2+GAP/2, ty = cy-CELL/2+GAP/2, tw = CELL-GAP;
      const fill = isGoal ? '#ffe6a0' : (((r+c)%2===0) ? '#c3ebcf' : '#aadcb8');
      const stroke = isGoal ? '#eac766' : '#94cfa7';
      out += '<rect x="'+tx+'" y="'+ty+'" width="'+tw+'" height="'+tw+'" rx="'+R+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
      if(isGoal){
        out += '<circle cx="'+cx+'" cy="'+cy+'" r="'+(tw*0.36)+'" fill="#fff3c4" opacity="0.7"/>';
        goalChar = '<g transform="translate('+cx+','+(cy+4)+')"><g class="code-goal-char">'+GOAL_CHAR+'</g></g>';
      }
      if(isWall) out += drawBush(cx, cy);
    }
  }
  /* 🧠 ด่าน "ไล่โปรแกรม": ของ 4 ชิ้นบนช่องที่เป็นตัวเลือก (emoji ชุดเดียวกับปุ่มคำตอบ) */
  ((g.alt && g.alt.marks) || []).forEach(mk=>{
    const ct = isoCenter(m, mk.r, mk.c);
    out += '<circle cx="'+ct.x+'" cy="'+ct.y+'" r="21" fill="#fff" opacity="0.92" stroke="#F0B84B" stroke-width="3"/>'+
           '<text x="'+ct.x+'" y="'+(ct.y+1)+'" font-size="26" text-anchor="middle" dominant-baseline="central">'+mk.e+'</text>';
  });
  svg.innerHTML = out + goalChar;
  codeMoveChar(false);
}

function codeMoveChar(animate){
  const g = codeGame, m = g.iso;
  if(!m) return;
  const ct = isoCenter(m, g.robot.r, g.robot.c);
  const el = $('code-char');
  if(el.dataset.dir !== ''+g.robot.dir){ el.innerHTML = robotSvg(g.robot.dir); el.dataset.dir = g.robot.dir; }
  el.style.width = (ROBOT_VB/m.vbW*100*1.0)+'%';    // ขนาดตัวละครสัมพันธ์กับกริด (แมวตัวเล็กลง)
  if(!animate) el.style.transition = 'none';
  el.style.left = (ct.x/m.vbW*100)+'%';
  el.style.top  = (ct.y/m.vbH*100)+'%';
  if(!animate){ void el.offsetWidth; el.style.transition = ''; }
  if(g.robotBump){
    el.classList.remove('code-bump'); void el.offsetWidth; el.classList.add('code-bump');
    g.robotBump = false;
  }
}

function renderCodeProgram(){
  const g = codeGame;
  const prog = $('code-program');
  prog.innerHTML = '';
  if(g.program.length===0){
    prog.innerHTML = '<span class="code-prog-empty">แตะบัตรคำสั่งด้านล่างเพื่อเรียงลำดับ 👇</span>';
    return;
  }
  g.program.forEach((cmd,i)=>{
    const card = document.createElement('button');
    card.className = 'code-prog-card';
    card.dataset.i = i;
    card.innerHTML = '<span class="cpc-num">'+(i+1)+'</span><span class="cpc-ico">'+CMD_ICON[cmd]+'</span>';
    card.setAttribute('aria-label','ลบคำสั่ง '+CODE_CMD[cmd].lbl);
    card.addEventListener('click', ()=>{ if(g.running) return; playClick(); g.program.splice(i,1); renderCodeProgram(); });
    prog.appendChild(card);
  });
}

function codeAddCommand(cmd){
  const g = codeGame;
  if(!g || g.running || g.alt) return;
  if(g.program.length >= 24){ showToast('🐱','คำสั่งเยอะพอแล้วนะ ลองกด "เล่น" ดู!'); return; }
  playClick();
  g.program.push(cmd);
  renderCodeProgram();
}

function setCodeControlsDisabled(dis){
  codeView.querySelectorAll('.code-cmd-btn, #code-clear-btn, #code-repeat-btn').forEach(b=>{ b.disabled = dis; });
}

/* ---- loop (ทำซ้ำ N รอบ) — Phase 2.2 ป.2 ---- */
function updateRepeatLabel(){ const el = $('code-repeat-n'); if(el) el.textContent = (codeGame && codeGame.repeat) || 1; }
function codeCycleRepeat(){
  const g = codeGame; if(!g || g.running) return;
  playClick();
  g.repeat = ((g.repeat||1) % (g.repeatMax||6)) + 1;  // วน 1→2→…→max→1 (max=10 สำหรับบัตรเงื่อนไขที่เดินตามกำแพงยาว)
  updateRepeatLabel();
}

function codeRun(){
  const g = codeGame;
  if(!g || g.running || g.alt) return;     /* ด่านแบบใหม่ไม่มีปุ่มเล่น (ซ่อนอยู่) */
  if(g.program.length===0){ showToast('🐱','เรียงบัตรคำสั่งก่อนนะ แล้วค่อยกดเล่น!'); return; }
  g.running = true;
  $('code-run-btn').disabled = true;
  setCodeControlsDisabled(true);
  $('code-char').classList.add('walking');
  $('code-hint').textContent = 'แมวกำลังเดินตามคำสั่ง...';
  /* ขยายโปรแกรมตามจำนวนรอบ (loop) — highlight การ์ดต้นฉบับด้วย index modulo */
  const times = g.loop ? (g.repeat || 1) : 1;
  const baseLen = g.program.length;
  const full = [];
  for(let k=0;k<times;k++) full.push(...g.program);
  let i = 0;
  const step = ()=>{
    if(i >= full.length){ codeCheckResult(); return; }
    const cmd = full[i];
    codeHighlightProgCard(i % baseLen);
    i++;
    applyCodeCommand(cmd);
    codeMoveChar(true);
    /* ถึงบ้านแล้วหยุดทันที (สำคัญกับบัตรเงื่อนไข+ทำซ้ำ ที่ตั้งรอบเผื่อไว้เยอะ) */
    if(g.robot.r===g.lv.goal.r && g.robot.c===g.lv.goal.c){ codeTimer = setTimeout(codeCheckResult, 430); return; }
    codeTimer = setTimeout(step, 560);
  };
  codeTimer = setTimeout(step, 350);
}

function applyCodeCommand(cmd){
  const g = codeGame, lv = g.lv;
  if(cmd==='left'){ g.robot.dir = (g.robot.dir+3)%4; }
  else if(cmd==='right'){ g.robot.dir = (g.robot.dir+1)%4; }
  else if(cmd==='forward'){
    const d = CODE_DIRS[g.robot.dir];
    const nr = g.robot.r + d.dr, nc = g.robot.c + d.dc;
    const wallSet = new Set((lv.walls||[]).map(w=>w[0]+','+w[1]));
    if(nr>=0 && nc>=0 && nr<lv.size && nc<lv.size && !wallSet.has(nr+','+nc)){ g.robot.r = nr; g.robot.c = nc; }
    else { g.robotBump = true; playClick(); }
  }
  else if(cmd==='ifwall'){
    /* บัตรเงื่อนไข (if-then-else): ถ้าข้างหน้ามีกำแพง/ขอบ → หันขวา, ไม่งั้น → เดินหน้า */
    const d = CODE_DIRS[g.robot.dir];
    const nr = g.robot.r + d.dr, nc = g.robot.c + d.dc;
    const wallSet = new Set((lv.walls||[]).map(w=>w[0]+','+w[1]));
    const blocked = !(nr>=0 && nc>=0 && nr<lv.size && nc<lv.size && !wallSet.has(nr+','+nc));
    if(blocked){ g.robot.dir = (g.robot.dir+1)%4; }
    else { g.robot.r = nr; g.robot.c = nc; }
  }
}

function codeHighlightProgCard(i){
  $('code-program').querySelectorAll('.code-prog-card').forEach(c=>c.classList.toggle('active', +c.dataset.i===i));
}
function codeClearProgHighlight(){
  $('code-program').querySelectorAll('.code-prog-card').forEach(c=>c.classList.remove('active'));
}

function codeCheckResult(){
  const g = codeGame, lv = g.lv;
  $('code-char').classList.remove('walking');
  const win = g.robot.r===lv.goal.r && g.robot.c===lv.goal.c;
  if(win){
    playCorrect(); mascotHappy(); showOwlMsg('correct');
    $('code-hint').textContent = 'เก่งมาก! แมวกลับถึงบ้านแล้ว!';
    $('code-progress-fill').style.width = (g.level/g.totalLevels*100)+'%';
    setTimeout(()=>{
      if(g.level >= g.totalLevels){ finishCodeGame(); }
      else { g.level++; renderCodeLevel(); }
    }, 1300);
  } else {
    g.mistakes++;
    playWrong(); showOwlMsg('wrong');
    $('code-hint').textContent = 'ยังไม่ถึงบ้านเลย ลองแก้คำสั่งแล้วกดเล่นใหม่นะ!';
    setTimeout(()=>{
      g.robot = { r:lv.start.r, c:lv.start.c, dir:lv.start.dir };
      g.running = false;
      $('code-run-btn').disabled = false;
      setCodeControlsDisabled(false);
      codeClearProgHighlight();
      codeMoveChar(true);
    }, 1400);
  }
}

function finishCodeGame(){
  if(!codeGame) return;
  /* 🛟 ผลลัพธ์มาถึงหลังการ์ดถูกปิดไปแล้ว (setTimeout ค้าง) ⇒ state ถูกล้างแล้ว จบเงียบๆ */
  clearTimeout(codeTimer); codeTimer = null;
  /* ⭐ ส่งผลกลับโฮสต์ก่อนเสมอ (ล้างตัวจับเวลาไปแล้วข้างบน จะได้ไม่มีอะไรค้างทำงานต่อ) */
  if(reportGameResult(codeGame.catId, codeGame.mistakes, codeGame.totalLevels, 'พาหุ่นยนต์')) return;
  const cat = catById(codeGame.catId);
  const mistakes = codeGame.mistakes;
  const totalLevels = codeGame.totalLevels;
  showOnlyView(resultView);
  const stars = mistakes===0 ? 3 : (mistakes<=4 ? 2 : 1);
  const prev = progress[cat.id];
  const wasUnlocked = prev && prev.unlocked;
  const newlyUnlocked = !wasUnlocked && stars>=2;
  progress[cat.id] = { best: prev ? Math.max(prev.best, totalLevels) : totalLevels, stars: prev ? Math.max(prev.stars, stars) : stars, unlocked: wasUnlocked || stars>=2 };
  saveProgress();
  const cname = activeChild ? activeChild.name+' ' : '';
  $('result-emoji').textContent = stars===3 ? '🏆' : stars===2 ? '🎉' : '💪';
  $('result-title').textContent = stars===3 ? cname+'สุดยอดโปรแกรมเมอร์!' : stars===2 ? cname+'เก่งมากเลย!' : 'ทำได้ดีแล้วนะ '+cname+'!';
  const starsRow = $('stars-row'); starsRow.innerHTML = '';
  for(let i=0;i<3;i++){ const s=document.createElement('span'); s.textContent='⭐'; starsRow.appendChild(s); }
  Array.from(starsRow.children).forEach((s,i)=>{ setTimeout(()=>{ if(i<stars) s.classList.add('lit'); }, 200+i*220); });
  $('score-line').textContent = 'พาแมวกลับบ้านครบ '+totalLevels+' ด่าน! (พลาด '+mistakes+' ครั้ง)';
  $('score-sub').textContent = stars===3 ? cname+'สั่งให้แมวเดินเป๊ะทุกด่านเลย!' : stars===2 ? 'เก่งขึ้นทุกวันเลยนะ '+cname+'!' : 'ไม่เป็นไรนะ ลองอีกครั้งเก็บดาวเพิ่ม!';
  const stickerBlock = $('sticker-block');
  if(newlyUnlocked){ stickerBlock.hidden=false; setStickerEarned(cat); pendingSticker=cat.id; setTimeout(()=>{ burstCenterTop(40); playCongrats(); },250); setTimeout(()=>showOwlMsg('sticker'),400); }
  else { stickerBlock.hidden=true; if(mistakes===0){ setTimeout(()=>showOwlMsg('perfect'),400);} if(stars>=2) setTimeout(()=>{ burstCenterTop(50); playCongrats(); },250); }
  $('review-wrap').hidden = true;
  window.scrollTo({top:0, behavior:'smooth'});
}

/* ============================= 🧠 ระลอก 4: "ไล่โปรแกรม" (trace) + "หาบัตรที่ผิด" (bug) =============================
   ที่มา: research/วิธีคิด/รายงาน.md ข้อ 2.6 — เกมนี้ฝึกแต่ "สร้างโปรแกรม" ⇒ เพิ่ม R10 อีก 2 ทาง
     trace = อ่านโปรแกรมที่ให้มาแล้วทายว่าแมวไปหยุดที่ไหน (ของ 4 ชิ้นบนกระดาน = ตัวเลือก)
     bug   = โปรแกรมมีบัตรผิด 1 ใบ แมวเลยไปไม่ถึงบ้าน → แตะบัตรที่ผิด (ตัวชี้วัด ว 4.2 ป.2-6 "ตรวจหาข้อผิดพลาด")
   🔒 คำตอบถูกมีข้อเดียวเสมอ: ด่านถูกสร้างแบบสุ่มแล้ว **จำลองการเดินจริงตรวจซ้ำ** ก่อนให้เด็กเห็น
      - trace: โปรแกรมต้องไม่ชนพุ่มไม้/ขอบเลย (ชนแล้วเด็กงงว่านับก้าวไหม) · ตัวลวงมาจากความเข้าใจผิดจริง
        (สลับซ้าย-ขวา · ทำซ้ำขาด/เกิน 1 รอบ · คิดว่า "หัน" = เดิน · เจอกำแพงแล้วเลี้ยวผิดข้าง)
      - bug: บัตรที่แก้แล้วถึงบ้านได้ต้องมี "ตำแหน่งเดียว" (ไล่แทนทุกบัตรด้วยทุกคำสั่งแล้วนับ)
   ⚠ กระดานของด่านแบบใหม่สร้างเอง (ขนาดเท่าด่านเดิม) ไม่แตะคลังด่าน ROBOT_LEVELS */
const CODE_MARKS = ['🥛','⭐','🍎','🌸'];   /* ⚠ ห้ามใช้ปลา — ตัวชี้ทิศของแมวเป็นรูปปลาอยู่แล้ว เด็กจะสับสน */
function codeAltKind(g){ return g.cond ? 'cond' : (g.loop ? 'loop' : 'plain'); }
function codeAltCmds(kind){ return kind === 'cond' ? ['forward','left','right','ifwall'] : ['forward','left','right']; }
function codeFreeCell(lv, r, c){ return r>=0 && c>=0 && r<lv.size && c<lv.size && !lv.wallSet.has(r+','+c); }
/* จำลองการเดินแบบเดียวกับ applyCodeCommand ทุกประการ (ifTurn: 1 = เลี้ยวขวา ตามบัตรจริง · 3 = เลี้ยวซ้าย ไว้ทำตัวลวง) */
function codeSimulate(lv, start, body, rep, stopAtGoal, ifTurn){
  const p = {r:start.r, c:start.c, dir:start.dir};
  let bumps = 0, reached = false, wallTurns = 0, n = 0;
  outer: for(let k=0; k<rep; k++) for(let i=0; i<body.length; i++){
    const cmd = body[i]; n++;
    if(cmd==='left') p.dir = (p.dir+3)%4;
    else if(cmd==='right') p.dir = (p.dir+1)%4;
    else {
      const d = CODE_DIRS[p.dir], nr = p.r+d.dr, nc = p.c+d.dc, ok = codeFreeCell(lv, nr, nc);
      if(ok){ p.r = nr; p.c = nc; }
      else if(cmd==='forward') bumps++;
      else { p.dir = (p.dir+(ifTurn||1))%4; wallTurns++; }
    }
    if(stopAtGoal && lv.goal && p.r===lv.goal.r && p.c===lv.goal.c){ reached = true; break outer; }
  }
  return {end:p, bumps, reached, wallTurns, n};
}
function codeAltBoard(size, nWalls){
  const walls = [], set = new Set();
  let guard = 0;
  while(walls.length < nWalls && guard++ < 50){
    const r = p2rand(0,size-1), c = p2rand(0,size-1), k = r+','+c;
    if(!set.has(k)){ set.add(k); walls.push([r,c]); }
  }
  return {size, walls, wallSet:set, goal:{r:-9,c:-9}};
}
function codeRandBody(kind, len){
  const out = [];
  for(let i=0;i<len;i++){
    const x = Math.random();
    if(kind==='cond') out.push(x<0.45 ? 'ifwall' : (x<0.75 ? 'forward' : (x<0.875 ? 'left' : 'right')));
    else out.push(x<0.55 ? 'forward' : (x<0.775 ? 'left' : 'right'));
  }
  return out;
}
/* วางแผนโปรแกรมที่ "ถูกต้อง" (ไม่ชนเลย · ไม่วนกลับมาจุดเริ่ม) สำหรับทั้ง 2 โหมด */
function codeAltPlan(g, size, minBody){
  const kind = codeAltKind(g);
  for(let t=0; t<500; t++){
    const lv = codeAltBoard(size, kind==='cond' ? p2rand(1,3) : p2rand(0,2));
    const free = [];
    for(let r=0;r<size;r++) for(let c=0;c<size;c++) if(!lv.wallSet.has(r+','+c)) free.push([r,c]);
    const st = p2pick(free), start = {r:st[0], c:st[1], dir:p2rand(0,3)};
    let body, rep;
    if(kind==='plain'){ body = codeRandBody(kind, p2rand(Math.max(3,minBody||0), size>=5 ? 5 : 4)); rep = 1; }
    else if(kind==='loop'){ body = codeRandBody(kind, Math.max(minBody||0, p2rand(2,3))); rep = p2rand(2,3); }
    else if(!minBody && Math.random()<0.4){ body = ['ifwall']; rep = p2rand(4,7); }
    else { body = codeRandBody(kind, Math.max(minBody||0, p2rand(2,3))); rep = p2rand(2,4); }
    if(kind!=='cond' && !body.some(c=>c!=='forward')) continue;           /* ต้องมีการหันอย่างน้อย 1 ครั้ง */
    if(kind!=='cond' && !body.includes('forward')) continue;
    if(kind==='cond' && !body.includes('ifwall')) continue;
    const sim = codeSimulate(lv, start, body, rep, false, 1);
    if(sim.bumps) continue;
    if(sim.end.r===start.r && sim.end.c===start.c) continue;
    if(kind==='cond' && !sim.wallTurns) continue;                          /* บัตรเงื่อนไขต้องได้ทำงานจริงอย่างน้อย 1 ครั้ง */
    return {kind, lv, start, body, rep, end:sim.end};
  }
  return null;
}
function codeAltMakeTrace(g, size){
  for(let t=0; t<60; t++){
    const P = codeAltPlan(g, size, 0); if(!P) return null;
    const {lv, start, body, rep} = P;
    const key = x => x.r+','+x.c, ansKey = key(P.end);
    const cand = [];
    const add = e => { if(!e) return; const k = key(e);
      if(k===ansKey || k===key(start) || !codeFreeCell(lv, e.r, e.c) || cand.some(x=>key(x)===k)) return; cand.push({r:e.r, c:e.c}); };
    const sim = (b, rp, turn) => codeSimulate(lv, start, b, rp, false, turn||1).end;
    add(sim(body.map(c=>c==='left'?'right':(c==='right'?'left':c)), rep));       /* สลับซ้าย-ขวา */
    if(P.kind==='cond') add(sim(body, rep, 3));                                    /* เจอกำแพงแล้วเลี้ยวซ้าย */
    if(rep>1){ add(sim(body, rep-1)); add(sim(body, rep+1)); }                      /* ทำซ้ำขาด/เกิน 1 รอบ */
    else { add(sim(body.slice(0,-1), 1)); add(sim(body.concat(['forward']), 1)); } /* ลืมบัตรสุดท้าย / เดินเกิน */
    add(sim(body.map(c=>(c==='left'||c==='right') ? 'forward' : c), rep));        /* คิดว่า "หัน" = เดิน */
    add(codeSimulate(lv, {r:start.r, c:start.c, dir:(start.dir+1)%4}, body, rep, false, 1).end);   /* ดูทิศเริ่มผิด */
    let guard = 0;
    while(cand.length < 3 && guard++ < 40){
      add({r:P.end.r + p2rand(-2,2), c:P.end.c + p2rand(-2,2)});
    }
    if(cand.length < 3) continue;
    const picks = shuffleArray(cand).slice(0,3).concat([{r:P.end.r, c:P.end.c}]);
    const order = shuffleArray(picks);
    const marks = order.map((x,i)=>({r:x.r, c:x.c, e:CODE_MARKS[i]}));
    const ansIdx = marks.findIndex(x=>key(x)===ansKey);
    return Object.assign(P, {mode:'trace', marks, ansIdx});
  }
  return null;
}
function codeAltMakeBug(g, size){
  const cmds = codeAltCmds(codeAltKind(g));
  for(let t=0; t<300; t++){
    const P = codeAltPlan(g, size, 3); if(!P || P.body.length < 3) continue;
    const lv = P.lv;
    lv.goal = {r:P.end.r, c:P.end.c};
    /* บ้านต้องถึงตอน "จบโปรแกรมพอดี" เท่านั้น (ผ่านบ้านกลางทาง = แมวหยุดก่อน โปรแกรมที่เห็นจะไม่ตรงกับที่เกิด) */
    const full = codeSimulate(lv, P.start, P.body, P.rep, true, 1);
    if(!full.reached || full.n !== P.body.length*P.rep) continue;
    const at = p2rand(0, P.body.length-1);
    const wrongCmd = p2pick(cmds.filter(c=>c!==P.body[at]));
    const buggy = P.body.slice(); buggy[at] = wrongCmd;
    if(codeSimulate(lv, P.start, buggy, P.rep, true, 1).reached) continue;
    const fixes = new Set();
    buggy.forEach((c0, q)=>cmds.forEach(c2=>{
      if(c2===c0) return;
      const tmp = buggy.slice(); tmp[q] = c2;
      if(codeSimulate(lv, P.start, tmp, P.rep, true, 1).reached) fixes.add(q);
    }));
    if(fixes.size!==1 || !fixes.has(at)) continue;
    return Object.assign(P, {mode:'bug', buggy, bugAt:at, fix:P.body[at], ansIdx:at});
  }
  return null;
}
function codeAltReset(){
  const board = codeView.querySelector('.code-board');
  board.classList.remove('em-alt-on','em-bug-on');
  $('code-em-q').hidden = true;
  $('code-em-choices').hidden = true; $('code-em-choices').innerHTML = '';
  emClearExplain(board);
  const lbl = codeView.querySelector('.code-program-label'); if(lbl) lbl.textContent = 'โปรแกรมของหนู';
  const repRow = $('code-repeat-row'); if(repRow && codeGame) repRow.hidden = !codeGame.loop;
  const rb = $('code-repeat-btn'); if(rb) rb.disabled = false;
  if(codeGame) codeGame.alt = null;
}
/* วาดด่านแบบใหม่ — คืน false ถ้าสร้างไม่ได้ (ตกไปเล่นด่านปกติแทน ไม่มีทางตัน) */
function renderCodeAlt(mode){
  const g = codeGame;
  const base = g.set[(g.level-1) % g.set.length];
  const size = Math.max(4, Math.min(6, base.size || 5));
  const A = mode==='bug' ? codeAltMakeBug(g, size) : codeAltMakeTrace(g, size);
  if(!A) return false;
  g.alt = A;
  g.lv = A.lv;
  g.robot = {r:A.start.r, c:A.start.c, dir:A.start.dir};
  g.program = (mode==='bug' ? A.buggy : A.body).slice();
  g.repeat = A.rep; updateRepeatLabel();
  g.running = false; g.locked = false;
  const board = codeView.querySelector('.code-board');
  board.classList.add('em-alt-on');
  if(mode==='bug') board.classList.add('em-bug-on');
  $('code-level-counter').textContent = g.level+'/'+g.totalLevels;
  $('code-progress-fill').style.width = ((g.level-1)/g.totalLevels*100)+'%';
  const q = mode==='bug'
    ? 'โปรแกรมนี้มี <b>บัตรผิด 1 ใบ</b> แมวเลยไปไม่ถึงบ้าน — แตะบัตรที่ผิด!'
    : 'แมวทำตามโปรแกรมนี้ แล้วจะไป <b>หยุดที่ของชิ้นไหน</b>?';
  $('code-em-q').innerHTML = q; $('code-em-q').hidden = false;
  $('code-hint').textContent = mode==='bug' ? 'ลองชี้ไล่ทีละบัตรว่าแมวเดินไปทางไหน แล้วหาใบที่ทำให้หลง' : 'ชี้ไล่ทีละบัตรบนกระดาน แล้วเลือกของที่แมวจะไปหยุด';
  const lbl = codeView.querySelector('.code-program-label'); if(lbl) lbl.textContent = 'โปรแกรมที่ให้มา';
  const repRow = $('code-repeat-row'); if(repRow) repRow.hidden = !(A.rep > 1);
  const rb = $('code-repeat-btn'); if(rb) rb.disabled = true;
  drawIsoBoard();
  renderCodeAltProgram();
  if(mode==='trace'){
    const box = $('code-em-choices'); box.hidden = false;
    emChoices(box, A.marks.map(m=>({t:m.e})), 'em-pick-btn', i=>codeAltPick(i));
  }
  return true;
}
function renderCodeAltProgram(){
  const g = codeGame, A = g.alt, prog = $('code-program');
  prog.innerHTML = '';
  g.program.forEach((cmd, i)=>{
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'code-prog-card' + (A.mode==='bug' ? ' em-choice' : '');
    card.dataset.i = i;
    card.innerHTML = '<span class="cpc-num">'+(i+1)+'</span><span class="cpc-ico">'+CMD_ICON[cmd]+'</span>';
    card.setAttribute('aria-label', 'บัตรที่ '+(i+1)+' '+CODE_CMD[cmd].lbl);
    if(A.mode==='bug') card.addEventListener('click', ()=>codeAltPick(i));
    else { card.disabled = true; card.tabIndex = -1; }
    prog.appendChild(card);
  });
}
/* เด็กเลือกคำตอบ → ให้แมวเดินตามโปรแกรมจริงให้ดูก่อน แล้วค่อยบอกถูก/ผิด (เห็นผลด้วยตา) */
function codeAltPick(i){
  const g = codeGame; if(!g || !g.alt || g.locked || g.running) return;
  playClick();
  g.locked = true;
  const A = g.alt, ok = i === A.ansIdx;
  if(A.mode==='bug'){
    emMark($('code-program'), A.ansIdx, i);
    /* แก้บัตรที่ผิดให้เห็น แล้วให้แมวเดินโปรแกรมที่แก้แล้วถึงบ้าน */
    g.program[A.bugAt] = A.fix;
    const card = $('code-program').querySelectorAll('.code-prog-card')[A.bugAt];
    if(card) card.querySelector('.cpc-ico').innerHTML = CMD_ICON[A.fix];
  } else {
    $('code-em-choices').querySelectorAll('.em-choice').forEach(b=>{ b.disabled = true; });
  }
  codeAltWalk(g, ()=>codeAltResult(g, i, ok));
}
function codeAltWalk(g, done){
  const full = []; for(let k=0;k<g.repeat;k++) full.push(...g.program);
  g.robot = {r:g.alt.start.r, c:g.alt.start.c, dir:g.alt.start.dir};
  codeMoveChar(false);
  g.running = true;
  $('code-char').classList.add('walking');
  let i = 0;
  const step = ()=>{
    if(codeGame !== g) return;
    if(i >= full.length){ end(); return; }
    codeHighlightProgCard(i % g.program.length);
    applyCodeCommand(full[i]); i++;
    codeMoveChar(true);
    if(g.lv.goal && g.robot.r===g.lv.goal.r && g.robot.c===g.lv.goal.c){ codeTimer = setTimeout(end, 430); return; }
    codeTimer = setTimeout(step, 480);
  };
  const end = ()=>{ if(codeGame !== g) return; g.running = false; $('code-char').classList.remove('walking'); codeClearProgHighlight(); done(); };
  codeTimer = setTimeout(step, 320);
}
function codeAltNext(g){
  if(codeGame !== g) return;
  if(g.level >= g.totalLevels) finishCodeGame();
  else { g.level++; renderCodeLevel(); }
}
function codeAltResult(g, i, ok){
  const A = g.alt;
  if(A.mode==='trace') emMark($('code-em-choices'), A.ansIdx, i);
  $('code-progress-fill').style.width = (g.level/g.totalLevels*100)+'%';
  if(ok){
    playCorrect(); mascotHappy(); showOwlMsg('correct');
    $('code-hint').textContent = A.mode==='bug' ? 'เก่งมาก! หาบัตรที่ผิดเจอแล้ว' : 'เก่งมาก! ไล่โปรแกรมถูกเป๊ะ';
    codeTimer = setTimeout(()=>codeAltNext(g), 1200);
  } else {
    g.mistakes++; playWrong(); showOwlMsg('wrong');
    $('code-hint').textContent = 'ยังไม่ถูกนะ ดูวิธีคิดแล้วไปข้อต่อไป';
    const repTxt = A.rep > 1 ? ' (ทำซ้ำ '+A.rep+' รอบ)' : '';
    const how = A.mode==='bug'
      ? 'บัตรใบที่ <b>'+(A.bugAt+1)+'</b> ต้องเป็น "<b>'+CODE_CMD[A.fix].lbl+'</b>" แมวถึงจะเดินถึงบ้าน — ชี้ไล่ทีละบัตรจะเห็นว่าแมวเริ่มหลงตรงใบนั้น'
      : (A.kind==='cond'
        ? 'บัตร "ถ้าเจอกำแพง" ทำให้แมว <b>หันขวา</b> ตอนข้างหน้าติดพุ่มไม้หรือขอบ ถ้าไม่ติดก็เดินหน้า'+repTxt+' แมวจึงหยุดที่ <b>'+A.marks[A.ansIdx].e+'</b>'
        : 'ไล่ทีละบัตร'+repTxt+' — "หัน" คือหมุนตัวอยู่ที่เดิม ไม่ได้เดิน แมวจึงหยุดที่ <b>'+A.marks[A.ansIdx].e+'</b>');
    const after = A.mode==='bug' ? $('code-program') : $('code-em-choices');
    emExplain(after, how, ()=>codeAltNext(g));
  }
}

codeView.querySelectorAll('.code-cmd-btn').forEach(btn=>{
  const ico = btn.querySelector('.ccmd-ico');
  if(ico) ico.innerHTML = CMD_ICON[btn.dataset.cmd] || '';
  btn.addEventListener('click', ()=> codeAddCommand(btn.dataset.cmd));
});
(function(){ const rb = $('code-repeat-btn'); if(rb) rb.addEventListener('click', codeCycleRepeat); })();
$('code-run-btn').addEventListener('click', ()=>{ playClick(); codeRun(); });
$('code-clear-btn').addEventListener('click', ()=>{
  const g = codeGame; if(!g || g.running) return;
  playClick(); g.program = []; renderCodeProgram();
});
$('code-back').addEventListener('click', ()=>{
  playClick(); clearTimeout(codeTimer); codeTimer=null;
  showOnlyView(homeView);
  renderHome();
  window.scrollTo({top:0, behavior:'smooth'});
});

/* ============================= ลงทะเบียนกับ OwlGames (สัญญา Mount) =============================
   ให้โฮสต์อื่น (การ์ดเควสต์ในโหมดบ้าน / โหมดครู) หยิบเกมพวกนี้ไปวางในกล่องของตัวเองได้
   ⚠ `stop()` ต้องล้าง state ให้หมด ไม่งั้นเกมเดิมค้างทำงานอยู่หลังปิดการ์ด — ดู js/owl-games.js */
if(window.OwlGames){
  OwlGames.register('code', {name:'หุ่นยนต์', view:'code-view',
    start:o => startCodeGame(o.catId),
    stop:() => { codeGame = null; }});
}
