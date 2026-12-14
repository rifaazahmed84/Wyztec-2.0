import content from './priority-guides.json';
export type Guide = {
  slug: string; title: string; description: string; summary: string; category: string;
  tags: string[]; products: string[]; datePublished: string | null; dateModified: string;
  reviewedBy: string; reviewStatus: string; imageAlt: string;
  sections: {id: string; title: string; paragraphs: string[]; headers?: string[]; rows?: string[][]}[];
  faqs: {question: string; answer: string}[];
  sources: {label: string; url: string}[];
};
export const priorityGuides = content as Guide[];
export const guidePath = (guide: Guide) => `/resources/${guide.slug}`;
export function relatedGuides(tags: string[], exclude?: string) {
  return priorityGuides.filter(g => g.slug !== exclude && g.tags.some(tag => tags.includes(tag)));
}
export function cylinderForce(bore: number, rod: number, pressure: number) {
  if (![bore, rod, pressure].every(Number.isFinite) || bore <= 0 || rod < 0 || rod >= bore || pressure <= 0) return null;
  return {push: pressure * 0.1 * Math.PI * bore ** 2 / 4, pull: pressure * 0.1 * Math.PI * (bore ** 2 - rod ** 2) / 4};
}
