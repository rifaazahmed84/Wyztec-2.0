import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const guides=JSON.parse(await readFile('client/src/data/priority-guides.json','utf8'));
const pages=JSON.parse(await readFile('server/src/data/seo-pages.json','utf8'));
assert.equal(new Set(guides.map(g=>g.slug)).size,5);
for(const g of guides){
 const p=pages.find(p=>p.path==='/resources/'+g.slug);
 assert(p?.priorityGuide && p.status==='published',g.slug+' route registration');
 for(const field of ['title','description','dateModified'])assert.equal(p[field],g[field],g.slug+' '+field+' must match route data');
 const text=[g.summary,...g.sections.flatMap(s=>[s.title,...s.paragraphs,...(s.rows||[]).flat()]),...g.faqs.flatMap(f=>[f.question,f.answer])].join(' ');
 const count=text.split(/\s+/).length;assert(count>=1400&&count<=2200,g.slug+' word count');
 for(const section of g.sections){assert(/^[a-z0-9-]+$/.test(section.id));if(section.rows)assert(section.rows.every(r=>r.length===section.headers.length));}
 assert.equal(new Set(g.sections.map(s=>s.id)).size,g.sections.length);
 for(const source of g.sources)assert.equal(new URL(source.url).protocol,'https:');
 for(const ext of ['svg','png'])await readFile(`client/public/images/guides/${g.slug}.${ext}`);
}
assert((await readFile('client/public/downloads/wyztec-industrial-rfq-checklist.pdf')).subarray(0,4).toString()==='%PDF');
console.log('Five guides: content, route metadata, source links and assets validated. Cross-site similarity excluded by owner: WyZtec-only scope.');
