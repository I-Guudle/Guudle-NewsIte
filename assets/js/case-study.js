/**
 * Case study detail renderer — enterprise consulting structure
 */
(function () {
  'use strict';

  const data = window.GuudleWork;
  const root = document.getElementById('csd-root');
  if (!data || !root) return;

  const id = document.body.getAttribute('data-case-id');
  const project = data.PROJECTS.find((p) => p.id === id);

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function thumb(p) {
    return p.thumbnail || p.fallback || '';
  }

  function projectHref(p) {
    if (p && p.showcasePath) return `../${p.showcasePath}`;
    return `${p.id}.html`;
  }

  function displayStack(p) {
    const skip = /placeholder|google fonts|font awesome|^seo$/i;
    const mapped = {
      HTML: 'HTML5',
      CSS: 'CSS3',
      'Tailwind CSS': 'CSS3',
      'REST API': 'REST APIs',
      'Cloud Platforms': 'Cloud Infrastructure',
    };
    const items = [];
    (p.stack || []).forEach((raw) => {
      if (!raw || skip.test(raw)) return;
      const next = mapped[raw] || raw;
      if (!items.includes(next)) items.push(next);
    });
    if (!p.provenance && p.url) {
      ['HTML5', 'CSS3', 'JavaScript'].forEach((tech) => {
        if (!items.includes(tech)) items.unshift(tech);
      });
    }
    return items;
  }

  function relatedServices(p) {
    const cats = p.categories || [];
    const links = [];
    const add = (name, href) => {
      if (!links.some((item) => item.href === href)) links.push({ name, href });
    };
    if (cats.includes('mobile')) add('Mobile App Development', '../services/mobile-app.html');
    if (cats.includes('ecommerce')) add('E-Commerce Development', '../services/ecommerce.html');
    if (cats.includes('saas')) add('SaaS Solutions', '../services/saas-platforms.html');
    if (cats.includes('healthcare') || p.industryId === 'healthcare') add('Healthcare Management', '../services/healthcare-platforms.html');
    if (cats.includes('logistics') || cats.includes('transportation')) add('Logistics Management', '../services/delivery-platforms.html');
    if (cats.includes('finance') || p.industryId === 'finance') add('Financial Management', '../services/fintech-platforms.html');
    if (cats.includes('government') || p.industryId === 'government') add('Government Portals', '../industries/government.html');
    if (cats.includes('enterprise')) add('Software Development', '../services/custom-software-development.html');
    add('Web Development', '../services/website-development.html');
    add('UI/UX & Product Design', '../services/ui-ux-design.html');
    return links.slice(0, 3);
  }

  if (!project) {
    root.innerHTML = `
      <section class="cpox-section cpox-section--white">
        <div class="max-w-3xl mx-auto px-4 text-center">
          <h1 class="cpox-title font-display">Case study not found</h1>
          <p class="cpox-lead">This project is not in the current Our Work collection.</p>
          <a class="cpox-cta__btn cpox-cta__btn--primary" href="../our-work.html">Back to Our Work</a>
        </div>
      </section>`;
    return;
  }

  const p = project;
  const isProduct = p.provenance === 'product';
  const clientLabel = isProduct ? 'Internal product / demonstration' : p.client;
  const related = data.PROJECTS.filter((x) => x.listed !== false && x.id !== p.id && (
    x.industryId === p.industryId || (x.categories || []).some((c) => (p.categories || []).includes(c))
  )).slice(0, 3);

  const live = p.url
    ? `<a href="${esc(p.url)}" class="ow-btn ow-btn--ghost" target="_blank" rel="noopener noreferrer">Visit Website <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
    : '';
  const demo = p.demo
    ? `<a href="${esc(p.demo)}" class="ow-btn ow-btn--primary">Open the delivery app</a>`
    : '';

  const approach = p.approach
    ? esc(p.approach)
    : `We analysed the ${esc(p.industry).toLowerCase()} context around ${esc(p.projectType).toLowerCase()}—who needed to act, which processes were slowing them down, and what a durable digital response would require. Architecture, experience, and delivery were then aligned so the solution could be built in stages without losing the original business problem.`;

  const experience = p.experience
    ? esc(p.experience)
    : `People use this solution through ${esc(p.projectType).toLowerCase()} flows designed around everyday work: ${(p.features || []).slice(0, 3).map(esc).join(', ') || 'clear tasks, visible status, and a path to complete the job'}. The interface is intended to support those tasks rather than showcase technology for its own sake.`;

  const purpose = p.purpose
    ? `<section class="cpox-section cpox-section--white" aria-labelledby="csd-purpose-heading">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Purpose</span></div>
          <h2 id="csd-purpose-heading" class="cpox-title font-display">Business purpose</h2>
        </header>
        <p class="cpox-lead">${esc(p.purpose)}</p>
      </div>
    </section>`
    : '';

  const stackItems = displayStack(p);
  const serviceLinks = relatedServices(p);
  const desktopVisual = p.desktopShot || thumb(p);
  const mobileVisual = p.mobileShot || thumb(p);
  const devices = `<section class="cpox-section cpox-section--gray" aria-labelledby="csd-devices-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Responsive experience</span></div>
          <h2 id="csd-devices-heading" class="cpox-title font-display">Desktop, laptop, tablet, and mobile</h2>
        </header>
        <div class="csd-devices csd-devices--four">
          <figure class="csd-devices__desktop"><img src="${esc(desktopVisual)}" alt="${esc(p.title)} desktop experience" width="1440" height="900" loading="eager" decoding="async" data-fallback="${esc(p.fallback || '')}"><figcaption>Desktop</figcaption></figure>
          <figure class="csd-devices__laptop"><img src="${esc(desktopVisual)}" alt="${esc(p.title)} laptop experience" width="1280" height="800" loading="lazy" decoding="async" data-fallback="${esc(p.fallback || '')}"><figcaption>Laptop</figcaption></figure>
          <figure class="csd-devices__tablet"><img src="${esc(desktopVisual)}" alt="${esc(p.title)} tablet experience" width="834" height="1112" loading="lazy" decoding="async" data-fallback="${esc(p.fallback || '')}"><figcaption>Tablet</figcaption></figure>
          <figure class="csd-devices__mobile"><img src="${esc(mobileVisual)}" alt="${esc(p.title)} mobile experience" width="390" height="844" loading="lazy" decoding="async" data-fallback="${esc(p.fallback || '')}"><figcaption>Mobile</figcaption></figure>
        </div>
      </div>
    </section>`;

  root.innerHTML = `
    <section class="csd-hero" aria-labelledby="csd-title">
      <img src="${thumb(p)}" alt="${esc(p.title)} project visual" width="1600" height="900" fetchpriority="high" data-fallback="${esc(p.fallback || '')}">
      <div class="csd-hero__veil" aria-hidden="true"></div>
      <div class="csd-hero__inner">
        <nav class="text-sm text-white/70 mb-6 flex flex-wrap" aria-label="Breadcrumb">
          <a href="../../index.html" class="hover:text-white">Home</a><span class="mx-2 opacity-50">/</span>
          <a href="../our-work.html" class="hover:text-white">Portfolio</a><span class="mx-2 opacity-50">/</span>
          <span class="text-white font-semibold">${esc(p.title)}</span>
        </nav>
        <div class="csd-pills">
          <span class="csd-pill">${esc(p.industry)}</span>
          <span class="csd-pill">${esc(p.categoryLabel)}</span>
          <span class="csd-pill">${esc(p.projectType)}</span>
          ${isProduct ? '<span class="csd-pill">Internal product</span>' : ''}
        </div>
        <h1 id="csd-title" class="font-display">${esc(p.title)}</h1>
        <p>${esc(p.overview)}</p>
        ${(demo || live) ? `<div class="csd-hero__actions">${demo}${live}</div>` : ''}
      </div>
    </section>

    <section class="cpox-section cpox-section--white" aria-labelledby="csd-overview-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="csd-overview-heading" class="sr-only">Overview</h2>
        <dl class="csd-overview">
          <article><dt>Client / Project</dt><dd>${esc(clientLabel)}</dd></article>
          <article><dt>Live website</dt><dd>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : 'Internal product'}</dd></article>
          <article><dt>Services</dt><dd>${esc((p.services || []).join(' · '))}</dd></article>
          <article><dt>Technology</dt><dd>${esc(stackItems.join(' · '))}${p.stackNote && p.provenance !== 'product' ? `<span class="csd-notes">${esc(p.stackNote)}</span>` : ''}</dd></article>
          <article><dt>Project Type</dt><dd>${esc(p.projectType)}</dd></article>
        </dl>
      </div>
    </section>

    ${purpose}
    ${devices}

    <section class="cpox-section cpox-section--gray">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="csd-split">
          <div>
            <h2>Business Challenge</h2>
            <p>${esc(p.challenge)}</p>
          </div>
          <div>
            <h2>Our Approach</h2>
            <p>${approach}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cpox-section cpox-section--white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="csd-split">
          <div>
            <h2>Solution</h2>
            <p>${esc(p.solution)}</p>
          </div>
          <div>
            <h2>Experience</h2>
            <p>${experience}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cpox-section cpox-section--gray" aria-labelledby="csd-features-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Capabilities</span></div>
          <h2 id="csd-features-heading" class="cpox-title font-display">What was delivered</h2>
        </header>
        <ul class="csd-features">
          ${(p.features || []).map((f) => `<li><i class="fas fa-check" aria-hidden="true"></i><span>${esc(f)}</span></li>`).join('')}
        </ul>
      </div>
    </section>

    <section class="cpox-section cpox-section--white" aria-labelledby="csd-tech-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Architecture</span></div>
          <h2 id="csd-tech-heading" class="cpox-title font-display">Technology</h2>
        </header>
        <p class="cpox-lead">${p.provenance === 'product' ? 'These items match the described functionality of this demonstration platform. They are not a claim that every Guudle technology was used on every completed project.' : 'Technologies listed here are limited to items confirmed from the live public website or previously recorded delivery notes.'}</p>
        <div class="ow-meta" aria-label="Technology stack">
          ${stackItems.map((t) => `<span class="ow-chip">${esc(t)}</span>`).join('')}
        </div>
        ${p.stackNote && p.provenance !== 'product' ? `<p class="csd-notes">${esc(p.stackNote)}</p>` : ''}
      </div>
    </section>

    <section class="cpox-section cpox-section--gray" aria-labelledby="csd-gallery-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Visuals</span></div>
          <h2 id="csd-gallery-heading" class="cpox-title font-display">Project interfaces</h2>
        </header>
        <div class="csd-gallery">
          ${(p.gallery || []).map((g, i) => `
            <figure>
              <img src="${esc(g.src)}" alt="${esc(g.alt)}" width="1400" height="900" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" data-fallback="${esc(p.fallback || '')}">
            </figure>`).join('')}
        </div>
      </div>
    </section>

    <section class="cpox-section cpox-section--white" aria-labelledby="csd-outcome-heading">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Result</span></div>
          <h2 id="csd-outcome-heading" class="cpox-title font-display">Outcome</h2>
        </header>
        <p class="cpox-lead">${esc(p.outcome)}</p>
        ${p.notes ? `<p class="csd-notes">${esc(p.notes)}</p>` : ''}
      </div>
    </section>

    ${related.length ? `
    <section class="cpox-section cpox-section--gray" aria-labelledby="csd-related-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">More work</span></div>
          <h2 id="csd-related-heading" class="cpox-title font-display">Related case studies</h2>
        </header>
        <div class="csd-related">
          ${related.map((r) => `
            <article class="ow-card">
              <a class="ow-card__media" href="${esc(projectHref(r))}" aria-label="${esc(r.title)} project page">
                <img src="${thumb(r)}" alt="${esc(r.title)} project thumbnail" width="800" height="500" loading="lazy" decoding="async" data-fallback="${esc(r.fallback || '')}">
              </a>
              <div class="ow-card__body">
                <p class="ow-kicker">${esc(r.industry)}</p>
                <h3>${esc(r.title)}</h3>
                <a class="ow-link" href="${esc(projectHref(r))}">View Project <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <section class="cpox-section cpox-section--white" aria-labelledby="csd-services-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cpox-head">
          <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Related services</span></div>
          <h2 id="csd-services-heading" class="cpox-title font-display">Services that support this project</h2>
        </header>
        <div class="csd-related">
          ${serviceLinks.map((item) => `
            <article class="ow-card">
              <div class="ow-card__body">
                <h3>${esc(item.name)}</h3>
                <a class="ow-link" href="${esc(item.href)}">View service <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </section>

    <section class="ow-cta" aria-labelledby="csd-cta-heading">
      <h2 id="csd-cta-heading" class="font-display">Ready to Build Your Digital Platform?</h2>
      <p>Guudle IT Solutions can design, develop and implement tailored software solutions around your operations, users, and delivery goals.</p>
      <div class="ow-cta__actions">
        <a href="../contact.html#contact-inquiry" class="ow-btn ow-btn--primary">Start Your Project <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
        ${live}
      </div>
    </section>
  `;

  root.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', function onErr() {
      img.removeEventListener('error', onErr);
      if (img.dataset.fallback && img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
    });
  });
})();
