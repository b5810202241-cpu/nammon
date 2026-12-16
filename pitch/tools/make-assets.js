// วาดกราฟิก flat vector 9 ชิ้นตาม pitch/asset-prompts.md แล้วบันทึกเป็น PNG พื้นโปร่งใสใน pitch/assets/
// ใช้แทนชั่วคราวจนกว่าจะได้ภาพจาก ChatGPT — วางไฟล์ชื่อเดียวกันทับได้เลย สไลด์ไม่ต้องแก้
// รัน: node pitch/tools/make-assets.js   (ต้องมี Playwright) — ข้ามไฟล์ที่มีอยู่แล้ว (เช่นภาพจาก ChatGPT)
//      node pitch/tools/make-assets.js --force [ชื่อไฟล์...]   วาดทับ (ระบุชื่อเพื่อวาดเฉพาะชิ้น)
// กติกา: ไม่มีตัวอักษร ตัวเลข โลโก้ หน้าจอแอป · คนไม่มีหน้า · ใช้สีจาก CSS ของเว็บเท่านั้น
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const C = { clay: '#B0673F', moss: '#6B7355', ochre: '#C99A44', ink: '#2E2A22', paper: '#F3EEE4', sand: '#E7DFCF', stone: '#C9BFAC', bark: '#8A7F6C' };
const SW = 7; // เส้นขอบ
const st = (w = SW) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const OUT = path.join(__dirname, '..', 'assets');

// ---------- ชิ้นส่วนพื้นฐาน ----------
function sparkle(x, y, r, fill = C.ochre) {
  const k = r * 0.28;
  return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z" fill="${fill}"/>`;
}
function pin(x, y, s = 1, rot = 0) { // ปลายหมุดอยู่ที่ (x,y)
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C-20 -40 -55 -70 -55 -110 A55 55 0 1 1 55 -110 C55 -70 20 -40 0 0Z" fill="${C.ochre}" ${st(SW / s)}/><circle cx="0" cy="-110" r="20" fill="${C.paper}" ${st(SW / s)}/></g>`;
}
function pot(x, y, s = 1, fill = C.clay) { // ฐานหม้ออยู่ที่ (x,y)
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -150 L30 -150 L26 -128 C75 -110 82 -40 50 -10 L40 0 L-40 0 L-50 -10 C-82 -40 -75 -110 -26 -128Z" fill="${fill}" ${st(SW / s)}/><path d="M-62 -70 Q0 -52 62 -70" fill="none" stroke="${C.paper}" stroke-width="${8 / s}" stroke-linecap="round"/><path d="M-55 -42 Q0 -26 55 -42" fill="none" stroke="${C.ochre}" stroke-width="${7 / s}" stroke-linecap="round"/></g>`;
}
function fabric(x, y, w, h, rot = 0) { // ผ้าทอ มุมซ้ายบน (x,y)
  let z = '';
  for (let i = 0; i < 4; i++) {
    const yy = h * (0.2 + i * 0.2);
    let d = `M${8} ${yy}`;
    const n = Math.max(4, Math.round(w / 34));
    for (let k = 1; k <= n; k++) d += ` L${8 + (w - 16) * k / n} ${yy + (k % 2 ? -12 : 0)}`;
    z += `<path d="${d}" fill="none" stroke="${i % 2 ? C.ochre : C.paper}" stroke-width="7" stroke-linejoin="round"/>`;
  }
  const fringe = Array.from({ length: Math.round(w / 22) }, (_, k) => `<line x1="${12 + k * 22}" y1="${h}" x2="${12 + k * 22}" y2="${h + 22}" ${st(5)}/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${fringe}<rect width="${w}" height="${h}" rx="10" fill="${C.clay}" ${st()}/>${z}</g>`;
}
function house(x, y, s = 1) { // ฐานบ้านกลาง (x,y)
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-110" width="140" height="110" fill="${C.sand}" ${st(SW / s)}/><rect x="-18" y="-62" width="36" height="62" fill="${C.bark}" ${st(SW / s)}/><path d="M-100 -100 L0 -185 L100 -100Z" fill="${C.clay}" ${st(SW / s)}/><rect x="-85" y="-14" width="170" height="14" fill="${C.stone}" ${st(SW / s)}/></g>`;
}
function tree(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-80" width="18" height="80" fill="${C.bark}" ${st(SW / s)}/><circle cx="0" cy="-120" r="58" fill="${C.moss}" ${st(SW / s)}/></g>`;
}
function bubble(x, y, w, h, fill = C.paper, tail = 'left') {
  const tx = tail === 'left' ? x + w * 0.25 : x + w * 0.75;
  const t = tail === 'left' ? `L${tx - 20} ${y + h + 40} L${tx + 24} ${y + h}` : `L${tx + 20} ${y + h + 40} L${tx - 24} ${y + h}`;
  return `<path d="M${x + 30} ${y} H${x + w - 30} Q${x + w} ${y} ${x + w} ${y + 30} V${y + h - 30} Q${x + w} ${y + h} ${x + w - 30} ${y + h} H${tx + (tail === 'left' ? 24 : -24)} ${t.replace(/^L/, 'L')} H${x + 30} Q${x} ${y + h} ${x} ${y + h - 30} V${y + 30} Q${x} ${y} ${x + 30} ${y}Z" fill="${fill}" ${st()}/>`;
}
function card(x, y, w, h, rot = 0, fill = C.paper) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${fill}" ${st()}/><rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h * 0.42}" rx="8" fill="${C.stone}"/><rect x="${-w / 2 + 18}" y="${h * 0.02}" width="${(w - 36) * 0.8}" height="12" rx="6" fill="${C.stone}"/><rect x="${-w / 2 + 18}" y="${h * 0.02 + 26}" width="${(w - 36) * 0.55}" height="12" rx="6" fill="${C.stone}"/></g>`;
}
// ลูกศรวน
function dashed(d, color = C.clay, w = 8, dash = '4 22') {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
}
// คนไม่มีหน้า — (x,y) = จุดกึ่งกลางระหว่างเท้า · arms: [[dx,dy],[dx,dy]] ปลายมือซ้าย/ขวา เทียบไหล่ (หน่วยก่อน scale)
function person(o) {
  const { x, y, s = 1, shirt = C.moss, pants = C.ink, head = C.sand, hair = C.ink, sit = false, bag = false, hat = false, bun = false } = o;
  const arms = o.arms || [[-30, 120], [30, 120]];
  const w = SW / s;
  let g = '';
  const hipY = sit ? -95 : -110;
  // ขา
  if (sit) {
    g += `<path d="M-30 ${hipY} H-95 V0" fill="none" stroke="${C.ink}" stroke-width="${30 + 2 * w}" stroke-linejoin="round" stroke-linecap="round"/><path d="M-30 ${hipY} H-95 V0" fill="none" stroke="${pants}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>`;
    g += `<path d="M20 ${hipY} H-55 V0" fill="none" stroke="${C.ink}" stroke-width="${30 + 2 * w}" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 ${hipY} H-55 V0" fill="none" stroke="${pants}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>`;
  } else {
    for (const dx of [-24, 24]) g += `<rect x="${dx - 15}" y="${hipY}" width="30" height="${-hipY}" rx="14" fill="${pants}" ${st(w)}/>`;
  }
  const top = hipY - 150, shY = top + 28;
  // แขน (วาดก่อนลำตัว)
  const sh = [[-48, shY], [48, shY]];
  arms.forEach(([dx, dy], i) => {
    const [sx, sy] = sh[i], ex = sx + dx, ey = sy + dy;
    g += `<path d="M${sx} ${sy} L${ex} ${ey}" stroke="${C.ink}" stroke-width="${26 + 2 * w}" stroke-linecap="round"/><path d="M${sx} ${sy} L${ex} ${ey}" stroke="${shirt}" stroke-width="26" stroke-linecap="round"/>`;
  });
  if (bag) g += `<rect x="-88" y="${top + 20}" width="60" height="110" rx="20" fill="${C.clay}" ${st(w)}/>`;
  g += `<rect x="-55" y="${top}" width="110" height="${-top + hipY + 20}" rx="42" fill="${shirt}" ${st(w)}/>`;
  arms.forEach(([dx, dy], i) => { const [sx, sy] = sh[i]; g += `<circle cx="${sx + dx}" cy="${sy + dy}" r="15" fill="${head}" ${st(w)}/>`; });
  // หัว (ไม่มีหน้า)
  const hy = top - 58;
  if (bun) g += `<circle cx="0" cy="${hy - 50}" r="22" fill="${C.stone}" ${st(w)}/>`;
  g += `<circle cx="0" cy="${hy}" r="48" fill="${head}" ${st(w)}/>`;
  if (hair) g += `<path d="M-48 ${hy - 4} A48 48 0 0 1 48 ${hy - 4} Q0 ${hy - 26} -48 ${hy - 4}Z" fill="${bun ? C.stone : hair}" ${st(w)}/>`;
  if (hat) g += `<path d="M-80 ${hy - 18} Q0 ${hy - 110} 80 ${hy - 18}Z" fill="${C.ochre}" ${st(w)}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
function terraces(W, H, top, color = C.moss) {
  let g = `<path d="M0 ${top + 60} C${W * 0.25} ${top - 40} ${W * 0.55} ${top + 30} ${W} ${top - 20} V${H} H0Z" fill="${color}" ${st()}/>`;
  for (let i = 1; i <= 3; i++) {
    const o = i * 70;
    g += `<path d="M0 ${top + 60 + o} C${W * 0.25} ${top - 40 + o} ${W * 0.55} ${top + 30 + o} ${W} ${top - 20 + o}" fill="none" stroke="${C.paper}" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/>`;
  }
  return g;
}
const svg = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;

// ---------- ฉาก ----------
const A = {};

A['01-hero'] = svg(1536, 1024, `
  <path d="M80 800 C300 560 520 600 700 700 C900 560 1200 540 1460 760 L1460 930 H80Z" fill="${C.moss}" ${st()}/>
  <path d="M80 860 C400 760 1100 760 1460 860 L1460 930 H80Z" fill="${C.stone}" ${st()}/>
  ${house(330, 640, 0.9)}${house(560, 660, 0.7)}${tree(200, 700, 0.8)}${tree(1300, 690, 0.9)}
  ${dashed('M560 430 C760 250 960 260 1130 360', C.clay, 9)}
  ${sparkle(700, 320, 26)}${sparkle(860, 268, 20)}${sparkle(1010, 290, 30)}
  ${person({ x: 470, y: 900, s: 1.15, shirt: C.clay, pants: C.moss, arms: [[-10, -150], [90, -150]] })}
  ${fabric(380, 330, 250, 120)}
  ${person({ x: 1150, y: 900, s: 1.1, shirt: C.moss, pants: C.ink, bag: true, hat: true, arms: [[-20, 130], [90, -150]] })}
  ${pin(1290, 360, 0.9)}
`);

A['02-problem'] = svg(1024, 1024, `
  <path d="M520 560 C640 440 820 430 980 560 V900 H520Z" fill="${C.moss}" ${st()}/>
  ${house(860, 520, 0.6)}${pot(700, 520, 0.5)}
  <path d="M60 900 C300 860 760 860 980 900 V960 H60Z" fill="${C.stone}" ${st()}/>
  ${dashed('M470 890 C380 820 250 820 120 760', C.bark, 8, '2 20')}
  ${dashed('M520 890 C560 760 480 650 400 560', C.bark, 8, '2 20')}
  ${dashed('M540 890 C660 840 760 860 900 820', C.bark, 8, '2 20')}
  ${card(170, 300, 170, 200, -12)}${card(380, 190, 150, 180, 8)}${card(140, 560, 130, 150, 14)}
  ${bubble(600, 140, 230, 150, C.paper, 'left')}
  ${person({ x: 470, y: 900, s: 1.05, shirt: C.moss, pants: C.ink, bag: true, hat: true, arms: [[-60, 90], [60, 90]] })}
  ${pin(770, 900, 0.55, 100)}
`);

A['03-dt-1'] = svg(1024, 1024, `
  <rect x="140" y="250" width="24" height="560" fill="${C.bark}" ${st()}/><rect x="860" y="250" width="24" height="560" fill="${C.bark}" ${st()}/>
  <path d="M60 280 L512 120 L964 280Z" fill="${C.clay}" ${st()}/>
  <rect x="80" y="840" width="864" height="40" rx="12" fill="${C.stone}" ${st()}/>
  <rect x="250" y="760" width="130" height="80" rx="10" fill="${C.bark}" ${st()}/><rect x="650" y="760" width="130" height="80" rx="10" fill="${C.bark}" ${st()}/>
  ${person({ x: 340, y: 840, s: 1, sit: true, shirt: C.clay, pants: C.moss, bun: true, arms: [[70, 90], [80, 60]] })}
  ${pot(445, 760, 0.55, C.ochre)}
  ${person({ x: 770, y: 840, s: 1, sit: true, shirt: C.moss, pants: C.ink, arms: [[-10, 100], [-60, 80]] }).replace('translate(770 840) scale(1)', 'translate(690 840) scale(-1 1)')}
  <rect x="540" y="560" width="90" height="120" rx="8" fill="${C.paper}" ${st()} transform="rotate(-8 585 620)"/>
  ${bubble(400, 300, 230, 150, C.paper, 'left')}
`);

A['03-dt-2'] = svg(1024, 1024, `
  ${dashed('M230 250 Q380 360 470 450', C.bark, 8, '2 20')}${dashed('M180 640 Q330 600 450 560', C.bark, 8, '2 20')}
  ${dashed('M800 230 Q660 330 570 440', C.bark, 8, '2 20')}${dashed('M830 680 Q690 620 580 570', C.bark, 8, '2 20')}
  <g transform="rotate(-10 200 220)"><rect x="110" y="130" width="180" height="180" rx="10" fill="${C.sand}" ${st()}/></g>${pot(200, 280, 0.6)}
  <g transform="rotate(8 170 650)"><rect x="80" y="560" width="180" height="180" rx="10" fill="${C.sand}" ${st()}/></g>${fabric(105, 610, 130, 70, 8)}
  <g transform="rotate(12 830 220)"><rect x="740" y="130" width="180" height="180" rx="10" fill="${C.paper}" ${st()}/></g>
  <g transform="rotate(-6 850 700)"><rect x="760" y="610" width="180" height="180" rx="10" fill="${C.paper}" ${st()}/></g>
  <circle cx="512" cy="470" r="190" fill="${C.ochre}" opacity=".28"/>
  <path d="M512 330 A120 120 0 0 1 590 540 Q570 560 570 600 H454 Q454 560 434 540 A120 120 0 0 1 512 330Z" fill="${C.paper}" ${st()}/>
  <path d="M480 520 Q512 470 544 520" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round"/>
  <rect x="452" y="600" width="120" height="34" rx="8" fill="${C.stone}" ${st()}/><rect x="462" y="634" width="100" height="34" rx="8" fill="${C.stone}" ${st()}/>
  ${sparkle(700, 400, 26)}${sparkle(330, 440, 20)}
`);

A['03-dt-3'] = svg(1024, 1024, `
  <rect x="200" y="760" width="200" height="110" rx="12" fill="${C.clay}" ${st()}/>
  <rect x="410" y="760" width="200" height="110" rx="12" fill="${C.moss}" ${st()}/>
  <rect x="620" y="760" width="200" height="110" rx="12" fill="${C.clay}" ${st()}/>
  <rect x="300" y="640" width="200" height="110" rx="12" fill="${C.sand}" ${st()}/>
  <rect x="510" y="640" width="200" height="110" rx="12" fill="${C.clay}" ${st()}/>
  <rect x="400" y="520" width="210" height="110" rx="12" fill="${C.moss}" ${st()}/>
  <path d="M360 510 L505 370 L650 510Z" fill="${C.clay}" ${st()}/>
  ${sparkle(660, 360, 40)}${sparkle(330, 420, 22)}
  <g transform="rotate(-35 850 560)"><rect x="820" y="380" width="56" height="330" rx="10" fill="${C.moss}" ${st()}/><path d="M820 710 L848 780 L876 710Z" fill="${C.sand}" ${st()}/></g>
  <g transform="rotate(20 170 520)"><rect x="140" y="330" width="70" height="360" rx="8" fill="${C.sand}" ${st()}/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="140" y1="${360 + i * 42}" x2="${i % 2 ? 165 : 180}" y2="${360 + i * 42}" ${st(5)}/>`).join('')}</g>
`);

A['03-dt-4'] = svg(1024, 1024, `
  ${dashed('M150 380 C120 140 880 120 880 380', C.ochre, 12, '1 0')}
  <path d="M880 380 l-36 -44 M880 380 l42 -34" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round"/>
  <rect x="420" y="560" width="14" height="300" fill="${C.bark}" ${st()}/><rect x="590" y="560" width="14" height="300" fill="${C.bark}" ${st()}/>
  <rect x="382" y="405" width="260" height="230" rx="16" fill="${C.paper}" ${st()}/>${pot(512, 590, 0.75)}
  ${person({ x: 250, y: 900, s: 1, shirt: C.clay, pants: C.moss, bun: true, arms: [[20, 110], [150, -40]] })}
  ${person({ x: 780, y: 900, s: 1, shirt: C.moss, pants: C.ink, arms: [[-130, -60], [20, 110]] })}
  <g transform="translate(608 520) rotate(-30)"><rect x="-10" y="0" width="20" height="90" rx="8" fill="${C.stone}" ${st()}/><path d="M-26 -6 A26 26 0 1 1 26 -6 L12 -6 L12 -26 L-12 -26 L-12 -6Z" fill="${C.stone}" ${st()}/></g>
  <rect x="80" y="900" width="864" height="30" rx="12" fill="${C.stone}" ${st()}/>
`);

A['05-ai'] = svg(1024, 1024, `
  ${dashed('M220 520 C320 520 360 500 440 500', C.bark, 8, '2 20')}${dashed('M590 500 C650 470 690 380 720 360', C.bark, 8, '2 20')}${dashed('M590 520 C650 560 690 620 720 640', C.bark, 8, '2 20')}
  <ellipse cx="150" cy="330" rx="90" ry="64" fill="${C.sand}" ${st()}/>${fabric(96, 300, 108, 50)}
  <ellipse cx="150" cy="520" rx="90" ry="64" fill="${C.sand}" ${st()}/>${pot(150, 570, 0.42)}
  <ellipse cx="150" cy="710" rx="90" ry="64" fill="${C.sand}" ${st()}/><path d="M110 740 Q150 640 200 680 Q170 740 110 740Z" fill="${C.moss}" ${st()}/>
  <circle cx="515" cy="510" r="110" fill="${C.ochre}" opacity=".25"/>${sparkle(515, 510, 90)}${sparkle(600, 420, 26)}${sparkle(440, 610, 22)}
  ${bubble(700, 230, 260, 170, C.clay, 'left')}
  ${bubble(700, 560, 260, 170, C.moss, 'left')}
  <g transform="translate(720 860) rotate(-20)"><rect x="0" y="-22" width="230" height="44" rx="10" fill="${C.ochre}" ${st()}/><path d="M0 -22 L-50 0 L0 22Z" fill="${C.sand}" ${st()}/></g>
  <path d="M820 950 C780 900 800 840 860 830 L960 830 Q990 870 960 910 L900 960Z" fill="${C.sand}" ${st()}/>
`);

A['06-next'] = svg(1536, 1024, `
  <defs><clipPath id="blob"><path d="M50 700 C50 380 420 250 780 270 C1150 290 1490 400 1480 680 C1470 950 1100 1010 760 1010 C400 1010 50 970 50 700Z"/></clipPath></defs><g clip-path="url(#blob)">
  <path d="M0 640 C300 480 600 520 800 560 C1050 430 1300 440 1536 560 V1024 H0Z" fill="${C.moss}" ${st()}/>
  ${[0, 1, 2].map(i => `<path d="M0 ${700 + i * 80} C300 ${560 + i * 80} 600 ${600 + i * 80} 800 ${640 + i * 80} C1050 ${510 + i * 80} 1300 ${520 + i * 80} 1536 ${640 + i * 80}" fill="none" stroke="${C.paper}" stroke-opacity=".3" stroke-width="10"/>`).join('')}
  ${house(1060, 470, 0.8)}${house(1250, 480, 0.65)}${tree(1400, 520, 0.7)}${tree(920, 520, 0.6)}
  <path d="M640 1024 C660 900 900 860 980 760 C1030 690 1080 600 1120 520 L1160 520 C1140 610 1100 700 1050 780 C960 900 780 930 820 1024Z" fill="${C.sand}" ${st()}/>
  ${[0, 1, 2].map(i => `<ellipse cx="${560 - i * 120}" cy="${930 - i * 40}" rx="58" ry="24" fill="${C.ochre}" ${st()}/>`).join('')}
  <rect x="300" y="640" width="14" height="230" fill="${C.bark}" ${st()}/><path d="M314 646 L450 690 L314 740Z" fill="${C.clay}" ${st()}/>
  ${person({ x: 860, y: 860, s: 0.62, shirt: C.clay, pants: C.moss, bun: true, arms: [[-40, 100], [60, 90]] })}
  ${person({ x: 960, y: 790, s: 0.56, shirt: C.moss, pants: C.ink, arms: [[-60, 90], [40, 100]] })}
  ${person({ x: 1050, y: 700, s: 0.5, shirt: C.ochre, pants: C.ink, bag: true, hat: true, arms: [[-40, 100], [60, 80]] })}
`);

A['bg-shapes'] = svg(1536, 1024, `
  <path d="M0 1024 V780 C140 700 280 720 380 800 C440 850 480 930 520 1024Z" fill="${C.moss}" opacity=".9"/>
  <path d="M0 1024 V880 C120 840 230 860 300 1024Z" fill="${C.clay}" opacity=".85"/>
  <path d="M1536 0 V240 C1420 300 1300 260 1240 160 C1210 100 1200 50 1210 0Z" fill="${C.sand}"/>
  <g transform="translate(1180 40) rotate(18)"><rect width="320" height="54" rx="12" fill="${C.clay}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${10 + i * 38} 40 L${29 + i * 38} 14 L${48 + i * 38} 40" fill="none" stroke="${C.paper}" stroke-width="6"/>`).join('')}</g>
  <path d="M1536 1024 V820 C1440 800 1360 860 1330 1024Z" fill="${C.ochre}" opacity=".8"/>
  <path d="M40 60 q50 -40 100 0 q-50 40 -100 0Z" fill="${C.moss}"/><path d="M110 150 q40 -34 80 0 q-40 34 -80 0Z" fill="${C.moss}" opacity=".7"/>
  <path d="M1380 700 q50 -40 100 0 q-50 40 -100 0Z" fill="${C.moss}"/>
  ${dashed('M40 300 C140 260 200 320 300 280', C.stone, 7, '2 18')}${dashed('M1250 920 C1300 860 1400 880 1480 830', C.stone, 7, '2 18')}
  ${sparkle(260, 140, 18)}${sparkle(1300, 340, 16)}${sparkle(560, 960, 14)}${sparkle(1440, 620, 12)}
`);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const force = process.argv.includes('--force');
  for (const [name, markup] of Object.entries(A)) {
    const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
    if (only.length && !only.includes(name)) continue;
    if (!force && fs.existsSync(path.join(OUT, name + '.png'))) { console.log('skip', name + '.png (มีอยู่แล้ว)'); continue; }
    const [, W, H] = markup.match(/width="(\d+)" height="(\d+)"/);
    const p = await b.newPage({ viewport: { width: +W, height: +H } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${markup}</body></html>`);
    await p.screenshot({ path: path.join(OUT, name + '.png'), omitBackground: true });
    await p.close();
    console.log('wrote', name + '.png', W + '×' + H);
  }
  await b.close();
})();
