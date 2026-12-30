// Writes what search engines, feed readers and AI assistants read, with Geeth SEO: robots.txt, sitemap.xml,
// blog/feed.xml, llms.txt and llms-full.txt. npm run build does this after the pages are made, from the same data.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { feed, llms, llmsFull, markdown, robots, sitemap } from '@geeth.io/seo/files';

import { POSTS } from '../src/app/blog/posts.ts';
import { ABOUT, COMPANY, NAME, SITE, SITES } from '../src/app/company.ts';
import { AREAS, STATES } from '../src/app/erp.ts';

const folder = join(import.meta.dirname, '..', 'dist', 'website', 'browser');
const write = (file: string, text: string) => writeFileSync(join(folder, file), text);
const newest = POSTS.map((post) => post.date).sort().at(-1)!;
const posts = POSTS.map((post) => ({ ...post, path: `blog/${post.slug}/` }));
const pages = [
  ...['', 'erp/', ...AREAS.map(({ slug }) => `erp/${slug}/`), 'maya/', 'switch/', 'company/', 'blog/'].map((path) => ({ path, date: newest })),
  ...posts.map(({ path, date }) => ({ path, date })),
];

write('robots.txt', robots({ site: SITE }));
write('sitemap.xml', sitemap({ site: SITE, pages }));
write('blog/feed.xml', feed({ site: SITE, title: `${NAME} blog`, description: 'Plain words about business software.', copyright: `Copyright 2026 ${COMPANY.name}`, posts }));

const contact = `${COMPANY.legalName} (${COMPANY.name}). ${COMPANY.street}, ${COMPANY.city}, ${COMPANY.region} ${COMPANY.postalCode}, ${COMPANY.countryName}. ${COMPANY.email}, ${COMPANY.phone}.`;
write('llms.txt', llms({
  site: SITE, title: NAME,
  summary: `An ERP on one core and Maya, an app platform to shape it by drag and drop. Made by ${COMPANY.name}.`,
  text: [
    `Not everything is finished. ${Object.values(STATES).map((state) => `"${state.label}": ${state.says}`).join(' ')}`,
    ABOUT,
    `Company: ${contact}`,
  ],
  sections: [
    { title: 'Pages', links: [['Home', '', 'what GEETH IO is'], ['ERP', 'erp/', 'all eight parts'], ['Maya', 'maya/', 'the app platform and the context switch'], ['Switch', 'switch/', 'for companies that use Oracle, SAP, Zoho, ServiceNow and others'], ['Company', 'company/', 'who makes it, address and contact']] },
    { title: 'Parts of the ERP', links: AREAS.map((one) => [one.name, `erp/${one.slug}/`, `${STATES[one.state].label}. ${one.says}`]) },
    { title: 'Blog posts', links: posts.map((post) => [post.title, post.path, post.description]) },
    { title: 'The company’s websites', links: SITES.filter((one) => one.url && !one.here).map((one) => [one.name, one.url!, one.says]) },
    { title: 'Optional', links: [['The full text of this website', 'llms-full.txt'], ['RSS feed', 'blog/feed.xml']] },
  ],
}));
write('llms-full.txt', llmsFull({ site: SITE, title: NAME, about: `Company: ${contact}`, pages: pages.map(({ path }) => ({ path, text: markdown(readFileSync(join(folder, path, 'index.html'), 'utf8')) })) }));
console.log(`robots.txt, sitemap.xml (${pages.length} pages), blog/feed.xml (${posts.length} posts), llms.txt, llms-full.txt`);
