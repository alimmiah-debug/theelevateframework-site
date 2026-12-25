# Critique and audit: preview/excellence-framework

Method: Lighthouse 12 mobile, headless Chrome screenshots at 320, 360, 390, 768, 1024 and 1440 px, console and link checks, reduced-motion check, keyboard check. Impeccable and taste guidance applied by hand from the box copies.

## What was already good
- Clear hero: says what the agency does, for whom, and the next step.
- Honest copy: no invented testimonials, stats, logos or clients. Illustrations are labelled as illustrations.
- Accessibility already scored 100: skip link, landmarks, one H1 per page, labelled iframes, keyboard tabs on the enquiry switch.
- SEO already scored 100: canonicals, OG and Twitter tags, Organization schema, FAQPage on the FAQ page, sitemap and robots.

## Issues found and fixed
1. Performance below 90 on every page (live mobile 69 to 87). Cause: render-blocking Google Fonts CSS plus three or four separate stylesheets. Fix: self-hosted fonts with preload, and one combined stylesheet per page type.
2. Logo images larger than needed and in PNG. Fix: WebP versions with PNG fallback.
3. No custom 404 page. Fix: branded 404.html with links to key pages and noindex.
4. Small tap targets: footer links (19 px high), "On this page" links, menu button (42 px), motion switch, copy button. Fix: minimum 44 px hit areas, look unchanged.
5. Subpages had no breadcrumb schema. Fix: BreadcrumbList added.
6. Some meta descriptions were too long (home 190) or short (privacy 69). Fix: rewritten to about 145 to 160 characters, same meaning.

## Checks after the changes
- No horizontal overflow at any tested width, including 320 px reflow.
- No console errors on any page.
- 189 internal links and references checked: none broken.
- Reduced motion: no content hidden (the only hidden text is the inactive creator form tab, which is meant to be hidden).
- Legal pages: legal wording untouched; only head tags, stylesheet links and logo markup changed.
- Forms: GHL embeds untouched, nothing submitted.

## Left as is, on purpose
- Design style choices the framework's "avoid" list mentions (eyebrow labels, 01/02 numbering, glow) are part of the existing approved brand, so they stay.
