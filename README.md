<p align="center">
  <img src="docs/images/cover.svg" alt="Leantime 项目协作 · 个人身份、按项目授权、提交前预览" width="100%">
</p>

<p align="center">
  <a href="docs/quickstart.md"><b>快速开始</b></a> ·
  <a href="docs/team-guide.pdf">三页图解</a> ·
  <a href="https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip"><b>下载 Windows 完整包</b></a> ·
  <a href="https://github.com/andyMemory/leantime-team-skill/releases/download/v1.2.0/leantime-team-1.2.0.zip">仅下载 Skill</a> ·
  <a href="docs/permissions.md">权限和审批</a> ·
  <a href="docs/web-tasks.md">网页操作</a> ·
  <a href="https://github.com/andyMemory/leantime-team-skill/issues/new?template=feedback.yml">提 Issue</a>
</p>

# 用对话处理 Leantime 项目

想知道「这周我该先做哪件事」，可以直接问 AI。要把一次评审拆成计划，也可以让它查已有目标、列出里程碑，再把每项任务的主责、时间和验收条件整理给你确认。

**Skill** 帮你把需求说清楚，**团队 MCP** 用你的个人账号查询和提交。启用个人自助接入的团队里，普通成员、负责人和经理都能使用。没有加入项目也可以完成绑定。

## 快速开始

| 你想怎么用 | 从这里开始 |
| --- | --- |
| 让电脑上的 AI 帮忙安装 | [复制这段安装指令](docs/agent-install.md)，让它完成下载、核验和配置 |
| Windows 上查任务、改进度 | [下载 Windows 完整包](https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip) · [校验文件](https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip.sha256) · [三步连接](docs/quickstart.md) |
| 先用 AI 整理计划草稿 | [只下载 Skill](https://github.com/andyMemory/leantime-team-skill/releases/download/v1.2.0/leantime-team-1.2.0.zip)，适合支持技能导入的工具 |
| 已有其他 MCP 客户端 | [手动连接指南](docs/setup.md) · [工具速查](skills/leantime-team/references/tools.md) |
| 习惯用网页 | [在任务看板更新、转交和拆子任务](docs/web-tasks.md) |

**Windows 完整包已经含有 Skill 和连接程序。** 准备 [Node.js 24.x LTS](https://nodejs.org/en/download)（至少 24.5），连上团队内网，完整解压。双击 `Setup.cmd`，粘贴团队通知中的连接地址，核实网关后，在本机隐藏输入框填写自己的个人令牌。双击 `Check.cmd` 复查。

安装好 Codex CLI 可以直接双击 `Start-Codex.cmd`。DeepSeek Harness 和 WorkBuddy 可使用安装后生成的配置。豆包工作可先试用 Skill 整理草稿。[查看各工具的具体用法和验证范围](docs/quickstart.md#哪些-ai-工具能用)。

> 用 Leantime 只查我的姓名、能看到的项目和本周由我负责的未完成任务。按到期日排序，不要修改任何内容。

## 可以直接这样问

| 我想做的事 | 发给助手的话 |
| --- | --- |
| 查今天的工作 | 列出我今天要交接的任务，把已逾期、缺前置、未设截止分开。 |
| 报告进展 | 把我刚才选的任务改为进行中，先给我看修改前后，别动排期。 |
| 处理缺陷 | 帮我区分已确认的根因和待验证假设，再检查关闭前还缺什么。 |
| 新建研发项目 | 带我从目标开始拆里程碑。每次只问最重要的两件事，先拆第一轮。 |
| 在已有项目发新版本 | 帮我找到这个方向原有的目标，沿用它准备下个版本的里程碑。先只看预览。 |
| 申请主任务 | 我要独立负责其中一项复测。帮我确认有没有重复任务，再写申请给方向负责人看。 |
| 准备交付计划 | 检查各批数量、首件放行条件和验收节点，先给草稿。 |
| 评估改期 | 对比现行计划和批准基准，标出受影响的交接，先别改日期。 |

## 一个研发项目怎样连续发布

![同一方向的多个版本共用目标，任务申请在批准后创建](docs/images/shared.svg)

同一方向可以有多个目标。版本迭代时，沿用已经确定的目标，在它下面新增带版本号的里程碑。助手会根据项目实时返回的方向和版本补齐前缀，无需手工维护项目清单。具体步骤见[共享研发与发布](skills/leantime-team/references/shared-research.md)。

## 谁能做什么

团队 MCP 每次操作都会核对项目成员关系和本人角色。已激活的个人账号可以连接，能看的项目取决于团队开放范围和本人已加入的项目。主任务可以直接归到里程碑下，子任务由主任务拆出。具体申请、审批和转交示例见[任务权限说明](docs/permissions.md)。

| 操作 | 成员 | 产品负责人 | 项目经理 |
| --- | :---: | :---: | :---: |
| 看本人已加入、获授权的项目 | ✓ | ✓ | ✓ |
| 修改任务内容、状态、缺陷，转交或拆子任务 | 仅本人主责 | 仅本人主责 | 仅本人主责 |
| 评论、申请变更 | 按权限 | 按权限 | 按权限 |
| 在允许立项的产品线建项目 | — | 需有建项权 | 需有建项权 |
| 拆解目标、里程碑和执行任务 | — | 本人负责且未锁定 | 授权项目 |
| 调整研发项目、里程碑与迭代日期 | — | 本人负责且未锁定 | 授权项目 |
| 修改已有任务的起止、截止或迭代 | 仅本人主责，需批准 | 仅本人主责，按规划权处理 | 仅本人主责 |
| 在统一研发项目申请新的主任务 | 申请本人负责 | 可申请 | 可申请 |
| 审核主任务申请 | — | 本方向 | 授权项目 |
| 调整交付节点、批准基准、处理其他申请、关闭项目 | — | — | 授权项目 |

**统一研发项目**中，产品负责人可兼管多个方向，每个方向有一位主要负责人和可选的共同负责人。两者都能规划本方向并验收里程碑。整个项目的日期、共享迭代和基准由经理维护。普通成员可看各方向、申请主任务，批准后任务归申请人。任何人都不能批准自己提出的主任务申请。

**需要延期时**，任务主责提出具体时间，经理批准后，主责按原方案确认执行。经理无法直接改动同事的任务。主责本人已有相应规划权时，可以直接准备本人任务的改期预览。

接入已有项目不自动获得新建项目权限。同一个人可以在一条产品线负责立项，在另一项目里作为普通成员参与。实际权限取决于服务配置、当前项目成员关系、原生权限和任务主责。只读或已关闭的项目不能通过这套工具写入。

## 立项时会问什么

![研发从指标走到实测，交付从交付物走到签收](docs/images/planning.svg)

[研发与交付引导](skills/leantime-team/references/planning.md) 会复用已提供的信息，缺少关键事实时再问。目标可以是数值降低，也可以是比例提升。允许先拆近期任务，后续里程碑没有任务时会标出来。交付项目另外核对分批数量、交付日期和放行条件。

## 提交之前看得到什么

![任务转交对话示意，主责变化，日期与子任务保持不变](docs/images/preview.svg)

Skill 展示完整变更并等待本人确认。服务端只接受本人名下、未过期的预览号，提交时重查权限和对象。预览当前有效期为 15 分钟。任务已经转交，原主责就不能再用旧预览修改它。遇到网络超时，先查同一份回执。

**权限边界**　Skill 负责引导和征求确认。Team MCP 服务端负责限制实际操作。预览号本身不能证明有人读过内容，不能替代独立审批流程。个人令牌在其他接口上仍受原生账号权限约束，管理员应按最小权限配置账号。

## 问题和建议

先[看看已有反馈](https://github.com/andyMemory/leantime-team-skill/issues)。如果没有相同问题，请[在 GitHub 提 Issue](https://github.com/andyMemory/leantime-team-skill/issues/new?template=feedback.yml)，写清客户端、步骤、预期和实际结果。请用虚构内容复现。涉及个人账号、真实业务或安全问题时请私下联系管理员。

## 更多入口

- [检查连接和版本](docs/setup.md#验证与排查) · 若已从仓库拉取，可用 `node client/doctor.mjs` 只读诊断
- [查任务、交接和缺陷验证](skills/leantime-team/references/work.md)
- [申请改期、批准基准、验收和关闭](skills/leantime-team/references/review.md)
- [个人令牌、连接故障、更新和卸载](docs/setup.md)
- [支持范围与测试清单](docs/verification.md)

此 Skill 的基础流程适配 Team MCP 1.x。统一研发和主任务申请需要 1.1 或更高的兼容版本，且项目已配置对应规则。请勿将真实项目、人员名单、令牌、私有地址或业务截图提交到此仓库或公开反馈中。
