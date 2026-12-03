# Mehul Mohan and Prithwiraj Ghosh — implementation sources

Checked 2 December 2026. This supplements the original briefs; their earlier missing-data lists describe the state before this research.

## Mehul Mohan

- [Official YouTube channel](https://www.youtube.com/@mehulmpt): public page header returned **474K subscribers and 754 videos**. The channel biography describes software, security, web development, AI, and system design, and identifies Mehul as founder of Codedamn and Fermion.
- [Creator website](https://mehulmohan.com/): lists **33K X followers, 33.7K Instagram followers, and 19K LinkedIn followers**. These are creator-published website figures, not independently refreshed counts from those platforms. The site lists an older YouTube count of 473K; the profile uses the newer direct YouTube observation.
- The supplied TrustedRouter and OpenMAIC links, formats, commercial inclusions, prices, and team-reported 113K+/130K+ video views are retained from the user-provided message. These views have no stated measurement date and are labelled as team-reported.
- The two actual video titles were confirmed using YouTube oEmbed.

## Prithwiraj Ghosh / PR75K

- [His LinkedIn profile](https://in.linkedin.com/in/pr75k) identifies Prithwiraj Ghosh with PR75K Media and his technology channel. [PR75K Media](https://www.linkedin.com/company/pr75k) links the official YouTube handle.
- [Official YouTube channel](https://www.youtube.com/@PR75K): public page header returned **193K subscribers and 687 videos**. Channel name: **Prithwiraj | PR75K**. Description: productivity, technology, and life. The current videos show iPad workflows, gadgets, comparisons, and software tutorials.
- [Instagram](https://www.instagram.com/pr75k/): public profile metadata returned **3,840 followers**, identifies Prithwiraj Ghosh, and describes productivity/technology content. Its older 180K+ YouTube bio figure is not used.
- [iPad setup](https://www.youtube.com/watch?v=aRRI3jbUzS0): original video and description demonstrate an iPad-based work setup. This is an editorial style example, not a claim of sponsorship by the hardware brands shown.
- [Recall example](https://www.youtube.com/watch?v=6XsSUNzR8Ng&t=10s): original YouTube player response contains an **Includes paid promotion** disclosure; description features Recall, a creator URL/code, and a segment starting at 0:10.
- [GoHighLevel walkthrough](https://www.youtube.com/watch?v=vZ1nXGRmrlg): original YouTube player response contains an **Includes paid promotion** disclosure; description has a creator-specific trial link and a detailed platform walkthrough.
- [Notability Short](https://www.youtube.com/shorts/bUJTozVdWXY): linked from the official channel Shorts tab, titled “Notability is FINALLY on Android!” Used as a format example, with no sponsorship claim.
- The original video descriptions link Instagram, [X](https://x.com/pr75k_), and [Threads](https://www.threads.net/@pr75k). No X or Threads follower figures are published on the profile.
- Pricing remains exactly as supplied by the user: dedicated video ₹2,00,000; brand integration ₹1,20,000; YouTube Short ₹90,000. No lengths, extra platforms, or package discounts are inferred.

## Local preview

The CLI sets a library search path that interferes with the Termux Node runtime. A command-local workaround starts the existing app without modifying system libraries:

```sh
env -u LD_LIBRARY_PATH npm run dev -- --webpack --hostname 127.0.0.1
```

Preview: `http://localhost:3000`. Profiles use the existing shared creator template and feed the homepage creator roll and portrait group through the shared content array.

## Verification

- TypeScript: `env -u LD_LIBRARY_PATH node node_modules/typescript/bin/tsc --noEmit` passed.
- Production build: `env -u LD_LIBRARY_PATH node node_modules/next/dist/bin/next build --webpack` passed and generated both new profile routes alongside all three existing profiles.
- HTTP checks against the running development server passed for the homepage and all five creator pages. Checks parsed visible HTML to verify expected names, counts, prices, work examples, canonical URLs, section targets, and enquiry form presence. The homepage contains links to both new profiles.
- All 26 local image URLs referenced by those pages returned HTTP 200 with an image content type.
- Responsive changes wrap the five homepage portraits, allow creator card footers to wrap, stack pricing on small screens, and use two-column video grids for even numbers of examples.
- No browser automation is installed in this environment; visual viewport inspection and interactive browser testing were not performed. The enquiry remains the existing email-draft flow, with the creator name passed by each profile.
