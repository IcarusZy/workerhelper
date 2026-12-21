# Codex Tool Mapping

workerhelper skills describe **actions** (read a file, edit, run a shell command,
search with grep/glob, dispatch a subagent) rather than naming specific tools.
On Codex these map to the native `shell`, `apply_patch`, read, and — once
enabled below — `spawn_agent` / `wait_agent` / `close_agent` tools.

## Subagent dispatch requires multi-agent support

`exec-plan` dispatches sub-agents (implementer + reviewer) when executing
plans. On Codex, multi-agent support is **disabled by default**. Add to your
Codex config (`~/.codex/config.toml`):

```toml
[features]
multi_agent = true
```

This enables `spawn_agent`, `wait_agent`, and `close_agent`. Always close
implementer and reviewer sub-agents once they have finished their work.

## Sandbox write boundaries

Keep route maps and task records in the workspace under `docs/workerhelper/`.
For a local-only handoff, use an allowed private location outside the repo.
If unavailable, give the user a redacted inline handoff. Respect read-only
requests even if the sandbox would permit edits.

## Handoff checks

Resolve the optional `scripts/workspace.mjs` relative to the installed
`worker-handoff` skill. If it or Node.js is unavailable, follow the manual
checks in that skill. No session hook or network access is required.
