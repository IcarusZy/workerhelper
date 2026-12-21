---
name: exec-plan
description: Execute plan.md or implement small, located changes within the WorkerHelper workflow. Load when worker-lookup, plan, or design suggests entering the coding phase.
---

# Exec Plan

Execute `plan.md`, or directly implement code modifications for small, clear tasks.

## Check write scope first

- For verification alone use `worker-verify` **Check only**. For review alone report findings. Both stop without edits, plan updates or sync.
- For **project note maintenance alone**, follow **Project notes** in the `worker-lookup` skill's `references/reuse.md`. Create or edit only the explicitly requested entries in `docs/workerhelper/references.md` or `docs/workerhelper/constraints.md`. Leave every other file untouched, including progress records, plans and issue logs. Skip `worker-sync` even if lookup confirmed missing routes. Verify the entries and diff with read-only checks, report changes or gaps inline and stop here.
- For implementation, including requests that also ask for project notes, follow the workflow below.

## Core Principles

- Prioritize making the minimal correct change.
- When a plan exists, follow the plan; for small tasks without a plan, form a brief internal execution note first, and briefly describe it to the user if necessary.
- Continue independent work. Record non-blocking uncertainties as assumptions. Keep decisions affecting acceptance or risk open until resolved.
- Sub-agents must be used for all plan-based execution; even when tasks must be executed serially with no parallelizable groups, delegate implementation to sub-agents whenever the plan involves extensive code changes. The main thread must not implement code directly for plan-based execution — it only divides, dispatches, reviews, and integrates.
- The main thread is responsible for sub-agent task division, integration, final judgment, and user delivery.
- After implementation is complete, a task review must be performed to prioritize finding omissions, regression risks, and verification gaps.
- For anything other than small, localized, low-risk changes, a dedicated review sub-agent must be launched after completing medium-to-large changes; the main thread is responsible for reviewing the audit conclusions and handling confirmed issues.
- **Verification gate** — The main thread runs the required checks on the integrated changes and reads fresh output before claiming success. For manual checks, require direct observations. Memory, past reports and sub-agent summaries cannot establish completion.

## Workflow

1. Read context.
    - On resume, keep the reconciled scope, task IDs and ownership boundaries from `worker-handoff`. Compare saved status with actual changes. Continue the first unfinished, unblocked item in scope.
    - In the matched task directory read the available `design.md`, `plan.md`, latest `plan-fix{n}.md`, `unresolved-issues.md` and `verification.md`.
    - `plan-fix{n}.md` is determined as latest by the highest number; before execution, check unfinished items in `plan.md` and all `plan-fix*.md` — actual execution follows the latest fix plan and unclosed issues.
    - For an authorized fix after `worker-debug` establishes the root cause, use its evidence, divergence point, fix direction and affected files as the execution note.
2. Identify the tasks, dependencies and checks in scope. If only implementation checks remain, go to step 5. Otherwise apply **Before changing behavior** below, including for small edits and fixes.
3. Before editing or delegating changes, use `worker-verify` **Baseline** for the risks at hand. Reuse applicable reproduction evidence. On resume, preserve the original comparison point.
4. Follow **Sub-agent Execution Rules** below. Preserve local style and avoid unrelated refactoring. For new behavior prefer a test of the contract first. For corrections follow the regression steps below.
5. Use `worker-verify` **Verify** after integration. Repeat comparable checks under the same conditions and verify each affected scenario and protection. For a new scaffold retain the `worker-greenfield` install, startup and smoke checks.
6. Decide completion by scenario. A passing build alone cannot verify business behavior.
    - Leave affected work open for failed, partial or unavailable acceptance checks. Give the reason, available evidence and next check. Report unrelated pre-existing failures separately, without claiming the full suite passes. If attribution is uncertain, say so.
    - At each completion or blocker, even before verification, update the corresponding task in the existing writable plan or fix plan. Keep small results inline. Link to the task's `verification.md` only when retained under `worker-verify`.
7. Review the actual diff and evidence against the requirements and plan. For in-scope omissions or regressions, follow **Corrections** and recheck affected scenarios. Track remaining issues under **Fix Plan Rules**.
8. For an initial scaffold, leave mapping to `worker-greenfield` after its gate passes. Otherwise assess `worker-sync` for changed or confirmed missing entries, core locations and critical tests, including unchanged paths from lookup. For `yes` or `uncertain`, load it to check the relevant entries. For `no`, explain why.

## Before changing behavior

- Use the approved scenarios and their IDs (`S1`, `S2`, …). For older records or direct work, use the applicable requirement or short case description. Identify the expected change, what must stay true and how to check both. No document migration is needed.
- Reuse relevant `References` and `Constraints` from lookup. If a rule or example needs checking, use `references/reuse.md` relative to the `worker-lookup` skill, filling only gaps such as those discovered after diagnosis. Verify candidate scope and side effects before reuse. With no reliable example, say so and follow the confirmed contract.
- Compare the intended outcome with actual callers, guards and downstream effects. Existing behavior alone cannot settle a business rule. If evidence reveals an unresolved choice affecting acceptance or risk, pause affected edits even for a one-line fix. Explain the impact, ask for the decision with a recommendation and use `design` if broader clarification is needed.

## Corrections

- For a user correction, review finding or failed check, confirm the affected case and scope. Use `worker-debug` for unexplained failures before repair. Prefer a verified existing API that preserves the required behavior and avoids unwanted effects. For example, a preview can reuse a render function while skipping the send step.
- Within scope, reuse or add a focused regression test. Observe it fail for the intended reason before the fix, then pass afterward. Recheck protected cases. If that sequence is unsafe or unavailable, record what was actually observed and the remaining gap.
- Keep a one-off exception local. For a recurring problem with a confirmed rule, suggest a check that flags only new violations, with an example of what should still pass. Assess legacy cleanup, shared API changes and new dependencies separately. Do not introduce these changes or enforce a new rule without authorization.
- Update `constraints.md` or `references.md` only on explicit request under **Project notes** in `worker-lookup`'s `references/reuse.md`. Keep the route map limited to locations.

## Sub-agent Execution Rules

First, determine whether sub-agents are required:

- Sub-agents are required for all plan-based execution, regardless of whether tasks can be parallelized. Even when all tasks must run serially (e.g., shared files, sequential dependencies), implementation must be delegated to sub-agents — the main thread only divides, dispatches, reviews results, and integrates.
- Sub-agents are strongly preferred for complex or extensive code changes even without a formal `plan.md`.
- Sub-agents may be skipped only for small, localized, single-file, low-risk tasks without a plan.

Then determine grouping and execution order based on task relatedness:

- Strongly related tasks should be combined for the same sub-agent to avoid context fragmentation; when combined tasks must run serially due to file conflicts or dependencies, the sub-agent executes them sequentially in the correct order.
- Weakly related tasks can be combined by file scope, feature chain, or verification entry point to reduce the number of sub-agents and integration cost.
- Complex tasks with no direct relation and independently verifiable should be prioritized for splitting to different sub-agents for parallel execution.
- Tasks with conflict risk must not edit the same file in parallel; assign them to a single sub-agent for serial execution, and the main thread reviews the diff afterward.
- Exploration, implementation, test supplementation, and review can be split, but implementation and testing of the same behavior chain should usually be combined unless test boundaries are completely independent.

Give each sub-agent the relevant task and scenario IDs, inputs, permitted files, exclusions, constraints, reuse limits, expected output, baseline evidence and checks. Delegate only exploration, scoped edits, tests, verification or review. The main thread reviews results, resolves integration conflicts, runs final verification and delivers the outcome.

## Small Task Execution Note

Keep only relevant details in context. A single line is enough for a mechanical edit.

```md
# Brief Execution Note

- Scope and scenario: <files, expected change, behavior to preserve>
- Constraints and references: <evidence, reuse limits, open choices>
- Verification: <baseline if relevant, check, observed outcome or gap and next step>
- Need worker-sync: yes / no / uncertain
```

## Task Review

A review must be conducted after implementation and verification. The review has two stages: spec/plan compliance first, then code quality.

### Stage 1: Spec Compliance Review

Must be completed before Stage 2. Do not review code quality until spec compliance is confirmed.

1. Requirement coverage: Match each applicable scenario in the plan or note to the diff and fresh evidence. Explain open items.
2. Behavioral risks: Check preserved behavior, rejected actions, excluded side effects, compatibility and failure handling.
3. Route map impact: Check changed and confirmed missing routes, including unchanged paths found by a targeted scan.

### Stage 2: Code Quality Review

Only proceed after Stage 1 passes.

4. Code scope: Whether unrelated files were modified, whether opportunistic refactoring occurred, whether the user's existing unrelated changes were touched.
5. Verification adequacy: Check fresh evidence against the risks. Flag missing assertions, unexplained failure changes or gaps in regression coverage.

### Review Sub-Agent

For anything other than small, localized, low-risk changes, a dedicated review sub-agent must be launched after completing medium-to-large changes. The review sub-agent:
- Performs both Stage 1 and Stage 2 reviews.
- Is only responsible for discovering issues and risks, not for directly modifying files.
- Must be given context: task list, actual diff, verification output, design/plan docs.
- The main thread reviews the findings, coordinates in-scope corrections under the execution rules, verifies again and records remaining risks in the summary or fix plan.

### Review Red Flags

- Starting code quality review before spec compliance is confirmed.
- Skipping review because "the changes are simple."
- Trusting sub-agent self-reports of verification without reading fresh output.
- Accepting review conclusions without the main thread reviewing them.
- Proceeding to completion with unresolved Critical or Important review findings.

## Scope Escalation

When it is discovered during execution that the change scope significantly exceeds expectations (e.g., involving new modules, new architecture, cross-file behavior changes):

1. Pause current execution.
2. Explain the escalation reason to the user: originally expected impact scope vs. actually discovered impact scope.
3. Recommend loading the `design` skill first to confirm the solution, then loading the `plan` skill to generate `plan.md` before continuing.

Minor adjustments within confirmed behavior and risk boundaries can proceed with a brief explanation.

## Fix Plan Rules

- Only generate `plan-fix{n}.md` when a `plan.md` exists and plan omissions, unmet acceptance criteria, clear regression risks or test gaps require separate tracking.
- Give each fix a stable ID such as `F1`. Link it to the original task (`T1`) and scenario (`S1` or the original wording). Identify the gap, behavior to preserve and required recheck. Record results against the same IDs.
- For a clear, authorized small fix without a plan, correct it directly and explain in the summary.
- Fix limit defaults to 3 rounds. The user can override the default by "relaxing the fix limit" or specifying a specific number. When a task directory exists, it must be recorded in `unresolved-issues.md`; for small tasks without a task directory, record in the summary.

## Completion Checklist

Before completion, confirm:

- Tasks in the plan or execution note are completed, or incomplete reasons are clearly listed.
- Update status in the existing writable plan or fix plan where applicable.
- Sub-agent usage has been determined based on complexity, task grouping based on relatedness is complete, and all sub-agent results have been reviewed.
- Task review is complete: Stage 1 (spec compliance) passed, then Stage 2 (code quality) passed. For medium-to-large changes, a dedicated review sub-agent has been launched and its conclusions reviewed.
- **Verification gate passed** for each item claimed complete.
- Issues found in review have been fixed or recorded.
- Whether worker-sync is needed for this change has been determined; if `yes` or `uncertain`, `worker-sync` has been loaded to complete the sync check.
- If worker-sync was executed, the final summary must include the actual sync results and modified route map files; if unable to complete, explain the failure reason or unconfirmed content.
- No unrelated files were modified, and the user's existing changes were not reverted.

## Output Format

Use only relevant fields. For small changes summarize the outcome, checks and any gaps briefly. Keep scenario IDs with results and flag any work left open.

```md
# Execution Summary

## Result
- Complete / Partially complete / Not complete

## Changed Files
- `path/to/file`: modification description

## Verification
- Task and scenario: <IDs or short case, expected outcome>
- Check and evidence: <command or observation, tested version or local state>
- Comparison: <baseline and changes, or why attribution is unknown>
- Result: <actual outcome, passed / failed / partial / not run, reason and next check for gaps>
- Verification gate: passed (fresh output confirmed) / not passed / not applicable (reason)

## Execution Strategy
- Sub-agent usage: required for plan execution / not used (small task, no plan)
- Task grouping: none / ...

## Task Review
- Review stages: Stage 1 (spec compliance) completed / Stage 2 (code quality) completed
- Conclusion: passed / issues found and fixed / remaining issues
- Concerns: ...

## WorkerSync
- Need worker-sync: yes / no / uncertain
- Affected features: ...
- Sync result: not executed / updated / no update needed / partial / uncertain / failed (reason)
- Route map files: none / `docs/workerhelper/...`

## Remaining Issues
- None / ...
```

## Anti-Patterns

| Excuse | Reality |
|---|---|
| "This change is small, no need to verify" | Small changes cause big breakages. A typo in a config key, a wrong import path — all catchable by running verification. |
| "Tests pass" (from memory / last run) | Memory is unreliable. The verification gate requires fresh command output. Run the command. Read the output. Then claim. |
| "The sub-agent said tests passed" | Sub-agent self-reports are not verification. The main thread must read fresh test output directly. |
| "I'm confident the changes are correct" | Confidence is not evidence. Run the verification command and read the output. |
| "I'll skip the review sub-agent, this isn't that complex" | Medium-to-large changes always benefit from a second look. The review sub-agent catches omissions and regressions that the implementer is blind to after writing the code. |
| "The plan already had review built in" | Plan review (design-time) and code review (implementation-time) catch different classes of issues. Both are needed. |
| "I'll just refactor this one thing while I'm here" | Opportunistic refactoring risks introducing new bugs, expanding scope, and confusing review. Stick to the planned changes only. |
| "The regression test passed after the fix" | State whether the test also caught the original issue. A passing test alone cannot prove that. |
| "The worker-sync can wait" | Delayed worker-sync = stale route map = slower lookups for the next task. Do it now while context is fresh. |
