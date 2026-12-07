import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import App from './App';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import ContentPage from './pages/ContentPage';
import NotFound from './pages/NotFound';
import LandingPage from './pages/LandingPage';
import type { Product } from './types';

export function render(path: string, products: Product[]) {
  const helmetContext = {} as {helmet: HelmetServerState};
  const html = renderToString(<React.StrictMode><HelmetProvider context={helmetContext}>
    <StaticRouter location={path}><App products={products} pages={{Home,Products,ProductDetail,ContentPage,NotFound,LandingPage}} /></StaticRouter>
  </HelmetProvider></React.StrictMode>);
  const {helmet}=helmetContext;
  return {html,head:helmet.title.toString()+helmet.meta.toString()+helmet.link.toString()+helmet.script.toString()};
}
