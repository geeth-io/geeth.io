// Looks at the finished website the way it is served: npm run build && npm test

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { findIcon } from '@geeth.io/icons';
import { checkSite } from '@geeth.io/seo/check';

import { POSTS } from '../src/app/blog/posts.ts';
import { COMPANY, SITES } from '../src/app/company.ts';
import { AREAS, NOT_AFFILIATED, STATES } from '../src/app/erp.ts';

const site = join(import.meta.dirname, '..', 'dist', 'website', 'browser');
const file = (name: string) => readFileSync(join(site, name), 'utf8');
const read = (page: string) => file(join(page, 'index.html'));
/** The words of a page, without tags. */
const words = (page: string) => read(page).replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')
  .replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&').replace(/\s+/g, ' ');
const pages = readdirSync(site, { recursive: true, encoding: 'utf8' })
  .filter((name) => /(^|[\\/])index\.html$/.test(name) && !name.startsWith('404'))
  .map((name) => name.replaceAll('\\', '/').replace(/\/?index\.html$/, ''));
const root = /<meta name="site-address" content="([^"]+)\/"/.exec(read(''))![1]!;

test('every page is made ahead', () => {
  assert.deepEqual(pages.sort(), ['', 'blog', 'company', 'erp', 'maya', 'switch', ...AREAS.map((one) => `erp/${one.slug}`), ...POSTS.map((one) => `blog/${one.slug}`)].sort());
  assert.match(read('404'), /<meta name="robots" content="noindex/, 'the page for a wrong address is not to be found');
});

test('Geeth SEO finds no problems: titles, descriptions, link cards, structured data, sitemap and links', () => {
  assert.deepEqual(checkSite(site), []);
});

test('the structured data fits the page', () => {
  for (const page of pages) {
    const text = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(read(page))![1]!;
    for (const [type, wanted] of [['Organization', true], ['BreadcrumbList', page !== ''], ['BlogPosting', page.startsWith('blog/')], ['FAQPage', page.startsWith('erp/')]] as const) {
      if (wanted) assert.ok(text.includes(`"${type}"`), `${page || 'home'}: ${type}`);
    }
    assert.ok(text.includes(COMPANY.street), `${page || 'home'}: the address`);
  }
});

test('each part of the ERP says honestly how far it is', () => {
  const slugs = AREAS.map((one) => one.slug);
  for (const area of AREAS) {
    const text = words(`erp/${area.slug}`);
    assert.ok(text.includes(STATES[area.state].label), `${area.slug}: ${area.state}`);
    for (const line of [...area.today, ...area.next, ...area.questions.flat()]) assert.ok(text.includes(line), `${area.slug}: ${line}`);
    for (const [other] of area.shares) assert.ok(slugs.includes(other) && other !== area.slug, `${area.slug} shares with ${other}`);
    if (area.state === 'planned') assert.equal(area.today.length, 0, `${area.slug} is planned, so nothing works today`);
    assert.ok(words('erp').includes(area.name) && words('').includes(area.name), area.name);
  }
});

test('other products are named fairly', () => {
  for (const page of pages) {
    if (/\b(Oracle|Zoho|ServiceNow|SAP|NetSuite)\b/.test(words(page))) assert.ok(words(page).includes(NOT_AFFILIATED), `${page || 'home'} says whose names they are`);
  }
});

test('every drawing exists', () => {
  for (const { icon } of [...AREAS, ...POSTS, ...SITES]) assert.ok(findIcon(icon), icon);
  for (const page of pages) assert.doesNotMatch(read(page), /<gio-icon[^>]*><\/gio-icon>/, `${page || 'home'} has an empty icon`);
});

test('every post is in the feed and in the files for AI assistants', () => {
  const feed = file('blog/feed.xml'), short = file('llms.txt'), full = file('llms-full.txt');
  for (const post of POSTS) {
    const url = `${root}/blog/${post.slug}/`;
    assert.ok(feed.includes(`<link>${url}</link>`), `feed: ${post.slug}`);
    assert.ok(short.includes(`](${url})`), `llms.txt: ${post.slug}`);
    assert.ok(full.includes(post.title), `llms-full.txt: ${post.slug}`);
    assert.ok(words(`blog/${post.slug}`).includes(' min'), post.slug);
  }
  assert.equal((feed.match(/<item>/g) ?? []).length, POSTS.length);
});

test('the company and its websites are named on every page', () => {
  for (const page of pages) {
    for (const wanted of [COMPANY.legalName, COMPANY.street, COMPANY.email, ...SITES.filter((one) => one.url && !one.here).map((one) => one.url!)]) {
      assert.ok(read(page).includes(wanted), `${page || 'home'}: ${wanted}`);
    }
  }
});

test('the 3D scene is loaded only when it is needed', () => {
  for (const page of pages) assert.doesNotMatch(read(page), /WebGLRenderer|<link[^>]+three/, page);
});

test('the pictures and the licences are there', () => {
  const og = readFileSync(join(site, 'og.png'));
  assert.deepEqual([og.readUInt32BE(16), og.readUInt32BE(20)], [1200, 630], 'the link card picture is 1200 × 630');
  for (const size of [32, 180, 512]) assert.equal(readFileSync(join(site, `icon-${size}.png`)).readUInt32BE(16), size);
  assert.ok(existsSync(join(site, 'favicon.svg')));
  for (const wanted of ['Geeth LLC', 'SIL OPEN FONT LICENSE', '@angular/core', 'rxjs', 'three']) assert.ok(file('licences.txt').includes(wanted), wanted);
});
