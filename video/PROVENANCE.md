# Provenance and licences

This folder is a self-contained motion experiment inside the NAAC-NeuroFont
repository. It borrows a **style brief**, not code or artwork, from one open
repository, and uses a second open repository's local ASR stack to check the
voice track.

## Style and reference stills

- **Repository:** [`kaomei/stickman-video-director`](https://github.com/kaomei/stickman-video-director)
- **Commit read:** `c39778a8cb77a30fe83b57db23711d1ba4850ab8`
- **Licence:** MIT — full text at `reference/stickman-video-director.LICENSE`
- **Used:** the A6 “Amber Noir” direction (`skills/directing-stickman-videos/references/amber-noir.md`,
  `a6-finishing.md`), the “every shot ≤ 3 s with a hook in the first 3 s” rule,
  and the three A6 reference stills plus their `SOURCE-NOTES.md` and
  `reference-manifest.json`, copied to `reference/a6/` for study and provenance.
- **Not used:** any renderer code, generated clip, or personal watermark.
  Every frame in this film is drawn by `styles/amber-noir/kit.js` and
  `napoleon-a6/src/scenes.js`, written for this project.
- The A6 notes in that repository credit YouTube
  [@IfverseTales](https://www.youtube.com/@IfverseTales) as the drawing
  inspiration. That channel is not affiliated with and does not endorse this
  project.

## Audio verification

- **Repository:** [`anomalyco/hex`](https://github.com/anomalyco/hex)
- **Commit read:** `47006b2d45fcc3527e6ee803e261fa905e9e0c90`
- **Licence:** MIT — full text at `reference/hex.LICENSE`
- **Used:** the portable Windows CLI (`hex model install`, `hex transcribe`) and
  its local speech-model stack to inspect the finished voice track. Hex
  installed and selected its Parakeet, SenseVoice and Whisper models, but its
  local inference runtime refused to load them in this Windows environment
  (`Hex couldn't load <model>`). The transcript check was therefore run with
  **faster-whisper 1.2.1 · `small.en`**, the same Whisper family exposed by
  Hex; the output is kept in `napoleon-a6/voice/transcript.txt` and
  `transcript.json`.
- Hex is a dictation/ASR app, not a text-to-speech engine. The narration itself
  is synthesised separately (below); Hex is the “audio brain” used to check what
  the mix actually says.

## Voice

- **Voice:** `en-US-BrianNeural`, rendered with
  [`edge-tts`](https://github.com/rany2/edge-tts), rate +10 %, one MP3 per line.
- This is the Microsoft Edge “Brian” voice, not an ElevenLabs voice. It is used
  as a free, reproducible stand-in for the A6 Puck narration profile. The
  narration text, timings and word boundaries are in `napoleon-a6/voice/`.
- Rewrite the voice or supply your own takes by editing
  `napoleon-a6/voice/script.json` and rerunning `tools/make_voice.py`.

## Music and SFX

- All music and effects are synthesised from scratch by
  `napoleon-a6/tools/make_score.py` (numpy, no samples, no library tracks).
- No Content-ID claim is made. The score is original to this repository.

## Pictures

- Every frame is drawn in code (Canvas 2D). No stock photography, no generated
  stills, no scraped frames.
- The only image files are the three A6 reference stills under `reference/a6/`,
  kept for attribution and style study. They are not used as frames.

## Historical claims

The narration is a compressed editorial, not a full history. The factual
anchors used:

- About 600,000 soldiers crossed the Niemen in 1812; roughly 100,000 returned.
  [Britannica](https://www.britannica.com/event/Napoleonic-Wars/The-retreat-from-Moscow),
  [History.com](https://www.history.com/articles/napoleons-disastrous-invasion-of-russia)
- Borodino (7 September 1812) caused at least 70,000 casualties.
  [Britannica](https://www.britannica.com/event/Battle-of-Borodino),
  [World History Encyclopedia](https://www.worldhistory.org/article/2274/battle-of-borodino/)
- Moscow was occupied in September 1812 and burned; the retreat followed.
  [Britannica](https://www.britannica.com/event/Napoleonic-Wars/The-retreat-from-Moscow)
- The Berezina crossing took place in late November 1812.
  [Wikipedia](https://en.wikipedia.org/wiki/French_invasion_of_Russia)
- Napoleon was exiled to Elba in 1814, escaped in 1815, lost at Waterloo on
  18 June 1815, and died on Saint Helena on 5 May 1821.
  [History.com](https://www.history.com/this-day-in-history/may-5/napoleon-dies-in-exile),
  [Wikipedia](https://en.wikipedia.org/wiki/Death_of_Napoleon)

The closing thesis (“armies lose to distance / or the calendar”) is
interpretation, not a quoted source.
