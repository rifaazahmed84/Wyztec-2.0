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
        title="Industrial equipment supplier in the UAE"
        description="Wyztec connects UAE industries with global brands in motors, gearboxes, pneumatics and instrumentation. Explore our catalog and request a quote."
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
      <section className="container section"><h2>Find equipment by requirement</h2><div className="seo-links"><Link to="/categories">Industrial equipment categories</Link><Link to="/brands">Brands in our catalogue</Link><Link to="/markets/uae">UAE supply enquiries</Link><Link to="/resources">Procurement resources</Link></div></section>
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
