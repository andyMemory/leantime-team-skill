# 让电脑上的 AI 帮你安装

适用于能在本人 Windows 电脑上下载文件、运行命令的本地助手。只会聊天的工具可以解释步骤，实际安装请按[三步快速开始](quickstart.md)操作。

## 复制给 AI

> 请从 https://github.com/andyMemory/leantime-team-skill 为这台 Windows 电脑安装 Leantime 团队 MCP 和 Skill。按仓库 docs/agent-install.md 做，核对最新发布包的 SHA-256，检查 Node.js 24.x LTS（至少 24.5），缺少时从 https://nodejs.org/en/download 安装。保留已有配置。需要输入内网地址和个人令牌时让我在本机 Setup.cmd 自己操作，别在对话中问我要令牌。最后只读核对身份、可见项目和本人任务，不做任何写入。

团队内网地址在内部通知中。安装包可以从公开仓库下载，连接团队服务需要公司内网和每个人自己的账号。请勿把令牌贴进助手对话。

## 给执行安装的助手

1. **确认平台和已有配置。** 确认用户使用 Windows、选择的客户端支持本机工具。避免复制绑定文件或覆盖已配置的 MCP 连接。保留原有 Node、客户端和工作目录。
2. **检查 Node。** 运行 `node -v`。完整包使用 24.x LTS，最低 24.5。缺少时经用户允许，从 [Node.js 官方下载](https://nodejs.org/en/download)安装合适架构的 24.x。若电脑已有其他主版本，优先并存，用[官方 24.x 发行目录](https://nodejs.org/dist/latest-v24.x/)里的 Windows ZIP 和同版 `SHASUMS256.txt` 核对文件。可以把核验过签名的 24.x `node.exe` 放在当前用户的 `%LOCALAPPDATA%\LeantimeTeam\Node24\` 下，无需替换全局环境。
3. **获取完整包。** 在 [GitHub Releases](https://github.com/andyMemory/leantime-team-skill/releases/latest) 同一次发布中取 [Windows ZIP](https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip) 和[对应的 SHA-256](https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip.sha256)。对照发布页的摘要，用 `Get-FileHash -Algorithm SHA256` 校验。校验不符就停止。请勿用仓库源码压缩包替代正式安装包。
4. **解压到新的本机目录。** 例如 `%LOCALAPPDATA%\LeantimeTeam\releases\版本号\`。保留 `LeantimeTeam` 的完整目录结构。执行 `Config.cmd` 生成配置示例，或按下文运行非交互命令。不要改变系统脚本策略、网络代理、系统证书或全局 MCP 配置。
5. **由本人完成绑定。** 提醒用户在自己的电脑上双击 `Setup.cmd`。第一项输入为团队内网地址。显示证书验证通过后，由本人到可信的 Leantime HTTPS 网页创建个人令牌，并亲自在隐藏输入处填写。让用户核对姓名后输入 `Y`。请勿录屏、截图、读取剪贴板、记录令牌或尝试导出本机身份。用户只需要回复已完成。
6. **接上指定的客户端。** Codex CLI 用户可从 `Start-Codex.cmd` 启动独立会话。DSH 和 WorkBuddy 用户参见[接入表](quickstart.md#哪些-ai-工具能用)。手动合入配置之前，先备份目标文件，仅新增确认过的连接，保留其他设置。遇到同名连接先核对。若仅导入 Skill，使用完整包中的 Skill ZIP。
7. **只读验收。** 本机 `Check.cmd` 显示本人和 26 个工具，再在新会话中只调用 `team_context`、`team_projects` 和 `team_tasks`。只核对身份、可见范围和本人任务，不建测试项目或任务。账号已连接且没有项目是正常结果。若操作失败，说明停在哪一步，勿将真实日志上传到公开 Issue。

## 供本地助手执行的命令

以下 PowerShell 命令假设你已在解压后的 `LeantimeTeam` 目录。仅生成本机配置和检查内网网关。地址通过本机交互输入，不需要任何令牌。

```powershell
$bridge = Join-Path (Get-Location) 'client\Bridge.ps1'
powershell.exe -NoProfile -NonInteractive -File $bridge -Config
if ($LASTEXITCODE -ne 0) { throw 'Configuration failed' }
$server = Read-Host 'Team HTTPS endpoint'
powershell.exe -NoProfile -NonInteractive -File $bridge -Network -Server $server
if ($LASTEXITCODE -ne 0) { throw 'Gateway check failed' }
```

没有地址时，把这一步留给本人运行 `Setup.cmd`，它也会验证网关。脚本执行被系统策略阻止时，请按组织规定处理。

## 不通过 Windows 完整包使用

若只需要写计划草稿，可下载[通用 Skill ZIP](https://github.com/andyMemory/leantime-team-skill/releases/download/v1.2.0/leantime-team-1.2.0.zip)。其他操作系统和已部署可信 HTTPS 的团队可参考[通用接入说明](setup.md)。原生网页仍可独立使用。
