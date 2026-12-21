---
name: worker-debug
description: Systematic debugging workflow that leverages the feature route map for targeted root cause analysis. Triggered when users report bugs, test failures, unexpected behavior, crashes, or regressions. Load after worker-lookup has located relevant code.
---

# Route Debug

Systematic debugging that leverages worker-lookup results to trace bugs to their root cause before proposing fixes.

## Core Principles

- No fix without root cause investigation first.
- The current request determines scope. Treat investigation alone (including “继续排查”) or ambiguous intent as read-only. Past approvals, a suggested next step in a handoff, and finding the cause do not authorize repair. Use only checks that respect the allowed access and side effects. If a check would exceed scope, report the gap.
- Route-lookup results determine priority files to examine; don't redo code location.
- Each phase must be completed before proceeding to the next.
- Test hypotheses with minimal, single-variable changes; never batch multiple unverified assumptions.
- When 3+ attempted fixes fail, question the architecture, not the hypothesis. After 2 failed fixes, return to Phase 2 for a deeper root cause re-analysis; if the new fix also fails on the third attempt, the architecture itself may be wrong rather than the hypothesis.

## Workflow

On resume, reconcile the saved reproduction, divergence point, excluded hypotheses and evidence with today's code and environment. Start at the first phase without valid evidence. Recheck only invalidated or missing prerequisites. Never treat an untested hypothesis as a confirmed cause.

When a significant hypothesis is ruled out or work is blocked, retain the observation, version or conditions, and next check. Update existing investigation notes or a relevant plan item only for an authorized repair with writes in scope. Otherwise keep the summary in the reply. Omit raw logs, credentials and personal data.

### Phase 1: Reproduce and Scope

1. Read the `worker-lookup` results and related code from Priority Files.
2. Identify the triggering steps, inputs and conditions. Verify an existing reproduction or reproduce within scope. Keep the starting revision or local state, failing assertion and observed symptom for comparison. In read-only mode skip any run that writes files or changes service or data state.
3. Determine scope:
   - What is the actual behavior vs. expected behavior?
   - Is it a regression (was it working before)?
   - What inputs, states, or environments reproduce it?
   - What is the blast radius (affected features, modules, data)?
4. If unable to reproduce: halt this phase — gather more information from the user, recent changes, logs, or error traces. Do not proceed without reproduction. For server-side evidence, use the **Remote Log Probe** below.

### Remote Log Probe (when server-side signals are needed)

When reproduction or tracing needs evidence from a test server's logs:

1. Use only authorized servers and logs. For local-only work, stay local. An entry in `docs/workerhelper/env.md` identifies a target without granting access. If authorized access or configuration is missing, use available evidence or request a redacted excerpt. Skip setup in read-only mode. Load `worker-env` only when configuration is also requested and writes are allowed.
2. With access in scope, use the configured SSH MCP for narrow read-only probes on the authorized target. Limit output by keyword, time window or line count. Prefer `runCommandBatch` for multi-step probes.
3. Treat log output as Phase 2/3 evidence — correlate timestamps of server-side events with the local divergence point. Read-only only: never modify server state from a probe.

### Phase 2: Trace the Data Flow

1. From the reproduction point, trace backward through the call stack to find where behavior diverges from expectation.
2. Identify the narrowest code path that produces the bug: which function, at which point, with what state.
3. Compare against any working code path that does similar work but doesn't exhibit the bug (skip if no parallel path exists).
4. Document the divergence point — the exact file, function, and condition where the bug manifests.

### Phase 3: Hypothesize, Test, Confirm

1. Form a single root-cause hypothesis supported by evidence from Phase 2.
2. Test the hypothesis against existing evidence first.
   - Add temporary logging or assertions only for an authorized repair with diagnostic edits in scope.
   - If the hypothesis is wrong, return to Phase 2 with the new evidence.
3. Summarize the evidence, reproduction, proposed minimal fix and verification steps. Check whether a verified existing interface handles this case safely. Keep the conclusion within the demonstrated conditions. For investigation alone, report findings and limitations and stop, even if the fix is clear. Do not write artifacts or enter design, planning, execution or sync.

## Execution Handoff to exec-plan

Only proceed when the current request authorizes repair, changes are allowed and the root cause is confirmed. This skill proposes the fix and leaves implementation to the next stage.

Pass the reproduction and its conditions to `exec-plan` for reuse in `worker-verify` **Baseline**. Identify the regression case that should fail before the repair and pass afterward, plus behavior to preserve.

- Small, localized fixes → the `Fix Direction` section of this skill's Output Format serves as a brief execution note; hand off to `exec-plan`.
- Fixes requiring design clarification or planning → use `design` or `plan` as appropriate, reusing the matched task directory and confirmed design decisions for unchanged scope. Hand off to `exec-plan` once ready.
- If root cause is identified but fix approach is uncertain → load `design` to evaluate approaches.

## When to Escalate

- Reproduction cannot be achieved after thorough investigation → output what is known and recommend user steps.
- Root cause points to third-party dependency or external system → document evidence and recommend mitigation options.
- Root cause reveals a design flaw broader than the immediate bug → recommend loading `design` for a broader solution.

## Anti-Patterns

| Excuse | Reality |
|---|---|
| "The error message is clear, I know what to fix" | Error messages describe symptoms, not root causes. Fix the symptom without understanding root cause = whack-a-mole. |
| "This is a simple bug, no need for process" | Simple bugs have simple root causes, but guessing still wastes time. A 3-minute trace is faster than iterating 5 wrong fixes. |
| "I'll just add a null check there" | Null checks without understanding why something is null hide the real bug and create new ones. Trace first. |
| "I can reproduce it in my head" | Check real reproduction evidence. If a run would exceed scope, flag the gap. |
| "I'll fix it as I trace it" | Mixing investigation and fixing muddies the evidence. Understand first, fix second. |
| "Let me try a few things to narrow it down" | "A few things" = changing multiple variables simultaneously. Change one thing at a time and observe the result. |

## Red Flags — Stop and Return to Phase 2

- You're about to write a fix without being able to reproduce the bug.
- You've tried 2 different fixes and neither resolved the issue. Return to Phase 2 for deeper analysis; if the next hypothesis also fails, question the architecture.
- A new or changed failure appears after a fix. Compare the evidence before attributing it to the fix.
- You can't explain why your fix works — you only know that it "seems to work."
- You're adding guards (null checks, try-catch) without understanding the data flow.
- You're modifying code outside the files identified in worker-lookup without understanding the connection.

## Internal Decision Checklist

For investigation alone, report the evidence, gaps and recommendations, then stop. Before handing off for implementation, confirm:

- [ ] The current request authorizes repair and permits the required changes.
- [ ] Bug is reproduced.
- [ ] Data flow is traced to a specific divergence point (file, function, condition).
- [ ] A single root-cause hypothesis is supported by evidence and confirmed.
- [ ] The minimal correct change is identified and documented (in Fix Direction).
- [ ] Reproduction case is prepared for exec-plan to validate the fix.
- [ ] Next step: hand off to `exec-plan` with the debug summary.

## Output Format

```md
# Debug Summary

## Bug
- Observed behavior: ...
- Expected behavior: ...
- Reproduced: yes / no (steps, conditions, version or local changes, symptom)

## Root Cause
- Status: confirmed / unconfirmed
- Divergence point: `path/to/file:line` — function/condition
- Explanation: ...
- Ruled out and evidence: ...
- Open hypothesis, blocker or next check (if unresolved): ...

## Fix Direction
- Minimal change: ...
- Affected files: ...
- Regression case and protected behavior: ...
- Next step: report and stop / escalate / design / plan / exec-plan (last three require repair authorization)
```
