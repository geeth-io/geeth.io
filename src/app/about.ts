import { DestroyRef, DOCUMENT, afterNextRender, inject } from '@angular/core';
import { applyTags, blogPosting, breadcrumbs, faq, graph, organization, pageTags, service, software, webPage, webSite } from '@geeth.io/seo';
import type { Node } from '@geeth.io/seo';
import { startMotion } from '@geeth.io/theme/motion';

import { ABOUT, COMPANY, NAME, SITE, SITES } from './company.ts';
import { AREAS, STATES } from './erp.ts';

export interface About {
  hidden?: boolean;
  /** WebPage, or a narrower type of schema.org. */
  type?: string;
  /** A blog post. */
  article?: { title: string; date: string; words: number; tags: string[] };
  /** The pages above this one, and this one, as [name, path]. */
  crumbs?: [name: string, path: string][];
  /** Questions and answers that stand on the page. */
  questions?: [question: string, answer: string][];
  /** A part of the ERP. */
  offers?: { name: string; description: string };
}

/**
 * What every page does when it opens: it tells the tab, search engines, AI assistants and link cards what it is, and
 * starts the motion of the theme's components.
 */
export function about(title: string, description: string, path: string, options: About = {}): void {
  const document = inject(DOCUMENT), destroyed = inject(DestroyRef);
  // index.html names the address of the website, and tools/online.ts swaps it there. So the browser keeps the same
  // addresses as the pages made ahead.
  const site = document.head.querySelector<HTMLMetaElement>('meta[name="site-address"]')?.content.replace(/\/$/, '') || SITE;
  const { article, crumbs, questions, offers } = options;
  const nodes: (Node | undefined | false)[] = [
    organization(site, {
      name: COMPANY.name, legalName: COMPANY.legalName, brand: COMPANY.brand, description: ABOUT, logo: `${site}/icon-512.png`, email: COMPANY.email, phone: COMPANY.phoneLink,
      street: COMPANY.street, city: COMPANY.city, region: COMPANY.region, postalCode: COMPANY.postalCode, country: COMPANY.country,
      sameAs: SITES.filter((one) => one.url && !one.here).map((one) => one.url!),
    }),
    webSite(site, { name: NAME, description: 'ERP and the Maya app platform, by Geeth LLC.' }),
    !article && webPage(site, path, { ...(options.type && { type: options.type }), name: title, description }),
    path === '' && software(site, {
      id: 'erp', name: NAME, url: `${site}/`, image: `${site}/og.png`,
      description: 'A business system on one core, with Maya, an app platform to shape it by drag and drop. Parts of it are in preview, in development or planned.',
      features: AREAS.map((one) => `${one.name} (${STATES[one.state].label.toLowerCase()}): ${one.says}`),
    }),
    offers && service(site, path, { ...offers, type: 'Business software' }),
    crumbs && breadcrumbs(site, crumbs),
    article && blogPosting(site, path, { ...article, description, image: `${site}/og.png` }),
    questions && faq(site, path, questions),
  ];
  applyTags(pageTags({
    site, path, title, description, siteName: NAME, image: 'og.png', imageAlt: 'GEETH IO: your whole business, in one orbit',
    ...(article && { published: article.date }), ...(options.hidden && { hidden: true }), data: graph(...nodes),
  }), document);

  afterNextRender(() => { destroyed.onDestroy(startMotion()); });
}
