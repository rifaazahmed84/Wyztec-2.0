// Offline production-build check. Google requests are intercepted, never sent.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('client/dist');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};
try {
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  let noJsGoogle = 0;
  await noJs.route('**/*', (route) => {
    noJsGoogle++;
    return route.abort();
  });
  await noJsPage.setContent(await readFile(path.join(root, 'index.html'), 'utf8'));
  await noJsPage.waitForTimeout(100);
  assert.equal(noJsGoogle, 0, 'Inert noscript fallback must not bypass consent');
  await noJs.close();
  for (const host of ['wyztec.com', 'localhost']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    let googleRequests = 0;
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === 'www.googletagmanager.com') {
        assert.equal(url.pathname, '/gtm.js', 'No separate GA4 loader or noscript request');
        assert.equal(url.searchParams.get('id'), 'GTM-P3QXL4PJ');
        googleRequests++;
        return route.fulfill({ contentType: 'text/javascript', body: '/* offline GA stub */' });
      }
      if (url.hostname !== host) return route.abort();
      if (url.pathname.startsWith('/api/'))
        return route.fulfill({
          json: { products: [], brands: [], categories: [], industries: [] },
        });
      const file = path.resolve(root, '.' + url.pathname);
      if (!file.startsWith(root + path.sep) && file !== root) return route.abort();
      try {
        const target = path.extname(file) ? file : url.pathname === '/' ? path.join(root, 'index.html') : file + '.html';
        return route.fulfill({
          contentType: types[path.extname(target)] || 'application/octet-stream',
          body: await readFile(target),
        });
      } catch {
        return route.fulfill({ status: 404, body: '' });
      }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const views = () =>
      page.evaluate(() => (window.dataLayer || []).filter((x) => x.event === 'wyztec_page_view'));
    const navigate = async (pathname) => {
      await page.evaluate((p) => {
        history.pushState({}, '', p);
        dispatchEvent(new PopStateEvent('popstate'));
      }, pathname);
      await page.waitForTimeout(150);
    };
    await page.goto(`https://${host}/about?email=private@example.com#secret`);
    await page.locator('main h1').waitFor();
    assert.equal(googleRequests, 0);
    assert.equal((await views()).length, 0);
    if (host === 'localhost') {
      assert.equal(await page.getByRole('button', { name: 'Analytics preferences' }).count(), 0);
    } else {
      await page.getByRole('button', { name: 'Decline analytics' }).click();
      await page.reload();
      await page.locator('main h1').waitFor();
      assert.equal(await page.getByRole('button', { name: 'Allow analytics' }).count(), 0);
      assert.equal(googleRequests, 0);
      await page.getByRole('button', { name: 'Analytics preferences' }).click();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
      await page.getByRole('button', { name: 'Allow analytics' }).click();
      await page.waitForTimeout(150);
      assert.equal((await views()).length, 1);
      await navigate('/contact?email=private@example.com');
      assert.equal((await views()).length, 2);
      await navigate('/contact?name=secret#private');
      assert.equal((await views()).length, 2);
      await page.goBack();
      await page.goBack();
      await page.waitForTimeout(150);
      assert.equal((await views()).length, 3);
      assert.equal(JSON.stringify(await views()).includes('private'), false);
      assert.equal(JSON.stringify(await views()).includes('secret'), false);
      assert.equal(googleRequests, 1);
      const clickContacts = async () => page.evaluate(() => {
        for (const selector of ['a[href^="tel:"]','a[href*="wa.me/"]']) {
          const link = document.querySelector(selector);
          if (!link) throw new Error('Missing contact link: '+selector);
          link.addEventListener('click', event => event.preventDefault(), {once:true});
          link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        }
      });
      const contactEvents = async () => page.evaluate(() => (window.dataLayer || []).filter(x=>x[0]==='event'&&['phone_click','whatsapp_click'].includes(x[1])).map(x=>Array.from(x)));
      await clickContacts();
      assert.deepEqual((await contactEvents()).map(x=>x[1]),['phone_click','whatsapp_click']);
      assert(!JSON.stringify(await contactEvents()).includes('971551264045'),'Do not send clicked phone numbers');
      await page.getByRole('button', { name: 'Analytics preferences' }).click();
      await page.getByRole('button', { name: 'Decline analytics' }).click();
      await clickContacts();
      assert.equal((await contactEvents()).length,2,'Consent withdrawal blocks click events');
      await navigate('/contact');
      assert.equal((await views()).length, 3);
      assert.equal(await page.evaluate(() => window['ga-disable-G-GFDN7SXCXR']), true);
    }
    assert.deepEqual(errors, []);
    console.log(
      `PASS: ${host} production bundle, consent, navigation, privacy, mobile layout, no runtime errors`,
    );
    await context.close();
  }
} finally {
  await browser.close();
}
