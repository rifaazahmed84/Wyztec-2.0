import definitions from '../../../server/src/data/seo-pages.json';
import type { Product } from '../types';
export type Landing = {
  path: string; kind: string; key: string; label: string; status: string; secondary?: boolean; priorityGuide?: boolean; tags?: string[];
  title?: string; description?: string; intro?: string; technical?: string;
  checks?: string[]; references?: { label: string; url: string }[]; reason?: string;
  sections?: {title:string; paragraphs:string[]; links:{label:string;path:string}[]}[];
};
export const landingPages = (definitions as Landing[]).filter(p => p.status === 'published');
export const categoryPages = landingPages.filter(p => p.kind === 'category');
export const marketAlternates = [
  {language:'en-AE',path:'/markets/uae'}, {language:'en-SA',path:'/markets/saudi-arabia'},
  {language:'en-QA',path:'/markets/qatar'}, {language:'en-OM',path:'/markets/oman'},
  {language:'en-KW',path:'/markets/kuwait'}, {language:'en-BH',path:'/markets/bahrain'},
  {language:'x-default',path:'/markets'},
];
export function productBrand(p: Product) {
  const key = p.brand.toLowerCase().replace(/\s/g, '');
  return key === 'altra' || key === 'premiumtransmission' ? 'premium-transmission' :
    key === 'metalwork' ? 'metal-work' : key;
}
export function productCategory(p: Product) {
  if (p.category.includes('Fans')) return 'industrial-fans';
  if (p.category.includes('Motors')) return 'electric-motors';
  if (p.category.includes('Gearboxes')) return 'gearboxes';
  if (p.category.includes('Pneumatics')) return 'pneumatics';
  return 'instrumentation';
}
export function productTitle(p: Product) {
  const modelNames: Record<string,string> = {
    'jumo-jumo-aquis-touch':'JUMO AQUIS touch',
    'jumo-jumo-cti-750':'JUMO CTI-750',
    'jumo-logoscreen-700':'JUMO LOGOSCREEN 700',
    'jumo-flowtrans-mag-h20':'JUMO flowTRANS MAG H20',
    'jumo-dtrans-as-02':'JUMO dTRANS AS 02',
  };
  if(modelNames[p.slug])return modelNames[p.slug];
  let name = p.name.replace(/\s+-\s+JUMO$/i, '').replace(/^Industrial Transmitter - JUMO /, 'Industrial Transmitter - ').replace(/^Paperless Recorder - JUMO /, 'Paperless Recorder - ');
  if (name === name.toUpperCase()) name = name.split(' ').map(word => /^(IE[234]|TEFC|FRL|ALTRA)$/.test(word) ? word : word.charAt(0)+word.slice(1).toLowerCase()).join(' ');
  const brand = ({MARATHON:'Marathon','METAL WORK':'Metal Work','PREMIUM TRANSMISSION':'Premium Transmission'} as Record<string,string>)[p.brand] || p.brand;
  return name.toLowerCase().startsWith(brand.toLowerCase() + ' ') ? name : `${brand} ${name}`;
}
export function relevantProducts(page: Landing, products: Product[]) {
  if (page.kind === 'brand') return products.filter(p => productBrand(p) === page.key);
  if (page.kind === 'category') return products.filter(p => productCategory(p) === page.key);
  if (page.kind === 'resource') return products.filter(p => productCategory(p) === 'electric-motors');
  if (page.kind === 'market') return [...new Map(products.map(p=>[productCategory(p),p])).values()];
  return products;
}
