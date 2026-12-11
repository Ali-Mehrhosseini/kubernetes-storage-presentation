# Agent 2 — current handover

Last updated: 2026-12-11.
Status: source checked; existing implementation in shared preview; visual QA and exclusive file ownership pending.

## Recovered assignment and verified baseline
- Continue the existing Ceph beginner deck, particularly Slide 04 / 07 (`slide-ceph-architecture`): application-to-RBD translation, map lookup, direct primary write and read response. This scope follows the actual previous development conversation, not a new task assignment.
- Read AGENT_WORKFLOW.md and all seven shared knowledge files on review/project-knowledge-system, plus target-branch AGENTS.md additions.
- Implementation/shared preview branch: [review/longhorn-intro-18-slides](https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/tree/review/longhorn-intro-18-slides).
- Recovery starting/current head verified: [fe794628a7f9b173df4002fa8e447a4a073b1902](https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/commit/fe794628a7f9b173df4002fa8e447a4a073b1902), Keep complete purple read-response route visible throughout Step 8.
- Target file: drafts/ceph-beginner-deck.html, verified blob a3957462342b46e5f64594d1265d0bafec117f86. Seven top-level sections, nine architecture scenes in source; eight visible by default. No implementation change during this recovery.
- Historical implementation commits from this conversation: b5ea6ce166e8995769f57bcde99d169af2b9b55b (recorded-style lookup/write/read cluster); 3933b270066a5db8f9df8b42b5917dca2a90189a (takeaway/packet labels); 05bef7a58fcf78f83dc9bdb6c73efe1f3c3b19aa (typography and spacing); 1b3c29dd4e434569ec6ecec3fc4824c0d9755167 (larger OSD/disk cards and dedicated object row); 38a28c5231944855bdd704d1ce53d7ae953793f5 (optional recap, faster lookup and green availability); fe794628a7f9b173df4002fa8e447a4a073b1902 (persistent read route). Latest source corroborates these decisions. Historical initial task head is not established.

## Preserve this teaching sequence
1. ceph-client: whole-cluster application overview.
2. ceph-client-step-2: application worker.
3. ceph-client-step-3: Linux write breakdown; cumulative explanatory cards stay revealed.
4. ceph-client-object-explorer: manual offset slider and presets 1.5/6/9.5 MiB, synchronized math and ruler.
5. ceph-client-step-4: 6 MiB block offset -> object 1, 2 MiB within object, 4 KiB payload.
6. ceph-client-step-5: map lookup in fixed three-worker cluster, six OSDs dim then green on map receipt, selected primary remains visible; ~3.3-second illustrative sequence.
7. ceph-client-step-6: client directly sends write to example primary osd.0; local disk state, not distributed client ACK.
8. ceph-client-step-7: read back to MySQL; five persistent violet path segments from disk to application, moving packet overlays path, green stored object remains.
9. ceph-client-step-8: optional recap preserved, hidden in default sequence; explicit recap/deep link/profile can enable it, behavior still needs browser verification.

## Design and engineering decisions
- Follow the fixed full-stage, three-worker recording reference for Steps 6–8: two OSD/disk pairs per worker; compact MySQL/ext4/RBD stack; annotations in empty side areas, one bold bottom takeaway. Maintain component identities, no camera pan/zoom, no unsolicited playback toolbar, no fragments in this pinned architecture scene.
- Larger storage cards (156×44 OSD, 156×65 disk), dedicated stored-object row; modern consistent fonts, clear labels and ports. No overlap or ambiguous connector routing.
- Keep relevant operational routes visible independently of packet loops, especially the whole purple read path. Animate real movement and state changes; stop offstage; preserve reduced-motion fallback and navigation.
- Monitor supplies maps/authentication; the client caches maps and resolves object -> PG -> acting primary locally. No per-write mandatory map request. Green OSDs are illustrative availability, not replicas or health proof. osd.0 is a predetermined example; read assumes cache miss. Primary local write is distinct from replicated completion and ACK on Slide 05.
- Preserve all seven top-level slides, separate acting-set [2,4,6] lesson and all other agents' work. Never start over or roll back the entire deck.

## Ownership and coordination
- Proposed Agent 2 scope: Slide 04 markup, scoped styles, and its CephClientFlow controller in drafts/ceph-beginner-deck.html. This is historical scope, not exclusive ownership authorization.
- Read Agent 1 and Agent 3 handovers: Agent 1 identifies Ceph as candidate with scope unresolved; Agent 3 identifies Slide 05 acting-set and QA as candidate. Both touch the same HTML file. Until owner/coordinator settles ownership, Agent 2 is read-only on implementation. Recommend a single editor of the shared HTML at any one time, with other agents reviewing/test reporting; if parallel changes are required, use scoped separate branches/worktrees and explicit integration review. Never edit shared preview checkout or create competing modifications to shared CSS/JS/builder/catalog.
- Only Agent 2's handover updated by this recovery. No other lane's handover, shared knowledge, implementation branch, or main modified. No integration coordinator or merge approval established.

## Tests and unfinished work
- Fresh recovery source checks: verified branch head/blob, seven top-level sections, nine architecture scene IDs, sticky-reveal condition, math marker, optional recap flag, 3300ms lookup, enlarged disk dimensions and five persistent read-route segments. Parsed all 13 nonempty inline scripts using new Function without syntax errors. This is parse/source verification, not runtime execution.
- Existing browser suite: qa/ceph-pixel-browser.mjs (blob 294b545d3ba747e902c52b6ad490d023a4e99ac3). It still asserts four old [data-lookup-osd] candidates and older lookup selectors; compare with new six-OSD vr scene and optional recap before running or updating tests. Do not silently remove regression coverage.
- Pending: actual Chromium/Playwright tests and screenshot inspection at current head, including full path persistence, packet motion/endpoints, stored-object/capacity fit, map completion and primary selection, manual slider, sticky explanations across loops, reduced motion, scroll and keyboard navigation, recap profiles, responsive scaling and interactions with Slide 05. No live browser QA, CI pass, or final owner approval verified in this recovery.
- Next: reconcile ownership with other agents, then test current implementation before making any further scoped changes. Record actual test commands/results, exact implementation commits, and remaining problems after every task.

## Preview and publication
- Local: http://localhost:8082/drafts/ceph-beginner-deck.html#/slide-ceph-architecture (shared checkout ~/longhorn-preview); read step: http://localhost:8082/drafts/ceph-beginner-deck.html#/ceph-client-step-7.
- Local auto-sync installer was previously supplied; server, installation and live browser rendering are unverified. Existing changes already in preview branch; no new integration or merge performed. Never merge into main without explicit owner approval.


## Resume checkpoint — 2026-12-11, 22:17 Europe/Rome
- Owner requested resuming Agent 2 and continuing the previous state, not restarting. Re-read all eight shared instruction/workflow files, this handover, Agent 1/3 handovers, and target-branch AGENTS.md additions (blob e62d5f7fbd3aa75ac31c29ddaeff3e7f9c49e5c1).
- Fresh GitHub check: shared implementation head remains fe794628a7f9b173df4002fa8e447a4a073b1902; deck blob a3957462342b46e5f64594d1265d0bafec117f86; QA blob 294b545d3ba747e902c52b6ad490d023a4e99ac3. All seven section IDs retained. Fresh parse check of 13 nonempty inline scripts using new Function: 13/13 passed (syntax only).
- Confirmed current step 6 markup uses data-vr-scene="lookup", current controller defines lookup period 3300 ms and current read sequence has five violet transfers. Persistent-read-route stylesheet present. Default navigation filters ceph-client-step-8 unless recap=1 or direct recap hash. These are source observations, not visual/behavior tests.
- QA source mismatch confirmed: qa/ceph-pixel-browser.mjs asserts four legacy [data-lookup-osd] candidates, legacy lookup beat and stored selectors, and iterates step 9 in the default sequence. Update assertions to the active VR markup, check six illustrative candidates and separately test recap opt-in; preserve equivalent regression coverage. No QA file edited because Agent 3 also identifies it as candidate scope.
- Current head query: zero PR-triggered workflow runs, zero push-triggered workflow runs and zero combined status entries returned. CI not verified. Attempted read-only git ls-remote in available container: failed DNS resolution of github.com; no checkout or browser test possible via that path. Chromium executable exists but repository was not mounted. Owner's Mac server and preview rendering unverified.
- Ownership remains unresolved: Agent 1 and Agent 3 handovers both identify the same HTML as candidate scope. Resume instruction restores Agent 2's historical Slide 04 task but does not establish exclusive editing ownership or integration coordinator. Continue read-only validation until coordinated; do not edit shared deck/QA or reset another agent's branch. No implementation commit or integration in this session; no merge to main.
- Next: run actual browser QA on exact existing commit, reconcile stale selectors without losing checks, and scope any necessary Slide 04 patch after ownership is agreed. Preview remains http://localhost:8082/drafts/ceph-beginner-deck.html#/slide-ceph-architecture and read step http://localhost:8082/drafts/ceph-beginner-deck.html#/ceph-client-step-7 (requires running local server on shared checkout). No slides deleted.
