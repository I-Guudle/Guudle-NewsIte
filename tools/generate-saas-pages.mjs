import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const modules = [
  { id: 'crm', name: 'CRM', icon: 'fa-users', href: 'crm.html', desc: 'Customers, contacts, and account history live in the same workspace as sales and delivery.', story: 'Every project, invoice, and conversation stays attached to the customer record — so your team never works from a disconnected spreadsheet.', bullets: ['Customer 360', 'Activity timeline', 'Account health', 'Relationship mapping'], flow: ['Capture the account', 'See every module touchpoint', 'Act from one record'] },
  { id: 'sales', name: 'Sales', icon: 'fa-chart-line', href: 'sales.html', desc: 'Pipeline, opportunities, and forecasts sit beside CRM, proposals, and projects.', story: 'When a deal is won, the same record can open a project, draft an invoice schedule, and invite the client — without re-keying data.', bullets: ['Pipelines', 'Opportunity stages', 'Win/loss notes', 'Forecast views'], flow: ['Qualify the opportunity', 'Send a connected proposal', 'Hand off into delivery'] },
  { id: 'projects', name: 'Project Management', icon: 'fa-diagram-project', href: 'projects.html', desc: 'Plan delivery against the clients and contracts you already sold.', story: 'Projects inherit client, budget, and scope from CRM and estimates, then feed time and invoices automatically.', bullets: ['Project workspaces', 'Milestones', 'Dependencies', 'Client visibility'], flow: ['Convert sold work', 'Plan milestones and owners', 'Share progress with the client'] },
  { id: 'tasks', name: 'Task Management', icon: 'fa-list-check', href: 'tasks.html', desc: 'Assign work across teams without leaving the operating platform.', story: 'Tasks are not a separate app. They sit on projects, clients, invoices, and automations so nothing is orphaned.', bullets: ['Boards and lists', 'Owners and due dates', 'Priorities', 'Recurring work'], flow: ['Break work from a project', 'Assign owners', 'Close the loop in reports'] },
  { id: 'time-tracking', name: 'Time Tracking', icon: 'fa-clock', href: 'time-tracking.html', desc: 'Capture billable time that flows into invoices automatically.', story: 'Timers and timesheets stay attached to the same projects and clients, then become invoice lines with one action.', bullets: ['Timers', 'Timesheets', 'Billable vs non-billable', 'Project burn'], flow: ['Track against a project', 'Approve the timesheet', 'Invoice the unbilled hours'] },
  { id: 'estimates', name: 'Estimates', icon: 'fa-file-lines', href: 'estimates.html', desc: 'Scope work and convert approved estimates into projects and invoices.', story: 'An approved estimate is not a dead PDF. It becomes the living budget for delivery and billing.', bullets: ['Line items', 'Client approval', 'Version history', 'One-click convert'], flow: ['Price the work', 'Collect approval', 'Open the project and billing plan'] },
  { id: 'proposals', name: 'Proposals', icon: 'fa-file-signature', href: 'proposals.html', desc: 'Send branded proposals connected to CRM and sales records.', story: 'Proposal views, comments, and acceptance update the opportunity and can trigger project setup.', bullets: ['Templates', 'eSignature-ready', 'Tracking', 'Won deal handoff'], flow: ['Draft from the opportunity', 'Share with the buyer', 'Win and start delivery'] },
  { id: 'invoicing', name: 'Invoicing', icon: 'fa-file-invoice-dollar', href: 'invoicing.html', desc: 'Invoice from tracked time, estimates, and project retainers.', story: 'Finance sees the same clients and projects as delivery. Reminders, taxes, and retainers stay in one ledger.', bullets: ['Recurring invoices', 'Tax-ready', 'Reminders', 'Client portal'], flow: ['Pull unbilled work', 'Issue the invoice', 'Collect in Payments'] },
  { id: 'payments', name: 'Payments', icon: 'fa-credit-card', href: 'payments.html', desc: 'Collect and reconcile payments against the same customer ledger.', story: 'Partial payments, receipts, and failed charges update invoice status and customer health immediately.', bullets: ['Cards and transfers', 'Partial payments', 'Reconciliation', 'Receipts'], flow: ['Send a payment link', 'Reconcile the receipt', 'Update account health'] },
  { id: 'automation', name: 'Automation', icon: 'fa-bolt', href: 'automation.html', desc: 'Trigger follow-ups, tasks, and billing events across modules.', story: 'Automation is the connective tissue: a won deal, overdue invoice, or approved estimate can move the whole workspace.', bullets: ['Workflow rules', 'Reminders', 'Handoffs', 'Approvals'], flow: ['Choose a cross-module trigger', 'Define the action', 'Watch the handoff happen'] },
  { id: 'collaboration', name: 'Client Collaboration', icon: 'fa-handshake', href: 'collaboration.html', desc: 'Share files, messages, and approvals with clients in context.', story: 'Clients log into the same platform — not a separate portal product — and see only the projects, files, and invoices you share.', bullets: ['Shared workspace', 'Comments', 'Documents', 'Client login'], flow: ['Invite the client', 'Share the right modules', 'Approve and comment in place'] },
];

const others = modules;

function page({ title, description, base, canonical, body, extraCss = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="Guudle IT Solutions">
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://guudle.com/${canonical}">
  <title>${title} | Guudle IT Solutions</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="https://unpkg.com/aos@2.3.4/dist/aos.css">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="${base}assets/js/tailwind-config.js"></script>
  <link rel="stylesheet" href="${base}assets/css/styles.css">
  <link rel="stylesheet" href="${base}assets/css/site-unified.css">
  <link rel="stylesheet" href="${base}assets/css/guudle-platform.css">
  ${extraCss}
</head>
<body class="gbp-page guudle-site antialiased overflow-x-hidden">
  <a href="#main" class="skip-link">Skip to main content</a>
  <div id="header-placeholder"></div>
  <main id="main">${body}</main>
  <div id="footer-placeholder"></div>
  <script src="${base}assets/js/mega-menu-webdev-data.js"></script>
  <script src="${base}assets/js/mega-menu-data.js"></script>
  <script src="${base}assets/js/mega-menu-render.js"></script>
  <script src="${base}assets/js/components.js"></script>
  <script src="${base}assets/js/main.js"></script>
  <script src="${base}assets/js/guudle-platform-data.js"></script>
  <script src="${base}assets/js/guudle-platform.js"></script>
  <script src="${base}assets/js/parallax-unified.js"></script>
  <script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
  <script>window.AOS&&AOS.init({once:true,duration:700});</script>
</body>
</html>
`;
}

function write(rel, contents) {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, contents);
}

const PX = {
  office: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80&auto=format&fit=crop',
  dash: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1920&q=80&auto=format&fit=crop',
  meet: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1920&q=80&auto=format&fit=crop',
  laptop: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1920&q=80&auto=format&fit=crop',
  team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80&auto=format&fit=crop',
  finance: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1920&q=80&auto=format&fit=crop',
  abstract: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&q=80&auto=format&fit=crop',
  city: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80&auto=format&fit=crop',
};

function dualHero({ kicker, titleHtml, lead, actions, extras = '', back, fore }) {
  return `
    <section class="gbp-hero gbp-hero--parallax guudle-parallax-section" data-svc-parallax-section data-parallax-scale="1.08" aria-labelledby="gbp-hero-heading">
      <div class="gbp-hero__layer gbp-hero__layer--back slp-parallax__bg guudle-parallax-layer" data-parallax-speed="0.16" style="background-image:url('${back}')" role="img" aria-hidden="true"></div>
      <div class="gbp-hero__layer gbp-hero__layer--fore slp-parallax__bg guudle-parallax-layer" data-parallax-speed="0.4" style="background-image:url('${fore}')" role="img" aria-hidden="true"></div>
      <div class="gbp-hero__overlay" aria-hidden="true"></div>
      <div class="gbp-hero__content gbp-wrap">
        <p class="gbp-hero__kicker">${kicker}</p>
        <h1 id="gbp-hero-heading">${titleHtml}</h1>
        <p class="gbp-hero__lead">${lead}</p>
        <div class="gbp-actions">${actions}</div>
        ${extras}
      </div>
    </section>`;
}

function dualBand({ kicker, title, lead, actions, back, fore }) {
  return `
    <section class="gbp-px guudle-parallax-section" data-svc-parallax-section data-parallax-scale="1.07">
      <div class="gbp-px__layer gbp-px__layer--back slp-parallax__bg guudle-parallax-layer" data-parallax-speed="0.14" style="background-image:url('${back}')" role="img" aria-hidden="true"></div>
      <div class="gbp-px__layer gbp-px__layer--fore slp-parallax__bg guudle-parallax-layer" data-parallax-speed="0.36" style="background-image:url('${fore}')" role="img" aria-hidden="true"></div>
      <div class="gbp-px__overlay" aria-hidden="true"></div>
      <div class="gbp-px__content gbp-wrap">
        <p class="gbp-hero__kicker">${kicker}</p>
        <h2>${title}</h2>
        <p class="gbp-hero__lead">${lead}</p>
        <div class="gbp-actions">${actions}</div>
      </div>
    </section>`;
}

const landingBody = `
    ${dualHero({
      kicker: '<i class="fas fa-layer-group"></i> GUUDLE Business Operating Platform',
      titleHtml: 'One Platform. <span>Every Part of Your Business.</span>',
      lead: 'Manage customers, sales, projects, teams, tasks, time and finances from one intelligent business workspace. Connected modules — not a stack of disconnected apps.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="register.html">Start free trial <i class="fas fa-arrow-right"></i></a>
          <a class="gbp-btn gbp-btn--ghost" href="pricing.html">View pricing</a>
          <a class="gbp-btn gbp-btn--ghost" href="../../dashboards/client/index.html">Open client workspace</a>`,
      extras: `<div class="gbp-hero__metrics">
          <div><strong>11</strong><span>Connected modules</span></div>
          <div><strong>3</strong><span>Linked experiences</span></div>
          <div><strong>1</strong><span>Customer ledger</span></div>
        </div>`,
      back: PX.office,
      fore: PX.dash,
    })}
    <nav class="gbp-subnav" aria-label="Platform modules"><div class="gbp-wrap gbp-subnav__row" data-gbp-subnav></div></nav>
    <section class="gbp-section gbp-section--white" id="gbp-experiences">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Three connected experiences</p>
        <h2>Marketing, control, and operations on one ecosystem</h2>
        <p class="gbp-lead">Visitors learn and subscribe on the public site. GUUDLE administrators run the SaaS business. Each tenant runs its own CRM and operations workspace.</p>
        <div class="gbp-grid">
          <a class="gbp-card" href="index.html">
            <div class="gbp-card__icon"><i class="fas fa-globe"></i></div>
            <h3>Public website</h3>
            <p>Explain the platform, present modules and pricing, capture trials, and support buyers.</p>
          </a>
          <a class="gbp-card" href="../../dashboards/admin/index.html">
            <div class="gbp-card__icon"><i class="fas fa-shield-halved"></i></div>
            <h3>Super Admin</h3>
            <p>Tenants, plans, subscriptions, revenue, permissions, support, and system health.</p>
          </a>
          <a class="gbp-card" href="../../dashboards/client/index.html">
            <div class="gbp-card__icon"><i class="fas fa-briefcase"></i></div>
            <h3>Client / Tenant CRM</h3>
            <p>A subscribed business manages clients, projects, time, invoices, and collaboration.</p>
          </a>
        </div>
      </div>
    </section>
    <section class="gbp-section" id="gbp-modules">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Connected modules</p>
        <h2>One workspace. Shared records. Shared workflow.</h2>
        <p class="gbp-lead">CRM, delivery, and finance are modules of the same platform. A won deal can become a project, tracked time can become an invoice, and the client can approve it in the same system.</p>
        <div class="gbp-grid" data-gbp-modules></div>
      </div>
    </section>
    ${dualBand({
      kicker: 'How the platform works',
      title: 'Sell, deliver, and get paid without leaving GUUDLE',
      lead: 'Leads become projects, time becomes invoices, and clients approve in the same workspace.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="register.html">Start free trial</a>
          <a class="gbp-btn gbp-btn--ghost" href="login.html">Sign in</a>
          <a class="gbp-btn gbp-btn--ghost" href="support.html">Talk to support</a>`,
      back: PX.city,
      fore: PX.abstract,
    })}`

write('pages/saas/index.html', page({
  title: 'GUUDLE Business Operating Platform',
  description: 'One platform for CRM, projects, tasks, time, invoicing, payments, and client collaboration. A connected GUUDLE SaaS business workspace.',
  base: '../../',
  canonical: 'pages/saas/index.html',
  body: landingBody,
}));

const pricingBody = `
    ${dualHero({
      kicker: 'Pricing',
      titleHtml: 'Simple plans for a <span>complete operating platform</span>',
      lead: 'Every plan includes the connected workspace. Higher tiers unlock sales, payments, client collaboration, and enterprise administration.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="register.html">Start free trial</a>
          <a class="gbp-btn gbp-btn--ghost" href="../contact.html">Talk to sales</a>`,
      back: PX.finance,
      fore: PX.laptop,
    })}
    <nav class="gbp-subnav" aria-label="Platform modules"><div class="gbp-wrap gbp-subnav__row" data-gbp-subnav></div></nav>
    <section class="gbp-section">
      <div class="gbp-wrap">
        <div class="gbp-plans">
          <article class="gbp-plan">
            <p class="gbp-kicker">Starter</p>
            <div class="gbp-plan__price">£49 <small>/ user / month</small></div>
            <p>For small teams running clients and projects in one place.</p>
            <ul>
              <li>CRM, projects, and tasks</li>
              <li>Time tracking</li>
              <li>Estimates and invoices</li>
              <li>5 automations</li>
              <li>Email support</li>
            </ul>
            <a class="gbp-btn gbp-btn--outline" href="register.html">Start Starter</a>
          </article>
          <article class="gbp-plan gbp-plan--featured">
            <p class="gbp-kicker">Growth</p>
            <div class="gbp-plan__price">£89 <small>/ user / month</small></div>
            <p>For growing firms that need sales, billing, and a client portal.</p>
            <ul>
              <li>Everything in Starter</li>
              <li>Sales pipeline and proposals</li>
              <li>Payments</li>
              <li>Client collaboration</li>
              <li>Unlimited automations</li>
              <li>Priority support</li>
            </ul>
            <a class="gbp-btn gbp-btn--navy" href="register.html">Start Growth</a>
          </article>
          <article class="gbp-plan">
            <p class="gbp-kicker">Enterprise</p>
            <div class="gbp-plan__price">Custom</div>
            <p>For multi-team operators who need admin control and scale.</p>
            <ul>
              <li>Everything in Growth</li>
              <li>SSO and advanced permissions</li>
              <li>Dedicated success</li>
              <li>Custom modules</li>
              <li>SLA and audit logs</li>
              <li>Super Admin controls</li>
            </ul>
            <a class="gbp-btn gbp-btn--outline" href="../contact.html">Talk to sales</a>
          </article>
        </div>
      </div>
    </section>
    ${dualBand({
      kicker: 'Ready when you are',
      title: 'Start on Growth, scale into Enterprise',
      lead: 'The same connected modules on every plan — Super Admin and client workspaces included as you grow.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="register.html">Start free trial</a>
          <a class="gbp-btn gbp-btn--ghost" href="index.html">Back to overview</a>`,
      back: PX.meet,
      fore: PX.dash,
    })}`

write('pages/saas/pricing.html', page({
  title: 'Platform Pricing',
  description: 'Starter, Growth, and Enterprise plans for the GUUDLE Business Operating Platform.',
  base: '../../',
  canonical: 'pages/saas/pricing.html',
  body: pricingBody,
}));

const loginBody = `
    <section class="gbp-auth">
      <div class="gbp-auth__card">
        <p class="gbp-kicker">Sign in</p>
        <h1 style="font-size:1.7rem;font-weight:800;margin:0.4rem 0 0.4rem">Enter your GUUDLE workspace</h1>
        <p class="gbp-lead">Choose Super Admin for platform control, or Client for a tenant CRM workspace.</p>
        <div class="gbp-auth__tabs">
          <button type="button" class="gbp-auth__tab is-active" data-gbp-role-tab="client">Client workspace</button>
          <button type="button" class="gbp-auth__tab" data-gbp-role-tab="admin">Super Admin</button>
        </div>
        <form data-gbp-auth>
          <input type="hidden" data-gbp-role value="client">
          <label>Work email</label>
          <input type="email" required placeholder="you@company.com" value="amira@northline.co">
          <label>Password</label>
          <input type="password" required value="demo-access">
          <div class="gbp-actions" style="margin-top:1.1rem">
            <button type="submit" class="gbp-btn gbp-btn--navy" style="border:0;cursor:pointer;width:100%;justify-content:center">Continue</button>
          </div>
        </form>
        <p class="gbp-form-note">Prototype login — opens the matching dashboard. <a href="register.html">Start a trial</a> · <a href="support.html">Need help?</a></p>
      </div>
    </section>`;

write('pages/saas/login.html', page({
  title: 'Sign in to GUUDLE Platform',
  description: 'Sign in to the GUUDLE Super Admin or Client/Tenant workspace.',
  base: '../../',
  canonical: 'pages/saas/login.html',
  body: loginBody,
}));

const registerBody = `
    <section class="gbp-auth">
      <div class="gbp-auth__card">
        <p class="gbp-kicker">Start free trial</p>
        <h1 style="font-size:1.7rem;font-weight:800;margin:0.4rem 0 0.4rem">Create your business workspace</h1>
        <p class="gbp-lead">A new tenant workspace with CRM, projects, time, and invoicing — ready to explore.</p>
        <form data-gbp-auth>
          <input type="hidden" data-gbp-role value="client">
          <label>Company name</label>
          <input type="text" required placeholder="Northline Legal">
          <label>Work email</label>
          <input type="email" required placeholder="you@company.com">
          <label>Team size</label>
          <select><option>1–5</option><option>6–20</option><option>21–50</option><option>51+</option></select>
          <label>Password</label>
          <input type="password" required placeholder="Create a password">
          <div class="gbp-actions" style="margin-top:1.1rem">
            <button type="submit" class="gbp-btn gbp-btn--navy" style="border:0;cursor:pointer;width:100%;justify-content:center">Create workspace</button>
          </div>
        </form>
        <p class="gbp-form-note">Already have access? <a href="login.html">Sign in</a> · Looking for custom SaaS build? <a href="../services/saas-platforms.html">SaaS development</a></p>
      </div>
    </section>`;

write('pages/saas/register.html', page({
  title: 'Start a GUUDLE Platform trial',
  description: 'Create a GUUDLE Business Operating Platform workspace and start your trial.',
  base: '../../',
  canonical: 'pages/saas/register.html',
  body: registerBody,
}));

const supportBody = `
    ${dualHero({
      kicker: 'Support & resources',
      titleHtml: 'Help for every <span>connected experience</span>',
      lead: 'Product questions, onboarding, billing, and tenant administration — with paths back to the public site and both dashboards.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="../contact.html">Contact GUUDLE</a>
          <a class="gbp-btn gbp-btn--ghost" href="login.html">Open your workspace</a>`,
      back: PX.team,
      fore: PX.abstract,
    })}
    <nav class="gbp-subnav" aria-label="Platform modules"><div class="gbp-wrap gbp-subnav__row" data-gbp-subnav></div></nav>
    <section class="gbp-section">
      <div class="gbp-wrap">
        <div class="gbp-grid">
          <article class="gbp-card">
            <h3>Getting started</h3>
            <p>Invite your team, import clients, and connect the first project to an invoice schedule.</p>
          </article>
          <article class="gbp-card">
            <h3>Billing & plans</h3>
            <p>Change seats, review invoices, or upgrade from Starter to Growth inside Super Admin.</p>
          </article>
          <article class="gbp-card">
            <h3>Tenant administration</h3>
            <p>Permissions, SSO, and workspace defaults are managed by GUUDLE Super Admins.</p>
          </article>
        </div>
        <div class="gbp-actions" style="margin-top:2rem">
          <a class="gbp-btn gbp-btn--navy" href="../../dashboards/admin/index.html#support">Super Admin support queue</a>
          <a class="gbp-btn gbp-btn--outline" href="../../dashboards/client/index.html#messages">Client messages</a>
        </div>
      </div>
    </section>
    ${dualBand({
      kicker: 'Need a person',
      title: 'Talk to GUUDLE, then open the right workspace',
      lead: 'Support sits between the public platform, Super Admin, and your tenant CRM — not in a separate product.',
      actions: `<a class="gbp-btn gbp-btn--primary" href="../contact.html">Contact GUUDLE</a>
          <a class="gbp-btn gbp-btn--ghost" href="index.html">Platform overview</a>`,
      back: PX.office,
      fore: PX.dash,
    })}`

write('pages/saas/support.html', page({
  title: 'Platform Support',
  description: 'Support and resources for the GUUDLE Business Operating Platform.',
  base: '../../',
  canonical: 'pages/saas/support.html',
  body: supportBody,
}));

const moduleArt = {
  crm: [PX.meet, PX.dash],
  sales: [PX.laptop, PX.city],
  projects: [PX.office, PX.abstract],
  tasks: [PX.team, PX.dash],
  'time-tracking': [PX.laptop, PX.office],
  estimates: [PX.finance, PX.meet],
  proposals: [PX.city, PX.laptop],
  invoicing: [PX.finance, PX.dash],
  payments: [PX.finance, PX.abstract],
  automation: [PX.abstract, PX.dash],
  collaboration: [PX.team, PX.meet],
};

for (const mod of modules) {
  const more = others.filter((m) => m.id !== mod.id).slice(0, 6);
  const [back, fore] = moduleArt[mod.id] || [PX.office, PX.dash];
  const body = `
    ${dualHero({
      kicker: `<i class="fas ${mod.icon}"></i> Module · ${mod.name}`,
      titleHtml: `${mod.name} <span>inside one operating platform</span>`,
      lead: `${mod.desc} ${mod.story}`,
      actions: `<a class="gbp-btn gbp-btn--primary" href="../register.html">Start free trial</a>
          <a class="gbp-btn gbp-btn--ghost" href="../index.html">See the full platform</a>
          <a class="gbp-btn gbp-btn--ghost" href="../../../dashboards/client/index.html#${mod.id === 'time-tracking' ? 'time' : mod.id === 'collaboration' ? 'collaboration' : mod.id}">Open in workspace</a>`,
      back,
      fore,
    })}
    <nav class="gbp-subnav" aria-label="Platform modules"><div class="gbp-wrap gbp-subnav__row" data-gbp-subnav></div></nav>
    <section class="gbp-section gbp-section--white">
      <div class="gbp-wrap">
        <p class="gbp-kicker">In this module</p>
        <h2>Built to share data with every other module</h2>
        <div class="gbp-grid gbp-grid--2">
          <article class="gbp-card">
            <h3>What teams do here</h3>
            <ul>${mod.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
          </article>
          <article class="gbp-card">
            <h3>How it connects</h3>
            <ul>${mod.flow.map((b) => `<li>${b}</li>`).join('')}</ul>
          </article>
        </div>
      </div>
    </section>
    <section class="gbp-section">
      <div class="gbp-wrap">
        <p class="gbp-kicker">Keep exploring the ecosystem</p>
        <h2>Other modules in the same workspace</h2>
        <div class="gbp-grid">
          ${more.map((m) => `<a class="gbp-card" href="${m.href}"><div class="gbp-card__icon"><i class="fas ${m.icon}"></i></div><h3>${m.name}</h3><p>${m.desc}</p></a>`).join('')}
        </div>
      </div>
    </section>
    ${dualBand({
      kicker: 'One workspace',
      title: `See ${mod.name} with the rest of your business`,
      lead: `${mod.name} is a connected module — not a standalone app — so records stay shared across CRM, delivery, and finance.`,
      actions: `<a class="gbp-btn gbp-btn--primary" href="../pricing.html">Compare plans</a>
          <a class="gbp-btn gbp-btn--ghost" href="../login.html">Sign in</a>`,
      back: fore,
      fore: back,
    })}`

  write(`pages/saas/modules/${mod.href}`, page({
    title: `${mod.name} — GUUDLE Business Operating Platform`,
    description: mod.desc,
    base: '../../../',
    canonical: `pages/saas/modules/${mod.href}`,
    body,
  }));
}

console.log('Generated GUUDLE SaaS public pages');
