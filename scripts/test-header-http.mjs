import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Только локальные GET. Читаем до конца шапки, не ждём запросов проектов в MongoDB.
const base = new URL(process.env.PORTFOLIO_BASE_URL || 'http://127.0.0.1:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'LOCAL_SERVER_REQUIRED');
const routes = [
  ['', 'home', ['/#directions', '/#about', '/#contact']],
  ['/interior', 'interior', ['/gallery', '/articles', '/showroom']],
  ['/gallery', 'gallery', ['/interior', '/gallery', '/showroom']],
  ['/gallery/miami-house', 'gallery', ['/interior', '/gallery', '/showroom']],
  ['/articles', 'articles', ['/interior', '/gallery', '/articles']],
  ['/showroom', 'showroom', ['/interior', '/gallery', '/showroom']],
  ['/art', 'art', ['/', '/interior', '/articles']],
  ['/admin/projects', 'admin', ['/', '/interior', '/articles']],
];
let checked = 0;
for (const locale of ['ru', 'en', 'sr']) {
  const copy = JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url))).siteHeader;
  for (const [route, section, links] of routes) {
    const address = `/${locale}${route}`;
    const response = await fetch(new URL(address, base), {signal: AbortSignal.timeout(25000)});
    assert.equal(response.status, 200, address);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let html = '';
    try {
      while (!html.includes('</header>')) {
        const {value, done} = await reader.read();
        if (done) break;
        html += decoder.decode(value, {stream: true});
      }
    } finally {
      await reader.cancel();
    }
    const header = html.match(/<header\b[^>]*data-site-header="true"[\s\S]*?<\/header>/)?.[0];
    assert.ok(header, `${address}: shared header`);
    assert.ok(header.includes(`data-header-section="${section}"`), `${address}: section`);
    assert.equal((header.match(/data-site-header=/g) ?? []).length, 1);
    const desktop = header.match(/<nav\b[^>]*data-header-navigation="desktop"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    const hrefs = [...desktop.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(hrefs, links.map((href) => `/${locale}${href === '/' ? '' : href.replace('/#', '#')}`), `${address}: central links`);
    assert.ok(header.includes(copy.brandName) && header.includes('>IV</span>'), `${address}: common brand`);
    assert.ok(header.includes(`aria-label="${copy.languageLabel.replace('{locale}', locale.toUpperCase())}"`), `${address}: language dropdown`);
    assert.ok(header.includes(`aria-label="${copy.profileUnavailable}"`) && header.includes('disabled=""'), `${address}: profile placeholder`);
    assert.ok(header.includes('href="mailto:verbitsky.vastu@gmail.com"') && header.includes(`aria-label="${copy.write}"`), `${address}: contact`);
    assert.ok(header.includes('inert=""') && header.includes('aria-expanded="false"'), `${address}: closed mobile menu`);
    if (section === 'gallery') {
      const galleryLink = [...desktop.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]).find((tag) => tag.includes(`href="/${locale}/gallery"`));
      assert.ok(galleryLink?.includes('aria-current="page"'), `${address}: gallery active, including case pages`);
    }
    console.log(`OK: ${address}: shared brand/actions, section links, mobile menu`);
    checked++;
  }
}
console.log(`Passed ${checked} header routes. No database writes.`);
