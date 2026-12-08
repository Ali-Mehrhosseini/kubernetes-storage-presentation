# Architecture presentation: mandatory visual quality contract

Scope: all current and future concepts in this presentation repository. Preserve lesson evidence, technical topology, states, interaction and navigation. Do not edit the private knowledge repository.

## Layout contract
- Use the shared `StorageArchitecture.labelBlock`, `layoutLabels` and `mountScene` functions for icon-bearing labels. Never append an icon over previously centered text or reintroduce the old `decorate()` pattern.
- Reserve a distinct icon lane before measuring labels. Default to 12–16 SVG design units between icon and text, proportional icon size (typically 28–36; compact nodes may use 24–26), and consistent title/subtitle hierarchy. Keep 4–6 units of separation between actual text row bounds.
- Measure actual SVG text bounds after fonts load. Choose a feasible arrangement using the available width and height, reflow/wrap or modestly adjust font size within readable minima. If layout cannot fit, report it and reorganize/expand the node or diagram; never treat a clipped/overlapping label as success.
- Align sibling nodes and keep state changes geometrically stable. Use official assets where available; check visible ink and contrast on light and dark themes. Avoid overly large icons and crowded labels.
- Preserve full-route, continuous active streams and static inactive connections. Keep arrowheads legible, reduced-motion support, and distinct request/response semantics.

## Required quality loop
1. Inspect shared code and existing rendered slides before making changes.
2. Run actual Chromium/Playwright tests and measure every component's icon, title, subtitle, and badge bounding boxes after fonts load. Test all teaching steps, light/dark, normal/focus/presenter, small and large viewports, controls and navigation.
3. Visually inspect screenshots, critique readability, hierarchy, alignment, icon visibility and spacing. Fix and rerender; a numerical pass is necessary but not sufficient. Record screenshot evidence and failures.
4. Update affected cache versions on every slide entry point. Commit on a review branch, run CI and verify deployment only after authorized merge. Never report a live or browser-verified fix from source inspection alone. If browser execution or screenshots are unavailable, clearly disclose and keep the change unverified.
