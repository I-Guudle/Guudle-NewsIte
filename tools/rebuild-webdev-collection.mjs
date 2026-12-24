/**
 * Rebuilds the 16 Web Development Services pages in place.
 * Preserves each hero section verbatim, metadata, and service copy.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'pages', 'services');

const FILES = [
  'website-development.html',
  'business-website.html',
  'ecommerce.html',
  'cms.html',
  'frontend-development.html',
  'backend-development.html',
  'full-stack-development.html',
  'marketplace-development.html',
  'web-portal-development.html',
  'cloud-solutions.html',
  'seo-digital-optimization.html',
  'maintenance-support.html',
  'ui-ux-design.html',
  'website-security.html',
  'legacy-modernization.html',
  'emerging-web-technologies.html',
];

const NAMES = {
  'website-development.html': 'Web Development Services',
  'business-website.html': 'Custom Website Development',
  'ecommerce.html': 'E-Commerce Development',
  'cms.html': 'CMS Development',
  'frontend-development.html': 'Frontend Development',
  'backend-development.html': 'Backend Development',
  'full-stack-development.html': 'Full-Stack Development',
  'marketplace-development.html': 'Marketplace Development',
  'web-portal-development.html': 'Web Portal Development',
  'cloud-solutions.html': 'Hosting & Cloud Solutions',
  'seo-digital-optimization.html': 'SEO & Digital Optimization',
  'maintenance-support.html': 'Website Maintenance & Support',
  'ui-ux-design.html': 'UI/UX Design Services',
  'website-security.html': 'Website Security Services',
  'legacy-modernization.html': 'Migration & Modernization',
  'emerging-web-technologies.html': 'Emerging Web Technologies',
};

const NEIGHBORS = {
  'website-development.html': ['business-website.html', 'frontend-development.html', 'backend-development.html', 'full-stack-development.html', 'cms.html', 'ecommerce.html'],
  'business-website.html': ['website-development.html', 'cms.html', 'ui-ux-design.html', 'seo-digital-optimization.html', 'ecommerce.html'],
  'ecommerce.html': ['marketplace-development.html', 'cms.html', 'website-development.html', 'seo-digital-optimization.html', 'website-security.html'],
  'cms.html': ['website-development.html', 'business-website.html', 'frontend-development.html', 'backend-development.html', 'maintenance-support.html'],
  'frontend-development.html': ['ui-ux-design.html', 'backend-development.html', 'full-stack-development.html', 'website-development.html', 'emerging-web-technologies.html'],
  'backend-development.html': ['frontend-development.html', 'full-stack-development.html', 'web-portal-development.html', 'website-security.html', 'cloud-solutions.html'],
  'full-stack-development.html': ['frontend-development.html', 'backend-development.html', 'website-development.html', 'web-portal-development.html', 'cloud-solutions.html'],
  'marketplace-development.html': ['ecommerce.html', 'web-portal-development.html', 'full-stack-development.html', 'website-security.html', 'cms.html'],
  'web-portal-development.html': ['full-stack-development.html', 'backend-development.html', 'cms.html', 'website-security.html', 'cloud-solutions.html'],
  'cloud-solutions.html': ['website-security.html', 'maintenance-support.html', 'legacy-modernization.html', 'backend-development.html', 'website-development.html'],
  'seo-digital-optimization.html': ['website-development.html', 'business-website.html', 'ecommerce.html', 'ui-ux-design.html', 'maintenance-support.html'],
  'maintenance-support.html': ['website-security.html', 'cloud-solutions.html', 'cms.html', 'seo-digital-optimization.html', 'website-development.html'],
  'ui-ux-design.html': ['frontend-development.html', 'website-development.html', 'business-website.html', 'ecommerce.html', 'emerging-web-technologies.html'],
  'website-security.html': ['cloud-solutions.html', 'maintenance-support.html', 'backend-development.html', 'web-portal-development.html', 'legacy-modernization.html'],
  'legacy-modernization.html': ['cloud-solutions.html', 'website-development.html', 'backend-development.html', 'website-security.html', 'emerging-web-technologies.html'],
  'emerging-web-technologies.html': ['full-stack-development.html', 'frontend-development.html', 'backend-development.html', 'website-development.html', 'cloud-solutions.html'],
};

const POOLS = {
  'website-development.html': [['workspace.jpg', 'Developers building a professional website'], ['projects.jpg', 'Web project planning across a product team'], ['agency.jpg', 'Digital studio delivering web platforms']],
  'business-website.html': [['agency.jpg', 'Custom business website design in progress'], ['workspace.jpg', 'Bespoke website layout on a studio desk'], ['projects.jpg', 'Brand website review with a client']],
  'ecommerce.html': [['payments.jpg', 'Online store checkout and product catalogue'], ['fintech.jpg', 'Commerce payments and order systems'], ['property.jpg', 'Product catalogue prepared for online sale']],
  'cms.html': [['projects.jpg', 'Content management and publishing workflow'], ['workspace.jpg', 'Editorial team updating a website'], ['agency.jpg', 'CMS publishing workspace']],
  'frontend-development.html': [['mobile.jpg', 'Responsive interface design on multiple screens'], ['workspace.jpg', 'Frontend layout being built in the browser'], ['agency.jpg', 'Modern web interface design review']],
  'backend-development.html': [['operations.jpg', 'Server and API operations workspace'], ['cloud.jpg', 'Backend systems and cloud architecture'], ['projects.jpg', 'Database and service architecture planning']],
  'full-stack-development.html': [['projects.jpg', 'Integrated frontend and backend delivery'], ['workspace.jpg', 'Full-stack engineering workspace'], ['cloud.jpg', 'Application stack deployed to the cloud']],
  'marketplace-development.html': [['payments.jpg', 'Multi-vendor marketplace commerce'], ['property.jpg', 'Marketplace catalogue and vendor storefronts'], ['fintech.jpg', 'Marketplace payments and seller payouts']],
  'web-portal-development.html': [['operations.jpg', 'Enterprise portal used by customers and staff'], ['crm.jpg', 'Customer portal dashboards and records'], ['projects.jpg', 'Portal information architecture workshop']],
  'cloud-solutions.html': [['cloud.jpg', 'Cloud hosting infrastructure'], ['operations.jpg', 'Hosting and cloud operations centre'], ['security.jpg', 'Secure cloud environment monitoring']],
  'seo-digital-optimization.html': [['analytics.jpg', 'Search analytics and digital optimization'], ['projects.jpg', 'Search visibility planning session'], ['agency.jpg', 'Content and technical SEO review']],
  'maintenance-support.html': [['team.jpg', 'Website support team monitoring a live site'], ['operations.jpg', 'Website reliability and update operations'], ['workspace.jpg', 'Maintenance desk reviewing site health']],
  'ui-ux-design.html': [['mobile.jpg', 'User experience wireframes and interface design'], ['agency.jpg', 'Design team reviewing a product interface'], ['workspace.jpg', 'UX workshop for a website flow']],
  'website-security.html': [['security.jpg', 'Secure web application and cybersecurity review'], ['operations.jpg', 'Application security monitoring'], ['cloud.jpg', 'Protected cloud application environment']],
  'legacy-modernization.html': [['workspace.jpg', 'Legacy software being reviewed for modernization'], ['cloud.jpg', 'Modern cloud architecture replacing older systems'], ['security.jpg', 'Secure migration of an existing platform']],
  'emerging-web-technologies.html': [['ai.jpg', 'Emerging web technology and automation workspace'], ['projects.jpg', 'Modern web application prototyping'], ['mobile.jpg', 'Progressive web experience on a phone']],
};

function heroOf(html) {
  const mainStart = html.indexOf('<main');
  const mainOpen = html.indexOf('>', mainStart);
  const from = html.slice(mainOpen + 1);
  const start = from.search(/<section\b/);
  if (start < 0) return '';
  return extractSection(from, start);
}

function extractSection(html, start) {
  let depth = 0;
  let i = start;
  while (i < html.length) {
    const open = html.indexOf('<section', i);
    const close = html.indexOf('</section>', i);
    if (close === -1) throw new Error('Unclosed section');
    if (open !== -1 && open < close) {
      depth += 1;
      i = open + 8;
    } else {
      depth -= 1;
      i = close + '</section>'.length;
      if (depth === 0) return html.slice(start, i);
    }
  }
  throw new Error('Unclosed section');
}

function splitMain(mainInner) {
  const parts = [];
  let i = 0;
  while (i < mainInner.length) {
    const next = mainInner.indexOf('<section', i);
    if (next === -1) {
      parts.push(mainInner.slice(i));
      break;
    }
    if (next > i) parts.push(mainInner.slice(i, next));
    const section = extractSection(mainInner, next);
    parts.push(section);
    i = next + section.length;
  }
  return parts;
}

function isHero(section) {
  const head = section.slice(0, 700);
  return /data-svc-hero/.test(head) || /class="[^"]*\blm-hero\b/.test(head) || /class="[^"]*\bbweb-hero\b/.test(head);
}

function addClasses(section, classes) {
  return section.replace(/<section\b([^>]*)>/, (m, attrs) => {
    if (/class="/.test(attrs)) {
      attrs = attrs.replace(/class="([^"]*)"/, (full, cls) => {
        const set = new Set(cls.split(/\s+/).filter(Boolean));
        ['gv-band--image', 'gv-band--solid', 'gv-solid--white', 'gv-solid--mist', 'gv-solid--navy', 'gv-hero', 'wds-keep'].forEach((c) => set.delete(c));
        classes.forEach((c) => set.add(c));
        return `class="${[...set].join(' ')}"`;
      });
    } else {
      attrs += ` class="${classes.join(' ')}"`;
    }
    return `<section${attrs}>`;
  });
}

function tuneParallax(section) {
  return section.replace(/<section\b([^>]*)>/, (m, attrs) => {
    if (!/data-svc-parallax-section/.test(attrs)) attrs += ' data-svc-parallax-section';
    attrs = attrs.replace(/\sdata-svc-parallax-speed="[^"]*"/g, '');
    attrs = attrs.replace(/\sdata-parallax-scale="[^"]*"/g, '');
    attrs += ' data-svc-parallax-speed="0.18" data-parallax-scale="1.05"';
    return `<section${attrs}>`;
  });
}

function applyImage(section, photo, alt) {
  let next = tuneParallax(addClasses(section, ['gv-band--image', 'guudle-parallax-section']));
  const generic = /aria-label="Section background"/.test(next);
  const hasBg = /background-image:\s*url\(/.test(next);
  if (hasBg && !generic) return next;
  const url = `../../assets/images/solutions/${photo}`;
  if (generic) {
    next = next.replace(/background-image:\s*url\((['"]?)[^)'"]+\1\)/, `background-image:url('${url}')`);
    next = next.replace(/aria-label="Section background"/, `aria-label="${alt}"`);
    return next;
  }
  const layer = `\n<div class="gv-parallax__bg guudle-parallax-layer" style="background-image:url('${url}')" data-parallax-bg role="img" aria-label="${alt}"></div>\n<div class="gv-parallax__overlay" aria-hidden="true"></div>\n`;
  return next.replace(/<section\b[^>]*>/, (open) => open + layer);
}

function applySolid(section, mist) {
  return addClasses(section, ['gv-band--solid', mist ? 'gv-solid--mist' : 'gv-solid--white']);
}

function preserveBlock(section) {
  return /class="[^"]*\bhome-ecom\b/.test(section.slice(0, 400));
}

function stripInjected(section) {
  return section.replace(/<div class="gv-parallax__bg guudle-parallax-layer" style="background-image:url\('\.\.\/\.\.\/assets\/images\/solutions\/[^']+'\)" data-parallax-bg role="img" aria-label="[^"]*"><\/div>\s*<div class="gv-parallax__overlay" aria-hidden="true"><\/div>\s*/g, '');
}

function bandRole(section) {
  const head = section.slice(0, 700);
  if (isHero(section)) return 'hero';
  if (preserveBlock(section)) return 'keep';
  if (/id="(cma-intro|cma-enterprise-parallax|cma-value|cma-process|cma-why-us|cma-cta|bweb-work|bweb-process)"/.test(head)) return 'image';
  if (/class="[^"]*\b(ent-parallax|bweb-cta)\b/.test(head)) return 'image';
  if (/id="(services|technologies|industries)"/.test(head)) return 'image';
  if (/id="(cma-why|cma-services|cma-features|cma-deep-dive|cma-testimonials|cma-faq|bweb-faq|faq|svc-contact|svc-process-hub|bweb-features|bweb-services|about|approach|benefits|start)"/.test(head)) return 'solid';
  if (/class="[^"]*\bsvc-related\b/.test(head)) return 'solid';
  return 'auto';
}

function decorateSections(mainInner, file) {
  const pool = POOLS[file];
  let imageSlot = 0;
  let mist = false;
  let prevImage = false;
  return splitMain(mainInner).map((part) => {
    if (!part.startsWith('<section')) return part;
    const section = stripInjected(part);
    const role = bandRole(section);
    if (role === 'hero') {
      prevImage = false;
      return addClasses(section, ['gv-hero']);
    }
    if (role === 'keep') {
      prevImage = false;
      return addClasses(section, ['wds-keep']);
    }
    const useImage = role === 'image' || (role === 'auto' && !prevImage);
    if (!useImage) {
      prevImage = false;
      const solid = applySolid(section, mist);
      mist = !mist;
      return solid;
    }
    prevImage = true;
    const [photo, alt] = pool[imageSlot % pool.length];
    imageSlot += 1;
    return applyImage(section, photo, alt);
  }).join('');
}

function reorganizeBoilerplate(html) {
  let saved = '';
  html = html.replace(/<p class="cma-glow-card__desc">([\s\S]*?)<\/p>/g, (full, inner) => {
    const match = inner.match(/^([\s\S]*?)(\sOur [\s\S]*?engineers implement proven frameworks[\s\S]*?goals\.)$/);
    if (!match || !match[1].trim()) return full;
    if (!saved) saved = match[2].trim();
    return `<p class="cma-glow-card__desc">${match[1].trim()}</p>`;
  });
  if (saved && !html.includes('engineers implement proven frameworks')) {
    const inserted = html.replace(
      /(<section id="cma-services"[\s\S]*?<p class="cma-lead">[\s\S]*?<\/p>)/,
      `$1\n        <p class="cma-lead wds-shared-note">${saved}</p>`
    );
    if (inserted === html) throw new Error('Could not place shared capability note');
    html = inserted;
  }
  return html;
}

function linkTag(href, label) {
  return `<a href="${href}" class="svc-related__link"><i class="fas fa-arrow-right" aria-hidden="true"></i>${label}</a>`;
}

function upgradeRelated(html, file) {
  const existing = [...html.matchAll(/<a href="([^"]+)" class="svc-related__link">([\s\S]*?)<\/a>/g)];
  const seen = new Set();
  const anchors = [];
  existing.forEach((match) => {
    const href = match[1].split('/').pop();
    if (!href || href === file || seen.has(href)) return;
    seen.add(href);
    anchors.push(match[0]);
  });
  (NEIGHBORS[file] || []).forEach((href) => {
    if (seen.has(href)) return;
    seen.add(href);
    anchors.push(linkTag(href, NAMES[href]));
  });
  const block = `<section class="svc-related gv-band--solid gv-solid--white py-12 bg-white border-t border-slate-100" aria-label="Related services">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <p class="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Related Services</p>
      <div class="flex flex-wrap gap-3">${anchors.join('')}</div>
    </div>
  </section>`;
  if (html.includes('class="svc-related')) {
    return html.replace(/<section class="svc-related[\s\S]*?<\/section>/, block);
  }
  return html.replace('</main>', `${block}\n  </main>`);
}

function transform(file, html) {
  const heroBefore = heroOf(html);
  if (!heroBefore) throw new Error(`${file}: hero missing`);
  const h1Before = (heroBefore.match(/<h1\b[\s\S]*?<\/h1>/) || [''])[0];

  const mainMatch = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/);
  if (!mainMatch) throw new Error(`${file}: main missing`);
  const main = mainMatch[0];
  const openEnd = main.indexOf('>') + 1;
  const closeAt = main.lastIndexOf('</main>');
  const inner = main.slice(openEnd, closeAt);
  const rebuiltInner = decorateSections(inner, file);
  let next = html.replace(main, main.slice(0, openEnd) + rebuiltInner + main.slice(closeAt));

  next = reorganizeBoilerplate(next);
  next = next.replace(/Services Services/g, 'Services');
  next = next.replace(/services services/g, 'services');
  next = upgradeRelated(next, file);
  next = next.replace(/(<script src="\.\.\/\.\.\/assets\/js\/parallax-unified\.js"><\/script>\s*){2,}/g, '$1');

  if (!next.includes('id="webdev-collection-css"')) {
    next = next.replace('</head>', '  <link rel="stylesheet" href="../../assets/css/webdev-collection.css" id="webdev-collection-css">\n</head>');
  }

  next = next.replace(/<body\b([^>]*)>/, (full, attrs) => {
    if (!/wds-collection/.test(attrs)) {
      attrs = /class="/.test(attrs)
        ? attrs.replace(/class="/, 'class="wds-collection ')
        : `${attrs} class="wds-collection"`;
    }
    if (!/data-wds-managed/.test(attrs)) attrs += ' data-wds-managed="1"';
    return `<body${attrs}>`;
  });

  const heroAfter = heroOf(next);
  const h1After = (heroAfter.match(/<h1\b[\s\S]*?<\/h1>/) || [''])[0];
  if (h1Before !== h1After) throw new Error(`${file}: hero heading changed`);
  const ctaBefore = [...heroBefore.matchAll(/<a\b[^>]*href="[^"]+"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
  const ctaAfter = [...heroAfter.matchAll(/<a\b[^>]*href="[^"]+"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
  if (ctaBefore.join('\n') !== ctaAfter.join('\n')) throw new Error(`${file}: hero CTAs changed`);

  if ((next.match(/<h1\b/g) || []).length !== 1) throw new Error(`${file}: expected one h1`);
  if (!next.includes('rel="canonical"')) throw new Error(`${file}: canonical missing`);
  if (!next.includes('id="header-placeholder"') || !next.includes('id="footer-placeholder"')) {
    throw new Error(`${file}: header or footer placeholder missing`);
  }
  return next;
}

const report = [];
for (const file of FILES) {
  const full = path.join(dir, file);
  const before = fs.readFileSync(full, 'utf8');
  const after = transform(file, before);
  fs.writeFileSync(full, after);
  const h1 = (after.match(/<h1\b[\s\S]*?<\/h1>/) || [''])[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const bands = (after.match(/gv-band--image/g) || []).length;
  const solids = (after.match(/gv-band--solid/g) || []).length;
  report.push({ file, h1, bands, solids, bytes: after.length });
  console.log(`${file} | images ${bands} | solids ${solids} | ${h1}`);
}

fs.writeFileSync(path.join(root, 'tools', 'webdev-collection-report.json'), JSON.stringify(report, null, 2));
