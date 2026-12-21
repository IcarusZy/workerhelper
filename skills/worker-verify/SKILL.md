---
name: worker-verify
description: Capture a baseline before implementation, verify acceptance scenarios and regressions after changes, or perform read-only checks (只验证、复验、验收). Use after worker-lookup for code tasks or within exec-plan.
---

# Verify behavior

## Choose the mode

- **Baseline** — Before editing or delegating changes (including tests), capture relevant behavior and existing failures. Reuse `worker-debug` evidence matching the starting code and conditions. For a new scaffold or unavailable check, note why there is no baseline and continue. Never reset the workspace to recreate a baseline.
- **Verify** — After integration, rerun baseline checks under the same conditions. Exercise new scenarios, regression tests and the original reproduction as applicable. Recheck affected cases after each correction. Preserve the original baseline. For existing edits without one, report current observations and leave attribution unknown.
- **Check only** — Verification alone is read-only. Skip commands that could write caches, snapshots or other files, or change service or data state. Report inline and stop even on failure. No setup, repairs, saved reports, plan updates or route sync.

## Collect evidence

1. Reuse task, fix and scenario IDs (`T1`, `F1`, `S1`) or a short description. Choose focused, repeatable checks for the expected change, behavior to preserve and prohibited effects. For a mechanical edit, a before/after inspection can suffice.
2. Inspect command effects and targets. Reuse existing tools and hints from `docs/workerhelper/env.md`. A configured connection grants no permission. Respect local-only limits and authorized write scope. Never auto-configure via `worker-env` or trigger real payments or notifications.
3. Run checks and inspect fresh output. Record the revision and relevant local changes (or file state without Git), command or steps, conditions and evidence. Confirm the running build or remote deployment includes the intended changes. If uncertain, leave those changes unverified. Prior reports and agent summaries cannot prove current results.

| When relevant | What to check |
| --- | --- |
| Local tests | Run focused cases, check which assertions ran and note skips. Distinguish simulated dependencies from live integrations. |
| API or browser | Use an authorized test account and isolated data. Exercise allowed and denied actions. Inspect response contents, visible state and behavior after reload as applicable. |
| Storage or external effects | Compare scoped before/after state via approved reads. Check other records remain intact. Use a spy or test outbox to detect unexpected calls. |

## Compare each check

Match by case and assertion. Check inputs, role, data, environment, dependencies and test semantics for material differences. Counts and test names alone cannot establish equivalence.

- For comparable runs, identify new failures and recoveries. For repeated failures, compare the failing assertion and symptom to distinguish a pre-existing failure from a changed one. Flag new or changed failures for diagnosis.
- Where evidence is missing, inconsistent or incomparable, report current results and mark attribution unknown. Flag new tests, missing results and skips. A missing failure is no proof of recovery.
- For many checks, optionally use the [local comparison helper](references/compare.md). Manual comparison follows the same rules.

## Report and return

Report each case as `passed`, `failed`, `partial` or `not run`. Require evidence for every expected outcome and protection before passing a case. A successful build or connection proves only that step. Report unrelated old failures separately from independently passing scenarios. Avoid a blanket pass.

If blocked, run safe local checks and explain what remains unverified and why. Give reproducible next steps with prerequisites, actions and expected observations. For example, in a sandbox with mail captured, note the quota and outbox count. Preview a report as a restricted user. Expect only permitted rows and no change to either count.

Report inline by default. For complex implementation tasks, maintain `verification.md` in the existing task directory only if a retained record is needed and authorized. Preserve the baseline and unrelated entries. Omit secrets, personal data, private endpoints and raw logs.

```text
T1/S1 · <expectation and protection> · <version, conditions, check> · <baseline → actual, evidence> · <status, gap and next step>
```

For implementation, return evidence and gaps to `exec-plan` for completion decisions and any in-scope corrections or regression coverage. Verification itself makes no repairs or project rule changes.
