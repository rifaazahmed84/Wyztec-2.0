import productPaths from './analytics-product-paths.json';
import { landingPages } from './data/seo';

export const measurementId = 'G-GFDN7SXCXR';
const consentKey = 'wyztec.analytics-consent.v1';
const lifetime = 180 * 24 * 60 * 60 * 1000;
type Choice = 'granted' | 'denied';
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};
const browser = (typeof window === 'undefined' ? {} : window) as AnalyticsWindow;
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
    page_location: `https://wyztec.com${product || (known ? pathname : '/not-found')}`,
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
  return true;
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

// Form and enquiry data are deliberately never forwarded to Google Analytics.
export function track(_event: string, _properties?: Record<string, string | number>) {
  /* intentionally inactive */
}
