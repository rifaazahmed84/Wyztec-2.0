# Technical SEO implementation audit

Date: 3 December 2026. Baseline evidence: `../WYZTEC-SEO-AEO-GEO-AUDIT.md`. This document distinguishes local checks from deployed behaviour.

| Finding | Local change | Verification / limitation |
|---|---|---|
| CSR shell contained no product content | Vite SSR build plus prerender step emits 53 indexable HTML pages and a 404 page | JavaScript-disabled crawl verifies H1, metadata, overview and all specification values for each of 31 products |
| Non-www canonicals conflicted with final www domain | Central client/server origin set to https://www.wyztec.com | All 53 canonicals and sitemap entries checked; domain/DNS unchanged |
| Catalogue initially exposed nine cards | All 31 cards are in initial HTML | Internal link crawl passes; filters still use existing API |
| Sixteen documented aliases behaved as duplicate pages | Approved permanent redirects: local Express 301, Vercel permanent 308 | All local aliases match destinations; hosted response codes need approved preview |
| Invalid routes/assets returned app shell 200 | Unknown document paths use actual 404 response and noindex page | Invalid product, country, Arabic, document and generic paths checked locally |
| Missing brand/category intent owners | Five brand and five category pages plus four hubs, UAE page and one resource | 16 new indexable pages; seven draft entries excluded |
| Fragmented metadata/schema | One central graph and consistent title/description/canonical/social tags | One Organization per graph; 53 unique titles/descriptions; Product schema on all products; no fabricated offers/reviews |
| SSR could disturb stored basket/consent | Defer storage state until mount; preload current route before hydration | Automated quotation/analytics/browser checks; no extra analytics loader |
| Mobile landing grid too narrow | One-column cards on small phones; two on tablets | Visual inspection plus card-width/overflow assertions |

## Rendering and deployment design

`npm run build` runs client compilation, browser bundle, SSR bundle, server compilation and `scripts/prerender.mjs`. The script reads the published public API, validates nonempty products and writes a snapshot into HTML. There are no build-time database writes or credentials. A local QA fixture can be explicitly supplied through `SEO_CATALOG_FILE`; that override is forbidden when VERCEL=1.

The client hydrates the same route with the same public snapshot, then refreshes via the existing APIs. Later navigation remains React Router navigation. Model data, Supabase, Resend/SMTP behaviour and submission services are preserved. Snapshot freshness depends on rebuilding: additions/removals need a rebuild for initial HTML and sitemap parity. Build fails rather than publishing an empty catalogue when the public API is unavailable. This introduces a public API build dependency and should be monitored.

Vercel clean URLs map route.html files; filesystem matches precede rewrites according to its documentation. Remaining paths reach the existing function for genuine 404s. The 404 HTML is included in the function bundle. Local Express explicitly resolves clean HTML before directories to prevent `/products` being shadowed by its product folder. No new server-rendered request process or framework is introduced.

## Indexing controls and scope

Robots wildcard policy remains unchanged; sitemap points at www. No invented lastmod dates. Filter/search/sort queries receive client-rendered noindex with catalogue canonical; the initial static response is shared with the catalogue, so this noindex relies on rendering. UTM-only links retain indexability. No hreflang for nonexistent translations. No unsupported LocalBusiness, Article author, price or stock claims. JSON-LD structural checks are not a Google rich-result eligibility certification.

Static HTML embeds the public catalogue on each route for consistent hydration. This increases document size; gzip/CDN performance must be checked after release. The browser bundle remains split by page and adds no packages. Images retain dimensions and existing assets. Local Lighthouse results, when complete, are recorded in the implementation report; they are laboratory samples, not field Core Web Vitals or an INP guarantee.

## Deployment gates

Run a Vercel preview only after review approval. Check all sitemap URLs, redirects, invalid asset status, query noindex, cache headers, product/API refresh, consent and real successful form receipt in the approved environment. Google URL Inspection, Search Console coverage, genuine bot logs/WAF behaviour, field CWV and live GTM configuration remain unverified. No production changes have been made.
