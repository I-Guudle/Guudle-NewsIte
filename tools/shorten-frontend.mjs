import fs from 'fs';

const file = 'pages/services/frontend-development.html';
const html = fs.readFileSync(file, 'utf8');
const marker = '</section>\n    <nav class="slp-sticky-nav"';
const start = html.indexOf(marker);
const mainEnd = html.indexOf('  </main>');
if (start < 0 || mainEnd < 0) throw new Error('markers missing');

const body = `
    <nav class="slp-sticky-nav" data-svc-sticky-nav aria-label="Page sections">
      <div class="slp-sticky-nav__inner">
        <a href="#cma-intro" class="slp-sticky-nav__link" data-svc-nav-link>Overview</a>
        <a href="#cma-services" class="slp-sticky-nav__link" data-svc-nav-link>Services</a>
        <a href="#cma-features" class="slp-sticky-nav__link" data-svc-nav-link>Technologies</a>
        <a href="#cma-process" class="slp-sticky-nav__link" data-svc-nav-link>Process</a>
        <a href="#cma-faq" class="slp-sticky-nav__link" data-svc-nav-link>FAQ</a>
        <a href="#svc-contact" class="slp-sticky-nav__link" data-svc-nav-link>Contact</a>
      </div>
    </nav>

    <section id="cma-intro" class="cma-parallax guudle-parallax-section gv-band--image" data-svc-parallax-section data-svc-parallax-speed="0.18" data-parallax-scale="1.05" aria-labelledby="cma-intro-heading">
      <div class="cma-parallax__bg guudle-parallax-layer slp-parallax__bg" style="background-image:url('../../assets/images/solutions/mobile.jpg')" role="img" aria-label="Responsive interface design on multiple screens"></div>
      <div class="cma-parallax__overlay" aria-hidden="true"></div>
      <div class="cma-parallax__content py-16 sm:py-20">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <header class="cma-section-head" data-aos="fade-up">
            <span class="cma-badge mb-4"><i class="fas fa-code" aria-hidden="true"></i> UI Engineering</span>
            <h2 id="cma-intro-heading" class="cma-title">Interfaces users love to use</h2>
            <p class="cma-lead">Component-driven frontends with a design system, clear state, and a performance budget — fast, accessible, and straightforward to maintain.</p>
          </header>
        </div>
      </div>
    </section>

    <section id="cma-services" class="py-16 sm:py-20 gv-band--solid gv-solid--white" aria-labelledby="cma-services-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cma-section-head" data-aos="fade-up">
          <h2 id="cma-services-heading" class="cma-title">What we build</h2>
          <p class="cma-lead">Six frontend capabilities, delivered by one team.</p>
        </header>
        <div class="cma-glow-grid cma-glow-grid--2 lg:grid-cols-3 gap-6">
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-layer-group" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Modern frameworks</h3><p class="cma-glow-card__desc">React, Vue, Angular, and Next.js.</p></article>
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-swatchbook" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Design systems</h3><p class="cma-glow-card__desc">Reusable component libraries.</p></article>
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-gauge-high" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Performance</h3><p class="cma-glow-card__desc">Code splitting and lazy loading.</p></article>
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-universal-access" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Accessibility</h3><p class="cma-glow-card__desc">Inclusive, keyboard-navigable UIs.</p></article>
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-mobile-screen" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Responsive design</h3><p class="cma-glow-card__desc">Mobile-first adaptive layouts.</p></article>
          <article class="cma-glow-card"><span class="cma-glow-card__icon"><i class="fas fa-vial" aria-hidden="true"></i></span><h3 class="cma-glow-card__title">Testing</h3><p class="cma-glow-card__desc">Unit, integration, and end-to-end coverage.</p></article>
        </div>
      </div>
    </section>

    <section id="cma-features" class="py-16 sm:py-20 gv-band--solid gv-solid--mist" aria-labelledby="cma-features-heading">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cma-section-head" data-aos="fade-up">
          <h2 id="cma-features-heading" class="cma-title">Technologies</h2>
          <p class="cma-lead">Chosen for the product, the team, and how the interface needs to rank and scale.</p>
        </header>
        <ul class="cma-check-grid">
          <li class="cma-check-item"><i class="fas fa-circle-check" aria-hidden="true"></i> React</li>
          <li class="cma-check-item"><i class="fas fa-circle-check" aria-hidden="true"></i> Vue</li>
          <li class="cma-check-item"><i class="fas fa-circle-check" aria-hidden="true"></i> Angular</li>
          <li class="cma-check-item"><i class="fas fa-circle-check" aria-hidden="true"></i> Next.js</li>
          <li class="cma-check-item"><i class="fas fa-circle-check" aria-hidden="true"></i> TypeScript</li>
        </ul>
      </div>
    </section>

    <section id="cma-process" class="cma-parallax guudle-parallax-section gv-band--image" data-svc-parallax-section data-svc-parallax-speed="0.18" data-parallax-scale="1.05" aria-labelledby="cma-process-heading">
      <div class="cma-parallax__bg guudle-parallax-layer slp-parallax__bg" style="background-image:url('../../assets/images/solutions/workspace.jpg')" role="img" aria-label="Frontend layout being built in the browser"></div>
      <div class="cma-parallax__overlay" aria-hidden="true"></div>
      <div class="cma-parallax__content py-16 sm:py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header class="cma-section-head" data-aos="fade-up">
            <h2 id="cma-process-heading" class="cma-title">How we deliver</h2>
            <p class="cma-lead">Four steps, with a working demo at each stage.</p>
          </header>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <article class="cma-glow-card"><h3 class="cma-glow-card__title">01 Discovery</h3><p class="cma-glow-card__desc">Goals, constraints, and success metrics before code.</p></article>
            <article class="cma-glow-card"><h3 class="cma-glow-card__title">02 Design</h3><p class="cma-glow-card__desc">Figma flows turned into a documented component system.</p></article>
            <article class="cma-glow-card"><h3 class="cma-glow-card__title">03 Build</h3><p class="cma-glow-card__desc">Short sprints with a demo you can click through.</p></article>
            <article class="cma-glow-card"><h3 class="cma-glow-card__title">04 Test</h3><p class="cma-glow-card__desc">Accessibility, performance, and browser checks before release.</p></article>
          </div>
        </div>
      </div>
    </section>

    <section id="cma-faq" class="py-16 sm:py-20 gv-band--solid gv-solid--white" aria-labelledby="cma-faq-heading">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <header class="cma-section-head">
          <h2 id="cma-faq-heading" class="cma-title">FAQ</h2>
        </header>
        <div class="slp-faq-item">
          <button type="button" class="slp-faq-trigger" aria-expanded="false">Which framework do you recommend? <i class="fas fa-chevron-down" aria-hidden="true"></i></button>
          <div class="slp-faq-panel"><div class="slp-faq-panel__inner">Based on team skills, scale, and SEO requirements — we advise during discovery.</div></div>
        </div>
        <div class="slp-faq-item">
          <button type="button" class="slp-faq-trigger" aria-expanded="false">Do you work from Figma designs? <i class="fas fa-chevron-down" aria-hidden="true"></i></button>
          <div class="slp-faq-panel"><div class="slp-faq-panel__inner">Yes — pixel-perfect implementation with design system documentation.</div></div>
        </div>
        <div class="slp-faq-item">
          <button type="button" class="slp-faq-trigger" aria-expanded="false">How do you ensure performance? <i class="fas fa-chevron-down" aria-hidden="true"></i></button>
          <div class="slp-faq-panel"><div class="slp-faq-panel__inner">Lighthouse audits, bundle analysis, and performance budgets in CI.</div></div>
        </div>
      </div>
    </section>

    <section id="cma-cta" class="cma-parallax guudle-parallax-section gv-band--image" data-svc-parallax-section data-svc-parallax-speed="0.18" data-parallax-scale="1.05" aria-labelledby="cma-cta-heading">
      <div class="cma-parallax__bg guudle-parallax-layer slp-parallax__bg" style="background-image:url('../../assets/images/solutions/agency.jpg')" role="img" aria-label="Modern web interface design review"></div>
      <div class="cma-parallax__overlay" aria-hidden="true"></div>
      <div class="cma-parallax__content py-16 sm:py-20">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 text-center cma-cta-band">
          <h2 id="cma-cta-heading">Build your frontend</h2>
          <p>Tell us about the interface. We reply within one business day.</p>
          <div class="flex flex-wrap justify-center gap-3 mt-6">
            <a href="../contact.html" class="cma-btn-primary">Get Started Today <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
            <a href="#svc-contact" class="cma-btn-outline"><i class="fas fa-calendar-check" aria-hidden="true"></i> Book Free Consultation</a>
          </div>
        </div>
      </div>
    </section>

    <section id="svc-contact" class="cpox-section cpox-section--gray cpox-contact py-16 gv-band--solid gv-solid--mist">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="cpox-contact-grid">
          <div class="cpox-contact-aside">
            <div class="cpox-label"><span class="cpox-label__line" aria-hidden="true"></span><span class="cpox-label__text">Contact</span></div>
            <h2 class="cpox-title font-display">Start your <span class="cpox-accent">frontend</span> project</h2>
            <p class="cpox-lead">Share the screens, the stack, and the deadline.</p>
            <ul class="cpox-contact-list">
              <li><i class="fas fa-envelope" aria-hidden="true"></i> hello@guudle.com</li>
              <li><i class="fas fa-phone" aria-hidden="true"></i> <a href="tel:+447908727559">07908 727559</a></li>
              <li><i class="fas fa-clock" aria-hidden="true"></i> Response within 24 hours</li>
            </ul>
          </div>
          <form id="svc-contact-form" class="cpox-contact-form" novalidate>
            <div data-slp-field>
              <label for="svc-name">Full Name <span class="text-red-500">*</span></label>
              <input type="text" id="svc-name" name="name" class="slp-form-input" required placeholder="Your full name" autocomplete="name">
              <span class="slp-form-error" role="alert"></span>
            </div>
            <div data-slp-field>
              <label for="svc-email">Work Email <span class="text-red-500">*</span></label>
              <input type="email" id="svc-email" name="email" class="slp-form-input" required placeholder="you@company.com" autocomplete="email">
              <span class="slp-form-error" role="alert"></span>
            </div>
            <div data-slp-field>
              <label for="svc-message">Project Details <span class="text-red-500">*</span></label>
              <textarea id="svc-message" name="message" rows="4" class="slp-form-input resize-y" required placeholder="Which screens and frameworks are in scope?"></textarea>
              <span class="slp-form-error" role="alert"></span>
            </div>
            <button type="submit" class="cpox-cta__btn cpox-cta__btn--primary cpox-cta__btn--full">Submit Inquiry <i class="fas fa-paper-plane" aria-hidden="true"></i></button>
          </form>
        </div>
      </div>
    </section>

    <section class="svc-related gv-band--solid gv-solid--white py-12 bg-white border-t border-slate-100" aria-label="Related services">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Related Services</p>
        <div class="flex flex-wrap gap-3">
          <a href="ui-ux-design.html" class="svc-related__link"><i class="fas fa-arrow-right" aria-hidden="true"></i>UI/UX Design Services</a>
          <a href="backend-development.html" class="svc-related__link"><i class="fas fa-arrow-right" aria-hidden="true"></i>Backend Development</a>
          <a href="full-stack-development.html" class="svc-related__link"><i class="fas fa-arrow-right" aria-hidden="true"></i>Full-Stack Development</a>
          <a href="website-development.html" class="svc-related__link"><i class="fas fa-arrow-right" aria-hidden="true"></i>Web Development Services</a>
        </div>
      </div>
    </section>

`;

let next = html.slice(0, start + '</section>'.length) + '\n' + body + html.slice(mainEnd);
next = next.replace('  <script src="../../assets/js/dev-process.js"></script>\n', '');
next = next.replace('  <script src="../../assets/js/industries-tabs.js"></script>\n', '');
const h1 = (next.match(/<h1\b/g) || []).length;
if (h1 !== 1) throw new Error('h1 count ' + h1);
if (!next.includes('Pixel-Perfect Interfaces')) throw new Error('hero heading missing');
if (!next.includes('Get Started Today')) throw new Error('hero cta missing');
fs.writeFileSync(file, next);
console.log('ok', next.length);
