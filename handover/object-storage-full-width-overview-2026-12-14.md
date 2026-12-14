# Object storage — full-width infrastructure overview
Date: 2026-12-14. Sequential development; scoped owner review.

- Implementation branch: `review/longhorn-intro-18-slides`.
- Starting head: `b8e3281b18de99dbd5694ef06aa96c1d4feb4d82`.
- Implementation commit: `65dac7a190026a2cb1390c792ea951d53e00bc6a`.
- Changed file: `drafts/object-storage-experiments.html` only.
- User approved trial of architecture-first view: remove side panel on opening test-bed overview, show Warp outside Kubernetes; S3 Service, control plane, four workers inside; group repeated specs, show physical disk shapes, maintain footer. Dedicated scoped `lifeLabOverview()` retains the shared animated renderer for other scenes. Static structural overview intentionally has no decorative motion; existing subsequent scenes explain active requests and separate backends. No slides removed, no experiment data changed; nominal hardware and deployment-history limitation remain in notes.
- Verification: re-read seven permanent files and current branch rules, checked head and blob before writing; parsed inline JS using Function constructor (pass), checked slide identity and scope, refetched committed file and commit to verify single-file change and preservation of backend calls and notes. No actual browser/rendered QA: Mac localhost:8082 not accessible from execution environment. Local sync not verified. Await owner feedback on appearance, then perform targeted browser QA including text bounds, icon loading, dark mode and navigation. Do not treat source check as visual approval.
- Local preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/0 (requires user's local preview sync).
- Status: integrated into preview, source checked; owner visual approval pending. No main integration.

## Second iteration — Longhorn visual reference
- Starting head `65dac7a190026a2cb1390c792ea951d53e00bc6a`; implementation `ce62c7d7ffea066d415bd9ef9e66810c82dd75b2`.
- User supplied the Longhorn local-disk lesson as the target aesthetic: soft solid cluster boundary, pale worker surfaces, white endpoint cards, readable icons, prominent short bottom sentence with blue key phrase. Removed distracting specs and totals from the visible scene; retained complete hardware inventory, Warp version and deployment-history caveat in explanation notes. Kept region, per-worker disk size, worker instance type and raw capacity visible. Intro stays structural; existing later motion unchanged.
- Reused existing disk/icon helpers. Scoped changes to first architecture overview and its caption; no slides or experimental data removed. Inline JS syntax passed; refetched commit and notes. Browser rendering and local synchronization remain unverified. Preview same as above; owner visual feedback pending. No main integration.

## Third iteration — live S3 request overview
- Starting head `ce62c7d7ffea066d415bd9ef9e66810c82dd75b2`; implementation `d07d91f329e91522362879c330dc428326a2c070`.
- Reviewed official Reveal.js Auto-Animate, Fragments, Events, Scroll View and Plugins documentation (revealjs.com), plus third-party rajgoel/reveal.js-plugins Animate documentation. Auto-Animate is suitable for adjacent matched geometry; existing Reveal active-state synchronization plus native SVG/CSS is preferable for continuous request motion without additional dependencies.
- Added eight-second repeating illustrative S3 ingress and response, persistent logical routes, blue request/violet response, example Worker 2 endpoint state changes and synchronized compact phase text. Control plane excluded from payload flow; no claim of measured timing, actual endpoint distribution, or internal storage protection trace. Existing presentation motion pause, active-slide gating and reduced-motion static view retained. Other slides and experiments unchanged.
- Checks: parsed inline JS, executed overview generator using stub icon/text helpers to assert four worker nodes and route/phase markup; refetched commit/file. No rendered browser test or local sync verification. Review actual route clearance, timing, forward/back navigation, scroll view and reduced motion on Mac preview before visual acceptance.
- Preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/0. Integrated into preview only; main untouched.

## Fourth iteration — varying endpoints and synchronized bottom captions
- Starting head `d07d91f329e91522362879c330dc428326a2c070`; implementation `56d31f4261a311bfcc932ab7d916b7bf402cbc68`.
- Owner questioned arbitrary fixed Worker 2 and requested dynamic bottom description. Replaced fixed target with illustrative sequence 1, 3, 2, 4 (not measured or guaranteed Service scheduling). Single RAF clock controls 14-second cycles, route geometry, request/response colors, endpoint highlight and bottom teaching sentence; summary returns at end of each cycle. Removed center phase card; visible schematic-routing disclaimer retained. Reserved corridor above worker headers and between worker cards. No backend disk-write behavior invented. Existing active-page, pause, visibility and reduced-motion handling drives cancellation/static caption; no added controls.
- Checks: inline JavaScript parsed; executed pure timeline function at six phase boundaries for each of four cycles, asserting phase sequence, stable target during a request, and all four targets. Refetched implementation and verified changed file. No actual rendered browser, local sync or forward/back/scroll QA available; inspect caption fit and route geometry in local preview before visual acceptance.
- Preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/0. Other lessons unchanged; no main merge.

## Fifth iteration — compact animation
- Starting head `56d31f4261a311bfcc932ab7d916b7bf402cbc68`; implementation `9df8b97c1062c4e247f58f927879653f5aa4daec`.
- Owner rejected waiting almost a minute for four illustrative endpoint cycles. Complete loop now 9 s: first request/response 3.4 s, three subsequent examples 1.3 s each, summary 1.7 s. Stable caption across the three quick examples; all four requests complete by 7.3 s. Timing and order illustrative, not measurements. Existing topology, navigation, reduced-motion handling and other lessons unchanged.
- Inline JS parsed; sampled timeline every 5 ms, asserted send/route/process/reply for all four targets, summary boundary and loop reset. Actual browser timing, legibility, local sync and navigation not verified. Preview http://localhost:8082/drafts/object-storage-experiments.html#/0/0. No main merge.

## Sixth iteration — readable captions independent of packet speed
- Starting head `9df8b97c1062c4e247f58f927879653f5aa4daec`; implementation `35447ec13d8ab9fc1f14164a6f3c98b7ee85ef21`.
- Owner found captions difficult to read after speeding up motion. Keep nine-second request loop unchanged; first short caption 'Warp sends S3 requests.' appears for 3.4 s, then 'One S3 Service. Four possible endpoints.' remains until leaving the slide, even while packet motion repeats. Persistent secondary line states matched nominal AWS hardware and separate Ceph and MinIO tests. Main cue 32px, secondary 21px; fixed footer layout. Reduced-motion/paused view shows completed caption.
- Inline JS parsed; sampled caption every 10 ms over 36 s and asserted only initial and 3.4 s change, persistent comparison context, and 9 s motion reset. Actual rendered font fit, local sync and navigation not verified. Preview http://localhost:8082/drafts/object-storage-experiments.html#/0/0. No other lessons changed; no main merge.

## Seventh iteration — remove distracting labels and improve spacing
- Starting head `35447ec13d8ab9fc1f14164a6f3c98b7ee85ef21`; implementation `4f17c319c86b8b404ce69f1332b3b67fcaf84125` on `review/longhorn-intro-18-slides`.
- Owner requested removing visible “Illustrative routing / not a measured trace”, optimizing region and hardware label spacing and applying these lessons in future work. Removed the two visible labels, simplified the long accessibility description, preserved the methodological caveats and full AWS specifications in notes, enlarged cluster canvas and increased summary label clearance. Lower label baseline moved from y=380 to y=400; worker bottom y=366, cluster bottom y=422. Header labels have increased horizontal inset. Animation, caption timing and route geometry retained.
- Checks: inline JavaScript syntax parsed, SVG generator executed, four worker nodes and original route preserved, methodological caveat still in notes. Source geometry checked; actual rendered glyph bounds, local sync and visual QA remain unverified. Preview http://localhost:8082/drafts/object-storage-experiments.html#/0/0. No main merge.
- Owner feedback recorded in permanent DESIGN_SYSTEM.md and LESSONS_LEARNED.md on knowledge branch for future agents.
