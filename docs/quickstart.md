# 用 AI 处理 Leantime 任务

[下载三页图解](team-guide.pdf) · [任务权限和审批](permissions.md) · [网页操作与验收](web-tasks.md) · [提交 Issue](https://github.com/andyMemory/leantime-team-skill/issues/new?template=feedback.yml)

Skill 帮你把需求写成计划草稿。要查实时进展或提交修改，需通过团队 MCP 连接本人的 Leantime 账号。

第一次连接，先让助手查一件你知道答案的事。确认它认得你的账号、看得到正确的项目，再请它准备修改。

> 只查询我的姓名、可用项目和本周由我负责的未完成任务。按到期日排序，标出需要别人先完成的事项。不要修改任何内容。

## 选对安装方式

| 你手上有什么 | 从哪里开始 |
| --- | --- |
| 管理员发的 Windows 内网包，解压后有 `Setup.cmd` | 包内已带 Skill 和连接工具，直接按下方三步操作。 |
| 只有 GitHub 下载的 [通用 Skill](https://github.com/andyMemory/leantime-team-skill/releases/latest) | 可先整理目标和任务草稿。要查询或写入，需由管理员开通 Team MCP，再按[通用连接说明](setup.md)配置个人身份。 |
| 只用网页 | 从[任务看板](web-tasks.md)打开本人任务。网页角色和团队 MCP 权限分别配置。 |

GitHub 的通用包不含内网连接配置或个人令牌。如果团队发放专用包，请从团队内部领取。不要使用其他人绑定过的目录。

## Windows 内网包，三步开始

1. **完整解压。** 连上团队内网，把管理员提供的原包解压到固定的本地目录。准备 [Node.js](https://nodejs.org/en/download) 24.x，至少 24.5。可在终端输入 `node -v` 检查。
2. **绑定本人。** 用可信的 HTTPS 网页登录 Leantime，从右上角进入「账户设置 → 个人访问令牌 → 创建令牌」。为这台设备单独创建。双击 `Setup.cmd`，只在本机隐藏输入框粘贴令牌。核对姓名和权限，正确后输入 `Y`。双击 `Check.cmd`，1.1 版应能发现 26 个工具。
3. **打开常用助手。** 选下表中的一种方式，新开会话，复制页首的只读提问。能查到本人权限，待办为空也可能是正常结果。若姓名或范围不对，先停止操作，联系管理员核对账号和项目成员关系。

## 哪些 AI 工具能用

| 客户端 | 怎么接入 | 验证范围 |
| --- | --- | --- |
| **Codex CLI** | 安装并登录客户端后，双击 `Start-Codex.cmd`。在打开的会话输入 `$leantime-team`，选择「Leantime 项目协作」。 | 隔离环境识别到 Skill 和 26 个工具。 |
| **DeepSeek Harness（DSH）** | 使用已配置模型的本地 DSH，从解压目录下的 `workspace` 运行下方命令。DeepSeek 网页聊天无法执行这条本机命令。 | 隔离环境已验证连接和 26 个工具的发现。 |
| **WorkBuddy** | 从「插件 → MCP 服务器 → 配置 MCP」合入 `连接示例/workbuddy.json` 中的连接。再从「技能 → 添加技能 → 上传技能」选择包里的通用 Skill ZIP。 | 有官方配置入口，尚未在该内网环境完成联调。 |
| **豆包工作** | 在技能管理中试用本地 Skill 文件，先整理目标、验收标准和任务草稿。查询与提交请用已接入的客户端。 | 未验证直连该内网 MCP。 |

**DSH 示例**　在 `workspace` 文件夹打开终端后运行。此命令会请求模型，只用于核对身份和权限。

```powershell
dsh headless --patch "..\连接示例\dsh.yml" "用 leantime-team 只读核对本人身份和授权范围，不修改任何内容。"
```

`Setup.cmd` 生成与本机路径相符的「连接示例」。移动目录后运行 `Config.cmd` 重新生成。合并客户端配置时保留已有连接，若出现同名项，先核对再替换。内网限制只适用于团队服务，模型仍可能联网。请按所在组织的数据规范选择模型与输入内容。

各工具的官方说明见 [Codex MCP](https://developers.openai.com/codex/mcp/)、[Codex 技能目录](https://developers.openai.com/codex/skills/)、[DSH MCP](https://deepseek-harness.github.io/deepseek-harness/guide/mcp-memory)、[DSH 技能](https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/skills)、[WorkBuddy MCP](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/MCP-Guide)、[WorkBuddy 上传技能](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)和[豆包工作技能管理](https://www.feishu.cn/content/article/7677519271848610746)。

## 可以直接复制的四句话

| 目的 | 这样说 |
| --- | --- |
| 更新进展 | 把我刚选的任务标为进行中，补充“第一轮数据已整理”。保留排期，先让我看预览。 |
| 拆子任务 | 在我负责的这条主任务下新增“复核异常样本”，由我负责。先查重，等我确认。 |
| 做研发计划 | 查找已有目标，问清现状、目标值和测量方式，再按下个版本拆里程碑、主责、时间和验收条件。只出草稿。 |
| 转交任务 | 我想转交这项任务。先列出可选接手人，再分开说明哪些子任务要另行交接，哪些日期保持不变。 |

Skill 负责引导你补齐信息，团队 MCP 按本人身份和当前主责校验。修改前看清对象、负责人、时间和影响再确认。提交超时先问「请查刚才那次操作的回执，不要重复提交」。申请、批准和实际保存的区别见[审批说明](permissions.md)。

## 遇到问题

- **只有 Skill，没有实时数据**　核对团队服务是否已开通、当前客户端是否加载连接。内网版先运行 `Check.cmd`。证书或脚本策略报错时请联系管理员。
- **有任务却改不了**　确认自己仍是当前主责，查看项目是否已关闭、计划是否锁定。网页和团队 MCP 的权限可能不同。
- **发现故障或想提建议**　[先查已有 Issue](https://github.com/andyMemory/leantime-team-skill/issues)，再[提交反馈](https://github.com/andyMemory/leantime-team-skill/issues/new?template=feedback.yml)。写清客户端与版本、卡住的步骤、预期和实际结果。公开反馈只用虚构例子。不要贴令牌、真实姓名、业务内容、内网地址、完整日志或原始截图。账号开通和敏感问题请私下联系管理员。
