---
name: design
description: Requirement clarification, scope confirmation, and solution design. Suitable for unclear requirements, medium-to-large tasks, or scenarios where a solution needs to be confirmed first.
---

# Design

Transform requirements into a clear design solution without generating an execution plan.

Use the user's language. Keep task breakdowns and checklists in `plan`.

## Trace impact before asking

1. Use `worker-lookup` results, loading that skill first if needed. Retain file location sources (`route-map` / `scan` / `uncertain`). On resume, reuse the task directory and reconciled decisions from `worker-handoff`. Reopen agreements only for changed requirements or conflicting evidence.
2. Read the nearest existing flow and tests. Follow relevant callers, permission and state checks, writes, events and downstream consumers to observable effects. Check what happens on denial, failure or retry where relevant. Stop at the affected boundaries and flag anything inaccessible.
3. Reuse applicable `References` and `Constraints` from lookup. For gaps revealed by the trace or by `worker-debug` after diagnosis, apply only the missing checks from `references/reuse.md` in `worker-lookup`. Keep the capability, evidence, conditions and excluded side effects with each reuse decision.

Separate evidence by what it establishes. A route locates files. Code and tests describe current behavior, which alone cannot establish the intended rule.

| Status | Record |
| --- | --- |
| Confirmed | Required outcome or constraint and its source, such as the user's decision or an applicable contract |
| Current behavior | Observed effect and supporting path, symbol or test |
| Inferred | Tentative explanation or recommendation and its basis |
| Open | Unresolved choice or evidence gap and the outcome it affects |

## Clarify only consequential choices

Resolve facts from accessible sources first. Compare the requested change with the trace. Ask only when remaining alternatives change acceptance, scope or risk. Cite the concrete impact, give 2–3 viable options when useful, explain the trade-off and recommend one. Allow another answer. Keep non-blocking uncertainties in Assumptions. Never silently settle a business conflict by copying a precedent or treating a proposal as approved.

For example, if the existing export also emails subscribers, ask whether the new export should notify them or only download the file. Recommend download alone to avoid unintended messages. Skip the question when the requested behavior is already clear.

- **Tier A — clear scope.** If no choice remains, proceed directly to the design. Otherwise ask the highest-impact question first and reassess after each answer.
- **Tier B — unclear scope (Grilling Protocol).** Group independent blocking choices in numbered rounds. Defer dependent questions until their prerequisites are settled. Recheck the affected paths as answers narrow the scope. Summarize the settled direction and obtain confirmation before writing the design.

## Define acceptance

Describe what changes and what must stay true, including effects that must never occur. Cover relevant success, rejection and exceptional paths. For multiple scenarios assign stable IDs (`S1`, `S2`, …), retain them across revisions and give new scenarios fresh IDs. A single case can use a short description.

For complex transitions use a table like this in place of duplicate prose. Include forbidden transitions and which effects are still allowed on rejection. Mark undecided outcomes open.

| Scenario | Starting state and actor | Action and guard | Resulting state or error | Required and prohibited effects |
| --- | --- | --- | --- | --- |
| S1 | … | … | … | … |

## design.md Concise Format

Omit inapplicable sections.

```md
# Design: {taskName}

## Goal
- ...

## Scope
- In: ...
- Out: ...

## Assumptions
- None / ...

## Decisions
- <confirmed choice, source, reason and what it supersedes, when relevant>

## Open Questions
- <remaining choice or gap and affected scenarios>

## Current Behavior
- <effect and code or test evidence>

## Proposed Behavior
- <changes and behaviors to preserve>

## Implementation Direction
- <approach, applicable constraints, what can be reused and what to avoid, with reasons>

## Affected Files
- `path/to/file` (source: route-map / scan / uncertain): impact description

## Risks
- None / ...

## Test Strategy
- ...

## WorkerHelper Impact
- Need worker-sync: yes / no / uncertain
- Affected routes: ...

## Acceptance Criteria
- S1 — <given context, when action, then observable result and preserved behavior>
```

## Output Requirements

- If it becomes clear during requirement confirmation that the coding task is actually a small task, a design summary can be output directly in the response without requiring a file write.
- When writing is in scope, use `docs/workerhelper/yyyy-MM-dd-{taskName}/design.md` for medium-to-large tasks or when requested. Record the confirmation status of the solution. On material decisions or scope changes, update the affected sections of the existing design and preserve the rationale. Keep open questions separate. Avoid a transcript or per-turn writes.
- For an interrupted discussion without a design, use `worker-handoff` on request without forcing a design or plan.
- Only for a new task, use the current date and a short kebab-case name (stable English or pinyin for Chinese). On a name collision append `-2`, `-3`, etc. Resume in the existing directory even on another day.
- Explain the affected files, risks, scenarios and verification approach. Stop for a design-only request. With authorization to implement and a confirmed solution, continue to `plan` for medium-to-large work or `exec-plan` for a small, clear change. Keep work dependent on open choices paused.
