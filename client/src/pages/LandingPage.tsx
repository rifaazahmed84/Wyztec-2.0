import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import type { Product } from '../types';
import { useCatalogSnapshot } from '../context/CatalogSnapshot';
import { landingPages, relevantProducts, productTitle, marketAlternates } from '../data/seo';
import { company } from '../config';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { Breadcrumbs, FAQSection, ManufacturerReferences, RequestQuoteCTA, RelatedGuides, SiemensEnquiryCTA } from '../components/SeoContent';
import NotFound from './NotFound';
import type { Thing } from 'schema-dts';
import '../seo.css';
import { priorityGuides } from '../data/priority-guides';
import PriorityGuide from './PriorityGuide';

export default function LandingPage() {
  const { pathname } = useLocation();
  const guide = priorityGuides.find(g => `/resources/${g.slug}` === pathname.replace(/\/$/, ''));
  return guide ? <PriorityGuide key={guide.slug} guide={guide} /> : <StandardLandingPage />;
}
function StandardLandingPage() {
  const { pathname } = useLocation();
  const definition = landingPages.find(p => p.path === pathname.replace(/\/$/, ''));
  const snapshot = useCatalogSnapshot();
  const [products, setProducts] = useState<Product[]>(snapshot);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api<{ products: Product[] }>('/api/products', {signal:controller.signal})
      .then(data => {setProducts(data.products); setError(false);})
      .catch(e => {if (e.name !== 'AbortError') setError(true);});
    return () => controller.abort();
  }, []);
  if (!definition) return <NotFound />;
  const p = definition;
  const selected = relevantProducts(p, products);
  const parentPath = '/' + p.path.split('/')[1];
  const parent = landingPages.find(p => p.path === parentPath);
  const children = landingPages.filter(item => item.path.startsWith(p.path + '/') && item.path.split('/').length === p.path.split('/').length+1);
  const crumbs = p.path === parentPath ? [{label:p.label}] : [{label:parent?.label || '',path:parentPath},{label:p.label}];
  const schema: Thing[] = [
    {'@type':'BreadcrumbList',itemListElement:[{name:'Home',url:company.url},...crumbs.map(c=>({name:c.label,url:company.url+(c.path || p.path)}))].map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:c.url}))},
    ...(p.kind !== 'index' && p.kind !== 'resource' ? [{'@type':'ItemList' as const,itemListElement:selected.map((item,i)=>({'@type':'ListItem' as const,position:i+1,url:`${company.url}/products/${item.slug}`,name:productTitle(item)}))}] : []),
  ];
  const faqs = p.kind === 'index' ? [] : [
    {question:`How do I request a quotation for ${p.kind === 'resource' ? 'a motor' : p.label.toLowerCase()}?`,answer:'Share the product or application, required configuration, quantity and delivery destination. Include the existing nameplate or installation drawing when requesting a replacement.'},
    {question:'Are family specifications a guarantee for every configuration?',answer:'No. Ratings, dimensions and options depend on the selected order code. Use the model-specific manufacturer documentation and confirm the operating conditions before ordering.'},
  ];
  const siemensFaqs = [
    { question: 'Which Siemens motor information should I send for a quotation?', answer: 'Send the complete order code or a clear nameplate, plus output, voltage, frequency, speed, frame, mounting, duty, quantity and delivery destination. A drawing helps when dimensions must remain unchanged.' },
    { question: 'Do the listed Siemens motor pages confirm stock or authorisation for every model?', answer: 'No. They describe catalogue families and selection requirements. The proposed configuration, availability, documentation and any applicable commercial relationship must be confirmed in the written quotation.' },
    { question: 'Can you review an older Siemens motor against current Innomotics references?', answer: 'Yes. Include the installed nameplate, dimensions, duty and operating conditions. A current cross-reference must be checked against the exact order code and installation requirements.' },
  ];
  return <>
    <SEO title={p.title!} description={p.description!} faqs={p.key === 'siemens' ? siemensFaqs : faqs} alternates={marketAlternates.some(item=>item.path===p.path) ? marketAlternates : undefined} jsonLd={{'@context':'https://schema.org','@graph':schema}} />
    <div className="container"><Breadcrumbs items={crumbs} /></div>
    <section className="page-header"><div className="container"><span className="eyebrow">WYZTEC · INDUSTRIAL SUPPLIES</span><h1>{p.title}</h1><p>{p.intro}</p></div></section>
    <div className="container seo-page">
      {p.kind === 'index' ? <><section className="seo-hub-grid" aria-label={p.label}>{children.filter(child => !child.secondary).map(child=><article key={child.path}><h2><Link to={child.path}>{child.label}</Link></h2><p>{child.intro}</p><Link className="text-link" to={child.path}>Explore {child.label}</Link></article>)}</section>{children.some(child => child.secondary) && <p className="muted">Other destination enquiries: {children.filter(child => child.secondary).map(child => <Link key={child.path} to={child.path}>{child.label}</Link>)}</p>}</> : <>
        {p.key === 'uae' && <section aria-label="Wyztec UAE supply overview"><p>Wyztec is a multi-brand industrial distributor in Al Hamra Industrial Zone, Ras Al Khaimah. Request a quote for <Link to="/brands/siemens">Siemens / Innomotics motors</Link>, <Link to="/brands/marathon">Marathon motors and industrial fans</Link>, <Link to="/brands/metal-work">Metal Work pneumatics</Link>, <Link to="/brands/jumo">JUMO process instrumentation</Link> and <Link to="/brands/premium-transmission">Premium Transmission gearboxes</Link>.</p><p>Send us your model number or nameplate, quantity and delivery location.</p></section>}
        <section><h2>{p.kind === 'resource' ? 'Why the operating conditions matter' : 'Selection overview'}</h2><p>{p.technical}</p></section>
        <section><h2>{p.kind === 'resource' ? 'Motor RFQ checklist' : 'What to specify'}</h2><ol>{p.checks?.map(check=><li key={check}>{check}</li>)}</ol></section>
        {p.sections?.map(section=><section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}<div className="seo-links">{section.links.map(link=><Link key={link.path} to={link.path}>{link.label}</Link>)}</div></section>)}
        {p.kind === 'market' && <section><h2>Contact in Ras Al Khaimah</h2><p>{company.name}<br />{company.address}</p><a href={`tel:${company.tel}`}>{company.phone}</a><p><a href={`mailto:${company.email}`}>{company.email}</a></p></section>}
        <section><h2>{p.kind === 'resource' ? 'Motor families to explore' : p.kind === 'market' ? 'Equipment families to discuss' : 'Relevant products'}</h2>
          {error && <p role="status">Live catalogue updates are temporarily unavailable. Contact us to confirm the current selection.</p>}
          {!selected.length && <p role="status">{error?'Contact Wyztec for product information.':'Loading products…'}</p>}
          <div className="product-grid">{selected.map(item=><ProductCard key={item.id} product={item} />)}</div>
        </section>
        {p.kind === 'category' && <section><h2>Selection comparison</h2><div className="seo-table-scroll"><table className="spec-table"><caption>Product scope and selection guidance</caption><thead><tr><th scope="col">Product</th><th scope="col">Selection focus</th></tr></thead><tbody>{selected.map(item=><tr key={item.id}><th scope="row"><Link to={`/products/${item.slug}`}>{productTitle(item)}</Link></th><td>{item.selectionGuide}</td></tr>)}</tbody></table></div></section>}
        <FAQSection items={p.key === 'siemens' ? siemensFaqs : faqs} />
        <ManufacturerReferences items={p.references || []} />
        {['brand', 'category'].includes(p.kind) && <section><h2>{p.label} supply for Saudi Arabia and the GCC</h2><p>Wyztec supplies these product families from the UAE to buyers in Saudi Arabia, Qatar, Oman, Kuwait and Bahrain. Include your delivery destination, quantity and technical requirements when requesting a quotation.</p><div className="seo-links"><Link to="/markets/saudi-arabia">Equipment supply to Saudi Arabia</Link><Link to="/markets">Supply enquiries across the GCC</Link></div></section>}
      </>}
      {p.kind === 'market' && <section><h2>Explore our GCC markets</h2><div className="seo-links">{landingPages.filter(page => page.kind === 'market' && !page.secondary && page.path !== p.path).map(page => <Link key={page.path} to={page.path}>{page.label}</Link>)}</div></section>}
      <section><h2>Continue your selection</h2><div className="seo-links"><Link to="/categories">Equipment categories</Link><Link to="/brands">Brands in the catalogue</Link><Link to="/products">Complete product catalogue</Link><Link to="/markets">GCC supply enquiries</Link><Link to="/resources/motor-quotation-checklist">Motor quotation checklist</Link></div></section>
      {p.key === 'siemens' ? <SiemensEnquiryCTA /> : <RequestQuoteCTA />}
      {p.kind === 'category' && <RelatedGuides tags={[p.key]} />}
    </div>
  </>;
}
