import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyDeployment,verifyLink} from './owner-preview.mjs';

const d = {projectId:'project',target:null,readyState:'READY',meta:{githubCommitSha:'head'},url:'awellyoga-demo.vercel.app'};
test('only the current preview in the configured project qualifies',()=>{
  verifyDeployment(d,'head','project');
  for (const delta of [{target:'production'},{readyState:'BUILDING'},{meta:{}},{projectId:'other'},{url:'other.example'}])
    assert.throws(()=>verifyDeployment({...d,...delta},'head','project'));
});
test('share addresses must belong to the verified branch or deployment',()=>{
  const branch='https://awellyoga-branch.vercel.app';
  for(const url of [branch,'https://'+d.url+'/?example=demo']) verifyLink(url,branch,d.url);
  for(const url of ['https://other.example',branch+'/other','http://'+d.url,branch+'.example'])
    assert.throws(()=>verifyLink(url,branch,d.url));
});
