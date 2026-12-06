# Amber Noir — renderer notes

`kit.js` is deliberately thin. The film draws its own tableaux in
`napoleon-a6/src/scenes.js`, so the style only owns the sheet, the film grain
and the vignette.

## Hooks

```js
const STYLE = {
  paper: '#0a0609',      // clean sheet behind every era
  ones: true,            // 24 fps motion, not stepped 2s
  heroColor: '#e8a24a',
  backdrop() {},         // no morph bridges in this cut
  window() {},
  blob() {},
  hero() {},
  post() { /* grain + vignette */ },
};
```

## Grain

Six deterministic 270 × 480 tiles are generated once at load and upscaled to
1080 × 1920. The tile is chosen by the 2-frame boil index `B`, so the grain is
stable within a frame and different on the next. No `Math.random()`, no
wall-clock time.

## Vignette

A single radial gradient, cached on first `post()`: transparent centre, 0.16
alpha at 62 %, 0.62 at the edge. This is what keeps the black cast from floating
on the plum ground and gives the “scanned illustration” feel.

## Frame checklist

- Is the cast still matte black with cream eye marks and an amber rim?
- Is there one clear light source (window, fire, moon, candle) and one deep
  shadow side?
- Does the shot read at 360 px wide, with the caption above the phone UI?
- Is the silhouette readable against the set without a white outline?
- Does the shot change the picture, not just the scale?
- Is the grain present but not crunchy at 1080p?

## Not matched

- The A6 reference is a generated, softly painted 3D-ish scene. This is a
  code-native vector/canvas approximation with flatter shading.
- The reference uses Gemini Puck; this cut uses Edge `en-US-BrianNeural`.
- The reference is one continuous scene; this cut is 30 tableaux.
