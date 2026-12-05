# Reading study protocol (not executed)

> **Status: planned.** No data has been collected. Nothing in this repository reports a reading-speed, comprehension, preference or fatigue result.

## Question

Does a reader-controlled NeuroFont preset (Atkinson Hyperlegible or Lexend with 1.7 line height, 66ch measure and slight tracking) improve **reading comprehension** and **subjective ease** relative to a standard interface sans at the same size, for adults who self-report reading difficulty?

## Design

- Within-subject, counterbalanced, two conditions per participant.
- Each condition: three expository passages of 180–220 words, matched for Flesch–Kincaid grade (±0.5) and topic familiarity.
- Latin square order for passage and condition to control practice and fatigue.
- Primary outcome: comprehension accuracy (5 multiple-choice + 2 short-answer questions per passage).
- Secondary: reading time per 100 words, self-reported ease (single 7-point item), and NASA-TLX mental demand.
- Exploratory: font preference and whether the participant kept the preset after the session.

## Participants

- Target n = 40 (power 0.8, α = 0.05, assumed dz = 0.45 for comprehension). Recruit 48 to allow attrition.
- Inclusion: 18+, fluent English, normal or corrected-to-normal vision.
- Exclusion (pre-registered): uncorrected visual impairment, self-reported concussion in the last 6 months, or non-native English speakers who rate English below “very good”.
- Optional stratified analysis for participants who self-report dyslexia or ADHD; the study is not powered for that subgroup and will be labelled exploratory.

## Materials

- Passages from public-domain sources, screened for dated vocabulary; Hindi arm requires a parallel validated instrument and is out of scope for v1.
- Same device, same browser, 100% zoom, 1440×900 viewport, no extensions.
- Preset A: `neurofont-reading` (Atkinson Hyperlegible 400, 19px, 1.7, 0.01em, 66ch, warm paper).
- Preset B: `baseline-sans` (Inter 400, same size/spacing/measure, white paper). Only the typeface and tint differ; this isolates letterform effects.
- Questions are authored before data collection and reviewed by a second person.

## Procedure

1. Consent, demographics, vision and reading-background questionnaire (3 min).
2. Calibration passage (not analysed) to set the reading pace and familiarise with the question format.
3. Six passages in counterbalanced order: read once at natural pace, then answer without looking back.
4. After each passage: ease item and TLX.
5. Debrief: preference, comments, and whether they would keep the preset.

## Analysis plan

- Mixed-effects model: comprehension ~ condition + passage order + (1 | participant); report β, 95% CI, and the standardised effect.
- Reading time analysed on the log scale; report geometric means.
- Ease and TLX with ordinal or paired tests as appropriate; pre-register the test.
- Missing data: no imputation for the primary outcome; report completers and sensitivity analysis.
- Publish anonymised data, the analysis script, the exact font files (SHA-256), and the browser/OS versions.

## Ethics

- Local ethics approval before recruitment.
- No reading content is uploaded; the study runs on a local build.
- Consent covers anonymised data publication.
- Participants can stop at any time without losing compensation.

## Reporting checklist

- [ ] Pre-registration timestamp and link
- [ ] Exact preset JSON and font file hashes
- [ ] Passage readability scores
- [ ] Comprehension question keys and scoring rules
- [ ] Effect sizes with confidence intervals
- [ ] Deviations from this protocol
- [ ] Raw data + analysis code
- [ ] Limitations written by someone who did not design the study
