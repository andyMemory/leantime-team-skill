import path from 'node:path';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const work=path.resolve(here,'..','workspace');
const ps=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
const bridge=['-NoLogo','-NoProfile','-NonInteractive','-File',path.join(here,'Bridge.ps1')];
function check(condition,detail){if(!condition){console.error(detail);process.exit(1)}}
function quote(s){check(!/['\n\r]/.test(s),'请把解压目录放在路径不含单引号的位置。');return "'"+s.replaceAll('\\','/')+"'"}
const codex=process.argv[2]; check(codex&&path.isAbsolute(codex)&&path.basename(codex).toLowerCase()==='codex.exe'&&fs.existsSync(codex),'没有找到 Codex CLI。请用说明中的手动配置方式。');
const params=['-c','mcp_servers.leantime_team={command='+quote(ps)+',args=['+bridge.map(quote).join(',')+"],enabled=true,required=true,startup_timeout_sec=45,tool_timeout_sec=110,tool_input_schema_max_bytes=40000,tools={team_apply={approval_mode='prompt'}}}"];
const home=process.env.CODEX_HOME || path.join(process.env.USERPROFILE,'.codex');
const config=path.join(home,'config.toml');
if(fs.existsSync(config)){
  const data=fs.readFileSync(config,'utf8');
  const installed=[...data.matchAll(/^\s*\[mcp_servers\.([a-zA-Z0-9_-]+)(?:\.[^\]]+)?\]\s*(?:#.*)?$/gm)].map(m=>m[1]);
  check(!installed.includes('leantime_team'),'你已手动配置过 leantime_team。请从 workspace 启动 Codex，不要重复添加。');
  for(const name of new Set(installed))params.push('-c','mcp_servers.'+name+'.enabled=false');
}
delete process.env.LEANTIME_TEAM_TOKEN;delete process.env.LEANTIME_TEAM_URL;
const opts={cwd:work,stdio:'inherit'};
const probe=spawnSync(ps,[...bridge,'-Check'],opts);
check(probe.status===0,'请先在团队内网完成 Setup.cmd，再运行 Check.cmd。');
if(process.argv.includes('--local-check')){
  const checkCmd=spawnSync(codex,[...params,'mcp','get','leantime_team'],{...opts,stdio:'pipe',encoding:'utf8'});
  check(checkCmd.status===0&&checkCmd.stdout.includes('stdio')&&checkCmd.stdout.includes('Bridge.ps1'),'当前 Codex CLI 没有识别本地连接。');
  console.log('Codex CLI 已识别临时配置。');process.exit(0);
}
console.log('即将从独立目录启动 Codex。输入 $leantime-team，先核对本人和可见项目。');
const started=spawnSync(codex,['--cd',work,'--sandbox','read-only','--ask-for-approval','on-request',...params,
  '--disable','apps','--disable','plugins','--disable','computer_use','--disable','browser_use_external','--disable','in_app_browser'],opts);
process.exit(started.status??1);
