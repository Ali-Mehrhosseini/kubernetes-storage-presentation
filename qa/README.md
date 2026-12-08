# Release visual QA

Run this on the review branch before merging to main. It uses real Chromium and Reveal.js 5.1.0, renders every stage in light/dark and the study layout, and tests navigation, content fit, maximize, explanation-only, reset, zoom and auto-hide. The workflow never deploys to Pages.

Screenshots are uploaded as artifacts. The contact sheets also appear as encoded chunks in the job log to support remote inspection. Automated assertions alone do not constitute visual approval: inspect every frame for overlaps, clipping, typography and alignment before publishing. Resolve any defects and rerun. No new technical content is included.

The global navigation regression checks passive counters, disabled native Reveal counter, click hit-testing and overlap, navigation at initial/intermediate/final steps, keyboard navigation, presenter routing and touch tapping. Inspect the new navigation screenshots as well as all existing stage contact sheets.
