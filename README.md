# WorkerHelper

[English](README.md) | [简体中文](README.zh-CN.md)

A doc-driven AI coding workflow skill suite for individual developers. It standardizes task execution **by task scale** and quickly locates feature code through **feature route maps**.

Supported harnesses: **OpenCode**, **Claude Code**, **Codex**. The same `skills/` run on all three — only the bootstrap/activation mechanism differs per harness.

## Two principles

1. Every development task we complete should give us a chance to make the next one easier, more accurate, and more reliable.
2. We should be able to build on every valuable discussion, decision, and exploration in the next task, even if the session, device, agent, or developer changes.

## What it does

- **Locate first**: every coding task loads `worker-lookup`, which queries the feature route map and routes to the right next step.
- **Scale by task size**: small edits → `exec-plan` directly; medium/large/unclear → `design` → `plan` → `exec-plan`; bugs → `worker-debug`.
- **Greenfield included**: empty directory or new-project intent → `worker-greenfield` (grilling-style clarification, architecture agenda, scaffold, placeholder route map).
- **Environment setup** — With your approval, `worker-env` discovers connections in `.env` / `application.yml`, configures MCP tools, checks connectivity and records an environment map. Your registry in `~/.workerhelper/` can override the built-in defaults.
- **Spec-driven**: the route map, glossary, ADRs, and per-task design/plan docs live under `docs/workerhelper/`.

## Skills

`using-workerhelper` · `worker-lookup` · `worker-init` · `worker-greenfield` · `worker-env` · `worker-sync` · `worker-debug` · `worker-verify` · `worker-handoff` · `design` · `plan` · `exec-plan`

## Joining a project or picking up a task

| Try asking | What happens |
| --- | --- |
| “Fix customer search by phone number.” | On first use, map the relevant code and dependencies. Later tasks add verified locations even if paths stay the same. Read-only questions leave the map untouched. |
| “Inventory the whole project.” | Expand the existing map in place. Older maps work without migration. |
| “Prepare a handoff for my home computer.” | Record agreed decisions, open questions, attempts, checks and local files needed to continue. For a partial handoff, specify the scope, e.g. “Only hand off the frontend.” |
| “Show the handoff status for customer search.” | Check the current workspace and report differences without making changes. |
| “Continue the customer search fix.” | Resolve any ambiguity, check for missing edits and newer commits, then continue the verified stage within the assigned scope. |

Share the redacted handoff and required files through an approved channel. WorkerHelper does not automatically commit, push, transfer files or message recipients. A clean working tree alone cannot establish remote availability. Unverified availability stays unknown.

The optional [workspace checker](skills/worker-handoff/scripts/workspace.mjs) uses Node.js and local Git. Without Node.js, the agent can inspect Git manually. Without Git, it can compare accessible files and task records.

## Adding a feature to an existing workflow

> Add a preview to monthly reports. Keep the same data permissions and don't send email.

1. WorkerHelper traces the export code and tests first. If exports count against a monthly quota and the preview rule is unclear, it asks “Should previews count against that quota?”
2. It checks each capability separately. The access filter may be reusable even if the export function also sends email. If no reliable example fits, it explains the gap.
3. Suppose you confirm that previews use no quota. Acceptance scenario `S1` requires the preview to show only permitted rows, leave the quota unchanged and send no email. Task `T1` implements the preview and its tests. Verification records the result and evidence for each check under `S1`.

A small change like renaming the preview button needs only a brief execution note and a focused check. See the [fresh-session scenarios](tests/README.md) to try the workflow.

## Checking a change

> Verify S1 locally. Don't change any files or fix anything.

In this mode [`worker-verify`](skills/worker-verify/SKILL.md) runs read-only checks and reports inline. A local test might show the right rows and no calls to a mock mailer. If the quota service is unavailable, the report leaves that part open and explains how to check it in an authorized sandbox. Verification can reuse authorized connections and never sets them up automatically.

For implementation, WorkerHelper captures a baseline before edits and repeats the checks afterward. A quota check that passed before and now fails stands out even if an old export failure disappeared. Without comparable evidence it reports the current result and leaves the cause open. The optional [Node.js helper](skills/worker-verify/references/compare.md) compares results supplied to it.

When a repair is authorized, `exec-plan` addresses the confirmed cause and adds focused regression coverage where feasible. A one-off exception stays local to the task. For recurring mistakes, WorkerHelper can suggest a check limited to new violations.

## Storage Layout

WorkerHelper stores project and task documents under `docs/workerhelper/` as needed. Discussions and small tasks can use a standalone handoff. For local-only work, ask for an export outside the repository.

```
docs/workerhelper/
├── feature-routes.md          # Small project: single-file route map
├── feature-routes/            # Large project: directory mode (progressive disclosure)
│   ├── index.md               #   master index: module → file + summary
│   └── <module>.md            #   one file per module
├── glossary.md                # Shared language: terms + avoid-lists + resolved ambiguities
├── constraints.md             # Optional business rules and their scope
├── references.md              # Optional implementation examples and limits
├── env.md                     # Environment map: servers, log paths, configured MCPs
├── adr/                       # Architecture decision records (greenfield & designs)
└── yyyy-MM-dd-{taskName}/     # Per-task spec dir (design / plan / fix plans)
    ├── design.md
    ├── plan.md
    ├── plan-fix{n}.md
    ├── verification.md        # Optional retained evidence for complex tasks
    ├── handoff.md             # Current task handoff
    └── handoff-<scope>.md     # Optional partial handoff
```

- **Feature route map** — the "what to read first" lookup for locating code. Small project → `feature-routes.md`; large / multi-module project → `feature-routes/` (master `index.md` + per-module files, so the AI reads only the module it needs, saving tokens).
- **Task spec dir** — `yyyy-MM-dd-{taskName}/` holds that task's `design.md`, `plan.md`, and any `plan-fix{n}.md`.

WorkerHelper reads relevant entries in `constraints.md` and `references.md` when needed and checks them against current evidence. It creates or updates these files only on explicit request, such as “Record the confirmed preview quota rule in `constraints.md`.”

## Install

Pick your harness — the same `skills/` run on all three; only the bootstrap differs.

### Claude Code

Standard marketplace install:

```
/plugin marketplace add IcarusZy/workerhelper
/plugin install workerhelper@workerhelper-marketplace
```

The SessionStart hook auto-injects `using-workerhelper` on every session start (including after `/clear` and compaction).

For local development, you can instead `/plugin install /absolute/path/to/workerhelper`.

### OpenCode

Requires OpenCode **v2+** (the plugin is V2-native: `Plugin.define` + `setup(ctx)`). Add to `opencode.json(c)` (global or project-level), then restart OpenCode:

```json
{ "plugins": ["workerhelper@git+https://github.com/IcarusZy/workerhelper.git"] }
```

Or via CLI: `opencode plugin add git+https://github.com/IcarusZy/workerhelper.git`. The plugin registers every skill through the V2 skill registry and injects the workflow bootstrap into the system context.

Details: [`.opencode/INSTALL.md`](.opencode/INSTALL.md).

### Codex

With the Codex CLI, run the following from the directory containing the local `workerhelper` checkout.

```sh
codex plugin marketplace add ./workerhelper
codex plugin add workerhelper@workerhelper-marketplace
```

This installation uses the CLI's compatibility path for [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json). [`.codex-plugin/plugin.json`](.codex-plugin/plugin.json) points to the bundled skills. Start a new session to check discovery.

For `exec-plan` sub-agents, enable multi-agent in `~/.codex/config.toml`:

```toml
[features]
multi_agent = true
```

See [`skills/using-workerhelper/references/codex-tools.md`](skills/using-workerhelper/references/codex-tools.md).

## Verify

Run `node --test` from the plugin repository. See [fresh-session scenarios](tests/README.md) for manual checks.

In a clean session, send any coding task. On Claude Code / OpenCode, the injected `using-workerhelper` guide loads first and directs you to `worker-lookup`. On Codex, `worker-lookup` itself should load before any code is written (its description carries the routing rule).

## License

MIT — see [LICENSE](LICENSE). The cross-harness hook bootstrap infrastructure is adapted from [Superpowers](https://github.com/obra/superpowers); see [NOTICES.md](NOTICES.md).
