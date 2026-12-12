# Katya Workflow

为 DeepSeek Harness 提供 Katya、Katya-Creator、Katya-LeaderPro 与 Katya Ultra 四个人格预设、工具步骤摘要，以及回答结束后的过程折叠和自动滚动。

包名：`@local/dsh-katya-workflow`，当前版本 **1.3.8**，面向 **DSH 0.3.0-rc.1**。

## 安装与开始使用

1. 在 DSH 的插件管理中添加仓库地址：<https://github.com/AkezI-T/dsh-katya-workflow>，也可以选择本地项目目录。
2. 安装或更新后，按 DSH 提示应用变更并重启 Host，再新建会话使用新的预设修订；已有会话继续使用启动时的修订。
3. 新建会话时选择 **Katya**、**Katya-Creator**、**Katya-LeaderPro** 或 **Katya Ultra**。需要女仆长分工与 Creator 工具时，选择 **Katya Ultra**。
4. 在 **设置 → Katya → 女仆团模型** 中确认 **工作模型** 的供应商和模型；**协调模型** 默认继承主会话，也可单独设置。
5. 在 **设置 → 通用 → 工作步骤展示** 中选择 **步骤摘要**，启用工具调用的摘要显示。
6. 在 **设置 → Katya** 中调整过程折叠、自动滚动及滚动时长。

聊天显示功能随插件挂载，可用于当前 profile 下的其他预设；Katya 人格只应用于选择了对应预设的会话。

## 聊天显示

### 步骤摘要

入口：**设置 → 通用 → 工作步骤展示 → 步骤摘要**。

每个 `run_code` 工具调用显示为一条摘要，例如：

> 运行代码 · 检查配置并定位问题 · 读取文件 4 · 编辑文件 1

- 优先展示调用中的 `description`，附带子调用分类、耗时和失败数量。
- 运行时可查看代码与输出，单个内容框高度为 120px，超出部分在框内滚动。
- 调用结束后自动收起内容，点击摘要行可重新展开。
- 其他工具和回复内容沿用 DSH 的渲染方式。

选择步骤摘要时，官方显示档位使用“完全展开”，由插件负责单次工具调用的收起。开启下方的“完成后仅显示最终回复”后，则使用官方“详细”档位的整轮折叠规则，步骤摘要继续生效。

### 完成后仅显示最终回复

入口：**设置 → Katya → 完成后仅显示最终回复**，默认 **关**。

开启后，回答进行时仍可查看工作过程；回答结束时收起工作步骤和中间回复，保留最终回复及可展开过程的入口。已完成的历史轮次也遵循这套显示规则。

这个开关会一次应用三项官方设置：

| 设置 | 启用后的值 |
| --- | --- |
| 工作步骤展示 | 详细 |
| 工作步骤收起时机 | 回答结束后 |
| 收起后显示的回复 | 仅最终回答 |

开启前会保存这三项原有设置，关闭时恢复。启用期间，收起规则由该开关统一控制；手动更换工作步骤展示档位时，会先退出此模式，再应用新档位。

### 回答结束后自动滚动到本轮问题

入口：**设置 → Katya → 回答结束后自动滚动到本轮问题**，默认 **开**。

回答结束并且布局稳定后，回到本轮最近的提问卡问答记录或中途插话，两者按出现顺序取最后一条。本轮没有这两类互动时，回到本轮首次提问。目标行停在对话区顶部下方约 12px。

- 只有仍停在对话末尾附近时才触发，已滚动到其他位置阅读时不自动定位。
- 等待或滚动期间，滚轮、触摸、指针或键盘操作会取消本次自动动作。
- 新一轮开始、切换会话、关闭功能或插件卸载后，旧滚动任务失效。
- 短回复按实际可用的滚动范围定位；空间不足时，问题可能无法贴近顶部，已经到达可滚动位置时则不再移动。
- 系统启用“减少动态效果”时直接定位。

**自动滚动时长**提供 **0.4、0.7、1、1.4、2 秒**五档，默认 **1 秒**。时间越长，滚动越慢。

### 设置保存位置

| 内容 | 保存位置 |
| --- | --- |
| 是否使用步骤摘要 | 浏览器本地存储 |
| 自动滚动开关与时长 | 浏览器本地存储 |
| “仅显示最终回复”的启用标记及原设置备份 | 浏览器本地存储 |
| 官方显示档位、收起时机、回复保留方式 | Host 用户设置 |
| LeaderPro 和 Katya Ultra 的女仆团模型与限制 | Host 插件配置 |

清除浏览器站点数据会清除本地偏好及备份。需要恢复此前的官方显示设置时，应先关闭“完成后仅显示最终回复”，再清理站点数据或卸载插件。

## 预设与人格

| 预设 | ID | 用途 |
| --- | --- | --- |
| Katya | `katya-workflow` | 日常编码与任务编排，使用 PTC 工具调用方式 |
| Katya-Creator | `katya-creator` | 在 Katya 基础上加入 DSH 运行时探查、插件管理及创作技能 |
| Katya-LeaderPro | `katya-leaderpro` | 女仆长负责讨论、核心调查与验收，女仆团负责拆解和实施；默认启用 Team |
| Katya Ultra | `katya-ultra` | 结合 LeaderPro 女仆团分工与 Creator 的运行时探查、插件管理和创作技能 |

四个预设共用 [persona.md](<persona.md>)。人格由 [persona-file.mjs](<persona-file.mjs>) 在挂载时读取；修改后重启 Host，使四个预设加载新的内容。LeaderPro 和 Katya Ultra 由同一模块按根角色与成员角色补充提示。

PTC 将工具目录呈现为 `run_code` 与生成的 SDK，可在一段程序中组织调用、并行和错误处理。预设需要宿主提供 PTC 运行环境。

Katya 与 Katya-Creator 的普通协作使用宿主提供的 `subagent` / `subagent_fork`、`list_agents`、`send_message` 和 `wait_agent`。Agent Teams 任务板由宿主提供，在根会话菜单中按会话启用；LeaderPro 和 Katya Ultra 默认启用 Team。持久终端 `terminal_*` 来自另外挂载的终端插件。

Katya-Creator 和 Katya Ultra 的创作技能从当前 DSH 安装中解析，随安装版本提供。插件管理能力依赖 profile 上下文；该上下文不存在时，对应工具停用。

### 自动选择压缩引擎

四个预设按 DSH 启动时的插件清单选择引擎。启用并通过 DSH 检查的 `dsh-compact-codex` 优先用于换窗，交接上限为 20,000 token，关闭空闲缓存保活（`keepalive: false`）。这些设置只作用于 Katya，不改变其他预设。

未安装、停用或被 DSH 跳过时，Katya 使用原生摘要压缩。安装、启停或卸载 Codex 后，请重启 DSH 并新建会话；运行中的会话不会中途切换引擎。

### LeaderPro 与 Katya Ultra 女仆团

两个预设共用分工、模型设置与限制。根角色（Leader / 女仆长）负责语义理解、与 Master 讨论、简要核心调查、文档编写与编辑和最终验收。文档工作由 Leader 根据成员提供的已核实事实、来源位置、验证结果与局限整理落盘；成员在文档工作中只提供事实。实施任务由女仆长先指派协调成员，协调成员拆解任务、划分写范围并组织实施；除文档工作与权限受阻接手外，任务拆解、编码、配置修改、其他文件生成和构建交给成员完成。执行成员与协调成员都承担实际工作，fork 继承上下文后也按成员角色执行。

成员遇到沙箱拒绝或需要超出当前权限的操作时，暂停受阻部分，将原工具与完整参数、工作目录、目标路径、拒绝信息、已完成效果和后续交接点报告给 Leader。Leader 确认交接和当前状态后，接手同一操作，沿工具提供的提权通道申请最小必要权限并说明理由；获批后完成受阻操作，将结果和当前状态通过消息交还原成员，后续工作由成员继续。成员在交接期间可推进互不重叠的独立工作；批准被拒绝时停止该操作并报告阻塞。权限接手所需的编码、配置修改、文件生成或构建由 Leader 执行，并遵守既有工具与沙箱规则。这套分工通过角色提示约束，提权审批与执行权限由宿主控制。

LeaderPro 和 Katya Ultra 会话默认启用 Agent Teams。新建或恢复任一预设的会话，或在开始前切换到其中一个预设时，Host 在没有已保存 Team 状态的情况下启用团队，并在首步执行前等待状态保存。已保存的显式关闭状态保持不变；关闭后需要从根会话菜单重新启用 Team 才能创建成员。职责提示随预设作用域生效，切换到普通 Katya 或 Katya-Creator 后移除。

Leader 使用 `subagent_coordinator` 创建协调成员，使用 `subagent` 或 `subagent_fork` 创建工作成员。Host 按根或成员身份补充职责提示，并按创建入口选择对应的模型。成员统一向根角色申请创建同级成员，新建成员由根直接创建，深度按根 **0**、成员 **1** 计算；整棵树共用累计成员上限。共享任务板按“读取最新任务与 revision → 认领 → 执行 → 完成”协作；任务就绪或更新任务板后，仍需通过名称消息启动空闲成员。保存的任务与 Team 模式不表示旧成员名册或邮箱会恢复。

两个预设的根与成员共用专用工具及等待提示：读取文本用 `read`，路径查找用 `glob`，内容搜索用 `grep`，手动修改用 `write` / `edit`；人工编辑采用小块修改，shell 承担职责范围内已授权的命令、构建、状态与检查。`wait_agent` 单次最多 30 秒，返回后处理输入并推进独立工作；禁止连续轮询或在 `run_code` 内用循环、Promise 链、反复等待延长阻塞。仅剩等待时结束回合，由通知或新消息唤醒；超时只表示等待窗口到期。职责、工具选择和等待纪律通过提示词约束生效，宿主工具的参数上限与执行权限仍由宿主决定。

共享人格还约定模型请求卡住时的通信纪律：`send_message` 回执只表示投递，`running` 不证明可响应，`inactive` 不单独证明完成。等待请求报错、超时或宿主取消并确认回合退出期间，停止反复发送催报、暂停、结束或继续消息；确认退出后只发一条简短消息续跑原任务。团队消息不能终止卡住请求，实际取消工具须存在且已获授权；未确认交接前不让替代成员并发写同一范围，已入队消息不可假定撤回。

在 **设置 → Katya → 女仆团模型** 中分别配置：

| 设置 | 创建入口 | 默认行为 |
| --- | --- | --- |
| 协调模型 | `subagent_coordinator` | 创建时继承主会话的供应商、模型、推理强度与输出 Token 上限，可单独指定 |
| 工作模型 | `subagent` / `subagent_fork` | 沿用已保存的女仆团模型设置；创建工作成员前须配置供应商和模型 |

指定模型时，从 DSH 模型目录选择供应商和模型；推理强度和最大输出 Token 可留空，采用所选模型的默认值。协调模型要恢复继承时，将供应商选回 **继承主会话设置**，再点击 **保存协调模型**。两个模型区分别保存；**恢复已保存值**用于放弃当前区域的草稿，模型目录加载失败时可使用 **重新加载模型**。

模型设置保存到 Host 插件配置，用于 LeaderPro 和 Katya Ultra 后续创建的成员。已创建成员保留创建时的设置，根对话模型仍由会话设置控制。创建工具不接受逐成员模型覆盖。

#### 女仆团限制

入口：**设置 → Katya → 女仆团限制**。两项设置仅作用于 **LeaderPro** 和 **Katya Ultra**，覆盖根会话下的整棵成员树，普通 Katya 与 Katya-Creator 使用宿主限制。

| 设置 | 默认值与作用 |
| --- | --- |
| 最大成员深度（`memberMaxDepth`） | 默认 **1**，仅允许 **0** 或 **1**；该值是整树统一的绝对深度上限，根会话为 **0**、成员为 **1**。**0** 禁止新建成员，**1** 允许根创建直接成员；成员需向根申请创建同级成员 |
| 累计成员上限（`memberMaxCount`） | 默认 **8**，填写正安全整数；累计整棵树所有层级实际已发布到成员目录的成员，根会话不计入 |

点击 **保存团队限制** 即可独立保存两项限制，无需先选择供应商或模型。限制与两种模型设置分别校验、保存到 Host 插件配置。

有效深度取 Katya 设置与 Host 深度上限中更严格的值，Host 默认深度上限为 **1**。深度与累计成员数均按整棵树统一计算；各成员共用根的额度，成员新增同级需由根创建。

累计成员数在成员结束后仍保留，恢复根会话后继续按已有成员目录计算；启动失败且未进入成员目录的成员不计数。调整上限时保留已有成员，运行中的成员继续执行；当新上限小于或等于当前已有成员数时，禁止继续新建。向已有成员发送消息或继续其工作不会增加累计数。

Host 的 `maxActiveSubagents` 默认也是 **8**，限制的是同时驻留容量；Katya 的累计成员上限限制整树已创建总数，成员结束后不会释放累计名额。宿主的驻留容量及其他更严格上限仍另行适用。

### Shell

Windows 使用包内 [custom-bash.mjs](<custom-bash.mjs>) 提供的 Git Bash 工具，需要本机安装 Git for Windows 或可用的 Bash。插件按本机环境探测可执行文件；Windows 专属操作可使用 PowerShell 工具。

非 Windows 平台使用官方 Bash 工具。

### 工具说明语言

插件在 profile 范围内注册工具说明约定：工具调用的 `description` 跟随 Master 使用的语言，并说明该步骤要达成的目标。此约定可用于当前 profile 下的其他预设。

## 开发

聊天界面与公共 Host 源文件位于 [src/client.js](<src/client.js>) 和 [src/index.js](<src/index.js>)，运行入口是 [lib/client.js](<lib/client.js>) 与 [lib/index.js](<lib/index.js>)。LeaderPro 和 Katya Ultra 共用的委派模块位于 [src/leaderpro.js](<src/leaderpro.js>)，由构建生成运行入口 [lib/leaderpro.js](<lib/leaderpro.js>)。

在项目目录运行：

```
node tools/build.mjs
node tools/check-bundle.mjs
node tools/check-behaviour.mjs
node tools/verify-manifest.mjs
```

- **build**：同步源文件到运行产物，并检查 JavaScript 语法。
- **check-bundle**：检查浏览器模块的注册形状。
- **check-behaviour**：使用模拟 DOM 检查设置、摘要渲染及自动滚动行为。
- **verify-manifest**：列出运行入口、导出、预设 patch 和 locale JSON 的存在性与格式检查结果。

行为检查不启动真实浏览器，不能替代页面上的交互验证。修改客户端后需重新生成运行产物，并重新加载客户端脚本。[lib 产物](<lib/client.js>)随仓库提交，DSH 从仓库安装时不运行项目构建。

### 文件导航

| 文件 | 用途 |
| --- | --- |
| [cordis.patch.yml](<cordis.patch.yml>) | Katya 预设 |
| [katya-creator.patch.yml](<katya-creator.patch.yml>) | Katya-Creator 预设 |
| [katya-leaderpro.patch.yml](<katya-leaderpro.patch.yml>) | Katya-LeaderPro 预设 |
| [katya-ultra.patch.yml](<katya-ultra.patch.yml>) | Katya Ultra 预设 |
| [plugin.patch.yml](<plugin.patch.yml>) | 插件挂载入口，行 ID 为 `katya` |
| [src/client.js](<src/client.js>) | 步骤摘要、Katya 设置页与自动滚动 |
| [src/index.js](<src/index.js>) | Host 插件、女仆团模型设置与工具说明语言约定 |
| [src/leaderpro.js](<src/leaderpro.js>) | LeaderPro 和 Katya Ultra 共用的委派工具、角色提示与默认 Team |
| [package.json](<package.json>) | 包信息、导出和 bundle 声明 |
| [构建脚本](<tools/build.mjs>) | 生成运行产物 |
| [注册检查](<tools/check-bundle.mjs>) | 检查客户端模块注册 |
| [行为检查](<tools/check-behaviour.mjs>) | 本地模拟行为检查 |

## DSH 0.3.0-rc.1 适配

本包 1.3.8 面向 DSH 0.3.0-rc.1，四个预设均以官方 PTC 为基础。Katya-Creator 和 Katya Ultra 加入官方 Creator 的运行时探查、创作技能和插件管理入口；LeaderPro 和 Katya Ultra 通过同一 Host 模块提供成员职责、协调与工作模型设置及默认 Team。

| 项目 | 1.3.8 行为 |
| --- | --- |
| PTC | 直接挂载 `@deepseek-ai/dsh-tool-registry-ptc` |
| 子代理模型 | Katya 与 Creator 使用 `modelSelection` / `modelDiscovery`；LeaderPro 和 Katya Ultra 分别使用协调模型和工作模型 |
| 子代理中断 | 与官方一致设置 `interrupt: false` |
| Ralph | 由官方可选 `@deepseek-ai/dsh-experimental-ralph-bundle` 提供，普通长期任务使用 goal 工具 |
| Office | 四个预设均挂载 `tool-document`；加载 Office 技能后提供渲染、转换与重算工具 |
| Team | 使用名称通信；Katya 与 Creator 按根会话启用共享任务板，LeaderPro 和 Katya Ultra 默认启用 |
| Katya 定制 | 共享人格、Windows Git Bash、步骤摘要、完成后折叠和回复回跳 |

预设沿用官方 PTC 的通用 workflow 停用设置；Ralph bundle 独立提供自己的工作流引擎。Creator 的技能目录按官方表达式从当前安装解析。四个预设显式保留 `applyPatch: false`，不随新版默认值开启。

运行依赖由 DSH 提供，manifest 声明 `@deepseek-ai/cordis ~4.2.0-alpha.1`、`@deepseek-ai/schemastery ~3.20.0-alpha.1` 与 `@deepseek-ai/dsh-tools ^0.3.0-rc.1`。LeaderPro 和 Katya Ultra 依赖宿主的本地 spawn/fork、成员参数解析、Agent Teams、预设作用域及首步生命周期接口；升级 DSH 后需重新核对这些契约。

## 兼容边界

聊天显示功能依赖当前 DSH 的设置表单、界面扩展位置与聊天区结构。子调用收起和自动滚动使用宿主的 DOM 标记；DSH 升级后应重新检查这两项行为。

过程折叠沿用官方规则，受中途输入、异常结束及手动展开状态影响。现有行为检查覆盖部分模拟 DOM 行为；构建和冷检查不能验证真实页面交互、实际模型请求或女仆团的完整运行，也未建立 DSH 跨版本兼容保证。

## 许可

本项目使用 [MIT 许可](<LICENSE>)。[custom-bash.mjs](<custom-bash.mjs>) 源自 [xiaobright/dsh-anchored-standard](https://github.com/xiaobright/dsh-anchored-standard)，许可归属与移植范围见 [NOTICE](<NOTICE>)。
