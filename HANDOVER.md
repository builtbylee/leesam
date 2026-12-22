# talentbylee.com — Handover Context

Personal digital CV for Lee Sam. Live at **https://talentbylee.com** (also `www.talentbylee.com` and `leesam.pages.dev`).

---

## The site

A single-file static site (`index.html`): all CSS and JavaScript inline, no framework, no runtime dependencies. `assets/` holds images only.

`index.html` is generated: `node tools/site/build.mjs index.html`. `tools/site/content.mjs` holds the content (roles oldest first, projects, photos); `tools/site/build.mjs` holds the layout, styles and scripts. Edit those and rebuild rather than editing `index.html` by hand.

**Deploy:** the Cloudflare Pages project `leesam` is connected to GitHub (`builtbylee/leesam`). Pushing to `main` triggers a production build (usually live within a minute, occasionally a few). Check with:
```bash
npx wrangler pages deployment list --project-name leesam
```

---

## Design: "2A" (20 December 2026)

Chosen by Lee from two mockups (kept outside the repo in `~/talentbylee-mockups`). It replaces the Verda/"Thread" design. The language is Athena's and the Datadog exercise site's: grey ground, white rounded sheets, black pill buttons, Geist and Geist Mono.

**The idea.** Each section is one screen: words on the left, one picture on the right (a white sheet). Sections with several items move **sideways**: arrows, dots, a "3 of 10" counter, the ← → keys, a sideways trackpad swipe or a touch swipe. Scrolling down moves between sections (desktop snaps to each one). Nothing changes on its own: screens only change when the visitor acts (Lee, 20 Dec). A step tracker in the top bar fills as you go.

- **Opening:** name, lede and two lines of facts (22 Dec 2026, replacing the "AI era" slogan at Lee's request), and a sheet with the portrait, "20 years", 3,329 / 599 / London, the three Cloudflare roles and a 2006–2026 career strip.
- **01 Career, newest first** (Lee's request: most recent at the top). One screen per role (11; S Com Technology, 2006–2007, added 22 Dec 2026 to match the CV; no logo, so it shows "SC"). The sheet is a timeline chart, one row per company, newest at the top; the active role lights up, with its own proof tiles.
- **02 Results:** five screens (hires and FY bars, offers accepted and direct vs agency, women in management line chart, representation dumbbells, Maple Leaf Award).
- **03 Built with AI:** one screen per project (7). Web tools show their first screenshot in a browser frame; apps show three phones. Images open full size on click.
- **04 Beyond work:** photo mosaic (opens full size). Then the ink "Let's talk." panel.

| Token | Value | Use |
|---|---|---|
| `--ground` / `--sheet` / `--soft` | `#eceef2` / `#fff` / `#f3f4f7` | Page / sheets / tiles |
| `--ink` … `--ink4` | `#14161b` `#474c57` `#6b717d` `#a6abb5` | Text |
| `--b` | `#2552d9` | **Athena's chart blue** (Lee, 20 Dec): active marks, labels |
| `--bg` / `--bgx` | `#4a74f2 → #2552d9` | Filled bars (Athena's bar gradient) |
| `--bl` | `#b5c5f6` | Pale bars (Athena's) |

The old `#2563eb` was rejected as too dark; don't bring it back.

**Motion:** easing `cubic-bezier(.2,.8,.2,1)`. Count-ups, bars grow, line draws, dumbbells extend, phones rise, tiles stagger, sideways slide ~0.65s. Reduced motion: everything shows finished.

**Phones/tablets** (below 1080 wide or 640 tall): no snapping; each section stacks heading, picture, arrows, then the text card, and swipes sideways.

---

## Data notes

- Role content lives in `tools/site/content.mjs`, oldest first; the page reverses it so the newest is first. Timeline spans for the career chart are in `SPAN` in `build.mjs`.
- Since 2026-10-27 the 2026 Executive Recruiting role is a compact one-liner (`brief: true` in `build.mjs`: date, title and one line, no proof row or details), matching the CV. Executive hiring is shown as a long-standing responsibility in the 2018–2022 and Head of Recruiting roles, and Job Builder / Candidate Intelligence sit under Head of Recruiting (built before Jan 2026, confirmed by Lee). Keep the real dates: Head of Recruiting ends Jan 2026, never extend it.
- Women-in-management series (2018–2024): 13.0, 13.0, 15.0, 16.0, 16.0, 23.5, 29.2 (`WIM` in `build.mjs`). Source: "EMEA Gender Diversity Trends (2018–2025)" deck. Until 22 Dec 2026 the site also showed 29.4% for all management in 2025, but the deck's text gives 29.4% (March 2025) as the **Tech & R&D** management peak, 26.5% by mid-2025; the last all-management figure is 29.2% (January 2024). Don't bring 29.4% back for all management.
- Hires, offers accepted and agency share all describe the same 3,329 EMEA hires, 2018 to 2025.
- Representation rows (`REP` in `build.mjs`) sit on a 0–40% axis.
- The dot-matrix EMEA and world maps were removed on 2026-09-25 (Lee: they took space without adding value); don't reintroduce them.

---

## Remaining work

- Nothing outstanding. The agency figure is 2.3% (76 ÷ 3,329 = 2.28%, rounded up; confirmed by Lee 2026-09-25), and Lee checked the site in Safari on 2026-09-25.

---

## Visual testing

Test at 1440×900, 1630×780, 1280×720, 430, 390 and 360 wide (Chromium, plus WebKit at 1440 and 390) before every push: no horizontal overflow, no console errors, nothing spilling out of a sheet, Next/dots/keys move each section, on phones the text box matches the card height, the image viewer opens and closes, Copy email, and a reduced-motion pass. Use `scrollTo({ behavior: 'instant' })` when measuring.

---

## About Lee

Lee Sam is a London-based recruiting leader with twenty years across category-defining tech companies. Most recently at Cloudflare (2018 — July 2026): Recruiter to Manager, Head of Recruiting EMEA, then Executive Recruiting. This site is a creative digital CV — not a developer portfolio. Writing tone should reflect a senior recruiting leader, not an engineer.
