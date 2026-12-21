---
name: plan
description: Generate an execution plan based on a confirmed design or clear requirements. Suitable for scenarios after design.md is confirmed, or when clear requirements need to be broken down into a plan before implementation.
---

# Plan

Transform a confirmed design or clear requirements into an executable plan.

## Core Principles

- Only plan modifications within the confirmed scope.
- Task order must serve the minimal correct implementation.
- Each task should specify the files involved and verification method.
- Determine task relationships to help the execution phase decide on order, merging, or parallelism.
- Preserve settled choices and leave `design.md` unchanged.

## Workflow

1. Read the confirmed design or direct requirements, `worker-lookup` results and relevant code.
   - On resume, reuse the matched directory and check any existing plan, fix plans and unresolved issues against the reconciled scope. Preserve IDs, progress and blockers. Update only affected tasks when planning is requested. If the plan already covers the work, reuse it.
2. Use a design only after the user has confirmed the solution. For an unconfirmed design on a nontrivial task, obtain confirmation before generating `plan.md`. Clear direct requirements can stand alone.
   - Check any relevant `Constraints` and `References`. Resolve factual gaps from code. Keep inferences and open choices distinct from requirements. If a blocking choice remains, state the impact and ask the most important question first with options and a recommendation. Block only dependent work.
3. Identify the acceptance scenarios, including protected behavior and exceptional paths. Keep existing scenario IDs. For new multi-scenario plans without a design assign stable IDs (`S1`, `S2`, …) and briefly define each in the summary. A single case or older material can use its existing wording or section link without migration.
4. Break work into stable tasks (`T1`, `T2`, …) in dependency order. Link each relevant task to its scenarios and specify what to change, preserve and check. Carry over applicable reuse limits and side effects to avoid, citing the evidence. Ensure every in-scope scenario has a task and an observable check, including shared checks across tasks.
   - Plan risk-based checks for `worker-verify` before and after changes. Identify reusable reproductions, required conditions and alternatives if integration is unavailable. For fixes include a focused regression case. Leave execution and results to `exec-plan`.
5. Determine task relationships: dependencies, shared files, shared context, degree of independent verifiability, and potential conflict points.
6. Include `worker-sync` in the plan for changed locations or missing routes confirmed in code. An initial scaffold uses `worker-greenfield`'s map after its verification gate.
7. Write `plan.md` in the task directory when authorized. For read-only or lightweight requests give the plan inline.

## Task Relationships

When generating a plan, only determine the relationships between tasks; do not decide the executor or execution method.

- Strongly related: Sequential dependencies, modifications to the same core file, shared critical context, or requiring continuous judgment to maintain consistency.
- Weakly related: Related objectives but relatively clear file boundaries; can be handled independently after a certain task is completed.
- No direct relation: File and verification boundaries are independent; only final integration checks are needed.
- Conflict risk: Multiple tasks may modify the same file, same interface, same test entry, or same configuration.

Relationship determinations must serve the execution phase's task ordering, merged execution, and conflict avoidance; they must not introduce additional implementation scope.

## plan.md Concise Format

```md
# Execution Plan: {taskName}

## Summary
- ...

## Tasks
- [ ] T1: ...
  - Files: ...
  - Scenarios: S1, S2
  - Change: <goal, protected behavior and relevant reuse limits>
  - Verify: <test or manual action and expected result for each scenario>
  - Depends on: none / ...

## Verification
- Baseline and recheck: <relevant commands or observations, conditions>
- Manual or fallback checks: <what each can establish, remaining gaps>

## Task Relationships
- Strongly related: none / T1 + T2 (reason)
- Weakly related: none / ...
- Independent: none / ...
- Conflict risks: none / ...

## WorkerSync
- Need worker-sync: yes / no / uncertain
- Expected updates: ...

## Risks
- None / ...
```

## Output Requirements

- For a saved plan, use `plan.md` in the same task directory as `design.md`.
- If no task directory exists, default to `docs/workerhelper/yyyy-MM-dd-{taskName}/plan.md`.
- Only for a new task, use the current date and a short kebab-case name (stable English or pinyin for Chinese). On a name collision append `-2`, `-3`, etc. Resume in the existing directory even on another day.
- Keep task IDs consistent across relationships, fix plans and execution summaries. Carry scenario IDs and open checks into `exec-plan`.
- Continue to `exec-plan` only for authorized implementation. Stop after reporting the plan for planning-only requests.
