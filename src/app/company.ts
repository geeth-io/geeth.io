// The company behind the website, and its websites. Plain data: the pages, the structured data and the files for search
// engines (tools/seo.ts) all read it from here.

/** The address the pages are written with. tools/online.ts swaps it when the website goes online somewhere else. */
export const SITE = 'https://geeth.io';
export const NAME = 'GEETH IO';

export const COMPANY = {
  brand: 'GEETH',
  name: 'Geeth LLC',
  legalName: 'Geeth Limited Liability Co.',
  street: '3810 S Cherokee Way',
  city: 'Milwaukee',
  region: 'WI',
  postalCode: '53221',
  country: 'US',
  countryName: 'USA',
  email: 'admin@geeth.consulting',
  phone: '+1 (269) 217-7377',
  phoneLink: '+12692177377',
};

export const ABOUT = 'GEETH connects businesses with experienced professionals and delivers technology solutions: business and technology consulting, recruitment and software engineering.';

/** Where someone writes to see a demo. */
export const DEMO = `mailto:${COMPANY.email}?subject=${encodeURIComponent('A demo of GEETH IO')}`;

export interface CompanySite { name: string; url?: string; icon: string; kind: string; says: string; here?: boolean }

export const SITES: CompanySite[] = [
  { name: 'GEETH IO', url: SITE, icon: 'blocks', kind: 'ERP and app platform', says: 'This website: the ERP, and Maya to shape it by drag and drop.', here: true },
  { name: 'GEETH Consulting', url: 'https://geeth-consulting.github.io/geeth.consulting/', icon: 'handshake', kind: 'Business and technology', says: 'Consulting, recruitment and software engineering, from Milwaukee, Wisconsin.' },
  { name: 'Geeth Design', url: 'https://geeth-design.github.io/geeth.design/', icon: 'palette', kind: 'Design studio', says: 'One canvas for print, documents, websites, CAD, 3D and video.' },
  { name: 'Geeth World', url: 'https://geeth.world/', icon: 'fingerprint', kind: 'Identity platform', says: 'Sign-in, single sign-on and roles for the apps a company runs.' },
  { name: 'GeethDB', url: 'https://geethdb.github.io/geethdb.com/', icon: 'geethdb', kind: 'Database', says: 'One lightweight engine for SQL, documents, vectors and big data jobs.' },
  { name: 'Geeth.AI', icon: 'agent', kind: 'AI', says: 'The models, agents and Context Switcher behind Maya. It will have its own website.' },
];
