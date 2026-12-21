---
name: using-workerhelper
description: WorkerHelper workflow guide. All coding tasks must load worker-lookup first, then follow its guidance for subsequent steps.
---

# WorkerHelper Workflow Guide

WorkerHelper is a suite of AI coding workflow skills that quickly locate code through feature route maps and select appropriate execution flows based on task scale.

## Core Rule

**All coding tasks must load `worker-lookup` first, then follow its guidance for subsequent steps.**

## Language

Ask questions, present findings, and write artifact descriptions (route map, design, glossary, env map) in the **user's conversation language** — a Chinese-speaking user gets Chinese throughout. Skill names and field names (Entry / Core / Tests) stay English; artifact body text follows the user's language.

## Workflow Overview

1. **worker-lookup** — Locate code via the route map. Check rules and examples by capability. Maintain optional `constraints.md` and `references.md` only on explicit request.
2. **worker-init** — Start with the current task's modules in an existing project. Run a full inventory on request, even with an existing map. Branch to worker-greenfield for a new project.
3. **worker-greenfield** — Bootstrap a new project from zero: grilling-style clarification, five-section architecture agenda, scaffold via plan/exec-plan, closing with a placeholder route map and glossary
4. **worker-env** — Discover environment connections (.env / application.yml), wire MCP tools via a two-layer registry, verify, record `docs/workerhelper/env.md`
5. **worker-debug** — Systematic debugging workflow leveraging route map for root cause analysis (for bugs, test failures, unexpected behavior; includes remote log probe via env map)
6. **design** — Trace current behavior before asking about open decisions. Define acceptance scenarios and what must stay unchanged.
7. **plan** — Link tasks and checks to the confirmed design's scenarios.
8. **exec-plan** — Implement the agreed changes and decide completion from fresh evidence. Keep small changes in a brief execution note.
9. **worker-verify** — Compare results by scenario, including protected behavior, prior failures and gaps. Use Baseline before editing or delegating changes and Verify after integration.
10. **worker-sync** — Sync changed or newly confirmed missing feature locations after implementation.
11. **worker-handoff** — Create, inspect or resume a task across sessions, machines, agents or teammates, including partial handoffs.

## Flow Rules

- Small, clear changes (typos, formatting, dependency upgrades, etc.) → worker-lookup → exec-plan
- Verification alone, including a resumed recheck → worker-lookup → worker-verify (Check only). Report and stop even on failure.
- Investigate bugs or test failures → worker-lookup → worker-debug. Only for authorized repair, continue to exec-plan for localized fixes or design → plan → exec-plan for unclear or broad fixes.
- Medium-to-large or unclear implementation tasks → worker-lookup → design → plan → exec-plan
- Bootstrap a new project → worker-lookup → worker-init → worker-greenfield → plan → exec-plan → return to worker-greenfield for the initial map and optional worker-env setup
- Environment / MCP connection setup requests → worker-env directly
- Create or inspect a handoff, or resume a discussion without locating code → worker-handoff directly, no inventory. For resumed coding, worker-lookup calls worker-handoff to reconcile the task before locating code and continuing the verified stage.
- Keep read-only requests free of writes. After implementation in an existing project → worker-sync for changed locations or confirmed gaps, including locations unchanged in the diff.

## Platform Adaptation

If your harness needs special setup, see:

- Codex: `references/codex-tools.md`
