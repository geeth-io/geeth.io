// Makes the finished website ready for GitHub Pages: BASE=/folder/ SITE=https://host/folder npm run online
// BASE is the folder in which it will be, or / for a domain of its own.
// SITE is its whole address, for search engines, AI assistants and link cards (canonical, sitemap, robots, feed, llms):
// https://geeth.io if not set.

import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { SITE } from '../src/app/company.ts';

const site = join(import.meta.dirname, '..', 'dist', 'website', 'browser');
const base = process.env['BASE'] || '/';
if (!/^\/([\w.-]+\/)*$/.test(base)) throw new Error(`BASE has to begin and end with a slash: ${base}`);
// The pages are written for this address (src/app/company.ts); anywhere else, its address takes that one's place.
const WRITTEN = `${SITE}/`;
const address = `${(process.env['SITE'] || SITE).replace(/^http:/, 'https:').replace(/\/+$/, '')}/`;
if (!/^https:\/\/[\w.-]+(\/[\w.-]+)*\/$/.test(address)) throw new Error(`SITE has to be an https address: ${address}`);
const moved = (text: string) => text.replaceAll(WRITTEN, address);

const pages = readdirSync(site, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
for (const page of pages) {
  const html = readFileSync(join(site, page), 'utf8');
  const old = /<base href="([^"]*)"/.exec(html)?.[1];
  if (!old) throw new Error(`${page} has no base`);
  // The addresses that Angular has written begin with the base. Those in the guides do not.
  writeFileSync(join(site, page), moved(html.replaceAll(`href="${old}`, `href="${base}`)));
}
// What search engines and AI assistants read (tools/seo.ts).
for (const file of ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'blog/feed.xml']) {
  writeFileSync(join(site, file), moved(readFileSync(join(site, file), 'utf8')));
}
copyFileSync(join(site, '404', 'index.html'), join(site, '404.html'));
writeFileSync(join(site, '.nojekyll'), '');
console.log(`${pages.length} pages for ${base}, at ${address}`);
