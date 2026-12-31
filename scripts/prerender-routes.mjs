import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_IMAGE, ROUTE_META, SITE_NAME, SITE_URL, getRouteSeo } from '../src/seo/routeMeta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  throw new Error(`Missing build output at ${templatePath}. Run "vite build" first.`);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildNoscriptHtml(seo) {
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/work', label: 'Selected Work' },
    { href: '/process', label: 'Our Process' },
    { href: '/about', label: 'About Studio' },
    { href: '/upskill', label: 'Upskill Mentorship' },
    { href: '/contact', label: 'Contact' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ];
  const linksMarkup = navLinks
    .map((item) => `<li><a href="${item.href}">${escapeHtml(item.label)}</a></li>`)
    .join('');

  return `<noscript><main><h1>${escapeHtml(seo.noscriptHeading || seo.title)}</h1><p>${escapeHtml(seo.description)}</p><nav aria-label="Primary Navigation"><ul>${linksMarkup}</ul></nav></main></noscript>`;
}

function renderHtmlForRoute(routePath) {
  const seo = getRouteSeo(routePath);
  const socialUrl = seo.canonical || `${SITE_URL}/`;
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}">`
  );

  if (/<meta\s+name="robots"/i.test(html)) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${escapeHtml(seo.robots)}">`
    );
  } else {
    html = html.replace(
      '</head>',
      `    <meta name="robots" content="${escapeHtml(seo.robots)}">\n</head>`
    );
  }

  if (seo.canonical) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(seo.canonical)}">`
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '');
  }

  const ogReplacements = [
    ['og:type', seo.ogType || 'website'],
    ['og:site_name', SITE_NAME],
    ['og:url', socialUrl],
    ['og:title', seo.title],
    ['og:description', seo.description],
    ['og:image', DEFAULT_IMAGE],
  ];
  for (const [prop, val] of ogReplacements) {
    const regex = new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
    if (regex.test(html)) {
      html = html.replace(regex, `<meta property="${prop}" content="${escapeHtml(val)}">`);
    }
  }

  const twitterReplacements = [
    ['twitter:card', 'summary_large_image'],
    ['twitter:url', socialUrl],
    ['twitter:title', seo.title],
    ['twitter:description', seo.description],
    ['twitter:image', DEFAULT_IMAGE],
  ];
  for (const [name, val] of twitterReplacements) {
    const regex = new RegExp(`<meta\\s+(?:name|property)="${name}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
    if (regex.test(html)) {
      html = html.replace(regex, `<meta name="${name}" content="${escapeHtml(val)}">`);
    }
  }

  html = html.replace(/\s*<script[^>]*id="appvertex-jsonld"[^>]*>[\s\S]*?<\/script>/i, '');
  if (seo.jsonLd) {
    const jsonLdTag = `    <script id="appvertex-jsonld" type="application/ld+json">${JSON.stringify(seo.jsonLd)}</script>\n`;
    html = html.replace('</head>', `${jsonLdTag}</head>`);
  }

  html = html.replace(
    /<div\s+id="root">[\s\S]*?<\/div>/i,
    `<div id="root">${buildNoscriptHtml(seo)}</div>`
  );

  return html;
}

const routesToEmit = Object.keys(ROUTE_META).filter((key) => key !== '*');

for (const routePath of routesToEmit) {
  const renderedHtml = renderHtmlForRoute(routePath);
  if (routePath === '/') {
    fs.writeFileSync(templatePath, renderedHtml, 'utf8');
  } else {
    const cleanDir = routePath.replace(/^\//, '');
    const outDir = path.join(distDir, cleanDir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), renderedHtml, 'utf8');
  }
}

console.log(`Pre-rendered ${routesToEmit.length} static route HTML files into dist/.`);
