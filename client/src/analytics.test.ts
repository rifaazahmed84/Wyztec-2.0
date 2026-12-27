// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import type { Metric } from 'web-vitals';
vi.mock('./webVitals', () => ({ startWebVitals: vi.fn() }));
const browser = window as Window & {
  dataLayer?: (ArrayLike<unknown> | Record<string, unknown>)[];
  gtag?: unknown;
  'ga-disable-G-GFDN7SXCXR'?: boolean;
};

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('PROD', true);
  vi.stubGlobal('location', { hostname: 'wyztec.com' });
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  });
  delete browser.dataLayer;
  delete browser.gtag;
  document.getElementById('test-gtm-loader')?.remove();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const events = () => browser.dataLayer || [];
const views = () =>
  events().filter((entry) => 'event' in entry && entry.event === 'wyztec_page_view');

it('tracks only approved guide slugs after consent and only confirmed guide leads',async()=>{
  const ga=await setup();const slug='industrial-equipment-rfq-checklist-gcc';
  expect(ga.trackGuide('guide_view',slug)).toBe(false);
  ga.setConsent('granted');
  expect(ga.trackGuide('guide_view','private@example.com')).toBe(false);
  expect(ga.trackGuide('guide_view',slug)).toBe(true);
  expect(ga.trackGuide('quote_request_from_guide',slug)).toBe(false);
  const receipt='WYZ-'+'B'.repeat(32);
  expect(ga.trackGuide('quote_request_from_guide',slug,receipt)).toBe(true);
  expect(ga.trackGuide('quote_request_from_guide',slug,receipt)).toBe(false);
  expect(JSON.stringify(events())).not.toContain(receipt);
  ga.setConsent('denied');expect(ga.trackGuide('checklist_download',slug)).toBe(false);
});

it('counts only confirmed leads, deduplicates receipts and excludes customer fields', async () => {
  const ga = await setup();
  const receipt = 'WYZ-' + 'A'.repeat(32);
  ga.track('enquiry_submit', {type:'products'}, receipt);
  expect(events()).toEqual([]);
  ga.setConsent('granted');
  const count = events().length;
  ga.track('enquiry_submit', {type:'products'});
  ga.track('enquiry_submit', {type:'products'}, 'invalid');
  expect(events().length).toBe(count);
  ga.track('enquiry_submit', {type:'products',email:'private@example.invalid'}, receipt);
  expect(Array.from(events().at(-1) as ArrayLike<unknown>)).toEqual(['event','generate_lead',expect.objectContaining({lead_type:'quote'})]);
  ga.track('enquiry_submit', {type:'products'}, receipt);
  expect(events().length).toBe(count+1);
  expect(JSON.stringify(events())).not.toContain(receipt);
  expect(JSON.stringify(events())).not.toContain('private@');
  ga.track('phone_click', {phone:'private'});
  expect(Array.from(events().at(-1) as ArrayLike<unknown>)[1]).toBe('phone_click');
  ga.track('whatsapp_click', {message:'private'});
  expect(Array.from(events().at(-1) as ArrayLike<unknown>)[1]).toBe('whatsapp_click');
  ga.setConsent('denied');
  const denied = events().length;
  ga.track('phone_click');
  expect(events().length).toBe(denied);
});

it('sends numeric Web Vitals only with current consent and strips query data', async () => {
  const ga = await setup();
  const metric: Metric = { name: 'LCP', value: 1200, delta: 1200, rating: 'good', id: 'test', entries: [], navigationType: 'navigate', navigationId: 1 };
  ga.reportWebVital(metric, '/contact?email=private@example.invalid');
  expect(events()).toEqual([]);
  ga.setConsent('granted');
  const before = events().length;
  ga.reportWebVital(metric, '/contact?email=private@example.invalid');
  const sent = Array.from(events().at(-1) as ArrayLike<unknown>);
  expect(sent).toEqual(['event', 'web_vitals', expect.objectContaining({metric_name:'LCP',metric_value:1200,page_location:'https://wyztec.com/contact',send_to:ga.measurementId})]);
  expect(JSON.stringify(sent)).not.toContain('private@');
  expect(events().length).toBe(before + 1);
  ga.reportWebVital({...metric, value: Number.NaN}, '/');
  expect(events().length).toBe(before + 1);
  ga.setConsent('denied');
  const deniedCount = events().length;
  ga.reportWebVital(metric, '/');
  expect(events().length).toBe(deniedCount);
  ga.setConsent('granted');
  vi.stubEnv('PROD', false);
  const localCount = events().length;
  ga.reportWebVital(metric, '/');
  expect(events().length).toBe(localCount);
});
async function setup() {
  const ga = await import('./analytics');
  ga.registerGtmLoader(() => {
    browser.dataLayer!.push({ event: 'gtm.js' });
    const script = document.createElement('script');
    script.id = 'test-gtm-loader'; // Test-only loader marker.
    document.head.appendChild(script);
  });
  return ga;
}

it('blocks development, localhost and preview domains even with consent', async () => {
  const ga = await setup();
  for (const host of ['localhost', '127.0.0.1', '[::1]', 'preview.vercel.app'])
    expect(ga.enabledEnvironment(true, host)).toBe(false);
  expect(ga.enabledEnvironment(false, 'wyztec.com')).toBe(false);
  vi.stubEnv('PROD', false);
  ga.setConsent('granted');
  ga.pageView('/contact');
  expect(events()).toEqual([]);
  expect(document.getElementById('test-gtm-loader')).toBeNull();
});

it('makes no Google request before consent or after decline', async () => {
  const ga = await setup();
  ga.pageView('/contact');
  ga.setConsent('denied');
  expect(events()).toEqual([]);
  expect(document.getElementById('test-gtm-loader')).toBeNull();
});

it('counts initial, client navigation and back visits exactly once', async () => {
  const ga = await setup();
  ga.pageView('/contact');
  ga.setConsent('granted');
  ga.pageView('/contact'); // StrictMode effect replay
  ga.pageView('/contact?email=private@example.com#name');
  ga.pageView('/products');
  ga.pageView('/contact'); // Back navigation
  expect(views()).toHaveLength(3);
  expect(document.querySelectorAll('#test-gtm-loader')).toHaveLength(1);
  expect(events().some((e) => 'length' in e && Array.from(e as ArrayLike<unknown>)[0] === 'config')).toBe(false);
  expect(events().filter((e) => 'event' in e && e.event === 'gtm.js')).toHaveLength(1);
  expect(JSON.stringify(events())).not.toContain('private@example.com');
});

it('redacts unknown paths and uses only allowlisted product URLs', async () => {
  const ga = await setup();
  expect(ga.safePage('/products/private@example.com').page_location).toBe(
    'https://www.wyztec.com/not-found',
  );
  expect(ga.safePage('/contact?name=private#private')).toEqual({
    page_location: 'https://www.wyztec.com/contact',
    page_title: 'Contact | Wyztec',
    page_referrer: '',
  });
  ga.setConsent('granted');
  ga.track('enquiry_submit', { email: 'private@example.com' });
  expect(JSON.stringify(events())).not.toContain('private@example.com');
});

it('tracks published SEO routes without exposing drafts or query data', async () => {
  const ga = await setup();
  expect(ga.safePage('/brands/siemens?email=private@example.com').page_location).toBe('https://www.wyztec.com/brands/siemens');
  expect(ga.safePage('/markets/saudi-arabia').page_location).toBe('https://www.wyztec.com/markets/saudi-arabia');
  expect(ga.safePage('/ar').page_location).toBe('https://www.wyztec.com/not-found');
  expect(ga.safePage('/resources/private@example.com').page_location).toBe('https://www.wyztec.com/not-found');
});

it('withdraws consent and allows later opt-in without injecting a second tag', async () => {
  const ga = await setup();
  ga.setConsent('granted');
  document.cookie = '_ga=test; path=/';
  ga.setConsent('denied');
  ga.pageView('/contact');
  expect(views()).toHaveLength(1);
  expect(browser['ga-disable-G-GFDN7SXCXR']).toBe(true);
  expect(document.cookie).not.toContain('_ga=');
  ga.setConsent('granted');
  expect(views()).toHaveLength(2);
  expect(document.querySelectorAll('#test-gtm-loader')).toHaveLength(1);
});

it('honors stored consent and rejects expired choices', async () => {
  localStorage.setItem(
    'wyztec.analytics-consent.v1',
    JSON.stringify({ choice: 'granted', expires: Date.now() + 10000 }),
  );
  const ga = await setup();
  ga.pageView('/about');
  expect(views()).toHaveLength(1);
  localStorage.setItem(
    'wyztec.analytics-consent.v1',
    JSON.stringify({ choice: 'granted', expires: Date.now() - 1 }),
  );
  expect(ga.readConsent()).toBeNull();
});

it('keeps the current route if consent arrives before the head loader registers', async () => {
  const ga = await import('./analytics');
  ga.pageView('/contact');
  ga.setConsent('granted');
  expect(views()).toHaveLength(0);
  const loader = vi.fn();
  ga.registerGtmLoader(loader);
  ga.registerGtmLoader(loader);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(views()).toEqual([
    { event: 'wyztec_page_view', analytics_consent: 'granted', ...ga.safePage('/contact') },
  ]);
});
