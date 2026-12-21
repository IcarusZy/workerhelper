# WorkerHelper 功能路由

## Project Overview

- Inventory: progressive
- Type: 跨客户端的 AI 编码工作流插件
- Main entry: `skills/using-workerhelper/SKILL.md`、`skills/worker-lookup/SKILL.md`
- Core directories: `skills/`、`hooks/`、`.opencode/plugins/`
- Test entry: `node --test`，新会话场景见 `tests/README.md`

## Features

### 加载插件和工作流引导

- Description: 三个客户端共享技能目录。Claude Code 通过 SessionStart 注入引导，OpenCode 枚举技能并注入引导，Codex 按插件清单发现技能。
- Entry: `.claude-plugin/plugin.json`、`hooks/hooks.json`、`.opencode/plugins/workerhelper.js`、`.codex-plugin/plugin.json`
- Core: `hooks/session-start`、`hooks/session-start.ps1`、`.opencode/plugins/workerhelper.js` 的 `listSkills` 和 `setup`、`skills/using-workerhelper/SKILL.md`
- Tests: `tests/skills.test.mjs`

### 定位功能与维护路由

- Description: 按具体任务渐进式盘点或主动全量盘点。按本次查询覆盖度补查缺失位置，执行后补录已核实的路由。
- Entry: `skills/worker-lookup/SKILL.md`
- Core: `skills/worker-init/SKILL.md`、`skills/worker-sync/SKILL.md`
- Tests: `tests/README.md` 的路由用例

### 选择可复用的实现

- Description: 按所需能力查证候选的适用条件和副作用，核对可选项目笔记。功能位置已知时仍可定向找参考。
- Entry: `skills/worker-lookup/SKILL.md` 的 Workflow 第 6 步
- Core: `skills/worker-lookup/references/reuse.md`、`skills/exec-plan/SKILL.md` 的 Before changing behavior
- Tests: `tests/fixtures/orders/orders.test.mjs`、`tests/check-withdraw.mjs`，运行方法见 `tests/README.md`

### 交接、查看进度和恢复任务

- Description: 根据职责范围导出交接，核对本地修改、任务阶段和历史证据，按当前请求查看或继续。
- Entry: `skills/worker-handoff/SKILL.md`，继续编码先走 `skills/worker-lookup/SKILL.md` 的 Before locating code
- Core: `skills/worker-handoff/SKILL.md` 的 Create、Inspect or Resume 与 `skills/worker-handoff/scripts/workspace.mjs`
- Tests: `tests/workspace.test.mjs`、`tests/README.md` 的跨设备恢复和其他独立场景

### 澄清需求、计划和执行

- Description: 查明需求的业务影响后澄清分歧，按验收场景关联任务、验证、修复和交接。小任务使用简短记录。
- Entry: `skills/worker-lookup/SKILL.md`、`skills/design/SKILL.md`
- Core: `skills/plan/SKILL.md`、`skills/exec-plan/SKILL.md`、`skills/worker-handoff/SKILL.md`
- Tests: `tests/README.md` 的“从需求澄清到订单撤回”

### 验证业务结果与比较基线

- Description: 在修改前记录基线，整合后按验收场景比对结果和副作用。单独复验只读，按项区分既有失败、新失败和验证缺口。
- Entry: `skills/worker-verify/SKILL.md`，分流见 `skills/worker-lookup/SKILL.md` 和 `skills/exec-plan/SKILL.md` 的 Workflow
- Core: `skills/worker-verify/references/compare.md`、`skills/worker-verify/scripts/compare.mjs`、`skills/worker-env/SKILL.md` 的 Reusing existing connections
- Tests: `tests/compare.test.mjs`、`tests/README.md` 的“区分旧失败、新回归和未验证项”

### 排查故障与补回归测试

- Description: 先复现，再追踪分歧点并验证根因。需要远程日志时按环境地图查找连接。修复时复用复现条件，按纠正范围补回归测试。
- Entry: `skills/worker-debug/SKILL.md`
- Core: `skills/worker-debug/SKILL.md` 的 Workflow、`skills/worker-env/SKILL.md`、`skills/exec-plan/SKILL.md` 的 Corrections
- Tests: `tests/README.md` 的“局部纠正”
