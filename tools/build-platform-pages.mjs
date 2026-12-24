import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
import { pages } from './platform-page-content.mjs';

function rel(fromFile, to) {
  const fromDir = path.posix.dirname(fromFile);
  let out = path.posix.relative(fromDir, to);
  if (!out.startsWith('.')) out = './' + out;
  return out;
}

function esc(value) {
  return String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function hero(page) {
  const buttons = page.ctas.map(([kind, href, label, icon]) => {
    const cls = kind === 'primary' ? 'hero-cta-primary magnetic' : 'hero-cta-secondary';
    const iconHtml = kind === 'primary'
      ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>'
      : (icon ? '<i class="fas fa-compass text-violet-500"></i> ' : '');
    const inner = kind === 'primary' ? `${esc(label)}\n                ${iconHtml}` : `${iconHtml}${esc(label)}`;
    return `              <a href="${esc(href)}" class="${cls} inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm">${inner}</a>`;
  }).join('\n');

  return `    <section class="saas-hero saas-hero--light hero-premium" aria-labelledby="hero-heading">
      <div class="hero-aurora hero-aurora-1" data-hero-parallax="0.1" aria-hidden="true"></div>
      <div class="hero-aurora hero-aurora-2" data-hero-parallax="0.14" aria-hidden="true"></div>
      <div class="hero-aurora hero-aurora-3" data-hero-parallax="0.08" aria-hidden="true"></div>
      <div class="hero-dot-grid" aria-hidden="true"></div>
      <div class="hero-beam" aria-hidden="true"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-[96px] relative z-10">
        <div class="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 xl:gap-16 items-center py-14 lg:py-20">

          <div class="max-w-xl">
            <div class="hero-enter hero-enter-d1 hero-badge mb-7">
              <span class="relative flex h-2 w-2"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-60"></span><span class="relative rounded-full h-2 w-2 bg-violet-500"></span></span>
              <span>Premium IT Solutions Partner</span>
              <span class="hero-badge__div" aria-hidden="true"></span>
              <span class="hero-badge__rating"><i class="fas fa-star"></i> Trusted delivery</span>
            </div>

            <h1 id="hero-heading" class="hero-enter hero-enter-d2 font-display hero-title text-[2.25rem] sm:text-4xl xl:text-[3.25rem] font-extrabold leading-[1.08] mb-5 text-slate-900">
              ${esc(page.heading)}
              <span class="block mt-2 hero-gradient-text">${esc(page.accent)}</span>
            </h1>

            <p class="hero-enter hero-enter-d3 text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-md">
              ${esc(page.lead)}
            </p>

            <div class="hero-enter hero-enter-d4 hero-cta-row flex flex-col sm:flex-row flex-wrap gap-3 mb-9">
${buttons}
            </div>

            <div class="hero-enter hero-enter-d5 hero-feature-row">
              <div class="hero-feature">
                <span class="hero-feature__icon"><i class="fas fa-layer-group"></i></span>
                <div>
                  <strong>End-to-end delivery</strong>
                  <small>Strategy → design → build</small>
                </div>
              </div>
              <div class="hero-feature">
                <span class="hero-feature__icon"><i class="fas fa-shield-halved"></i></span>
                <div>
                  <strong>Security-first</strong>
                  <small>Hardened, compliant builds</small>
                </div>
              </div>
              <div class="hero-feature">
                <span class="hero-feature__icon"><i class="fas fa-bolt"></i></span>
                <div>
                  <strong>Built to scale</strong>
                  <small>Cloud-native architecture</small>
                </div>
              </div>
            </div>
          </div>

          <div class="relative hero-enter hero-enter-d3 lg:ml-2" data-hero-parallax="0.05">
            <div class="hero-chip hero-chip--1" aria-hidden="true"><i class="fas fa-rocket"></i> Fast launch</div>
            <div class="hero-chip hero-chip--2" aria-hidden="true"><i class="fas fa-headset"></i> 24/7 support</div>
            <div class="max-w-md mx-auto lg:mx-0 w-full px-4 sm:px-0" data-aos="fade-left" data-aos-duration="1000">
              <div class="hero-contact-card">
                <div class="hero-contact-card__glow" aria-hidden="true"></div>
                <h3 class="hero-contact-card__title font-display">Get Your Free Consultation</h3>
                <p class="hero-contact-card__sub">Tell us about your project — no obligations.</p>
                <form class="hero-contact-form" id="hero-contact-form" data-guudle-contact data-require-service="true" novalidate>
                  <div class="guudle-hp" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden;">
                    <label>Company website<input type="text" name="website_url" tabindex="-1" autocomplete="off"></label>
                  </div>
                  <div class="hero-contact-field">
                    <input type="text" name="name" placeholder="Your Name" required class="hero-contact-input" autocomplete="name">
                  </div>
                  <div class="hero-contact-field">
                    <input type="email" name="email" placeholder="Your Email" required class="hero-contact-input" autocomplete="email">
                  </div>
                  <div class="hero-contact-field">
                    <input type="tel" name="phone" placeholder="Your Phone" class="hero-contact-input" autocomplete="tel">
                  </div>
                  <div class="hero-contact-field">
                    <select name="service" required class="hero-contact-input hero-contact-input--select">
                      <option value="">Select Service</option>
                      <option value="Custom Software Development">Custom Software Development</option>
                      <option value="Mobile App Development">Mobile App Development</option>
                      <option value="Web Development">Web Development</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Ecommerce Development">Ecommerce Development</option>
                      <option value="IT Consulting">IT Consulting</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div class="hero-contact-field">
                    <textarea name="message" rows="3" placeholder="Tell us about your project..." required class="hero-contact-input hero-contact-input--area"></textarea>
                  </div>
                  <button type="submit" class="hero-contact-submit">
                    Send Message <i class="fas fa-paper-plane" aria-hidden="true"></i>
                  </button>
                  <p class="hero-contact-note" data-guudle-status><i class="fas fa-clock" aria-hidden="true"></i> We'll get back to you within 24 hours</p>
                </form>
              </div>
            </div>
            <div class="hero-contact-aura" aria-hidden="true"></div>
          </div>
        </div>
      </div>

      <div class="hero-divider" aria-hidden="true">
        <span class="hero-divider__line"></span>
        <span class="hero-divider__gem"></span>
        <span class="hero-divider__line"></span>
      </div>
    </section>`;
}

function crumb(page) {
  const home = esc(page.paths.home);
  const overview = esc(page.paths.overview);
  const isOverview = page.file.endsWith('pages/saas/index.html');
  const tail = isOverview
    ? '<span aria-current="page">Business platform</span>'
    : `<a href="${overview}">Business platform</a><span aria-hidden="true">/</span><span aria-current="page">${esc(page.crumb)}</span>`;
  return `<nav class="plat-crumb" aria-label="Breadcrumb"><a href="${home}">Home</a><span aria-hidden="true">/</span>${tail}</nav>`;
}

function featureCards(items) {
  return items.map((item) => {
    const [title, second, third] = item;
    if (third) {
      return `          <a class="plat-card" href="${esc(second)}"><h3>${esc(title)}</h3><p>${esc(third)}</p></a>`;
    }
    return `          <article class="plat-card"><h3>${esc(title)}</h3><p>${esc(second)}</p></article>`;
  }).join('\n');
}

function relatedBlock(page) {
  const links = page.related.map(([title, href, text]) => `          <a href="${esc(href)}"><strong>${esc(title)}</strong><span>${esc(text)}</span></a>`).join('\n');
  return `    <section class="plat-section plat-section--white" aria-labelledby="related-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Related services</p>
        <h2 id="related-heading">Continue from here</h2>
        <div class="plat-flow">
${links}
        </div>
      </div>
    </section>`;
}

function faqBlock(items, heading) {
  const rows = items.map(([q, a]) => `          <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
  return `    <section class="plat-section" id="faq" aria-labelledby="faq-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Questions</p>
        <h2 id="faq-heading">${esc(heading)}</h2>
        <div class="plat-faq">
${rows}
        </div>
      </div>
    </section>`;
}

function ctaBlock(page, primaryLabel, primaryHref, secondaryLabel, secondaryHref) {
  return `    <section class="plat-cta" aria-labelledby="cta-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Next step</p>
        <h2 id="cta-heading">Talk to Guudle about ${esc(page.crumb)}</h2>
        <p class="plat-lead">These buttons open registration, the enquiry form, or the section named on the button. None of them charges a card on this page.</p>
        <div class="plat-actions">
          <a class="hero-cta-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="${esc(primaryHref)}">${esc(primaryLabel)}</a>
          <a class="hero-cta-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="${esc(secondaryHref)}">${esc(secondaryLabel)}</a>
        </div>
      </div>
    </section>`;
}

function directory(page) {
  const cards = pages.map((item) => {
    const href = rel(page.file, item.file);
    const text = item === page ? 'You are on this page.' : item.lead;
    return `          <a class="plat-card" href="${esc(href)}"${item === page ? ' aria-current="page"' : ''}><h3>${esc(item.crumb)}</h3><p>${esc(text)}</p></a>`;
  }).join('\n');
  const sectionId = page.file.endsWith('pages/saas/index.html') ? 'gbp-modules' : 'modules';
  return `    <section class="plat-section plat-section--white" id="${sectionId}" aria-labelledby="modules-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">The platform</p>
        <h2 id="modules-heading">Every connected page</h2>
        <p class="plat-lead">Overview, the eleven services, Pricing, and Support. Each link opens that part of the same business platform.</p>
        <div class="plat-grid">
${cards}
        </div>
      </div>
    </section>`;
}

function serviceBody(page) {
  const steps = page.steps.map(([title, text]) => `          <li><strong>${esc(title)}</strong><span>${esc(text)}</span></li>`).join('\n');
  const benefits = page.benefits.map((text) => `          <li>${esc(text)}</li>`).join('\n');
  return `    <section class="plat-section" aria-labelledby="intro-heading">
      <div class="plat-wrap">
        ${crumb(page)}
        <p class="plat-kicker">${esc(page.crumb)}</p>
        <h2 id="intro-heading">${esc(page.introTitle)}</h2>
        <p class="plat-lead">${esc(page.intro)}</p>
      </div>
    </section>
    <section class="plat-section plat-section--white" aria-labelledby="features-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Features</p>
        <h2 id="features-heading">What this service includes</h2>
        <div class="plat-grid">
${featureCards(page.features)}
        </div>
      </div>
    </section>
    <section class="plat-section" aria-labelledby="benefits-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Benefits</p>
        <h2 id="benefits-heading">Why teams use it</h2>
        <ul class="plat-benefits">
${benefits}
        </ul>
      </div>
    </section>
    <section class="plat-section plat-section--white" aria-labelledby="steps-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">How it works</p>
        <h2 id="steps-heading">How ${esc(page.crumb)} works</h2>
        <ol class="plat-steps">
${steps}
        </ol>
      </div>
    </section>
${relatedBlock(page)}
${faqBlock(page.faqs, `${page.crumb} questions`)}
${directory(page)}
${ctaBlock(page, 'Get Started', page.paths.register, 'Contact Us', page.paths.contact)}`;
}

function supportBody(page) {
  const topics = [
    ['Technical support', 'Help with access, the workspace, and something that is not behaving as described on these pages.'],
    ['Customer assistance', 'Help choosing the right service, or understanding what Starter, Growth and Enterprise already include.'],
    ['Getting started guides', 'Begin with Overview, then CRM, then the service you will use first. Each page explains its own steps.'],
    ['Documentation and resources', 'The service pages in this section are the current guide for CRM through client collaboration.'],
  ];
  const resources = [
    ['Overview', page.paths.overview, 'The map of the business platform.'],
    ['CRM', page.paths.m('crm.html'), 'Customer records and follow-ups.'],
    ['Pricing', page.paths.pricing, 'Published plans and what they include.'],
    ['Contact', page.paths.contact, 'Write to Guudle directly.'],
  ];
  return `    <section class="plat-section" aria-labelledby="intro-heading">
      <div class="plat-wrap">
        ${crumb(page)}
        <p class="plat-kicker">Support introduction</p>
        <h2 id="intro-heading">Assistance for the business platform</h2>
        <p class="plat-lead">${esc(page.lead)}</p>
      </div>
    </section>
    <section class="plat-section plat-section--white" aria-labelledby="support-topics-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">How we help</p>
        <h2 id="support-topics-heading">Technical support and guidance</h2>
        <div class="plat-grid">
${featureCards(topics)}
        </div>
      </div>
    </section>
    <section class="plat-section" aria-labelledby="resources-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Resources</p>
        <h2 id="resources-heading">Start with the page that matches the question</h2>
        <div class="plat-flow">
${resources.map(([title, href, text]) => `          <a href="${esc(href)}"><strong>${esc(title)}</strong><span>${esc(text)}</span></a>`).join('\n')}
        </div>
      </div>
    </section>
${faqBlock(page.faqs, 'Support questions')}
    <section class="plat-section plat-section--white" id="support-request" aria-labelledby="request-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Contact support</p>
        <h2 id="request-heading">Support request</h2>
        <p class="plat-lead">Send this form to the same enquiry path as the consultation form. Name, email, service and message are required. A phone number, if you add one, must be a real number.</p>
        <form class="plat-form" data-guudle-contact data-require-service="true" novalidate>
          <div class="guudle-hp" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden;">
            <label>Company website<input type="text" name="website_url" tabindex="-1" autocomplete="off"></label>
          </div>
          <label class="hero-contact-field">Name
            <input type="text" name="name" required class="hero-contact-input" autocomplete="name">
          </label>
          <label class="hero-contact-field">Email
            <input type="email" name="email" required class="hero-contact-input" autocomplete="email">
          </label>
          <label class="hero-contact-field">Phone
            <input type="tel" name="phone" class="hero-contact-input" autocomplete="tel">
          </label>
          <label class="hero-contact-field">What do you need help with?
            <select name="service" required class="hero-contact-input hero-contact-input--select">
              <option value="">Select a topic</option>
              <option value="Business management support">Business management support</option>
              <option value="Technical support">Technical support</option>
              <option value="Getting started">Getting started</option>
              <option value="Billing question">Billing question</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label class="hero-contact-field">Message
            <textarea name="message" rows="5" required class="hero-contact-input hero-contact-input--area"></textarea>
          </label>
          <button type="submit" class="hero-contact-submit">Send support request</button>
          <p data-guudle-status>We reply by email. You can also call 07908 727559 or write to info@guudle.com.</p>
        </form>
      </div>
    </section>
${relatedBlock(page)}
${directory(page)}
${ctaBlock(page, 'Contact support', '#support-request', 'Contact Us', page.paths.contact)}`;
}

function pricingBody(page) {
  return `    <section class="plat-section" aria-labelledby="pricing-intro-heading">
      <div class="plat-wrap">
        ${crumb(page)}
        <p class="plat-kicker">Pricing introduction</p>
        <h2 id="pricing-intro-heading">Published plans for this platform</h2>
        <p class="plat-lead">Starter, Growth and Enterprise are the plans already published. Monthly and yearly billing update the amounts on this page. Custom and one-time work is quoted through Contact sales. This page does not add a price that is not already published.</p>
      </div>
    </section>
    <section class="gbp-section" id="plans" aria-labelledby="plans-heading">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Plans</p>
        <h2 id="plans-heading">Workspace plans for every stage</h2>
        <p class="gbp-lead">Starter is for a small team. Growth adds sales, payments, and a client portal. Enterprise adds administration, a named SLA, and custom modules. Switch billing to update the published prices on this page.</p>
        <div class="gbp-bill">
          <div class="gbp-bill__switch" role="group" aria-label="Billing period">
            <button type="button" data-price-interval="monthly" aria-pressed="true">Monthly</button>
            <button type="button" data-price-interval="yearly" aria-pressed="false">Yearly <span class="gbp-bill__save">Save 17%</span></button>
          </div>
          <p class="gbp-bill__status" id="price-status" role="status">Showing monthly prices.</p>
          <p class="gbp-bill__note">One-time project work is not a subscription price. Custom websites, software, and integrations are quoted through Talk to sales.</p>
        </div>
        <div class="gbp-plans">
          <article class="gbp-plan" data-plan="starter" data-price-monthly="£49" data-price-yearly="£490">
            <p class="gbp-kicker">Starter</p>
            <h3>Starter</h3>
            <p>For small teams running clients and projects in one place.</p>
            <div class="gbp-plan__price"><span data-price-amount>£49</span> <small data-price-period>/ user / month</small></div>
            <p class="gbp-plan__save" data-price-save></p>
            <p class="gbp-plan__label">Included</p>
            <ul>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>CRM, projects, and tasks</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Time tracking</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Estimates and invoices</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>5 automations</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Email support</span></li>
            </ul>
            <div class="gbp-plan__actions">
              <a class="gbp-btn gbp-btn--primary" data-price-link href="register.html?plan=starter&amp;interval=monthly">Start Starter</a>
              <a class="gbp-btn gbp-btn--outline" href="../contact.html">Talk to sales</a>
            </div>
          </article>
          <article class="gbp-plan gbp-plan--featured" data-plan="growth" data-price-monthly="£89" data-price-yearly="£890">
            <span class="gbp-plan__badge">Recommended</span>
            <p class="gbp-kicker">Growth</p>
            <h3>Growth</h3>
            <p>For growing firms that need sales, billing, and a client portal.</p>
            <div class="gbp-plan__price"><span data-price-amount>£89</span> <small data-price-period>/ user / month</small></div>
            <p class="gbp-plan__save" data-price-save></p>
            <p class="gbp-plan__label">Included</p>
            <ul>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Everything in Starter</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Sales pipeline and proposals</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Payments</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Client collaboration</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Unlimited automations</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Priority support</span></li>
            </ul>
            <div class="gbp-plan__actions">
              <a class="gbp-btn gbp-btn--primary" data-price-link href="register.html?plan=growth&amp;interval=monthly">Start Growth</a>
              <a class="gbp-btn gbp-btn--outline" href="../contact.html">Talk to sales</a>
            </div>
          </article>
          <article class="gbp-plan" data-plan="enterprise" data-price-monthly="Custom" data-price-yearly="Custom">
            <p class="gbp-kicker">Enterprise</p>
            <h3>Enterprise</h3>
            <p>For multi-team operators who need admin control and scale.</p>
            <div class="gbp-plan__price"><span data-price-amount>Custom</span> <small data-price-period>Scoped with your team</small></div>
            <p class="gbp-plan__save" data-price-save></p>
            <p class="gbp-plan__label">Included</p>
            <ul>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Everything in Growth</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>SSO and advanced permissions</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Dedicated success</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Custom modules</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>SLA and audit logs</span></li>
              <li><i class="fas fa-check" aria-hidden="true"></i><span>Super Admin controls</span></li>
            </ul>
            <div class="gbp-plan__actions">
              <a class="gbp-btn gbp-btn--primary" href="../contact.html">Talk to sales</a>
            </div>
          </article>
        </div>
      </div>
    </section>
    <section class="gbp-section gbp-section--white" id="compare" aria-labelledby="compare-heading">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Comparison</p>
        <h2 id="compare-heading">See what changes between plans</h2>
        <p class="gbp-lead">The same features listed on the cards, set side by side. Yearly billing changes the Starter and Growth amounts only.</p>
        <div class="gbp-compare-scroll">
          <table class="gbp-compare">
            <caption>Starter, Growth, and Enterprise compared. Scroll sideways on a small screen.</caption>
            <thead>
              <tr>
                <th scope="col">Included</th>
                <th scope="col">Starter</th>
                <th scope="col">Growth</th>
                <th scope="col">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Monthly price</th><td>£49 / user</td><td>£89 / user</td><td>Custom</td></tr>
              <tr><th scope="row">Yearly price</th><td>£490 / user</td><td>£890 / user</td><td>Custom</td></tr>
              <tr><th scope="row">CRM, projects, and tasks</th><td class="is-yes">Yes</td><td class="is-yes">Yes</td><td class="is-yes">Yes</td></tr>
              <tr><th scope="row">Automations</th><td>5</td><td class="is-yes">Unlimited</td><td class="is-yes">Unlimited</td></tr>
              <tr><th scope="row">Support</th><td>Email</td><td>Priority</td><td>Dedicated success and SLA</td></tr>
              <tr><th scope="row">Sales, payments, and client portal</th><td class="is-no">No</td><td class="is-yes">Yes</td><td class="is-yes">Yes</td></tr>
              <tr><th scope="row">SSO, audit logs, custom modules</th><td class="is-no">No</td><td class="is-no">No</td><td class="is-yes">Yes</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="gbp-section" id="faq" aria-labelledby="faq-heading">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Questions</p>
        <h2 id="faq-heading">Pricing, delivery, and support</h2>
        <div class="gbp-faq">
          <details><summary>How do pricing and payments work?</summary><p>Starter is £49 per user each month, or £490 per user for the year. Growth is £89 per user each month, or £890 per user for the year. Enterprise has no public fee. Choosing a plan opens registration and does not charge a card on this page.</p></details>
          <details><summary>How do subscription renewals work?</summary><p>Monthly billing is the price shown per user each month. Yearly billing is one published annual amount, lower than twelve monthly payments.</p></details>
          <details><summary>Can Guudle build something that is not on a plan?</summary><p>Yes. Custom development and one-time delivery are quoted through Talk to sales. That work is not priced as Starter or Growth.</p></details>
          <details><summary>What support is included?</summary><p>Starter includes email support. Growth includes priority support. Enterprise includes a dedicated success contact and an SLA. The Support page explains how to reach the team.</p></details>
        </div>
      </div>
    </section>
    <section class="plat-section" aria-labelledby="crm-features-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">CRM and business management</p>
        <h2 id="crm-features-heading">Services covered by these plans</h2>
        <p class="plat-lead">Starter includes CRM, projects, tasks, time tracking, estimates, invoices, five automations and email support. Growth adds the sales pipeline, proposals, payments, client collaboration, unlimited automations and priority support. Enterprise adds the Growth services plus SSO, advanced permissions, custom modules, an SLA, audit logs and Super Admin controls.</p>
        <div class="plat-flow">
          <a href="modules/crm.html"><strong>CRM</strong><span>Included from Starter.</span></a>
          <a href="modules/sales.html"><strong>Sales</strong><span>Included from Growth.</span></a>
          <a href="modules/collaboration.html"><strong>Client Collaboration</strong><span>Included from Growth.</span></a>
        </div>
      </div>
    </section>
    <section class="plat-section plat-section--white" aria-labelledby="extra-services-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Additional services</p>
        <h2 id="extra-services-heading">Work that is quoted, not listed as a plan</h2>
        <p class="plat-lead">Custom websites, software and integrations are scoped with your team. There is no public one-time price on this page. Contact sales for that quote. Enterprise has no public fee.</p>
        <div class="plat-actions">
          <a class="hero-cta-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="../contact.html">Contact sales</a>
          <a class="hero-cta-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="index.html">View the platform</a>
        </div>
      </div>
    </section>
${relatedBlock(page)}
${directory(page)}
    <section class="plat-cta" aria-labelledby="cta-heading">
      <div class="plat-wrap">
        <p class="plat-kicker">Contact sales</p>
        <h2 id="cta-heading">Choose a published plan, or ask for a quote</h2>
        <p class="plat-lead">Start Starter or Start Growth opens registration for that plan. Talk to sales and Contact sales open the enquiry form. None of these buttons charges a card on this page.</p>
        <div class="plat-actions">
          <a class="hero-cta-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="#plans">View plans</a>
          <a class="hero-cta-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm" href="../contact.html">Contact sales</a>
        </div>
      </div>
    </section>
    <script>
      (function () {
        var root = document.getElementById("plans");
        if (!root) return;
        var interval = "monthly";
        function apply() {
          var yearly = interval === "yearly";
          root.querySelectorAll("[data-price-interval]").forEach(function (button) {
            button.setAttribute("aria-pressed", button.getAttribute("data-price-interval") === interval ? "true" : "false");
          });
          root.querySelectorAll("[data-plan]").forEach(function (card) {
            var amount = card.querySelector("[data-price-amount]");
            var period = card.querySelector("[data-price-period]");
            var save = card.querySelector("[data-price-save]");
            var monthly = card.getAttribute("data-price-monthly");
            var annual = card.getAttribute("data-price-yearly");
            var quoted = monthly === "Custom";
            if (amount) amount.textContent = yearly ? annual : monthly;
            if (period) period.textContent = quoted ? "Scoped with your team" : (yearly ? "/ user / year" : "/ user / month");
            if (save) save.textContent = !quoted && yearly ? "Save 17% compared with twelve monthly payments" : "";
            var link = card.querySelector("[data-price-link]");
            if (link) link.setAttribute("href", "register.html?plan=" + encodeURIComponent(card.getAttribute("data-plan")) + "&interval=" + (yearly ? "annual" : "monthly"));
          });
          var status = document.getElementById("price-status");
          if (status) status.textContent = yearly ? "Showing yearly prices." : "Showing monthly prices.";
        }
        root.querySelectorAll("[data-price-interval]").forEach(function (button) {
          button.addEventListener("click", function () {
            interval = button.getAttribute("data-price-interval") === "yearly" ? "yearly" : "monthly";
            apply();
          });
        });
      })();
    </script>`;
}

function documentFor(page) {
  const css = (file) => rel(page.file, file);
  const extra = page.pricing ? `\n  <link rel="stylesheet" href="${css('assets/css/pricing-page.css')}">` : '';
  const bodyClass = page.pricing
    ? 'home-saas home-premium home-navy-refined gbp-page gbp-pricing platform-page guudle-site antialiased overflow-x-hidden'
    : 'home-saas home-premium home-navy-refined gbp-page platform-page guudle-site antialiased overflow-x-hidden';
  const middle = page.pricing ? pricingBody(page) : page.support ? supportBody(page) : serviceBody(page);
  const asset = (file) => rel(page.file, 'assets/js/' + file);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="Guudle IT Solutions">
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${page.canonical}">
  <title>${esc(page.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="https://unpkg.com/aos@2.3.4/dist/aos.css">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="${css('assets/js/tailwind-config.js')}"></script>
  <link rel="stylesheet" href="${css('assets/css/styles.css')}">
  <link rel="stylesheet" href="${css('assets/css/home.css')}">
  <link rel="stylesheet" href="${css('assets/css/home-navy.css')}">
  <link rel="stylesheet" href="${css('assets/css/site-unified.css')}">
  <link rel="stylesheet" href="${css('assets/css/guudle-platform.css')}">
  <link rel="stylesheet" href="${css('assets/css/platform-pages.css')}">${extra}
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">
</head>
<body class="${bodyClass}">
  <a href="#main" class="skip-link">Skip to main content</a>
  <div id="header-placeholder"></div>
  <main id="main">
${hero(page)}
    <nav class="gbp-subnav" aria-label="Business platform"><div class="gbp-wrap gbp-subnav__row" data-gbp-subnav></div></nav>
${middle}
  </main>
  <div id="footer-placeholder"></div>
  <script src="${asset('mega-menu-webdev-data.js')}"></script>
  <script src="${asset('mega-menu-data.js')}"></script>
  <script src="${asset('mega-menu-render.js')}"></script>
  <script src="${asset('components.js')}"></script>
  <script src="${asset('main.js')}"></script>
  <script src="${asset('supabase-config.js')}"></script>
  <script src="${asset('supabase-config.local.js')}"></script>
  <script src="${asset('contact-form.js')}"></script>
  <script src="${asset('home.js')}"></script>
  <script src="${asset('guudle-platform-data.js')}"></script>
  <script src="${asset('guudle-platform.js')}"></script>
  <script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
  <script>window.AOS&&AOS.init({once:true,duration:700});</script>
</body>
</html>
`;
}

for (const page of pages) {
  const dest = path.join(root, page.file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, documentFor(page));
  console.log('wrote', page.file);
}
