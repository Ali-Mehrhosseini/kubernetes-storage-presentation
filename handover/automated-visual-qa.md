# Step 5 — Automated visual QA handover

Date: 2026-12-11. Role: project-management QA infrastructure, not an assignment of Ceph slide editing ownership.
Status: workflow executed; regression failures; separate review branch; not ready for preview integration.

## Branch and scope
- Preview baseline: review/longhorn-intro-18-slides at fe794628a7f9b173df4002fa8e447a4a073b1902.
- Review branch: review/automated-visual-qa. Initial commit 63ae542eb6e8eaaea4bef115f856bcab56284737; current implementation commit 068af3f3b02432972a2ba1a08a17c250aa949671.
- GitHub comparison verifies only .github/workflows/review-visual-qa.yml (new) and qa/ceph-pixel-browser.mjs (updated) changed. No slide, existing workflow, connector unit, shared browser or Longhorn test was removed or modified. No merge to preview or main. Ownership of individual slide edits remains with the assigned lanes, and no agent handover was overwritten.
- Read all seven shared knowledge files, AGENT_WORKFLOW.md and target branch AGENTS.md additions. This QA work used isolated GitHub branch/ref operations (no shared Mac checkout edits).

## Decisions and implementation
- Trigger push on QA branch, existing shared preview branch and agent/**, PR to preview or main, or manual dispatch when available. Workflow is effective only on refs/events containing its definition; other historical review branches have not been opted in. Read-only token, branch/event concurrency cancellation, pinned Playwright 1.51.1 and separate Reveal 5.1.0/5.2.1 per original suite, screenshots on failure, 14-day artifacts. No auto-merge.
- Four independent jobs: connector unit tests, existing shared visual tests, refreshed pinned Ceph test, existing Longhorn step-rail browser tests. Split unit and shared visual jobs so a unit failure cannot suppress browser render.
- Update stale Ceph lookup assertions to six available OSDs, one selected primary, local map status; preserve manual RBD explorer, cumulative explanations, primary write and acting-set copy/ACK assertions. Add actual packet motion, five visible violet read paths over a loop, rendered read-scene label/icon bounds and path-vs-label samples, optional recap and keyboard tests, nonblank checks and screenshots at 1280x720, 1920x1080, 375x812. Keep direct-link regression as a failing assertion (record and proceed after a short bounded wait). This is scoped coverage, not comprehensive all-step, theme, reduced-motion or collision certification.

## Actual verification
- In-memory syntax parse of updated Ceph module body succeeded (imports stripped and top-level await wrapped; not browser QA). GitHub verified first workflow trigger and real runner execution.
- Initial run https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/actions/runs/48880131328 completed failure. Ceph and Longhorn dependency installation and QA syntax checks passed.
  - Ceph job 150319184937: existing direct Step 3 hash loaded the expected chapter but step dataset was 1 instead of 3 (line 25). No further animation pass claimed.
  - Shared job 150319184313: existing connectors-unit.mjs line 17 expected an empty packet for a 23-unit path, implementation returned an indefinite SVG payload. Test/implementation expectation needs reconciliation with approved continuous-stream policy. Shared rendering was skipped by original &&; split jobs in follow-up.
  - Longhorn job 150319184951: 30s waitForFunction timeout in go(11), lines 56 and 79. Existing test unchanged; distinguish outdated index from actual navigation defect before fixing.
- Follow-up run https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/actions/runs/48880443903 triggered on exact current commit. At last observation all four jobs started; connector test step failed; remaining results not yet verified. No screenshot visual inspection or final QA pass claimed.
- Next: inspect follow-up run logs and artifacts, triage stale tests vs implementation defects, preserve coverage and obtain owner/coordinator approval for scoped fixes and preview integration. Add broader per-scene/theme/reduced-motion checks before claiming full visual QA acceptance.

## Local preview status (owner terminal evidence)
- Existing preview at http://localhost:8082/drafts/ceph-beginner-deck.html and http://localhost:8082/drafts/longhorn-architecture-intro.html; ~/longhorn-preview detached at fe79462. User confirmed launchd sync interval 5 seconds, HTTP 200, revision endpoint returning full commit, injected live reload marker, server PID 42029 and sync exit 0. Server loopback only; Git fast-forward-only and clean/detached guard. Browser checks revision every 1s. Login restart and actual browser reload on a new preview commit remain untested. QA branch is deliberately not auto-synced into preview; it changes no slides.
- To inspect isolated QA branch locally without disturbing automatic preview, use a separate worktree from origin/review/automated-visual-qa and a distinct port, e.g. 8083. No new preview service created by this task.
- Step 6 continuity test, integration ownership and end-to-end live reload still pending.
