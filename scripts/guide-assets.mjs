// Reproducible original diagrams, social cards and RFQ PDF; no remote requests.
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {chromium} from '@playwright/test';
const guides=JSON.parse(await fs.readFile('client/src/data/priority-guides.json','utf8'));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=(x,y,s,size=24)=>`<text x="${x}" y="${y}" fill="#153b2c" font-family="Arial,sans-serif" font-size="${size}">${esc(s)}</text>`;
const box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#e2efdc" stroke="#153b2c" stroke-width="2"/>`;
const arrow=(x,y,x2,y2)=>`<path d="M${x} ${y} L${x2} ${y2}" stroke="#153b2c" stroke-width="5" marker-end="url(#arrow)"/>`;
const diagrams=[
  ['IE1','IE2','IE3','IE4','IE5'].map((s,i)=>box(45+i*185,230-i*30,160,80+i*30)+label(90+i*185,280,s,30)).join('')+label(45,365,'Class names are not fixed efficiency percentages.'),
  ['Nameplate','Shaft & mounting','Supply & starter','Duty & ambient'].map((s,i)=>box(40+i*240,170,220,110)+label(55+i*240,230,s,21)).join('')+label(45,345,'Approve the complete configuration, not only kilowatts.'),
  box(200,160,200,110)+arrow(50,215,200,215)+arrow(400,215,540,215)+label(150,325,'Parallel / inline axes')+box(710,160,190,110)+arrow(580,215,710,215)+arrow(805,270,805,345)+label(705,385,'Right-angle output'),
  box(220,145,470,150)+'<rect x="470" y="150" width="24" height="140" fill="#153b2c"/><rect x="494" y="202" width="365" height="36" fill="#9eaf9f"/>'+arrow(90,220,210,220)+label(55,180,'Pressure')+label(265,220,'Piston area')+label(710,185,'Rod')+label(160,360,'Push = pressure × area; pull uses area minus rod area.'),
  ['Define','Clarify','Compare','Approve'].map((s,i)=>box(40+i*245,170,190,110)+label(65+i*245,230,s,26)+(i<3?arrow(235+i*245,225,275+i*245,225):'')).join('')+label(45,345,'An RFQ receipt is not a delivery or availability commitment.'),
];
await fs.mkdir('client/public/images/guides',{recursive:true});
for(const [i,g] of guides.entries()){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="420" viewBox="0 0 1000 420"><title>${esc(g.imageAlt)}</title><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#153b2c"/></marker></defs><rect width="1000" height="420" fill="#f5f8f2"/>${label(40,55,'WYZTEC / BUYER GUIDES',22)}${diagrams[i]}</svg>`;
 await fs.writeFile(`client/public/images/guides/${g.slug}.svg`,svg);
 const title=g.title.split(':');
 const social=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102b20"/><text x="70" y="100" fill="#91db49" font-family="Arial" font-size="32">WYZTEC · UAE / GCC BUYER GUIDES</text>${title.map((t,j)=>`<text x="70" y="${220+j*70}" fill="white" font-family="Arial" font-size="${t.length>45?34:42}">${esc(t.trim())}</text>`).join('')}<text x="70" y="520" fill="white" font-family="Arial" font-size="26">Technical questions. Clear procurement checklists.</text></svg>`;
 await sharp(Buffer.from(social)).png().toFile(`client/public/images/guides/${g.slug}.png`);
}
const g=guides.find(g=>g.slug==='industrial-equipment-rfq-checklist-gcc');
const rows=g.sections.find(s=>s.id==='checklist').rows;
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();
 await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>WyZtec industrial equipment RFQ checklist</title><style>body{font:12px Arial;color:#153b2c}h1{font-size:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #9aac9d;padding:8px;text-align:left}tr{break-inside:avoid}td:last-child{width:25%}footer{margin-top:20px}</style></head><body><h1>WyZtec industrial equipment RFQ checklist</h1><p>UAE and GCC · Revision ${g.dateModified} · Complete before requesting a quotation.</p><p>Company: _______________________ Contact: _______________________</p><table><caption>Technical, commercial and delivery information</caption><thead><tr><th scope="col">Field</th><th scope="col">Information needed</th><th scope="col">Your notes</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td></td></tr>`).join('')}</tbody></table><footer><p>Requested dates are not supplier commitments. Have the importer confirm applicable destination documents. Obtain technical approval for alternatives.</p><p>www.wyztec.com/resources/${g.slug} · sales@wyztec.com</p></footer></body></html>`);
 await fs.mkdir('client/public/downloads',{recursive:true});
 await page.pdf({path:'client/public/downloads/wyztec-industrial-rfq-checklist.pdf',format:'A4',printBackground:true,tagged:true,margin:{top:'15mm',bottom:'15mm',left:'12mm',right:'12mm'}});
}finally{await browser.close();}
console.log('Generated five SVG diagrams, five PNG social cards and one tagged RFQ PDF.');
