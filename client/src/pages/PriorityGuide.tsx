import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import ContactForm from '../components/ContactForm';
import { Breadcrumbs, FAQSection, ManufacturerReferences } from '../components/SeoContent';
import { company } from '../config';
import { cylinderForce, guidePath, relatedGuides, type Guide } from '../data/priority-guides';
import { trackGuide } from '../analytics';
import '../seo.css';

export function CylinderCalculator() {
  const [values,setValues]=useState({bore:'63',rod:'20',pressure:'6'});
  const result=Object.values(values).every(v=>v.trim()) ? cylinderForce(Number(values.bore),Number(values.rod),Number(values.pressure)) : null;
  return <section className="guide-calculator" aria-labelledby="calculator-title"><h2 id="calculator-title">Theoretical cylinder force calculator</h2>
    <p id="calculator-help">Local calculation only; inputs are not collected. Assumes no friction or exhaust back-pressure. This is not a safe working-load rating or a final sizing approval.</p>
    <div className="guide-calculator-fields">{(['bore','rod','pressure'] as const).map(key=><label key={key} htmlFor={`calc-${key}`}>{({bore:'Bore (mm)',rod:'Rod diameter (mm)',pressure:'Working pressure (bar)'})[key]}<input id={`calc-${key}`} type="number" step="any" min={key==='rod'?0:0.01} value={values[key]} aria-describedby="calculator-help" onChange={e=>setValues({...values,[key]:e.target.value})} /></label>)}</div>
    <p role="status">{result ? `Theoretical push: ${result.push.toFixed(0)} N. Theoretical pull: ${result.pull.toFixed(0)} N.` : 'Enter positive bore and pressure values, and a rod diameter smaller than the bore.'}</p>
  </section>;
}

export default function PriorityGuide({guide:g}:{guide:Guide}) {
  const seen=useRef(false);
  useEffect(()=>{
    const report=()=>{if(!seen.current)seen.current=trackGuide('guide_view',g.slug);};
    report();window.addEventListener('wyztec:analytics-consent',report);
    return()=>window.removeEventListener('wyztec:analytics-consent',report);
  },[g.slug]);
  const rfq=g.slug==='industrial-equipment-rfq-checklist-gcc';
  const path=guidePath(g);
  const related=relatedGuides(g.tags,g.slug).slice(0,2);
  return <>
    <SEO title={g.title} description={g.description} image={`/images/guides/${g.slug}.png`} faqs={g.faqs}
      breadcrumbs={[{name:'Home',path:'/'},{name:'Resources',path:'/resources'},{name:g.title,path}]}
      jsonLd={{'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.description,inLanguage:'en-AE',author:{'@type':'Organization',name:company.name,url:company.url},publisher:{'@id':`${company.url}/#organization`},dateModified:g.dateModified,...(g.datePublished?{datePublished:g.datePublished}:{}),image:`${company.url}/images/guides/${g.slug}.png`,mainEntityOfPage:`${company.url}${path}`}} />
    <div className="container"><Breadcrumbs items={[{label:'Resources',path:'/resources'},{label:g.title}]} /></div>
    <article className="container seo-page priority-guide" lang="en-AE">
      <header><span className="eyebrow">WYZTEC · BUYER GUIDES</span><h1>{g.title}</h1><p className="guide-summary">{g.summary}</p>
        <p>Last reviewed (source check): <time dateTime={g.dateModified}>{g.dateModified}</time><br />Technical reviewer: {g.reviewedBy} — {g.reviewStatus}.</p>
      </header>
      <nav aria-label="On this page" className="guide-toc"><h2>On this page</h2><ol>{g.sections.map(s=><li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol></nav>
      <figure><img src={`/images/guides/${g.slug}.svg`} width="1000" height="420" loading="lazy" alt={g.imageAlt} /><figcaption>Conceptual illustration; not a product drawing or performance guarantee.</figcaption></figure>
      {g.sections.map(s=><section className="guide-body-section" id={s.id} key={s.id}><h2>{s.title}</h2>{s.paragraphs.map((p,i)=><p key={i}>{p}</p>)}
        {s.rows&&<div className="seo-table-scroll" role="region" aria-label={s.title} tabIndex={0}><table className="spec-table"><caption>{s.title}</caption><thead><tr>{s.headers!.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{s.rows.map((r,i)=><tr key={i}>{r.map((c,j)=>j===0?<th key={j} scope="row">{c}</th>:<td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
        {g.slug==='pneumatic-cylinder-selection-guide'&&s.id==='force'&&<CylinderCalculator />}
        {rfq&&s.id==='checklist'&&<p><a href="/downloads/wyztec-industrial-rfq-checklist.pdf" download onClick={()=>trackGuide('checklist_download',g.slug)}>Download the RFQ checklist (PDF)</a></p>}
      </section>)}
      <section><h2>Products to discuss</h2><p>Catalogue families are starting points. Confirm the exact configuration with the quotation.</p><ul>
        <li><Link to={g.category==='all'?'/categories':`/categories/${g.category}`}>Browse {g.category==='all'?'equipment categories':g.category.replaceAll('-',' ')}</Link></li>
        {g.products.map(slug=><li key={slug}><Link to={`/products/${slug}`}>{slug.replace(/^meknoid-/,'').replaceAll('-',' ')}</Link></li>)}
      </ul></section>
      <FAQSection items={g.faqs} /><ManufacturerReferences items={g.sources} />
      <section><h2>How this guide was checked</h2><p>Standards and manufacturer references support the specific technical statements. Calculations use stated assumptions and are checked in automated tests. The checklists are editorial procurement guidance, not manufacturer selection approvals. Unconfirmed legal minimums, delivery commitments and product ratings are not asserted. Technical review remains pending.</p></section>
      <section><h2>Related guides</h2><ul>{related.map(item=><li key={item.slug}><Link to={guidePath(item)}>{item.title}</Link></li>)}</ul></section>
      <section className="seo-cta" id="request-quote"><h2>Request a quote for your application</h2><p>Share the model, duty, quantity and destination. The guide and category are included in the editable message.</p>
        <ContactForm key={g.slug} guideSlug={g.slug} initialMessage={`Guide: ${g.title} (${g.slug})\nCategory: ${g.category}\nPlease quote for:\nQuantity:\nOperating conditions:\nDelivery destination:\nRequested date:`} />
      </section>
    </article>
  </>;
}
