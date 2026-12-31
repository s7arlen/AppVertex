export const SITE_URL = 'https://appvertex.in';
export const SITE_NAME = 'AppVertex';
export const DEFAULT_IMAGE = `${SITE_URL}/hero-devices.png`;
export const LOGO_URL = `${SITE_URL}/logo.png`;

const ORGANIZATION_NODE = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
  },
  image: DEFAULT_IMAGE,
  email: 'info@appvertex.in',
  telephone: '+91 93229 71253',
  areaServed: 'Worldwide',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Mangaluru',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  },
  founder: [
    {
      '@type': 'Person',
      name: 'Leston Coelho',
      jobTitle: 'Founder & Lead Developer',
      email: 'leston@appvertex.in',
    },
    {
      '@type': 'Person',
      name: 'Lenstar Monteiro',
      jobTitle: 'Co-Founder & Creative Director',
      email: 'lenstar@appvertex.in',
    },
  ],
};

const WEBSITE_NODE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
};

const SERVICE_CATALOG = [
  {
    name: 'Website Development',
    description:
      'Modern, high-converting websites engineered for sub-second speed, SEO dominance, and effortless updates.',
  },
  {
    name: 'Custom Web Applications',
    description:
      'Bespoke web platforms and client portals built to automate workflows and replace tedious manual operations.',
  },
  {
    name: 'UI/UX Design',
    description:
      'Intuitive interfaces and complete design systems that turn complex user flows into effortless digital products.',
  },
  {
    name: 'Branding & Digital Identity',
    description:
      'Distinctive visual identities that build instant trust and authority across web, print, and social media.',
  },
  {
    name: 'School Management Portals',
    description:
      'Unified institutional platforms bringing admissions, fee collections, attendance, and parent communication together.',
  },
  {
    name: 'E-commerce Development',
    description:
      'Fast, friction-free digital storefronts optimized for quick product discovery, 1-click checkout, and high conversions.',
  },
  {
    name: 'SEO & Digital Growth',
    description:
      'Technical search optimization and speed acceleration to rank higher on Google and capture high-intent buyers.',
  },
  {
    name: 'Website Maintenance',
    description:
      'Continuous 24/7 security monitoring, daily automated cloud backups, and proactive updates for complete peace of mind.',
  },
];

function buildBreadcrumbs(path, label) {
  const url = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_URL}/`,
    },
  ];
  if (path !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: label,
      item: url,
    });
  }
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items,
  };
}

function buildGraph(meta) {
  if (!meta.includeSchema) return null;
  const pageUrl = meta.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${meta.path}`;
  const graph = [
    ORGANIZATION_NODE,
    WEBSITE_NODE,
    {
      '@type': meta.schemaPageType || 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
    },
    buildBreadcrumbs(meta.path, meta.breadcrumbName || meta.title),
  ];

  if (meta.path === '/services') {
    graph.push({
      '@type': 'ItemList',
      '@id': `${pageUrl}#services-list`,
      name: 'AppVertex Services',
      itemListElement: SERVICE_CATALOG.map((srv, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Service',
          name: srv.name,
          description: srv.description,
          provider: { '@id': `${SITE_URL}/#organization` },
          url: `${pageUrl}#service-${String(idx + 1).padStart(2, '0')}`,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export const ROUTE_META = {
  '/': {
    path: '/',
    title: 'AppVertex | Web Development & Custom Software Studio',
    description:
      'AppVertex builds fast websites, custom web apps, and dependable digital systems tailored to how your business works.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/`,
    ogType: 'website',
    breadcrumbName: 'Home',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex — Dependable Systems for Growing Businesses',
    noscriptLinks: [
      { href: '/services', label: 'Services' },
      { href: '/work', label: 'Selected Work' },
      { href: '/process', label: 'Our Process' },
      { href: '/about', label: 'About Studio' },
      { href: '/upskill', label: 'Upskill Mentorship' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  '/services': {
    path: '/services',
    title: 'Services | Web Apps, UI/UX, Portals & SEO — AppVertex',
    description:
      'Explore AppVertex services: custom websites, web applications, UI/UX design systems, school portals, e-commerce, and technical SEO.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/services`,
    ogType: 'website',
    breadcrumbName: 'Services',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex Services — Websites & Custom Software',
  },
  '/work': {
    path: '/work',
    title: 'Selected Work & Case Studies | AppVertex Studio',
    description:
      'Production case studies from AppVertex across school management portals, autonomous college infrastructure, SaaS, and e-commerce.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/work`,
    ogType: 'website',
    breadcrumbName: 'Selected Work',
    schemaPageType: 'CollectionPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex Selected Work & Production Case Studies',
  },
  '/process': {
    path: '/process',
    title: 'Our Engineering Process | Discovery to Launch — AppVertex',
    description:
      'See how AppVertex works in four structured phases: Discovery & PRD, Build & Beta, Review & Launch, and Long-Term Maintenance.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/process`,
    ogType: 'website',
    breadcrumbName: 'Our Process',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'Our Process — Discovery, Build, Launch & Maintain',
  },
  '/about': {
    path: '/about',
    title: 'About AppVertex | Founder-Led Engineering Studio',
    description:
      'Meet AppVertex founders Leston Coelho and Lenstar Monteiro. Independent software engineering and product design built for long-term growth.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/about`,
    ogType: 'website',
    breadcrumbName: 'About Studio',
    schemaPageType: 'AboutPage',
    includeSchema: true,
    noscriptHeading: 'About AppVertex Studio',
  },
  '/upskill': {
    path: '/upskill',
    title: 'Upskill Apprenticeship | Production Engineering — AppVertex',
    description:
      'Learn by shipping real software with studio engineers across Modern Frontend, Fullstack Systems, and UI/UX Design Systems.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/upskill`,
    ogType: 'website',
    breadcrumbName: 'Upskill Mentorship',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex Upskill Apprenticeship',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact & Book a Discovery Call | AppVertex Studio',
    description:
      'Schedule a 30-minute architecture discovery call or send a project proposal to AppVertex. Direct founder response within 24 hours.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/contact`,
    ogType: 'website',
    breadcrumbName: 'Contact',
    schemaPageType: 'ContactPage',
    includeSchema: true,
    noscriptHeading: 'Contact AppVertex Studio',
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy | AppVertex Studio',
    description:
      'AppVertex Privacy Policy detailing data collection, DPDPA 2023 compliance, inquiry processing, and contact rights.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/privacy`,
    ogType: 'website',
    breadcrumbName: 'Privacy Policy',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex Privacy Policy',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Service | AppVertex Studio',
    description:
      'AppVertex Terms of Service covering client engagement scope, 100% IP and code ownership, and 30-day post-launch warranty.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/terms`,
    ogType: 'website',
    breadcrumbName: 'Terms of Service',
    schemaPageType: 'WebPage',
    includeSchema: true,
    noscriptHeading: 'AppVertex Terms of Service',
  },
  '/admin': {
    path: '/admin',
    title: 'Studio Admin | AppVertex',
    description: 'Internal studio management dashboard for AppVertex.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/admin`,
    ogType: 'website',
    includeSchema: false,
    noscriptHeading: 'AppVertex Studio Admin',
  },
  '*': {
    path: '*',
    title: 'Page Not Found (404) | AppVertex',
    description: 'The requested page could not be found on AppVertex.',
    robots: 'noindex, nofollow',
    canonical: null,
    ogType: 'website',
    includeSchema: false,
    noscriptHeading: '404 — Page Not Found',
  },
};

export function normalizeSeoPath(pathname) {
  if (!pathname || pathname === '/index.html') return '/';
  let clean = pathname.endsWith('.html') ? pathname.slice(0, -5) : pathname;
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean || '/';
}

export function getRouteSeo(pathname) {
  const normalized = normalizeSeoPath(pathname);
  const meta = ROUTE_META[normalized] || ROUTE_META['*'];
  return {
    ...meta,
    jsonLd: buildGraph(meta),
  };
}
