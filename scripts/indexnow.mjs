// No dependencies, credentials or customer data. Dry-run unless --submit is explicit.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

export function canonicalUrl(value, origin) {
  const url = new URL(value, origin);
  if (url.origin !== origin || url.search || url.hash || url.username || url.password || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(url.pathname)) throw Error('Noncanonical or unsafe URL in manifest');
  return url.href;
}
export function pageHash(html, url, headers) {
  if (/noindex|none/i.test(headers.get('x-robots-tag') || '')) throw Error(`Nonindexable header: ${url}`);
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
  if (tags.some(tag => /^(robots|googlebot|bingbot)$/i.test(attr(tag,'name') || '') && /noindex|\bnone\b/i.test(attr(tag,'content') || ''))) throw Error(`Nonindexable page: ${url}`);
  const links = html.match(/<link\b[^>]*>/gi) || [];
  const canonical = links.find(tag => attr(tag,'rel') === 'canonical');
  if (!canonical || attr(canonical,'href') !== url) throw Error(`Canonical mismatch: ${url}`);
  const start = html.indexOf('<div id="root">');
  const end = html.indexOf('<script type="application/json" id="catalog-snapshot">');
  if (start < 0 || end <= start || !html.slice(start,end).includes('<h1')) throw Error(`Missing prerendered page: ${url}`);
  // Exclude bundle names, build timestamps and catalogue snapshot duplication.
  const title = html.match(/<title\b[^>]*>[\s\S]*?<\/title>/i)?.[0] || '';
  const schema = (html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi) || []).join('');
  return createHash('sha256').update(title + tags.join('') + canonical + schema + html.slice(start,end)).digest('hex');
}

export async function prepare(config, {fetcher = fetch, previous = {}, expectedCommit} = {}) {
  if (config.origin !== 'https://www.wyztec.com' || config.endpoint !== 'https://api.indexnow.org/indexnow') throw Error('Only the production domain and official endpoint are allowed');
  const get = async url => {
    const response = await fetcher(url, {redirect:'manual',signal:AbortSignal.timeout(20000)});
    if (response.status !== 200) throw Error(`Expected HTTP 200: ${url} (${response.status})`);
    return response;
  };
  const manifest = await (await get(config.origin + '/seo-build-manifest.json')).json();
  if (manifest.origin !== config.origin || !Array.isArray(manifest.routes) || !manifest.routes.length || manifest.routes.length > 10000) throw Error('Invalid production manifest');
  if (expectedCommit && manifest.revision !== expectedCommit) throw Error('Production is not serving the expected commit; no submission sent');
  const urls = manifest.routes.map(route => canonicalUrl(route,config.origin));
  if (new Set(urls).size !== urls.length) throw Error('Duplicate routes in production manifest');
  const sitemap = await (await get(config.origin + '/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  if (listed.length !== urls.length || urls.some(url => !listed.includes(url))) throw Error('Sitemap and manifest disagree');
  const hashes = {};
  for (let i=0;i<urls.length;i+=4) {
    await Promise.all(urls.slice(i,i+4).map(async url => {
      const response = await get(url);
      hashes[url] = pageHash(await response.text(), url, response.headers);
    }));
  }
  const changed = urls.filter(url => previous[url] !== hashes[url]);
  // Only report deletions that are confirmed gone, never transient server errors.
  for (const url of Object.keys(previous).filter(url => !urls.includes(url))) {
    canonicalUrl(url,config.origin);
    const response = await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(20000)});
    if (![404,410].includes(response.status)) throw Error(`Removed URL needs manual review: ${url}`);
    changed.push(url);
  }
  return {urls,changed,hashes,revision:manifest.revision || null};
}

export async function send(config, plan, key, fetcher=fetch) {
  if (!/^[a-f0-9]{32}$/.test(key) || config.keyFile !== key + '.txt') throw Error('Invalid verification key file');
  const keyLocation = config.origin + '/' + config.keyFile;
  const proof = await fetcher(keyLocation,{redirect:'manual',signal:AbortSignal.timeout(20000)});
  if (proof.status !== 200 || (await proof.text()).trim() !== key) throw Error('Verification file is not deployed; nothing submitted');
  if (!plan.changed.length) return {status:'unchanged',submitted:0};
  const response = await fetcher(config.endpoint,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
    headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:new URL(config.origin).host,key,keyLocation,urlList:plan.changed}),
  });
  if (![200,202].includes(response.status)) throw Error(`IndexNow returned HTTP ${response.status}; submission state not advanced`);
  return {status:response.status===200?'received':'key-verification-pending',submitted:plan.changed.length};
}

async function main() {
  const args=process.argv.slice(2);
  if(args.some(arg=>!['--submit','--dry-run'].includes(arg)) || (args.includes('--submit')&&args.includes('--dry-run'))) throw Error('Use --dry-run or --submit');
  const config=JSON.parse(await readFile(new URL('./indexnow-config.json',import.meta.url),'utf8'));
  const key=(await readFile(new URL('../client/public/'+config.keyFile,import.meta.url),'utf8')).trim();
  const stateFile=path.resolve('.qa/indexnow/state.json');
  let state={};
  try{state=JSON.parse(await readFile(stateFile,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
  const plan=await prepare(config,{previous:state.hashes || {},expectedCommit:process.env.INDEXNOW_EXPECTED_COMMIT});
  const submit=args.includes('--submit');
  const outcome=submit?await send(config,plan,key):{status:'dry-run',submitted:0};
  await mkdir(path.dirname(stateFile),{recursive:true});
  await writeFile('.qa/indexnow/last-run.json',JSON.stringify({at:new Date().toISOString(),checked:plan.urls.length,changed:plan.changed,revision:plan.revision,...outcome},null,2));
  // 202 requires verification before we treat URLs as acknowledged for deduplication.
  if(submit && outcome.status!=='key-verification-pending') await writeFile(stateFile,JSON.stringify({hashes:plan.hashes,revision:plan.revision},null,2));
  console.log(JSON.stringify({checked:plan.urls.length,changed:plan.changed.length,...outcome}));
  console.log('Receipt is not a guarantee of crawling, indexing or ranking.');
}
if(process.argv[1] && import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) main().catch(error=>{console.error(error.message);process.exitCode=1;});
