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

## Architecture complexity and progressive disclosure
- Start every complex scene with one audience question and a source inventory of nodes, boundaries, and directed relationships. Map every source item to a teaching stage or the complete overview.
- Use `StorageArchitecture.selectScene` to remove irrelevant elements and filter semantic relationship layers. Do not retain all inactive paths as grey background noise. Render only connections relevant to the current stage, with their actual endpoints visible.
- Prefer focused local layouts or semantic zoom over shrinking a whole architecture; keep semantic IDs, actual component placement and containment, and source terminology. Use a static complete structural overview plus optional management/setup, attachment, or data-path layers where useful. Keep controls in the existing explicit Controls area and preserve step/notes when toggling.
- Choose native Reveal.js fragments and Auto-Animate only when the actual document/section topology supports them. Existing one-topic HTML pages can use their established fragment-synchronized stage runtime; native Auto-Animate does not morph between unrelated documents. Avoid unnecessary dependencies and decorative motion.
- Check every scene against the source inventory, count visible nodes and links, inspect crossing/overlapping lines, labels, endpoint geometry, visual focus and readability. Test overview completeness, layers, reset, navigation, full-path streaming and reduced motion. Review screenshots and iterate; preserve all source concepts and avoid inventing links.

## Connector routing and obstacle avoidance
- Treat connectors as directed semantic edges between explicit ports. Reserve separate arrival and departure ports, especially incoming replica/network traffic versus outgoing disk traffic. Independent edges must not overlap, meet ambiguously or form an accidental bus. Only draw a junction if source evidence supports its meaning; show it explicitly.
- Reserve dedicated header-free side gutters, routing corridors and endpoint clearance before choosing node positions. A worker or other containment boundary is not a license to run lines through its title, icon or nested nodes. Avoid crossing any text, badge or icon; separate parallel lanes and keep arrowheads unobstructed. Reflow the composition instead of squeezing routes through tiny gaps.
- Use `StorageArchitecture.auditOrthogonalRoutes` on orthogonal scene models and actual SVG path sampling against measured label/icon bounds after fonts load. Inspect each layer individually, both arrow directions, corners, animations and arrowheads. Unresolved collisions must fail visual QA; source geometry alone does not establish a rendered pass.

## Source visualization fidelity
- Before designing a lesson from an existing learning page, inventory every meaningful source diagram, visual object, state, relationship, control and value. Map each to the target slide/stage; preserve visual grammar (e.g. actual packet slots, shared NICs, direction and occupancy), not just text facts. Reconstruct the source first; style and optimize without removing its teaching mechanism.
- Include explicit source-state assertions in QA and compare actual rendered slides with the original visuals. Distinguish visible screenshot evidence from inaccessible widget source or unseen states. Preserve existing approved technical corrections. Do not publish a visual replacement that has missing educational objects or unverified behavior.

## Teaching content fidelity
- Preserve the original teaching explanation as well as its visualizations. Inventory definitions, motivations, mechanisms, examples, values, trade-offs, commands and output, comparisons, questions and answer rationale; map each source point to the appropriate lesson stage. Do not equate one-line captions with the lesson. Distinguish source-grounded reconstructions from verbatim text when original conversation content is inaccessible.
- Use optional structured `StorageLessons[id].teaching` entries with concise, substantive `summary` lines and complete `sections` (paragraphs, bullets, numbered steps, tables, code, captions and state-aware feedback). Reuse the current Explanation view / E shortcut; do not introduce persistent controls or shrink diagrams to fit full prose. Preserve stage and interaction state across modes.
- Test source teaching coverage, default note fit, study-mode readability and scroll access to all text, quiz feedback, theme and navigation. Browser QA and source comparison remain mandatory before declaring visual quality verified.

## Mechanism animation fidelity
- When the source teaches a changing mechanism (queue fill, packet processing, congestion, loss), animate actual state transitions, not only moving arrow decorations. Preserve capacity, FIFO order, source values and conservation; label slowed illustrative time and any explicit replay/reset. Keep teaching-step navigation independent of simulation motion.
- Provide replay/stop controls in the existing Controls area and a meaningful static reduced-motion fallback. Test real elapsed motion, changing state, full/empty conditions, loop reset and leaving/re-entering stages in the browser. Do not animate reference diagrams or static comparisons just for decoration.
