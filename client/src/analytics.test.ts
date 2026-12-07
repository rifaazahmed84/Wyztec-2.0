// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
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
    'https://wyztec.com/not-found',
  );
  expect(ga.safePage('/contact?name=private#private')).toEqual({
    page_location: 'https://wyztec.com/contact',
    page_title: 'Contact | Wyztec',
    page_referrer: '',
  });
  ga.setConsent('granted');
  ga.track('enquiry_submit', { email: 'private@example.com' });
  expect(JSON.stringify(events())).not.toContain('private@example.com');
});

it('tracks published SEO routes without exposing drafts or query data', async () => {
  const ga = await setup();
  expect(ga.safePage('/brands/siemens?email=private@example.com').page_location).toBe('https://wyztec.com/brands/siemens');
  expect(ga.safePage('/markets/saudi-arabia').page_location).toBe('https://wyztec.com/markets/saudi-arabia');
  expect(ga.safePage('/ar').page_location).toBe('https://wyztec.com/not-found');
  expect(ga.safePage('/resources/private@example.com').page_location).toBe('https://wyztec.com/not-found');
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
