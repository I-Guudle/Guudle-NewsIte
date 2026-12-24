import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'pages', 'services');
const files = [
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

const issues = [];
for (const file of files) {
  const html = fs.readFileSync(path.join(dir, file), 'utf8');
  const open = (html.match(/<section\b/g) || []).length;
  const close = (html.match(/<\/section>/g) || []).length;
  const h1 = (html.match(/<h1\b/g) || []).length;
  const dup = (html.match(/parallax-unified\.js/g) || []).length;
  const relatedBlock = html.split('aria-label="Related services"')[1] || '';
  const self = relatedBlock.includes(`href="${file}"`);
  const boiler = (html.match(/engineers implement proven frameworks/g) || []).length;
  const related = (html.match(/class="svc-related__link"/g) || []).length;
  const hrefs = [...html.matchAll(/href="([^"]+\.html)"/g)].map((m) => m[1]);
  const missing = [];
  for (const href of hrefs) {
    if (href.startsWith('http') || href.startsWith('#')) continue;
    const target = path.normalize(path.join(dir, href));
    if (!target.startsWith(root)) continue;
    if (!fs.existsSync(target)) missing.push(href);
  }
  if (open !== close) issues.push(`${file} section mismatch ${open}/${close}`);
  if (h1 !== 1) issues.push(`${file} h1 ${h1}`);
  if (dup > 1) issues.push(`${file} parallax scripts ${dup}`);
  if (!html.includes('rel="canonical"')) issues.push(`${file} no canonical`);
  if (!html.includes('webdev-collection.css')) issues.push(`${file} no css`);
  if (!html.includes('data-wds-managed="1"')) issues.push(`${file} no managed`);
  if (self) issues.push(`${file} self related link`);
  if (/Services Services|services services/.test(html)) issues.push(`${file} double services`);
  if (related < 4) issues.push(`${file} related ${related}`);
  if (!html.includes('id="header-placeholder"') || !html.includes('id="footer-placeholder"')) issues.push(`${file} chrome`);
  if (missing.length) issues.push(`${file} missing links: ${[...new Set(missing)].join(', ')}`);
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
  console.log(`${file} | sections ${open} | related ${related} | boiler ${boiler} | ${title}`);
}

if (issues.length) {
  console.log('\nISSUES');
  issues.forEach((item) => console.log('- ' + item));
  process.exit(1);
}
console.log('\nNO STRUCTURAL ISSUES');
