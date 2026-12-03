# Creator content and website finalization audit

Date: 3 December 2026. Scope: all five creators currently in the IMPRIO roster, their supplied commercial information, and the website's shared mobile/desktop behaviour.

## Pricing coverage

There are 25 published offers across the five profiles. Amounts retain the currencies in their sources.

| Creator | Rates included |
| --- | --- |
| Mehul Mohan | YouTube integration $1,500; four integrations $4,000 total ($1,000 each); dedicated video $5,000; other platform packages on request |
| Prithwiraj Ghosh / PR75K | Dedicated video ₹2,00,000; regular-video integration ₹1,20,000; YouTube Short ₹90,000 |
| Punit Chawla | YouTube integration $1,000; Short $600; Instagram Reel $700, Story $250, feed post $500; LinkedIn post $800; article $600; short-content bundle $1,000 total; YouTube promotion bundle $2,000 total; LinkedIn bundle $1,200 total |
| TechVishal VSB | Dedicated video ₹25,000; Shorts/Reel ₹15,000; 30-day usage ₹10,000 |
| Coding With Sagar | Dedicated video ₹3,50,000; integration ₹1,75,000; YouTube Short ₹1,20,000; Instagram Reel ₹1,00,000; carousel/static post ₹70,000 |

Sources: [original three-creator intake](creator-intake-2026-11-26.md), [Mehul intake](mehul-mohan-creator-intake-2026-12-02.md), [Prithwiraj brief and original message](prithwiraj-ghosh-webpage-brief.md), and [later public-source verification](creator-profile-sources-2026-12-02.md).

## Additional information checked

- **Mehul:** 60–180-second mid-roll duration; four-integration unit and total prices; custom description, tracking URL and pinned comment; 12–15-minute dedicated format subject to brief review; X, YouTube short-form and Instagram options; TrustedRouter and OpenMAIC examples; team-reported video views, clearly attributed.
- **Prithwiraj:** all three supplied YouTube formats; correct PR75K channel identity; audience counts and linked work; Recall and GoHighLevel paid-promotion examples from original YouTube disclosures. His supplied message does not establish lengths, usage terms, bundles, or sponsorship prices for other platforms.
- **Punit:** added the three bundles missing from the initial profile. Added description/onscreen placement for integrations, 24-hour Story duration, permanent feed post/article scope, and short-bundle DM automation. Expanded his creator-reported partnership list. His public Passionfroot page was retrieved again on 3 December and confirms the three bundle prices and components.
- **TechVishal:** the 30-day usage offer remains visible alongside the content fees. Platform scope for Shorts/Reel and whether usage is additional remain matters for the final quote. Personal phone numbers remain in the internal intake rather than the public profile.
- **Sagar:** retained the creator-supplied INR rates. Added his media-kit collaboration process and clarified that the public kit has separate USD offers. Existing linked brand work and attributed campaign highlights remain visible.

The public media kits contain some metrics without clear reporting periods and some conflicting sales claims. Those are not presented as current verified averages, conversion rates, or performance guarantees. The [Sagar media-kit review](coding-with-sagar-media-kit-review-2026-11-29.md) documents the specific conflicts. This audit does not replace the supplied INR rates with his separate USD offers.

All 21 distinct linked YouTube examples in the creator content resolved through YouTube oEmbed during this audit, with the expected creator names.

## Bugs reproduced and fixed

### Desktop creator carousel interrupted vertical scrolling

The hydrated carousel cancelled a vertical wheel event while it had room to move horizontally. This prevented ordinary page scrolling over the cards. Removed the wheel interception and retained native horizontal scrolling, mouse dragging, and arrow controls.

### Sticky creator navigation overlapped the header

At 1440px, the rendered header ended at 79px while the profile navigation was pinned at 61px, placing 18px of the profile bar behind the header. The header now publishes its measured height through a CSS variable maintained by ResizeObserver. The profile bar uses that height, including changes in viewport size or mobile menu state.

### Campaign button padding was not clickable

The shared Button `asChild` implementation styled a wrapping span rather than the underlying link. The header campaign button measured 203px visually but its actual link was only 153px wide. The component now applies its styles and props to the child link, so the padded area is interactive and the focus indicator belongs to the link itself.

### Production builds skipped type errors

Removed `typescript.ignoreBuildErrors: true`. Production builds now run Next.js TypeScript validation instead of silently omitting it.

### Production requested an unavailable analytics script

The production browser requested `/_vercel/insights/script.js`, which returned HTTP 404 on this non-Vercel setup and logged a browser console error. The Vercel Analytics component now renders only for production deployments with `VERCEL=1`. It does not request an unsupported analytics endpoint on the current setup.

## Browser verification

A Linux desktop Chromium 141 browser was run inside the local Ubuntu container and driven through Playwright/CDP. This is a desktop browser engine, with explicit viewport sizes; it is not a physical Windows/macOS device or an on-device Android Chrome test.

The initial sweep covered the homepage, brand page, creator page, and all five profile pages at 360, 980, 1440, and 1920px in light mode with reduced motion. All 32 page/viewport checks passed for document overflow, clipped paragraph/heading content, and header horizontal overlap. The 360px context also enabled mobile/touch emulation. Desktop and mobile screenshots were inspected.

The initial interactive checks passed for carousel arrows, FAQ expansion, Mehul's enquiry draft, and mobile menu/Escape behaviour.

All 32 follow-up layout checks passed at 320, 768, 1024, and 1440px in dark mode with normal motion. The creator-page checks measured the sticky bar against the actual header; the creator landing page's headings were also scrolled into view to verify reveal behaviour.

Focused regression checks after the fixes passed:

- Physical vertical mouse-wheel scrolling moves the page over the creator carousel; horizontal mouse-wheel scrolling still moves the carousel.
- Clicking 4px inside the campaign button's padded corner reaches the underlying anchor and navigates to the enquiry section.
- Prithwiraj's prepared enquiry draft includes his name. This only prepares a local draft; no email was sent.
- The profile bar starts at 65px with a 65px header at 360px width, and at 79px with a 79px header at 768, 1024, and 1440px widths.
- The mobile menu opens and closes with Escape after the header changes.

The button navigation check waits for the actual URL change. An earlier test read the URL only 200ms after the click and timed out too early in this slow container; waiting for navigation confirmed the padded link works.

## Build and runtime checks

TypeScript validation passed, and the final production build generated all website/profile routes with type checking enabled. Production HTTP checks passed for all eight public routes, all 26 referenced image assets, expected pricing/inclusion text, and section-link targets. An unknown creator returned HTTP 404.

After the analytics fix, the rebuilt production application was opened in Chromium at 1440px on Prithwiraj's profile and at 360px on the homepage. Both passed with no JavaScript exceptions, browser console errors, failed HTTP resources, or requests to the unsupported analytics endpoint. The production profile's sticky header/navigation measured 79px/79px.

## Local preview

Development preview: `http://localhost:3000`.

Production preview, without the development toolbar: `http://localhost:3001`. Both servers are left running for local review.

The Termux CLI environment supplies a conflicting library path. Use a command-local workaround when starting Node tooling:

```sh
env -u LD_LIBRARY_PATH npm run dev -- --webpack --hostname 127.0.0.1
```

No deployment or commit is performed by this audit.
