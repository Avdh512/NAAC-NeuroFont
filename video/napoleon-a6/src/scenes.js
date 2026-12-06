// =====================================================================
//  SCENES â€” 30 hand-drawn frames in the A6 "Amber Noir" grammar:
//  matte-black cast, cream eye marks, amber rim light, deep plum sets.
//  Everything is deterministic; TT is the frame time, E0 the shot start.
// =====================================================================
const AC = {
  bg: '#080508', bg1: '#150c12', plum: '#22111b', plum2: '#321924', plum3: '#48222f',
  black: '#070507', ink: '#0b080a',
  amber: '#e8a24a', amberL: '#ffc978', amberD: '#a45f1f',
  cream: '#f5e6cf', creamD: '#cbb28f',
  red: '#8d2d27', redL: '#c04a37',
  steel: '#5a6b78', steelL: '#93a6b3',
  snow: '#e2ebf1', snowD: '#9fb0bd',
  gold: '#d8a441',
};
const FONT_CAP = 'Impact, "Arial Narrow", "Arial Narrow Bold", sans-serif';
const FONT_TITLE = 'Bahnschrift, "Arial Narrow", "Arial Narrow Bold", sans-serif';
const FONT_SERIF = 'Georgia, "Times New Roman", serif';
const TAU2 = Math.PI * 2;
const U = (t) => clamp((TT - (E0 || 0)) / 2);
const osc = (t, f = 1, p = 0) => Math.sin(t * TAU2 * f + p);
const frac = (x) => x - Math.floor(x);
const mix = (a, b, u) => a + (b - a) * u;
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

function glowAt(x, y, r, color = AC.amber, a = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(0.45, rgba(color, a * 0.42));
  g.addColorStop(1, rgba(color, 0));
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

function bg(o = {}) {
  const g = ctx.createLinearGradient(0, -200, 0, H + 200);
  g.addColorStop(0, o.top || AC.bg1);
  g.addColorStop(0.48, o.mid || AC.plum);
  g.addColorStop(1, o.bot || AC.bg);
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);
  (o.glows || []).forEach(([x, y, r, col, a]) => glowAt(x, y, r, col || AC.amber, a == null ? 0.4 : a));
  if (o.horizon != null) {
    ctx.save();
    ctx.strokeStyle = rgba(AC.amberD, 0.35); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-100, o.horizon); ctx.lineTo(W + 100, o.horizon); ctx.stroke();
    ctx.restore();
  }
}

function cam(z, cx = W / 2, cy = H / 2) {
  ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
}

function poly(P, fill, stroke, lw = 3, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

function circle(x, y, r, fill, stroke, lw = 2, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function ellipse(x, y, rx, ry, fill, stroke, lw = 2, rot = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function rrect(x, y, w, h, r, fill, stroke, lw = 2, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function segLine(x1, y1, x2, y2, w, color, alpha = 1, dash = null) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.restore();
}

function limb(x1, y1, x2, y2, w, o = {}) {
  if (o.rim !== false) {
    ctx.save();
    ctx.globalAlpha = o.rimAlpha == null ? 0.7 : o.rimAlpha;
    ctx.strokeStyle = o.rimColor || AC.amber;
    ctx.lineWidth = w + (o.rimW == null ? 5 : o.rimW);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1 - 2, y1 - 2); ctx.lineTo(x2 - 2, y2 - 2); ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.strokeStyle = o.color || AC.black;
  ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.restore();
}

function head(x, y, r, o = {}) {
  ctx.save(); ctx.globalAlpha = 0.92;
  circle(x - 2, y - 2, r + 3, AC.amber);
  ctx.restore();
  circle(x, y, r, o.color || AC.black);
  const blink = o.blink == null ? 0 : o.blink;
  const ex = r * 0.38, ey = -r * 0.08, rx = r * 0.23, ry = r * 0.31 * (1 - blink * 0.92);
  for (const sx of [-1, 1]) {
    ellipse(x + sx * ex, y + ey, rx, ry, AC.cream, null, 0, 0, 1);
    if (blink < 0.6) circle(x + sx * ex + r * 0.04, y + ey + r * 0.01, r * 0.095, AC.black);
  }
  ctx.save(); ctx.strokeStyle = AC.cream; ctx.lineWidth = Math.max(2, r * 0.075); ctx.lineCap = 'round';
  ctx.beginPath();
  if (o.mouth === 'flat') { ctx.moveTo(x - r * 0.16, y + r * 0.42); ctx.lineTo(x + r * 0.16, y + r * 0.42); }
  else if (o.mouth === 'open') { ctx.arc(x, y + r * 0.32, r * 0.17, 0.15, Math.PI - 0.15); }
  else { ctx.arc(x, y + r * 0.28, r * 0.2, 0.22, Math.PI - 0.22); }
  ctx.stroke(); ctx.restore();
}

function bicorne(x, y, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  const P = [
    [x - 56 * s, y + 2 * s], [x - 34 * s, y - 16 * s], [x - 8 * s, y - 10 * s],
    [x, y - 20 * s], [x + 10 * s, y - 10 * s], [x + 36 * s, y - 16 * s], [x + 56 * s, y + 2 * s],
    [x + 22 * s, y + 10 * s], [x, y + 7 * s], [x - 22 * s, y + 10 * s],
  ];
  poly(P, AC.black);
  // the amber rim catches the left edge
  ctx.strokeStyle = AC.amber; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.moveTo(x - 56 * s, y + 2 * s); ctx.lineTo(x - 34 * s, y - 16 * s); ctx.lineTo(x - 8 * s, y - 10 * s); ctx.stroke();
  ctx.globalAlpha = alpha;
  // a tiny tricolour cockade
  circle(x + 12 * s, y - 1 * s, 6 * s, AC.cream);
  circle(x + 12 * s, y - 1 * s, 2.6 * s, AC.red);
  ctx.restore();
}

function napoleon(x, feetY, h, o = {}) {
  const s = h / 300, flip = o.flip ? -1 : 1, alpha = o.alpha == null ? 1 : o.alpha;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, feetY); ctx.scale(flip * s, s);
  ellipse(0, 2, 38, 9, rgba('#000000', 0.5));
  // legs and boots
  const stride = o.pose === 'march' ? 14 : 0;
  limb(-10 - stride, -120, -18 - stride, -10, 14);
  limb(10 + stride, -120, 20 + stride, -10, 14);
  ellipse(-20 - stride, -6, 17, 8, AC.black);
  ellipse(22 + stride, -6, 17, 8, AC.black);
  // coat
  const coat = [[-27, -234], [27, -234], [35, -176], [31, -146], [15, -136], [-15, -136], [-31, -146], [-35, -176]];
  poly(coat, AC.black);
  ctx.save(); ctx.globalAlpha = 0.75; ctx.strokeStyle = AC.amber; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-27, -234); ctx.lineTo(-35, -176); ctx.lineTo(-31, -146); ctx.lineTo(-15, -136); ctx.stroke(); ctx.restore();
  // red sash and buttons
  ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = AC.red; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-21, -226); ctx.lineTo(22, -166); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 5; i++) circle(0, -220 + i * 16, 2.6, AC.amber);
  // cravat
  poly([[0, -238], [-9, -226], [0, -214], [9, -226]], AC.cream);
  // neck and epaulettes
  limb(0, -236, 0, -250, 15, { rim: false });
  circle(-27, -228, 6, AC.amber);
  circle(27, -228, 6, AC.amber);
  // arms
  if (o.pose === 'point') {
    // one arm across the chest, the other points east
    limb(-24, -218, -8, -184, 11);
    limb(-8, -184, 12, -194, 10);
    limb(24, -220, 70, -208, 12);
    limb(70, -208, 88, -204, 10);
    circle(92, -203, 7, AC.black);
  } else if (o.pose === 'raise') {
    limb(24, -218, 48, -270, 12);
    limb(48, -270, 54, -296, 10);
    circle(55, -302, 7, AC.black);
    limb(-24, -218, -8, -184, 11);
    limb(-8, -184, 10, -194, 10);
  } else if (o.pose === 'reach') {
    limb(24, -220, 58, -206, 12);
    limb(58, -206, 76, -204, 10);
    circle(80, -203, 7, AC.black);
    limb(-24, -218, -32, -168, 11);
  } else if (o.pose === 'tuck') {
    limb(24, -220, 31, -170, 12);
    limb(-24, -218, -8, -184, 11);
    limb(-8, -184, 12, -194, 10);
  } else {
    limb(24, -220, 31, -170, 12);
    limb(-24, -220, -31, -170, 12);
  }
  // head
  head(0, -258, 30, { blink: o.blink || 0, mouth: o.mouth || 'smile' });
  bicorne(0, -292, 1);
  ctx.restore();
}

function soldier(x, feetY, h, o = {}) {
  const s = h / 180, flip = o.flip ? -1 : 1, alpha = o.alpha == null ? 1 : o.alpha;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, feetY); ctx.scale(flip * s, s);
  const rim = o.rim === true;
  limb(-5, -72, -10, -4, 8, { rim, rimAlpha: 0.45 });
  limb(6, -72, 12, -4, 8, { rim, rimAlpha: 0.45 });
  // coat
  poly([[-14, -135], [14, -135], [19, -74], [-19, -74]], AC.black);
  // head and shako
  head(0, -148, 13, { rim: false, mouth: 'flat' });
  rrect(-15, -182, 30, 22, 4, AC.black);
  segLine(-17, -180, 17, -180, 4, AC.amber, 0.6);
  // musket
  segLine(-20, -105, -32, -10, 3.5, AC.steelL, 0.95);
  segLine(-21, -100, -12, -92, 3, AC.black);
  // arms
  limb(-13, -128, -22, -100, 6, { rim: false });
  limb(13, -128, 19, -104, 6, { rim: false });
  // pack
  rrect(12, -128, 12, 30, 4, AC.plum3, AC.amberD, 1);
  ctx.restore();
}

function horse(x, y, h, o = {}) {
  const s = h / 200, flip = o.flip ? -1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  // body
  ellipse(0, -100, 62, 34, AC.black);
  // neck and head
  poly([[-46, -118], [-66, -170], [-54, -180], [-30, -128]], AC.black);
  poly([[-72, -176], [-96, -184], [-104, -170], [-82, -160]], AC.black);
  circle(-100, -174, 3, AC.cream);
  // legs
  for (const [lx, ly] of [[-38, -74, -46, -2], [-20, -74, -28, -2], [26, -74, 20, -2], [44, -74, 52, -2]]) limb(lx, ly, lx + (lx < 0 ? -6 : 6), ly < 0 ? 0 : 0, 7, { rim: false });
  // tail
  ctx.save(); ctx.strokeStyle = AC.black; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(58, -112); ctx.quadraticCurveTo(80, -88, 70, -54); ctx.stroke(); ctx.restore();
  // amber back rim
  ctx.save(); ctx.strokeStyle = AC.amber; ctx.globalAlpha = 0.65; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-40, -128); ctx.quadraticCurveTo(0, -140, 44, -120); ctx.stroke(); ctx.restore();
  ctx.restore();
}

function cannon(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const broken = o.broken || 0;
  circle(-34, -30, 34, null, AC.black, 8);
  circle(-34, -30, 27, null, AC.steel, 3);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2; segLine(-34, -30, -34 + Math.cos(a) * 27, -30 + Math.sin(a) * 27, 2, AC.steel, 0.8); }
  // barrel
  poly([[-8, -58], [74, -82], [86, -62], [0, -36]], AC.black);
  segLine(-6, -58, 78, -80, 3, AC.amber, 0.55);
  if (broken > 0) {
    ctx.save(); ctx.translate(74, -72); ctx.rotate(broken * 0.6);
    poly([[0, -10], [34, -14], [38, 4], [2, 8]], AC.black);
    ctx.restore();
  }
  ctx.restore();
}

function onion(x, y, w, h, fill) {
  ctx.save(); ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.78, y - h * 0.28, x - w * 0.52, y - h * 0.52, x, y - h * 0.58);
  ctx.bezierCurveTo(x + w * 0.52, y - h * 0.52, x + w * 0.78, y - h * 0.28, x + w / 2, y);
  ctx.quadraticCurveTo(x, y + h * 0.18, x - w / 2, y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  // spire
  ctx.beginPath(); ctx.moveTo(x, y - h * 0.58); ctx.lineTo(x - w * 0.08, y - h * 0.86); ctx.lineTo(x + w * 0.04, y - h * 0.86); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function skyline(baseY, o = {}) {
  const burn = o.burn || 0, scale = o.scale || 1;
  ctx.save(); ctx.translate(0, baseY); ctx.scale(scale, scale);
  if (burn > 0) glowAt(540, -110, 560, AC.redL, 0.16 + burn * 0.18);
  else { glowAt(540, -150, 640, AC.amber, 0.16); glowAt(800, -120, 340, AC.amberL, 0.10); }
  // back row
  for (let i = 0; i < 12; i++) {
    const x = -60 + i * 105, w = 78, h = 100 + ((i * 53) % 120);
    rrect(x, -h, w, h + 30, 3, AC.plum2);
    if (i % 3 === 0) onion(x + w / 2, -h, 48, 58, AC.plum2);
  }
  // mid row
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 130, w = 95, h = 150 + ((i * 71) % 140);
    rrect(x, -h, w, h + 20, 3, AC.plum3);
    if (i % 3 === 0) { onion(x + w / 2, -h, 54, 66, AC.plum3); }
    for (let wy = -h + 28; wy < -24; wy += 34) for (let wx = 12; wx < w - 12; wx += 28) {
      if ((i + wy + wx) % 3 === 0) rrect(x + wx, wy, 8, 12, 2, rgba(AC.amber, 0.42 - burn * 0.15));
    }
  }
  // front row
  for (let i = 0; i < 7; i++) {
    const x = -30 + i * 170, w = 120, h = 210 + ((i * 37) % 90);
    rrect(x, -h, w, h + 40, 2, AC.black);
    // the amber edge that separates the silhouette from the sky
    segLine(x, -h, x + w, -h, 3, rgba(AC.amber, burn ? 0.18 : 0.42));
    if (i === 2 || i === 5) { onion(x + w / 2, -h, 60, 76, AC.black); }
    for (let wy = -h + 32; wy < -30; wy += 42) for (let wx = 18; wx < w - 18; wx += 32) {
      if ((i + wy + wx) % 4 === 0) rrect(x + wx, wy, 7, 11, 1, rgba(AC.amber, burn ? 0.3 : 0.55));
    }
  }
  ctx.restore();
}

function snow(key, n, o = {}) {
  const speed = o.speed == null ? 1 : o.speed, alpha = o.alpha == null ? 0.8 : o.alpha;
  ctx.save(); ctx.fillStyle = AC.snow;
  for (let i = 0; i < n; i++) {
    const R = RNG('snow', key, i);
    const x0 = R.r(-80, W + 80), y0 = R.r(-100, H), sp = R.r(0.6, 1.8) * 150 * speed;
    const ph = R.r(0, TAU2), rad = R.r(1.2, 3.6);
    const y = ((y0 + TT * sp) % (H + 160)) - 80;
    const x = x0 + Math.sin(TT * 0.7 + ph) * 26 + TT * 10;
    ctx.globalAlpha = alpha * R.r(0.35, 1);
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU2); ctx.fill();
  }
  ctx.restore();
}

function embers(key, n, o = {}) {
  const alpha = o.alpha == null ? 0.8 : o.alpha;
  for (let i = 0; i < n; i++) {
    const R = RNG('ember', key, i);
    const x0 = R.r(-40, W + 40), y0 = R.r(H * 0.3, H + 60), sp = R.r(40, 130);
    const y = H + 40 - ((y0 + TT * sp) % (H + 80));
    const x = x0 + Math.sin(TT * 1.3 + R.r(0, 9)) * 22;
    ctx.save(); ctx.globalAlpha = alpha * R.r(0.3, 1); ctx.fillStyle = i % 3 ? AC.amber : AC.redL;
    ctx.beginPath(); ctx.arc(x, y, R.r(1.6, 4.2), 0, TAU2); ctx.fill(); ctx.restore();
  }
}

function flame(x, y, w, h, u, color = AC.amber) {
  const f = 0.85 + 0.15 * Math.sin(TT * 11 + x * 0.02);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, f);
  const P = [
    [-w / 2, 0], [-w * 0.4, -h * 0.34], [-w * 0.16, -h * 0.28], [0, -h * (0.9 + 0.08 * Math.sin(TT * 7 + w))],
    [w * 0.14, -h * 0.3], [w * 0.4, -h * 0.4], [w / 2, 0],
  ];
  poly(P, color, null, 0, 0.88);
  poly(P.map(([px, py]) => [px * 0.55, py * 0.72]), AC.amberL, null, 0, 0.65);
  ctx.restore();
}

function sea(y, o = {}) {
  ctx.save(); ctx.strokeStyle = o.color || AC.steel; ctx.lineWidth = o.lw || 2;
  for (let i = 0; i < (o.lines || 9); i++) {
    const yy = y + i * 26, a = (o.alpha == null ? 0.35 : o.alpha) * (1 - i / 14);
    ctx.globalAlpha = a; ctx.beginPath();
    for (let x = -60; x <= W + 60; x += 24) {
      const dy = Math.sin(x * 0.018 + TT * 1.1 + i) * 3;
      if (x === -60) ctx.moveTo(x, yy + dy); else ctx.lineTo(x, yy + dy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function mapShape(cx, cy, s, o = {}) {
  const land = [
    [-332, 104], [-300, 44], [-306, -28], [-262, -64], [-250, -132], [-206, -162], [-150, -142],
    [-108, -204], [-40, -222], [26, -204], [92, -232], [168, -206], [228, -168], [292, -120],
    [332, -36], [310, 46], [258, 78], [214, 54], [170, 100], [104, 82], [54, 132], [-6, 112],
    [-58, 158], [-128, 128], [-184, 164], [-254, 156], [-300, 138],
  ].map(([x, y]) => [cx + x * s, cy + y * s]);
  poly(land, rgba(AC.plum2, 0.9), AC.amberD, 2.2, 0.95);
  // rivers
  ctx.save(); ctx.strokeStyle = rgba(AC.steelL, 0.35); ctx.lineWidth = 2; ctx.lineCap = 'round';
  const rivers = [[[-210, 10], [-120, -10], [-40, 20], [40, -20], [120, -60], [220, -120]],
    [[-180, 120], [-130, 60], [-90, 20], [-60, -40]], [[110, 70], [150, 20], [180, -40], [210, -90]]];
  for (const R of rivers) { ctx.beginPath(); R.forEach(([x, y], i) => { const px = cx + x * s, py = cy + y * s; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py); }); ctx.stroke(); }
  ctx.restore();
  // Britain and islands
  poly([[-286, -152], [-264, -196], [-238, -188], [-232, -146], [-252, -124], [-278, -130]].map(([x, y]) => [cx + x * s, cy + y * s]), rgba(AC.plum2, 0.9), AC.amberD, 2, 0.9);
  poly([[118, -258], [148, -292], [172, -250], [158, -206], [132, -216]].map(([x, y]) => [cx + x * s, cy + y * s]), rgba(AC.plum2, 0.9), AC.amberD, 2, 0.9);
  // route
  const route = o.route == null ? 1 : o.route;
  if (route > 0) {
    const P0 = [cx - 176 * s, cy + 16 * s], P1 = [cx + 18 * s, cy - 74 * s], P2 = [cx + 256 * s, cy - 138 * s];
    ctx.save(); ctx.strokeStyle = AC.amber; ctx.lineWidth = 3; ctx.setLineDash([9, 9]); ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); ctx.stroke(); ctx.restore();
    // arrow
    ctx.save(); ctx.translate(P2[0], P2[1]); ctx.rotate(-0.26); ctx.fillStyle = AC.amber;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -7); ctx.lineTo(-18, 7); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (o.labels !== false) {
    ctx.save(); ctx.fillStyle = rgba(AC.cream, 0.82); ctx.font = `${Math.round(17 * s / 0.9)}px ${FONT_SERIF}`; ctx.textAlign = 'center';
    ctx.fillText('PARIS', cx - 176 * s, cy + 42 * s);
    ctx.fillText('MOSCOW', cx + 256 * s, cy - 116 * s);
    ctx.restore();
  }
  if (o.cracks) {
    const R = RNG('crack', o.cracks);
    for (let i = 0; i < 7; i++) {
      let x = cx + R.r(-120, 120) * s, y = cy + R.r(-100, 100) * s;
      ctx.save(); ctx.strokeStyle = rgba(AC.redL, 0.65); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 6; j++) { x += R.r(-38, 38) * s; y += R.r(-38, 38) * s; ctx.lineTo(x, y); }
      ctx.stroke(); ctx.restore();
    }
  }
}

function clockFace(x, y, r, hour, minute) {
  circle(x, y, r, rgba(AC.plum, 0.9), AC.amberD, 3);
  circle(x, y, r - 10, null, rgba(AC.cream, 0.25), 1.5);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU2 - Math.PI / 2;
    const r0 = r - 20, r1 = i % 3 === 0 ? r - 34 : r - 28;
    segLine(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, i % 3 === 0 ? 3 : 1.5, rgba(AC.cream, 0.65));
  }
  const ha = hour / 12 * TAU2 - Math.PI / 2, ma = minute / 60 * TAU2 - Math.PI / 2;
  segLine(x, y, x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5, 5, AC.cream);
  segLine(x, y, x + Math.cos(ma) * r * 0.72, y + Math.sin(ma) * r * 0.72, 3, AC.amber);
  circle(x, y, 5, AC.amber);
}

function calendarPage(x, y, w, h, month, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.scale || 1, o.scale || 1);
  rrect(-w / 2, -h / 2, w, h, 8, AC.cream, AC.amberD, 3);
  // torn top edge
  for (let i = 0; i < 12; i++) circle(-w / 2 + i * w / 11, -h / 2, 5, AC.cream);
  ctx.fillStyle = AC.red; ctx.font = `700 ${Math.round(h * 0.11)}px ${FONT_SERIF}`; ctx.textAlign = 'center';
  ctx.fillText(month, 0, -h * 0.18);
  ctx.fillStyle = AC.black; ctx.font = `700 ${Math.round(h * 0.34)}px ${FONT_TITLE}`;
  ctx.fillText(o.day || 'OCT', 0, h * 0.18);
  ctx.font = `700 ${Math.round(h * 0.08)}px ${FONT_SERIF}`; ctx.fillStyle = rgba(AC.black, 0.65);
  ctx.fillText(o.note || '1812', 0, h * 0.38);
  ctx.restore();
}

function bridge(x, y, w, o = {}) {
  const collapse = o.collapse || 0;
  ctx.save(); ctx.translate(x, y);
  // banks
  poly([[-w, 60], [-w, 0], [-w * 0.28, 0], [-w * 0.16, 40], [-w, 90]], AC.plum2);
  poly([[w, 60], [w, 0], [w * 0.3, 0], [w * 0.14, 40], [w, 90]], AC.plum2);
  // river
  ctx.save(); ctx.fillStyle = rgba(AC.steel, 0.2); ctx.fillRect(-w, 24, w * 2, 120); ctx.restore();
  sea(38, { lines: 5, alpha: 0.3, color: AC.steelL });
  // bridge deck
  const gap = collapse * 90;
  for (let i = 0; i < 10; i++) {
    const px = -w * 0.5 + i * (w / 10);
    if (collapse > 0 && i > 4 && i < 7) {
      ctx.save(); ctx.translate(px, 10 + gap * 0.6); ctx.rotate(0.35 + collapse); rrect(-14, -5, 30, 10, 2, AC.plum3, AC.amberD, 1); ctx.restore();
    } else rrect(px - 14, -5, 30, 10, 2, AC.plum3, AC.amberD, 1);
  }
  // supports
  for (let i = 0; i < 4; i++) segLine(-w * 0.4 + i * w * 0.27, 4, -w * 0.4 + i * w * 0.27, 90, 4, AC.plum3, 0.9);
  ctx.restore();
}

function boat(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  poly([[-54, 0], [54, 0], [34, 20], [-34, 20]], AC.black);
  segLine(0, 0, 0, -96, 4, AC.plum3);
  poly([[2, -92], [58, -74], [2, -38]], AC.cream, AC.amberD, 2, 0.9);
  ctx.restore();
}

function island(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sea(40, { lines: 8, alpha: 0.3 });
  poly([[-150, 20], [-120, -40], [-70, -62], [-28, -40], [18, -82], [70, -58], [108, -18], [150, 20]], AC.plum2, AC.amberD, 2);
  poly([[-70, 18], [-58, -30], [-20, -48], [12, -18], [52, 18]], AC.plum3);
  // rock face
  poly([[18, -82], [32, -58], [12, -18], [52, 18], [70, -18], [70, -58]], AC.black, null, 0);
  ctx.restore();
}

function throne(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // back
  rrect(-82, -260, 164, 240, 14, AC.plum3, AC.amberD, 3);
  poly([[-92, -260], [0, -320], [92, -260]], AC.plum3, AC.amberD, 3);
  // seat and legs
  rrect(-92, -30, 184, 34, 6, AC.plum3, AC.amberD, 2);
  rrect(-76, 4, 18, 76, 3, AC.black);
  rrect(58, 4, 18, 76, 3, AC.black);
  // bee motif
  for (let i = 0; i < 3; i++) {
    const bx = -40 + i * 40, by = -190;
    ellipse(bx, by, 8, 5, AC.amber);
    segLine(bx - 5, by - 5, bx - 10, by - 12, 2, AC.amber, 0.8);
    segLine(bx + 5, by - 5, bx + 10, by - 12, 2, AC.amber, 0.8);
  }
  // bicorne left on the seat
  bicorne(0, -92, 1.1);
  ctx.restore();
}

function hourglass(x, y, s, u) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // frame
  segLine(-62, -176, -62, 176, 6, AC.amberD);
  segLine(62, -176, 62, 176, 6, AC.amberD);
  segLine(-82, -186, 82, -186, 8, AC.amberD);
  segLine(-82, 186, 82, 186, 8, AC.amberD);
  // glass
  poly([[-54, -160], [54, -160], [10, 0], [54, 160], [-54, 160], [-10, 0]], rgba(AC.cream, 0.1), rgba(AC.cream, 0.75), 2);
  // sand
  const fill = clamp(1 - u * 0.85);
  poly([[-48, -154], [48, -154], [8, -6], [-8, -6]], AC.amber, null, 0, 0.9);
  poly([[-48 + 48 * (1 - fill), 154], [48 - 48 * (1 - fill), 154], [12, 60], [-12, 60]], AC.amber, null, 0, 0.9);
  // stream
  segLine(0, -4, 0, 70, 2, AC.amberL, 0.9);
  ctx.restore();
}

// =====================================================================
//  HUD â€” the A6 title and the amber active-word caption.
// =====================================================================
function captionSize(text, maxW, start) {
  for (let size = start; size >= 42; size -= 2) {
    ctx.save(); ctx.font = `${size}px ${FONT_CAP}`;
    const space = ctx.measureText(' ').width;
    const words = text.toUpperCase().replace(/\s+/g, ' ').trim().split(' ');
    let line = [], width = 0, lines = [], idx = 0;
    const all = [];
    for (const w of words) {
      const ww = ctx.measureText(w).width;
      if (line.length && width + space + ww > maxW) { lines.push({ words: line, width }); line = []; width = 0; }
      const obj = { text: w, w: ww, idx: idx++ };
      all.push(obj);
      line.push(obj);
      width += (line.length > 1 ? space : 0) + ww;
    }
    if (line.length) lines.push({ words: line, width });
    ctx.restore();
    if (lines.length <= 2) return { size, lines, space, all };
  }
  ctx.save(); ctx.font = `42px ${FONT_CAP}`;
  const space = ctx.measureText(' ').width; ctx.restore();
  return { size: 42, lines: [{ words: [{ text: text.toUpperCase(), w: 880, idx: 0 }], width: 880 }], space, all: [] };
}

function popAt(dt) {
  const f = Math.floor(Math.max(0, dt) * 24);
  return [0.92, 1.04, 1.01, 1.0][Math.min(3, f)];
}

function drawCaption() {
  if (typeof VOICE === 'undefined' || !VOICE.lines) return;
  const L = VOICE.lines.find((l) => TT >= l.t0 - 0.06 && TT <= l.t1 + 0.34);
  if (!L) return;
  const layout = captionSize(L.text, 900, 64);
  const lh = layout.size * 1.02;
  const blockH = (layout.lines.length - 1) * lh;
  const baseY = 1450 - blockH;
  const pop = popAt(TT - L.t0);
  const active = L.words.findIndex((w) => TT >= w.t0 - 0.02 && TT < w.t1 + 0.02);
  let hi = active;
  if (hi < 0 && L.words.length && TT > L.words[L.words.length - 1].t1 && TT < L.t1 + 0.3) hi = L.words.length - 1;
  ctx.save();
  ctx.translate(W / 2, 1440); ctx.scale(pop, pop); ctx.translate(-W / 2, -1440);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = `${layout.size}px ${FONT_CAP}`;
  layout.lines.forEach((line, li) => {
    const y = baseY + li * lh;
    let x = W / 2 - line.width / 2;
    for (const wd of line.words) {
      // hard shadow
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(wd.text, x + 4, y + 5);
      // outline
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#050405'; ctx.lineWidth = 9;
      ctx.strokeText(wd.text, x, y);
      // fill
      const isOn = hi >= 0 && wd.idx === hi;
      ctx.fillStyle = isOn ? '#f3a63f' : AC.cream;
      ctx.fillText(wd.text, x, y);
      x += wd.w + layout.space;
    }
  });
  ctx.restore();
}

function drawTitle() {
  const fade = TT > 59.55 ? clamp((60 - TT) / 0.45) : 1;
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // rule
  ctx.fillStyle = '#fff';
  ctx.fillRect(54, 104, 3, 108);
  ctx.font = `700 30px ${FONT_TITLE}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  const line1 = 'NAPOLEON', line2 = '1812';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 7;
  ctx.strokeText(line1, 76, 138);
  ctx.fillStyle = '#fff'; ctx.fillText(line1, 76, 138);
  ctx.font = `46px ${FONT_CAP}`;
  ctx.strokeText(line2, 74, 198);
  ctx.fillStyle = '#fff'; ctx.fillText(line2, 74, 198);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
}

function drawHUD() { drawTitle(); drawCaption(); }

function txt(str, x, y, size, color, o = {}) {
  ctx.save();
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.font = `${o.weight || ''} ${size}px ${o.font || FONT_CAP}`.trim();
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.baseline || 'alphabetic';
  if (o.letterSpacing && 'letterSpacing' in ctx) ctx.letterSpacing = o.letterSpacing;
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || 6; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  if (o.shadow) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(str, x + 4, y + 5); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}

function qpt(a, b, c, t) {
  const it = 1 - t;
  return [it * it * a[0] + 2 * it * t * b[0] + t * t * c[0], it * it * a[1] + 2 * it * t * b[1] + t * t * c[1]];
}

// 1 â€” HOOK. The number lands before 3s.
function sceneHook() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.035 * u, 540, 940);
  bg({ top: '#120a10', mid: '#1c0f17', bot: '#070407', glows: [[300, 760, 520, AC.amber, 0.12], [820, 1240, 620, AC.red, 0.10]] });
  mapShape(540, 1070, 0.92, { route: 1, labels: true });
  // the army: 600 amber dots along the road, appearing with the count
  const A = [368, 1090], B = [560, 940], D = [790, 928];
  const appear = clamp((TT - E0) / 0.95);
  for (let i = 0; i < 600; i++) {
    const R = RNG('hookdot', i);
    const t = Math.pow(R.f(), 0.72);
    if (t > appear + 0.15) continue;
    const [px, py] = qpt(A, B, D, t);
    const jx = R.r(-20, 20), jy = R.r(-13, 13);
    ctx.save(); ctx.globalAlpha = 0.28 + 0.6 * clamp(appear * 1.4 - t * 0.4);
    ctx.fillStyle = i % 7 === 0 ? AC.cream : AC.amber;
    ctx.beginPath(); ctx.arc(px + jx, py + jy, R.r(1.4, 3.2), 0, TAU2); ctx.fill(); ctx.restore();
  }
  // the number
  const n = Math.round(600000 * clamp((TT - E0) / 0.9));
  const label = n.toLocaleString('en-US');
  txt(label, 540, 610, 168, AC.amber, { stroke: '#050405', strokeW: 14, shadow: true, letterSpacing: '-2px' });
  txt('MEN', 540, 690, 58, AC.cream, { stroke: '#050405', strokeW: 8, shadow: true, letterSpacing: '10px' });
  segLine(340, 720, 740, 720, 3, rgba(AC.amber, 0.55));
  txt('JUNE 1812', 540, 770, 26, rgba(AC.cream, 0.72), { font: FONT_TITLE, letterSpacing: '6px' });
  ctx.restore();
  drawHUD();
}

// 2 â€” one order
function sceneOrder() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.055 * u, 560, 960);
  bg({ top: '#1a0e14', mid: '#2a141d', bot: '#080508', glows: [[190, 660, 560, AC.amber, 0.21], [820, 900, 480, AC.red, 0.10]] });
  // a tall window onto an amber evening
  rrect(72, 250, 380, 700, 6, AC.plum3, AC.amberD, 3);
  const wg = ctx.createLinearGradient(0, 270, 0, 930);
  wg.addColorStop(0, '#6d3a2c'); wg.addColorStop(0.55, '#c4783c'); wg.addColorStop(1, '#3a1a20');
  ctx.save(); ctx.fillStyle = wg; ctx.fillRect(88, 266, 348, 668); ctx.restore();
  // city outside
  for (let i = 0; i < 7; i++) {
    const bh = 80 + (i * 47) % 150;
    rrect(96 + i * 48, 900 - bh, 38, bh, 2, rgba('#2a1520', 0.9));
    for (let k = 0; k < 3; k++) if ((i + k) % 2) rrect(104 + i * 48, 900 - bh + 18 + k * 26, 7, 10, 1, rgba(AC.amberL, 0.7));
  }
  segLine(262, 266, 262, 934, 4, AC.plum3);
  segLine(88, 600, 436, 600, 3, AC.plum3);
  glowAt(250, 650, 300, AC.amber, 0.20);
  // panelled wall and a framed campaign chart
  ctx.save(); ctx.strokeStyle = rgba(AC.amberD, 0.22); ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) segLine(520 + i * 120, 200, 520 + i * 120, 1240, 1, rgba(AC.amberD, 0.16));
  ctx.restore();
  rrect(700, 230, 300, 360, 4, AC.plum2, AC.amberD, 3);
  ctx.save(); ctx.globalAlpha = 0.8; mapShape(850, 410, 0.34, { labels: false, route: 1 }); ctx.restore();
  // table, map, candle
  rrect(-80, 1250, W + 160, 80, 8, AC.plum3, AC.amberD, 2);
  rrect(120, 1330, W - 240, 40, 4, AC.plum2);
  ctx.save(); ctx.globalAlpha = 0.9; mapShape(760, 1210, 0.36, { labels: false, route: 0 }); ctx.restore();
  rrect(840, 1100, 22, 150, 4, AC.cream);
  flame(851, 1100, 40, 100, u);
  glowAt(851, 1064, 230, AC.amber, 0.42);
  // a chair and a folded coat
  rrect(120, 1180, 110, 20, 4, AC.plum3);
  segLine(128, 1200, 128, 1400, 6, AC.black); segLine(222, 1200, 222, 1400, 6, AC.black);
  // Napoleon, pointing east
  napoleon(430, 1250, 810, { pose: 'point', blink: 0 });
  // a guard at the edge
  soldier(950, 1300, 300, { alpha: 0.92 });
  ctx.restore();
  drawHUD();
}

// 3 â€” the Niemen
function sceneCross() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.04 * u, 540, 1000);
  bg({ top: '#0c0a14', mid: '#1a1220', bot: '#060509', glows: [[540, 760, 520, AC.steelL, 0.10], [180, 900, 380, AC.amber, 0.12]] });
  // far bank and sky
  ellipse(760, 470, 90, 90, rgba(AC.cream, 0.08));
  // river
  ctx.save(); ctx.fillStyle = '#0b1018'; ctx.fillRect(-100, 1030, W + 200, 500); ctx.restore();
  sea(1070, { lines: 10, alpha: 0.3, color: AC.steelL });
  // pontoon bridge
  ctx.save(); ctx.translate(0, 30);
  for (let i = 0; i < 8; i++) {
    const x = -40 + i * 155;
    rrect(x, 1040, 120, 14, 3, AC.plum3, AC.amberD, 1);
    if (i % 2 === 0) { ellipse(x + 60, 1082, 48, 16, AC.black); }
  }
  segLine(-30, 1060, W + 30, 1060, 2, AC.amberD, 0.5);
  ctx.restore();
  // crossing column
  for (let i = 0; i < 11; i++) {
    const x = 80 + i * 88, y = 1035 - (i % 3) * 2;
    soldier(x, y, 170, { flip: false, alpha: 0.9, rim: i % 3 === 0 });
  }
  napoleon(910, 1040, 420, { pose: 'stand', flip: true, blink: 0.3 });
  // standard
  segLine(160, 860, 160, 1020, 4, AC.plum3);
  poly([[162, 862], [248, 884], [162, 918]], AC.red, AC.amberD, 2, 0.9);
  txt('1812', 205, 900, 18, AC.cream, { font: FONT_SERIF });
  ctx.restore();
  drawHUD();
}

// 4 â€” no enemy
function sceneEmpty() {
  const u = U(0);
  ctx.save(); cam(1.03, 540 + (u - 0.5) * 20, 960);
  bg({ top: '#3a1a1d', mid: '#2a141a', bot: '#120a0e', glows: [[540, 820, 620, AC.amber, 0.16]] });
  // huge empty sky, a pale sun
  circle(760, 640, 74, rgba(AC.amberL, 0.28), rgba(AC.amber, 0.4), 2);
  // horizon
  poly([[-100, 1320], [200, 1240], [520, 1290], [820, 1230], [1180, 1290], [1180, 1920], [-100, 1920]], AC.plum2);
  poly([[-100, 1400], [260, 1340], [620, 1384], [900, 1330], [1180, 1380], [1180, 1920], [-100, 1920]], AC.plum);
  // a tiny column, no enemy anywhere
  for (let i = 0; i < 16; i++) {
    const x = 170 + i * 34, y = 1330 + (i % 3) * 4;
    soldier(x, y, 92, { alpha: 0.8, rim: false });
  }
  // dust
  for (let i = 0; i < 26; i++) {
    const R = RNG('emptyhaze', i);
    const x = R.r(80, 900) + Math.sin(TT * 0.3 + i) * 20;
    const y = R.r(1260, 1370);
    ellipse(x, y, R.r(30, 90), R.r(8, 20), rgba(AC.amberL, R.r(0.02, 0.06)));
  }
  // one crow
  ctx.save(); ctx.strokeStyle = AC.black; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(820, 520); ctx.quadraticCurveTo(838, 504, 856, 520); ctx.moveTo(838, 508); ctx.quadraticCurveTo(856, 492, 874, 508); ctx.stroke(); ctx.restore();
  ctx.restore();
  drawHUD();
}

// 5 â€” heat, dust, distance
function sceneDust() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1200);
  bg({ top: '#4a221c', mid: '#32151a', bot: '#170b0d', glows: [[540, 700, 700, AC.amber, 0.22], [200, 1400, 500, AC.red, 0.12]] });
  // low sun and a far column
  circle(540, 500, 150, rgba(AC.amberL, 0.18), rgba(AC.amber, 0.32), 2);
  glowAt(540, 500, 460, AC.amber, 0.20);
  for (let i = 0; i < 14; i++) soldier(350 + i * 28, 880, 54, { alpha: 0.25, rim: false });
  // heat lines
  for (let i = 0; i < 8; i++) {
    const y = 580 + i * 46;
    ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.06); ctx.lineWidth = 2; ctx.beginPath();
    for (let x = -40; x < W + 40; x += 30) { const dy = Math.sin(x * 0.02 + TT * 2 + i) * 7; if (x === -40) ctx.moveTo(x, y + dy); else ctx.lineTo(x, y + dy); }
    ctx.stroke(); ctx.restore();
  }
  // ground
  poly([[-100, 1240], [1180, 1240], [1180, 1920], [-100, 1920]], AC.plum2);
  poly([[-100, 1420], [400, 1380], [800, 1430], [1180, 1380], [1180, 1920], [-100, 1920]], AC.plum);
  // four soldiers from the waist down, marching
  for (let i = 0; i < 4; i++) {
    const ph = TT * 4 + i * 1.5;
    const x = 150 + i * 250, hip = 1370;
    const s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
    const knee1 = [x - 10 + s1 * 34, hip + 100], foot1 = [x - 4 + s1 * 76, 1780 - Math.max(0, s1) * 34];
    const knee2 = [x + 34 + s2 * 30, hip + 100], foot2 = [x + 44 + s2 * 70, 1780 - Math.max(0, s2) * 26];
    // back leg
    limb(x + 24, hip + 10, knee2[0], knee2[1], 25, { rim: false, color: '#050405' });
    limb(knee2[0], knee2[1], foot2[0], foot2[1], 21, { rim: false, color: '#050405' });
    ellipse(foot2[0] + 14, foot2[1] + 4, 34, 14, AC.black);
    // coat hem
    poly([[x - 52, hip - 70], [x + 52, hip - 70], [x + 68, hip + 70], [x + 20, hip + 88], [x - 26, hip + 88], [x - 66, hip + 66]], AC.black);
    ctx.save(); ctx.strokeStyle = AC.amber; ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 52, hip - 70); ctx.lineTo(x - 66, hip + 66); ctx.lineTo(x - 26, hip + 88); ctx.stroke(); ctx.restore();
    segLine(x - 46, hip - 64, x + 46, hip - 64, 3, rgba(AC.amber, 0.35));
    // front leg
    limb(x - 6, hip + 10, knee1[0], knee1[1], 27, { rim: true, rimAlpha: 0.55 });
    limb(knee1[0], knee1[1], foot1[0], foot1[1], 23, { rim: true, rimAlpha: 0.55 });
    ellipse(foot1[0] + 14, foot1[1] + 4, 38, 16, AC.black);
    // dust at the boot
    for (let k = 0; k < 4; k++) {
      const R = RNG('stepdust', i, k);
      ellipse(foot1[0] + R.r(-20, 50), foot1[1] + R.r(-8, 12), R.r(20, 60), R.r(8, 20), rgba(AC.amberL, 0.05));
    }
  }
  // dust puffs
  for (let i = 0; i < 22; i++) {
    const R = RNG('dustpuff', i);
    const x = ((R.r(0, W) + TT * R.r(20, 60)) % (W + 200)) - 100;
    ellipse(x, R.r(1360, 1820), R.r(40, 120), R.r(12, 34), rgba(AC.amberL, R.r(0.02, 0.05)));
  }
  ctx.restore();
  drawHUD();
}

// 6 â€” Moscow in sight
function sceneMoscow() {
  const u = U(0);
  ctx.save(); cam(1.04 + 0.03 * u, 540, 1200);
  bg({ top: '#3a1a22', mid: '#2a131c', bot: '#080508', glows: [[540, 1180, 680, AC.amber, 0.24], [800, 1120, 420, AC.amberL, 0.16]] });
  skyline(1450, { scale: 1.16, burn: 0 });
  // a few rooks over the city
  for (let i = 0; i < 5; i++) {
    const R = RNG('moscowbird', i);
    const bx = 200 + i * 150 + Math.sin(TT * 0.6 + i) * 18, by = 760 + R.r(-40, 40);
    ctx.save(); ctx.strokeStyle = AC.black; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.quadraticCurveTo(bx - 4, by - 8, bx, by); ctx.quadraticCurveTo(bx + 4, by - 8, bx + 12, by); ctx.stroke(); ctx.restore();
  }
  // foreground ridge and two watchers
  poly([[-100, 1560], [260, 1490], [600, 1540], [900, 1480], [1180, 1530], [1180, 1920], [-100, 1920]], AC.plum2);
  poly([[-100, 1680], [380, 1620], [760, 1660], [1180, 1610], [1180, 1920], [-100, 1920]], AC.plum);
  napoleon(470, 1600, 440, { pose: 'stand', blink: 0 });
  soldier(650, 1620, 240, { alpha: 0.9 });
  // banner
  segLine(730, 1330, 730, 1600, 4, AC.plum3);
  poly([[732, 1332], [816, 1352], [732, 1382]], AC.red, AC.amberD, 2, 0.9);
  ctx.restore();
  drawHUD();
}

// 7 â€” Borodino
function sceneBorodino() {
  const u = U(0);
  const shake = Math.sin(TT * 31) * 2 * (1 - u) * (u < 0.45 ? 1 : 0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1100); ctx.translate(shake, shake * 0.6);
  bg({ top: '#1b0d14', mid: '#2e1219', bot: '#0a0507', glows: [[540, 980, 700, AC.redL, 0.18], [240, 1100, 420, AC.amber, 0.12]] });
  // smoke banks
  for (let i = 0; i < 14; i++) {
    const R = RNG('smoke', i);
    const x = R.r(-80, W + 80) + Math.sin(TT * 0.25 + i) * 30;
    const y = R.r(720, 1320) - u * 10;
    ellipse(x, y, R.r(80, 220), R.r(36, 90), rgba(i % 3 ? AC.plum3 : AC.steel, R.r(0.10, 0.26)));
  }
  // muzzle flash
  if (u > 0.2 && u < 0.55) {
    glowAt(300, 1200, 320, AC.amberL, 0.3);
    flame(300, 1220, 100, 150, u, AC.amberL);
  }
  // ground
  poly([[-100, 1370], [1180, 1370], [1180, 1920], [-100, 1920]], AC.plum2);
  // two lines of infantry
  for (let i = 0; i < 12; i++) soldier(60 + i * 86, 1420, 150, { alpha: 0.9, flip: false, rim: i % 4 === 0 });
  for (let i = 0; i < 10; i++) soldier(160 + i * 86, 1520, 170, { alpha: 0.75, flip: true, rim: false });
  // cannon
  cannon(860, 1460, 1.2, { broken: 0.2 });
  embers('borodino', 40, { alpha: 0.7 });
  ctx.restore();
  drawHUD();
}

// 8 â€” an empty city
function sceneEmptyCity() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.08 * u, 540, 1300);
  bg({ top: '#1c1018', mid: '#170c12', bot: '#070407', glows: [[540, 900, 600, AC.amber, 0.08]] });
  // street perspective
  poly([[-100, 1920], [180, 1120], [900, 1120], [1180, 1920]], AC.plum2);
  poly([[120, 1920], [330, 1180], [740, 1180], [960, 1920]], rgba(AC.plum, 0.8));
  // buildings left and right
  for (let i = 0; i < 4; i++) {
    const y = 1160 + i * 150, h = 330 + i * 40, w = 260 + i * 20;
    rrect(-80 + i * 20, y, w, h, 4, i % 2 ? AC.plum3 : AC.plum2);
    rrect(W - w - i * 20 + 80, y, w, h, 4, i % 2 ? AC.plum2 : AC.plum3);
    for (let k = 0; k < 3; k++) {
      rrect(-30 + i * 20 + k * 70, y + 60 + (k % 2) * 50, 28, 46, 2, rgba(AC.black, 0.85));
      rrect(W - 30 - i * 20 - k * 70 - 28, y + 60 + (k % 2) * 50, 28, 46, 2, rgba(AC.black, 0.85));
    }
  }
  // one open door with amber light
  rrect(520, 1280, 80, 190, 4, rgba(AC.amber, 0.22), AC.amberD, 2);
  flame(560, 1470, 34, 46, u);
  // a lone dog
  ellipse(690, 1710, 34, 14, AC.black);
  circle(724, 1698, 11, AC.black);
  segLine(722, 1694, 734, 1684, 3, AC.black);
  segLine(722, 1702, 736, 1702, 3, AC.black);
  limb(678, 1720, 672, 1748, 5, { rim: false });
  limb(700, 1720, 706, 1748, 5, { rim: false });
  // dust
  for (let i = 0; i < 30; i++) {
    const R = RNG('citydust', i);
    ellipse(R.r(100, 980), R.r(1300, 1850), R.r(2, 6), R.r(1, 3), rgba(AC.cream, R.r(0.03, 0.08)));
  }
  ctx.restore();
  drawHUD();
}

// 9 â€” Moscow burns
function sceneFire() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1100);
  bg({ top: '#3a1412', mid: '#2a0f12', bot: '#080407', glows: [[540, 1200, 760, AC.redL, 0.30], [540, 1000, 500, AC.amber, 0.22]] });
  skyline(1380, { scale: 1.12, burn: 1 });
  // flames on the skyline
  for (let i = 0; i < 18; i++) {
    const R = RNG('fire', i);
    const x = R.r(40, W - 40), y = R.r(1090, 1360), h = R.r(60, 220);
    flame(x, y, R.r(28, 80), h, u, i % 3 ? AC.amber : AC.redL);
  }
  embers('firescene', 90, { alpha: 0.9 });
  // smoke
  for (let i = 0; i < 12; i++) {
    const R = RNG('firesmoke', i);
    ellipse(R.r(-40, W + 40) + Math.sin(TT * 0.2 + i) * 24, R.r(600, 1000) - u * 20, R.r(80, 200), R.r(30, 80), rgba(AC.black, R.r(0.12, 0.28)));
  }
  // Napoleon watching from the foreground
  ctx.save(); ctx.globalAlpha = 0.92; napoleon(260, 1800, 520, { pose: 'stand', blink: 0.2 }); ctx.restore();
  // glow rim on him
  glowAt(300, 1500, 260, AC.redL, 0.12);
  ctx.restore();
  drawHUD();
}

// 10 â€” five weeks
function sceneWait() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1000);
  bg({ top: '#1c0f17', mid: '#24121c', bot: '#080508', glows: [[760, 840, 440, AC.amber, 0.14], [180, 1400, 380, AC.amber, 0.08]] });
  // wall clock spinning through five weeks
  clockFace(760, 560, 110, (TT - E0) * 7 % 12, (TT - E0) * 30 % 60);
  // window with cold light
  rrect(90, 360, 300, 420, 4, rgba(AC.steel, 0.12), AC.amberD, 2);
  segLine(240, 360, 240, 780, 2, AC.amberD, 0.4);
  segLine(90, 570, 390, 570, 2, AC.amberD, 0.4);
  // desk
  rrect(-80, 1240, W + 160, 90, 6, AC.plum3, AC.amberD, 2);
  rrect(120, 1330, W - 240, 30, 3, AC.plum2);
  // papers and ink
  rrect(640, 1160, 180, 70, 2, AC.cream, null, 0, 0.9);
  rrect(670, 1170, 120, 50, 2, AC.creamD, null, 0, 0.7);
  rrect(180, 1170, 90, 60, 2, AC.plum2, AC.amberD, 1);
  // candle
  rrect(850, 1090, 20, 160, 4, AC.cream);
  flame(860, 1090, 42, 96, u);
  glowAt(860, 1050, 220, AC.amber, 0.4);
  // Napoleon behind the desk
  napoleon(420, 1250, 700, { pose: 'tuck', blink: 0 });
  ctx.restore();
  drawHUD();
}

// 11 â€” no peace
function sceneSilence() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.04 * u, 540, 1200);
  bg({ top: '#120b11', mid: '#1a0e16', bot: '#060406', glows: [[760, 900, 380, AC.amber, 0.10]] });
  // a cold door with a slit of light
  rrect(700, 620, 300, 700, 4, AC.plum2, AC.amberD, 2);
  rrect(724, 650, 252, 640, 2, AC.plum);
  segLine(850, 650, 850, 1290, 3, rgba(AC.amber, 0.35));
  // empty chair
  rrect(250, 1110, 220, 40, 6, AC.plum3);
  rrect(270, 1150, 24, 260, 4, AC.black);
  rrect(426, 1150, 24, 260, 4, AC.black);
  rrect(250, 830, 24, 300, 4, AC.black);
  rrect(446, 830, 24, 300, 4, AC.black);
  rrect(250, 830, 220, 30, 4, AC.plum3);
  // dropped letter
  ctx.save(); ctx.translate(560, 1500); ctx.rotate(-0.18);
  rrect(-110, -60, 220, 120, 3, AC.cream, AC.amberD, 2);
  segLine(-90, -40, 0, 10, 2, rgba(AC.red, 0.6));
  segLine(90, -40, 0, 10, 2, rgba(AC.red, 0.6));
  circle(0, 22, 16, AC.red);
  ctx.restore();
  // stopped clock
  clockFace(860, 470, 68, 5, 0);
  // dust
  for (let i = 0; i < 34; i++) {
    const R = RNG('silencedust', i);
    ellipse(R.r(100, 980), R.r(700, 1700), R.r(1.5, 4), R.r(1, 2.5), rgba(AC.cream, R.r(0.03, 0.09)));
  }
  ctx.restore();
  drawHUD();
}

// 12 â€” first snow
function sceneSnow() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.06 * u, 540, 1050);
  bg({ top: '#0e0a12', mid: '#161020', bot: '#070509', glows: [[540, 900, 520, AC.steelL, 0.10], [760, 700, 300, AC.amber, 0.08]] });
  snow('first', 130, { speed: 0.7, alpha: 0.7 });
  // a big crystalline flake
  const cy = 700, R = 180;
  glowAt(540, cy, 260, AC.steelL, 0.12);
  ctx.save(); ctx.translate(540, cy); ctx.strokeStyle = rgba(AC.cream, 0.85); ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU2 + TT * 0.05;
    const ex = Math.cos(a) * R, ey = Math.sin(a) * R;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
    for (const k of [0.45, 0.7]) {
      const bx = ex * k, by = ey * k;
      for (const s of [-1, 1]) {
        const b = a + s * 0.62;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b) * R * 0.22, by + Math.sin(b) * R * 0.22); ctx.stroke();
      }
    }
  }
  circle(0, 0, 10, AC.cream);
  ctx.restore();
  // the hand, open to the first snow
  glowAt(540, 1580, 320, AC.amber, 0.16);
  ctx.save(); ctx.translate(540, 1620); ctx.rotate(-0.06);
  const palm = [[-104, -26], [104, -26], [88, 78], [14, 96], [-88, 78]];
  poly(palm, '#050405');
  ctx.save(); ctx.strokeStyle = AC.amber; ctx.globalAlpha = 0.85; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-104, -26); ctx.lineTo(-88, 78); ctx.lineTo(-20, 94); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 4; i++) {
    const fx = -76 + i * 50;
    const tipY = -166 + Math.abs(i - 1.5) * 20;
    limb(fx, -20, fx - 6, tipY, 28, { rim: true, rimAlpha: 0.6, rimW: 5 });
    ellipse(fx - 6, tipY - 6, 16, 20, '#050405');
    ctx.save(); ctx.strokeStyle = AC.amber; ctx.globalAlpha = 0.6; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(fx - 6, tipY - 6, 18, Math.PI * 0.62, Math.PI * 1.2); ctx.stroke(); ctx.restore();
  }
  limb(-100, 4, -166, -44, 28, { rim: true, rimAlpha: 0.6, rimW: 5 });
  // the flake that landed
  ctx.save(); ctx.translate(0, 34); ctx.strokeStyle = rgba(AC.cream, 0.9); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
    for (const s of [-1, 1]) {
      const b = a + s * 0.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.lineTo(Math.cos(a) * 20 + Math.cos(b) * 12, Math.sin(a) * 20 + Math.sin(b) * 12); ctx.stroke();
    }
  }
  circle(0, 0, 5, AC.cream);
  glowAt(0, 34, 60, AC.cream, 0.18);
  ctx.restore();
  ctx.restore();
  ctx.restore();
  drawHUD();
}

// 13 â€” the hunger march
function sceneHunger() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.04 * u, 540, 1050);
  bg({ top: '#1c2430', mid: '#182028', bot: '#090c10', glows: [[540, 900, 620, AC.steelL, 0.10]] });
  // white ground
  poly([[-100, 1330], [180, 1280], [540, 1340], [900, 1270], [1180, 1330], [1180, 1920], [-100, 1920]], '#d7e0e6');
  poly([[-100, 1470], [300, 1410], [700, 1460], [1180, 1400], [1180, 1920], [-100, 1920]], '#eef3f6');
  // wind streaks
  for (let i = 0; i < 22; i++) {
    const R = RNG('wind', i);
    const y = R.r(200, 1500), len = R.r(80, 260);
    ctx.save(); ctx.globalAlpha = R.r(0.05, 0.16); ctx.strokeStyle = AC.snow; ctx.lineWidth = 2;
    const x = ((R.r(0, W) + TT * R.r(160, 320)) % (W + 400)) - 200;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - 8); ctx.stroke(); ctx.restore();
  }
  snow('hunger', 220, { speed: 1.6, alpha: 0.75 });
  // the column, bent forward
  for (let i = 0; i < 15; i++) {
    const x = 80 + i * 66, y = 1460 + (i % 3) * 18;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12 - (i % 3) * 0.03);
    soldier(0, 0, 150 + (i % 2) * 18, { alpha: 0.92, rim: i % 5 === 0, flip: i % 2 === 1 });
    ctx.restore();
  }
  // one fallen
  ctx.save(); ctx.translate(890, 1610); ctx.rotate(1.35); soldier(0, 0, 120, { alpha: 0.8, rim: false }); ctx.restore();
  // a dead horse silhouette behind
  ctx.save(); ctx.globalAlpha = 0.45; ctx.translate(940, 1420); ctx.rotate(0.12); horse(0, 0, 150); ctx.restore();
  ctx.restore();
  drawHUD();
}

// 14 â€” horses die, cannons are abandoned
function sceneHorses() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 560, 1200);
  bg({ top: '#202834', mid: '#171e26', bot: '#080b0f', glows: [[540, 800, 560, AC.steelL, 0.10]] });
  poly([[-100, 1360], [1180, 1320], [1180, 1920], [-100, 1920]], '#dbe4ea');
  poly([[-100, 1510], [400, 1450], [800, 1500], [1180, 1440], [1180, 1920], [-100, 1920]], '#eef3f6');
  snow('horses', 170, { speed: 1.2, alpha: 0.8 });
  // collapsed horse
  ctx.save(); ctx.translate(680, 1600);
  // body and barrel
  ellipse(0, 0, 150, 46, AC.black);
  ellipse(-20, -10, 90, 34, '#050405');
  // neck and head
  poly([[108, -30], [162, -88], [190, -78], [154, -6]], AC.black);
  poly([[176, -84], [224, -104], [244, -84], [204, -64], [178, -70]], AC.black);
  segLine(232, -92, 244, -88, 3, AC.cream, 0.7);
  // mane
  for (let i = 0; i < 7; i++) segLine(122 + i * 10, -38 - i * 6, 112 + i * 12, -54 - i * 6, 4, '#050405');
  // bent legs
  for (const [x, a, b] of [[-92, -0.9, 0.5], [-54, -0.4, 0.7], [34, 0.3, 0.9], [78, 0.7, 1.1]]) {
    ctx.save(); ctx.translate(x, 18); ctx.rotate(a); segLine(0, 0, 0, 58, 9, AC.black); ctx.translate(0, 58); ctx.rotate(b); segLine(0, 0, 0, 42, 7, AC.black); ctx.restore();
  }
  // tail and saddle
  ctx.save(); ctx.strokeStyle = AC.black; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-146, -10); ctx.quadraticCurveTo(-184, 12, -176, 54); ctx.stroke(); ctx.restore();
  rrect(-34, -40, 70, 24, 6, AC.red, AC.amberD, 2, 0.8);
  // amber back rim
  ctx.strokeStyle = AC.amber; ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-140, -28); ctx.quadraticCurveTo(-20, -58, 100, -36); ctx.stroke();
  ctx.restore();
  // crows
  for (let i = 0; i < 3; i++) {
    const bx = 620 + i * 60, by = 1510 - i * 24;
    ctx.save(); ctx.strokeStyle = AC.black; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.quadraticCurveTo(bx - 4, by - 8, bx, by); ctx.quadraticCurveTo(bx + 4, by - 8, bx + 12, by); ctx.stroke(); ctx.restore();
  }
  // broken cannon
  cannon(300, 1600, 1.4, { broken: 1 });
  // a few walking away
  for (let i = 0; i < 5; i++) soldier(120 + i * 54, 1410 + (i % 2) * 10, 100, { alpha: 0.7, rim: false, flip: true });
  ctx.restore();
  drawHUD();
}

// 15 â€” the Berezina
function sceneBerezina() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.04 * u, 540, 1150);
  bg({ top: '#0d1118', mid: '#141820', bot: '#06070a', glows: [[540, 1180, 620, AC.steelL, 0.12], [140, 1200, 380, AC.amber, 0.12]] });
  // icy river
  ctx.save(); ctx.fillStyle = '#0a1018'; ctx.fillRect(-100, 1190, W + 200, 420); ctx.restore();
  sea(1220, { lines: 8, alpha: 0.35, color: AC.steelL });
  bridge(540, 1190, 470, { collapse: clamp((u - 0.25) / 0.6) });
  // crossing crowd
  for (let i = 0; i < 16; i++) {
    const x = 250 + (i % 8) * 74, y = 1182 - Math.floor(i / 8) * 10;
    soldier(x, y, 120, { alpha: 0.9, rim: i % 4 === 0, flip: i % 2 === 0 });
  }
  // men in the water
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 64, y = 1320 + (i % 2) * 22;
    head(x, y, 10, { blink: 1, mouth: 'flat' });
    limb(x, y + 10, x - 18, y + 50, 6, { rim: false, alpha: 0.8 });
    ctx.save(); ctx.strokeStyle = rgba(AC.steelL, 0.5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 26, 24 + Math.sin(TT * 2 + i) * 4, 7, 0, 0, TAU2); ctx.stroke(); ctx.restore();
  }
  // fires on the bank
  for (let i = 0; i < 3; i++) flame(90 + i * 70, 1280, 34, 80, u);
  embers('berezina', 36, { alpha: 0.85 });
  ctx.restore();
  drawHUD();
}

// 16 â€” the far bank
function sceneFarBank() {
  const u = U(0);
  ctx.save(); cam(1.02, 540, 1100);
  bg({ top: '#1a1016', mid: '#1c1016', bot: '#070407', glows: [[780, 900, 620, AC.redL, 0.18], [300, 1200, 420, AC.amber, 0.14]] });
  // burning bridge far off
  ctx.save(); ctx.translate(0, -80); bridge(760, 900, 250, { collapse: 1 }); ctx.restore();
  for (let i = 0; i < 4; i++) flame(690 + i * 46, 940, 34, 120, u, i % 2 ? AC.amber : AC.redL);
  // near bank
  poly([[-100, 1280], [1180, 1240], [1180, 1920], [-100, 1920]], '#cdd9e0');
  poly([[-100, 1480], [400, 1420], [800, 1470], [1180, 1410], [1180, 1920], [-100, 1920]], '#e6edf2');
  // the left-behind crowd
  for (let i = 0; i < 34; i++) {
    const R = RNG('farbank', i);
    const x = R.r(40, W - 40), y = 1450 + R.r(0, 140);
    ctx.save(); ctx.rotate(R.r(-0.2, 0.2)); soldier(x, y, 90 + R.r(0, 40), { alpha: R.r(0.55, 0.95), rim: false, flip: R.f() > 0.5 }); ctx.restore();
  }
  // one figure reaching back
  napoleon(870, 1580, 220, { pose: 'reach', flip: true, alpha: 0.85, blink: 0.4 });
  snow('farbank', 120, { speed: 1.0, alpha: 0.6 });
  embers('farbank', 30, { alpha: 0.6 });
  ctx.restore();
  drawHUD();
}

// 17 â€” one in six
function sceneSixth() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.03 * u, 540, 1100);
  bg({ top: '#160d13', mid: '#1e1018', bot: '#070407', glows: [[540, 1150, 600, AC.amber, 0.12]] });
  // 600 dots, 500 fall away
  for (let i = 0; i < 600; i++) {
    const col = i % 30, row = Math.floor(i / 30);
    const R = RNG('sixdot', i);
    const x0 = 110 + col * 28.5 + R.r(-4, 4), y0 = 900 + row * 27 + R.r(-4, 4);
    const keep = i < 100;
    const fallAt = keep ? 99 : R.r(0.15, 0.75);
    const fall = keep ? 0 : clamp((u - fallAt) / 0.5);
    const x = x0 + (keep ? 0 : R.r(-70, 70) * fall);
    const y = y0 + (keep ? 0 : 520 * fall * fall);
    const a = keep ? 0.9 : (1 - fall) * 0.75;
    if (a <= 0.02) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = keep ? AC.cream : AC.amber;
    ctx.beginPath(); ctx.arc(x, y, keep ? 3.2 : 2.3, 0, TAU2); ctx.fill(); ctx.restore();
  }
  txt('1 IN 6', 540, 650, 156, AC.amber, { stroke: '#050405', strokeW: 12, shadow: true, letterSpacing: '-2px' });
  txt('CAME HOME', 540, 730, 50, AC.cream, { stroke: '#050405', strokeW: 7, shadow: true, letterSpacing: '8px' });
  txt('600,000 -> 100,000', 540, 1320, 34, rgba(AC.cream, 0.7), { font: FONT_TITLE, letterSpacing: '2px' });
  ctx.restore();
  drawHUD();
}

// 18 â€” the empire cracks
function sceneEmpire() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.04 * u, 540, 1000);
  bg({ top: '#1a0f16', mid: '#1c0e14', bot: '#070407', glows: [[540, 900, 620, AC.redL, 0.12]] });
  mapShape(540, 1050, 1.05, { route: 1, cracks: 1, labels: true });
  // falling shards
  for (let i = 0; i < 26; i++) {
    const R = RNG('shard', i);
    const x = R.r(120, 960), y = R.r(500, 1100) + u * R.r(60, 260);
    ctx.save(); ctx.globalAlpha = R.r(0.2, 0.7); ctx.fillStyle = i % 3 ? AC.amber : AC.redL;
    ctx.translate(x, y); ctx.rotate(u * R.r(-2, 2));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R.r(8, 26), R.r(2, 10)); ctx.lineTo(R.r(2, 12), R.r(12, 30)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  txt('1814', 540, 520, 150, AC.amber, { stroke: '#050405', strokeW: 12, shadow: true });
  txt('THE EMPIRE CRACKS', 540, 590, 34, AC.cream, { stroke: '#050405', strokeW: 6, letterSpacing: '4px' });
  ctx.restore();
  drawHUD();
}

// 19 â€” Elba
function sceneElba() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.03 * u, 540, 1050);
  bg({ top: '#40201c', mid: '#2a1418', bot: '#0a0608', glows: [[760, 700, 560, AC.amber, 0.20], [300, 900, 420, AC.redL, 0.12]] });
  circle(760, 720, 120, rgba(AC.amberL, 0.25), rgba(AC.amber, 0.35), 2);
  glowAt(760, 760, 460, AC.amber, 0.20);
  // sea haze
  for (let i = 0; i < 5; i++) ellipse(540, 880 + i * 34, 620, 16, rgba(AC.amber, 0.03));
  sea(1180, { lines: 11, alpha: 0.35, color: AC.steelL });
  // Elba: two hills, a cliff, a little town
  poly([[-100, 1250], [120, 1200], [260, 1050], [400, 980], [560, 1030], [700, 940], [860, 1010], [1000, 1180], [1180, 1240], [1180, 1320], [-100, 1320]], AC.plum2, AC.amberD, 2);
  poly([[260, 1050], [400, 980], [560, 1030], [520, 1240], [300, 1240]], AC.plum3);
  poly([[700, 940], [860, 1010], [900, 1240], [660, 1240]], '#050405');
  // cliff striations
  ctx.save(); ctx.strokeStyle = rgba(AC.amber, 0.20); ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) segLine(690 + i * 22, 970 + (i % 3) * 30, 680 + i * 24, 1230, 1, rgba(AC.amber, 0.18));
  ctx.restore();
  // town lights and cypress trees
  for (let i = 0; i < 12; i++) rrect(330 + i * 26, 1120 + (i % 4) * 18, 8, 10, 1, rgba(AC.amberL, 0.7));
  for (let i = 0; i < 7; i++) {
    const x = 300 + i * 34, y = 1140 + (i % 2) * 20;
    segLine(x, y, x, y - 48, 4, '#050405');
    ellipse(x, y - 30, 6, 18, '#050405');
  }
  // shore foam
  ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.35); ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(540 + (i - 4) * 120, 1300, 52, 8, 0, 0, Math.PI); ctx.stroke(); }
  ctx.restore();
  // Napoleon on the shore
  napoleon(470, 1320, 180, { pose: 'stand', blink: 0.2, alpha: 0.92 });
  boat(900, 1280, 0.8);
  snow('elba', 0, {});
  ctx.restore();
  drawHUD();
}

// 20 â€” he escapes
function sceneEscape() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.02 * u, 540, 1000);
  bg({ top: '#0a0d18', mid: '#111422', bot: '#05060a', glows: [[760, 560, 420, AC.cream, 0.12], [420, 1200, 360, AC.amber, 0.12]] });
  circle(760, 560, 86, rgba(AC.cream, 0.16), rgba(AC.cream, 0.3), 2);
  sea(1100, { lines: 14, alpha: 0.35, color: AC.steelL });
  const bx = 540 + (u - 0.5) * 90;
  boat(bx, 1360, 1.5, { rot: Math.sin(TT * 0.8) * 0.03 });
  // Napoleon at the bow
  ctx.save(); ctx.translate(bx - 30, 1360); ctx.rotate(Math.sin(TT * 0.8) * 0.03); napoleon(0, 0, 180, { pose: 'stand', flip: true, blink: 0 }); ctx.restore();
  // lantern
  circle(bx + 60, 1270, 12, AC.amber);
  glowAt(bx + 60, 1270, 110, AC.amber, 0.35);
  // wake
  ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.25); ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(bx - 120, 1390 + i * 10, 120 + i * 20, 10, 0, 0, Math.PI); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  drawHUD();
}

// 21 â€” another army
function sceneRally() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1050);
  bg({ top: '#2a1418', mid: '#241018', bot: '#080407', glows: [[540, 800, 700, AC.amber, 0.22], [200, 1200, 450, AC.redL, 0.14]] });
  // platform
  rrect(180, 1380, 720, 50, 4, AC.plum3, AC.amberD, 2);
  rrect(220, 1430, 40, 300, 4, AC.black);
  rrect(820, 1430, 40, 300, 4, AC.black);
  // crowd of raised muskets
  for (let i = 0; i < 26; i++) {
    const R = RNG('rally', i);
    const x = 60 + i * 38, y = 1560 + R.r(0, 130);
    soldier(x, y, 120 + R.r(0, 40), { alpha: R.r(0.5, 0.9), rim: false, flip: R.f() > 0.5 });
    if (i % 3 === 0) { segLine(x - 20, y - 100, x - 40, y - 190, 4, AC.steelL, 0.7); }
  }
  // flags
  for (const [fx, fy, c] of [[180, 1200, AC.red], [900, 1160, AC.red]]) {
    segLine(fx, fy, fx, fy + 260, 5, AC.plum3);
    poly([[fx + 2, fy], [fx + 96, fy + 20], [fx + 2, fy + 56]], c, AC.amberD, 2, 0.9);
  }
  // Napoleon, arm up
  napoleon(540, 1380, 520, { pose: 'raise', blink: 0, mouth: 'open' });
  glowAt(540, 1050, 300, AC.amber, 0.18);
  embers('rally', 30, { alpha: 0.5 });
  ctx.restore();
  drawHUD();
}

// 22 â€” Waterloo
function sceneWaterloo() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.04 * u, 540, 1050);
  bg({ top: '#151018', mid: '#1a1118', bot: '#060408', glows: [[540, 1000, 560, AC.steelL, 0.10], [760, 1100, 420, AC.amber, 0.10]] });
  // battle map
  rrect(90, 600, 900, 850, 8, rgba(AC.plum2, 0.78), AC.amberD, 2);
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) segLine(120, 670 + i * 92, 960, 670 + i * 92, 1, rgba(AC.cream, 0.10));
  for (let i = 0; i < 9; i++) segLine(140 + i * 100, 630, 140 + i * 100, 1420, 1, rgba(AC.cream, 0.10));
  ctx.restore();
  // terrain
  ctx.save(); ctx.strokeStyle = rgba(AC.amber, 0.18); ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(150 + i * 40, 1240 - i * 30); ctx.quadraticCurveTo(400 + i * 30, 1180 - i * 20, 760 + i * 20, 1260 - i * 26); ctx.stroke(); }
  ctx.restore();
  // two armies, blocks of infantry
  for (let i = 0; i < 12; i++) {
    const x = 200 + (i % 6) * 38, y = 1150 + Math.floor(i / 6) * 54;
    rrect(x, y, 26, 18, 3, AC.amber);
    rrect(x + 4, y + 4, 6, 6, 1, '#050405');
  }
  for (let i = 0; i < 12; i++) {
    const x = 680 + (i % 6) * 38, y = 820 + Math.floor(i / 6) * 54;
    rrect(x, y, 26, 18, 3, AC.steelL);
    rrect(x + 4, y + 4, 6, 6, 1, '#050405');
  }
  // labels
  txt('FRANCE', 300, 1100, 24, rgba(AC.amber, 0.8), { font: FONT_TITLE, letterSpacing: '5px' });
  txt('ALLIES', 800, 775, 24, rgba(AC.steelL, 0.9), { font: FONT_TITLE, letterSpacing: '5px' });
  // collision arrows
  ctx.save(); ctx.strokeStyle = AC.amber; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(420, 1120); ctx.lineTo(590, 1030); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(590, 1030); ctx.lineTo(560, 1050); ctx.moveTo(590, 1030); ctx.lineTo(566, 1002); ctx.stroke();
  ctx.strokeStyle = AC.steelL; ctx.beginPath(); ctx.moveTo(720, 930); ctx.lineTo(600, 1010); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(600, 1010); ctx.lineTo(628, 996); ctx.moveTo(600, 1010); ctx.lineTo(624, 1040); ctx.stroke();
  ctx.restore();
  if (u > 0.25) { glowAt(590, 1010, 170 + 80 * Math.sin(TT * 8), AC.amberL, 0.30); }
  txt('18 JUNE 1815', 540, 560, 30, rgba(AC.cream, 0.75), { font: FONT_TITLE, letterSpacing: '6px' });
  // rain over everything
  for (let i = 0; i < 110; i++) {
    const R = RNG('rain', i);
    const x = ((R.r(0, W + 200) + TT * 220) % (W + 200)) - 100;
    const y = R.r(-100, H);
    segLine(x, y, x - 9, y + 46, 1.5, rgba(AC.steelL, R.r(0.08, 0.24)));
  }
  ctx.restore();
  drawHUD();
}

// 23 â€” Saint Helena
function sceneRock() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.02 * u, 540, 1050);
  bg({ top: '#40201c', mid: '#241418', bot: '#070407', glows: [[780, 740, 620, AC.amber, 0.20]] });
  circle(800, 700, 110, rgba(AC.amberL, 0.22), rgba(AC.amber, 0.34), 2);
  glowAt(800, 740, 500, AC.amber, 0.18);
  // horizon haze and sea
  for (let i = 0; i < 4; i++) ellipse(540, 940 + i * 30, 650, 14, rgba(AC.amber, 0.03));
  sea(1160, { lines: 12, alpha: 0.35, color: AC.steelL });
  // the island: two volcanic ridges
  poly([[120, 1250], [210, 980], [290, 900], [360, 960], [430, 860], [500, 930], [540, 1250]], AC.plum2, AC.amberD, 2);
  poly([[470, 1250], [540, 760], [610, 690], [690, 760], [760, 900], [860, 980], [960, 1250]], AC.plum2, AC.amberD, 2);
  poly([[540, 760], [610, 690], [690, 760], [740, 1250], [580, 1250]], AC.black, null, 0);
  // cliff striations and amber edge
  ctx.save(); ctx.strokeStyle = rgba(AC.amber, 0.20); ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) segLine(580 + i * 18, 800 + (i % 4) * 36, 596 + i * 20, 1240, 1, rgba(AC.amber, 0.18));
  ctx.strokeStyle = rgba(AC.amber, 0.55); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(540, 760); ctx.lineTo(610, 690); ctx.lineTo(690, 760); ctx.stroke();
  ctx.restore();
  // surf
  ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.30); ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(540 + (i - 4) * 118, 1260, 48, 8, 0, 0, Math.PI); ctx.stroke(); }
  ctx.restore();
  // a British ship standing off
  ctx.save(); ctx.translate(250, 1130); ctx.scale(0.7, 0.7);
  poly([[-70, 0], [70, 0], [46, 24], [-46, 24]], '#050405');
  segLine(0, 0, 0, -130, 4, AC.plum3);
  segLine(-38, -70, 38, -70, 3, AC.plum3);
  poly([[0, -126], [0, -54], [54, -74]], rgba(AC.cream, 0.35), AC.amberD, 2);
  poly([[0, -126], [0, -54], [-50, -76]], rgba(AC.cream, 0.25), AC.amberD, 2);
  ctx.restore();
  // Napoleon at the base
  napoleon(430, 1260, 130, { pose: 'stand', blink: 0.2, alpha: 0.92 });
  // gull
  ctx.save(); ctx.strokeStyle = AC.creamD; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(820, 560); ctx.quadraticCurveTo(836, 546, 852, 560); ctx.moveTo(836, 550); ctx.quadraticCurveTo(854, 536, 870, 550); ctx.stroke(); ctx.restore();
  ctx.restore();
  drawHUD();
}

// 24 â€” the lesson outlives him
function sceneMyth() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.03 * u, 540, 1050);
  bg({ top: '#120b12', mid: '#180d15', bot: '#060406', glows: [[540, 900, 600, AC.amber, 0.10]] });
  // ghost ranks behind
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) {
    const x = 80 + i * 70 + (r % 2) * 20, y = 1320 + r * 80;
    ctx.save(); ctx.globalAlpha = 0.12 - r * 0.03; soldier(x, y, 150, { rim: false }); ctx.restore();
  }
  // solid Napoleon in front
  napoleon(540, 1500, 520, { pose: 'tuck', blink: 0 });
  // amber halo
  glowAt(540, 1120, 260, AC.amber, 0.10);
  snow('myth', 90, { speed: 0.6, alpha: 0.5 });
  // a faint line of text in the air? no, captions handle it.
  ctx.restore();
  drawHUD();
}

// 25 â€” distance
function sceneDistance() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.04 * u, 540, 1000);
  bg({ top: '#141018', mid: '#1a1118', bot: '#060408', glows: [[540, 1000, 560, AC.amber, 0.10]] });
  mapShape(540, 1040, 1.0, { route: 1, labels: true });
  // a long ruler below
  segLine(180, 1420, 900, 1420, 3, rgba(AC.cream, 0.4));
  for (let i = 0; i <= 12; i++) segLine(180 + i * 60, 1420, 180 + i * 60, i % 3 === 0 ? 1450 : 1436, 2, rgba(AC.cream, 0.35));
  txt('DISTANCE', 540, 1320, 42, AC.amber, { stroke: '#050405', strokeW: 7, letterSpacing: '10px' });
  // a tiny marching figure at Paris, a tiny city at Moscow
  soldier(300, 1130, 80, { alpha: 0.9, rim: true });
  circle(790, 930, 7, AC.amber);
  ctx.restore();
  drawHUD();
}

// 26 â€” a calendar
function sceneCalendar() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.04 * u, 540, 1000);
  bg({ top: '#1a1018', mid: '#1c1018', bot: '#060408', glows: [[540, 980, 620, AC.amber, 0.12]] });
  // table edge
  rrect(-80, 1300, W + 160, 50, 4, AC.plum3, AC.amberD, 2);
  // stack behind
  ctx.save(); ctx.translate(540, 1010); ctx.rotate(-0.06); rrect(-190, -230, 380, 460, 7, AC.creamD, AC.amberD, 2); ctx.restore();
  ctx.save(); ctx.translate(552, 1000); ctx.rotate(0.04); rrect(-190, -230, 380, 460, 7, AC.cream, AC.amberD, 2); ctx.restore();
  // the front page changes month as it turns
  const month = u < 0.34 ? ['OCTOBER', 'OCT', '18'] : u < 0.67 ? ['NOVEMBER', 'NOV', '14'] : ['DECEMBER', 'DEC', '5'];
  const flip = u < 0.34 ? 0 : u < 0.5 ? (u - 0.34) / 0.16 : u < 0.67 ? 0 : u < 0.83 ? (u - 0.67) / 0.16 : 0;
  ctx.save();
  if (flip > 0) { ctx.translate(540, 780); ctx.rotate(-flip * 1.15); ctx.translate(-540, -780); }
  calendarPage(540, 1000, 390, 470, month[0], { day: month[1], note: '1812 · ' + month[2] });
  // a hand-written ring on the date
  ctx.save(); ctx.strokeStyle = AC.red; ctx.lineWidth = 4; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(716, 1160, 34, 26, -0.1, 0, TAU2); ctx.stroke(); ctx.restore();
  ctx.restore();
  snow('calendar', 100, { speed: 0.8, alpha: 0.5 });
  txt('1812', 540, 660, 150, AC.amber, { stroke: '#050405', strokeW: 12, shadow: true });
  ctx.restore();
  drawHUD();
}

// 27 â€” winter
function sceneWinter() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.06 * u, 540, 1050);
  bg({ top: '#1a2430', mid: '#141a24', bot: '#070a0e', glows: [[540, 900, 600, AC.steelL, 0.12]] });
  // snowfield
  poly([[-100, 1260], [200, 1200], [540, 1270], [900, 1190], [1180, 1260], [1180, 1920], [-100, 1920]], '#d6e0e7');
  poly([[-100, 1460], [360, 1390], [760, 1460], [1180, 1390], [1180, 1920], [-100, 1920]], '#eef4f7');
  snow('winter', 260, { speed: 1.5, alpha: 0.9 });
  // a few frozen bayonets on the horizon
  for (let i = 0; i < 11; i++) {
    const x = 90 + i * 92, h = 40 + (i * 37) % 60;
    segLine(x, 1450, x - 4, 1450 - h, 3, rgba(AC.steel, 0.5));
    if (i % 3 === 0) segLine(x - 10, 1450 - h + 10, x + 4, 1450 - h + 14, 2, rgba(AC.steel, 0.35));
  }
  // half-buried bicorne and a sword
  ctx.save(); ctx.translate(540, 1580); ctx.rotate(-0.12);
  bicorne(0, 0, 2.5);
  // snow on the brim
  ctx.save(); ctx.fillStyle = '#eef4f7'; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.ellipse(-10, -22, 78, 10, -0.1, 0, TAU2); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.translate(700, 1580); ctx.rotate(0.22);
  segLine(0, 0, 0, -260, 5, AC.steelL, 0.9);
  segLine(-26, -238, 26, -238, 6, AC.amber, 0.8);
  circle(0, -210, 8, AC.amber);
  ctx.restore();
  // a frozen drum and a broken eagle
  ctx.save(); ctx.translate(340, 1640); ctx.rotate(-0.2);
  rrect(-46, -26, 92, 56, 6, AC.plum3, AC.amberD, 2);
  segLine(-46, -20, 46, -20, 3, AC.creamD, 0.5);
  segLine(-46, 20, 46, 20, 3, AC.creamD, 0.5);
  ctx.restore();
  // drift over the base only
  ellipse(540, 1718, 240, 26, rgba('#eef4f7', 0.9));
  ellipse(340, 1672, 90, 16, rgba('#eef4f7', 0.8));
  // cold amber rim
  glowAt(540, 1520, 340, AC.amber, 0.12);
  ctx.restore();
  drawHUD();
}

// 28 â€” the empty throne
function sceneThrone() {
  const u = U(0);
  ctx.save(); cam(1.02 + 0.04 * u, 540, 1100);
  bg({ top: '#170e14', mid: '#1c1016', bot: '#060407', glows: [[540, 900, 560, AC.amber, 0.12]] });
  // shaft of light
  ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = AC.amber;
  ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(700, 0); ctx.lineTo(820, 1500); ctx.lineTo(260, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
  throne(540, 1560, 1.55);
  // dust
  for (let i = 0; i < 40; i++) {
    const R = RNG('thronedust', i);
    ellipse(540 + R.r(-260, 260), 600 + R.r(0, 900), R.r(1, 3.5), R.r(1, 3), rgba(AC.cream, R.r(0.04, 0.12)));
  }
  // cobweb
  ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.18); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(300, 600); ctx.quadraticCurveTo(340, 660, 300, 760); ctx.moveTo(300, 600); ctx.lineTo(380, 640); ctx.moveTo(330, 640); ctx.lineTo(360, 700); ctx.stroke(); ctx.restore();
  ctx.restore();
  drawHUD();
}

// 29 â€” it only waits
function sceneHourglass() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.05 * u, 540, 1050);
  bg({ top: '#131019', mid: '#181018', bot: '#060408', glows: [[540, 900, 560, AC.amber, 0.10]] });
  // pedestal
  rrect(300, 1550, 480, 40, 6, AC.plum3, AC.amberD, 2);
  rrect(360, 1590, 60, 160, 4, AC.black);
  rrect(660, 1590, 60, 160, 4, AC.black);
  hourglass(540, 1120, 1.5, u);
  snow('hourglass', 120, { speed: 0.6, alpha: 0.5 });
  ctx.restore();
  drawHUD();
}

// 30 â€” payoff
function scenePayoff() {
  const u = U(0);
  ctx.save(); cam(1.0 + 0.015 * u, 540, 1050);
  bg({ top: '#160d13', mid: '#120a10', bot: '#050305', glows: [[540, 860, 600, AC.amber, 0.14]] });
  snow('payoff', 190, { speed: 0.9, alpha: 0.7 });
  // a low snowbank so the black bicorne reads against the ground
  ellipse(540, 1780, 430, 90, rgba('#e9f0f4', 0.10));
  ellipse(540, 1800, 330, 54, rgba('#e9f0f4', 0.16));
  glowAt(540, 1700, 430, AC.amber, 0.16);
  // bicorne at the bottom
  ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(540, 1690); bicorne(0, 0, 3.6);
  // a rim of snow on the brim
  ctx.save(); ctx.strokeStyle = rgba(AC.cream, 0.75); ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-150, 4); ctx.quadraticCurveTo(-80, -24, 0, -30); ctx.quadraticCurveTo(80, -24, 150, 4); ctx.stroke();
  ctx.restore();
  ctx.restore();
  // title
  segLine(320, 680, 760, 680, 3, rgba(AC.amber, 0.65));
  txt('1812', 540, 900, 240, AC.amber, { stroke: '#050405', strokeW: 14, shadow: true, letterSpacing: '-4px' });
  txt('THE WINTER WON', 540, 1010, 64, AC.cream, { stroke: '#050405', strokeW: 8, shadow: true, letterSpacing: '4px' });
  segLine(320, 1060, 760, 1060, 3, rgba(AC.amber, 0.65));
  ctx.restore();
  drawHUD();
}

