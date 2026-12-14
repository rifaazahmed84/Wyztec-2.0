import {describe,it,expect} from 'vitest';
import {priorityGuides,cylinderForce} from './priority-guides';
describe('guide calculations and editorial requirements',()=>{
  it('uses correct pressure and rod-area conversions',()=>{
    expect(cylinderForce(63,20,6)?.push).toBeCloseTo(1870.347,2);
    expect(cylinderForce(63,20,6)?.pull).toBeCloseTo(1681.851,2);
    expect(cylinderForce(63,63,6)).toBeNull();
    expect(cylinderForce(0,0,6)).toBeNull();
    expect(cylinderForce(63,20,-6)).toBeNull();
    expect(cylinderForce(NaN,20,6)).toBeNull();
    const saving=(15/.90-15/.93)*6000*.30;
    expect(saving).toBeCloseTo(967.742,2);
    expect(2000/saving).toBeCloseTo(2.067,2);
    expect(9550*7.5*.97/50*1.5).toBeCloseTo(2084.2875,2);
  });
  it('has substantive guides, summaries, metadata and visible review status',()=>{
    expect(priorityGuides).toHaveLength(5);
    for(const g of priorityGuides){
      const words=[g.summary,...g.sections.flatMap(s=>[s.title,...s.paragraphs,...(s.rows||[]).flat()]),...g.faqs.flatMap(f=>[f.question,f.answer])].join(' ').split(/\s+/).length;
      expect(words,g.slug).toBeGreaterThanOrEqual(1400);expect(words).toBeLessThanOrEqual(2200);
      expect(g.summary.split(/\s+/).length).toBeGreaterThanOrEqual(40);expect(g.summary.split(/\s+/).length).toBeLessThanOrEqual(60);
      expect(`${g.title} | Wyztec`.length).toBeGreaterThanOrEqual(50);expect(`${g.title} | Wyztec`.length).toBeLessThanOrEqual(60);
      expect(g.description.length).toBeGreaterThanOrEqual(140);expect(g.description.length).toBeLessThanOrEqual(160);
      expect(g.faqs.length).toBeGreaterThanOrEqual(4);expect(g.faqs.length).toBeLessThanOrEqual(5);
      expect(g.sections.some(s=>s.rows?.length)).toBe(true);
      expect(g.reviewStatus).toBe('Technical review pending');
      if (g.datePublished) expect(g.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
