export const featuredServices = [
  { slug: "web-design", title: "Web Design and Development", file: "pages/services/website-development.html" },
  { slug: "mobile-apps", title: "Mobile Application Development", file: "pages/services/custom-mobile-app-development.html" },
  { slug: "software", title: "Software Development", file: "pages/services/custom-software-development.html" },
  { slug: "crm-saas", title: "CRM and Project Management SaaS", file: "pages/services/saas-platforms.html" },
  { slug: "digital-marketing", title: "Digital Marketing and SEO", file: "pages/services/seo.html" },
  { slug: "ecommerce", title: "E-Commerce Solutions", file: "pages/services/ecommerce.html" },
  { slug: "cms", title: "CMS Solutions", file: "pages/services/cms.html" },
  { slug: "data", title: "Data Solutions", file: "pages/services/data-analytics.html" },
  {
    slug: "network",
    title: "Network Solutions",
    file: "pages/services/website-security.html",
    note: "The published page closest to network work is the existing website security service. The description below is taken from that page.",
  },
  { slug: "hosting-cloud", title: "Hosting and Cloud Solutions", file: "pages/services/cloud-solutions.html" },
  { slug: "ai", title: "AI and Emerging Technologies", file: "pages/services/ai-development.html" },
] as const;

export type FeaturedService = (typeof featuredServices)[number];

export function findFeaturedService(slug: string) {
  return featuredServices.find((service) => service.slug === slug);
}
