import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { company } from '../config';
import type { Graph, Thing, WithContext } from 'schema-dts';

export interface SeoMetadata {
  title: string;
  description: string;
  jsonLd?: WithContext<Thing> | Graph;
  noindex?: boolean;
  canonicalPath?: string;
  image?: string;
  breadcrumbs?: {name: string; path: string}[];
  faqs?: {question: string; answer: string}[];
  alternates?: {language: string; path: string}[];
}
export default function SEO({
  title,
  description,
  jsonLd,
  noindex = false,
  canonicalPath,
  image,
  breadcrumbs,
  faqs,
  alternates,
}: SeoMetadata) {
  const { pathname } = useLocation();
  const brandedTitle = title.replace(/wyztec/gi, 'WyZtec');
  const fullTitle = /\bWyZtec\b/.test(brandedTitle) ? brandedTitle : `${brandedTitle} | WyZtec`;
  const canonical = company.url + ((canonicalPath || pathname).replace(/\/$/, '') || '/');
  const socialImage = new URL(image || '/images/industrial-hero.webp', company.url).href;
  const extra: readonly Thing[] = jsonLd && '@graph' in jsonLd ? jsonLd['@graph'] : jsonLd && '@type' in jsonLd && jsonLd['@type'] !== 'Organization' ? [jsonLd] : [];
  const graph: Thing[] = [
    {'@type':'Organization','@id':`${company.url}/#organization`,name:'WyZtec',legalName:company.name,alternateName:company.name,url:company.url,telephone:company.tel,email:company.email,address:{'@type':'PostalAddress',streetAddress:'P.O. Box 16111, Al Hamra Industrial Zone-FZ',addressLocality:'Ras Al Khaimah',addressCountry:'AE'}},
    {'@type':'WebSite','@id':`${company.url}/#website`,url:company.url,name:'WyZtec',publisher:{'@id':`${company.url}/#organization`}},
    {'@type':'LocalBusiness','@id':`${company.url}/#ras-al-khaimah`,name:company.name,url:company.url,telephone:company.tel,email:company.email,parentOrganization:{'@id':`${company.url}/#organization`},address:{'@type':'PostalAddress',streetAddress:'Al Hamra Industrial Zone-FZ',postOfficeBoxNumber:'16111',addressLocality:'Ras Al Khaimah',addressCountry:'AE'},areaServed:['United Arab Emirates','Saudi Arabia','Qatar','Oman','Kuwait','Bahrain']},
    {'@type':'WebPage','@id':`${canonical}#webpage`,url:canonical,name:title,description,isPartOf:{'@id':`${company.url}/#website`}},
    ...extra,
    ...(faqs?.length ? [{'@type':'FAQPage' as const,'@id':`${canonical}#faq`,mainEntity:faqs.map(faq=>({'@type':'Question' as const,name:faq.question,acceptedAnswer:{'@type':'Answer' as const,text:faq.answer}}))}] : []),
    ...(breadcrumbs ? [{'@type':'BreadcrumbList' as const,itemListElement:breadcrumbs.map((item,i)=>({'@type':'ListItem' as const,position:i+1,name:item.name,item:company.url+item.path}))}] : []),
  ];
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={socialImage} />
      <meta name="twitter:image:alt" content={title} />
      <link rel="canonical" href={canonical} />
      {alternates?.map(item=><link key={item.language} rel="alternate" hrefLang={item.language} href={company.url+item.path} />)}
      {noindex && <meta name="robots" content="noindex,follow" />}
      {!noindex && (
        <script type="application/ld+json">
          {JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g, '\\u003c')}
        </script>
      )}
    </Helmet>
  );
}
