import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { company } from '../config';
export default function SEO({
  title,
  description,
  jsonLd,
  noindex = false,
  canonicalPath,
  image,
  breadcrumbs,
}: {
  title: string;
  description: string;
  jsonLd?: object;
  noindex?: boolean;
  canonicalPath?: string;
  image?: string;
  breadcrumbs?: {name: string; path: string}[];
}) {
  const { pathname } = useLocation();
  const canonical = company.url + ((canonicalPath || pathname).replace(/\/$/, '') || '/');
  const socialImage = new URL(image || '/images/industrial-hero.webp', company.url).href;
  const supplied = jsonLd as { '@graph'?: object[]; '@type'?: string } | undefined;
  const extra = supplied?.['@graph'] || (supplied && supplied['@type'] !== 'Organization' ? [supplied] : []);
  const graph = [
    {'@type':'Organization','@id':`${company.url}/#organization`,name:company.name,url:company.url,telephone:company.tel,email:company.email,address:{'@type':'PostalAddress',streetAddress:'P.O. Box 16111, Al Hamra Industrial Zone-FZ',addressLocality:'Ras Al Khaimah',addressCountry:'AE'}},
    {'@type':'WebSite','@id':`${company.url}/#website`,url:company.url,name:'WyZtec',publisher:{'@id':`${company.url}/#organization`}},
    {'@type':'WebPage','@id':`${canonical}#webpage`,url:canonical,name:title,description,isPartOf:{'@id':`${company.url}/#website`}},
    ...extra,
    ...(breadcrumbs ? [{'@type':'BreadcrumbList',itemListElement:breadcrumbs.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:company.url+item.path}))}] : []),
  ];
  return (
    <Helmet>
      <title>{title} | Wyztec</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`${title} | Wyztec`} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${title} | Wyztec`} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={socialImage} />
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex,follow" />}
      {!noindex && (
        <script type="application/ld+json">
          {JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g, '\\u003c')}
        </script>
      )}
    </Helmet>
  );
}
