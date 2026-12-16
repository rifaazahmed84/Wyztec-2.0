// Local production HTML + hydration audit. No .env, mail or production database.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
Object.assign(process.env,{NODE_ENV:'test',VERCEL:'',SUPABASE_URL:'https://test.invalid',SUPABASE_SECRET_KEY:'test-only',SMTP_HOST:''});
process.argv.push('--production');
const {products}=await import('../server/dist/data/products.js');
const {database}=await import('../server/dist/database.js');
database.listProducts=async()=>products;
const {app}=await import('../server/dist/app.js');
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const manifest=JSON.parse(await readFile('client/dist/seo-build-manifest.json','utf8'));
const config=JSON.parse(await readFile('vercel.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={routes:[],redirects:[],accessibility:[],mobile:[],errors:[],orphanPages:[]};
try{
 const context=await browser.newContext({javaScriptEnabled:false});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();
 const titles=new Set(),descriptions=new Set(),incoming=new Map(manifest.routes.map(r=>[r,new Set()]));
 for(const route of manifest.routes){
  const response=await page.goto(base+route);
  assert.equal(response.status(),200,route);
  const meta=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.content,canonical:document.querySelector('link[rel="canonical"]')?.href,h1:document.querySelectorAll('h1').length,links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),graphs:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)),robots:document.querySelector('meta[name="robots"]')?.content,images:[...document.images].filter(i=>!i.hasAttribute('alt')).length,root:document.querySelector('#root').textContent}));
  assert.equal(meta.h1,1,route+' h1');
  assert.equal(meta.canonical,manifest.origin+route,route+' canonical');
  assert(meta.description&&!descriptions.has(meta.description),route+' unique description');
  assert(meta.title&&!titles.has(meta.title),route+' unique title');
  assert(meta.title.length<=60,route+' title editorial length');
  assert(meta.description.length<=160,route+' description editorial length');
  assert(!meta.links.some(href=>href.startsWith('/products?')),route+' crawlable filter link');
  assert.equal(meta.robots,undefined,route+' indexable');
  assert.equal(meta.images,0,route+' image alternatives');
  assert.equal(meta.graphs.length,1,route+' one JSON-LD graph');
  const graph=meta.graphs[0]['@graph'];
  assert.equal(graph.filter(x=>x['@type']==='Organization').length,1);
  assert.equal(graph.filter(x=>x['@type']==='LocalBusiness').length,1);
  for(const faq of graph.filter(x=>x['@type']==='FAQPage').flatMap(x=>x.mainEntity)) {
   assert(meta.root.includes(faq.name),route+' visible FAQ question');
   assert(meta.root.includes(faq.acceptedAnswer.text),route+' visible FAQ answer');
  }
  assert(!graph.some(x=>x.offers||x.aggregateRating||x.review),route+' no invented commercial schema');
  if(route.startsWith('/products/')){
   const p=products.find(p=>'/products/'+p.slug===route);
   assert(meta.root.includes(p.overview),route+' overview in initial HTML');
   assert(p.specs.every(s=>meta.root.includes(s.value)),route+' specification values in initial HTML');
   assert.equal(graph.filter(x=>x['@type']==='Product').length,1);
   assert.equal(graph.find(x=>x['@type']==='FAQPage').mainEntity.length,3,route+' three FAQs');
   assert((await page.locator('.product-buying-guide').innerText()).split(/\s+/).length>=150,route+' 150-word description');
  }
  for(const href of meta.links){
   if(!href.startsWith('/')||href.startsWith('//'))continue;
   const u=new URL(href,base); if(u.pathname.startsWith('/images/')||u.pathname.startsWith('/documents/'))continue;
   if(u.pathname.startsWith('/downloads/')){assert.equal((await fetch(base+u.pathname)).status,200,'download exists');continue;}
   const target=u.pathname.replace(/\/$/,'')||'/';
   assert(incoming.has(target),route+' broken route '+href);
   if(target!==route)incoming.get(target).add(route);
  }
  titles.add(meta.title);descriptions.add(meta.description);
  report.routes.push({route,status:200,title:meta.title,initialHtml:true});
  if(['/markets','/markets/uae','/markets/saudi-arabia','/markets/qatar','/markets/oman','/markets/kuwait','/markets/bahrain'].includes(route)) {
   const alternates=await page.locator('link[rel="alternate"][hreflang]').evaluateAll(nodes=>nodes.map(n=>({language:n.getAttribute('hreflang'),href:n.getAttribute('href')})));
   assert.equal(alternates.length,7,route+' reciprocal GCC hreflang');
   assert(alternates.some(a=>a.href===manifest.origin+route),route+' self hreflang');
  }
 }
 report.orphanPages=[...incoming].filter(([,sources])=>!sources.size).map(([r])=>r);
 assert.equal(report.orphanPages.length,0);
 const sitemap=await (await fetch(base+'/sitemap.xml')).text();
 assert.deepEqual(new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])),new Set(manifest.routes.map(r=>manifest.origin+r)));
 const robots=await (await fetch(base+'/robots.txt')).text();
 assert.match(robots,/User-agent: \*/);assert.match(robots,/Allow: \//);assert(robots.includes(`Sitemap: ${manifest.origin}/sitemap.xml`));
 const staticSitemap=await readFile('client/dist/sitemap.xml','utf8');
 assert.deepEqual(new Set([...staticSitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])),new Set(manifest.routes.map(r=>manifest.origin+r)));
 assert.equal(config.cleanUrls,true,'Vercel static clean URLs');
 assert.deepEqual(config.rewrites.slice(0,2),[{source:'/api',destination:'/api/index'},{source:'/api/(.*)',destination:'/api/index'}],'API rewrites preserved');
 for(const route of manifest.routes){
  const html=await readFile(`client/dist/${route==='/'?'index':route.slice(1)}.html`,'utf8');
  assert(html.includes('<h1'),route+' static CDN file exists');
  for(const name of ['og:title','og:description','og:url','og:image','twitter:card','twitter:title','twitter:description','twitter:image']) assert(html.includes(`="${name}"`),route+' social '+name);
 }
 for(const redirect of config.redirects){const r=await fetch(base+redirect.source,{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),redirect.destination);report.redirects.push(redirect.source);}
 for(const route of ['/does-not-exist','/products/missing','/markets/not-a-market','/ar','/documents/missing.pdf']){const r=await page.goto(base+route);assert.equal(r.status(),404);assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);}
 await context.close();
 const interactive=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await interactive.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const mobile=await interactive.newPage();
 mobile.on('pageerror',e=>report.errors.push(e.message));
 const samples=['/','/products','/products/siemens-induction-motor','/brands/siemens','/categories/electric-motors','/markets/uae','/resources/motor-quotation-checklist','/contact'];
 for(const route of samples){
  await mobile.goto(base+route);await mobile.locator('main h1').waitFor();await mobile.waitForTimeout(500);
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' mobile overflow');
  if(route.startsWith('/categories/')) assert(await mobile.locator('.product-card').first().evaluate(el=>el.getBoundingClientRect().width>280),'Readable mobile product cards');
  const audit=await new AxeBuilder({page:mobile}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  report.accessibility.push({route,violations:audit.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length}))});
  report.mobile.push(route);
 }
 for(const route of manifest.routes.filter(route=>!samples.includes(route))){await mobile.goto(base+route);await mobile.locator('main h1').waitFor();await mobile.waitForTimeout(150);assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' mobile overflow');report.mobile.push(route);}
 await mobile.goto(base+'/products?brand=Siemens');await mobile.waitForTimeout(500);
 assert.match(await mobile.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
 assert((await mobile.locator('.product-card').count())>0,'Brand filter has products');
 assert((await mobile.locator('.product-card .eyebrow').allTextContents()).every(text=>/siemens/i.test(text)),'Brand filter excludes unrelated products');
 await mobile.goto(base+'/industries');
 await mobile.getByRole('button',{name:'View products for this industry'}).click();
 await mobile.waitForURL(/\/products\?industry=/);
 await mobile.waitForTimeout(500);
 assert.match(await mobile.locator('meta[name="robots"]').getAttribute('content'),/noindex/,'Interactive industry filtering remains noindex');
 await mobile.goto(base+'/products/siemens-induction-motor');
 const industry=await mobile.locator('.industry-tags button').first().textContent();
 await mobile.locator('.industry-tags button').first().click();
 await mobile.waitForURL(/\/products\?industry=/);
 assert.equal(new URL(mobile.url()).searchParams.get('industry'),industry,'Product industry button preserves filter');
 await mobile.goto(base+'/brands/siemens');await mobile.waitForTimeout(300);
 await mobile.locator('.product-card a').first().click();await mobile.waitForTimeout(500);
 assert.match(await mobile.locator('link[rel="canonical"]').getAttribute('href'),/\/products\/siemens-/);
 await mobile.setViewportSize({width:1440,height:1000});await mobile.goto(base+'/categories/electric-motors');await mobile.waitForTimeout(500);
 await mkdir('.qa/seo',{recursive:true});
 await mobile.screenshot({path:'.qa/seo/category-desktop.png',fullPage:true});
 await mobile.setViewportSize({width:390,height:844});await mobile.screenshot({path:'.qa/seo/category-mobile.png',fullPage:true});
 assert.deepEqual(report.errors,[],'Hydration and runtime errors');
 console.log(JSON.stringify({pages:report.routes.length,redirects:report.redirects.length,orphans:report.orphanPages,mobile:report.mobile.length,accessibility:report.accessibility,errors:report.errors},null,2));
}finally{await mkdir('.qa/seo',{recursive:true});await writeFile('.qa/seo/verification.json',JSON.stringify(report,null,2));await browser.close();await new Promise(resolve=>server.close(resolve));}
