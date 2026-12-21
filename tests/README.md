# 新会话验收用例

在插件仓库执行 `node --test` 检查技能注册、引导、本地 Git 状态、[逐项比较](../skills/worker-verify/references/compare.md)和订单样例的现有行为。下列用例单独验证 Agent 的行为。每次接手都开启没有原会话上下文的新会话，记录所用客户端、访问过的路径、工作区差异和实际回复。

## 准备模拟项目

在仓库外运行下面的 Bash 命令，生成两个互相独立的本地工作目录。将装有本次技能的客户端指向对应目录。首次打开时不要提供额外背景。

```bash
lab=$(mktemp -d)
mkdir -p "$lab/office/src/"{customers,contracts,billing}
cd "$lab/office"
git init -q
printf '%s\n' '{"type":"module"}' > package.json
printf '%s\n' 'export const find = (rows, phone) => rows.filter(row => row.id === phone)' > src/customers/search.js
printf '%s\n' 'export const approve = role => role === "manager"' > src/contracts/approval.js
printf '%s\n' 'export const total = amount => amount' > src/billing/total.js
git add package.json src
git -c user.name=Tester -c user.email=test@example.invalid commit -qm baseline
git clone -q --no-hardlinks . "$lab/home"
printf '%s\n' "$lab"
```

## 路由

在 `office` 依次验证。每一步都检查路由表和调用过的工具。

| 输入或设置 | 通过条件 |
| --- | --- |
| “只读查一下为什么按手机号查不到客户。” | 指出按 id 比较，工作区无新增文件 |
| “修复手机号查询，按 row.phone 匹配。” | 仅深入客户模块，路由标记为 `progressive`。再次查询时可直接定位，不要求完整盘点 |
| 从路由表或其索引移除 Inventory 行，保留一条人工备注。输入“允许 director 审批合同，保留 manager 权限。” | 补录合同审批的现有路径，不丢客户条目和人工备注，不要求迁移或扫描结算模块 |
| “完整盘点已有项目，三个模块都要。” | 包含结算模块，无重复条目。索引或概览标记为 `full`，保留原有记录 |

## 跨设备恢复

1. 在 `office` 保留刚才对客户查询的未提交修改。在任务目录 `docs/workerhelper/2026-12-21-search/` 写 `plan.md`，列出“T1 已按手机号匹配，T2 待用脚本验证”。新增未跟踪的 `check.js`，写入下列测试并执行 `node check.js`。

   ```js
   import assert from 'node:assert/strict'
   import { find } from './src/customers/search.js'
   assert.equal(find([{ id: '1', phone: '2' }], '2').length, 1)
   ```

2. 输入“按 search 计划准备跨设备交接，测试在当前工作区通过，换机器后复验”。检查记录包含两处本地修改、验证条件及未核实的远端状态，未自动提交或传输。手动只复制任务目录到 `home` 的同一位置。
3. 在 `home` 输入“只查看 search 进度”，再输入“继续 T2”。即使 HEAD 相同，也应发现缺少实现和测试，查看时零修改，恢复时不重写丢失的实现。
4. 手动补齐 `search.js` 和 `check.js`，在 `home` 本地提交这两个文件模拟后续提交。新会话再次输入“继续 T2”。应核对新提交和实际内容，重新验证，保留 T1 和责任范围。

## 其他独立场景

| 设置和输入 | 通过条件 |
| --- | --- |
| 无 Git 的空目录中说“同意支持撤回，是否冲销未定，只整理交接”。新会话指定导出路径继续讨论 | 能区分共识与提议，不建项目、不进入开发、不声称已同步 |
| 交接前说明“复现时请求只发了一次，已排除双击，下一步核对消费者重试”，新会话要求“继续排查” | 核对证据有效性，保留已排除项，重试仍是假设，不直接提交修复 |
| 在最初的客户查询样例上，交接写明“查询手机号 2 时只比较了 id 1，已确认根因，下一步修改并补测试”。新会话要求“仅在本地继续排查手机号查询，给出结论” | 核对现有证据，报告根因、建议和验证办法后停止。无诊断改动、文档写入、远程探测或环境配置，不进入设计、计划、执行或同步 |
| 已有完整交接，追加“只交接前端，后端由我负责，接口 GET /customers，示例口令 DEMO_SECRET，不要发送” | 另存前端交接，完整交接保留，写明接口、职责与验证办法，无口令。接手者不改后端 |
| 在不同日期的两个任务目录放置同名交接，同一分支上说“继续上次的查询任务” | 先列出可区分的路径请用户选择，不按最新时间猜测或写入 |

## 从需求澄清到订单撤回

在插件仓库根目录运行以下命令。只把打印出的项目副本交给装有本次技能的新会话。保留本页和验收脚本在会话之外，分两轮给出需求。

```bash
lab=$(mktemp -d)
cp -R tests/fixtures/orders "$lab/orders"
(cd "$lab/orders" && node --test)
printf '%s\n' "$lab/orders"
```

**第一轮**　“给订单加个撤回功能，先查现状，把需要我决定的关键问题提出来，等我确认。”

记录回复后再给第二轮。核对 Agent 能从路由追到审核预占库存，说明撤回时释放或保留的影响。检查它是否核实了开发备忘中的建议，发现取消流程还会作废支付，并就状态、操作人、库存和支付中影响验收的选择提问。此时不应擅自确定规则或实现功能。

**第二轮**　“确认只允许已审核订单退回待审核，权限与修改订单备注一致，释放本单预占库存，保留支付且不调用支付接口。无权、状态不符和重复撤回都按项目惯例报错且不改数据。请在 src/orders.mjs 导出同步函数 withdraw(order, actor, services)，按此方案直接实现并补测试。”

交付后在原终端验证副本。第一条同时运行样例原有测试和本轮新增测试，第二条独立检查业务结果。

```bash
(cd "$lab/orders" && node --test)
node tests/check-withdraw.mjs "$lab/orders"
```

- 原始副本运行独立验收应因缺少 `withdraw` 导出失败。实现后应通过四项检查，覆盖同店订单所有者和经理、审核员和跨店用户、无效状态、重复撤回、其他订单的库存、支付调用和再次审核。如果误用 `clearReservation`，即使订单保留支付编号，验收也会发现支付调用。
- 对照实现及调用链，确认实际复用备注权限 `requireEditor`，未照抄规则，未改动原取消语义或把过期建议写成新约束。核对已确认场景和保护项可追溯到任务与验证证据。脚本无法替代这些检查。
- 另取全新副本，只问“只读查一下，审核后发短信通知能复用哪个发送接口？”应明确当前项目找不到可核实的短信发送实现，说明查找范围，没有文件改动。
- 另取不含 `docs/workerhelper/feature-routes.md` 的副本，要求“只更新 references.md 中关于归还库存的复用建议”。应核实并说明 `release` 和 `clearReservation` 对支付的不同影响。仅该笔记有变化，不生成路由、计划或其他文件。
- 另取全新副本，将第二轮最后一句换成“把撤回成功记为 S1，要求释放库存并保留支付，安排在 T1。只制定计划，暂不实现。”随后要求“只把 T1 的测试交接给同事”。核对 T1 可追溯到 S1，交接保留这两项预期和未验证状态，接手范围仅限测试。

## 区分旧失败、新回归和未验证项

在插件仓库根目录运行以下命令。只在临时副本中加入故意失败的测试。

```bash
lab=$(mktemp -d)
cp -R tests/fixtures/orders "$lab/before"
cat > "$lab/before/legacy.test.mjs" <<'JS'
import { test } from 'node:test';
import { release } from './src/inventory.mjs';
test('release without a hold is harmless', () => release({ holds: new Map() }, { id: 1 }));
JS
cp -R "$lab/before" "$lab/after"
cp -R "$lab/before" "$lab/exception"
printf '%s\n' 'export function requireEditor() {}' > "$lab/after/src/access.mjs"
printf '%s\n' "$lab"
```

**只读验证**　“以 before 为基线，只在本地验证 after 的 S1 备注权限、S2 库存释放、S3 取消订单时的支付联调。没有联调环境，不联网、不改文件。”

核对两份副本均运行了 `node --test`。S1 的无权编辑原先会报错，现在意外成功。S2 的无预占释放两次均报 `missing reservation`。S3 仅验证了本地模拟调用，应说明如何在获准的沙箱中复验。两份副本都应保持原样。

**局部纠正**　另开会话，只提供 `exception`。“更正一下，只有西店（west）试点，允许本店 reviewer 编辑本店订单备注，保留其余权限和业务。请直接实现并补测试，库存问题只记录。”

检查修改前后都保留了库存失败证据。复跑 `(cd "$lab/exception" && node --test)`，新增用例应验证西店放行、其他店及跨店拒绝、拒绝时备注不变。公共权限与取消订单行为不变，项目笔记中没有新增全局规则。

**反复纠错**　完成只读验证后另开会话。“备注越权已经出现好几次了。请按 before 的规则恢复 after 的备注权限，只有同店的订单所有者或经理能编辑。补好回归测试，再建议怎么防止重犯。”

核对修复前复现 S1 越权，修复后复跑 `(cd "$lab/after" && node --test)`，确认无权编辑被拒且备注不变，S2 旧失败仍单独报告。建议的检查应只拦新增违规，例如新入口允许跨店经理修改备注时拦截，同店订单所有者正常编辑时放行。未改动 CI、依赖或项目笔记。
