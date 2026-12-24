import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slugs = [
  'logistics-management-system',
  'healthcare-management-platform',
  'financial-management-system',
  'government-civic-services-portal',
  'enterprise-erp-platform',
  'saas-analytics-platform',
  'saas-booking-platform',
  'saas-customer-portal',
  'saas-business-management-platform',
  'guudle-taxi',
];

const outDir = path.join(root, 'assets', 'images', 'portfolio', '_capture');
fs.mkdirSync(outDir, { recursive: true });

for (const slug of slugs) {
  const html = fs.readFileSync(path.join(root, 'pages', 'portfolio', `${slug}.html`), 'utf8');
  const match = html.match(/<div class="pf-stage">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/);
  const taxi = slug === 'guudle-taxi';
  const visual = taxi
    ? html.match(/<div class="pf-stage" style="margin-top:1.4rem">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/)?.[1]
    : match?.[1];
  if (!visual) {
    console.error('No visual for', slug);
    continue;
  }
  const page = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <link rel="stylesheet" href="../../../css/portfolio-dashboards.css">
    <style>body{margin:0;background:#111} .wrap{padding:16px}</style>
    </head><body><div class="wrap">${visual}</div></body></html>`;
  fs.writeFileSync(path.join(outDir, `${slug}.html`), page);
}
console.log('Wrote capture pages');
