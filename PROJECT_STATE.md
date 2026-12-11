# Project state — agent handover
Snapshot: 2026-12-11. This file is a handover, not a substitute for checking current branch heads. Update after each completed task; use topic-specific handover files if agents work concurrently.

## Repository and workflow
- Authoritative presentation repository: Ali-Mehrhosseini/kubernetes-storage-presentation. Separate private kubernetes-storage-knowledge repository is out of scope.
- Published branch: main. Documentation proposal: review/project-knowledge-system (based on main commit eb662096d531b61780f83650c6b50c879b76e231).
- Active preview branch for the recent Ceph and Longhorn standalone drafts: review/longhorn-intro-18-slides. Do not assume it is merged or identical to main.
- Three agents may work concurrently. Before editing, identify target file and branch, check latest head, use separate topic branches/worktrees or explicit file ownership. Never force-push or overwrite another agent's uncommitted changes. Integration and publication require owner approval.
- Local preview: ~/longhorn-preview, http://localhost:8082/. Owner verified launchd services, 5-second fast-forward-only sync of the clean detached preview checkout, HTTP revision endpoint and injected browser reload script (1-second local polling). Actual post-merge revision/reload still needs confirmation. Do not edit the auto-synced checkout.
- Published site: https://ali-mehrhosseini.github.io/kubernetes-storage-presentation/

## Current Ceph draft
Verified on review/longhorn-intro-18-slides at this snapshot: drafts/ceph-beginner-deck.html, blob ddf2c5350979a7fd6e992940fb38615d00e7086e. Seven top-level sections and nine architecture scenes in source. Recap was hidden from the default sequence; preserve it for optional use.
- Step 3: sequential descriptions stay revealed across animation loops.
- Step 4: manual offset explorer, presets and live mathematical equations.
- Step 6: three-worker reference style, fast map request/response, dim-to-green available OSDs, selected primary remains visible.
- Step 7: primary-local write example; larger OSD/disk cards and dedicated stored-object row.
- Step 8: read response, persistent violet route throughout the step, moving packet overlays it.
- Slide 05: acting-set illustration, stationary architecture, copy and ACK states. Verify the actual rendered implementation before modifying.
- Latest read-route change reported in the development chat: fe794628a7f9b173df4002fa8e447a4a073b1902. The current source contains the persistent-read-route and fast-map styles. Do not infer visual approval or CI status from that.
- Configured Ceph browser QA passed on b65b37d before approved integration. Exhaustive visual acceptance and owner local review remain separate. Do not merge further slide changes automatically.

## Other work
See SLIDE_REGISTRY.md for verified file locations and topic branches. Branch existence does not imply ownership, readiness or active development. Inspect current status before editing.

## Handover protocol
At the start of every task read AGENTS.md, this file, DESIGN_SYSTEM.md, ANIMATION_RULES.md, TEACHING_RULES.md, LESSONS_LEARNED.md and SLIDE_REGISTRY.md from the documentation branch or their approved integrated location; then inspect the target branch and relevant source. If documents conflict with a newer explicit user decision, record the discrepancy and follow the newer scoped decision.
At completion record:
- Date, agent role, task/topic, branch and exact commit, files affected.
- User decisions and what must remain unchanged.
- Tests actually run (commands, results, screenshot evidence), failures and unverified items.
- Preview entry point, next action, integration/approval status.
Keep temporary logs in topic-specific files if necessary; do not overwrite concurrent handovers. Do not publish private conversation transcripts, credentials, personal information or private lab evidence in this repository.

## Agent coordination setup (2026-12-11)
[AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) defines independent editing lanes, shared preview integration and new-chat recovery. Three handover files exist under `handover/`. Actual task/branch assignments and coordinator are not yet recorded; the owner will activate each existing chat using its lane number. No existing implementation branch was changed. Automatic local preview installation is verified; current revision and automatic reload confirmation remain pending.

## Current QA and integration status (2026-12-11)
- See [handover/automated-visual-qa.md](handover/automated-visual-qa.md) for precise implementation history and test evidence. PR #30 was owner-approved and merged into preview at c5e5a1fb089c17308d8616ca711fdfeab9ef4cbf. Verified tree identical to b65b37d (4/4 push and PR suites passed). Main unchanged at eb662096d531b61780f83650c6b50c879b76e231.
- New review visual QA workflow is now present on preview. Post-merge runs 48885625250 and 48885625192 both passed. New-chat recovery acceptance test PASS, reported by owner on 2026-12-11. Branch protection remains pending. GitHub connector cannot create rulesets. No main integration authorized.

## Recovery entry point
- [START_HERE.md](START_HERE.md) is the concise recovery index and fresh-chat acceptance test. One conversation can perform sequential development; historical overlapping agent lanes remain available but no exclusive assignment is assumed. The owner reports a successful real fresh-chat recovery on 2026-12-11: repository instructions, teaching decisions, implementation state, integration history and latest QA recovered without repeating context.
- Post-merge QA verified: all four suites passed (run 48885625250). Existing Longhorn Step Rail QA passed (run 48885625192). GitHub ruleset list remains empty; local post-merge revision/reload not directly verified. No changes to implementation or main in this setup step.
