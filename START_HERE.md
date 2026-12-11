# Start or resume a presentation-development conversation

This is the recovery entry point for the Kubernetes Storage Presentation project. GitHub is authoritative; never rely solely on previous chat memory or restart an existing deck from scratch.

## Before editing

1. Read [AGENTS.md](AGENTS.md), [PROJECT_STATE.md](PROJECT_STATE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [ANIMATION_RULES.md](ANIMATION_RULES.md), [TEACHING_RULES.md](TEACHING_RULES.md), [LESSONS_LEARNED.md](LESSONS_LEARNED.md), [SLIDE_REGISTRY.md](SLIDE_REGISTRY.md) and [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md).
2. Read [the QA and integration handover](handover/automated-visual-qa.md). If a specific agent lane is named, read its [Agent 1](handover/agent-1.md), [Agent 2](handover/agent-2.md) or [Agent 3](handover/agent-3.md) handover. Historical handovers are not current branch heads.
3. Verify current GitHub branch heads, relevant source and actual Actions results. Identify the requested task and current file ownership. Do not invent a task or claim exclusive ownership from an old handover.
4. Work on a dedicated topic branch (or retain the relevant unmerged branch). When working locally, use an independent worktree; never edit the auto-synced preview checkout. Keep all existing slides, notes, examples and approved animation behavior unless the owner explicitly authorizes a change.

## Normal development cycle

Owner describes a slide improvement → agent scopes and implements it → source and browser QA → actual rendered screenshot review → scoped PR to the preview branch → explicit owner integration approval → verify post-merge tests and local preview → durable handover. Publishing to main always requires separate explicit approval.

The owner may use a single conversation for sequential tasks. Separate lanes are available only when needed; concurrent edits to the same file remain prohibited. The three historical Ceph lanes overlap in one HTML file, and exclusive lane assignments have not been settled. Do not overwrite another agent's handover. Use a task-specific handover if no agent number is specified.

## Current baseline to verify, not assume

- Preview: review/longhorn-intro-18-slides, last verified merge commit c5e5a1fb089c17308d8616ca711fdfeab9ef4cbf (PR #30, explicitly approved for preview only).
- Published main: last verified eb662096d531b61780f83650c6b50c879b76e231. No new main merge authorized.
- QA implementation b65b37d3896066beeb6e8910f31e56de355f21c5: all four suites passed both push run 48884936894 and PR run 48884945436. Preview merge tree is identical. Post-merge runs 48885625250 (4/4 suites) and 48885625192 (existing Longhorn test) both passed; inspect live results for newer commits.
- New QA workflow: .github/workflows/review-visual-qa.yml. Push triggers on the preview, QA review and agent/** branches containing its definition. PR triggers target preview/main. A branch without the workflow definition does not automatically gain it; other review branches should use a scoped PR or equivalent verified QA path.
- Local preview: ~/longhorn-preview, http://localhost:8082/. Owner previously verified the launchd server, 5-second clean/detached fast-forward sync, and injected browser reload script polling revision once per second. Verify http://localhost:8082/__preview_revision__ against current preview SHA; do not claim an actual reload without evidence. The preview is not a publication mechanism.

## Safety gate and remaining setup

- Repository rulesets were empty at last check. Intended preview protection: require PR, the four QA job checks (QA / connectors, QA / shared, QA / ceph, QA / longhorn), block force pushes and deletion. Keep owner approval mandatory. GitHub connector cannot write administrator rulesets. Configure using an authorized administrator interface; verify applicability and avoid requiring unavailable checks on main before the workflow is present there. Do not silently merge workflow into main.
- All configured QA passing is not exhaustive visual certification: mobile portrait readability and all-state screenshot review remain outstanding. Keep relevant tests enabled.
- New-chat continuity is tested only by a real new conversation recovering verified GitHub state independently. No implementation changes are needed for that test.

## Continuity acceptance test

In a fresh conversation inside the same project, give only this instruction:

> Resume my Kubernetes Storage Presentation project from GitHub. Read START_HERE.md on review/project-knowledge-system, follow its linked knowledge and handovers, verify the current preview and main branch heads and latest QA, and report the next safe task. Do not edit or merge anything during recovery.

A passing recovery identifies the correct current branch and commit, PR #30 integration status, actual QA results, local preview URL and verification limits, outstanding ruleset/ownership issues, and the no-main-merge rule. It must not ask the owner to repeat the previous slide designs or commands. Once recovered, the owner can request the next specific development task.

## Recovery acceptance result

PASS — 2026-12-11, owner-reported from a fresh project conversation. The repository restored instructions, teaching decisions, implementation state, integration history and latest QA without requiring the owner to explain the project again. Repeat this test when recovery rules change materially. This is a reported acceptance result, not a claim that the current chat independently executed another conversation.
