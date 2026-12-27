import productPaths from './analytics-product-paths.json';
import { landingPages } from './data/seo';
import type { Metric } from 'web-vitals';

export const measurementId = 'G-GFDN7SXCXR';
const consentKey = 'wyztec.analytics-consent.v1';
const lifetime = 180 * 24 * 60 * 60 * 1000;
type Choice = 'granted' | 'denied';
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};
const browser = (typeof window === 'undefined' ? {} : window) as AnalyticsWindow;
const documentPath = typeof location === 'undefined' ? '/' : location.pathname;
let initialized = false;
let choice: Choice | null = readConsent();
let currentPath = '/';
let lastPath: string | null = null;
let loadContainer: (() => void) | undefined;
let waitingForLoader = false;

// The official GTM snippet lives in index.html; it is never called before consent.
export function registerGtmLoader(loader: () => void) {
  if (loadContainer) return;
  loadContainer = loader;
  if (waitingForLoader) pageView(currentPath);
}

export function enabledEnvironment(
  production = import.meta.env.PROD,
  hostname = typeof location === 'undefined' ? '' : location.hostname,
) {
  return production && ['wyztec.com', 'www.wyztec.com', 'wyztec-2-0.vercel.app'].includes(hostname);
}

export function readConsent(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(consentKey) || 'null');
    if (
      saved &&
      ['granted', 'denied'].includes(saved.choice) &&
      saved.expires > Date.now() &&
      saved.expires <= Date.now() + lifetime
    )
      return saved.choice;
  } catch {
    /* Storage is optional; default to no tracking. */
  }
  return null;
}

const pageTitles: Record<string, string> = {
  '/': 'Home',
  '/products': 'Products',
  '/about': 'About',
  '/industries': 'Industries',
  '/market-segments': 'Market segments',
  '/contact': 'Contact',
  ...Object.fromEntries(landingPages.map(page => [page.path, page.label])),
};
export function safePage(path: string) {
  const pathname = path.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  const product = Object.prototype.hasOwnProperty.call(productPaths, pathname)
    ? (productPaths as Record<string, string>)[pathname]
    : undefined;
  const known = Object.prototype.hasOwnProperty.call(pageTitles, pathname);
  return {
    page_location: `https://www.wyztec.com${product || (known ? pathname : '/not-found')}`,
    page_title: `${product ? 'Product' : known ? pageTitles[pathname] : 'Page not found'} | Wyztec`,
    page_referrer: '',
  };
}

function command(...args: unknown[]) {
  browser.gtag?.(...args);
}
function initialize() {
  if (initialized) return true;
  if (!loadContainer) {
    waitingForLoader = true;
    return false;
  }
  initialized = true;
  browser.dataLayer = browser.dataLayer || [];
  browser.gtag = function () {
    // Google's gtag queue consumes Arguments objects, matching its official bootstrap.
    // eslint-disable-next-line prefer-rest-params
    browser.dataLayer!.push(arguments);
  };
  command('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  command('consent', 'update', { analytics_storage: 'granted' });
  browser.dataLayer.push({
    analytics_consent: 'granted',
    ...safePage(currentPath),
  });
  loadContainer();
  void import('./webVitals').then(({ startWebVitals }) => {
    startWebVitals(metric => reportWebVital(metric, documentPath));
  }).catch(() => { /* Optional measurement must never interrupt the website. */ });
  return true;
}

/** Send only approved numeric metrics through the existing, consented Google tag. */
export function reportWebVital(metric: Metric, documentPath: string) {
  if (!enabledEnvironment() || !initialized || choice !== 'granted' || readConsent() !== 'granted') return;
  if (!['LCP', 'INP', 'CLS'].includes(metric.name) || !Number.isFinite(metric.value) || !Number.isFinite(metric.delta)) return;
  command('event', 'web_vitals', {
    send_to: measurementId,
    ...safePage(documentPath),
    metric_name: metric.name,
    metric_value: metric.value,
    metric_delta: metric.delta,
    metric_rating: ['good', 'needs-improvement', 'poor'].includes(metric.rating) ? metric.rating : 'unknown',
    non_interaction: true,
  });
}

function clearCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (name !== '_ga' && !name.startsWith('_ga_')) continue;
    const parts = location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
    for (const domain of domains)
      document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax`;
  }
}

export function setConsent(next: Choice) {
  choice = next;
  try {
    localStorage.setItem(consentKey, JSON.stringify({ choice, expires: Date.now() + lifetime }));
  } catch {
    /* Keep the choice for this page when storage is unavailable. */
  }
  if (!enabledEnvironment()) return;
  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] =
    next !== 'granted';
  if (next === 'denied') {
    command('consent', 'update', { analytics_storage: 'denied' });
    if (initialized)
      browser.dataLayer?.push({ event: 'wyztec_consent_update', analytics_consent: 'denied' });
    lastPath = null;
    clearCookies();
  } else {
    if (initialized) {
      command('consent', 'update', { analytics_storage: 'granted' });
      browser.dataLayer?.push({ event: 'wyztec_consent_update', analytics_consent: 'granted' });
    }
    pageView(currentPath);
  }
  window.dispatchEvent(new Event('wyztec:analytics-consent'));
}

export function pageView(pathname: string) {
  currentPath = pathname;
  if (!enabledEnvironment() || choice !== 'granted') return;
  const page = safePage(pathname);
  // Ignore query/hash changes and StrictMode replays, but count back/forward visits.
  if (lastPath === page.page_location) return;
  if (!initialize()) return;
  browser.dataLayer?.push({ event: 'wyztec_page_view', analytics_consent: 'granted', ...page });
  lastPath = page.page_location;
}

const reportedReceipts = new Set<string>();
const guideReceipts = new Set<string>();
export function trackGuide(event: 'guide_view' | 'checklist_download' | 'quote_request_from_guide', slug: string, receipt?: string) {
  if (!['guide_view','checklist_download','quote_request_from_guide'].includes(event) || !landingPages.some(g=>g.priorityGuide && g.key===slug)) return false;
  if (!enabledEnvironment() || choice !== 'granted' || readConsent() !== 'granted') return false;
  if (event === 'quote_request_from_guide' && (!receipt || !/^WYZ-[A-F0-9]{32}$/.test(receipt) || guideReceipts.has(receipt))) return false;
  if (!initialize()) return false;
  command('event',event,{send_to:measurementId,...safePage(`/resources/${slug}`),guide_slug:slug});
  if (event === 'quote_request_from_guide' && receipt) guideReceipts.add(receipt);
  return true;
}
// Only these enum values are sent; caller properties, URLs and form values are never spread.
export function track(event: string, properties?: Record<string, string | number>, receipt?: string) {
  if (!enabledEnvironment() || choice !== 'granted' || readConsent() !== 'granted') return;
  let name: string;
  let leadType: string;
  if (event === 'enquiry_submit') {
    if (!receipt || !/^WYZ-[A-F0-9]{32}$/.test(receipt) || reportedReceipts.has(receipt)) return;
    if (!['products', 'callback'].includes(String(properties?.type))) return;
    name = 'generate_lead';
    leadType = properties?.type === 'products' ? 'quote' : 'contact';
  } else if (event === 'whatsapp_click' || event === 'phone_click' || event === 'siemens_enquiry_click') {
    name = event;
    leadType = event === 'phone_click' ? 'phone' : event === 'whatsapp_click' ? 'whatsapp' : 'siemens';
  } else return;
  if (!initialize()) return;
  command('event', name, { send_to: measurementId, ...safePage(currentPath), lead_type: leadType });
  if (receipt) reportedReceipts.add(receipt);
}

export function trackContactClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest('a[href]');
  if (!anchor) return;
  const href = anchor.getAttribute('href') || '';
  if (href.startsWith('tel:')) track('phone_click');
  else {
    try { if (new URL(href, location.origin).hostname === 'wa.me') track('whatsapp_click'); } catch { /* Invalid links are not analytics input. */ }
  }
}
