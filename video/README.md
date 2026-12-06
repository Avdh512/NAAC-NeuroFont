# Motion · NAPOLEON 1812

A 60-second **A6 “Amber Noir”** cut made entirely in code: **30 shots × 2.0 s**,
a hook inside the first 3 seconds, one narrator, one page.

- **Film:** [`napoleon-a6/renders/napoleon-1812.mp4`](napoleon-a6/renders/napoleon-1812.mp4) —
  1080 × 1920, 24 fps, 60.000 s
- **Phone copy:** [`napoleon-a6/renders/share.mp4`](napoleon-a6/renders/share.mp4)
- **Poster:** [`napoleon-a6/renders/poster.jpg`](napoleon-a6/renders/poster.jpg)
- **Poster (winter):** [`napoleon-a6/renders/poster-winter.jpg`](napoleon-a6/renders/poster-winter.jpg)
- **Captions:** [`napoleon-a6/renders/narration.srt`](napoleon-a6/renders/narration.srt)

## Why this is in the repo

The handwriting product is about turning text into a page. This cut is the same
instinct at a different scale: a fixed visual grammar, a shot rule, and a
deterministic renderer. The A6 style brief is adapted from
[`kaomei/stickman-video-director`](https://github.com/kaomei/stickman-video-director)
(MIT); the style digest is in [`A6-STYLE.md`](A6-STYLE.md), and exactly what was
used is in [`PROVENANCE.md`](PROVENANCE.md).

## What is here

```
video/
  A6-STYLE.md              the working style brief
  PROVENANCE.md            sources, licences, claims
  reference/a6/            the three A6 study stills, notes and manifest
  reference/*.LICENSE      MIT texts for both upstream repos
  styles/amber-noir/       sheet, grain, vignette hooks
  napoleon-a6/
    piece.json             format: 1080×1920, 24 fps, 60 s, 30 shots
    src/head.html          shot list and timeline
    src/scenes.js          30 drawn tableaux + captions
    src/bridges.js         no morphs: 30 hard cuts
    voice/script.json      narration, targets, pauses
    voice/timing.json      measured line starts and word counts
    tools/make_voice.py    Brian voice + word boundaries
    tools/make_score.py    procedural score and SFX
    renders/               final MP4, share MP4, SRT, stems
```

## Rebuild

Requires Node 18+, Python 3 with numpy, ffmpeg, and the `animate` skill (for
`build.mjs` / `export.mjs` / `review.mjs`) with Playwright Chromium installed.

```sh
cd video/napoleon-a6
python tools/make_voice.py          # 32 Brian lines, word boundaries
python tools/make_score.py          # 60 s score + SFX
node <animate>/tools/build.mjs .    # one deterministic index.html
node <animate>/tools/export.mjs . --share
node <animate>/tools/review.mjs .   # text / sound / pacing checks
```

## The checks

The last local run:

- **Runtime** 60.000 s, 1080 × 1920, 24 fps, AAC 48 kHz stereo.
- **Edit** 30 shots, every shot 2.000 s, hard cuts on the 2 s grid.
- **Hook** the number and the first narration line both land before 3 s.
- **Narration** 118 words, density pass (≤ 3.5 words/s, no overlaps), word hits
  pass (≤ 2 frames from a cut).
- **Text** 0 cut off, 0 overlapping, 0 in the phone-UI safe zone.
- **Sound** −14.2 LUFS integrated, −1.5 dBTP, 2.8 LU range.
- **Pacing** no dead beat over 3 s.
- **Render** deterministic; frame review passes.
- **Transcript** checked with faster-whisper `small.en` (the Whisper family
  Hex ships); output in `napoleon-a6/voice/transcript.txt`.

## Honest limits

- The voice is Microsoft Edge `en-US-BrianNeural`, not the A6 sample's Gemini
  Puck. It is disclosed in the provenance, not presented as the same voice.
- The look is a code-native approximation of the A6 grammar. It does not claim
  frame-for-frame fidelity to the reference stills or to Flow/Veo output.
- The history is a compressed editorial; the sources for each claim are listed
  in `PROVENANCE.md`.
