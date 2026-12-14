# Animation and interaction rules

## Meaning before motion
- Classify each connection as structural, information/control, live data flow or a one-time transition. Animate only where it explains a mechanism.
- Keep the entire relevant operational route visible throughout its teaching step, including between loops. A moving packet overlays the route; it must not replace the route. In the Ceph read-response step, the whole path remains violet from disk to OSD to RBD to ext4 to MySQL.
- Animate actual payloads and endpoint changes (stored data, received map, queue occupancy, acknowledgements), not decorative arrows. Distinguish transfer from local computation: a CRUSH target highlight does not represent a write packet.
- Use stable geometry; route from measured ports in a consistent coordinate system after layout/fonts settle. Reserve gutters and avoid labels, icons, nodes and ambiguous crossings. Keep arrowheads legible.

## Timing and state
- Prefer short, intelligible sequences with enough time to read, not long idle waits. Reviewed map lookup uses about 3.3 seconds: request, response, local placement; OSD candidates brighten as the map arrives and the final selection remains visible.
- Keep cumulative explanations visible once revealed, independent of packet loops. A completed teaching state should not disappear without deliberate reset unless reset is part of the mechanism.
- When a user needs to explore a value, use manual interaction. The RBD offset explorer has no automatic sweep: slider and presets 1.5, 6, 9.5 MiB update object highlighting, ruler and live typeset math together.
- On leaving a scene, cancel requestAnimationFrame, timers and event handlers. Handle tab visibility, resize, reentry and reduced motion. Show a meaningful completed static state with reduced motion.
- Use native Reveal.js features appropriate to the actual installed version and section topology. Existing pinned Ceph steps use custom internal navigation without fragments; do not add fragments or camera transforms there casually. Other lessons may use native fragments, Auto-Animate, vertical stacks or scroll view when appropriate.
- Separate local teaching-step navigation from deck navigation. Prevent range controls from accidentally advancing slides. Respect existing settings/control affordances; no unsolicited persistent playback buttons on the pinned Ceph deck.

## Browser QA
Test first frame, transitions, intermediate packet coordinates, completion, repeated loops, navigation away/back and reduced motion. Check persistent route opacity, text persistence, disk/ACK state, and absence of duplicate controllers. Do not claim browser tests without evidence.
