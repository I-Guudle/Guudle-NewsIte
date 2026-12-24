/**
 * Guudle IT Solutions — Enterprise Mega Menu Data (Apptunix-inspired)
 */
window.GuudleMegaMenu = {
  services: {
    label: 'Services',
    sections: [
      {
        id: 'ai-emerging',
        label: 'AI & Emerging Tech',
        icon: 'brain',
        cta: { title: 'Build AI-Powered Enterprise Solutions', desc: 'From LLMs to automation — ship intelligent products faster.', btn: 'Explore AI Services', href: 'pages/services/ai.html' },
        links: [
          { name: 'AI & Emerging Technologies', href: 'pages/services/ai.html', icon: 'brain' },
          { name: 'AI Development', href: 'pages/services/ai-development.html', icon: 'brain' },
          { name: 'Generative AI Development', href: 'pages/services/generative-ai.html', icon: 'sparkles' },
          { name: 'AI Agent Development', href: 'pages/services/ai-agent-development.html', icon: 'robot' },
          { name: 'AI Multi-Agent Systems', href: 'pages/services/ai-multi-agent-agents.html', icon: 'robot' },
          { name: 'AI Automation', href: 'pages/services/ai-automation.html', icon: 'bolt' },
          { name: 'Conversational AI', href: 'pages/services/conversational-ai.html', icon: 'chat' },
          { name: 'Machine Learning Solutions', href: 'pages/services/machine-learning.html', icon: 'chart' },
          { name: 'Computer Vision', href: 'pages/services/computer-vision.html', icon: 'eye' },
          { name: 'RPA Development', href: 'pages/services/rpa-development.html', icon: 'cogs' },
          { name: 'AI Consulting', href: 'pages/services/ai-consulting.html', icon: 'briefcase' },
          { name: 'AI Integration', href: 'pages/services/ai-integration.html', icon: 'plug' },
          { name: 'Enterprise AI Solutions', href: 'pages/services/enterprise-ai.html', icon: 'building' },
          { name: 'AI Product Engineering', href: 'pages/services/ai-product-engineering.html', icon: 'layers' },
          { name: 'LLM Development', href: 'pages/services/llm-development.html', icon: 'code' },
          { name: 'RAG Development', href: 'pages/services/rag-development.html', icon: 'database' },
        ],
      },
      {
        id: 'product-engineering',
        label: 'Mobile App Development',
        icon: 'code',
        default: true,
        cta: { title: 'Launch Your Mobile App Faster', desc: 'Custom, enterprise, and on-demand mobile solutions built for iOS, Android, and cross-platform growth.', btn: 'Start Your Project', href: 'pages/contact.html' },
        links: [
          { name: 'Custom Mobile App Development', href: 'pages/services/custom-mobile-app-development.html', icon: 'mobile' },
          { name: 'Enterprise Mobile App Development', href: 'pages/services/enterprise-mobile-app-development.html', icon: 'building' },
          { name: 'Startup App Development', href: 'pages/services/startup-app-development.html', icon: 'rocket' },
          { name: 'Business Mobile Applications', href: 'pages/services/business-mobile-applications.html', icon: 'briefcase' },
          { name: 'Consumer Mobile Applications', href: 'pages/services/consumer-mobile-applications.html', icon: 'users' },
          { name: 'On-Demand App Development', href: 'pages/services/on-demand-app-development.html', icon: 'bolt' },
        ],
      },
      {
        id: 'enterprise',
        label: 'SaaS Applications',
        icon: 'building',
        cta: { title: 'Build SaaS Applications That Scale', desc: 'Subscription products, CRM, ERP, and cloud platforms engineered around how your business works.', btn: 'Explore SaaS Applications', href: 'saas.html' },
        links: [
          { name: 'Enterprise Software Development', href: 'pages/services/enterprise-solutions.html', icon: 'building' },
          { name: 'ERP Development', href: 'pages/services/erp.html', icon: 'erp' },
          { name: 'CRM Development', href: 'pages/services/crm.html', icon: 'users' },
          { name: 'HRMS Development', href: 'pages/services/hrms.html', icon: 'users' },
          { name: 'Legacy Modernization', href: 'pages/services/legacy-modernization.html', icon: 'refresh' },
          { name: 'Cloud Engineering', href: 'pages/services/cloud-engineering.html', icon: 'cloud' },
          { name: 'Digital Transformation', href: 'pages/services/digital-transformation.html', icon: 'chart' },
          { name: 'IT Consulting', href: 'pages/services/it-consulting.html', icon: 'briefcase' },
          { name: 'Workflow Automation', href: 'pages/services/workflow-automation.html', icon: 'workflow' },
          { name: 'Business Intelligence Solutions', href: 'pages/services/business-intelligence.html', icon: 'chart-bar' },
          { name: 'Enterprise Mobility Solutions', href: 'pages/services/enterprise-mobility.html', icon: 'mobile' },
          { name: 'Data Engineering', href: 'pages/services/data-engineering.html', icon: 'database' },
        ],
      },
      {
        id: 'business-platform',
        label: 'Business Platform',
        icon: 'layers',
        cta: { title: 'One Platform. Every Part of Your Business.', desc: 'CRM, projects, time, invoicing, and client collaboration — connected in one GUUDLE workspace.', btn: 'Explore the Platform', href: 'pages/saas/index.html' },
        links: [
          { name: 'GUUDLE Business Operating Platform', href: 'pages/saas/index.html', icon: 'layers' },
          { name: 'CRM Module', href: 'pages/saas/modules/crm.html', icon: 'users' },
          { name: 'Sales & Pipeline', href: 'pages/saas/modules/sales.html', icon: 'chart' },
          { name: 'Projects & Tasks', href: 'pages/saas/modules/projects.html', icon: 'list' },
          { name: 'Invoicing & Payments', href: 'pages/saas/modules/invoicing.html', icon: 'invoice' },
          { name: 'Pricing', href: 'pages/saas/pricing.html', icon: 'star' },
          { name: 'Start Free Trial', href: 'pages/saas/register.html', icon: 'rocket' },
          { name: 'Sign In', href: 'pages/saas/login.html', icon: 'users' },
        ],
      },
      {
        id: 'web-development',
        label: 'Web Development Services',
        icon: 'globe',
        cta: { title: 'Build Enterprise-Grade Web Experiences', desc: 'Custom websites, e-commerce, CMS, and full-stack platforms.', btn: 'Request a Quote', href: 'pages/contact.html' },
        links: [{ name: 'Website Development', href: 'pages/services/website-development.html', icon: 'globe' }],
      },
      {
        id: 'marketing',
        label: 'Marketing',
        icon: 'megaphone',
        cta: { title: 'Grow Your Brand With Data-Driven Marketing', desc: 'SEO, paid ads, social, and marketplace growth — campaigns built for measurable ROI.', btn: 'Explore Marketing', href: 'pages/services/promotion.html' },
        links: [
          { name: 'Promotion', href: 'pages/services/promotion.html', icon: 'megaphone' },
          { name: 'SEO', href: 'pages/services/seo.html', icon: 'search' },
          { name: 'Social Media', href: 'pages/services/social-media-marketing.html', icon: 'users' },
          { name: 'Influencer Marketing', href: 'pages/services/influencer-marketing.html', icon: 'star' },
          { name: 'Performance Marketing', href: 'pages/services/performance-marketing.html', icon: 'chart' },
          { name: 'Google Ads Management', href: 'pages/services/google-ads-management.html', icon: 'search' },
          { name: 'Meta Ads Management', href: 'pages/services/meta-ads-management.html', icon: 'window' },
          { name: 'Search Engine Ads', href: 'pages/services/search-engine-ads.html', icon: 'bolt' },
          { name: 'Bundle Marketing', href: 'pages/services/bundle-marketing.html', icon: 'layers' },
          { name: 'E-mail Marketing', href: 'pages/services/email-marketing.html', icon: 'envelope' },
          { name: 'WhatsApp Marketing', href: 'pages/services/whatsapp-marketing.html', icon: 'chat' },
          { name: 'SMS Marketing', href: 'pages/services/sms-marketing.html', icon: 'mobile' },
          { name: 'Marketplace', href: 'pages/services/marketplace.html', icon: 'store' },
          { name: 'E-commerce Management', href: 'pages/services/ecommerce-management.html', icon: 'cart' },
          { name: 'Product Listing', href: 'pages/services/product-listing.html', icon: 'bag' },
          { name: 'Marketplace SEO', href: 'pages/services/marketplace-seo.html', icon: 'search' },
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
      title: 'Business Outcomes & Digital Platforms',
      desc: 'Platforms engineered for measurable revenue, efficiency, and growth.',
      href: 'pages/services/business-outcomes-digital-platforms.html',
      btn: 'Explore All Solutions',
    },
    items: [
      { name: 'AI-Powered Automation', desc: 'Intelligent workflows that reduce manual work', href: 'pages/services/ai-powered-automation.html', icon: 'brain' },
      { name: 'Enterprise Digital Transformation', desc: 'Modernize legacy systems at scale', href: 'pages/services/enterprise-digital-transformation.html', icon: 'building' },
      { name: 'GUUDLE Business Operating Platform', desc: 'One connected workspace for CRM, projects, time, and finance', href: 'pages/saas/index.html', icon: 'layers' },
      { name: 'SaaS Platforms', desc: 'Custom subscription products with multi-tenant architecture', href: 'pages/services/saas-platforms.html', icon: 'saas' },
      { name: 'Marketplace Solutions', desc: 'Multi-vendor commerce & booking platforms', href: 'pages/services/marketplace-solutions.html', icon: 'store' },
      { name: 'CRM Systems', desc: 'Sales pipelines & customer 360 views', href: 'pages/services/crm-systems.html', icon: 'users' },
      { name: 'ERP Platforms', desc: 'Unified operations & resource planning', href: 'pages/services/erp-platforms.html', icon: 'erp' },
      { name: 'On-Demand Apps', desc: 'Real-time matching & fulfillment', href: 'pages/services/on-demand-apps.html', icon: 'bolt' },
      { name: 'Delivery Platforms', desc: 'Last-mile logistics & tracking', href: 'pages/services/delivery-platforms.html', icon: 'truck' },
      { name: 'FinTech Platforms', desc: 'Secure payments & financial products', href: 'pages/services/fintech-platforms.html', icon: 'bank' },
      { name: 'Healthcare Platforms', desc: 'Patient portals & clinical workflows', href: 'pages/services/healthcare-platforms.html', icon: 'heartbeat' },
      { name: 'eCommerce Systems', desc: 'Shopify, Magento, WooCommerce & custom', href: 'pages/services/ecommerce-systems.html', icon: 'cart' },
      { name: 'AI Chatbots', desc: 'Support automation & conversational UX', href: 'pages/services/ai-chatbots.html', icon: 'chat' },
      { name: 'Analytics Dashboards', desc: 'BI, KPIs & real-time reporting', href: 'pages/services/analytics-dashboards.html', icon: 'chart-bar' },
    ],
  },

  portfolio: {
    label: 'Our Work',
    categories: [
      { name: 'View Our Work', href: 'pages/our-work.html#ow-work', icon: 'briefcase' },
      { name: 'Fozam Limited', href: 'pages/case-studies/fozam-limited.html', icon: 'building' },
      { name: 'Zamzam Decor', href: 'pages/case-studies/zamzam-decor.html', icon: 'building' },
      { name: 'AECBED', href: 'pages/case-studies/aecbed.html', icon: 'building' },
      { name: 'Kuulow', href: 'pages/case-studies/kuulow.html', icon: 'building' },
    ],
    featured: [
      { title: 'Fozam Limited', industry: 'Construction & Interiors', href: 'pages/case-studies/fozam-limited.html' },
      { title: 'Zamzam Decor', industry: 'Interior & Exterior Design', href: 'pages/case-studies/zamzam-decor.html' },
      { title: 'AECBED', industry: 'Environment & Conservation', href: 'pages/case-studies/aecbed.html' },
      { title: 'Kuulow', industry: 'Non-Profit & Community', href: 'pages/case-studies/kuulow.html' },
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
      { name: 'Client Testimonials', href: 'pages/testimonials.html', icon: 'star' },
      { name: 'Our Process', href: 'pages/our-process.html', icon: 'workflow' },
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

(function applyWebDevMegaSection() {
  if (!window.GuudleWebDevSection) return;
  const sections = window.GuudleMegaMenu.services.sections;
  const idx = sections.findIndex((s) => s.id === 'web-development');
  if (idx !== -1) sections[idx] = window.GuudleWebDevSection;
})();
