/** Read-only compatibility probe. Output contains no identity, URL, token or project names. */
import {settings} from './stdio.mjs';

const required = ('context projects people project tasks task changes receipt plan extend add_task edit defect ' +
  'transfer subtask comment schedule milestone accept sprint progress request decide control apply')
  .split(' ').map(n=>'team_'+n);

class CheckError extends Error {}
function check(value,hint) {
  if (!value) throw new CheckError(hint);
}

async function verify(config,send) {
  let seq=0;
  async function invoke(method,params,notification=false) {
    const id=++seq;
    const body=JSON.stringify({jsonrpc:'2.0',...notification?{}:{id},method,params});
    const response=await send(config.url,{
      method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(25000),
      headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream',
        Authorization:'Bearer '+config.token,...method==='initialize'?{}:{'MCP-Protocol-Version':'2025-11-25'}},body
    });
    check(response.status!==401 && response.status!==403,'身份未获授权。检查个人令牌、账号是否激活和团队服务地址。');
    check(response.status!==503,'服务配置暂不可用。请管理员检查授权表与文件权限。');
    check(response.status!==404,'未找到团队入口。检查地址是否以 /mcp/team 结尾，插件是否已启用。');
    check(response.ok,'服务未能处理检查请求。请管理员检查入口、代理和版本。');
    if (notification) {await response.body?.cancel();return}
    check(response.headers.get('content-type')?.toLowerCase().includes('application/json'),'没有收到 MCP JSON，请核对地址及登录跳转。');
    const data=await response.json();
    check(data.jsonrpc==='2.0' && data.id===id && data.result && !data.error,'MCP 回应格式异常，请核对服务类型和版本。');
    return data.result;
  }
  const hello=await invoke('initialize',{protocolVersion:'2025-11-25',capabilities:{},
    clientInfo:{name:'leantime-team-check',version:'1.2.0'}});
  check(hello.serverInfo?.name==='leantime-team' && /^1\.\d+\.\d+$/.test(hello.serverInfo.version)
    && hello.protocolVersion==='2025-11-25','服务不是预期的 Team MCP 1.x，或协议不兼容。');
  await invoke('notifications/initialized',{},true);
  const listing=await invoke('tools/list',{});
  const tools=new Map((listing.tools??[]).map(t=>[t.name,t]));
  check(required.every(name=>tools.has(name)) && tools.get('team_context').annotations?.readOnlyHint===true
    && tools.get('team_apply').annotations?.destructiveHint===true
    && tools.get('team_schedule').inputSchema?.properties?.changeId
    && tools.get('team_request').inputSchema?.properties?.schedule,
    '工具或参数不完整。检查插件版本，升级后重载 PHP 服务。');
  const shared=Number(hello.serverInfo.version.split('.')[1])>=1;
  if(shared)check(tools.get('team_hub')?.inputSchema?.properties?.line
    && tools.get('team_extend')?.inputSchema?.properties?.direction
    && tools.get('team_extend')?.inputSchema?.properties?.version
    && tools.get('team_milestone')?.inputSchema?.properties?.version
    && tools.get('team_request')?.inputSchema?.properties?.newTask,
    '当前版本的共享研发工具不完整，请管理员核对服务端安装。');
  const result=await invoke('tools/call',{name:'team_context',arguments:{}});
  check(!result.isError,'身份查询未通过。请管理员核对本人授权和服务配置。');
  const ctx=JSON.parse(result.content[0].text);
  check(Number.isSafeInteger(ctx.actorId) && ctx.actorId>0 && ctx.version===hello.serverInfo.version
    && Array.isArray(ctx.lines) && (ctx.lines.length>0 || (Number(ctx.version.split('.')[1])>=2 && ctx.accountEnabled===true)),'本人身份、授权范围或版本需要核对。');
  if(!ctx.lines.length)return '账号已连接。当前没有可见的团队项目，加入项目后再查询即可，无需重新安装。';
  return '连接正常。Team MCP '+hello.serverInfo.version+' 的 '+(required.length+Number(shared))+' 个必需工具与本人授权已核对。请在自己的客户端确认姓名和项目范围。';
}

export async function diagnose(env, send=fetch) {
  let config;
  try {config=settings(env)}
  catch {return {ok:false,message:'请检查 LEANTIME_TEAM_URL 和 LEANTIME_TEAM_TOKEN，只使用管理员确认的 HTTPS 入口和自己的个人令牌。'}}
  try {return {ok:true,message:await verify(config,send)}}
  catch(e) {return {ok:false,message:e instanceof CheckError?e.message:'连接或响应异常。请核对网络、HTTPS 证书、登录跳转和代理设置。'}}
}
if (import.meta.main) {
  const result=await diagnose(process.env);
  console.log(result.message);
  if(!result.ok) process.exitCode=1;
}
