# Siemens positioning upgrade

Date: 18 December 2026

## Scope

The site now gives Siemens / INNOMOTICS a prominent but accurate path for UAE and GCC industrial enquiries. Existing URLs, catalogue data, quotation flow, Supabase integration, analytics consent and deployment configuration are preserved.

## Implemented

- Added a Siemens link to the main navigation.
- Featured Siemens / INNOMOTICS motors in the homepage brand section with a direct landing-page link and enquiry path.
- Replaced the unsupported homepage-wide “Authorized dealers” wording with a neutral statement about trusted industrial brands and quotation confirmation.
- Reworked `/brands/siemens` title, description, introduction and procurement content around Siemens motors, IE2/IE3/IE4 context, drives enquiries, model identification and UAE/GCC delivery requirements.
- Added links from the Siemens page to all four Siemens product pages, the replacement guide and contact flow.
- Added Siemens-specific procurement FAQs and a “Request Siemens quotation” CTA.
- Added a consent-respecting `siemens_enquiry_click` GA4 event without sending customer details.
- Kept the existing manufacturer references and product specification caveats. No prices, stock, ratings, warranty or certification claims were added.

## Authorisation status

No authorisation letter, certificate or defined Siemens territory/product scope was available in the repository. The site therefore does not claim “Authorised Siemens Dealer” or “Authorised Siemens Distributor”. Management must provide documentary confirmation of the exact categories and territories before that wording is published in titles, headings, schema or badges.

## Siemens URLs covered

- `/brands/siemens`
- `/products/siemens-induction-motor`
- `/products/siemens-ie4-motor`
- `/products/siemens-flange-mounting-motor`
- `/products/siemens-flameproof-motors`
- `/resources/industrial-motor-replacement-checklist`
- `/resources/ie2-ie3-ie4-motor-efficiency-gcc`

## Verification

The production build and SEO browser suite should be run before release. The suite must continue to verify all public routes, canonical metadata, mobile layout, real 404 responses, quotation workflows and consent-gated analytics. This change does not alter product records or APIs.
