# WorkerHelper

[English](README.md) | 简体中文

面向个人开发者的文档驱动 AI 编码工作流技能套件。它**按任务规模**标准化任务执行流程,并通过**功能路由表**快速定位功能代码。

支持的 harness:**OpenCode**、**Claude Code**、**Codex**。同一套 `skills/` 在三者上运行 —— 只是引导 / 激活机制随 harness 不同。

## 两条原则

1. 每完成一次开发，下一次开发应该有机会变得更容易、更准确、更可靠。
2. 每一次有价值的讨论、决策和探索，都应该有机会被下一次工作继承，无论换了会话、设备、Agent，还是开发者。

## 它做什么

- **先定位**:每个编码任务都先加载 `worker-lookup`,查询功能路由表并路由到正确的下一步。
- **按任务规模分流**:小改动 → 直接 `exec-plan`;中 / 大 / 范围不清晰 → `design` → `plan` → `exec-plan`;缺陷 → `worker-debug`。
- **绿地建项目**:空目录或明确的新建意图 → `worker-greenfield`(grilling 式需求澄清、五节架构议程、脚手架落地、占位路由表)。
- **环境配置**　经你同意后，`worker-env` 从 `.env` / `application.yml` 发现连接信息，配置 MCP 工具、检查连通性并记录环境地图。`~/.workerhelper/` 下的个人注册表可覆盖内置默认值。
- **规格驱动**:路由表、词汇表、ADR 与每个任务的设计 / 计划文档位于 `docs/workerhelper/`。

## 技能

`using-workerhelper` · `worker-lookup` · `worker-init` · `worker-greenfield` · `worker-env` · `worker-sync` · `worker-debug` · `worker-verify` · `worker-handoff` · `design` · `plan` · `exec-plan`

## 接手已有项目和交接任务

| 试着这样说 | 预期行为 |
| --- | --- |
| “修复客户管理里手机号查询失效的问题。” | 首次只盘点相关代码和必要依赖。后续开发可以补录已核实的遗漏位置，即使路径没有变化。只读咨询不修改路由表。 |
| “完整盘点这个项目。” | 在现有路由表上补全。旧表可以直接使用，无须预先迁移。 |
| “下班了，帮我交接，回家继续。” | 记录已确认决策、待定问题、尝试、验证和还在本机的文件。也能限定范围，例如“只交接前端部分”。 |
| “看一下客户查询的交接进度。” | 只核对当前工作区并报告差异，不修改文件。 |
| “继续上次的客户查询任务。” | 有多个候选时先消歧，检查缺失的本地修改和后续提交，再从已核实的阶段继续负责范围内的工作。 |

请通过项目允许的渠道分享脱敏后的交接文档和必要文件。生成交接不会自动提交、推送、传输文件或联系同事。即使本地工作区干净，未经核实的远端状态仍标记为未知。

可选的[工作区检查工具](skills/worker-handoff/scripts/workspace.mjs)使用 Node.js 和本地 Git。没有 Node.js 时可直接用 Git 只读核对，没有 Git 时可比对当前能访问的文件和任务记录。

## 在已有流程里加功能

> 给月报加个预览，沿用原来的数据权限，不发邮件。

1. WorkerHelper 先查导出代码和测试。如果导出会扣减每月额度，而预览规则尚未确定，就会问“预览也要扣减额度吗？”
2. 按需要的能力分别找参考。即使导出函数还会发送邮件，也可能单独复用其中的数据权限过滤逻辑。没有可靠样例时会说明缺少哪些依据。
3. 假设你确认预览不扣额度，验收场景 `S1` 就要求预览只显示有权查看的数据、不扣额度、不发邮件。计划中的任务 `T1` 负责实现预览并补测试，执行后按 `S1` 逐项记录检查结果和依据。

如果只改预览按钮的文案，保留简短执行记录并检查显示效果即可。可以按[新会话验收用例](tests/README.md)试跑完整流程。

## 复验改动

> 只在本地验证 S1，不改文件，也不修复。

此时 [`worker-verify`](skills/worker-verify/SKILL.md) 以只读方式检查，直接在回复里报告结果。例如，本地测试能证实数据可见范围正确、模拟邮件接口未被调用。如果额度服务不可用，回复会标明这部分尚未验证，给出在授权测试环境中复验的步骤。验证时可复用已授权的连接，不会自动配置新连接。

执行开发任务时，WorkerHelper 会在修改前记录基线，修改后逐项复验。即使原来的导出失败消失了，额度检查从通过变成失败也会单独列出。缺少可比证据时，会报告当前结果，注明无法判断失败是否由本次改动引起。可选的 [Node.js 工具](skills/worker-verify/references/compare.md)仅比较传入的结果。

获准修复后，`exec-plan` 针对已确认的原因做局部纠正，条件允许时补回归测试。一次性例外只在当前任务内处理。如果同类错误反复出现，WorkerHelper 可建议对新增代码做专项检查。

## 存储结构

WorkerHelper 按需将项目和任务文档写入 `docs/workerhelper/`。小任务和纯讨论可单独导出交接文档，仅限本机使用时可以指定仓库外的位置。

```
docs/workerhelper/
├── feature-routes.md          # 小项目:单文件路由表
├── feature-routes/            # 大项目:目录模式(渐进式披露)
│   ├── index.md               #   总索引:模块 → 文件 + 摘要
│   └── <module>.md            #   每模块一个文件
├── glossary.md                # 共享语言:术语 + 避免词 + 已消解的歧义
├── constraints.md             # 可选，业务规则及适用范围
├── references.md              # 可选，参考实现及复用边界
├── env.md                     # 环境地图:服务器、日志路径、已配置的 MCP
├── adr/                       # 架构决策记录(绿地与设计流程产生)
└── yyyy-MM-dd-{taskName}/     # 任务规约目录(design / plan / 修复计划)
    ├── design.md
    ├── plan.md
    ├── plan-fix{n}.md
    ├── verification.md        # 复杂任务按需保留的验证证据
    ├── handoff.md             # 当前任务交接
    └── handoff-<scope>.md     # 按需导出的部分交接
```

- **功能路由表** —— "下次改某个功能先读哪些文件"的速查表。小项目用 `feature-routes.md`;大 / 多模块项目用 `feature-routes/`(总索引 `index.md` + 每模块文件,AI 只读它需要的那个模块,省 token)。
- **任务规约目录** —— `yyyy-MM-dd-{taskName}/` 存放该任务的 `design.md`、`plan.md`,以及修复追加的 `plan-fix{n}.md`。

WorkerHelper 按需读取 `constraints.md` 和 `references.md` 的相关条目，并核对当前证据。只有明确要求维护时才会创建或更新这两个文件，例如“把刚确认的预览额度规则记到 `constraints.md`”。

## 安装

选择你的 harness —— 同一套 `skills/` 在三者上运行;只是引导方式不同。

### Claude Code

标准市场安装:

```
/plugin marketplace add IcarusZy/workerhelper
/plugin install workerhelper@workerhelper-marketplace
```

SessionStart 钩子会在每次会话启动时自动注入 `using-workerhelper`(包括 `/clear` 与压缩之后)。

本地开发可改用 `/plugin install /absolute/path/to/workerhelper`。

### OpenCode

需要 OpenCode **v2+**(插件为 V2 原生实现:`Plugin.define` + `setup(ctx)`)。添加到 `opencode.json(c)`(全局或项目级),然后重启 OpenCode:

```json
{ "plugins": ["workerhelper@git+https://github.com/IcarusZy/workerhelper.git"] }
```

或通过 CLI:`opencode plugin add git+https://github.com/IcarusZy/workerhelper.git`。插件通过 V2 技能注册表注册全部技能,并把工作流引导注入系统上下文。

详见 [`.opencode/INSTALL.md`](.opencode/INSTALL.md)。

### Codex

使用 Codex CLI 时，在本地 `workerhelper` 仓库的上一级目录执行以下命令。

```sh
codex plugin marketplace add ./workerhelper
codex plugin add workerhelper@workerhelper-marketplace
```

该安装方式通过 CLI 的兼容路径读取 [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json)，插件的技能目录由 [`.codex-plugin/plugin.json`](.codex-plugin/plugin.json) 指定。安装后开启新会话检查技能是否可用。

要让 `exec-plan` 的子代理(sub-agent)工作,在 `~/.codex/config.toml` 中启用多代理:

```toml
[features]
multi_agent = true
```

详见 [`skills/using-workerhelper/references/codex-tools.md`](skills/using-workerhelper/references/codex-tools.md)。

## 验证

在插件仓库运行 `node --test`。人工验证可按[新会话测试用例](tests/README.md)操作。

在干净会话中发送任意编码任务。Claude Code / OpenCode 上会注入 `using-workerhelper` 引导并先走 `worker-lookup`;Codex 上则应直接加载 `worker-lookup`(其 description 携带强制路由规则)。

## 许可证

MIT —— 见 [LICENSE](LICENSE)。跨 harness 钩子引导基础设施改编自 [Superpowers](https://github.com/obra/superpowers);见 [NOTICES.md](NOTICES.md)。
