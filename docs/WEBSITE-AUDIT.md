# Guudle IT Solutions — Website Audit

**Date:** 24 December 2026  
**Live site:** https://guudle.com/  
**Workspace branch:** `migration/nextjs-saas`  
**Public stack:** Classic HTML5, Tailwind CSS (CDN), vanilla JavaScript. The Next.js app under `src/` is a migration application and is **not** the live public site.

This audit was completed before portfolio modifications. The portfolio work required by sections 3–4 was then implemented. Later brief sections that were not supplied with this task are listed at the end and were not implemented.

---

## 1. Structure and directories

| Area | Path | Notes |
| --- | --- | --- |
| Homepage | `index.html` | Live public homepage |
| Core pages | `pages/*.html` | About, contact, our work, industries, technology, technologies, blog, testimonials, process |
| Services | `pages/services/` | 108 service landing pages |
| Industries | `pages/industries/` | 11 industry pages |
| Case studies | `pages/case-studies/` | 45 generated shells driven by `assets/js/our-work-data.js` |
| SaaS marketing | `pages/saas/` | Platform, pricing, support, module pages |
| Shared UI | `assets/js/components.js`, `mega-menu-*.js` | Header, footer, mega menu, chatbot |
| Portfolio data | `assets/js/our-work-data.js`, `our-work.js`, `case-study.js` | Catalogue, listing, detail renderer |
| Contact | `assets/js/contact-form.js`, Supabase table `Guudleitsolutions` | Classic-site enquiries |
| Preview | `tools/preview-server.mjs` | `http://127.0.0.1:8877` |
| Migration app | `src/`, Prisma, Docker, GitHub Actions | Not the live public marketing site |
| Deployment (live) | Cloudflare + LiteSpeed on `guudle.com` | Classic files served as static HTML |

`pages/portfolio.html` redirects to `pages/our-work.html`.  
`assets/js/portfolio.js` is a leftover catalogue and is not loaded by current HTML pages.

There is no `robots.txt` or `sitemap.xml` at the classic site root.

---

## 2. Pages to retain

Keep these working public surfaces and their shared components:

- Homepage `index.html`, including hero enquiry form and Supabase wiring
- About, contact, our process, industries hub and industry pages
- Service landing collection and shared service CSS/JS
- Technology / technologies pages
- Our Work listing `pages/our-work.html` and the case-study renderer
- SaaS HTML marketing pages, unless a later brief replaces them
- Header, mega menu, footer, skip links, chatbot placeholder
- Contact / enquiry forms and the approved Supabase project
- Real client case studies that still match live businesses (after factual correction)

---

## 3. Pages that required redesign

These items were identified before modifications. Status after the sections 3–4 work is noted.

| Page / area | Why it needed work | Status after this task |
| --- | --- | --- |
| `pages/case-studies/zamzam-decor.html` | Previously described as premium home-décor **e-commerce**. Live site is an interior and exterior design practice in Nairobi. | Redesigned from the live site. |
| `pages/case-studies/kuulow.html` | Previously described as a national health-exchange / UDHES / FHIR platform at `kuulow.org`. The brief URL is `https://kuulow.com/`, which presents KUULOW FOUNDATION. | Redesigned and pointed at `https://kuulow.com/`. |
| Our Work listing and featured pins | Needed to surface the four real client showcases and drop removed names. | Updated. |
| Mega menu “Our Work” | Previously a single generic link. | Now a dropdown to the four showcases. |
| Homepage | No dedicated portfolio strip in the current `index.html`; later sections of the brief may add one. | Unchanged in this task. |
| Case-study template | Needed desktop and mobile screenshots, Visit Website, and verified-only technology fields. | Renderer updated. |
| Footer social links | Point at generic `linkedin.com`, `twitter.com`, `facebook.com`, `youtube.com` rather than Guudle profiles. | Remaining gap. |
| Several older case studies | Still rely on third-party screenshot proxies (`s0.wp.com/mshots`) and stock photography. Out of scope except for the four named clients. | Remaining gap. |

---

## 4. Pages / portfolio entries that had to be removed

These outdated / placeholder listings were removed from public pages, catalogue data, the case-study generator, and related HTML shells:

| Entry | Former paths | Reason |
| --- | --- | --- |
| Web Development Malma1 | `pages/case-studies/malma1.html`, `our-work-data.js`, generator | Outdated / placeholder client listing |
| Web Development Pure Myrrh | `pages/case-studies/pure-myrrh.html`, data, generator | Outdated / placeholder client listing |
| E-Commerce Gojuno | `pages/case-studies/gojuno.html`, data, generator | Outdated / placeholder client listing |

After removal, those case-study URLs return 404 on the local preview. Public HTML/JS/CSS no longer contain those project names. This audit keeps the historical names only as a record of what was removed.

`Malmal` (`malmal1.com`) is a different catalogue entry and was **not** the Malma1 placeholder named in the brief. It remains in the catalogue.

Fozam Limited and AECBED were **absent** from the repository before this work.

---

## 5. New pages that were developed

| Showcase | Path | Live URL |
| --- | --- | --- |
| Fozam Limited | `pages/case-studies/fozam-limited.html` | https://fozamltd.com/ |
| AECBED | `pages/case-studies/aecbed.html` | https://aecbed.org/ |
| Zamzam Decor (redesign) | `pages/case-studies/zamzam-decor.html` | https://zamzamdecor.com/ |
| Kuulow (redesign) | `pages/case-studies/kuulow.html` | https://kuulow.com/ |

Also required:

- Desktop and mobile screenshots under `assets/images/portfolio/`
- Updated Our Work listing, featured cinema rows, noscript index, and mega-menu references
- `docs/WEBSITE-AUDIT.md` (this report)

Later brief sections (full visual redesign, new marketing pages, careers, sitemap, and similar) were **not** included in the current instruction set and are not started here.

---

## 6. Broken functionality to repair

| Issue | Evidence | Action in this task |
| --- | --- | --- |
| Wrong Kuulow identity and domain | Catalogue used `kuulow.org` and health-exchange claims | Repaired: showcase now uses `https://kuulow.com/` and the live foundation site |
| Wrong Zamzam Decor category | Listed as WooCommerce e-commerce | Repaired: recast as interior / exterior design website |
| Missing Fozam and AECBED | No repo matches | Repaired: professional showcases added |
| Placeholder / outdated projects | Malma1, Pure Myrrh, Gojuno | Repaired: names, pages, and data removed |
| Screenshot dependency | WordPress mShots remote captures | Repaired for the four named clients with local captures |
| Unverified technology claims | WordPress, WooCommerce, React, Node.js listed without source evidence | Repaired for the four named clients: only public HTML signals plus labelled placeholders |
| Generic social URLs | Footer links to network homepages | Remaining gap; real profile URLs were not supplied |
| Missing sitemap / robots | No classic-site files | Remaining gap for a later SEO section |
| Careers page | README mentions careers; `pages/careers.html` is missing | Remaining gap |
| Dual catalogues | `portfolio.js` unused vs `our-work-data.js` | Leftover Zamzam copy in unused `portfolio.js` was corrected |
| GitHub sync incomplete | Many legitimate Next.js / docs / asset files still untracked | Include remaining legitimate files after verified portfolio work; exclude secrets and junk archives |

Contact forms and Supabase integration were inspected and left unchanged.

---

## 7. Reusable components

- `assets/js/components.js` — header, footer, mobile nav, chatbot mount
- `assets/js/mega-menu-data.js`, `mega-menu-webdev-data.js`, `mega-menu-render.js`
- `assets/js/our-work-data.js` — single source of truth for case studies
- `assets/js/our-work.js` — filters, cinema rows, collection cards
- `assets/js/case-study.js` — detail page renderer
- `assets/css/our-work.css`, `enterprise-system.css`, `site-unified.css`, `styles.css`
- `assets/js/contact-form.js` and Supabase config pair
- `tools/generate-case-studies.js` — HTML shells for case studies
- Shared skip link, header/footer placeholders, Tailwind config

---

## 8. Navigation, forms, SEO, accessibility, performance

**Header / nav:** Shared injected header with mega menus for services, platform, and Our Work. Mobile hamburger is present.

**Footer:** Shared injected footer with contact details and social icons. Social destinations are generic.

**Forms:** Homepage `#hero-contact-form`, contact `#inquiry-form`, service forms, SaaS forms, and offer popup post through `GuudleContact` to Supabase `Guudleitsolutions`. Local publishable config is gitignored.

**SEO:** Most pages have title, description, canonical, Open Graph, and JSON-LD. Case-study shells are indexable. No sitemap or robots file was found. `pages/portfolio.html` is correctly `noindex` with a redirect.

**Accessibility:** Skip links, landmarks, and some ARIA labels exist. Case-study content is JS-rendered; noscript fallbacks exist on shells.

**Performance:** Tailwind CDN, Font Awesome CDN, Google Fonts, AOS, and remote screenshot proxies add third-party weight. Local portfolio screenshots reduce that for the four named clients.

**Images / logos:** Brand logos live under `logo/`. Several unused root images and archives are present in the workspace and should stay out of GitHub.

---

## 9. GitHub and deployment

- Remote: `https://github.com/I-Guudle/Guudle-NewsIte.git`
- Current branch: `migration/nextjs-saas` (tracks origin)
- Live public site last-modified header during audit: 22 December 2026; served by Cloudflare / LiteSpeed
- GitHub Actions workflow currently verifies the Next.js / Prisma app, not the classic HTML site
- Docker image still copies `pages`, `assets`, and `dashboards` for the classic site

---

## 10. Client-site review used for the new showcases

Public information only. No performance statistics or unverified delivery claims were copied into the portfolio.

| Client | Live URL | What the public site shows | Verified front-end signals |
| --- | --- | --- | --- |
| Fozam Limited | https://fozamltd.com/ | Construction, interiors, and project delivery; Nairobi; services from interior design through handover | HTML, Tailwind CSS CDN, Google Fonts |
| Zamzam Decor | https://zamzamdecor.com/ | Interior and exterior design in Nairobi; quote / site-visit CTAs; project gallery | HTML, Tailwind CSS CDN, site JavaScript |
| AECBED | https://aecbed.org/ | Conservation and blue-economy organisation in Somalia; programme and contact pages; footer credit “DEVELOPED: GUUDLE IT SOLUTIONS” | HTML, CSS, JavaScript, Google Fonts |
| Kuulow | https://kuulow.com/ | KUULOW FOUNDATION humanitarian site: education, healthcare, water, campaigns, donation path | HTML, Tailwind CSS CDN, Font Awesome, site JavaScript |

Where a fact is not on the live site or in Guudle delivery notes, the showcase uses a labelled editable placeholder.

---

## 11. Remaining gaps (later brief sections not in this message)

The current instruction covered sections 1–4 only (investigation, audit, portfolio replacement, client showcase redesign). Not implemented here:

- Any later redesign of homepage, services, or brand system beyond portfolio work
- New pages not named in sections 3–4
- Sitemap / robots / careers / social-profile corrections unless required to remove old project names
- Full replacement of remaining stock or mShots imagery across the rest of the catalogue
- Next.js public-site cutover

---

## 12. Audit conclusion

The live product is the classic HTML site. Portfolio architecture is reusable. Sections 3–4 were completed as factual portfolio work: three outdated names were removed, Fozam Limited and AECBED were added, and Zamzam Decor and Kuulow were rewritten from the live sites without invented claims.
