// Local lab measurement only; never starts the production database or mailer.
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {mkdir,writeFile} from 'node:fs/promises';
Object.assign(process.env,{NODE_ENV:'test',VERCEL:'',SUPABASE_URL:'https://test.invalid',SUPABASE_SECRET_KEY:'test-only',SMTP_HOST:''});
process.argv.push('--production');
const {products}=await import('../server/dist/data/products.js');
const {database}=await import('../server/dist/database.js');
database.listProducts=async()=>products;
const {app}=await import('../server/dist/app.js');
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const chrome=await launch({chromePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',chromeFlags:['--headless','--no-first-run','--disable-extensions']});
const results=[];
try{
 for(const route of ['/','/products/siemens-induction-motor','/categories/electric-motors']){
  const {lhr}=await lighthouse(`http://127.0.0.1:${server.address().port}${route}`,{port:chrome.port,onlyCategories:['performance','accessibility','seo'],blockedUrlPatterns:['*google.com*','*googletagmanager.com*','*google-analytics.com*']});
  results.push({route,performance:lhr.categories.performance.score,accessibility:lhr.categories.accessibility.score,seo:lhr.categories.seo.score,lcpMs:lhr.audits['largest-contentful-paint'].numericValue,cls:lhr.audits['cumulative-layout-shift'].numericValue,tbtMs:lhr.audits['total-blocking-time'].numericValue,error:lhr.runtimeError?.message});
  console.log(JSON.stringify(results.at(-1)));
 }
}finally{await mkdir('.qa/seo',{recursive:true});await writeFile('.qa/seo/performance.json',JSON.stringify(results,null,2));await chrome.kill();await new Promise(resolve=>server.close(resolve));}
if(results.some(result=>result.error||result.performance===null)) process.exitCode=1;
