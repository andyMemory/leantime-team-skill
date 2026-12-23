import {settings, relay} from './stdio.mjs';
import {diagnose} from './doctor.mjs';
const cfg = settings(process.env);
delete process.env.LEANTIME_TEAM_TOKEN;
let seq = 0;
const send = async (method,params) => {
  const id=++seq;
  const msg=await relay(JSON.stringify({jsonrpc:'2.0',method,params,id}),cfg);
  if (msg.id!==id || msg.error || msg.result?.isError || !msg.result) throw new Error('Access denied');
  return msg.result;
};
async function run(){
  const check=await diagnose({LEANTIME_TEAM_TOKEN:cfg.token,LEANTIME_TEAM_URL:cfg.url});
  if(!check.ok){console.error(check.message);process.exitCode=2;return;}
  const response=await send('tools/call',{name:'team_context',arguments:{}});
  const ctx=JSON.parse(response.content[0].text);
  if(!Number.isSafeInteger(ctx.actorId) || ctx.actorId<1 || !Array.isArray(ctx.lines) || (!ctx.lines.length && ctx.accountEnabled!==true) || !/^1\.(?:[1-9]\d*)\.\d+$/.test(ctx.version))throw Error();
  const label=s=>String(s??'').replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,60);
  const who=label(ctx.name);
  if(!who || who.includes(cfg.token))throw Error();
  const lines=ctx.lines.map(l=>{
    const role={manager:'项目经理',product:'产品负责人',employee:'普通成员',member:'普通成员'}[l.role] || '请核对角色';
    const mine=Array.isArray(l.myDirections)?l.myDirections.map(label).join('、'):'';
    return label(l.title)+' · '+role+(mine?' · '+mine:'');
  });
  const projects=JSON.parse((await send('tools/call',{name:'team_projects',arguments:{limit:100}})).content[0].text);
  if(!Array.isArray(projects.items)||projects.items.length>100)throw Error();
  const projectCount=projects.items.length;
  console.log(JSON.stringify({who,lines,tools:26,projectCount}));
}
run().catch(()=>{console.error('身份核对失败。请检查团队内网、安装包版本和本人授权。');process.exitCode=1});
