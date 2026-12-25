# Website scorecard: The Elevate Framework            Date: 25 Dec 2026        Bot: Elevate Website Manager
Preview branch: preview/excellence-framework (not live)      Old site: https://theelevateframework.com/ (live, commit 9c22583)

Phase gates
| Phase | Gate | Pass/Fail | Notes |
|---|---|---|---|
| 0 Discovery | Brand snapshot, before scores, competitors | Pass (partial) | Brand tokens recorded in design/DESIGN.md from the live site. Before scores below. Competitor review not repeated: this is a polish pass that keeps the design. |
| 1 Strategy | Sitemap, keywords, outlines, CTAs | Pass | strategy/02-strategy.md. URLs unchanged. |
| 2 Design | DESIGN.md, brand match, contrast | Pass | Existing brand kept. Token contrast passes AA. |
| 3 Copy | Edited, no invented claims, CTAs | Pass | Page copy unchanged. No testimonials, stats, logos or client claims. No creator names on the site. |
| 4 Build | Responsive, reduced motion, budget | Pass | No horizontal scroll at 320, 360, 390, 768, 1024, 1440. Reduced motion keeps all content visible. No console errors. |
| 5 SEO | On-page, schema, sitemap, SEO 100 | Pass | SEO 100 on all pages. Breadcrumb schema added to subpages. Custom 404 added. |
| 6 Conversion | Forms, contact links, tracking | Pass (with note) | GHL form embeds and endpoints unchanged and not submitted. mailto links unchanged. No analytics on the site. |
| 7 QA | All QA checks | Pass | See below and qa/critique.md. |
| 8 Launch | Approved, live checks | Pending | Not done. Needs Alim's explicit yes. |
| 9 Handover | Report and README | Pending | After launch approval. |

Lighthouse (mobile)
Before = live https://theelevateframework.com/. After = this branch served locally with npx serve.

| Page | Perf before | Perf after | SEO before | SEO after | A11y before | A11y after | BP before | BP after |
|---|---|---|---|---|---|---|---|---|
| Home | 81 | 99 | 100 | 100 | 100 | 100 | 100 | 100 |
| For brands | 74 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| For creators | 84 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| FAQ | 69 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Privacy | 69 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Terms | 87 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |

After scores are from run 1 of 3. Across 3 runs, home was 99 each time and other pages 99 to 100.
Fairness note: a local server is faster than the live host. The unchanged live site served locally scored Performance 82 (home) and 91 (other pages), so the gain from these changes is real, but live scores after any future launch should be re-measured on the live URL.
LCP after: home 2.0 s, other pages 1.7 s. CLS after: 0 on all pages.

Targets: Performance 90+, SEO 100, Accessibility 95+, Best Practices 95+. All met on the preview.

Open issues
| Issue | Severity | Fix | Status |
|---|---|---|---|
| Homepage loads GoHighLevel forms and a Cloudflare check (third-party weight) | Low | Leave as is: forms must not change | Noted |
| Live host response time (TTFB about 1 s on GitHub Pages) | Low | Re-measure after launch | Noted |
| Page titles are 68 to 78 characters, a little over the 50 to 60 guide | Low | Optional shortening, needs Alim's view as it changes search snippets | Open, optional |
| Analytics / consent | Low | None on site now | [CONFIRM WITH ALIM] if analytics is wanted |
