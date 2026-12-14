// Read-only audit harness: built frontend + isolated public catalogue, never .env/mail/Supabase.
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {saveArtifacts} from 'lighthouse/core/lib/asset-saver.js';
import log from 'lighthouse/core/lib/lighthouse-logger.js';
import {mkdir,writeFile,readFile,copyFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import path from 'node:path';
import {createServer} from 'node:http';
import debugLogger from 'debug';
import {format} from 'node:util';
const arg = (name, fallback) => process.argv.find(x=>x.startsWith(`--${name}=`))?.slice(name.length+3) || fallback;
const label=arg('case','mobile-three-runs');
if(!/^[a-z0-9-]+$/.test(label))throw Error('Use a simple audit case name');
const directory=path.resolve('.qa/lighthouse-investigation',label);
await mkdir(directory,{recursive:true});
Object.assign(process.env,{NODE_ENV:'test',VERCEL:'',SUPABASE_URL:'https://test.invalid',SUPABASE_SECRET_KEY:'test-only',SMTP_HOST:''});
process.argv.push('--production');
const {products}=await import('../server/dist/data/products.js');
const {database}=await import('../server/dist/database.js');
database.listProducts=async()=>products;
const {app}=await import('../server/dist/app.js');
const preparationHeaders={};
const server=createServer((req,res)=>{
 if(req.url==='/__lighthouse_blank') {
  res.writeHead(200,{...preparationHeaders,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  return res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Audit preparation</title><link rel="icon" href="data:,"></head><body></body></html>');
 }
 app(req,res);
}).listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const routes=arg('pages','all')==='guides' ? JSON.parse(await readFile('client/src/data/priority-guides.json','utf8')).map(g=>`/resources/${g.slug}`) : ['/','/products/siemens-induction-motor','/categories/electric-motors'];
const results=[];
let chrome;
try {
 const manifest=JSON.parse(await readFile('client/dist/seo-build-manifest.json','utf8'));
 const preflight=[];
 for(const route of routes){const r=await fetch(origin+route,{redirect:'manual'});const body=await r.text();preflight.push({route,status:r.status,headers:Object.fromEntries(r.headers),h1:body.includes('<h1'),viteDev:body.includes('/@vite/client'),built:manifest.routes.includes(route)});if(r.status!==200||!body.includes('<h1')||body.includes('/@vite/client'))throw Error('Production preflight failed');}
 for(const [key,value] of Object.entries(preflight[0].headers))if(/^(cross-origin-|origin-agent-cluster|content-security-policy|x-content-type-options|referrer-policy)/.test(key))preparationHeaders[key]=value;
 await writeFile(path.join(directory,'preflight.json'),JSON.stringify(preflight,null,2));
 const navigationBrowser=await chromium.launch({channel:'chrome',headless:true});
 const navigationChecks=[];
 try {
  for(const route of routes) {
   const page=await navigationBrowser.newPage();const navigations=[],errors=[],documents=[];
   page.on('request',request=>{if(request.isNavigationRequest()&&request.frame()===page.mainFrame())documents.push(request.url());});
   page.on('framenavigated',frame=>{if(frame===page.mainFrame())navigations.push(frame.url());});
   page.on('pageerror',error=>errors.push(error.message));
   const response=await page.goto(origin+route,{waitUntil:'networkidle'});
   await page.waitForTimeout(1000);
   const timings=await page.evaluate(()=>performance.getEntriesByType('navigation').map(n=>({name:n.name,type:n.type,redirectCount:n.redirectCount})));
   navigationChecks.push({route,status:response.status(),finalUrl:page.url(),navigations,documents,timings,errors});
   if(response.status()!==200||page.url()!==origin+route||documents.length!==1||timings.length!==1||timings[0].redirectCount!==0||errors.length)throw Error('Browser navigation preflight failed');
   await page.close();
  }
 } finally {await navigationBrowser.close();await writeFile(path.join(directory,'browser-navigation.json'),JSON.stringify(navigationChecks,null,2));}
 const pages=arg('pages','all')==='home'?[routes[0]]:routes;
 for(const route of pages) for(let run=1;run<=Number(arg('runs','3'));run++) {
  const name=(route==='/'?'home':route.slice(1).replaceAll('/','-'))+`-${run}`;
  const out=path.join(directory,name);await mkdir(out,{recursive:true});
  const debug=[];
  const debugLines=[];
  const previousLogger=debugLogger.log;
  debugLogger.log=(...args)=>debugLines.push(format(...args));
  const status=(...args)=>debug.push({time:new Date().toISOString(),args});
  log.events.on('status',status);log.events.on('warning',status);
  try {
   const chromePath=arg('browser','system')==='chromium'?chromium.executablePath():undefined;
   const flags=['--headless=new','--no-first-run','--disable-extensions'];
   if(arg('minimal','false')==='true')flags.push('--no-default-browser-check','--disable-background-networking');
   const {mkdtemp}=await import('node:fs/promises');
   const profile=await mkdtemp(path.join(out,'profile-'));
   chrome=await launch({chromePath,userDataDir:profile,chromeFlags:flags,ignoreDefaultFlags:arg('minimal','false')==='true',logLevel:'silent'});
   const version=await(await fetch(`http://127.0.0.1:${chrome.port}/json/version`)).json();
   await writeFile(path.join(out,'browser.json'),JSON.stringify({node:process.version,...version,flags,profile,pid:chrome.pid},null,2));
   const options={port:chrome.port,logLevel:'verbose',output:['json','html'],onlyCategories:['performance','accessibility','seo','best-practices'],blockedUrlPatterns:['*google.com*','*googletagmanager.com*','*google-analytics.com*']};
   if(arg('blank','fixture')==='same-origin')options.blankPage=origin+'/robots.txt';
   if(arg('blank','fixture')==='fixture')options.blankPage=origin+'/__lighthouse_blank';
   const result=await lighthouse(origin+route,options);
   await writeFile(path.join(out,'report.json'),result.report[0]);
   await writeFile(path.join(out,'report.html'),result.report[1]);
   await saveArtifacts(result.artifacts,path.join(out,'artifacts'));
   const trace=result.artifacts.Trace || result.artifacts.TraceError;
   const events=trace?.traceEvents||[];
   const nav=events.filter(e=>['navigationStart','TracingStartedInBrowser','TracingStartedInPage','FrameCommittedInBrowser','firstContentfulPaint'].includes(e.name));
   await writeFile(path.join(out,'navigation-events.json'),JSON.stringify(nav,null,2));
   const lhr=result.lhr;
   const metrics=Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','first-contentful-paint','speed-index'].map(key=>[key,lhr.audits[key]?.numericValue??null]));
   const row={route,run,categories:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score])),metrics,error:lhr.runtimeError,traceEvents:events.length,navigationStarts:events.filter(e=>e.name==='navigationStart').length,valid:!lhr.runtimeError&&lhr.finalDisplayedUrl===origin+route&&lhr.categories.performance.score!==null&&Object.values(metrics).every(Number.isFinite)};
   results.push(row);console.log(JSON.stringify(row));
  } catch(error) {results.push({route,run,error:String(error)});console.error(error);}
  finally {
   log.events.off('status',status);log.events.off('warning',status);
   await writeFile(path.join(out,'debug.json'),JSON.stringify(debug,null,2));
   if(chrome){const metadata=JSON.parse(await readFile(path.join(out,'browser.json'),'utf8'));for(const file of ['chrome-err.log','chrome-out.log'])await copyFile(path.join(metadata.profile,file),path.join(out,file)).catch(()=>{});await chrome.kill();chrome=undefined;}
   await writeFile(path.join(out,'debug.log'),debugLines.join('\n'));
   debugLogger.log=previousLogger;
  }
 }
} finally {await writeFile(path.join(directory,'summary.json'),JSON.stringify(results,null,2));await new Promise(resolve=>server.close(resolve));}
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const medians=routes.map(route=>{
 const runs=results.filter(row=>row.route===route&&row.valid);
 if(runs.length!==3)return {route,successfulRuns:runs.length,median:null};
 return {route,successfulRuns:3,categories:Object.fromEntries(Object.keys(runs[0].categories).map(key=>[key,median(runs.map(r=>r.categories[key]))])),metrics:Object.fromEntries(Object.keys(runs[0].metrics).map(key=>[key,median(runs.map(r=>r.metrics[key]))]))};
});
await writeFile(path.join(directory,'medians.json'),JSON.stringify(medians,null,2));
console.log(JSON.stringify({medians}));
if(results.some(r=>!r.valid))process.exitCode=1;
if(process.argv.includes('--enforce-guide-budgets')) {
 const failed=medians.filter(row=>row.successfulRuns!==3 || row.metrics['largest-contentful-paint']>=2500 || row.metrics['cumulative-layout-shift']>=0.1 || row.metrics['total-blocking-time']>=200);
 if(failed.length){console.error('Guide performance targets not met:',JSON.stringify(failed.map(row=>({route:row.route,metrics:row.metrics}))));process.exitCode=1;}
}
if(process.argv.includes('--enforce-budgets')) {
 await mkdir('.qa/seo',{recursive:true});
 await writeFile('.qa/seo/performance.json',JSON.stringify(medians,null,2));
 if(medians.some(row=>row.successfulRuns!==3))process.exitCode=1;
 else if(medians.some(row=>row.categories.performance<0.9||row.categories.seo<1||row.metrics['largest-contentful-paint']>2500||row.metrics['cumulative-layout-shift']>0.1)) {
  console.error('Valid audits recorded, but the existing median mobile performance budget was not met.');
  process.exitCode=1;
 }
}
