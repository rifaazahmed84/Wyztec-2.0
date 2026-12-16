import { expect, it } from 'vitest';
import { products } from '../../../server/src/data/products';
import { productBuyingContent } from './product-buying';

it('provides distinct 150-word buying descriptions and three FAQs for every published product', () => {
  const descriptions = new Set<string>();
  const titles = new Set<string>();
  for (const product of products) {
    const copy = productBuyingContent(product);
    expect(copy.title.length + ' | WyZtec'.length,product.slug).toBeLessThanOrEqual(60);
    expect(copy.description.length,product.slug).toBeLessThanOrEqual(160);
    const description = copy.paragraphs.join(' ');
    expect(description.split(/\s+/).length, product.slug).toBeGreaterThanOrEqual(150);
    expect(descriptions.has(description), product.slug).toBe(false);
    expect(titles.has(copy.title), product.slug).toBe(false);
    expect(copy.faqs, product.slug).toHaveLength(3);
    expect(description).toContain(product.specs[0].value);
    expect(description).toContain(product.selectionGuide);
    descriptions.add(description);
    titles.add(copy.title);
  }
});
