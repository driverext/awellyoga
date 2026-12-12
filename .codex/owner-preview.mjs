// Run from the design branch. Never print private share URLs or browser errors.
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

export function verifyDeployment(d, head, project) {
  if (!project || d.projectId !== project || d.target !== null || d.readyState !== 'READY' ||
      d.meta?.githubCommitSha !== head || !/^awellyoga-[a-z0-9-]+\.vercel\.app$/.test(d.url))
    throw Error('Preview deployment does not match the reviewed version');
}

export function verifyLink(link, branch, deployment) {
  const url = new URL(link);
  if (![branch, 'https://' + deployment].includes(url.origin) || url.username || url.password ||
      url.pathname !== '/' || url.hash) throw Error('Unexpected preview address');
  return url;
}

async function check() {
  const {chromium} = createRequire(process.cwd() + '/package.json')('@playwright/test');
  const gate = fileURLToPath(new URL('./preview.mjs', import.meta.url));
  const inspect = () => JSON.parse(execFileSync(process.execPath,[gate,process.argv[2]],{stdio:'pipe'}));
  const {head,url} = inspect();
  const {VERCEL_TOKEN,VERCEL_PROJECT_ID,VERCEL_ORG_ID,AWELL_PREVIEW_LINK,CHROME_BIN} = process.env;
  if (!VERCEL_TOKEN || !VERCEL_ORG_ID) throw Error();
  const endpoint = new URL('https://api.vercel.com/v13/deployments/' + new URL(url).hostname);
  endpoint.searchParams.set('teamId',VERCEL_ORG_ID);
  async function resolve() {
    const response = await fetch(endpoint,{redirect:'error',headers:{Authorization:'Bearer '+VERCEL_TOKEN}});
    if (!response.ok) throw Error();
    const d = await response.json();
    verifyDeployment(d,head,VERCEL_PROJECT_ID);
    return d;
  }
  const deployment = await resolve();
  const link = verifyLink(AWELL_PREVIEW_LINK || url,url,deployment.url);
  const browser = await chromium.launch({executablePath:CHROME_BIN || '/usr/bin/chromium',
    proxy:process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined,
    env:{PATH:process.env.PATH,HOME:process.env.AWELL_BROWSER_HOME || process.env.HOME}});
  try {
    const page = await browser.newPage();
    await page.route('**/*',route => ['GET','HEAD','OPTIONS'].includes(route.request().method())
      ? route.continue() : route.abort());
    const response = await page.goto(link.href,{waitUntil:'domcontentloaded'});
    if (!response?.ok() || new URL(page.url()).origin !== link.origin) {
      console.error('Preview requires sign-in or returned an error. Do not share this address.');
      process.exitCode = 1;
      return;
    }
    await page.locator('app-root[ng-version] app-home').waitFor({timeout:12000});
    await page.locator('nav a[href="/about"]').click({timeout:5000});
    await page.waitForURL(link.origin+'/about',{timeout:8000});
    await page.goBack();
    await page.locator('app-home').waitFor({timeout:8000});
    if (inspect().head !== head || (await resolve()).id !== deployment.id) throw Error();
    console.log('Signed-out homepage and navigation passed for '+head);
  } finally { await browser.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  check().catch(()=>{ console.error("Owner preview verification failed. Keep this version private."); process.exitCode=1; });
