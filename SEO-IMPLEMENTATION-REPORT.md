# WyZtec production SEO infrastructure

**Lighthouse status update, reviewed 14 December:** NO_NAVSTART is resolved in the local audit harness. Nine valid sequential mobile audits completed; each page's median performance score is 94. See the final investigation section below. Earlier unverified-performance entries are historical, not the current result.

Latest update: see the **11 December lead-generation SEO addendum** at the end for the subsequent request, verification decisions, current content/schema/conversion changes and next ten content briefs. Earlier tables describe the 9 December baseline implementation.

Review date: 9 December 2026. Branch: `feature/production-seo-infrastructure`.
Baseline: `9e216cb`. Changes are local and uncommitted. Nothing pushed or deployed.

## Scope and audit

Inspected the root/client/server manifests, npm lockfile, React router, Vite client/SSR configuration, metadata component, public catalogue snapshot, prerenderer, Express routing, Vercel configuration, analytics/consent implementation, image pipeline and existing test scripts before implementation. There was no applicable AGENTS.md in the workspace search.

The website already uses React 18.3.1, TypeScript 5.7.3, Vite 6.4.6, React Router 7.18.6, Express 4.22.3 and Supabase. Its Vite SSR build generates static HTML for 59 indexable routes: six main pages, 31 products and 22 published brand/category/market/resource pages. A separate 404 document is also generated. This approach was retained; no framework migration or competing renderer was introduced.

Existing implementation retained and verified:

- Unique titles/descriptions, self-referencing `https://www.wyztec.com` canonicals, Open Graph/Twitter metadata and one JSON-LD graph per indexable page.
- Organization, WebSite, WebPage, BreadcrumbList, Product and relevant ItemList schema. No invented offers, prices, availability, ratings or reviews. Products without offers/reviews may not qualify for Google's product rich results; truthful schema is preferable to fabricated eligibility.
- Public descriptions/specifications, all catalogue cards, linked breadcrumbs and contextual links in the initial HTML.
- XML sitemap generated from published catalogue/landing routes at build time, plus the existing dynamic Express sitemap endpoint. Robots allows public crawling and identifies the sitemap.
- Sixteen documented legacy product redirects and real 404/noindex responses. Filter/search variants keep their existing client-side noindex and canonical behavior.
- Existing UAE, Saudi Arabia and GCC copy and market links. No new service, dealership, certification or delivery claims were added.

## Packages

Installed through normal npm workspace installation and updated `package-lock.json`; no force or legacy-peer-deps flags were used. The Lighthouse update exposed two transitive advisories; compatible updates to cross-spawn and minimatch resolved them. npm then reported zero vulnerabilities.

| Package | Locked version | Decision |
|---|---|---|
| schema-dts | 2.1.0 | Added as client development dependency: schema.org compile-time graph/node validation. No runtime bundle dependency. |
| web-vitals | 6.2.3 | Added as client dependency: real LCP, INP and CLS measurement, dynamically loaded after analytics consent. |
| rollup-plugin-visualizer | 7.3.0 | Added as client development dependency: local gzip/Brotli bundle analysis; report excluded from deploy output. Supports Rollup 4 and Node 22+. |
| sharp | 0.35.5 | Already installed; reused for responsive WebP derivatives. |
| @playwright/test | 1.65.1 | Already installed; reused for browser, mobile, analytics and quote/contact regression checks. |
| react-helmet-async | 2.0.5 | Already installed and used by SSR and client navigation. Retained because React 18 has no equivalent built-in metadata hoisting; replacing it would add migration risk. |
| lighthouse | 13.7.0 | Updated the existing 13.6.0 development tool to the maintained compatible release after its Chrome tracing failure; used for programmatic reports and performance budgets. |
| sitemap | Not installed | Existing small, validated build/runtime sitemap generators already satisfy this catalogue's requirements; adding a second generator is unnecessary. |
| @lhci/cli | Not installed | Existing Lighthouse runner plus the added GitHub workflow provide report artifacts and assertions without a second Lighthouse dependency tree. |

Use a current Node 22 LTS patch in CI/deployment. Local verification used Node 25.9.0. The pre-existing root Node constraint (`>=22.12.0`) is broader than Lighthouse's Node `>=22.19` requirement; no hosting setting was changed. The workflow selects the current Node 22 release. Native Sharp install scripts must be allowed by the build environment.

## Implemented changes

### Typed metadata and structured data

`SEO.tsx` now exports the reusable `SeoMetadata` contract. Its supplied JSON-LD and assembled graph use schema-dts types rather than unrestricted objects/casts. Landing-page lists are typed too. Twitter image alternative text now matches the descriptive page title. Existing canonical origins, page copy, organization details and product facts are preserved.

### Responsive images

The new build/dev pre-step reads local product images and emits content-hashed 400px and 800px WebP derivatives without modifying originals or product records. It never enlarges smaller images. A deterministic manifest supplies `srcset` candidates, including original resolution where useful. Generated image files are ignored by Git but copied into the Vite deployment output during the build.

Product cards use viewport-appropriate sizes; gallery thumbnails request small images and the main product image has appropriate sizes, eager loading and high fetch priority. Below-fold images remain lazy, dimensions remain reserved, decoding is asynchronous, and an image failure clears the responsive candidates before using the existing placeholder. Unknown/new API images without a manifest entry retain their original source. The homepage hero is intentionally typography/CSS, so no hero photo or image preload was added.

Measured asset totals: 49 source images = 1,482,158 bytes; their smallest derivatives = 296,416 bytes (about 80% less). This is an aggregate asset comparison, not a claim of an 80% faster page. All 147 manifest candidates, including originals, were checked against generated files and actual widths.

### Core Web Vitals and analytics

The existing `GTM-P3QXL4PJ` and GA4 `G-GFDN7SXCXR`, consent controls, page-view events, Search Console verification and URL allowlist remain intact. No second Google tag or page-view mechanism was installed.

After consent initializes the existing tag, a separate 8.87 KB / approximately 3.39 KB gzip chunk registers the standard Web Vitals observers once. Its callbacks check production eligibility, current consent and consent expiry before sending a `web_vitals` event through the existing `gtag` queue, targeted to the existing measurement ID. Parameters are limited to metric name/value/delta/rating, the existing sanitized page fields and `non_interaction`. No DOM attribution, input values, form data, raw query strings or arbitrary event properties are forwarded. Development, localhost, unknown preview domains, rejected/withdrawn/expired consent and non-finite metrics are excluded.

These are document-lifetime measurements attributed to the initial document URL, not invented per-SPA-route vitals. INP needs a real interaction; some measurements are emitted when the page becomes hidden. GA4 receipt and field distributions remain unverified until an approved deployment receives consented traffic. Custom GA4 reporting definitions may be needed to explore the metric parameters; no dashboard/account configuration was changed.

### Regression tooling

- Added npm entry points for responsive images, SEO verification, analytics browser verification and mobile Lighthouse checks.
- Bundle visualizer writes `.qa/seo/bundle.html`, outside `client/dist`.
- Expanded SEO checks to verify built and runtime sitemaps, robots, social tags, static files, preserved API rewrites and brand filtering.
- Quote browser regression accepts correctly loaded responsive images rather than incorrectly requiring every viewport to download a 1200px original.
- Lighthouse saves full JSON/HTML artifacts, discovers Chrome portably, includes best-practices auditing and fails if tracing fails or mobile budgets fail (performance 90, SEO 100, LCP 2500ms, CLS 0.1). TBT is reported as a lab diagnostic, not misrepresented as INP.
- Added a read-only pull-request/manual GitHub workflow for typecheck, lint, tests, build, browser regressions and Lighthouse artifacts. It has no deployment or notification step and needs no production secrets. GitHub execution remains unverified until the branch is reviewed/pushed.

## Before/after evidence

| Check | Baseline | Current branch |
|---|---|---|
| Indexable prerendered pages / public products | 59 / 31 | 59 / 31; preserved |
| Unique titles/descriptions, canonicals, initial content | Passed on all 59 | Passed on all 59 |
| Link graph / orphan pages | Zero broken page targets / zero orphans | Zero broken page targets / zero orphans |
| Local legacy redirects | All 16 passed | All 16 passed |
| Mobile overflow / runtime errors | None on 59 routes at 390px | None on all 59 routes |
| Automated WCAG A/AA checks | Zero violations on eight representative templates | Zero violations on the same eight templates |
| Responsive product candidates | Not present | 49 sources / 147 validated candidates |
| Core Web Vitals monitoring | Absent | Implemented; consent/privacy unit regression passed; field receipt unverified |
| Main browser chunk | 255.45 KB / 82.50 KB gzip | About 256.03 KB / 82.80 KB gzip |
| Product-card chunk | 1.97 KB / 0.95 KB gzip | 14.36 KB / 2.62 KB gzip, including responsive manifest |
| Lighthouse mobile performance | NO_NAVSTART on all three sample routes; no valid score | Still NO_NAVSTART after updating to 13.7.0; performance/LCP/CLS/TBT unverified |

Unit/API suite passed: 24 server tests, 17 client tests and five image tests. Nine IndexNow tests also passed. Type checking and lint passed following fixture corrections. Final client/server compilation succeeded; one public catalogue fetch returned ECONNRESET, and rerunning the prerender stage succeeded with all 59 routes. No stale or empty-catalog fallback was used.

Read-only checks against the existing production deployment confirmed 200 HTML/H1 responses for home, products, a product, brand and Saudi market page; 200 JSON for `/api/products`; 308 for a legacy alias; and 404/noindex for an unknown URL. `vercel.json` is unchanged: its clean static HTML files take precedence on the deployed site, while API rewrites remain explicit and unknown pages use the existing function fallback. These observations validate the current production configuration, not a deployment of this branch.

Evidence is stored locally under ignored `.qa/seo/` (baseline/final route reports, image totals, bundle analysis, Lighthouse reports), plus `.qa/quote-workflow.json`. Initial test fixture compilation errors and the transient network error were real failures corrected/retried during implementation; they are not presented as successful runs.

## Modified and added files

- `.gitignore`: ignore generated responsive binaries.
- `package.json`, `client/package.json`, `package-lock.json`: compatible dependencies and repeatable commands.
- `client/vite.config.ts`: bundle analysis.
- `client/src/components/SEO.tsx`, `client/src/pages/LandingPage.tsx`: typed graph/metadata and Twitter image alt.
- `client/src/components/ProductImage.tsx`, `client/src/pages/ProductDetail.tsx`: responsive sizing, fallback and priority.
- `client/src/data/responsive-images.json`: generated candidate manifest (new).
- `scripts/responsive-images.mjs`: derivative generation (new).
- `client/src/webVitals.ts`: observer registration (new).
- `client/src/analytics.ts`, `client/src/analytics.test.ts`: consent-safe reporting and privacy test.
- `scripts/verify-seo.mjs`, `scripts/verify-quotes.mjs`, `scripts/seo-performance.mjs`: stronger verification and reports.
- `.github/workflows/seo-checks.yml`: validation workflow (new).
- `SEO-IMPLEMENTATION-REPORT.md`: this report (new).

The unrelated `hostinger-static/` directory and `wyztec-hostinger-ready.zip` are untouched. Source product data/images, CSS/branding, public URLs, Supabase configuration, contact/quote handlers, email configuration, environment files, DNS and deployment ownership are unchanged. No server credential was read or copied into client code.

## Remaining issues and release procedure

1. Complete/review final browser and Lighthouse results below. A missing performance result is not a performance pass. Real mobile devices and field Core Web Vitals cannot be certified by a local emulation run.
2. Review `git diff` and this report. Do not merge, push or deploy until approved. No changes have been committed.
3. On a current Node 22 LTS checkout, use `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:indexnow`, and `npm run build`. Build reads the public production catalogue; its availability is a deployment prerequisite. Catalogue changes require rebuilding the public snapshots and sitemap.
4. Install Chrome for the QA environment if needed (`npx playwright install --with-deps chrome` on Linux CI). Run `npm run test:seo`, `npm run test:quotes:browser`, `npm run test:analytics:browser`, and `npm run test:seo:performance`. The regression scripts use test-only process settings and isolated data, not production environment files.
5. After approval, deploy a Vercel preview using existing project ownership/configuration. Verify static/clean routes, query noindex behavior, `/api/products`, 16 redirects and an invalid route's HTTP 404. Test forms only against an approved isolated backend; do not generate customer email during review.
6. After production approval and deployment, verify GA4 receipt of consented Web Vitals, monitor Search Console and Bing, and compare field metrics when sufficient traffic exists. Retain the existing successful sitemap registration. IndexNow is already configured separately and was not triggered by this branch.

Search Console's 11 previously reported crawled-but-not-indexed URLs have not been supplied; their individual causes remain unresolved. No indexing, ranking or AI citation improvement is guaranteed. Filtered catalogue variants share indexable raw catalogue HTML and receive noindex after client rendering; changing that existing behavior would require a separately reviewed edge/server query policy. Existing product specifications and authorization claims were not independently recertified.

## Final verification

| Final check | Actual result |
|---|---|
| Complete production build with final lockfile | PASS: client/SSR/server compilation and all 59 prerendered routes plus 404; final run exited 0 |
| TypeScript and ESLint | PASS after all source changes and dependency updates |
| Server/client/image unit tests | PASS: 24 + 17 + 5 |
| IndexNow tests | PASS: nine; no actual notification submitted |
| Raw HTML SEO | PASS: all 59 routes, unique metadata, self-canonicals, H1, product overviews/specifications and JSON-LD |
| Sitemap, robots and social metadata | PASS: built/runtime route parity, public robots rules and required social tags |
| Internal links | PASS: no broken route targets or orphan pages |
| Local redirects and HTTP 404s | PASS: 16 redirects; tested invalid paths return 404/noindex |
| Mobile browser | PASS: all 59 routes at 390px without overflow or uncaught runtime errors |
| Automated accessibility | PASS: no tested WCAG A/AA violations across eight representative templates; not a manual certification |
| Catalogue/quote/contact browser regression | PASS: six checks, including 375px/1440px image/quote flow, quantity persistence, lost-response retry with one database record, and separate contact receipt |
| Analytics browser regression | PASS: production-domain simulation and localhost exclusion, consent, navigation, privacy and no runtime errors; Google requests intercepted |
| Responsive image files | PASS: 49 sources and all 147 candidate widths validated |
| Dependency audit | PASS: npm reported zero known vulnerabilities after compatible transitive fixes |
| Workflow YAML / diff whitespace | PASS locally; GitHub execution not performed |
| Lighthouse mobile | BLOCKED: Chrome 158.0.8127.108 with Lighthouse 13.6.0 and 13.7.0 consistently returned NO_NAVSTART on home, a product and a category. Performance score is null; LCP/CLS/TBT cannot be claimed. Full artifacts retained. Accessibility and SEO each reported 100 on these samples, which does not establish performance. |
| Field INP/LCP/CLS and GA4 receipt | UNVERIFIED: needs approved deployment and consented real traffic |

The branch is ready for source/content review, not an unconditional performance sign-off. The performance check deliberately exits nonzero on trace failure and the added workflow will expose that failure rather than silently pass it. Reproduce Lighthouse on a supported clean Chrome environment/CI and inspect the saved reports before approving the performance budget. No production push or deployment was performed.

## 11 December lead-generation SEO addendum

Status: implemented on the same local review branch; not committed, pushed or deployed. This section supersedes earlier descriptions of inactive enquiry/click tracking and the IndexNow opt-in variable. No additional packages installed for this request.

### Requested checklist

| Request | Implementation / decision |
|---|---|
| Determine platform | Custom React/TypeScript/Vite + Express/Supabase, not WordPress. No WordPress SEO/cache plugins installed. |
| Google/Bing verification tags | Owner confirmed no duplicate Google tag is needed and Bing is verified through Search Console. Existing verification retained; no invented tokens or redundant tags added. Bing sitemap processing not independently inspected. |
| Sitemap and robots | Existing generated 59-route sitemap retained and validated. Live robots is `User-agent: *`, `Allow: /`, with the canonical sitemap URL. This permits Googlebot, Bingbot, GPTBot, OAI-SearchBot and PerplexityBot. Actual crawler-IP/WAF access is not verified. |
| IndexNow | Existing hosted key checked: HTTP 200 and matching content. Removed the repository-variable opt-in from the workflow; after review/release, successful Vercel status events validate the current main revision and notify changed public pages. No notification sent during this work. Supabase-only changes still need a fresh deployment to update static HTML; no database webhook/deploy hook was invented or configured. |
| Structured data | Added one Ras Al Khaimah LocalBusiness entity linked to the existing Organization, using the supplied address and existing public contact details. Retained Product and BreadcrumbList. Added FAQPage from the exact same question/answer data shown to visitors. No prices, stock, ratings, opening hours or coordinates invented. |
| Buyer metadata | Rewrote all 31 product metadata descriptions with enquiry intent and normalized display lettering; reviewed titles for product-family buyer wording. Updated five brand and seven existing market metadata pairs. No URLs changed. Armenia remains secondary in navigation and is excluded from the GCC alternate cluster. |
| Product depth | Added 31 individually scoped buying introductions, equipment-specific selection guidance, actual specification references and RFQ requirements. Each description exceeds 150 words independently of FAQs. Every product has three visible FAQs. Manufacturer data/specification tables remain unchanged. |
| Meknoid URLs | Owner explicitly chose to keep existing slugs. The 16 existing legacy redirects already point toward these canonical records. Reversing them could create loops; no renaming or new redirects performed. |
| Quote/contact conversion | Confirmed successful saved requests call `generate_lead` with enum `lead_type=quote` or `contact`. Invalid/missing receipts are rejected; repeat receipts are suppressed in memory. Receipt IDs are not sent to GA4. |
| Phone/WhatsApp conversion | Shared click listener covers existing links and sends `phone_click` or `whatsapp_click`, with enum lead type only. This measures click intent, not completed calls/messages. No destination phone number, message text, customer information or form field is sent. |
| Consent | Conversion events use the existing Google tag, current production allowlist and current unexpired analytics consent. No second GA4 tag/page-view event. No retroactive replay of actions taken without consent. |
| Regional targeting | Reciprocal self-inclusive `en-AE`, `en-SA`, `en-QA`, `en-OM`, `en-KW`, `en-BH` HTML hreflang on corresponding market pages, with `/markets` as x-default. Each keeps its own canonical. No pretend Arabic translations or generic GCC language code. |

FAQPage is semantically accurate but Google restricts FAQ rich results principally to authoritative government/health sites. The 150-word threshold is an editorial requirement, not a Google indexing threshold. Useful selection guidance, factual specifications and clear enquiry paths matter more than word count alone.

GPTBot is distinct from ChatGPT search's OAI-SearchBot. Both remain permitted as requested. Allowing crawlers, using schema and submitting IndexNow do not guarantee indexing, rankings or citation by Google, Bing, Copilot, ChatGPT or Perplexity.

### Additional changed files

- New `client/src/data/product-buying.ts` and `product-buying.test.ts`: individual product guidance, metadata, shared FAQs and coverage checks.
- `client/src/data/seo.ts`: readable product titles and reciprocal market alternate definitions.
- `client/src/components/SEO.tsx`, `SeoContent.tsx`, `client/src/pages/ProductDetail.tsx`, `LandingPage.tsx`: visible buying copy, factual schema and alternate links.
- `server/src/data/seo-pages.json`: brand/market editorial metadata only; not product data.
- `client/src/analytics.ts`, `analytics.test.ts`, `client/src/components/ContactForm.tsx`, `Layout.tsx`: consent-safe conversion reporting and listeners; submission APIs unchanged.
- `scripts/verify-seo.mjs`, `verify-analytics.mjs`: FAQ/schema parity, content length, region alternates and contact-click privacy regression.
- `.github/workflows/indexnow.yml`, `README.md`: automatic post-deployment notification behavior and account status.
- This report: checklist, verification, account steps and editorial backlog.

### Verification and remaining account steps

- Build, TypeScript and ESLint passed after fixing a type check for optional selection guidance.
- Tests passed: 24 server, 19 client, five image and nine IndexNow tests. Product coverage verifies unique descriptions/titles, at least 150 words, three FAQs and real specification references for every static catalogue record.
- All 59 prerendered routes passed raw HTML/schema checks, with zero orphan pages or mobile overflow; all 16 redirects passed. Eight representative accessibility scans reported no tested WCAG A/AA violations.
- Six local quote/contact browser checks passed against isolated PostgreSQL. Production-domain simulation verified one event per phone/WhatsApp click, no clicked phone number in the payload, and no further events after consent withdrawal. Localhost remained excluded. Google requests were intercepted; these tests do not prove live GA4 receipt.
- Core Web Vitals remain unverified because the earlier Lighthouse runs failed with NO_NAVSTART. No new performance score is claimed for these content changes.
- After review and deployment, check GA4 Realtime/DebugView and mark `generate_lead`, `phone_click` and `whatsapp_click` as key events if all three should count in reporting. Prefer `generate_lead` as the primary outcome and segment click intents separately. Dashboard key-event flags are not controllable through this source code; no authenticated GA4 dashboard access is available here. Do not add a second GTM trigger for these already-emitted events.
- Check the first automatic IndexNow workflow after release. Product/database edits must first be published to the static build. Existing saved hashes deduplicate unchanged content; cache eviction can cause a full re-notification.

### Ten content pages to write next

These are briefs, not published pages or invented search-volume forecasts. Each should provide a practical selection table/checklist, reference manufacturer documentation, link to existing relevant product/market pages and end with a focused RFQ call to action.

| Priority | Proposed page | Buyer question and scope | Existing destination links |
|---|---|---|---|
| 1 | How to choose an IE4 motor for UAE industrial duty | Load profile, running hours, mounting, starting/drive requirements; explain how to compare exact rated efficiencies without promised savings. | Siemens IE4, Marathon IE4, electric motors |
| 2 | Industrial gearbox selection guide for GCC projects | Ratio, output torque, service duty, mounting, shaft loads; distinguish helical, bevel-helical and crane duties. | Gearboxes, Premium Transmission, Saudi market |
| 3 | Pneumatic cylinder selection for Saudi Arabia projects | Force, operating pressure, stroke, guidance, mounting and sensors; worked examples labelled with assumptions. | Metal Work cylinder, pneumatics, Saudi market |
| 4 | 3/2, 5/2 or 5/3 solenoid valve: an RFQ guide | Valve symbols, coil supply, flow conditions and unpowered state; avoid claiming suitability from port count alone. | Solenoid valve, valve island |
| 5 | Choosing an FRL unit for a compressed-air circuit | Peak airflow, pressure drop, filtration, drainage and when lubrication is appropriate. | FRL unit, pneumatic fittings |
| 6 | pH sensor replacement checklist for UAE water treatment | Medium, solids, temperature, process connection, transmitter compatibility and calibration access. | JUMO pH sensor, AQUIS touch, UAE market |
| 7 | Industrial flowmeter selection: information a supplier needs | Medium, conductivity, min/normal/max flow, pipe size, pressure and signals; separate family enquiry from model selection. | JUMO flowmeters, flowTRANS MAG H20 |
| 8 | Axial versus centrifugal fans for industrial ventilation | Airflow and system resistance, inlet/discharge arrangement, temperature and contaminant review; no fan-curve invention. | Axial fan, exhaust fan, centrifugal fan |
| 9 | Siemens / Innomotics motor replacement: matching the order code | Nameplate reading, dimensional interfaces, duty and documentation for model cross-reference; avoid universal interchangeability claims. | Siemens brand, induction/flange motors |
| 10 | Industrial automation and cable RFQ checklist for GCC buyers | Ask for control interfaces, signal/power requirements, cable construction and installation environment. Obtain company-approved product scope and technical references before writing model-specific advice. | Contact, GCC market hub; catalogue links only once relevant records exist |

Automation and cables are named in the owner's business scope but currently have no dedicated published product records in this 31-product catalogue. They need approved product information before new product pages, brands or technical capabilities are asserted. The existing motor quotation checklist already covers generic RFQ basics; the proposed guides should add application-specific depth rather than duplicate it.

Sources checked: [Google FAQ guidance](https://developers.google.com/search/blog/2023/08/howto-faq-changes), [regional alternatives](https://developers.google.com/search/docs/specialty/international/localized-versions), [GA4 key-event setup](https://support.google.com/analytics/answer/12966437), [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers).

## Lighthouse NO_NAVSTART investigation and resolution

Successful batch captured 11 December 2026; evidence reviewed 14 December. No website performance optimizations, application/security-header changes, production API writes or deployment changes were made during this investigation.

### Compatibility and observed cause

- Lighthouse 13.7.0, installed Chrome 158.0.8127.108, Playwright/test/core 1.65.1, Node 25.9.0. Node satisfies Lighthouse's >=22.19 runtime requirement; a current Node 22 LTS remains preferable for CI reproducibility.
- No separate downloaded Chromium browser was installed. Playwright's browser manifest specifies Chromium/Chrome for Testing 159.0.8154.6, but these runs explicitly used installed Google Chrome. The declared Chromium revision was not misreported as an installed browser.
- All three built pages returned HTTP 200. Browser preflight recorded one document request and one navigation timing entry, zero redirects and zero uncaught page errors per route. React Router also emits a same-URL history update; that is not a second document navigation. No Vite development client was present.
- A fresh Chrome profile with the original about:blank preparation still reproduced NO_NAVSTART. Its raw trace contained navigationStart events, but the main-frame start had an empty `documentLoaderURL`; the renderer process changed before the actual page painted. Lighthouse's trace processor explicitly rejects empty navigation URLs and consequently could not find a usable time origin.
- Preparing on the same origin generated a valid URL-labelled navigationStart and eliminated the failure. This isolates the observed fault to the browser/Lighthouse navigation-trace transition from about:blank, consistent with a renderer-process swap. It does not prove the underlying Chromium implementation bug or establish that the site's COOP header alone caused it.
- A diagnostic using robots.txt as the same-origin preparation page worked but introduced an incidental favicon.ico request/404. It was not used in the reported nine-run batch.

### Repeatable fix

`scripts/seo-performance.mjs` now runs `scripts/lighthouse-investigate.mjs`. The harness serves the unchanged production build and isolated catalogue. It adds an empty `/__lighthouse_blank` page only to the local QA server, with matching origin/security headers and an inline empty favicon. Lighthouse's supported `blankPage` setting points there. This route is not part of the application, deployment or sitemap.

Each audit gets a newly created browser profile, a headless Chrome instance with extensions disabled, Lighthouse's normal cache/storage reset and mobile simulated throttling. The empty preparation page loads no application assets. The actual audited page is measured normally; traces are not rewritten and no synthetic navigation events are inserted. Audits execute sequentially and Chrome closes between runs. No Node/browser downgrade or change to the site's working APIs was needed.

### Median results — three valid runs per page

| Metric | Homepage | Siemens induction motor | Electric motors category |
|---|---:|---:|---:|
| Performance | 94 | 94 | 94 |
| SEO | 100 | 100 | 100 |
| Accessibility | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| LCP, milliseconds | 1518.765 | 1886.7673 | 1515.447 |
| CLS | 0 | 0 | 0 |
| TBT, milliseconds | 275 | 252 | 266.5 |
| FCP, milliseconds | 1518.765 | 1513.6905 | 1515.447 |
| Speed Index, milliseconds | 1816.383 | 1544.695 | 1519.840 |

Individual performance scores were 96/94/89 (home), 89/95/94 (product), and 94/94/98 (category). All nine audits were valid; lower scores were retained, not discarded. Each table entry is the median of that metric across the three valid runs, not a fabricated representative run. The command exited zero and existing median budgets passed. TBT is a lab diagnostic, not measured field INP.

These are local production-build lab measurements with isolated catalogue responses and Google/map/analytics requests blocked, not PageSpeed Insights production scores or field Core Web Vitals. The same-origin preparation establishes the origin before measurement but does not load app assets. Actual hosting, network, real catalogue latency and consented third parties can differ. A PSI/DevTools fallback was not needed because the error stopped and all nine audits completed successfully.

### Saved evidence and reproduction

Run `npm run build`, then `npm run test:seo:performance`. The repeatable command performs all nine audits and computes medians; build reads the existing public catalogue and does not write it.

- `.qa/lighthouse-investigation/fresh-system/`: failing reproduction and original trace/navigation events.
- `.qa/lighthouse-investigation/same-origin-blank/`: successful diagnostic control, excluded from medians.
- `.qa/lighthouse-investigation/fixture-confirmation/`: clean empty-page confirmation, excluded from medians.
- `.qa/lighthouse-investigation/mobile-three-runs/preflight.json` and `browser-navigation.json`: HTTP/security headers and navigation checks.
- Each of its nine run directories contains `report.json`, `report.html`, `debug.log`, `debug.json`, Chrome stdout/stderr, browser/version metadata, navigation-event extracts and `artifacts/trace.json`, `artifacts/devtoolslog.json`, `artifacts/artifacts.json`.
- `summary.json` retains all nine results; `medians.json` contains the aggregated results. `.qa/seo/performance.json` mirrors the medians.
- The validation workflow uploads the evidence but excludes disposable browser profiles. Nothing has been pushed or deployed.

## Image-alt warning follow-up — 14 December

Read-only HTML checks covered all 59 live sitemap pages and the same 59 local production-built pages. Both sets returned zero images missing an alt attribute. Each set contained 32 intentionally empty alt attributes on gallery thumbnails whose parent buttons already have descriptive accessible labels; there were no unlabelled empty alternatives in the inspected HTML. All live responses were HTTP 200. Evidence: `.qa/seo/image-alt-audit.json`.

The supplied `wyztec.com_PagesByIssueCategory_12_14_2026.csv` identifies 31 product pages. All 31 match the live audit and contain empty-alt gallery thumbnails. The export contains no crawl dates or image-level examples, so thumbnail classification is the likely trigger, not a conclusively identified crawler diagnosis.

Updated `client/src/pages/ProductDetail.tsx` to reuse each image's descriptive alt text on gallery thumbnails, falling back to the product name and image number. Existing button labels, image layout and APIs are unchanged. The production build passed (59 indexable routes plus 404). A raw-HTML check of all 31 exported product URLs found 32 thumbnails and zero missing or empty image alternatives. Evidence: `.qa/seo/image-alt-export-verification.json`. Changes are local and have not been deployed; Bing needs to recrawl after deployment before its warning can be confirmed cleared. These checks do not cover third-party iframe images or every interactive state.
