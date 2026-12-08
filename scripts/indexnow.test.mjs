import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canonicalUrl,pageHash,prepare,send} from './indexnow.mjs';
const origin='https://www.wyztec.com';
const key='0123456789abcdef0123456789abcdef';
const config={origin,endpoint:'https://api.indexnow.org/indexnow',keyFile:key+'.txt'};
const html=(url,meta='')=>`<title>Motor</title><link rel="canonical" href="${url}">${meta}<div id="root"><h1>Motor</h1><p>Specification</p></div><script type="application/json" id="catalog-snapshot">[]</script>`;
function fixture(overrides={}){
 const calls=[];
 const routes={
  [origin+'/seo-build-manifest.json']:JSON.stringify({origin,revision:'a'.repeat(40),routes:['/','/products']}),
  [origin+'/sitemap.xml']:`<urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/products</loc></url></urlset>`,
  [origin+'/']:html(origin+'/'),[origin+'/products']:html(origin+'/products'),
  [origin+'/'+config.keyFile]:key,...overrides,
 };
 const fetcher=async(url,options={})=>{calls.push({url,...options});const value=routes[url];return value instanceof Response?value.clone():new Response(value??'',{status:value===undefined?404:200});};
 return {fetcher,calls};
}
test('rejects other hosts, query data, fragments and malformed URLs',()=>{
 for(const value of ['https://evil.example/page','/products?email=x','/contact#name','/):attr_identifier==','/wp-admin/*'])assert.throws(()=>canonicalUrl(value,origin));
 assert.equal(canonicalUrl('/products',origin),origin+'/products');
});
test('checks rendered indexability, canonical and initial content',()=>{
 for(const meta of ['<meta name="robots" content="noindex,follow">','<meta content="none" name="googlebot">'])assert.throws(()=>pageHash(html(origin+'/',meta),origin+'/',new Headers()));
 assert.throws(()=>pageHash(html(origin+'/'),origin+'/',new Headers({'x-robots-tag':'noindex'})));
 assert.throws(()=>pageHash(html(origin+'/wrong'),origin+'/',new Headers()));
 assert.throws(()=>pageHash('<h1>Shell</h1>',origin+'/',new Headers()));
});
test('dry-run preparation never makes POST requests',async()=>{
 const f=fixture();const plan=await prepare(config,{fetcher:f.fetcher});assert.equal(plan.changed.length,2);assert(f.calls.every(c=>!c.method));
});
test('unchanged content is deduplicated and one edit queues one URL',async()=>{
 const first=await prepare(config,{fetcher:fixture().fetcher});
 const same=await prepare(config,{fetcher:fixture().fetcher,previous:first.hashes});assert.equal(same.changed.length,0);
 const edit=fixture({[origin+'/products']:html(origin+'/products').replace('Specification','New specification')});
 const next=await prepare(config,{fetcher:edit.fetcher,previous:first.hashes});assert.deepEqual(next.changed,[origin+'/products']);
});
test('rejects deployment mismatch and sitemap mismatch',async()=>{
 await assert.rejects(prepare(config,{fetcher:fixture().fetcher,expectedCommit:'b'.repeat(40)}),/expected commit/);
 await assert.rejects(prepare(config,{fetcher:fixture({[origin+'/sitemap.xml']:'<urlset/>'}).fetcher}),/disagree/);
});
test('redirects, errors and noindex pages never reach submission',async()=>{
 for(const response of [new Response('',{status:308}),new Response('',{status:503}),new Response(html(origin+'/products','<meta name="robots" content="noindex">'))]){
  const f=fixture({[origin+'/products']:response});await assert.rejects(prepare(config,{fetcher:f.fetcher}));assert(f.calls.every(c=>!c.method));
 }
});
test('only confirmed removals are included; an unexpected response stops the run',async()=>{
 const previous={[origin+'/removed']:'old'};
 const plan=await prepare(config,{fetcher:fixture().fetcher,previous});assert(plan.changed.includes(origin+'/removed'));
 await assert.rejects(prepare(config,{fetcher:fixture({[origin+'/removed']:new Response('',{status:503})}).fetcher,previous}),/manual review/);
});
test('missing verification file prevents every POST',async()=>{
 const f=fixture({[origin+'/'+config.keyFile]:'wrong'});await assert.rejects(send(config,{changed:[origin+'/']},key,f.fetcher),/not deployed/);assert(f.calls.every(c=>!c.method));
});
test('submits canonical URLs only after ownership verification; accepts 200 and 202',async()=>{
 for(const status of [200,202]){const f=fixture({[config.endpoint]:new Response('',{status})});const result=await send(config,{changed:[origin+'/']},key,f.fetcher);assert.equal(result.submitted,1);const payload=JSON.parse(f.calls.find(c=>c.method==='POST').body);assert.deepEqual(payload.urlList,[origin+'/']);assert.equal(payload.keyLocation,origin+'/'+config.keyFile);}
 const f=fixture({[config.endpoint]:new Response('',{status:429})});await assert.rejects(send(config,{changed:[origin+'/']},key,f.fetcher),/429/);
});
