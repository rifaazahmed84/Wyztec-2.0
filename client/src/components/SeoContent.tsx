import { Link } from 'react-router-dom';
import { useEnquiry } from '../context/Enquiry';
import type { Product } from '../types';
import { landingPages, productBrand, productCategory } from '../data/seo';
import references from '../data/manufacturer-references.json';
import { productBuyingContent } from '../data/product-buying';
import { track } from '../analytics';

export function Breadcrumbs({ items }: { items: { label: string; path?: string }[] }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>
    {items.map((item, i) => <span key={i}> / {item.path ? <Link to={item.path}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}
  </nav>;
}
export function RequestQuoteCTA() {
  const { setOpen } = useEnquiry();
  return <section className="seo-cta"><h2>Discuss your equipment requirement</h2>
    <p>Share the model or application, operating conditions, quantity and destination. Confirm the selected configuration and documentation with the quotation.</p>
    <button className="button primary" onClick={() => setOpen(true)}>Request a quotation</button>
    <Link className="text-link" to="/contact">Contact Wyztec</Link>
  </section>;
}
export function SiemensEnquiryCTA() {
  const { setOpen } = useEnquiry();
  return <section className="seo-cta siemens-cta">
    <span className="eyebrow">Siemens / INNOMOTICS enquiries</span>
    <h2>Enquire about Siemens products</h2>
    <p>Send the model, nameplate, duty, mounting details, quantity and UAE or GCC destination. We will confirm the proposed configuration and supply scope in the quotation.</p>
    <button className="button primary" onClick={() => { track('siemens_enquiry_click'); setOpen(true); }}>Request Siemens quotation</button>
    <Link className="text-link" to="/contact">Submit motor specifications</Link>
  </section>;
}
export function FAQSection({ items }: { items: { question: string; answer: string }[] }) {
  return <section className="seo-faq"><h2>Procurement questions</h2>{items.map(item => <div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}</section>;
}
export function ManufacturerReferences({ items }: { items: { label: string; url: string }[] }) {
  if (!items.length) return null;
  return <section className="seo-references"><h2>Manufacturer references</h2><p>Use the applicable manufacturer document and order code to confirm a selection. Family references do not certify every listed variant.</p><ul>{items.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">{item.label}</a></li>)}</ul></section>;
}
export function ProductSeoContent({ product }: { product: Product }) {
  const brand = landingPages.find(p => p.path === `/brands/${productBrand(product)}`);
  const category = landingPages.find(p => p.path === `/categories/${productCategory(product)}`);
  const links = (references as Record<string, string[]>)[product.slug] || [];
  const buying = productBuyingContent(product);
  return <section className="seo-product-context">
    <RelatedGuides tags={[productCategory(product)]} />
    <section className="product-buying-guide"><h2>Selection and quotation guidance</h2>{buying.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</section>
    <h2>Explore this product family</h2><div className="seo-links">
      {category && <Link to={category.path}>{category.label} selection and products</Link>}
      {brand && <Link to={brand.path}>{brand.label} catalogue</Link>}
      {productCategory(product) === 'electric-motors' && <Link to="/resources/motor-quotation-checklist">Prepare a motor quotation request</Link>}
    </div>
    <FAQSection items={buying.faqs} />
    <ManufacturerReferences items={links.map((url, i) => ({url,label:`${product.brand} ${product.name} — reference ${i+1}`}))} />
  </section>;
}

export function RelatedGuides({tags}:{tags:string[]}) {
  const guides=landingPages.filter(g=>g.priorityGuide && g.tags?.some(tag=>tags.includes(tag)));
  if(!guides.length)return null;
  return <section><h2>Need help choosing?</h2><p>Use these buying guides to prepare your technical requirements.</p><ul>{guides.map(g=><li key={g.path}><Link to={g.path}>{g.label}</Link></li>)}</ul></section>;
}
