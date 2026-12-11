# Start or resume a presentation-development conversation

This is the recovery entry point for the Kubernetes Storage Presentation project. GitHub is authoritative; never rely solely on previous chat memory or restart an existing deck from scratch.

## Before editing

1. Read [AGENTS.md](AGENTS.md), [PROJECT_STATE.md](PROJECT_STATE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [ANIMATION_RULES.md](ANIMATION_RULES.md), [TEACHING_RULES.md](TEACHING_RULES.md), [LESSONS_LEARNED.md](LESSONS_LEARNED.md), [SLIDE_REGISTRY.md](SLIDE_REGISTRY.md) and [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md).
2. Read [the QA and integration handover](handover/automated-visual-qa.md). If a specific agent lane is named, read its [Agent 1](handover/agent-1.md), [Agent 2](handover/agent-2.md) or [Agent 3](handover/agent-3.md) handover. Historical handovers are not current branch heads.
3. Verify current GitHub branch heads, relevant source and actual Actions results. Identify the requested task and current file ownership. Do not invent a task or claim exclusive ownership from an old handover.
4. Default to direct scoped commits to the current shared preview branch for sequential development. For parallel/risky changes, use a dedicated topic branch or retain the relevant unmerged branch. When working locally, use an independent worktree; never edit the auto-synced preview checkout. Preserve all existing slides, notes, examples and approved animation behavior unless the owner explicitly authorizes a change.

## Normal development cycle

**Development mode (default):** Owner describes a slide improvement → agent checks current source/head and implements a scoped edit → lightweight source/targeted scene checks → direct non-force preview commit → automatic local synchronization → durable handover. No per-edit PR, full matrix or repeated approval. Disclose unverified browser behavior.

**Release mode:** At lesson completion, an explicit QA request or proposed publication, run full configured browser QA and applicable topic-specific tests, inspect screenshots, fix failures and record the exact tested candidate. Publication to main requires separate explicit owner approval; never auto-merge.

The owner may use a single conversation for sequential tasks. Separate lanes are available only when needed; concurrent edits to the same file remain prohibited. The three historical Ceph lanes overlap in one HTML file, and exclusive lane assignments have not been settled. Do not overwrite another agent's handover. Use a task-specific handover if no agent number is specified.

## Current baseline to verify, not assume

- Preview: review/longhorn-intro-18-slides, last verified head 1918a9671bbc7263e5cfcd407dc4daef9cc866f9 (owner-approved workflow-only update; prior PR #30 merge c5e5a1f).
- Published main: last verified eb662096d531b61780f83650c6b50c879b76e231. No new main merge authorized.
- QA implementation b65b37d3896066beeb6e8910f31e56de355f21c5: all four suites passed both push run 48884936894 and PR run 48884945436. Preview merge tree is identical. Post-merge runs 48885625250 (4/4 suites) and 48885625192 (existing Longhorn test) both passed; inspect live results for newer commits.
- QA workflow: .github/workflows/review-visual-qa.yml. No routine shared-preview or agent/** push trigger. Full matrix runs on explicit review/qa-run/** snapshots, review/automated-visual-qa, release/** and main pushes, or PRs into preview/main; workflow_dispatch retained. Standalone Longhorn workflow no longer runs on preview pushes. Other legacy topic workflows retain their original scoped triggers. The full workflow must exist in the candidate branch.
- Local preview: ~/longhorn-preview, http://localhost:8082/. Owner previously verified the launchd server, 5-second clean/detached fast-forward sync, and injected browser reload script polling revision once per second. Verify http://localhost:8082/__preview_revision__ against current preview SHA; do not claim an actual reload without evidence. The preview is not a publication mechanism.

## Safety gate and remaining setup

- Repository rulesets were empty at last check. Do not require PRs or full status checks on the sequential preview branch; that would defeat the approved fast workflow. Optional preview protection should only prevent destructive history operations without blocking routine direct commits. Main is the publication boundary: explicit owner approval and passing release QA are mandatory by project policy. GitHub connector cannot write administrator rulesets. If configuring main protection later, avoid requiring unavailable checks before the workflow is present there. Do not silently merge workflow into main.
- All configured QA passing is not exhaustive visual certification: mobile portrait readability and all-state screenshot review remain outstanding. Keep relevant tests enabled.
- New-chat continuity is tested only by a real new conversation recovering verified GitHub state independently. No implementation changes are needed for that test.

## Continuity acceptance test

In a fresh conversation inside the same project, give only this instruction:

> Resume my Kubernetes Storage Presentation project from GitHub. Read START_HERE.md on review/project-knowledge-system, follow its linked knowledge and handovers, verify the current preview and main branch heads and latest QA, and report the next safe task. Do not edit or merge anything during recovery.

A passing recovery identifies the correct current branch and commit, PR #30 integration status, actual QA results, local preview URL and verification limits, outstanding ruleset/ownership issues, and the no-main-merge rule. It must not ask the owner to repeat the previous slide designs or commands. Once recovered, the owner can request the next specific development task.

## Recovery acceptance result

PASS — 2026-12-11, owner-reported from a fresh project conversation. The repository restored instructions, teaching decisions, implementation state, integration history and latest QA without requiring the owner to explain the project again. Repeat this test when recovery rules change materially. This is a reported acceptance result, not a claim that the current chat independently executed another conversation.

## How the agent runs QA on demand (no user terminal commands)

Resolve the exact current candidate SHA and tree. Prefer GitHub workflow_dispatch when the workflow is registered on the default branch and the authorized tool supports dispatch. The full workflow is not yet on main, and the current connector has no dispatch action. Reliable alternative: create a unique review/qa-run/<candidate-short-sha>-<unique-suffix> branch from the candidate and, if necessary, push a marker commit with the identical tree and candidate as parent using a non-force expected-head ref update. That branch opts into the full matrix without changing the preview or main. Verify the run is for the expected candidate tree, record both SHAs if a marker was used, and inspect actual results. Existing review/automated-visual-qa can also opt in when safely fast-forwardable. Do not create a QA branch for routine edits. A release PR to main triggers release QA without authorizing merge. Existing topic-specific suites remain available; run applicable ones before publication.
