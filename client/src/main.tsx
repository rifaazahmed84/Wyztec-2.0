import React, { lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App, { type Pages } from './App';
import type { Product } from './types';
import './styles.css';
import './seo.css';
const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
let products: Product[] = [];
try { products = JSON.parse(document.getElementById('catalog-snapshot')?.textContent || '[]'); } catch { /* CSR fallback */ }
async function start() {
// Load the current route before hydration: provider effects must not update a
// still-dehydrated lazy boundary. Later navigations retain route-level splitting.
const pages: Pages = {Home,Products,ProductDetail,ContentPage,NotFound,LandingPage};
const pathname = location.pathname.replace(/\/$/, '') || '/';
if (pathname === '/') pages.Home = (await import('./pages/Home')).default;
else if (pathname === '/products') pages.Products = (await import('./pages/Products')).default;
else if (pathname.startsWith('/products/')) pages.ProductDetail = (await import('./pages/ProductDetail')).default;
else if (['/about','/industries','/market-segments','/contact'].includes(pathname)) pages.ContentPage = (await import('./pages/ContentPage')).default;
else if (/^\/(brands|categories|markets|resources)(\/|$)/.test(pathname)) pages.LandingPage = (await import('./pages/LandingPage')).default;
else pages.NotFound = (await import('./pages/NotFound')).default;
const element = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App products={products} pages={pages} />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);
const root = document.getElementById('root')!;
if (root.hasChildNodes() && !location.search) ReactDOM.hydrateRoot(root, element);
else ReactDOM.createRoot(root).render(element);
}
void start();
