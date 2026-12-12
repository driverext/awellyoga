// Read-only precondition. A preview never grants release approval.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const repo = 'driverext/awellyoga';
export function preview(pr, head, statuses, comments) {
  const status = statuses.find(s => s.context === 'Vercel');
  if (pr.state !== 'open' || pr.base.ref !== 'master' || pr.head.repo?.full_name !== repo ||
      !pr.head.ref.startsWith('codex/') || pr.head.sha !== head ||
      status?.creator?.login !== 'vercel[bot]' || status.state !== 'success')
    throw new Error('Waiting for matching pull request and successful Vercel status');
  const comment = comments.find(c => c.user.login === 'vercel[bot]' && c.performed_via_github_app?.id === 8329);
  const url = comment?.body.match(/https:\/\/awellyoga-[a-z0-9-]+\.vercel\.app(?=[/?#)\s]|$)/)?.[0];
  if (!url) throw new Error('Verified preview link missing');
  return {head,url};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const number = process.argv[2];
  if (!/^[1-9]\d*$/.test(number)) throw new Error('Expected pull request number');
  const head = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const get = path => JSON.parse(execFileSync('gh',['api','--hostname','github.com','repos/'+repo+'/'+path],
    {encoding:'utf8',timeout:12000,maxBuffer:8388608}));
  console.log(JSON.stringify(preview(get('pulls/'+number),head,get('commits/'+head+'/statuses'),
    get('issues/'+number+'/comments?per_page=100'))));
}
