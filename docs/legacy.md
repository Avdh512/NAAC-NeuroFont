# Legacy archive

`legacy/` preserves the 2024 NAAC submission so the project’s history is inspectable. It is **not** part of the current build.

## Contents

| Path                                | What it is                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `legacy/type-to-write/`             | A vendored copy of **Type-To-Write** by Karan Shah (`karanshah0206`). Static HTML/CSS/JS with html2canvas and jsPDF. LGPL-2.1.    |
| `legacy/archive/notebooks/`         | Five Jupyter experiments: speech → text, text → handwriting with PIL, Matplotlib and OpenCV, and a speech-to-handwriting attempt. |
| `legacy/archive/trials/`            | Eleven render experiments (`try1.png` … `try11.png`).                                                                             |
| `legacy/archive/poster.png`         | The A3 project poster.                                                                                                            |
| `legacy/archive/presentation.pptx`  | The project presentation.                                                                                                         |
| `legacy/archive/project-report.pdf` | The one-page NAAC report (abstract, problem statement, future scope). Contains the contact details supplied in 2024.              |
| `legacy/archive/recordings/`        | Transcripts of two short audio recordings used by the notebooks.                                                                  |

## Removed from the public tree

These were present at commit `8e9b81b` and were removed during the 2026 overhaul. They are listed here so nothing disappears silently:

- **Duplicated nested folder** `NAAC-NeuroFont/` inside the repository root. It was a byte-for-byte duplicate of the top-level archive.
- **`Old_Code/Type-To-Write-master/`** — a duplicate of `legacy/type-to-write/`. One copy is kept.
- **`Avdhesh_firsttry.ttf`** — metadata identifies it as `QEJER` by Kate Rothrock / Quantum Enterprises, not a font created for this project, with no licence file permitting redistribution.
- **`Stork Delivery.ttf`** — “Copyright (c) 2023 by Misti’s Fonts. All rights reserved.” Redistribution is not permitted.
- **`recorded.wav` and `recorded1.wav`** — personal voice recordings, not needed to run or understand the project. The transcripts remain.

The current handwriting studio ships only openly licensed faces (ten SIL OFL 1.1 plus Homemade Apple Apache-2.0), so every download is redistributable.

## Privacy

The report PDF contains phone numbers and email addresses from 2024. It is kept unredacted for provenance because it predates this overhaul and was already public. Remove it, or replace it with a redacted copy, before promoting the repository widely if those details should not remain online.

## Licence boundary

The MIT licence at the repository root covers the new code. `legacy/type-to-write/` keeps its own LGPL-2.1 `LICENSE` and is excluded from the MIT grant. The notebooks, poster, presentation and report belong to their original authors.

## What the previous version did

The web app was a functional text-to-handwriting converter: choose a Google handwriting font, set ink/size/spacing, toggle rules/margin/date, generate a PNG with html2canvas, export a PDF with jsPDF. It had no build step, no tests, no validation, no dark mode, no keyboard support and no mobile layout discipline. The new studio rebuilds the same idea with open fonts, canvas pagination, multi-page PDF, a tested layout core and an accessible interface.
