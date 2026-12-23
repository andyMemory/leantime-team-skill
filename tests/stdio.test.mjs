import test from 'node:test';
import assert from 'node:assert/strict';
import {settings,relay} from '../client/stdio.mjs';

const endpoint='https://team.example.org/mcp/team';
const secret='x'.repeat(40);
const cfg=settings({LEANTIME_TEAM_URL:endpoint,LEANTIME_TEAM_TOKEN:secret});
const json=(data)=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
const frame=JSON.stringify({id:5,jsonrpc:'2.0',method:'tools/call',params:{name:'team_context',arguments:{}}});

test('only a fixed clean HTTPS endpoint, no pasted credentials in the URL',()=>{
  for (const bad of ['http://team.example.org/mcp/team',endpoint+'?a=b',endpoint+'#test',endpoint+'/',
    'https://user@example.org/mcp/team','https://example.org/api','https://example.org:99999/mcp/team','']) {
    assert.throws(()=>settings({LEANTIME_TEAM_URL:bad,LEANTIME_TEAM_TOKEN:secret}));
  }
  assert.throws(()=>settings({LEANTIME_TEAM_URL:endpoint}));
  assert.throws(()=>settings({LEANTIME_TEAM_URL:endpoint,LEANTIME_TEAM_TOKEN:secret+'\n'}));
});

test('preserves only matching replies and never follows redirects',async()=>{
  const packet={id:5,jsonrpc:'2.0',result:{content:[]}};
  const data=await relay(frame,cfg,async(url,options)=>{
    assert.equal(url,endpoint);
    assert.equal(options.headers.Authorization,'Bearer '+secret);
    assert.equal(options.redirect,'error');
    assert.equal(options.body,frame);
    return json(packet);
  });
  assert.deepEqual(data,packet);
  for (const invalid of [{...packet,id:6},{...packet,result:{text:secret}},{...packet,jsonrpc:'1.0'}]) {
    const r=await relay(frame,cfg,async()=>json(invalid));
    assert.equal(r.error.code,-32002);
    assert(!JSON.stringify(r).includes(secret));
  }
});

test('no silent retries, no leaking provider errors',async()=>{
  let calls=0;
  const r=await relay(frame,cfg,async()=>{calls++;throw new Error(secret)});
  assert.equal(calls,1);
  assert.equal(r.error.code,-32002);
  assert(!JSON.stringify(r).includes(secret));
  assert.equal((await relay(frame,cfg,async()=>new Response(secret,{status:403}))).error.code,-32001);
  assert.equal((await relay(frame,cfg,async()=>new Response('<html>'))).error.code,-32002);
});

test('unknown tools, invalid messages and oversized input never reach the server',async()=>{
  let calls=0;
  for (const line of ['{}','null','{','[]',frame.replace('team_context','other'),frame.replace('tools/call','other'),
    'x'.repeat(131073)]) assert((await relay(line,cfg,async()=>{calls++})).error);
  assert.equal(calls,0);
});

test('notifications produce no stdout',async()=>{
  const message=JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'});
  assert.equal(await relay(message,cfg,async()=>new Response(null,{status:202})),null);
});
