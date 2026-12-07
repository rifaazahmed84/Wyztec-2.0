# WyZtec organic search strategy

Prepared 3 December 2026. Local implementation only; no ranking or citation guarantee.

## Commercial objective and evidence

Prioritise qualified equipment enquiries over visits. The repository and public catalogue contain 31 products across motors, fans, gearboxes, pneumatics and instrumentation. Use the existing Ras Al Khaimah company identity and contact details. Saudi Arabia is a research priority, not a verified local operation. Additional GCC locations and Arabic remain drafts.

The original evidence is in `../WYZTEC-SEO-AEO-GEO-AUDIT.md`. Catalogue fields and manufacturer references establish product relevance, not keyword demand or commercial authorisation. Existing specifications remain unchanged and model dependent. Do not treat the seed data's `verified: false` as a certification.

## Research methodology

`keyword-master.csv` contains 634 distinct candidate queries, including 24 Arabic candidates. These are editorial hypotheses derived from actual catalogue families, procurement questions and supported applications. They are not extracted Keyword Planner volumes, People Also Ask questions or measured rankings. Empty volume and difficulty cells deliberately mean unknown. Arabic wording requires native technical review and SERP validation; it is not publication-ready translated content.

`priority-keywords.csv` ranks 100 opportunities by catalogue relevance and quotation proximity. Review against Search Console impressions, landing-page conversions and manual intent checks before investing in articles. Record location, language, date and engine when validating queries; combine synonymous queries on one owner page. No city-by-city page multiplication.

## Page ownership

The homepage owns broad UAE industrial supplier intent. `/products` owns catalogue browsing. Five brand pages own multi-product brand discovery; five category pages own equipment selection. Product pages own specific families and models. `/markets/uae` owns actual contact and procurement logistics, not another copy of the homepage. The resource checklist owns RFQ preparation. The 53-row URL map assigns every indexable page a distinct role.

Do not publish a Meknoid brand page from a slug prefix. Preserve existing product URLs, including prefixes, for continuity. The existing ALTRA-labelled record remains grouped with Premium Transmission according to the current catalogue; request relationship evidence before expanding that claim. Siemens legacy labels and current Innomotics families are not automatic replacement equivalence.

## AEO and GEO

Use visible direct answers, scoped specification tables, procurement checklists and manufacturer references. Never add invented stock, prices, reviews, certification or performance claims. The resource centre is infrastructure; the 30-topic calendar is an editorial backlog, not 30 automatically published articles.

Prerender the same React pages shown to visitors. Initial HTML contains the catalogue, headings, descriptions, links and JSON-LD. No special crawler-only content. Structured data uses Organization, WebSite, WebPage, Product, BreadcrumbList and ItemList where supported. Article authorship/review dates and FAQ rich-result claims are deliberately absent until justified. No special AI schema or llms.txt ranking claim.

The 124 prompts in `geo-monitoring.csv` are untested. Test a fixed monthly sample across all six platforms, preserve answers and citations, record country/language/model/session/date, and compare repeated observations. A mention is not a citation; a single response is not an AI ranking. Evaluate whether the cited page actually supports the statement.

## International expansion

Keep English at existing URLs. Future reviewed Arabic equivalents may use `/ar/...` with `lang=ar`, RTL layout and actual translated units/technical terms. Add reciprocal self-referencing hreflang only when both equivalents exist; use x-default deliberately. No hreflang is installed for absent translations or duplicate country pages. Native review, sales coverage and country-specific documentation are prerequisites.

## Measurement and privacy

The code uses GTM-P3QXL4PJ and GA4 G-GFDN7SXCXR. The brief's GTM-TDPLT4ZS is stale and is not reinstalled. Preserve consent-gated `wyztec_page_view`; extend its allowlist only to published routes. Search/query/hash and arbitrary route text never enter page parameters. Existing non-www analytics page-location reporting is retained for continuity even though SEO canonicals now use www.

Product/category/brand/market page views are distinguishable by allowlisted paths. `track()` remains intentionally inactive: quotation/contact success, downloads, email/phone/WhatsApp clicks are NOT newly enabled conversions. A follow-up event specification should emit only after an API receipt for submissions, exclude personal fields, use controlled product/category identifiers, and validate GTM tags before publishing. No button-click proxy for successful enquiries.

Connect Search Console and GA4 read access before reporting outcomes. In Looker Studio, separate search impressions/clicks/CTR by country and intent owner, consented page views, and company-reviewed qualified enquiries. Do not infer lead totals from consent-limited analytics. Keep raw enquiry records out of analytics exports. Track indexed valid pages and coverage errors separately from traffic. Establish 28-day baseline and compare equivalent periods, noting seasonality and deployment dates.

## Organic authority without paid media

After company approval, ask manufacturers about eligible partner-directory listings and consistent legal name/contact details. Check relevant UAE industrial directories and trade associations for editorial relevance before submission. Prepare original, consented customer case studies with documented equipment selection and measured outcomes. Pitch technical contributions to relevant engineering publications; repurpose reviewed guidance on the company's LinkedIn. Attend genuine industry events where the company already operates. No purchased links, fabricated reviews or automated outreach. No organisations have been contacted.

## Crawl policy and sources

The existing wildcard robots permission is preserved; no additional training-crawler access is enabled. Googlebot, Bingbot, OAI-SearchBot and Perplexity search access need real server/WAF log checks after approved deployment. A spoofed User-Agent test does not establish bot accessibility. Search crawlers and training crawlers are separate decisions: see [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots). Existing broad permission is not a new business decision to allow training; request company policy before narrowing it.

Implementation follows [Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [Google's AI search guidance](https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search), and [Vercel routing configuration](https://vercel.com/docs/project-configuration/vercel-json). Search visibility depends on relevance, indexing and evidence beyond code alone.
