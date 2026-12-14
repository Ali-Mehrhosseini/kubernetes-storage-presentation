# Lessons learned — reusable regression prevention

These are recurring issues observed during development. Treat them as review checks, not claims that every slide currently passes.

| Failure | Prevention and acceptance check |
|---|---|
| A new chat loses previous decisions | Read the repository knowledge files plus current target branch before edits; write a handover after each task. |
| Agents overwrite each other's fixes | Sequential direct preview commits are allowed; isolate concurrent work with separate worktrees/branches and file ownership; re-fetch current code before a scoped patch; verify the diff and prior approved states. |
| Full browser QA and PR approval on every visual tweak slow iteration | Owner-approved two-mode policy: lightweight scoped checks and direct preview updates during development; retain full browser QA and screenshot review at lesson completion/on demand/before approved publication. Do not confuse preview availability with release acceptance. |
| Duplicate animation controllers reset cards every loop | Identify the controller actually invoked on scene entry. Latch revealed text separately from elapsed modulo time. Test multiple cycles and reentry. |
| Blank slide after animation change | Check console errors, initialization order, active scene visibility and navigation in actual browser. |
| Moving packet appears but full route disappears | Render the static relevant route independently from the animated overlay; test between phases and during pauses. |
| Camera zoom makes text blurry or architecture disappear | Prefer stationary layout/spotlight for the pinned Ceph sequence; native Reveal.js features only where appropriate. |
| Diagram too crowded | Remove redundant labels or move explanation to unused space; keep component hierarchy and actual topology. |
| Text/icons overlap or arrows cross labels | Measure rendered bounds; reserve icon lanes and connector corridors; rerender screenshots. |
| Disk capacity overlaps stored-object label | Enlarge disk card and reserve a separate payload row. |
| Slow animation blocks understanding | Show complete context, shorten idle waits and retain completed state; distinguish local calculation from actual data transmission. |
| Slider auto-glides or navigates slides | Manual input, no automatic timer, synchronized math/ruler, suppress competing slide navigation. |
| Redundant recap or repeated calculation | Hide via default sequence/profile, preserve original content; verify explicit reactivation. |
| Styling is inconsistent between steps | Reuse a common cluster geometry, icon scale and typography; scope changes to target scenes. |
| Source validation reported as visual success | Record separately: source checks, browser tests, screenshot inspection, owner acceptance, publication. |
| Existing source examples lost during redesign | Inventory source elements and teaching coverage; preserve data/semantics and verify against source. |

## Updating this file
Add only reusable, concrete lessons supported by an observed issue or an explicit owner decision. Include the affected topic/commit and a practical regression check where available. Do not duplicate every chat message.

### Object-storage overview feedback — 2026-12-14
- Unnecessary on-diagram caveats distract from the story: keep meaningful presentation labels visible and move methodological qualifications to the appropriate notes or evidence context, without hiding material limitations of measured results.
- Secondary labels can be technically non-overlapping yet still feel cramped. Inspect actual text-to-box clearance, especially cluster boundary headings, AWS region labels, shared hardware specifications and bottom captions. Reserve intentional padding and whitespace before positioning components.
- Short packet loops must not force rapid caption changes; latch the teaching takeaway until navigation. Apply these checks to future architecture lessons, not just the current object-storage overview. Example implementation: `4f17c319c86b8b404ce69f1332b3b67fcaf84125` on preview.
