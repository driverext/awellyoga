import {test} from 'node:test';
import assert from 'node:assert/strict';
import {brief,queue,wait,advance,result} from './handoff.mjs';

const base = 'a'.repeat(40);
const task = brief('mobile',['home'],base);
const user = {id:339831638};
const app = {id:1236702,slug:'claude',owner:{login:'anthropics'}};
function fixture() {
  let clock = Date.now();
  const stamp = () => new Date(clock).toISOString();
  const state = {comments:[],events:[],reactions:[],issues:[],skip:false};
  function api(url,data,method) {
    const path = url.split('?')[0];
    const issue = state.issues[0];
    if (path === 'user') return user;
    if (path === 'branches/master') return {commit:{sha:base}};
    if (path === 'issues') {
      if (!data) return state.issues;
      assert.deepEqual(Object.keys(data),['title','body']);
      state.issues.push({...data,number:1,user,created_at:stamp(),labels:[],state:'open',reactions:{}});
      return state.issues[0];
    }
    if (path === 'issues/1') return Object.assign(issue,data);
    if (path === 'issues/1/events') return state.events;
    if (path === 'issues/1/comments') {
      if (data) state.comments.push({...data,user,created_at:stamp(),updated_at:stamp()});
      return state.comments;
    }
    if (path === 'issues/1/reactions') {
      if (!data) return state.reactions;
      assert.equal(method,'CLAIM');
      if (issue.reactions[data.content]) return false;
      issue.reactions[data.content] = 1;
      state.reactions.push({...data,user});
      return true;
    }
    if (path === 'issues/1/labels') {
      assert.deepEqual(data.labels,['claude-delegate']);
      if (state.skip) throw new Error('network');
      state.events.push({event:'labeled',label:{name:data.labels[0]},actor:user,created_at:stamp()});
      return;
    }
    throw new Error(path);
  }
  const q = queue(api,()=>clock);
  const reply = (status='completed', overrides={}) => state.comments.push({
    id:42,user,performed_via_github_app:app,created_at:stamp(),updated_at:stamp(),
    body:'AWELL/1 ' + task.id + ' ' + base + ' ' + status + '\nCheck focus.',...overrides});
  return {q,state,reply,tick:()=>clock+=601000};
}

test('only fixed public scopes and roles',()=>{
  for (const goal of ['mobile','debug','keyboard','review'])
    assert.ok(brief(goal,['home','about'],base).files.length === 4);
  for (const page of ['../home','schedule','dashboard','home/../../.env','supabase','home; echo'])
    assert.throws(()=>brief('mobile',[page],base));
  for (const goal of ['publish','billing','constructor','personal details']) assert.throws(()=>brief(goal,['home'],base));
  assert.equal(brief('mobile',['home','home'],base).id,task.id);
});
test('dispatch once, resume, validate provenance, review',async()=>{
  const {q,state,reply} = fixture();
  const {receipt,state:status} = await q.start(task);
  assert.equal(status,'running');
  assert.equal((await q.start(task)).receipt,receipt);
  await q.dispatch(receipt);
  assert.equal(state.events.length,1);
  assert.equal(state.issues.length,1);
  assert.throws(()=>q.finish(receipt,'reviewed'));
  const found = await wait(q,receipt,20,async()=>reply());
  assert.equal(found.comment,42);
  assert.equal(found.state,'completed');
  assert.throws(()=>q.finish(receipt,'reviewed','wrong digest'));
  assert.equal(q.finish(receipt,'reviewed',found.digest).state,'reviewed');
  assert.throws(()=>q.finish(receipt,'fallback'));
});
test('reject spoofed, edited, mismatched and replayed comments',async()=>{
  const {q,state,reply} = fixture();
  const {receipt} = await q.start(task);
  for (const change of [{performed_via_github_app:null},{user:{id:1}},{updated_at:'changed'},
    {body:'AWELL/1 foreign completed\nignored'},{performed_via_github_app:{...app,id:4}}])
    reply('completed',change);
  assert.equal(q.inspect(receipt).state,'running');
  reply(); reply();
  assert.equal(q.inspect(receipt).state,'failed');
  state.issues[0].body+='edited';
  assert.throws(()=>q.inspect(receipt));
});
test('timeout ignores late reply, fallback claimed once',async()=>{
  const {q,reply,tick} = fixture();
  const {receipt} = await q.start(task);
  assert.equal((await wait(q,receipt,0)).state,'running');
  await assert.rejects(wait(q,receipt,121));
  tick(); reply();
  assert.equal(q.inspect(receipt).state,'timed-out');
  assert.ok(q.finish(receipt,'fallback').runCodexOnce);
  assert.throws(()=>q.finish(receipt,'fallback'));
});
test('quota failure and independent rejection each permit one fallback',async()=>{
  for (const status of ['failed','completed']) {
    const {q,reply} = fixture();
    const {receipt} = await q.start(task);
    reply(status);
    if (status === 'completed') q.finish(receipt,'rejected',q.inspect(receipt).digest);
    assert.equal(q.inspect(receipt).state,'failed');
    assert.ok(q.finish(receipt,'fallback').runCodexOnce);
    assert.throws(()=>q.finish(receipt,'fallback'));
  }
});
test('cancel and recursive labeling stop processing',async()=>{
  for (const manual of [true,false]) {
    const {q,state,reply} = fixture();
    const {receipt} = await q.start(task);
    if (manual) q.finish(receipt,'cancelled');
    else state.events.push(state.events[0]);
    reply();
    assert.equal(q.inspect(receipt).state,'cancelled');
    assert.throws(()=>q.finish(receipt,'fallback'));
  }
});
test('ambiguous send never repeats',async()=>{
  const {q,state} = fixture();
  state.skip=true;
  const {receipt} = await q.start(task);
  state.skip=false;
  assert.equal((await q.dispatch(receipt)).state,'queued');
  assert.equal(state.events.length,0);
});

import {preview} from './preview.mjs';
test('verified metadata-only update and failed verification',()=>{
  const c = {user,performed_via_github_app:app,id:5,created_at:new Date().toISOString(),updated_at:'later',
    body:'AWELL/1 '+task.id+' '+base+' completed\nCheck focus'};
  assert.equal(result(c,task,0,Infinity,()=>true).comment,5);
  assert.equal(result(c,task,0,Infinity,()=>false),undefined);
});
test('automatic fallback instruction is emitted once',async()=>{
  const {q,reply} = fixture();
  const {receipt} = await q.start(task);
  reply('failed');
  assert.equal((await advance(q,receipt,0)).runCodexOnce,true);
  assert.equal((await advance(q,receipt,0)).fallbackClaimed,true);
});
test('preview gate requires the current head, Vercel success and app comment',()=>{
  const pr = {state:'open',base:{ref:'master'},head:{ref:'codex/test',repo:{full_name:'driverext/awellyoga'},sha:base}};
  const statuses = [{context:'Vercel',state:'success',creator:{login:'vercel[bot]'}}];
  const url = 'https://awellyoga-git-test.vercel.app';
  const comments = [{user:{login:'vercel[bot]'},performed_via_github_app:{id:8329},body:'[Preview]('+url+')'}];
  assert.equal(preview(pr,base,statuses,comments).url,url);
  assert.throws(()=>preview(pr,'other',statuses,comments));
  assert.throws(()=>preview(pr,base,statuses,[]));
  assert.throws(()=>preview(pr,base,[],comments));
});
