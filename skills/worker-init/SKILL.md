---
name: worker-init
description: Start a progressive feature route map for a coding task in an existing project, or run a requested full inventory even when a map exists. Route new projects to worker-greenfield.
---

# Route Init

Record where to start reading for a feature. Choose inventory scope independently of the file layout.

## Core Principles

- **Progressive by default for a concrete task.** Identify project structure from top-level signals, then inspect only the target capability and necessary dependencies. Skip unrelated modules and project-wide priority questions.
- **Full inventory** on explicit request or standalone initialization without a task. Merge verified additions and corrections into an existing map. Preserve user notes, existing layout and excluded legacy areas.
- Skip inventory for discussion, creating or inspecting a handoff and unresolved resume targets. For read-only requests, return temporary findings to `worker-lookup` without writing any files.
- **Keep it lean.** Read code before recording locations. Skip progressive map creation for non-feature changes (e.g. typos, formatting) with no useful location to record.

## Route Map Location

Choose the structure by realistic projected size, not just today's count:

- **Single file** — `docs/workerhelper/feature-routes.md`. Use when there are ≈30 features or fewer, or the whole map stays under ~200 lines.
- **Directory mode** — `docs/workerhelper/feature-routes/` with a master index plus one file per module. Use for larger or multi-module projects. This is **progressive disclosure**: the AI reads the cheap index first, then only the one module file it needs — saving tokens. Migration from single-file → directory later is cheap, but start in directory mode if the project clearly has multiple distinct business modules.

In directory mode:

- `feature-routes/index.md` — master index: module → file + one-line module summary + feature count.
- `feature-routes/<module>.md` — one file per module, kebab-case (e.g., `user-auth.md`), holding that module's feature entries.

## Workflow

0. **Three-way branch BEFORE inventorying.** Judge the current workspace by top-level signals such as a manifest (`package.json`, `pom.xml`, `pyproject.toml`, `go.mod`), source roots (`src/`, `app/`, `lib/`), known service directories or an existing route map. Never search parent or sibling directories for a different project.
   - **Existing project** (project signals at the top level) → continue with the inventory workflow below.
   - **No project signals** (directory empty; only README / `.git` / license; or top level holds just non-project files) → ask once, in the user's language: "This directory holds no project — starting a new one here?" On confirmation, load `worker-greenfield` and stop this skill.
   - **Stated intent** (the session expresses new-project intent: "新建项目 / 从零 / new project / scaffold") → load `worker-greenfield` and stop this skill.
   - If the cwd is obviously not a workspace (a user home directory, a system path — recognizable from entries like `NTUSER.DAT`, `AppData`, `Desktop`), say so and ask whether to create the project here or in a subdirectory. Never inventory such a directory, and never go looking elsewhere for a project.

   When in doubt, ask — never scaffold on a guess.
1. Check both map locations. For ordinary work with an existing map, return to `worker-lookup` for targeted lookup and later `worker-sync`. A feature miss alone never triggers a full inventory.
2. Choose scope and follow **Scan Priority** within it:
   - `progressive` — start from the named feature, file, route, stack frame or failing test. Follow concrete links across modules only as needed. For example, trace customer search into its shared query helper and tests, leaving contract approval for a later task.
   - `full` — identify modules across the project. Ask once about CORE vs LEGACY/ABANDONED modules if priorities are unknown, then cover all intended features. If the user has no preference, proceed using project evidence.
3. For a new map choose the layout by projected size. For a full expansion reuse existing files, including a directory's `README.md` index when used. Merge by feature and verified location. Avoid duplicate entries and never infer deletion from an unscanned area.
4. In the overview or master index record `Inventory: progressive` or `Inventory: full`, known project type, entry points, core directories and test entry. Mark full only after covering the agreed scope. For an interrupted scan retain progressive scope and mention gaps. Write the features confirmed within scope. In directory mode add only inventoried modules to the index and count recorded features.
5. On first setup, optionally offer a seed glossary for observed domain terms (see `worker-greenfield`) if absent, and offer `worker-env` once. Keep optional setup out of the task's critical path.
6. Return the findings to the calling `worker-lookup` for an independent task coverage assessment. For standalone inventory, report scope, files and any omissions.

## Scan Priority

Read in this order; exclude the rest:

- **Do read:** entry points, config/manifests, routing and module-registration files, source directories, test directories.
- **Do not read:** dependencies (`node_modules/`, `vendor/`, `.venv/`), build artifacts (`dist/`, `build/`, `target/`), caches, generated code, lockfiles, `.git/`.
- Enumerate with glob/grep first; open only the entry/core file(s) per feature — not every file.

## Feature Entry Fields

- **Feature name** — a capability a future change would target, verb-object style (e.g., "Agent creation and run", "User login"). NOT a module name.
- **Description** (说明) — 1–2 sentences: what the feature does, naming the key file/function it revolves around. Keep tight; put file references mainly in Entry/Core.
- **Entry** (入口) — the request/call entry point: API route, page, command, or top-level function (e.g., `src/agent/runner_wrapper.py :: run_agent`).
- **Core** (核心) — the file(s) to read first to understand or change this feature (business logic, orchestration, data/state).
- **Tests** (测试) — verification location; omit when obvious from the global Test entry.
- **Extra location fields** (e.g., 提示词备份 / prompts backup) — feature-specific locations added ONLY when they affect locating; never forced on every feature.

Unconfirmed → `uncertain` or omit. Field names may be localized to your project's language (入口/核心/测试) as long as the meaning stays consistent. Missing fields are omitted without forcing `N/A`.

Example entry (multi-file cells are comma-separated):

```md
### Agent creation and run
- Description: All LLM requests are wrapped as agent calls. `agent_factory.py` builds the Agent; `runner_wrapper.py` runs it. Single-call entry `run_agent`, batch `run_agent_batch`; prompt selected via `agent_code`.
- Entry: `src/agent/runner_wrapper.py` :: `run_agent`, `run_agent_batch`
- Core: `src/agent/agent_factory.py`, `src/agent/runner_wrapper.py`
- Prompts backup: `docs/prompts/` (DB is source of truth; code references via `agent_code`)
```

## Templates

### Single-file route map (small project)

Flat layout — features directly under `## Features`:

```md
# Feature Route Map

## Project Overview
- Inventory: progressive | full
- Type: ...
- Main entry: `...`
- Core directories: `...`
- Test entry: `...`

## Features

### {Feature name}
- Description: ...
- Entry: `...`
- Core: `...`
- Tests: `...`
- {Extra}: `...`
```

If the small project has several distinct modules, replace `## Features` with one `## {Module}` heading per module, each containing `### {Feature}` entries.

### Directory mode — master index (`feature-routes/index.md`)

```md
# Feature Route Index

- Inventory: progressive | full
- Type: ... | Main entry: `...` | Test entry: `...`

- `{module}.md` — {one-line module summary} ({n} features)
- `{module}.md` — {one-line module summary} ({n} features)
```

### Directory mode — per-module file (`feature-routes/{module}.md`)

```md
# {Module name}

### {Feature name}
- Description: ...
- Entry: `...`
- Core: `...`
- Tests: `...`
- {Extra}: `...`
```

## Completion Checklist

Before returning to `worker-lookup`, confirm:

- Layout preserved and inventory scope recorded for new or expanded maps.
- Confirmed feature locations recorded within scope.
- Each entry has a Description and verified Entry or Core. Include both where known and Tests when non-obvious.
- Unconfirmed locations marked `uncertain`; nothing fabricated.
- (Directory mode) the active index lists module → file + summary + feature count.

## Anti-Patterns

| Excuse | Reality |
|---|---|
| "I should inventory the whole repository for a local fix" | Map the feature and its dependencies. Verify unmapped paths as the next task requires. |
| "Full inventory means documenting every file" | Scan broad to FIND every feature; RECORD only locate-essential info per feature. The map is a lookup, not an index. |
| "I should scan legacy modules too" | Respect task boundaries and legacy exclusions. |
| "This feature is small, I'll skip it" | If it is a real capability someone might change, record it leanly. Skip only true non-features (typos, formatting). |
| "I can't confirm the entry, so I'll guess" | Mark `uncertain` or omit. Fabricated locations send future tasks to the wrong file. |
| "One big file is fine even for this project" | A huge single file forces the AI to read everything each lookup. Use directory mode + index for progressive disclosure. |
| "Let me open every file to be thorough" | Enumerate with glob/grep, open only entry/core files per feature. Reading everything burns tokens for no extra map quality. |
