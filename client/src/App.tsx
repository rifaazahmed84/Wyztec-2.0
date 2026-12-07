import { Suspense, type ComponentType } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import { EnquiryProvider } from './context/Enquiry';
import { CatalogSnapshot } from './context/CatalogSnapshot';
import { landingPages } from './data/seo';
import type { Product } from './types';

export type Pages = {
  Home: ComponentType; Products: ComponentType; ProductDetail: ComponentType;
  ContentPage: ComponentType<{page: string}>; NotFound: ComponentType; LandingPage: ComponentType;
};
export default function App({ pages, products }: {pages: Pages; products: Product[]}) {
  const {Home,Products,ProductDetail,ContentPage,NotFound,LandingPage}=pages;
  return <CatalogSnapshot.Provider value={products}><MotionConfig reducedMotion="user"><EnquiryProvider>
    <Suspense fallback={<div className="page-loading" role="status">Loading Wyztec…</div>}>
      <Routes><Route element={<Layout />}>
        <Route index element={<Home />} /><Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        {['about','industries','market-segments','contact'].map(page=><Route path={page} key={page} element={<ContentPage page={page} />} />)}
        {landingPages.map(page=><Route path={page.path} key={page.path} element={<LandingPage />} />)}
        <Route path="*" element={<NotFound />} />
      </Route></Routes>
    </Suspense>
  </EnquiryProvider></MotionConfig></CatalogSnapshot.Provider>;
}
