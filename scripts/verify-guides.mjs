// Read-only production HTML plus intercepted form/analytics checks. No external writes.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {JSDOM} from 'jsdom';
const guides=JSON.parse(await readFile('client/src/data/priority-guides.json','utf8'));
const root=path.resolve('client/dist');
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
const manifest=JSON.parse(await readFile(path.join(root,'seo-build-manifest.json'),'utf8'));
const report={rawHtml:[],browser:[],externalValidation:'Rich Results Test and schema.org hosted validators not run: local draft URLs are not deployed.'};
for(const g of guides){
 const route='/resources/'+g.slug;
 const dom=new JSDOM(await readFile(path.join(root,route+'.html'),'utf8'));
 const d=dom.window.document;
 assert.equal(d.querySelectorAll('h1').length,1);
 assert.equal(d.querySelector('link[rel=canonical]').href,'https://www.wyztec.com'+route);
 assert.equal(d.querySelector('meta[name=description]').content,g.description);
 assert(sitemap.includes(`<loc>https://www.wyztec.com${route}</loc><lastmod>${g.dateModified}</lastmod>`));
 assert(!d.querySelector('meta[name=robots][content*=noindex]'));
 const graph=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
 const article=graph.find(s=>s['@type']==='Article');assert(article);assert.equal(article.headline,g.title);assert.equal(article.inLanguage,'en-AE');
 assert.equal(article.datePublished,g.datePublished || undefined,'Publication metadata matches the approved editorial record');
 assert.equal(graph.find(s=>s['@type']==='FAQPage').mainEntity.length,g.faqs.length);
 for(const f of g.faqs){assert(d.body.textContent.includes(f.question));assert(d.body.textContent.includes(f.answer));}
 for(const a of d.querySelectorAll('a[href^="#"]'))assert(d.getElementById(a.getAttribute('href').slice(1)),'working TOC anchor');
 for(const a of d.querySelectorAll('a[href^="/"]')){const href=new URL(a.getAttribute('href'),'https://www.wyztec.com').pathname;if(href.startsWith('/downloads/'))assert((await readFile(path.join(root,href))).subarray(0,4).toString()==='%PDF');else assert(manifest.routes.includes(href),href+' internal link');}
 for(const img of d.images)assert(img.getAttribute('alt')?.trim());
 report.rawHtml.push({route,article:true,faqCount:g.faqs.length,canonical:true,lastmod:true,anchors:true});dom.window.close();
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf'};
try{for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
 let posts=0,gtm=0;const errors=[];
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.hostname==='www.googletagmanager.com'){gtm++;return route.fulfill({contentType:'text/javascript',body:'/* isolated analytics loader */'});}
  if(u.hostname!=='www.wyztec.com')return route.abort();
  if(u.pathname.startsWith('/api/')){
   if(route.request().method()==='POST'){posts++;const body=route.request().postDataJSON();assert(body.message.includes('industrial-equipment-rfq-checklist-gcc'));assert(body.message.includes('Category: all'));return route.fulfill({json:{reference:'WYZ-'+'C'.repeat(32)}});}
   return route.fulfill({json:{products:[],brands:[],categories:[],industries:[]}});
  }
  const file=path.resolve(root,'.'+u.pathname);if(!file.startsWith(root+path.sep)&&file!==root)return route.abort();
  try{const target=path.extname(file)?file:u.pathname==='/'?path.join(root,'index.html'):file+'.html';return route.fulfill({body:await readFile(target),contentType:mime[path.extname(target)]||'application/octet-stream'});}catch{return route.fulfill({status:404,body:'Not found'});}
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const g of guides){
  const route='/resources/'+g.slug;await page.goto('https://www.wyztec.com'+route,{waitUntil:'networkidle'});
  await expect(page.locator('h1')).toHaveText(g.title);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal page overflow');
  assert.equal(gtm,0,'no analytics before consent');
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
  const last=g.sections.at(-1);await page.locator(`.guide-toc a[href="#${last.id}"]`).click();await expect(page.locator(`#${last.id} > h2`)).toBeInViewport();
  if(g.slug==='pneumatic-cylinder-selection-guide'){
   await expect(page.getByRole('status').filter({hasText:'Theoretical push'})).toContainText('1870 N');
   await page.locator('#calc-rod').fill('63');await expect(page.getByRole('status').filter({hasText:'Enter positive'})).toBeVisible();
   await page.locator('#calc-rod').fill('20');await page.locator('#calc-pressure').fill('3');await expect(page.getByRole('status').filter({hasText:'Theoretical push'})).toContainText('935 N');
  }
  report.browser.push({route,width,axeViolations:0,overflow:false});
 }
 // The last guide has the PDF and the quotation form. All submissions are intercepted.
 const download=page.waitForEvent('download');await page.getByRole('link',{name:'Download the RFQ checklist (PDF)'}).click();assert.equal((await download).suggestedFilename(),'wyztec-industrial-rfq-checklist.pdf');
 await page.getByRole('button',{name:'Allow analytics'}).click();
 const consentedDownload=page.waitForEvent('download');await page.getByRole('link',{name:'Download the RFQ checklist (PDF)'}).click();await consentedDownload;
 await page.getByLabel('Full name').fill('Guide QA');await page.getByLabel('Phone number').fill('+971501234567');await page.getByLabel('Email address').fill('guide-qa@example.invalid');await page.getByLabel('Company name').fill('Isolated guide test');
 await page.locator('#request-quote button[type=submit], #request-quote .form-bottom button').click();
 await expect(page.getByText('WYZ-'+'C'.repeat(32),{exact:false})).toBeVisible();assert.equal(posts,1);
 const events=await page.evaluate(()=>Array.from(window.dataLayer||[],v=>Array.from(v||[])).filter(v=>v[0]==='event'));
 assert.equal(events.filter(v=>v[1]==='quote_request_from_guide').length,1);
 assert.equal(events.filter(v=>v[1]==='guide_view').length,1);
 assert.equal(events.filter(v=>v[1]==='checklist_download').length,1);
 assert(!JSON.stringify(events).includes('example.invalid'));assert(!JSON.stringify(events).includes('Guide QA'));
 assert.deepEqual(errors,[]);await context.close();
}}finally{await browser.close();await mkdir('.qa/guides',{recursive:true});await writeFile('.qa/guides/verification.json',JSON.stringify(report,null,2));}
console.log('Five raw-HTML guide checks and ten mobile/desktop accessibility checks passed; calculator, PDF, consent and intercepted quotation verified.');
