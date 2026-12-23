/**
 * Optional stdio adapter for clients that cannot attach a personal bearer
 * header to Streamable HTTP. No server keys, files, retries or telemetry.
 * The server, not this adapter, authenticates and authorizes every operation.
 */
import {createInterface} from 'node:readline';

const requestLimit = 128 * 1024;
const rpcMethods = new Set(['initialize', 'ping', 'tools/list', 'tools/call',
  'resources/list', 'resources/templates/list', 'prompts/list']);
const notifications = new Set(['notifications/initialized', 'notifications/cancelled']);

export function settings(env) {
  const token=env.LEANTIME_TEAM_TOKEN;
  const url=env.LEANTIME_TEAM_URL;
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9.-]+(:\d{1,5})?\/mcp\/team$/.test(url)
    || typeof token !== 'string' || !/^[A-Za-z0-9]{40}$/.test(token)) {
    throw new Error('请检查 LEANTIME_TEAM_URL 和 LEANTIME_TEAM_TOKEN。只允许已核实的 HTTPS 团队入口和本人的访问令牌。');
  }
  const endpoint=new URL(url);
  if (!endpoint.hostname || endpoint.port==='0') throw new Error('服务地址无效。');
  return Object.freeze({url:endpoint.href,token});
}

function failure(id,code,message) {
  return {jsonrpc:'2.0',id,error:{code,message}};
}

export async function relay(line, config, send=fetch) {
  if (Buffer.byteLength(line)>requestLimit) return failure(null,-32600,'请求超过 128 KiB，请缩小范围。');
  let input;
  try { input=JSON.parse(line) }
  catch { return failure(null,-32700,'输入不是有效 JSON。') }
  if (!input || input.jsonrpc!=='2.0' || typeof input.method!=='string') {
    return failure(null,-32600,'仅支持单个 JSON-RPC 2.0 请求。');
  }
  const {id,method}=input;
  const notify=id===undefined;
  if (notify && !notifications.has(method)) return null;
  if (!notify && typeof id!=='string' && !Number.isSafeInteger(id)) return failure(null,-32600,'请求编号无效。');
  if ((!notify && !rpcMethods.has(method)) || (method==='tools/call' &&
      (typeof input.params?.name!=='string' || !/^team_[a-z_]+$/.test(input.params.name)))) {
    return failure(id,-32601,'该连接仅提供团队工具。');
  }
  const unknown='未确认操作结果，请按原预览号查询回执。请勿重复提交。';
  try {
    const r=await send(config.url,{
      method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(90000),
      headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream',
        Authorization:'Bearer '+config.token}, body:line,
    });
    if (notify) return null;
    if (r.status===401 || r.status===403) return failure(id,-32001,'请核对个人令牌、成员资格和服务入口。');
    if (!r.ok || !r.headers.get('content-type')?.toLowerCase().includes('application/json')) {
      return failure(id,-32002,unknown);
    }
    const raw=await r.text();
    if (raw.includes(config.token)) return failure(id,-32002,unknown);
    const data=JSON.parse(raw);
    if (data?.jsonrpc!=='2.0' || data.id!==id || (!data.error && !data.result)) return failure(id,-32002,unknown);
    if (data.error) return failure(id,-32002,unknown);
    return {jsonrpc:'2.0',id,result:data.result};
  } catch {
    return notify ? null : failure(id,-32002,unknown);
  }
}

async function main() {
  const config=settings(process.env);
  delete process.env.LEANTIME_TEAM_TOKEN;
  const lines=createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
  for await (const line of lines) {
    const out=await relay(line,config);
    if (out) process.stdout.write(JSON.stringify(out)+'\n');
  }
}

if (import.meta.main) {
  main().catch(()=>{console.error('团队 MCP 启动失败。请检查 Node 版本、HTTPS 服务地址和个人令牌环境变量。');process.exitCode=1});
}
