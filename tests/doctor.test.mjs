import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnose} from '../client/doctor.mjs';

const env={LEANTIME_TEAM_URL:'https://team.example.org/mcp/team',LEANTIME_TEAM_TOKEN:'z'.repeat(40)};
const expected='context projects people project tasks task changes receipt plan extend add_task edit defect transfer subtask comment schedule milestone accept sprint progress request decide control apply';
const tools=expected.split(' ').map(name=>({name:'team_'+name,
  annotations:{readOnlyHint:name==='context',destructiveHint:name==='apply'},
  inputSchema:{properties:{[name==='request'?'schedule':'changeId']: {}}}}));
function server(calls,listing=tools,version='1.0.0',scope={}) {
  return async(url,opts)=>{
    assert.equal(url,env.LEANTIME_TEAM_URL);
    assert.equal(opts.redirect,'error');
    const {id,method,params}=JSON.parse(opts.body);
    calls.push([method,params?.name]);
    if(method==='notifications/initialized')return new Response(null,{status:202});
    const data=method==='initialize'?{serverInfo:{name:'leantime-team',version},protocolVersion:'2025-11-25'}:
      method==='tools/list'?{tools:listing}:
      {content:[{text:JSON.stringify({actorId:1,version,name:'private name',lines:[{key:'private key'}],...scope})}]};
    return Response.json({id,jsonrpc:'2.0',result:data});
  };
}
test('checks shared research only on capable versions, rejects incomplete upgrades',async()=>{
  const updated=structuredClone(tools);
  updated.push({name:'team_hub',inputSchema:{properties:{line:{}}}});
  const props=name=>updated.find(t=>t.name===name).inputSchema.properties;
  props('team_request').newTask={};
  props('team_milestone').version={};
  Object.assign(props('team_extend'),{direction:{},version:{}});
  const good=await diagnose(env,server([],updated,'1.1.0'));
  assert.equal(good.ok,true);
  assert(!JSON.stringify(good).includes('private'));
  const empty=await diagnose(env,server([],updated,'1.2.0',{lines:[],accountEnabled:true}));
  assert.equal(empty.ok,true);
  assert(empty.message.includes('无需重新安装'));
  for (const details of [{lines:[]},{lines:[],accountEnabled:false},{lines:null,accountEnabled:true}]) {
    assert.equal((await diagnose(env,server([],updated,'1.2.0',details))).ok,false);
  }
  assert.equal((await diagnose(env,server([],updated,'1.1.0',{lines:[],accountEnabled:true}))).ok,false);
  delete props('team_request').newTask;
  assert.equal((await diagnose(env,server([],updated,'1.1.0'))).ok,false);
  assert.equal((await diagnose(env,server([],tools,'1.1.0'))).ok,false);
});
test('checks compatibility and identity without reading project data or printing identity',async()=>{
  const calls=[];
  const result=await diagnose(env,server(calls));
  assert(result.ok);
  assert(!JSON.stringify(result).includes('private'));
  assert.deepEqual(calls,[['initialize',undefined],['notifications/initialized',undefined],['tools/list',undefined],['tools/call','team_context']]);
});
test('stops at incomplete service definitions and never calls a business tool',async()=>{
  const calls=[];
  const r=await diagnose(env,server(calls,tools.slice(0,-1)));
  assert(!r.ok && r.message.includes('工具'));
  assert.equal(calls.length,3);
});
test('diagnostics contain no URL, secret, response content or external exception',async()=>{
  for (const status of [401,403,404,503,500]){
    const r=await diagnose(env,async()=>new Response(env.LEANTIME_TEAM_TOKEN,{status}));
    assert(!r.ok && !r.message.includes(env.LEANTIME_TEAM_TOKEN));
  }
  const error=await diagnose(env,async()=>{throw new Error(env.LEANTIME_TEAM_URL)});
  assert(!error.ok && !error.message.includes(env.LEANTIME_TEAM_URL));
  let sent=false;
  assert(!(await diagnose({},()=>{sent=true})).ok && !sent);
});
