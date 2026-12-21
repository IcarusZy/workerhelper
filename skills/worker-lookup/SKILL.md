---
name: worker-lookup
description: Load first for all coding tasks including resumed work, code questions, reviews, verification, features, fixes and test failures. Reconcile handoffs before locating code. Locate target files, evaluate relevant examples by capability and route by intent.
---

# Route Lookup

Query the feature route map based on the user's current task to quickly identify which files should be read first.

## Core Principles

- The feature route map takes priority over full repository search.
- The route map answers “where should I start reading?” Assess the suitability of any reference implementation separately.
- Features or file assignments that cannot be confirmed are marked as `uncertain`.
- Code questions, comparisons, reviews, diagnostics and standalone verification stay read-only.
- Bug reports and test failures MUST route to `worker-debug` before fixes. When resuming, check that prior root-cause evidence still applies.

## Before locating code

- For handoff requests load `worker-handoff` first within this lookup. **Create** a handoff or **Inspect** status without inventory, then stop. For **Resume** (e.g. “继续昨天的订单任务”), identify the task and reconcile its scope, phase and current state even when only a plan survives. Stop here for discussion only or ambiguous tasks. Block only work affected by missing or conflicting evidence.
- For actionable resumed code work, use the reconciled scope and next stage as input to **this same lookup** below. Do not restart handoff when returning from it or infer permission from old notes.
- Decide write scope **before** initializing, including on resume. For read-only or unclear intent use existing maps and temporary scans only. Never persist observations or auto-sync on those paths. Skip inventory entirely for discussion without code lookup. A request to maintain project notes alone allows writes only to the requested notes.
- New project intent → `worker-init` for the greenfield branch. Explicit full inventory → `worker-init` even with a map. For a standalone inventory, finish there.

## Workflow

1. Read `docs/workerhelper/glossary.md` if present, then `docs/workerhelper/feature-routes.md` or `docs/workerhelper/feature-routes/`.
2. No map on a read-only path or for project notes alone → go to step 5 with `missing`. For a writable coding task without a map, load `worker-init` once for progressive initialization. If greenfield takes over, follow it. Otherwise use the resulting map or temporary findings here.
3. In single-file mode use the Module Index if present, else the module or feature headings. In directory mode use the existing `index.md` or `README.md`, then matched module files. For an absent or stale index or no match, check only plausible route files.
4. Match module name, feature, description, entry, core, tests and notes. Read inventory scope from the overview/index (`progressive`, `full`, or `unknown` if absent). Old maps need no migration.
5. Assess **this task's** coverage independently. A progressive map can be sufficient. A missing entry does not imply a missing feature.
   - `sufficient`: Can locate main entries and core code; test locations are recorded if they exist.
   - `partial`: Can locate some information, but key location information is missing or appears outdated.
   - `missing`: No usable route for the task.
6. Separate target location from reference selection. Keep scans temporary and skip generated files, installed dependencies, build outputs and caches.
   - For `partial` or `missing` coverage, reuse initial findings and scan only remaining gaps in related entry points, source, configuration, dependencies and tests. Retain verified location gaps for step 10. A miss on an existing map never requires re-init.
   - For behavior changes, questions about business rules or reuse, or project note maintenance, follow [Checking rules and examples](references/reuse.md) relative to this `SKILL.md`. Even with `sufficient` target coverage, a specific capability may need a targeted lookup. For fixes, let `worker-debug` establish the cause before selecting a solution.
7. Route by the **current request** first, including after a handoff.
   - Verification alone (e.g. “只复验 S2”, “重跑失败用例”) → `worker-verify` **Check only**. Report and stop even on failure. No repair, plan updates, saved report or sync.
   - Diagnose or fix a bug, crash, regression or test failure → `worker-debug`. Stay read-only unless repair is requested. Use diagnosis first if unsure whether a requested change is a fix.
   - Questions, risk analysis, review alone or unclear intent → read priority files and answer directly.
   - Maintain project notes alone → `exec-plan`'s project note path.
8. For authorized continuation, use the reconciled stage. Pending solution → `design`, confirmed solution needing a plan → `plan`, investigation → `worker-debug`, implementation including its remaining checks → `exec-plan`. Reuse valid prior diagnosis for an approved fix.
9. For new execution tasks, route small, clear, located, low-risk changes (including tests or local behavior changes) to `exec-plan`. For larger changes, broad refactors, unclear scope or choices needing confirmation, use `design`. For a planning request with clear requirements use `plan`.
10. Route map linkage:
    - Project note maintenance alone → no sync. Keep all writes within the requested notes.
    - After implementation check `worker-sync` for changed or confirmed missing entries, core locations or critical test locations. A path verified in current code can fill a gap even if the path did not change. Never store unverified scan guesses.
    - For tasks like typos, formatting, pure documentation, or dependency upgrades that do not produce usable feature location entries, `worker-sync` can be determined as `no`, but the reason must be explained.

## Internal Decision Checklist

After lookup is complete, the model should internally clarify the following judgments to determine next steps:

- Matched related modules / features and their sources (route map / temporary scan / uncertain)
- Files that should be read first and the reasons
- Potentially relevant files or files that may need modification, with source markers
- Route map coverage status: `sufficient` / `partial` / `missing`
- Task intent: `analysis` / `verification` / `execution` / `bug-fix`
- Task type (for execution and bug-fix tasks): `feature-change` / `bug-fix` / `refactor` / `small-edit` / `uncertain`
- Whether functional changes are involved (execution intent only): `yes` / `no` / `uncertain`
- Recommended next skill: `none` / `design` / `plan` / `worker-debug` / `worker-verify` / `exec-plan`

Do not expand scanning scope for the sake of completeness.

## Standard Output Format

Keep findings in context by default. Use this outline when sharing structured results with later skills. Omit unused fields, including `References` and `Constraints`. No separate report or file is required.

```md
# Route Lookup Result

## Matched Modules
- Module name (source: route-map / scan / uncertain): match reason

## Matched Features
- Feature name (source: route-map / scan / uncertain): match reason

## Priority Files
- `path/to/file` (source: route-map / scan / uncertain): reason for priority reading

## Potential Relevant Or Change Files
- `path/to/file` (source: route-map / scan / uncertain): relevance or potential modification reason

## Coverage
- Inventory: progressive / full / unknown
- Status: sufficient / partial / missing
- Temporary scan used: yes / no
- Confirmed missing locations: none / ...

## References
- Capability, source and evidence, reusable scope, parts to avoid, unresolved gaps

## Constraints
- Rule or behavior, status, scope, source, open decisions

## Task Classification
- Intent: analysis / verification / execution / bug-fix
- Task type: feature-change / bug-fix / refactor / small-edit / uncertain
- Functional change (execution only): yes / no / uncertain
- Need worker-sync: yes / no / uncertain

## Resolved Next Step
→ {action}  (one of: Load `worker-debug` / Load `worker-verify` / Load `design` / Load `plan` / Load `exec-plan` / Answer directly)
```

## Anti-Patterns

| Excuse | Reality |
|---|---|
| "I can find this without the route map" | Route map gives you the exact entry points, skipping needless full-repo search. It's faster and more precise. |
| "This task is too simple for worker-lookup" | Even a single-file edit benefits from knowing which file is the entry point vs. which are downstream dependencies. |
| "The route map might be outdated, so I'll search directly" | Use the map first. If stale, mark coverage `partial` and scan related paths. |
| "I already know the codebase well" | Route maps persist across sessions. They help the next agent (or future you) jump to the right file immediately. |
| "The target is located, so I can copy its neighbor" | Trace the candidate's effects and tests for the specific capability before reuse. |
| "No matching route, so I should map everything" | Follow the specific feature and its necessary dependencies. Leave unrelated modules for their own tasks. |
