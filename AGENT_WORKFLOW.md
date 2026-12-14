# Presentation development workflow
Status: owner-approved simplified two-mode workflow, 2026-12-11. One sequential conversation is the default. Parallel lanes are optional; no exclusive topic assignment is assumed.

## Agent lanes
- Agent 1, Agent 2, Agent 3 each own an independent task lane, not a mandatory sequential role. Every agent follows the same educator, engineering, design and QA standards.
- On entry, identify your lane and read its handover plus the seven root knowledge files. If continuing an existing task, retain its existing branch and work. Never start from main merely because a conversation is new.
- Each task has one editing owner for the affected files. Assign disjoint files/topics when agents run in parallel. If two agents need the same HTML, CSS, JS, catalog or builder file, one edits and the other reviews or proposes a patch. Do not have both write it.
- For parallel or risky cross-topic work, use a unique branch such as agent/1/<topic>-<task> from the latest appropriate integration branch (or relevant topic branch if it contains unmerged work). If working locally, use separate Git worktrees. Never switch or reset another agent's checkout. Existing review branches remain intact.

## Shared preview and integration
- Shared preview: review/longhorn-intro-18-slides, served at http://localhost:8082/ from ~/longhorn-preview. Do not edit the auto-synced checkout.
- Development mode: the owner authorizes direct scoped sequential commits to the shared preview branch. Inspect current head and affected files, perform lightweight source and relevant scene checks, use a non-force ref update with expected head when supported, and record commit/test/preview details. No repeated PR, approval, or full browser matrix for ordinary iterations.
- Parallel/risky work: use isolated branches and scoped integration review. Changes on these branches are not automatically visible in preview; coordinate a single editor and verify current head, diff, tests and conflicts before authorized integration. Never merge unrelated historical changes.
- Release mode: explicitly run the full retained QA at lesson completion or on request, and on a publication candidate. Use an opt-in QA snapshot or release PR; record exact candidate, results and screenshot inspection. See START_HERE.md for trigger details. No requirement to wait for full QA before ordinary preview review.
- Publishing to main always requires separate explicit owner approval after release validation. Never force-push, blindly reset or silently resolve conflicts. Documentation branch stays independent.

## Durable handovers
Each lane owns one file on review/project-knowledge-system:
- handover/agent-1.md
- handover/agent-2.md
- handover/agent-3.md

Update only your lane's file when starting/resuming a task and when finishing or blocking. Preserve prior useful notes or link the exact implementation commit. Include: task, branch, starting head, owned files, exact implementation commit, changes, decisions, test evidence, unverified issues, preview location, next action, integration/owner approval status. Never include secrets or private transcript material. For concurrent changes to the documentation branch, re-read current state and retry safely if Git rejects a write; never force-push. Shared design rules change only when the owner approves or delegates a scoped documentation update.

## New chat recovery
Start a new chat in the same project and say "Resume Agent N. Read the shared knowledge and handover/agent-N.md, inspect the latest implementation branch, then continue the task." If a lane is unassigned, report that rather than inventing a task. If the handover is stale, reconcile it against the actual commit and source first.

## Status vocabulary
Unassigned; in progress; source checked; browser tested; ready for preview; integrated into preview; owner approved; published; blocked. Do not claim a later status without evidence. Source checks are not browser QA. Automatic preview is not an approval or a merge system.
