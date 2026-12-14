# Five priority guides — local review

Prepared 14 December 2026. Branch: `feature/priority-guides`, based on deployed commit `2540a40`. No commit, push, deployment, indexing submission, production enquiry or email was performed for this task.

## Scope and delivery

The owner explicitly narrowed the supplied two-site brief to **WyZtec only**. Meknoid content, cross-site similarity checks and reciprocal India hreflang are therefore excluded, not claimed as completed. Existing regional hreflang remains unchanged. These five UAE/GCC guides self-canonicalise and use Article `inLanguage: en-AE`.

| Guide path under `/resources/` | Editorial words | Features |
|---|---:|---|
| `ie2-ie3-ie4-motor-efficiency-gcc` | 1,526 | IE1–IE5 comparison, assumed AED payback example |
| `industrial-motor-replacement-checklist` | 1,643 | Fit, electrical supply, duty and environment checklist |
| `helical-vs-bevel-helical-gearbox-selection` | 1,630 | Layout comparison, ratio/torque/service-factor example |
| `pneumatic-cylinder-selection-guide` | 1,620 | 63 mm force example, local-only calculator, mounting table |
| `industrial-equipment-rfq-checklist-gcc` | 1,652 | Category checklist, fictional RFQ examples, tagged PDF |

Counts include summary, section headings, paragraphs, table cells and FAQs; they exclude navigation, source lists and shared contact/footer text. Each guide has a 40–60-word opening, five visible FAQs, source-check date, clearly pending reviewer placeholder, table of contents, original SVG, PNG social card and the existing contact form with an editable guide/category prefill. Guide lead events occur only after an API receipt, not on CTA clicks.

The date field is deliberately honest: `dateModified` records this draft/source-check date; `datePublished` is null and omitted from schema until the first actual publication. `[REVIEWER NAME, TITLE]` is visible as a pending placeholder and is not represented as a real Person or reviewer in schema. Organization authorship does not assert a named engineer's approval.

## Implementation and files

- `client/src/data/priority-guides.json`: five original long-form drafts, structured sections, FAQs, source lists, product relationships and review metadata.
- `client/src/data/priority-guides.ts`, `priority-guides.test.ts`: typed guide model, relationships, calculator and editorial/arithmetic tests.
- `client/src/pages/PriorityGuide.tsx`: prerenderable article, tables, anchors, calculator, images, Article/BreadcrumbList/FAQPage schema, prefilling and source list.
- `client/src/pages/LandingPage.tsx`, `client/src/components/SeoContent.tsx`, `client/src/data/seo.ts`, `server/src/data/seo-pages.json`: route registration, resource index and contextual category/product links. Existing product URLs/data remain intact.
- `client/src/components/ContactForm.tsx`: optional guide-specific prefill, CTA label and confirmed-receipt event; existing request endpoints/payload schema preserved.
- `client/src/analytics.ts`, `analytics.test.ts`: allowlisted guide events, explicit consent/environment checks, receipt deduplication; no calculator inputs, user text, contact information or receipt identifiers sent to Google.
- `client/src/seo.css`: responsive guide typography, table containers, calculator and focus treatment using existing branding. Guide body sections use browser-native off-screen layout deferral; content stays in raw HTML and print rendering remains complete.
- `scripts/guide-assets.mjs`, `client/public/images/guides/*`, `client/public/downloads/wyztec-industrial-rfq-checklist.pdf`: reproducible original visuals and RFQ download. The on-page table remains an HTML alternative to the PDF.
- `scripts/check-guides.mjs`, `package.json`: build gate for content length, matching route metadata, table structure, source URL format and required assets; new asset/test commands. No packages installed.
- `scripts/prerender.mjs`, `server/src/app.ts`: route-specific sitemap `lastmod` using editorial dates. No changes to contact, quotation, mail or Supabase handlers.
- `scripts/verify-guides.mjs`, `scripts/verify-seo.mjs`, `scripts/lighthouse-investigate.mjs`, `.github/workflows/seo-checks.yml`: production HTML/browser regression coverage, PDF checks and selectable guide Lighthouse route set.

## Sources and factual boundaries

Sources appear in the relevant article. The procedural checklists and fictional purchasing examples are original editorial recommendations, not quoted manufacturer instructions. Hypothetical economic/gearbox inputs are explicitly labelled and do not claim product performance.

- IEC 60034-30-1:2025, including the IE5 revision and motor-only scope: https://webstore.iec.ch/en/publication/91195
- ABB pump motor upgrade discussion (speed/slip and fit issues): https://library.e.abb.com/public/3069ec5dfae34f3599f9c899f66a8ea6/BR483.pdf
- ABB replacement selection criteria: https://www.abb.com/global/en/areas/motion/services/replacements
- SASO official efficiency-label list identifying SASO 2893: https://saso.gov.sa/en/about/sectors/certificates/efficiency_card/Pages/default.aspx
- SEW reference stage efficiencies: https://download.sew-eurodrive.com/download/html/33346739/en-EN/891277287548168610059.html
- SEW running versus starting efficiency: https://download.sew-eurodrive.com/download/html/31986080/en-EN/3665330049155662434955.html
- SEW thermal rating: https://download.sew-eurodrive.com/download/html/31981496/en-EN/8587696651.html
- SEW project-planning examples: https://download.sew-eurodrive.com/download/pdf_u/30592232.pdf
- ISO 15552:2018 scope and confirmation: https://www.iso.org/standard/66921.html
- Metal Work pneumatics manual, PDF page 44 / printed page 38 for 63 mm bore and 20 mm rod force-table example: https://www.metalwork.it/media/Download_Bro_Cat/D_Pneumatics_manual_en.pdf
- Metal Work ISO 15552 family configurator is linked in the cylinder guide for final model selection; no configurator-specific rating is asserted.
- ICC delivery-term guidance: https://library.iccwbo.org/clp/clp-incoterms-qa-2020.htm?AGENT=ICC_UK
- ICC matters outside Incoterms: https://academy.iccwbo.org/incoterms/article/incoterms-and-contract-of-sale/

### Items deliberately not asserted

- `[VERIFY]` Current UAE.S 5051:2023 minimum class, full scope, effective date and exact conformity route. An official legislation download could not be retrieved in this review; the guide asks the responsible importer to establish applicability.
- `[VERIFY]` Current Saudi scope, exclusions, any later amendments and the exact SASO/SABER route for a proposed order. SASO's standards list alone is not treated as proof of a universal current requirement.
- `[VERIFY]` Any exact offered motor efficiency, gearbox ratio/efficiency/service factor/thermal rating, cylinder seal/temperature/pressure limit or rod variant. Examples are not product specifications; the cylinder rod example is sourced to Metal Work's educational force table, not represented as a confirmed order-code datasheet.
- No universal cylinder 50–70% sizing margin, Gulf pressure setting, gearbox oil-temperature limit or oil-change interval was invented. AGMA citation, EU minimums and Indian regulatory assertions are omitted.
- No new authorized-dealer claims, prices, stock, delivery lead times, carrier availability, certifications or response-time commitments were added.

## Verification

- Production build: passed; 64 indexable routes plus a real 404, 31 existing products. No production database writes.
- Typecheck and lint: passed.
- Client unit tests: 22 passed, including force-unit conversion, invalid inputs, payback/torque arithmetic, editorial limits and consent/receipt privacy.
- IndexNow tests: 9 passed; no notification sent. The existing successful-production-deployment workflow will discover the five routes through the deployed manifest and sitemap after a separately approved deployment.
- Guide production HTML: all five titles, canonicals, Article/FAQ content parity, `lastmod`, anchors, asset availability and internal targets passed.
- Guide browser checks: 390 px and 1440 px; ten axe scans with WCAG 2 A/AA, 2.1 AA and 2.2 AA tags returned zero violations. Calculator valid/invalid states, last-section anchor navigation, PDF download before/after consent, prefilled form, intercepted receipt and consent-safe guide lead/view/download events passed. Automated checks do not establish complete WCAG conformance.
- Wider SEO regression: 64 pages, 16 redirects, 64 mobile overflow checks, zero orphan pages, eight additional axe samples without violations.
- Existing quote regression: six checks passed against isolated PostgreSQL, including retry deduplication, quantity and separate contact receipt. No real email or Supabase write.
- Existing analytics regression: production-domain interception and localhost exclusion passed.
- Hosted Google Rich Results Test and schema.org validator: not run against these undeployed routes. Local JSON-LD checks passed; hosted-tool confirmation remains an owner/release-review action. No rich-result eligibility or ranking guarantee is claimed.
- Evidence: `.qa/guides/verification.json`, `.qa/seo/`, `.qa/quote-workflow.json` and `.qa/lighthouse-investigation/priority-guides/` (baseline) and `priority-guides-final/` (final).

## Lighthouse

Both passes completed 15 valid sequential mobile audits (three per guide) with fresh Chrome profiles against the local production build. No NO_NAVSTART errors occurred. Every value below is the median of that metric across three valid runs; slower runs were retained. JSON/HTML reports, traces, browser metadata and debug logs are saved in the two evidence directories. External analytics/map requests were blocked. These are local lab measurements, not live PageSpeed Insights or field Core Web Vitals.

| Guide | Performance before / final | SEO / Accessibility / Best Practices | LCP ms | CLS | TBT ms | FCP ms | Speed Index ms |
|---|---:|---|---:|---:|---:|---:|---:|
| Motor efficiency | 88 / 92 | 100 / 100 / 100 | 1527.8 | 0.0015 | 320.0 | 1527.8 | 1589.2 |
| Motor replacement | 95 / 94 | 100 / 100 / 100 | 1516.3 | 0.0000 | 263.8 | 1516.3 | 1660.0 |
| Gearbox selection | 90 / 93 | 100 / 100 / 100 | 1522.7 | 0.0015 | 305.5 | 1522.7 | 1524.1 |
| Cylinder selection | 85 / 96 | 100 / 100 / 100 | 1515.6 | 0.0000 | 201.0 | 1515.6 | 1515.6 |
| RFQ checklist | 94 / 93 | 100 / 100 / 100 | 1516.3 | 0.0000 | 293.0 | 1516.3 | 1516.3 |

**Performance acceptance remains open:** all five final medians meet LCP < 2,500 ms and CLS < 0.1, but none meets the strict TBT < 200 ms target (the cylinder median is 201 ms). Do not mark the performance budget as passed. The new performance command includes an explicit budget gate that fails when these thresholds are missed. Saved budget evaluation: `.qa/guides/performance-budget.json`.

The narrowly scoped off-screen section-layout change passed the repeated calculator, anchor, download and accessibility checks. Results improved on some guides and regressed slightly on others; this small sample does not establish a causal performance improvement. Traces identify layout work and shared application JavaScript startup as remaining contributors. A further targeted performance task is needed before claiming the entire acceptance checklist is complete; no API, deployment or global animation architecture was changed to chase a lab score.

## Owner actions before publication

1. Assign a real technical reviewer and credentials, review the five drafts and replace the clearly pending placeholder. Do not publish an invented reviewer.
2. Confirm any regulatory statement the company wants to make more specific using current official documents and the responsible importer/conformity specialist. Leaving unverified minimums out is acceptable.
3. Approve the examples and final model-specific references. Confirm any response-time or freight promise before adding one; the drafts make none.
4. Set actual first-publication dates when the release is approved, regenerate assets if titles/checklist change, and update both guide and route `dateModified` values when content changes. The build gate detects date/title drift.
5. Review `generate_lead` and `quote_request_from_guide` in GA4: the latter is an attribution event for the same confirmed enquiry, not a second independent lead. Choose key-event reporting to avoid double-counting. `guide_view` and `checklist_download` are engagement events, not confirmed leads.
6. After a separately authorized deployment, run hosted schema validators, inspect the new URLs in Google/Bing, confirm the existing IndexNow workflow succeeded and monitor indexing. No new Google/Bing verification tag is needed.
7. Recheck regulatory references at least every six months; first review reminder: 14 June 2027. This is a documented maintenance action, not a scheduled automation.

Commands: `npm run guides:assets` regenerates static assets/PDF; `npm run build` validates and prerenders; `npm run test:guides` runs isolated guide browser checks; `npm run test:guides:performance` runs three sequential mobile audits per guide.


## Approved release ? 14 December 2026

After reviewing the local preview, the owner explicitly requested push and deployment. First-publication dates are now set to 2026-12-14. Earlier no-deployment/null-date statements above describe the draft review stage. Technical-review placeholders remain visibly pending; no reviewer credentials or regulatory minimums were invented. The documented TBT shortfall remains open. The separate Hostinger directory and ZIP are excluded from this release.
