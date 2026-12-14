# Presentation design system
Status: shared design contract, derived from the existing AGENTS.md and recent slide reviews. Apply to new work; do not globally restyle approved pages.

## Visual hierarchy
- Prefer a clean light canvas for the current teaching decks: white, pale slate worker boundaries, dark slate text, restrained semantic accents. Preserve dark-mode support wherever the existing shell provides it.
- Reuse shared tokens and local official icons. Kubernetes blue (#326CE5) or the deck's established blue; amber for cluster metadata, red for the RBD/OSD component identity, violet for the read-response path in the Ceph draft, green for stored/confirmed states. Do not equate color with a protocol guarantee; use labels too.
- Start at the native design size (standalone Ceph draft: 1280 × 720). Preserve aspect ratio. Avoid shrinking an entire diagram to fit unnecessary prose.
- Example typography at that design size, based on the reviewed Ceph cluster: worker headings 19px, MySQL 16px, filesystem 14px, RBD 15px, OSD 17px, disk 16px, secondary text 11–12px, icons 24–26px. These are starting points, not universal maxima; increase legibility where room permits.
- Keep icon lanes separate from text, typically 12–16 design units; actual row bounds separated by 4–6 units. Measure after fonts load. No text/icon or badge collisions.
- Use consistent sibling widths, alignment, corner radii and restrained borders. Give stored-object indicators their own row; never overlay capacity labels.

## Architecture layouts
- Establish a complete cluster view, then focus attention without changing topology or silently removing nodes.
- For the current Ceph lookup/write/read sequence, retain three workers, two OSDs and two disks per worker, Monitor and application context. Keep Worker 2's MySQL, ext4, RBD volume and kernel client readable; leave room for explanatory annotations in side columns. Explicitly label annotations as views of client/monitor information, not separate services running on those workers.
- Use a single strong bottom takeaway for these wide scenes, not a dense footer panel. Two-column teaching views are appropriate for the interactive object explorer or Linux write breakdown.
- Prefer a stationary stage with spotlights for the pinned Ceph sequences; avoid camera movement unless explicitly useful and requested. Preserve approved native Reveal.js behavior elsewhere.
- Use meaningful real objects and visible data changes instead of generic boxes alone.

## Acceptance
Compare rendered screenshots with the approved reference and Longhorn read/write lessons. Verify every label, icon, path, boundary, footer, theme and viewport per AGENTS.md. A source-only check is not visual approval.

## Presentation-first text and spacing — owner feedback, 2026-12-14
- Keep visible architecture copy limited to useful component names, essential specifications, and short presenter-friendly teaching cues. Remove redundant implementation commentary and standalone disclaimers such as “Illustrative routing / not a measured trace” from architecture interiors when the caveat is not necessary to interpret the visual. Retain the qualification in speaker notes, accessible descriptions where useful, or a clearly labeled evidence context; never misrepresent illustrative motion as measured results.
- Treat every label as a designed element, including region/AZ labels, hardware summaries, captions, and annotations outside component cards. Reserve breathing room above, below, and beside them. As a starting target at 1280 × 720, keep approximately 18–24 design units of visible clearance from unrelated box edges where practical; measure actual glyph bounds rather than relying on baseline positions. Reflow or enlarge containers when necessary. Do not place labels in leftover narrow gaps.
- Keep motion timing independent of reading time. Prefer a short animation loop with one meaningful caption transition and a persistent final teaching cue rather than restarting text every packet cycle. Check the entire rendered frame and all teaching states for readability, alignment, and whitespace before delivery.

### Storage-card spacing regression check
When cards contain both an icon/label and stored-object tiles, reserve independent header and payload rows before adding animation. Measure the icon's full visible extent (not just its center) and leave a deliberate gap before the tile row; center tile groups with consistent side and bottom insets. Keep data/parity panel accents consistent with their piece colors in every state. Audit the final route to the disk boundary, and reserve a separate summary row with clear space below workers and above the cluster boundary. Test the fullest tile state, not just the initial empty state. Do not rely on absence of overlap alone; inspect visual balance. Source coordinate checks are not a substitute for rendered glyph and motion checks.
