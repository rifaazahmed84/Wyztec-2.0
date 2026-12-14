import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

// Only published, public catalogue fields enter the static build. No credentials.
const origin = 'https://www.wyztec.com';
let products;
if (process.env.SEO_CATALOG_FILE) {
  // Explicit local QA fixture; production builds should use the public API below.
  if (process.env.VERCEL === '1') throw new Error('Local catalog fixture is forbidden on Vercel');
  products = JSON.parse(await readFile(process.env.SEO_CATALOG_FILE, 'utf8')).products;
} else {
  const response = await fetch(`${origin}/api/products`, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Published catalog could not be fetched; build stopped');
  products = (await response.json()).products;
}
if (!Array.isArray(products) || !products.length) throw new Error('Refusing to prerender an empty catalog');
const slugs = new Set();
for (const p of products) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug) || !p.name || !p.overview || !p.images?.length || !p.specs?.length) throw new Error('Invalid public product record');
  slugs.add(p.slug);
}
const pages = JSON.parse(await readFile('server/src/data/seo-pages.json', 'utf8')).filter(p => p.status === 'published');
const routes = ['/', '/about', '/industries', '/market-segments', '/products', '/contact', ...products.map(p => `/products/${p.slug}`), ...pages.map(p => p.path)];
if (new Set(routes).size !== routes.length) throw new Error('Duplicate prerender routes');
const out = path.resolve('client/dist');
const template = await readFile(path.join(out, 'index.html'), 'utf8');
await writeFile('.prerender/package.json', '{"type":"module"}');
const { render } = await import('../.prerender/entry-server.js');
const data = JSON.stringify(products).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
for (const route of [...routes, '/404']) {
  const { html, head } = render(route, products);
  if (!html.includes('<h1') || !head.includes('<title')) throw new Error(`Incomplete rendered page: ${route}`);
  const document = template.replace(/<title>[^<]*<\/title>/, '').replace('</head>', `${head}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div><script type="application/json" id="catalog-snapshot">${data}</script>`);
  const file = path.join(out, route === '/' ? 'index.html' : route.slice(1) + '.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, document);
}
await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route => {const modified=pages.find(p=>p.path===route)?.dateModified; return `<url><loc>${origin}${route}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(modified || '') ? `<lastmod>${modified}</lastmod>` : ''}</url>`;}).join('')}</urlset>`);
await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
const revision = /^[a-f0-9]{40}$/.test(process.env.VERCEL_GIT_COMMIT_SHA || '') ? process.env.VERCEL_GIT_COMMIT_SHA : null;
await writeFile(path.join(out, 'seo-build-manifest.json'), JSON.stringify({generatedAt:new Date().toISOString(), revision, origin, productCount:products.length, routes}, null, 2));
console.log(`Prerendered ${routes.length} indexable routes plus 404; ${products.length} public products. No database writes.`);
