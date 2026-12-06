# A6 · Amber Noir — the adaptation used here

The look is a reference-guided illustration style: matte-black cast, cream eye
marks, amber rim light, deep plum sets. The notes below are a working digest of
the A6 direction in
[`kaomei/stickman-video-director`](https://github.com/kaomei/stickman-video-director)
(MIT), whose own reference notes credit YouTube
[@IfverseTales](https://www.youtube.com/@IfverseTales) as the drawing
inspiration. That channel is not an endorser of this project. No code or
illustration from that repository is copied into the renderer: the three A6
reference stills are kept in `reference/a6/` for study and provenance only.

## Rules this cut follows

### Drawing grammar

- Compact matte-black round head, short connected neck, cream-white eye marks,
  a small line mouth.
- Black hands and limbs with a readable silhouette; amber edge light from the
  key source, never a white outline.
- Angular illustrated contours, restrained cel shading, layered full-colour
  sets, deep plum shadow. Not glossy 3D, not realistic faces.
- One fixed cast and palette inside the film. Locations change, the grammar
  does not.

### Shot rule

- **Every shot is at most 3 seconds.** This cut uses **30 shots × 2.0 seconds**.
- **The hook lands inside the first 3 seconds.** Here: the count-up
  `600,000` and the line “Napoleon marched six hundred thousand men east.”
- Hard cuts, no morphs. A new shot must change the picture, not just the crop.
- Each shot has one clear action, a readable silhouette and a reason to cut.

### Palette

| role | value |
|---|---|
| ground / deep shadow | `#080508`, `#150C12` |
| plum sets | `#22111B`, `#321924`, `#48222F` |
| amber key / rim | `#E8A24A`, highlight `#FFC978`, shadow `#A45F1F` |
| cream eye marks / paper | `#F5E6CF` |
| blood / fire | `#8D2D27`, `#C04A37` |
| cold steel / snow | `#5A6B78`, `#93A6B3`, `#E2EBF1` |

### Title and captions (1080 × 1920)

- **Title:** persistent upper-left, pure white with a subtle dark outline;
  small vertical rule at x = 54, two lines `NAPOLEON` / `1812`.
- **Captions:** Impact, all caps, cream-white `#F5E6CF`, ~9 px black outline and
  a hard shadow. Bottom-centred, normally one or two semantic lines, kept above
  the 420 px phone-UI safe area.
- **Active word:** warm amber `#F3A63F`, all other words cream. On phrase entry
  only, a three-frame pop `0.92 → 1.04 → 1.01 → 1.00`.
- No creator watermark, no logo, no yellow title words.

### Sound

- Independent narration, separate from the picture: `en-US-BrianNeural` via
  edge-tts, curious/documentary delivery, one narrator throughout.
- Motivated score and SFX, all synthesised in `tools/make_score.py`: low
  D-minor strings, a taiko pulse on the cuts, wind, clock, fire, cannon, ice.
- Final mix measured **−14.2 LUFS integrated**, true peak **−1.5 dBTP**.

## What this cut does differently

The A6 sample is a single illustrated scene with a generated actor. This cut is
a 60-second history collage: 30 drawn tableaux, one narrator, no generated
video clips. The style rules above are preserved; the production method is
code-native and deterministic.
