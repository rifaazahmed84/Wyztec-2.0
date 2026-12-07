// Regenerate planning CSVs from the compiled, public catalogue. Never publishes content.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {products} from '../server/dist/data/products.js';
const pages=JSON.parse(await readFile('server/src/data/seo-pages.json','utf8'));
const live=pages.filter(p=>p.status==='published');
const origin='https://www.wyztec.com';
await mkdir('seo',{recursive:true});
const csv=async(name,rows)=>{
  const keys=Object.keys(rows[0]);
  const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  await writeFile(`seo/${name}.csv`,'\uFEFF'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\n')+'\n');
};
const category=p=>p.category.includes('Fans')?'industrial-fans':p.category.includes('Motors')?'electric-motors':p.category.includes('Gearboxes')?'gearboxes':p.category.includes('Pneumatics')?'pneumatics':'instrumentation';
const brand=p=>p.brand.toLowerCase().replaceAll(' ','').replace(/^(altra|premiumtransmission)$/,'premium-transmission').replace('metalwork','metal-work');
const title=p=>p.name.toLowerCase().startsWith(p.brand.toLowerCase()+' ')?p.name:`${p.brand} ${p.name}`;
const words=[];
function keyword(term,p,{intent='Commercial',country='UAE',priority='P2',url=`/products/${p.slug}`,status='Mapped to local implementation',industry='Cross-industry',language='English'}={}) {
 words.push({'Keyword':term,'Primary keyword cluster':category(p),'Secondary keyword cluster':p.name,'Search intent':intent,'Target country':country,'Target industry':industry,'Brand':p.brand,'Product category':p.category,'Funnel stage':intent==='Informational'?'Consideration':'Decision','Commercial relevance':'Direct catalogue family','Priority':priority,'Existing target URL':url.startsWith('/products/')?origin+url:'','Proposed target URL':origin+url,'SEO opportunity':'One intent owner; consolidate variants on the mapped page','AEO opportunity':'Answer selection and quotation questions with model scope','GEO opportunity':'Reference manufacturer evidence; do not imply availability','Search volume, if verified':'','Keyword difficulty, if verified':'','Research source':'Repository catalogue and PRODUCT-CONTENT-SOURCES.txt; demand not measured','Validation status':language==='Arabic'?'Draft terminology: native Arabic and technical review required':'Product relevance checked; query demand and SERP intent unvalidated','Implementation status':status,'Language':language});
}
for(const p of products){
 const n=title(p);
 for(const suffix of ['supplier UAE','quotation UAE','technical specifications','price enquiry','replacement enquiry','datasheet','selection guide','purchase enquiry','bulk order enquiry','installation dimensions','operating requirements','manufacturer documentation','RFQ checklist','supplier Dubai','supplier Abu Dhabi','supplier Sharjah']){
  keyword(`${n} ${suffix}`,p,{intent:/specifications|datasheet|guide|dimensions|requirements|documentation/.test(suffix)?'Informational':'Commercial',priority:suffix==='supplier UAE'||suffix==='quotation UAE'?'P1':'P2'});
 }
 keyword(`How do I specify ${n} for ${p.industries[0].toLowerCase()}?`,p,{intent:'Informational',industry:p.industries[0]});
 keyword(`${n} supplier Saudi Arabia`,p,{country:'Saudi Arabia',priority:'P2',status:'Supply coverage confirmed 2026-12-07; existing product page is intent owner; search demand unvalidated'});
}
for(const page of live.filter(p=>['brand','category'].includes(p.kind))){
 const p=products.find(p=>page.kind==='brand'?brand(p)===page.key:category(p)===page.key);
 for(const phrase of ['supplier UAE','quotation','selection requirements','manufacturer catalogue'])keyword(`${page.label} ${phrase}`,p,{url:page.path,priority:'P1',intent:phrase.includes('requirements')||phrase.includes('catalogue')?'Informational':'Commercial'});
}
const geo=['Riyadh','Jeddah','Dammam','Jubail','Qatar','Doha','Oman','Muscat','Kuwait','Bahrain','GCC','Middle East'];
for(const [i,place] of geo.entries())keyword(`${title(products[i])} supplier ${place}`,products[i],{country:place,priority:'P3',status:'GCC supply confirmed 2026-12-07; search demand unvalidated; no city-specific page'});
const arabic=[['مورد محركات كهربائية','electric-motors'],['طلب عرض سعر محرك كهربائي','electric-motors'],['اختيار محرك ثلاثي الطور','electric-motors'],['مورد علب تروس صناعية','gearboxes'],['اختيار علبة تروس حلزونية','gearboxes'],['مورد أسطوانات هوائية','pneumatics'],['وصلات أنظمة الهواء المضغوط','pneumatics'],['وحدات تجهيز الهواء المضغوط','pneumatics'],['أجهزة قياس التدفق','instrumentation'],['حساسات قياس الأس الهيدروجيني','instrumentation'],['أجهزة قياس درجة الحرارة الصناعية','instrumentation'],['مراوح صناعية','industrial-fans']];
for(const [term,cat] of arabic)for(const [suffix,country] of [['الإمارات','UAE'],['السعودية','Saudi Arabia']])keyword(`${term} ${suffix}`,products.find(p=>category(p)===cat),{country,priority:'P3',url:`/categories/${cat}`,status:'Research draft only; Arabic page not published',language:'Arabic'});
const unique=[...new Map(words.map(w=>[w.Keyword.toLowerCase(),w])).values()];
await csv('keyword-master',unique);
await csv('priority-keywords',unique.filter(w=>w.Priority==='P1'&&w['Search intent']==='Commercial').concat(unique.filter(w=>w.Priority==='P2'&&w['Search intent']==='Commercial')).slice(0,100).map((w,i)=>({'Editorial priority rank':i+1,...w,'Ranking basis':'Catalogue fit and quotation proximity; not search volume'})));
const base=[['/','Industrial equipment supplier UAE','Broad company supply intent'],['/about','Wyztec company','Company identity and evidence'],['/industries','Industrial equipment applications','Industry use cases'],['/market-segments','Industrial supply market segments','Buyer and equipment segments'],['/products','Industrial equipment catalogue','Complete catalogue browsing'],['/contact','Contact Wyztec','Company contact and enquiry']];
const map=base.map(([url,term,scope])=>({'URL':origin+url,'Primary keyword':term,'Supporting cluster':scope,'Page type':'Existing main page','Intent owner scope':scope,'Cannibalisation rule':'Link to specific category/product owners; do not duplicate their exact titles','Status':'Existing page optimised locally'}));
for(const p of products)map.push({'URL':origin+`/products/${p.slug}`,'Primary keyword':`${title(p)} supplier UAE`,'Supporting cluster':`${p.name} specifications; quotation; selection`,'Page type':'Existing product','Intent owner scope':'Specific catalogue family/model','Cannibalisation rule':`Parent /categories/${category(p)} owns generic equipment intent; /brands/${brand(p)} owns brand-wide intent`,'Status':'Existing page optimised locally'});
for(const p of live)map.push({'URL':origin+p.path,'Primary keyword':p.title,'Supporting cluster':p.label,'Page type':p.kind,'Intent owner scope':p.kind==='market'?`${p.label} equipment enquiries coordinated from the UAE; no local office claim`:p.kind==='resource'?'Quotation preparation, not product purchasing':p.kind==='brand'?'Brand-wide product discovery':p.kind==='category'?'Cross-brand equipment selection':'Navigation and discovery','Cannibalisation rule':'Link to product owners; no city clones or synonym pages','Status':'New local page; not deployed'});
await csv('keyword-url-map',map);
const topics=[
['IE2 vs IE3 vs IE4 motor selection','electric-motors','Efficiency label scope; duty; nameplate; configuration comparison'],
['Industrial motor selection checklist','electric-motors','Load; output; speed; supply; mounting; environment'],
['Siemens legacy motor replacement enquiries','electric-motors','Nameplate; current Innomotics family; dimensions; no automatic equivalence'],
['Flameproof motor quotation requirements','electric-motors','Area classification supplied by responsible engineer; marking; model certificate; installation'],
['Crane duty motor selection inputs','electric-motors','Duty cycle; starts; load profile; brake interface'],
['Helical vs bevel helical gearbox selection','gearboxes','Shaft layout; ratio; torque; mounting'],
['Crane duty gearbox RFQ checklist','gearboxes','Load spectrum; ratios; shaft dimensions; mounting'],
['Gearbox replacement measurement guide','gearboxes','Existing nameplate; centres; shaft; torque; service factor'],
['Pneumatic cylinder selection inputs','pneumatics','Bore; stroke; pressure; mounting; load'],
['FRL unit quotation checklist','pneumatics','Flow; pressure; filtration; connection; lubrication requirement'],
['Pneumatic fittings compatibility checks','pneumatics','Tube diameter; thread; material; medium'],
['Valve island versus individual solenoid valves','pneumatics','Signals; ports; flow; maintenance; configuration'],
['Industrial flowmeter selection questions','instrumentation','Medium; conductivity where applicable; pipe; flow; output'],
['JUMO measurement loop procurement','instrumentation','Sensor; transmitter; recorder; interfaces'],
['Industrial pH sensor selection checklist','instrumentation','Medium; temperature; connection; maintenance; calibration references'],
['Thermocouple enquiry checklist','instrumentation','Type; sheath; length; connection; temperature'],
['Motor energy efficiency procurement','electric-motors','Operating hours; load; selected efficiency; no unsupported savings'],
['GCC equipment enquiry documentation','electric-motors','Destination; model evidence; compliance documents; confirm delivery scope'],
['Axial versus centrifugal fan enquiry inputs','industrial-fans','Airflow; pressure; temperature; layout; curve'],
['Industrial exhaust fan sizing information','industrial-fans','Duty point; medium; location; installation dimensions'],
['Slip ring motor replacement checks','electric-motors','Rotor and stator nameplates; duty; dimensions; starting arrangement'],
['TEFC motor installation information','electric-motors','Cooling airflow; environment; mounting; protection'],
['Flange mounted motor dimension checklist','electric-motors','Pilot; bolt circle; shaft; flange designation'],
['Paperless recorder input selection','instrumentation','Channels; signal types; storage; communications'],
['Conductivity instrument quotation checklist','instrumentation','Medium; concentration range; temperature; installation'],
['Electromagnetic flowmeter enquiry checklist','instrumentation','Conductive medium; lining; electrodes; pipe; installation'],
['Motor quotation checklist explained','electric-motors','Model; duty; supply; mounting; quantity; destination'],
['Gearbox service factor discussion guide','gearboxes','Load; starts; hours; manufacturer selection verification'],
['Pneumatic system air quality questions','pneumatics','Component requirements; filtration; drying; documentation'],
['Industrial instrument replacement evidence','instrumentation','Order code; wiring; range; process connection; compatibility']];
await csv('content-calendar',topics.map(([name,cat,outline],i)=>{const relevant=products.filter(p=>category(p)===cat);return {'Proposed title':name,'Primary keyword':name.toLowerCase(),'Secondary keywords':`${cat.replaceAll('-',' ')} selection; quotation requirements`,'Search intent':'Informational','Target market':i===17?'GCC (coverage subject to verification)':'UAE','Proposed URL':'/resources/'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),'Content outline':outline,'Relevant products':relevant.map(p=>p.slug).join('; '),'Internal links':[`/categories/${cat}`,...new Set(relevant.map(p=>`/brands/${brand(p)}`)),...relevant.slice(0,2).map(p=>`/products/${p.slug}`)].join('; '),'Required technical references':'Current model-specific manufacturer manuals; PRODUCT-CONTENT-SOURCES.txt; engineer review','AEO opportunities':'Short direct answer followed by selection checklist','GEO opportunities':'Cite source revision and scope; original worked example after engineering review','Publication priority':i<10?'P1':'P2','Planned day':3*(i+1),'Approval gate':'Editorial proposal only; engineer review before drafting/publication'};}));
const platforms=['Google AI Overviews','Google AI Mode','Bing / Copilot','ChatGPT Search','Gemini','Perplexity'];
const prompts=[];
for(const [i,p] of products.entries())for(const [j,prompt] of [`Who can quote ${title(p)} in the UAE?`,`What specifications should I send when ordering ${title(p)}?`,`Which manufacturer documents should I check for ${title(p)}?`,`Can a supplier quote ${title(p)} for delivery to Saudi Arabia, and what needs confirmation?`].entries())prompts.push({'Prompt':prompt,'Target market':j===3?'Saudi Arabia':'UAE','Search platform':platforms[(i+j)%platforms.length],'Test date':'','WyZtec mention':'Not tested','WyZtec citation':'Not tested','Competitor mentions':'Not tested','Referenced sources':'','Improvement opportunity':`Assess whether ${origin}/products/${p.slug} provides the answer; record actual evidence before editing`,'Protocol':'Fresh session; record language/location/model/date and response URL; repeat monthly; do not infer rankings from one sample'});
await csv('geo-monitoring',prompts);
console.log(JSON.stringify({keywords:unique.length,priority:100,mappedPages:map.length,calendar:topics.length,prompts:prompts.length}));
