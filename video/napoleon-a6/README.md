# NAPOLEON · 1812 — the winter that won

**Film:** `renders/napoleon-1812.mp4` · **Phone:** `renders/share.mp4` ·
**Poster:** `renders/poster.jpg`

**Runtime** 60.000 s · **Format** 1080 × 1920 (9:16) · **Frame rate** 24 fps
**Edit** 30 hard cuts, 2.0 s each · **Narration** `en-US-BrianNeural` · **Score** procedural

A 60-second A6 “Amber Noir” cut. The hook is the army itself: the number
`600,000` counts up in the first shot while the narrator says “Napoleon marched
six hundred thousand men east.” Every shot is two seconds; nothing outstays its
welcome.

## Shot list

| # | t | shot | what changes |
|---|---|---|---|
| 01 | 0.0 | hook | the count-up `600,000`, the march route, the first line |
| 02 | 2.0 | order | Napoleon points east in a lamplit war room |
| 03 | 4.0 | the Niemen | the column crosses on a pontoon bridge |
| 04 | 6.0 | no enemy | an empty steppe and a tiny column |
| 05 | 8.0 | heat, dust, distance | marching legs and dust close-up |
| 06 | 10.0 | Moscow in sight | onion domes and amber windows |
| 07 | 12.0 | Borodino | smoke, cannon, two infantry lines |
| 08 | 14.0 | empty city | a deserted street, one dog, one open door |
| 09 | 16.0 | Moscow burns | the skyline on fire, embers |
| 10 | 18.0 | five weeks | Napoleon at the desk, clock, candle |
| 11 | 20.0 | no peace | an empty chair and a dropped letter |
| 12 | 22.0 | first snow | a snowflake, an open hand |
| 13 | 24.0 | hunger march | a bent column in the snow |
| 14 | 26.0 | horses die | a fallen horse, a broken cannon |
| 15 | 28.0 | the Berezina | the bridge over the icy river |
| 16 | 30.0 | the far bank | the crowd left behind, the burning bridge |
| 17 | 32.0 | one in six | 600 dots fall, 100 remain |
| 18 | 34.0 | the empire cracks | `1814`, a fractured map |
| 19 | 36.0 | Elba | the island, the town lights, a tiny figure |
| 20 | 38.0 | escape | a boat, a lantern, a black sea |
| 21 | 40.0 | another army | raised muskets, flags, Napoleon on a platform |
| 22 | 42.0 | Waterloo | the map, two armies, one day of rain |
| 23 | 44.0 | Saint Helena | the cliff, the ship, the gull |
| 24 | 46.0 | the lesson | ghost ranks behind a solid silhouette |
| 25 | 48.0 | distance | the route and a ruler |
| 26 | 50.0 | a calendar | October → November → December |
| 27 | 52.0 | winter | the half-buried bicorne and sword |
| 28 | 54.0 | empty throne | the chair, the bees, the light shaft |
| 29 | 56.0 | it only waits | the hourglass and the snow |
| 30 | 58.0 | payoff | `1812 / THE WINTER WON` |

## Sound plan

- **Narration** is one continuous Brian track; the line targets are in
  `voice/script.json`, measured starts in `voice/timing.json`.
- **Score** (all synthesised in `tools/make_score.py`): a low D-minor drone and
  string bed, a taiko pulse on the 2 s cuts, wind throughout, clock ticks in the
  five-week wait, fire at Moscow, ice at the Berezina, rain at Waterloo, paper
  turns on the calendar, a riser into the final card.
- **Mix** −14.2 LUFS integrated, −1.5 dBTP, 2.8 LU range.

## Checks

```
narration: 118 words, density PASS, word hits PASS
text:      PASS (0 cut off, 0 overlap, 0 in safe zone)
story arc: PASS
dead beats:PASS
sound:     −14.2 LUFS, true peak −1.5 dBTP
video:     1080×1920, 1440 frames decoded
```

The frame-by-frame review sheet is `review/phone.jpg` (one frame a second at
360 px wide); the contact sheet and stills are under `review/` and `renders/`.

## Rebuild

```sh
python tools/make_voice.py
python tools/make_score.py
node <animate>/tools/build.mjs .
node <animate>/tools/export.mjs . --share
node <animate>/tools/review.mjs .
```

`make_voice.py` rewrites all 32 MP3s and `voice/voice.wav`; `make_score.py`
rewrites `audio/score.wav`. The renderer is deterministic, so the same inputs
produce the same frames.
