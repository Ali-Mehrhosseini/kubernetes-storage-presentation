# Three-agent collaboration workflow
Status: proposed operating procedure for the three existing slide-development chats. Owner assigns actual tasks; no topic assignment is assumed.

## Agent lanes
- Agent 1, Agent 2, Agent 3 each own an independent task lane, not a mandatory sequential role. Every agent follows the same educator, engineering, design and QA standards.
- On entry, identify your lane and read its handover plus the seven root knowledge files. If continuing an existing task, retain its existing branch and work. Never start from main merely because a conversation is new.
- Each task has one editing owner for the affected files. Assign disjoint files/topics when agents run in parallel. If two agents need the same HTML, CSS, JS, catalog or builder file, one edits and the other reviews or proposes a patch. Do not have both write it.
- For new implementation work, use a unique branch such as agent/1/<topic>-<task> from the latest appropriate integration branch (or relevant topic branch if it contains unmerged work). If working locally, use separate Git worktrees. Never switch or reset another agent's checkout. Existing review branches remain intact.

## Shared preview and integration
- The current shared Ceph/Longhorn preview branch is review/longhorn-intro-18-slides, served at http://localhost:8082/ from ~/longhorn-preview. Do not use this checkout for implementation editing once auto-sync is enabled.
- Changes on independent branches are not automatically visible in this checkout. Send the task branch, exact commit and diff to the integration coordinator for a scoped review. The owner can designate any of the three agents as coordinator; until then ask the owner before integration.
- Integrate approved task changes into the preview branch only after inspecting the current head, changed files, conflicts and actual tests. Prefer a scoped PR or other non-destructive integration method. No force pushes, blind resets or silent conflict resolution. Check that previously approved behavior still exists after integration.
- A task based on another topic branch may need its own preview branch or explicit integration plan. Do not merge unrelated historical changes merely to obtain one slide.
- Owner reviews locally. Publishing to main is a separate explicit decision; never auto-merge into main. Documentation branch is independent from implementation branches.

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
