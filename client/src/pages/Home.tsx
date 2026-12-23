import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Hero from '../components/Hero';
import {
  AboutSection,
  WhySection,
  IndustrySection,
  SegmentsSection,
  BrandsSection,
  ContactSection,
  TrustStrip,
  SectionTitle,
} from '../components/Sections';
import ProductCard from '../components/ProductCard';
import { api } from '../api';
import { company } from '../config';
import type { Product } from '../types';
import { useCatalogSnapshot } from '../context/CatalogSnapshot';
import { categoryPages } from '../data/seo';
export default function Home() {
  const snapshot = useCatalogSnapshot();
  const [products, setProducts] = useState<Product[]>(snapshot.length >= 14 ? [snapshot[2], snapshot[8], snapshot[13]] : snapshot.slice(0,3));
  const [total, setTotal] = useState<number | undefined>(snapshot.length || undefined);
  useEffect(() => {
    const controller = new AbortController();
    api<{ products: Product[] }>('/api/products', { signal: controller.signal })
      .then(({ products: p }) => {
        setTotal(p.length);
        setProducts(p.length >= 14 ? [p[2], p[8], p[13]] : p.slice(0, 3));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <>
      <SEO
        title="Industrial Equipment Supplier UAE & GCC"
        description="UAE-based industrial equipment supplier serving Saudi Arabia and the GCC. Source motors, gearboxes, pneumatics, instrumentation and fans. Request a quote."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: company.name,
          url: company.url,
          telephone: company.tel,
          email: company.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'P.O. Box 16111, Al Hamra Industrial Zone-FZ',
            addressLocality: 'Ras Al Khaimah',
            addressCountry: 'AE',
          },
        }}
      />
      <Hero />
      <TrustStrip />
      <BrandsSection />
      <section className="container section"><h2>Industrial equipment supply across the GCC</h2><p>Based in the UAE, Wyztec supplies industrial equipment for buyers in Saudi Arabia and across the GCC. Explore motors, gearboxes, pneumatics, instrumentation and fans, then share your technical requirements and delivery destination for a quotation.</p><div className="seo-links"><Link to="/categories">Industrial equipment categories</Link>{categoryPages.map(page => <Link key={page.path} to={page.path}>{page.label}</Link>)}<Link to="/brands">Brands in our catalogue</Link><Link to="/markets/uae">UAE supply enquiries</Link><Link to="/markets/saudi-arabia">Saudi Arabia supply enquiries</Link><Link to="/markets">GCC supply enquiries</Link><Link to="/resources">Procurement resources</Link></div></section>
      <section className="section home-products">
        <div className="container">
          <div className="section-heading-row">
            <SectionTitle
              eyebrow="Engineered for your everyday"
              title="Big requirements. Right components."
              description="Explore our range of industrial essentials from trusted global brands."
            />
            <Link to="/products" className="button secondary">
              View all products{' '}
              {total !== undefined && <span className="small-count">{total}</span>}
            </Link>
          </div>
          <div className="product-grid">
            {products.length ? (
              products.map((p) => <ProductCard key={p.id} product={p} />)
            ) : (
              <div className="catalog-intro">
                <p>Motors, industrial fans, gearboxes, pneumatics and instrumentation.</p>
                <Link className="text-link" to="/products">
                  Explore the full product catalog
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
      <AboutSection />
      <WhySection />
      <IndustrySection />
      <SegmentsSection />
      <ContactSection />
    </>
  );
}
