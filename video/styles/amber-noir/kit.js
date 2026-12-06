// =====================================================================
//  styles/amber-noir/kit.js — A6 "Amber Noir" surface for this piece.
//  The drawing language lives in src/scenes.js; this file only supplies
//  the sheet, the film grain and the vignette. No bridges are used.
//  Palette measured from the A6 reference stills (deep plum ground,
//  amber rim, cream eye marks, black cast); see video/A6-STYLE.md.
// =====================================================================
const STYLE = {
  paper: '#0a0609',
  ones: true,
  heroColor: '#e8a24a',
  backdrop() {},
  window() {},
  blob() {},
  hero() {},
  post() {
    // deterministic 35 mm-ish grain, six cached tiles
    if (!STYLE._grain) {
      STYLE._grain = [];
      for (let k = 0; k < 6; k++) {
        const c = document.createElement('canvas');
        c.width = 270; c.height = 480;
        const g = c.getContext('2d');
        const img = g.createImageData(c.width, c.height);
        const R = RNG('grain', k);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = R.f();
          img.data[i] = 255; img.data[i + 1] = 244; img.data[i + 2] = 226;
          img.data[i + 3] = v > 0.62 ? Math.round((v - 0.62) * 34) : 0;
        }
        g.putImageData(img, 0, 0);
        STYLE._grain.push(c);
      }
      STYLE._vig = ctx.createRadialGradient(W * 0.5, H * 0.46, H * 0.18, W * 0.5, H * 0.5, H * 0.74);
      STYLE._vig.addColorStop(0, 'rgba(0,0,0,0)');
      STYLE._vig.addColorStop(0.62, 'rgba(0,0,0,0.16)');
      STYLE._vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.55;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(STYLE._grain[B % 6], 0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.fillStyle = STYLE._vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
};
