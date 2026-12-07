import definitions from '../../../server/src/data/seo-pages.json';
import type { Product } from '../types';
export type Landing = {
  path: string; kind: string; key: string; label: string; status: string; secondary?: boolean;
  title?: string; description?: string; intro?: string; technical?: string;
  checks?: string[]; references?: { label: string; url: string }[]; reason?: string;
};
export const landingPages = (definitions as Landing[]).filter(p => p.status === 'published');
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
  const name = p.name.replace(/\s+-\s+JUMO$/i, '').replace(/^Industrial Transmitter - JUMO /, 'Industrial Transmitter - ').replace(/^Paperless Recorder - JUMO /, 'Paperless Recorder - ');
  return name.toLowerCase().startsWith(p.brand.toLowerCase() + ' ') ? name : `${p.brand} ${name}`;
}
export function relevantProducts(page: Landing, products: Product[]) {
  if (page.kind === 'brand') return products.filter(p => productBrand(p) === page.key);
  if (page.kind === 'category') return products.filter(p => productCategory(p) === page.key);
  if (page.kind === 'resource') return products.filter(p => productCategory(p) === 'electric-motors');
  return products;
}
