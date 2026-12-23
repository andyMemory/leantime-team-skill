# 连接自己的 Leantime 账号

> Windows 用户请直接从 GitHub 下载[完整客户端](https://github.com/andyMemory/leantime-team-skill/releases/latest/download/LeantimeTeam-Windows.zip)，按[三步快速开始](quickstart.md)操作。下面的通用配置面向其他已具备可信 HTTPS 证书的部署。

## 确认服务可用

从团队内部通知取得完整的 Team MCP 地址。服务端需要额外安装 Team MCP 插件。Leantime 个人设置里展示的通用 `/mcp` 地址和 `/mcp/team` 是两个入口。本指南使用后者。核对 HTTPS 域名后再输入个人令牌。不要将凭据放在 URL、仓库、聊天、截图或命令行参数中。

在 Leantime 3.17.0 右上角打开个人菜单，进入「账户设置 → 个人访问令牌 → 创建令牌」。为当前设备单独命名，妥善保管只显示一次的值。离职、遗失设备或怀疑泄露时，立即在同一页撤销该令牌。

## 安装通用 Skill

**直接安装**　从 [GitHub Releases](https://github.com/andyMemory/leantime-team-skill/releases/latest) 下载 `leantime-team-版本号.zip` 和对应的 `.sha256` 校验文件，用 `Get-FileHash` 或 `sha256sum` 核对摘要。下载页中的 `Source code` 是整个仓库的快照。安装时只需把包里的 `leantime-team` 文件夹放到下面一个位置。已有同名目录时先备份个人修改。

| 适用场景 | 安装后能直接看到的文件 |
| --- | --- |
| 在本人所有项目使用 | `~/.agents/skills/leantime-team/SKILL.md` |
| 只在一个可信项目中试用 | `<项目根目录>/.agents/skills/leantime-team/SKILL.md` |
| 已使用单独的 Codex 配置目录 | `<CODEX_HOME>/skills/leantime-team/SKILL.md` |

新开会话，输入 `$leantime-team`，确认能选到「Leantime 项目协作」。采用项目安装时，从该项目目录启动。Windows 上临时修改 `HOME` 或 `USERPROFILE` 可能仍会读取系统登记的用户目录。需要隔离试用时，优先选择项目安装或已有的独立 `CODEX_HOME`。不要重复安装同名 Skill。

**适合跟随仓库更新**　先拉取仓库，再把技能目录链接至 Codex。以下方式只适用于目标位置不存在时。选择一种安装方法即可。

```sh
git clone https://github.com/andyMemory/leantime-team-skill.git
cd leantime-team-skill
```

在 Windows 上，从仓库根目录打开 PowerShell，运行以下命令。

```powershell
$skills = Join-Path $HOME '.agents/skills'
New-Item -ItemType Directory -Path $skills -Force | Out-Null
$target = Join-Path $skills 'leantime-team'
if (Test-Path -LiteralPath $target) { throw '已存在同名技能，请先检查。' }
New-Item -ItemType Junction -Path $target -Target (Resolve-Path './skills/leantime-team').Path
```

在 macOS 或 Linux 上，从仓库根目录运行以下命令。

```sh
mkdir -p "$HOME/.agents/skills"
dest="$HOME/.agents/skills/leantime-team"
if [ ! -e "$dest" ] && [ ! -L "$dest" ]; then
  ln -s "$PWD/skills/leantime-team" "$dest"
fi
```

其他客户端按其文档指定的技能目录安装。只使用支持分层读取 `SKILL.md` 和 `references/` 的客户端。不要在公开目录写本地配置。

## 连接方式 A · Codex 或其他 HTTP 客户端

在支持 Streamable HTTP 的客户端创建一个连接，命名为 `leantime_team`。令牌由客户端的密钥存储或启动进程的环境变量 `LEANTIME_TEAM_TOKEN` 提供。Codex CLI 可以用以下命令，先把示例域名替换为管理员确认的域名。

```sh
codex mcp add leantime_team --url https://team.example.org/mcp/team --bearer-token-env-var LEANTIME_TEAM_TOKEN
```

以下是等价的 Codex 配置，二选一。

```toml
[mcp_servers.leantime_team]
url = "https://team.example.org/mcp/team"
bearer_token_env_var = "LEANTIME_TEAM_TOKEN"
```

在个人终端里临时运行 Codex 时，可用以下方式隐藏输入。令牌只传给当前进程和启动的子进程。不要在共享终端或不可信工作目录中运行。图形客户端无法自动继承新开的终端环境，优先使用受信任的密钥管理器注入环境变量，然后重新启动客户端。

<details><summary>PowerShell 临时启动</summary>

```powershell
$privateValue = Read-Host '在此输入自己的个人令牌' -AsSecureString
try {
  $env:LEANTIME_TEAM_TOKEN = [System.Net.NetworkCredential]::new('', $privateValue).Password
  codex
} finally {
  Remove-Item -LiteralPath Env:LEANTIME_TEAM_TOKEN -ErrorAction SilentlyContinue
  $privateValue.Dispose()
}
```

</details>

<details><summary>Bash 临时启动</summary>

```bash
(
  read -rsp '个人访问令牌 ' LEANTIME_TEAM_TOKEN
  printf '\n'
  export LEANTIME_TEAM_TOKEN
  codex
)
```

</details>

参见 [Codex MCP 连接](https://developers.openai.com/codex/mcp/) 和 [Skills 安装目录](https://developers.openai.com/codex/skills/)。不要把令牌写入固定的 `http_headers` 字段或 shell 启动脚本。

## 连接方式 B · 只支持 stdio 的客户端

拉取完整仓库，安装 Node.js 24.2 或更新的 24.x。启动命令为 `node`，参数为 [client/stdio.mjs](../client/stdio.mjs) 的本地绝对路径。通过客户端的环境变量设置以下两个值，配置时避免共享给其他成员或其他工具。

| 变量 | 值 |
| --- | --- |
| `LEANTIME_TEAM_URL` | 团队通知中的完整 HTTPS 地址，路径严格为 `/mcp/team`，无查询参数、片段或尾部斜杠 |
| `LEANTIME_TEAM_TOKEN` | 本人的 Leantime 个人令牌，由受信任的密钥来源注入 |

接入工具只支持此团队服务提供的 JSON 响应及 `team_` 工具。默认禁用重定向，不重试，不创建本地监听端口，无需安装依赖。未实现通用 OAuth、SSE 长连接或其他 MCP 服务代理。使用方式 A 时不用启动它。

## 验证与排查

**可选的只读连接检查**　如果已拉取仓库、安装 Node.js 24.2 以上并在当前进程设置了上述两个环境变量，可以从仓库根目录执行

```sh
node client/doctor.mjs
```

它会核对 HTTPS 连接、服务版本、基础版本的 25 个工具或 1.1、1.2 版本的 26 个工具和个人身份授权。唯一调用的业务工具是 `team_context`，不会读取项目或任务，也不打印姓名、站点地址和令牌。它使用当前终端的配置，不能代替客户端本身的身份核对。

发起只读请求“使用 $leantime-team 查看我的身份、产品线和本人任务”。按以下顺序核对结果。

1. 服务名为 `leantime-team`，有 `team_context`、`team_projects`、`team_tasks` 和 `team_apply`。缺少前缀工具时先确认连接路径和客户端是否读完工具列表。
2. 身份是自己。成员看不到“可建项”符合预期。空列表可以是正常情况。项目缺失时请核对本人是否已加入开放项目、是否有查看权限。
3. 401 或 403 时核对个人令牌是否过期或被撤销，以及 HTTPS 代理是否保留身份头。503 时请管理员核对服务配置。不要为了解决连接问题关闭 TLS 验证。
4. 提交超时先查同一预览号的回执。已提交就回读业务对象，禁止重新创建相同请求。预览失效则重新核对并确认。

## Windows 绑定与更新

Windows 完整包校验证书指纹、内网地址和有效期。新版使用 Windows 当前用户的 DPAPI 保护本地连接。令牌、服务地址和网关公开证书一同保存在个人配置中，配置示例里只有启动命令和路径。请仅在本人设备和信任的客户端使用。团队内网的自签证书只在独立的 Node 进程使用，不修改系统信任库。证书轮换后请使用团队确认的新版本。

`Network.cmd` 不读个人配置，可单独测试网关。移动目录后运行 `Config.cmd` 再更新客户端路径。若设备遗失，在 Leantime 网页撤销对应令牌。停用后可删除个人目录下的 `%LOCALAPPDATA%\LeantimeTeam\LAN-v2\identity.dpapi`。更换用户必须重新绑定。旧版内网包的绑定不会自动导入。

## 更新与撤销

链接安装的用户在仓库根目录先看版本变更，确认来源后执行 `git pull --ff-only`，新开会话。手动安装的用户核对新包并替换整个技能文件夹，不把旧文件混进新版本。长期固定版本可使用发布页的版本包。

停用时从客户端移除该 MCP 连接。Codex CLI 使用 `codex mcp remove leantime_team`。在账户设置中撤销该设备的个人令牌，移除个人技能目录中的安装副本或目录链接。使用目录链接时保留原仓库。以上操作不删除项目数据。
