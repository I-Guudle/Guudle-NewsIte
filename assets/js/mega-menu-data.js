/**
 * Guudle IT Solutions — Enterprise Mega Menu Data (Apptunix-inspired)
 */
window.GuudleMegaMenu = {
  services: {
    label: 'Services',
    sections: [
      {
        id: 'web-development',
        label: 'Web Development',
        icon: 'globe',
        default: true,
        cta: { title: 'Build a professional website', desc: 'Business websites, portals, and web applications designed around your organisation.', btn: 'Explore Web Development', href: 'pages/services/website-development.html' },
        links: [
          { name: 'Web Development', href: 'pages/services/website-development.html', icon: 'globe' },
          { name: 'Business Website', href: 'pages/services/business-website.html', icon: 'window' },
          { name: 'Web Portal Development', href: 'pages/services/web-portal-development.html', icon: 'globe' },
          { name: 'CMS Development', href: 'pages/services/cms.html', icon: 'layers' },
        ],
      },
      {
        id: 'mobile-app',
        label: 'Mobile App Development',
        icon: 'mobile',
        cta: { title: 'Launch a mobile application', desc: 'Customer, staff, and operational apps for iOS, Android, and cross-platform delivery.', btn: 'Explore Mobile Apps', href: 'pages/services/mobile-app.html' },
        links: [
          { name: 'Mobile App Development', href: 'pages/services/mobile-app.html', icon: 'mobile' },
          { name: 'Custom Mobile App Development', href: 'pages/services/custom-mobile-app-development.html', icon: 'mobile' },
          { name: 'Enterprise Mobile App Development', href: 'pages/services/enterprise-mobile-app-development.html', icon: 'building' },
        ],
      },
      {
        id: 'software-development',
        label: 'Software Development',
        icon: 'code',
        cta: { title: 'Build tailored software', desc: 'Custom systems designed around the processes your teams actually run.', btn: 'Explore Software Development', href: 'pages/services/custom-software-development.html' },
        links: [
          { name: 'Software Development', href: 'pages/services/custom-software-development.html', icon: 'code' },
          { name: 'Enterprise Software Development', href: 'pages/services/enterprise-solutions.html', icon: 'building' },
          { name: 'Legacy Modernization', href: 'pages/services/legacy-modernization.html', icon: 'refresh' },
        ],
      },
      {
        id: 'ecommerce',
        label: 'E-Commerce Development',
        icon: 'cart',
        cta: { title: 'Launch an online store', desc: 'Catalogues, checkout, vendor tools, and commerce operations.', btn: 'Explore E-Commerce', href: 'pages/services/ecommerce.html' },
        links: [
          { name: 'E-Commerce Development', href: 'pages/services/ecommerce.html', icon: 'cart' },
          { name: 'Marketplace Development', href: 'pages/services/marketplace-development.html', icon: 'store' },
        ],
      },
      {
        id: 'uiux',
        label: 'UI/UX & Product Design',
        icon: 'palette',
        cta: { title: 'Design the product experience', desc: 'Interfaces, journeys, and design systems for websites and software platforms.', btn: 'Explore UI/UX Design', href: 'pages/services/ui-ux-design.html' },
        links: [
          { name: 'UI/UX & Product Design', href: 'pages/services/ui-ux-design.html', icon: 'palette' },
        ],
      },
      {
        id: 'digital-marketing',
        label: 'Digital Marketing',
        icon: 'megaphone',
        cta: { title: 'Grow with digital marketing', desc: 'Campaigns, content, and channel programmes built around measurable activity.', btn: 'Explore Digital Marketing', href: 'pages/services/promotion.html' },
        links: [
          { name: 'Digital Marketing', href: 'pages/services/promotion.html', icon: 'megaphone' },
          { name: 'Social Media', href: 'pages/services/social-media-marketing.html', icon: 'users' },
          { name: 'Performance Marketing', href: 'pages/services/performance-marketing.html', icon: 'chart' },
        ],
      },
      {
        id: 'seo',
        label: 'SEO',
        icon: 'search',
        cta: { title: 'Improve search visibility', desc: 'Technical, on-page, and content work that helps the right visitors find you.', btn: 'Explore SEO', href: 'pages/services/seo.html' },
        links: [
          { name: 'SEO', href: 'pages/services/seo.html', icon: 'search' },
          { name: 'SEO & Digital Optimization', href: 'pages/services/seo-digital-optimization.html', icon: 'search' },
        ],
      },
      {
        id: 'cloud-hosting',
        label: 'Cloud & Hosting',
        icon: 'cloud',
        cta: { title: 'Host and operate with confidence', desc: 'Cloud environments, hosting, and operational support for live platforms.', btn: 'Explore Cloud & Hosting', href: 'pages/services/cloud-solutions.html' },
        links: [
          { name: 'Cloud & Hosting', href: 'pages/services/cloud-solutions.html', icon: 'cloud' },
          { name: 'Cloud Engineering', href: 'pages/services/cloud-engineering.html', icon: 'cloud' },
          { name: 'Website Maintenance & Support', href: 'pages/services/maintenance-support.html', icon: 'tools' },
        ],
      },
      {
        id: 'ai-emerging',
        label: 'AI & Emerging Technologies',
        icon: 'brain',
        cta: { title: 'Apply AI where it is useful', desc: 'Automation, assistants, and intelligent workflows grounded in real operations.', btn: 'Explore AI Services', href: 'pages/services/ai.html' },
        links: [
          { name: 'AI & Emerging Technologies', href: 'pages/services/ai.html', icon: 'brain' },
          { name: 'AI Development', href: 'pages/services/ai-development.html', icon: 'brain' },
          { name: 'AI Automation', href: 'pages/services/ai-automation.html', icon: 'bolt' },
        ],
      },
      {
        id: 'it-network',
        label: 'IT & Network Solutions',
        icon: 'server',
        cta: { title: 'Strengthen IT operations', desc: 'Consulting, security, and infrastructure support mapped to existing Guudle IT services.', btn: 'Explore IT Consulting', href: 'pages/services/it-consulting.html' },
        links: [
          { name: 'IT & Network Solutions', href: 'pages/services/it-consulting.html', icon: 'server' },
          { name: 'IT Consulting', href: 'pages/services/it-consulting.html', icon: 'briefcase' },
          { name: 'Website Security Services', href: 'pages/services/website-security.html', icon: 'shield' },
        ],
      },
    ],
  },

  industries: {
    label: 'Industries',
    items: [
      { name: 'Healthcare', desc: 'HIPAA-ready platforms & telehealth apps', href: 'pages/industries/healthcare.html', icon: 'heartbeat' },
      { name: 'FinTech', desc: 'Payments, banking & compliance systems', href: 'pages/industries/finance.html', icon: 'bank' },
      { name: 'Real Estate', desc: 'Listings, CRM & property management', href: 'pages/industries/real-estate.html', icon: 'home' },
      { name: 'Education', desc: 'EdTech, LMS & learning platforms', href: 'pages/industries/education.html', icon: 'education' },
      { name: 'Logistics', desc: 'Fleet tracking & supply chain software', href: 'pages/industries/logistics.html', icon: 'truck' },
      { name: 'Retail & eCommerce', desc: 'Stores, marketplaces & omnichannel', href: 'pages/industries/retail.html', icon: 'cart' },
      { name: 'Travel', desc: 'Booking engines & itinerary apps', href: 'pages/industries.html', icon: 'plane' },
      { name: 'Food Delivery', desc: 'On-demand ordering & logistics', href: 'pages/industries.html', icon: 'food' },
      { name: 'On-Demand Services', desc: 'Uber-like platforms & gig economy', href: 'pages/industries.html', icon: 'bolt' },
      { name: 'Gaming', desc: 'Mobile games & interactive experiences', href: 'pages/industries.html', icon: 'game' },
      { name: 'Sports', desc: 'Fan apps, stats & live engagement', href: 'pages/industries.html', icon: 'sport' },
      { name: 'Automotive', desc: 'Connected vehicles & dealer platforms', href: 'pages/industries.html', icon: 'car' },
      { name: 'Construction', desc: 'Project management & field apps', href: 'pages/industries.html', icon: 'building' },
      { name: 'Telecom', desc: 'OSS/BSS & customer self-service', href: 'pages/industries.html', icon: 'signal' },
      { name: 'Insurance', desc: 'Claims, underwriting & policy portals', href: 'pages/industries/insurance.html', icon: 'shield' },
      { name: 'Manufacturing', desc: 'IoT, ERP & shop-floor automation', href: 'pages/industries/manufacturing.html', icon: 'factory' },
      { name: 'SaaS', desc: 'Multi-tenant products & subscription platforms', href: 'pages/industries/saas.html', icon: 'cloud' },
      { name: 'Government', desc: 'Citizen services & public-sector systems', href: 'pages/industries/government.html', icon: 'building' },
      { name: 'Hospitality', desc: 'Booking, guest apps & property operations', href: 'pages/industries/hospitality.html', icon: 'store' },
    ],
  },

  solutions: {
    label: 'Solutions',
    hub: {
      title: 'Business platforms and industry systems',
      desc: 'SaaS, CRM, ERP, healthcare, logistics, finance, government, and analytics platforms.',
      href: 'pages/services/saas-platforms.html',
      btn: 'Explore SaaS Solutions',
    },
    items: [
      { name: 'SaaS Solutions', desc: 'Subscription products and multi-tenant platforms', href: 'pages/services/saas-platforms.html', icon: 'saas' },
      { name: 'CRM Platforms', desc: 'Sales pipelines and customer records', href: 'pages/services/crm-systems.html', icon: 'users' },
      { name: 'ERP Solutions', desc: 'Unified operations and resource planning', href: 'pages/services/erp-platforms.html', icon: 'erp' },
      { name: 'Healthcare Management', desc: 'Hospital, clinic, and care-administration systems', href: 'pages/services/healthcare-platforms.html', icon: 'heartbeat' },
      { name: 'Logistics Management', desc: 'Fleet, delivery, and fulfilment coordination', href: 'pages/services/delivery-platforms.html', icon: 'truck' },
      { name: 'Financial Management', desc: 'Finance operations, payments, and reporting', href: 'pages/services/fintech-platforms.html', icon: 'bank' },
      { name: 'Government Portals', desc: 'Citizen services and public-sector systems', href: 'pages/industries/government.html', icon: 'building' },
      { name: 'Business Management', desc: 'Connected workspace for CRM, projects, and finance', href: 'pages/saas/index.html', icon: 'layers' },
      { name: 'Analytics Platforms', desc: 'Dashboards, KPIs, and operational reporting', href: 'pages/services/analytics-dashboards.html', icon: 'chart-bar' },
    ],
  },

  portfolio: {
    label: 'Portfolio',
    categories: [
      { name: 'Client Projects', href: 'pages/our-work.html', icon: 'briefcase' },
      { name: 'SaaS Platforms', href: 'pages/our-work.html?filter=saas', icon: 'cloud' },
      { name: 'Enterprise Solutions', href: 'pages/our-work.html?filter=enterprise', icon: 'building' },
      { name: 'Mobile Applications', href: 'pages/our-work.html?filter=mobile', icon: 'mobile' },
    ],
    featured: [
      { title: 'Fozam Limited', industry: 'Construction & Interiors', href: 'pages/case-studies/fozam-limited.html' },
      { title: 'Zamzam Decor', industry: 'Interior & Exterior Design', href: 'pages/case-studies/zamzam-decor.html' },
      { title: 'Logistics Management System', industry: 'Logistics Solutions', href: 'pages/portfolio/logistics-management-system.html' },
      { title: 'Guudle Taxi', industry: 'Mobile App Development', href: 'pages/portfolio/guudle-taxi.html' },
    ],
    href: 'pages/our-work.html',
  },

  platform: {
    label: 'Platform',
    tagline: 'One Platform. Every Part of Your Business.',
    support: 'Manage customers, sales, projects, teams, tasks, time and finances from one intelligent business workspace.',
    href: 'pages/saas/index.html',
    modules: [
      { name: 'CRM', desc: 'Customers and account history', href: 'pages/saas/modules/crm.html', icon: 'users' },
      { name: 'Sales', desc: 'Pipeline and opportunities', href: 'pages/saas/modules/sales.html', icon: 'chart' },
      { name: 'Projects', desc: 'Delivery against sold work', href: 'pages/saas/modules/projects.html', icon: 'layers' },
      { name: 'Tasks', desc: 'Team work in one system', href: 'pages/saas/modules/tasks.html', icon: 'list' },
      { name: 'Time Tracking', desc: 'Billable time to invoices', href: 'pages/saas/modules/time-tracking.html', icon: 'clock' },
      { name: 'Estimates', desc: 'Scope and convert work', href: 'pages/saas/modules/estimates.html', icon: 'document' },
      { name: 'Proposals', desc: 'Branded, trackable offers', href: 'pages/saas/modules/proposals.html', icon: 'book' },
      { name: 'Invoicing', desc: 'From time and retainers', href: 'pages/saas/modules/invoicing.html', icon: 'invoice' },
      { name: 'Payments', desc: 'Collect and reconcile', href: 'pages/saas/modules/payments.html', icon: 'bank' },
      { name: 'Automation', desc: 'Rules across the workspace', href: 'pages/saas/modules/automation.html', icon: 'bolt' },
      { name: 'Collaboration', desc: 'Client portal and files', href: 'pages/saas/modules/collaboration.html', icon: 'handshake' },
    ],
    links: [
      { name: 'Overview', href: 'pages/saas/index.html', icon: 'layers' },
      { name: 'Pricing', href: 'pages/saas/pricing.html', icon: 'star' },
      { name: 'Support', href: 'pages/saas/support.html', icon: 'help' },
      { name: 'Start free trial', href: 'pages/saas/register.html', icon: 'rocket' },
      { name: 'Sign in', href: 'pages/saas/login.html', icon: 'users' },
    ],
    experiences: [
      { name: 'Public Platform', desc: 'Product, pricing, and trial', href: 'pages/saas/index.html', icon: 'globe' },
      { name: 'Super Admin', desc: 'Tenants, plans, and revenue', href: 'dashboards/admin/index.html', icon: 'shield' },
      { name: 'Client Workspace', desc: 'CRM and operations', href: 'dashboards/client/index.html', icon: 'briefcase' },
    ],
  },

  company: {
    label: 'Company',
    items: [
      { name: 'About Us', href: 'pages/about.html', icon: 'building' },
      { name: 'Contact Us', href: 'pages/contact.html', icon: 'envelope' },
    ],
  },

  getStarted: {
    label: 'Get Started',
    items: [
      { name: 'Start Your Project', href: 'pages/contact.html#contact-inquiry', icon: 'rocket' },
      { name: 'Request a Consultation', href: 'pages/contact.html', icon: 'briefcase' },
    ],
  },

  resources: {
    label: 'Resources',
    items: [
      { name: 'FAQs', href: 'pages/contact.html', icon: 'help' },
      { name: 'Documentation', href: 'pages/contact.html', icon: 'code' },
      { name: 'Platform Support', href: 'pages/saas/support.html', icon: 'help' },
    ],
  },

  marketing: {
    label: 'Marketing',
    href: 'pages/services/promotion.html',
  },

  trust: [
    { icon: 'shield', text: 'Enterprise Security' },
    { icon: 'award', text: 'Certified Experts' },
    { icon: 'globe', text: 'Dedicated Delivery' },
    { icon: 'rocket', text: 'Quality Delivery' },
  ],
};

