# Design system: notes for Claude Code

> This file holds the portfolio's design system: design decisions, tokens, color roles, type, components and page notes. Keep it up to date when design decisions change.
> The general project guide is `.claude/CLAUDE.md`. Every learning, including pen.dev gotchas, goes in `.claude/learnings.md` with its template, not here.

Status: **initial design 2026-12-04; hero restyled to an atmospheric forest 2026-12-08 (user decision), approved 2026-12-09.** Light theme, desktop page at 1440, hero keyframes, and the whole mobile page at 390 with its own hero keyframes and the open menu (mobile pass B, 2026-12-09, awaiting the user's review). No dark theme in the MVP (user decision, 2026-12-09); colours stay in variables so one can be added later. Tablet is not drawn: the build adapts it from desktop and mobile. Build prep (P2 to P4, 2026-12-09): `docs/designs/COPY.md`, `assets/hero-layout.json`, and the rail, nav and logo calls under "Build calls (P4)".

## Design decisions

- **The idea: the night owl clocks off.** The owner's mark is an owl whose body is a serif "l". The page opens at night in a misty pine forest, with the owl on a branch in front of a glowing moon; the moon shows through the owl's eye rings, because the traced mark has those as holes. Scrolling sets the moon, thickens the fog, and lifts it into a pale, misty dawn; the owl closes its eyes, and the scene fades into the paper of the page below. The night sky survives into the day as the ink colour.
- **The hero is atmospheric, not cartoon** (user decision, 2026-12-08). Layered pine silhouettes at four depths fade into fog (atmospheric perspective: far layers lighter, bluer, softer; near layers darkest and crisp), with soft stratus bands, a moon halo, fine grain, and no hard yellow sun: at dawn the sun is only a warm glow behind the fog.
- **Light is the site theme.** The hero is the only dark surface, because it is the night sky. By the end of the hero scrub it is day, and every section after it is on paper.
- **Type: Besley over Hanken Grotesk.** Besley is a Clarendon serif; its bracketed serifs match the foot of the owl's "l". It sets the headline, section headings, company and project names and the wordmark, at weight 500 (600 for the wordmark, 400 for the About statement). Hanken Grotesk sets everything else. Two families, no monospace, no tracked capitals.
- **Palette:** cool paper (`#F4F6F8`, never cream), night-navy ink, one accent (`#F2B53A`), used for the primary button fill and the active Experience index and mobile menu ticks only (each beside an ink label). The section rail doesn't use it (2026-12-09). It is no longer the sun: the dawn is a diffuse glow (`dawn-glow`). Accent never carries text on paper; ink sits on it (9.5:1).
- **The hero scene is drawn from shapes and code** (user decision): gradient sky, a few small stars, a moon with a halo, stratus and mist bands (blurred gradients), four generated pine layers, a tapered branch with a knot, twigs and a moonlit rim, the owl, and a grain overlay (a GLSL shader in pen.dev; CSS or canvas noise in the build). No generated images or SVGs. The owl is the traced logo (`assets/owl-mark.svg`), not a redrawn one. The pine and branch paths come from `design-system/scripts/build-hero-scene.mjs` (seeded, so re-running gives the same shapes) and live in `design-system/assets/hero-scene.json` for both pen.dev and the site.
- **The scene keeps clear of every control.** Tree tips stay below y 664 under the hero text and buttons, below 540 under the rail, and the two edge giants stay 17px or more from the buttons and 38px from the rail labels. Stars sit only in the upper sky, never within 24px of the nav, rail or text. Stratus bands end before the headline and the rail. Only the fog and glow gradients pass behind the text, and the contrast checks include them.
- **Layout breaks the old site's habits.** No centred section stacks, no cards, no logo-left/text-right rows. Each section has its own composition: a side-annotated statement (About), a heading over three typeset lists and an "Also" index of grouped names (Skills), a sticky index beside the entries (Experience), a full-width index of rows with a pointer-following logo plate (Projects), a two-column close on a flat sky-blue field (Contact).
- **Logos appear for projects (only on hover with a fine pointer) and in Skills.** Skills shows a small monochrome tool logo beside each name in the Frontend, Backend and Tools columns (user decision, 2026-12-09); the "Also" rows stay text-only (user decision, 2026-12-08). Skill logos are never brand-coloured and never sit on a tile, badge or circle. Experience has no logos (the old site used a React logo as a stand-in for two companies).
- **The section rail stays** (it was the old site's navigation), reworked: right edge, label then pill, sentence case, six items (Contact joined in P4). Desktop only (1024 and up). Over the hero it is labelled; past the hero it folds to its pills in the right gutter and opens on hover or focus (P4, below).
- **The rail is a clickable progress bar** (user decision, 2026-12-09, as on the old site, in this site's own style). Each section has a pill: an outlined capsule with an ink rod inside it, like a vial that fills with ink as you read. Passed sections are full, the current one is part-filled in proportion to how far through it you are, and later ones are empty. Clicking a label is a native anchor jump, and the fills follow the scroll, so they end up full through the clicked section. The rod never touches the outline: a 1.5px gap of ground separates them, so the fill's edge always meets the ground (8.81:1 or more), never the outline colour. The old site's solid grey tracks and black fills are not copied; the accent isn't used, because it is about 1.7:1 on paper. Spec under "Build calls (P4)" (a) and "The rail fills" in Motion.
- **Mobile is its own composition, not the desktop shrunk** (2026-12-09). The rail becomes a 44px menu button that opens a full-height paper sheet. Section headings drop to `text-title` (36, the same ratio to `display-mobile` as 64 is to 112 on desktop); company and project names drop to `text-lede` (22); the About statement drops to `text-lede` too, because a statement over 24px on a phone reads as a long headline (taste-skill house rule). Sections are `space-3xl` (64) top and bottom, so the gap between them is 128.
- **Experience on mobile: pinned heads, not a pinned index.** The desktop sticky index has no room at 390. Each entry's head (company, role, dates) is sticky under the nav bar and hands over to the next entry's head, and four small ticks at the head's right, the rail's language, show which of the four entries it is (the active one is the accent tick, 28 tall). It keeps the pin device's intent (you always know where you are among the four) without a second column. The ticks are decorative (`aria-hidden`); the `h3` carries the name.
- **Projects at both widths: the stack as one plain line** (desktop since pass C, 2026-12-09). Each project's tools are one comma-separated `text-small-prose` `muted` line under its description, not outlined `Tag`s, so Projects doesn't read as a second Experience; Experience keeps its `Tag`s. Desktop rows have `space-2xl` above and below (was `space-4xl`), so a one-line row is 163 tall and still holds the 128px logo plate with room above and below.
- **Experience on desktop: entries fit their content** (pass C, 2026-12-09). Each entry is as tall as its content (about 201px) with `space-4xl` (96) between entries, instead of a fixed 560px; the sticky index pane (485 tall) still has about 620px of entries to ride over. The section's bottom padding is `space-3xl`, so the paper gap from Experience to Projects is 224px, not 320. Together with the Projects rows, the desktop page went from 7897 to 6274 tall.
- **Words per screen, on record:** after pass C the densest 900px windows at 1440 hold about 118 words (Experience) and 122 (Projects), against Hallmark gate 58's "about 80"; Skills was already at 93. The content is the user's own, and getting back under 80 needs the old spacing that the taste review flagged as empty ground. Accepted (2026-12-09, Claude's recommendation under the user's standing approval of design recommendations): Hallmark ranks below the user's decisions and the designs, and the rows still read comfortably.
- **Projects on mobile: no logos, and the stack as one plain line.** There is no hover on touch, so the logo plate never shows, and no static logo replaces it: a logo beside each name would bring back the logo-left/text-right row the redesign set out to drop, the logos are full-colour marks of mixed shapes that would fight the monochrome skill logos at 24px, the saved assets show no Prison Coin logo, and a picture on a row that is not a link invites a tap that does nothing. Each row's tags are set as one comma-separated line in `text-small` `muted` instead of outlined tags, so Projects no longer looks like a second Experience, and the page loses about 500px. Experience keeps its `Tag` outlines.
- **Contact is unresolved.** The close lists the four profiles from the old site (GitHub, LinkedIn, Facebook, WhatsApp) with URL placeholders until the user decides how visitors should reach them, and a "Download CV" entry beside them (the owner has a CV; its link is a placeholder for now). The desktop nav also carries a quiet "CV" link at the right (user decision, 2026-12-09).
- **Skill priority when skills disagree:** the user's direction, then Hallmark's Floor, then the rest. On record: the hero gradient and the drawn scene are the user's direction (taste-skill bans gradients; Hallmark 80 flags drawn scenes); hairlines between project, index and contact rows stay (Hallmark allows them; taste-skill bans them); the logo plate keeps its shadow because it floats.

## Build calls (P4, 2026-12-09)

Decided under the user's standing approval of design recommendations (2026-12-09), for plan task P4. Frames: `Desktop · after the hero` (`iAymD`), below `Page · Desktop`. Exports: `nav-desktop-1440-scrolled.png`, `rail-desktop-1440-over-content.png`, `rail-desktop-1440-over-content-expanded.png`.

**(a) The rail: a clickable progress bar of six pills, labelled in the hero, folded to its pills past it, and opened on hover or focus.** (Pills replaced the ticks on 2026-12-09, user decision; see "The rail fills" in Motion.)
- **The item** (`Rail item`): a link, 44 tall, padding 0 `space-xs`, gap `space-sm`, right-aligned: the label (body face, `text-small`, 500), then the pill.
  - **Pill:** a track 10 x 32, `border-radius: 5px`, a 1.5px border in the track colour, transparent inside. In it, the fill: a rod 4 x 26 at 3px from the track's outer top and left edges (so 1.5px of ground shows between the rod and the border), radius 2, in the fill colour, `transform: scaleY(progress)` from the top.
  - **Tones:** day: track `ink-2`, fill `ink`. Night: track `night-ink-2`, fill `night-ink`. The rail switches tone at p 0.5, as before.
  - **States:** default label `ink-2` / `night-ink-2`; current (`aria-current="location"`, the section under the trigger line) label `ink` / `night-ink` at 600; hover label `ink` / `night-ink`; focus a 2px `focus` / `focus-on-dark` ring around the whole 44-tall item, radius `radius-tag`, instant. The pill doesn't change with the state: its fill is the progress. In the hero, Hello is always the current section.
  - **Fill states:** empty (scaleY 0, also the no-JS state), partial, full (scaleY 1). They are drawn as instance overrides of `Rail Fill` (its height: 0 to 26, or `enabled: false` for empty), not as variants; the sheet shows all three per tone (`Rail fill states`).
- **Why the rod is inset:** the fill's edges, which carry the state, always meet the ground (paper, `paper-2`, `day-sky-top`, or the hero sky), never the border. The fill and border colours are 1.91:1 (day) and 1.57:1 (night), so they must never touch.
- **Contrast** (the build checks the day pairs, which are also text pairs at 4.5: fill `ink` on `paper` 16.11, `paper-2` 14.82, `day-sky-top` 12.41; track `ink-2` 8.42, 7.74, 6.49). Over the hero, measured on exports with the rail hidden, under each pill, 4px box mean, worst pixel: fill / track at 0% 15.44 / 9.86; 35% 12.62 / 8.06; 70% 8.81 / 4.60; 100% 11.51 / 6.01. New `contrast-pairs` at 3 for the sky stops the rail crosses: `night-ink` on `night-sky-mid` and `deep-sky-mid`, `night-ink-2` on `deep-sky-mid`, `ink` and `ink-2` on `dawn-sky-mid`, `ink-2` on `predawn-sky-top`.
- **In the hero** (until `heroGone`): the labelled rail. The items' right edge is 68px from the viewport's right edge, so the pills sit at viewport − 86 to − 76. The six items span y 250 to 514 in a 900 frame (264 tall, no gap): their centre is at 42.4% of the viewport height (`top: 42.4svh; translate: 0 -50%`). The bottom stays at 514, as with the ticks, because the far pines reach y 518 just right of the pills.
- **Past the hero** (`heroGone`), **and always when JS is off:** the compact rail (`Section Rail (compact)`).
  - **Labels:** opacity 0. They stay in the accessibility tree: no `display: none`, no `visibility: hidden`.
  - **Position:** the rail moves 44px right and does not move vertically: the items' right edge is 24px from the viewport's right edge, and the pills sit at viewport − 42 to − 32. That is 38px clear of the content column at 1440.
  - **Items:** each is a 44 x 44 link, right-aligned, with the pill 8px in from its right edge. The pills are the compact rail; there are no separate ticks.
  - **Colours:** day tone. The pill is the only visible part of the control here, and both its colours pass 3:1 on `paper`, `paper-2` and `day-sky-top` (figures above).
- **Expanded** (`Section Rail (expanded)`), on `:hover` of the rail or `:focus-within`:
  - **Panel:** the rail gets a `paper` fill, a 1px `rule` border, `radius-control` and `space-xs` padding; its right edge stays at viewport − 16.
  - **Labels:** they come back at full opacity, in the day states above. The drawing shows Projects current and Contact focused.
  - **Pills:** they don't move. The panel grows to the left over the content.
  - **No shadow:** the logo plate keeps the page's only shadow.
- **Motion:**
  - **Fold at `heroGone`:** the labels fade out (`duration.fast`), and the rail translates 44px (`distance.rail-fold`, `duration.base`, `easing.out`). The pill colours don't change: the rail is already in day tone from p 0.5.
  - **Expand and collapse:** the panel fill and labels fade in and out over `duration.fast`.
  - **Fills:** scroll-linked, see "The rail fills" in Motion.
  - **Reduced motion:** every change is instant; the fills still follow the scroll.
- **Hero contrast with the six labels** (items at y 250, measured on exports with the rail hidden, 4px box mean, worst pixel; Hello is in the current tone, the others in the default tone):
  - 0%: Hello night-ink 15.22, others night-ink-2 9.43 or more;
  - 35%: 13.94 and 7.38;
  - 70%: ink 8.47, ink-2 4.54 (About, the lowest);
  - 100%: 11.38 and 6.06.
- **Drawn states:** the page hero and the 0% frame show every pill empty (scroll 0); 35% has Hello at 0.35 and 70% at 0.7; 100% has Hello full and About empty. Both over-content frames show the page 40% of the way through Projects (its excerpt moved from y −40 to −588): Hello to Experience full, Projects at 0.4 (fill 10 of 26), Contact empty.

**(b) The desktop nav takes the paper fill past the hero, as on mobile, in a 72px bar** (`Nav · 1440 · over content`, `FwrpA`).
- **The bar:** fixed and 72 tall at every width, so `scroll-margin-top: 72px` holds everywhere.
- **In the hero:** transparent. The brand and the CV link sit at y 28 as drawn, which is a `translateY(16px)` inside the bar.
- **When it turns solid** (at every width): as soon as the top of the hero text would pass under the 72px bar, a little before `heroGone`, and from then on past the hero (`navSolid || heroGone`; `isTextUnderNav` in `sectionMath.ts`). A solid bar is always in day tone. Why: on mobile the hero buttons sit in the hero's last 72px, so a bar that waited for the hero's bottom let them show through it.
  - the bar takes `paper` and a 1px bottom `rule` (`duration.fast`);
  - the content translates to y 12, so it is vertically centred, over `duration.fast` with `easing.out`;
  - the brand is `ink`, and the CV link is the day-tone `link` Button, right-aligned at the gutter (x 1360).
- **Reduced motion:** no transition.
- **Why:** past the hero, the wordmark and CV link would otherwise sit straight on the content as it scrolls under them. The same rule at both widths is one less special case. The rail never meets the bar: its top is at about 44% of the viewport height.

**(c) Contact joins the rail.** It now has six items, as the menu does: Hello, About, Skills, Experience, Projects, Contact. It is drawn in all five desktop hero frames, and the rail moved up 40px (y 318 to 278) to make room. With the 44-tall pill items (2026-12-09) it spans y 250 to 514, the same bottom edge, so the clearances hold (above).

**(d) Project logos** (the hover plate on desktop; there are no logos on mobile):

| Project | Logo file (`design-system/assets/`) | `ProjectLogoKey` |
| --- | --- | --- |
| CHEDx Website | `chedx.svg` | `chedx` |
| Prison Coin | none saved | `null` |
| Multimodal Banana Panama Disease Detection System | `infectino.png` (user, 2026-12-09: the live site's entry uses `../assets/infectino.png`) | `infectino` |
| Prince Educational Supplies Inventory System | `prince.svg` | `prince` |
| Closeout Connection | `closeout-connection.svg` | `closeout-connection` |
| PopStop E-Commerce Website | `popstop.svg` | `popstop` |
| PeelHealth | `peelhealth.png` | `peelhealth` |

- **No logo was wired wrong:** the design draws only one hover plate, a demo on the Chedx row (`u3URG`).
- **Crop `infectino.png` before resizing it.** The file is 1280 x 1280, but the mark and its wordmark sit in the alpha box (368, 231) to (916, 977). The rest is transparent. Uncropped, the logo would fill about a third of the 200 x 128 plate.
- `shopify.png` and `ched.svg` aren't used: Experience has no logos.

**(e) The hero pines and branch are CSS masks.** See "Building fog and grain in CSS" in the Motion section, which no longer says "inline SVG paths".

**(f) The hero at other viewports** (Phase 4 task 7, 2026-12-09, decided under the user's delegation to the lead). Geometry is in the 1440 x 900 design frame, from `hero-layout.json`: the `Moon` box is x 960, y 150, 240 x 240, so its right edge is 1200. `s` is the scene's cover scale, `max(W / 1440, H / 900)`, and the scene is centred horizontally, so its x offset is `(W − 1440 s) / 2`.
- **The labelled rail only where it clears the moon.** In the hero, the rail is labelled only while the labels' left edge (measured in the DOM, in the labelled position) is at least `space-lg` (24) right of the moon's right edge, `(W − 1440 s) / 2 + 1200 s`. Otherwise it is the compact rail (pills only, labels at opacity 0, items ending at viewport − 24), in the hero's tone (night until p 0.5, as the labelled rail), and it expands on hover or focus as past the hero. Recompute on resize. At 1440 x 900 the gap is 66, so it is labelled; at 1024 x 768 the labels would sit on the moon and owl, so it is compact (pills at x 982 to 992, about 60 clear of the moon); at 1280 x 1024 it is compact; at 1366 x 768 and 1280 x 800 it is labelled. No new frame: it is `Section Rail (compact)` with the night `Rail item` variants. Without JS the rail is compact anyway.
- **Short viewports: keep the moon below the nav.** The scene is anchored bottom centre, but its upward shift is capped so the moon's top stays at least `nav-height + space-sm` (84) below the viewport top: the scene's top is at `−min(C, 150 s − 84)`, where `C = 900 s − H` is the overflow; the rest of the overflow is cropped off the bottom (forest floor and ground mist). The hero text block moves with the scene (its design top is 240 in the frame, so it is `240 + that offset`; unscaled, as now). The `Paper Fade` stays anchored to the viewport bottom, so the dawn still meets About on paper. At 1440 x 760 the shift is 66 instead of 140: the moon top sits at 84, the headline at 174 (98 below the nav bar), the rail clears the branch, and 74px of ground is cropped. At 1440 x 900 and taller nothing changes.
- **Tablet (640 to 1023, the mobile composition fitted to the height): keep it, and blend the sides.** The sky, stars, mist, fog, glow, paper fade and grain layers already run full width. Add two things: (1) a full-width `tree-near` floor from the scene's y 535 (the lowest point of the `Pines Near` ground line in the 390 x 844 frame) to the bottom, behind the pine layers, so the ground continues past the art box; (2) a horizontal mask on the art box's pine layers (`Pines 1` to `Pines 3`, `Pines Near`) and the branch layers, `linear-gradient(to right, transparent, black 12%, black 88%, transparent)`, so the forest fades into the mist at the box sides instead of ending in a vertical cut. The owl, its rim and lids and the moon are not masked (the owl's right edge is at 92.6% of the box, inside the right fade only for the branch, which dissolves as the dawn branch does). No new frame: tablet is not drawn (user decision).
- **The owl is `assets/owl-mark.svg`,** inline, the same traced path as the `Owl mark` component. `owl-logo.png` is only the raster it was traced from; never ship it.
- **Grain target:** the pen.dev grain (`assets/grain.glsl`, `u_strength` 0.06) gives every pixel its own random value `n`: pixels with `n > 0.5` are white and the rest black, each at alpha `|n − 0.5| × 2 × 0.06` (0 to 6%, mean 3%), one CSS pixel per grain, uncorrelated. A `feTurbulence` fractal noise turned white-only at 6% layer opacity is smoother and only lightens, so it reads fainter. Build it as a static tile generated once (for example a 128 x 128 PNG made at build time with the shader's hash, `background-size: 128px`, `image-rendering: pixelated`) with that formula. Not a token: one constant of one asset, kept here and in the shader's uniform.

## Tokens

- Source of truth: `design-system/tokens.json`. Every colour has a `use` note.
- Build (2026-12-09): `node design-system/scripts/build-tokens.mjs` reads `tokens.json` and writes three GENERATED files, LF, trailing newline, in `tokens.json` key order: `app/src/styles/tokens.css`, `app/src/styles/motion.ts` and `design-system/scripts/pen-variables.json` (115 variables, the payload for `SetVariables(payload, true)`; diff it against `GetVariables()` before and after the push). Add `--check` in CI: it writes nothing and exits 1 if any of the three differs from a fresh build. Both modes first check the 39 AA pairs in `tokens.json` under `contrast-pairs` (`fg`, `bg`, `min`: 4.5 for text, 3 for UI parts and focus rings) and exit 1, writing nothing, if any falls short. Self-check: `node --test design-system/scripts/build-tokens.test.mjs`. Plain Node, no dependencies.
- **A new colour pairing** (text or a control's edge on a new ground) gets a `contrast-pairs` entry in the same change. Pairs take opaque colours only; the `*-0` and `moon-glow` tokens can't be checked this way. Contrast over the drawn hero scene is measured on exports (figures below), not by the build.
- **Colour, light theme:** `paper`, `paper-2` (wells, hover), `ink`, `ink-2` (secondary text), `muted` (captions, tags; 4.5:1 on paper and paper-2, but only 4.39:1 on `day-sky-top`, so it never sets text in the Contact close, where `ink-2` is used instead, 6.49:1), `rule` (decorative hairlines), `rule-strong` (tag outlines, which must reach 3:1 on paper; and the hairlines between the Contact rows on `day-sky-top`, where it is 2.52:1. Those hairlines are decorative separators, not a control's edge: each row is a link identified by its `text-title` ink label, 12.41:1, its hover and pressed states are a fill and its focus is the 2px ring, so they don't need 3:1 and have no `contrast-pairs` entry. If a Contact row ever relies on its outline to read as a control, add the pair and fix the colour first), `accent`, `accent-hover`, `accent-ink`, `focus`, `focus-on-dark`, `disabled-fill`, `disabled-ink`.
- **Colour, hero scene** (2026-12-08): sky stops `night-sky-*` (0%), `deep-sky-*` (35%), `predawn-sky-*` (70%), `dawn-sky-*` (100%), each top, mid (0.55) and horizon; `night-ink`, `night-ink-2`; `moon`, `moon-glow`, `moon-glow-0`, `star`; `dawn-glow`, `dawn-glow-0`; `fog-night`, `fog-night-0`, `fog-dawn`, `fog-dawn-0`; pines `tree-1` (far) to `tree-3`, `tree-near`; `paper-0` for the fade to paper. The `*-0` tokens are the same hue at 0 alpha, so gradients fade without a grey band. `day-sky-top` stays as the Contact field colour; it is no longer in the hero.
- **Contrast per keyframe** (worst case over each text block, sky gradient sampled every 4px): 0% night-ink 14.95 to 17.76, night-ink-2 10.16 (lede), 10.39 (rail; the six-item rail at y 278 is re-measured under P4 (a)); 35% night-ink 11.45 to 16.19, night-ink-2 8.17; 70% ink 6.72 (nav) to 10.72, ink-2 5.45 (lede), 4.68 (rail); 100% ink 11.06 to 13.23, ink-2 5.78 to 6.80 (re-checked 2026-12-09 after the warmer dawn: the low ends are ink and ink-2 on solid `dawn-glow` `#F4C68C`, the darkest thing the glow can put behind the lede; on solid `fog-dawn` `#D8D5CF` they are 11.92 and 6.23). Except at 100%, these figures are for the sky alone. The night fog is lighter than the night sky, so where it reaches the buttons it lowers contrast a little, but night-ink on solid `fog-night` is still 9.87:1. At 70% and 100% the fog and the dawn glow only lighten the sky, which raises ink contrast. Grain shifts pixels by about 6% at most.
- **Contrast on the mobile hero** (2026-12-09, measured on PNG exports of the four 390 frames with the text and nav hidden, grain smoothed with a 4px box mean, worst pixel under each block): 0% night-ink 14.65 to 17.13, night-ink-2 9.90 (lede), menu outline night-ink-2 10.73; 35% night-ink 10.99 to 16.05, night-ink-2 8.35; 70% ink 6.37 (wordmark on the pre-dawn sky) to 15.07, ink-2 7.86 (lede), menu outline ink-2 3.34 (3:1 for a UI part); 100% ink 10.61 to 15.07, ink-2 7.86, outline 5.59. Inside the tone switch, with the 35% ground under the mobile paper fade: at p 0.48 (fade 0.15, night tone) night-ink 7.02 to 10.47, night-ink-2 5.29; at p 0.52 (fade 0.8, day tone) ink 10.28 to 10.97, ink-2 5.51.
- **Type sizes (px):** display 112, display-mobile 60, section 64, section-mobile 36, statement 36, title 36, title-mobile 22, lede 22, lede-mobile 18, group 22, body 18, list 18, small 15, small-prose 15, button 16, contact-row 36, contact-row-mobile 22, wordmark 24, wordmark-mobile 22.
- **Skills type** (2026-12-09, Phase 4 task 6a, read from the 1440 and 390 frames): `text-group` (Besley 500, 22, line height 1.675, no tracking) for the group titles Frontend, Backend, Tools and Also at both widths; `text-list` (Hanken Grotesk 400, 18, line height 1.3) for each `Skill item` name and the desktop "Also" names. Both line heights are the fonts' own defaults (`line-height: normal`, measured in Chromium from the shipped woff2 files: Besley 1.675, Hanken Grotesk 1.303), which is what the design's text nodes used, since they set none: a 37px title line and a 23px list line. With `space-xs` above and below, a list row is 39px. The pen.dev nodes are now bound to `$text-group` / `$text-list` with these line heights set explicitly. The mobile "Also" names wrap, so they stay `text-body` (the design sets 1.45 on them).
- **Small type** (2026-12-09, approved by the lead under the user's delegation): `text-small` is 15 / 500 / line height **1.3** (was 1.4, which no design node used): every single-line small label renders at Hanken's default 1.3. `text-small-prose` (15, weight 400, line height 1.5) is for small text that wraps: the Projects stack line (`Project Stack`) and the Contact note (`Contact Note`), both bound to `$text-small-prose` in pen.dev. A tag is 25.5 tall in CSS (3 + 19.5 + 3).
- **Hero type** (2026-12-09, Phase 4 task 7): `text-button` (Hanken Grotesk 600, 16, line height 1.3) for every `Button` label (primary and link, so also the nav CV link); the design always set them at 16 and 600, as plain numbers, now bound to `$text-button`. `text-lede-mobile` (18, 400, 1.5) for the hero sentence below 1024 (`text-lede` stays the desktop one). The `link` Button has `space-2xs` padding at the sides, so the hero actions read 36 apart on desktop (`space-xl` gap + 4) and 28 on mobile (`space-lg` + 4).
- **Contact type and rules** (2026-12-09, Phase 4 task 6c): the row labels are `text-contact-row` (Besley 500, 36, line height 1.675, tracking -0.5) at 1024 and up and `text-contact-row-mobile` (Besley 500, 22, 1.675, -0.3) below it. 1.675 is Besley's default, which the design always rendered, so a row is 108 on desktop (`space-lg` above and below) and 69 on mobile (`space-md`). The Contact note is `text-small-prose` at both widths (the desktop note was at 1.3 and is now 1.5, like mobile; its frame sizes didn't change). The URL placeholders are `text-small` at `font-regular`, `ink-2`.
- **Every one-sided hairline is an inner stroke** (2026-12-09): Contact rows and their list's top rule, the Projects rows and list, the footer's 2px `ink` line, the Experience index rows and mobile entry heads, the nav bars and the menu foot. pen.dev centred them before, so a 1px rule straddled a pixel edge and rendered as two half-tone pixels (the Contact rule sampled (163,178,195), `rule-strong` at 50% over `day-sky-top`). The colours were always the tokens: `rule-strong` 1px on the Contact rows, `rule` 1px on the Projects rows, `ink` 2px for the footer line. In CSS they are plain borders (`border-b border-rule-strong`, `border-t border-rule`, `border-t-2 border-ink`). A CSS border adds to the box, so each built row is 1px taller than its pen.dev frame (the footer text sits 2px lower); that is accepted, not a gap.
- **Experience type** (2026-12-09, Phase 4 task 6b, read from the 1440 and 390 frames): `text-section-mobile` (Besley 500, 36, line height 1.02, tracking -0.5) for every section heading below 1024 (all four mobile headings set the title size with the section line height); `text-title-mobile` (Besley 500, 22, line height 1.2, tracking -0.3) for company and project names below 1024. On desktop the entry company is `text-title` (1.1), the index company is `text-group`, the role is `text-list` at `font-strong` (600), and the dates and index roles are `text-small` at `font-regular` (400). The pen.dev mobile headings, entry companies and the mobile `Project Name` are bound to the new variables.
- **Wordmark** (2026-12-09, from the nav frames): `text-wordmark` 24 at 1024 and up, `text-wordmark-mobile` 22 below it (the mobile nav and the menu sheet bar); both Besley 600, tracking -0.3, line height 1.1 (the design sets none on its single centred line, so 1.1 follows `title`). The pen.dev wordmarks are bound to these variables.
- **Font weight** (2026-12-09): `font-weight.strong` 600, CSS-only (`--font-weight-strong`), for a label one step above its text token: the current rail label (`text-small` is 500). Text tokens keep their own `weight`; this group is only for state changes on top of one. `font-weight.regular` 400 (2026-12-09): the Experience dates and the desktop index roles, which the design sets at 400 on `text-small` (500).
- **Space (px):** 2xs 4, xs 8, sm 12, md 16, lg 24, xl 32, 2xl 48, 3xl 64, 4xl 96, 5xl 128, 6xl 160; gutter 80 (1440), gutter-mobile 20.
- **Radius (px):** tag 4, control 6, plate 12, pill 9999 (fully rounded ends: the rail pill and its rod).
- **Layout** (px unless shown; each becomes `--layout-<k>`, 2026-12-09 for everything after `control-height`, so the build can size these with token values only):
  - `container` 1280, `control-height` 48;
  - `nav-height` 72: the fixed nav bar, every section's `scroll-margin-top`, and the rail's trigger line;
  - `touch-target` 44: the mobile menu and close buttons, the rail items, the footer back-to-top link;
  - `nav-owl` 35, `nav-owl-mobile` 32: the nav owl mark height (desktop; mobile nav and menu sheet bar). Its width follows the 408:715 viewBox (about 20 and 18). pen.dev keeps these as numbers, since it drops variables on width and height;
  - `icon-button-icon` 22: the Lucide icon inside `Icon button` (menu and close);
  - `rail-top` `42.4svh` (a string: CSS-only, not a pen.dev variable): the desktop rail's `top`, with `translate: 0 -50%`;
  - `rail-pill-width` 10, `rail-pill-height` 32, `rail-pill-border` 1.5, `rail-pill-gap` 1.5: the pill track, its border, and its padding. The rod is the track's content box (4 x 26), so it has no size tokens of its own: give it the full width and height of the content box;
  - `plate-width` 200, `plate-height` 128: the logo plate;
  - `index-sticky-top` 120: the desktop Experience index's sticky `top`;
  - `index-pane` 400: the desktop Experience index pane, a fixed width (not a grid ratio), with `space-3xl` (64) before the entries, so they start at x 544 at 1440;
  - `entry-desc` 640: the maximum width of an Experience description on desktop (mobile runs the full column);
  - `hero-text` 620, `hero-lede` 500, `contact-head` 520, `contact-note` 380: the other desktop text caps (the hero text block and its lede, the Contact heading block and its note). Every other text block runs its full column;
  - `project-name-column` 560, `also-label` 120: the desktop project name column and the Skills "Also" label column;
  - `skill-icon` 20, `menu-link-height` 56;
  - `tag-padding-y` 3, `tag-padding-x` 10: the `Tag` inset from the outer edge of its 1px outline, which is drawn inside the box (pen.dev `strokeAlignment: "inner"`; in CSS an inset outline, `outline-1 -outline-offset-1`, so the padding token holds). Tag lines are 8 apart (`space-xs`) at both widths;
  - `about-aside` 232: the desktop About path column, a fixed width (not a grid ratio), with `space-3xl` (64) before the statement, so the statement starts at x 376 at 1440. The column has `space-sm` padding on top;
  - `about-path-line` 40, `about-path-stroke` 2: the About path line, `rule-strong`, 2 x 40 vertical on desktop; on mobile it is horizontal, `space-xl` (32) x 2. pen.dev keeps the rectangle and column sizes as numbers;
  - `tick-width` 3, `tick-height` 16, `tick-height-active` 28: the Experience index, menu and mobile entry-head ticks; `index-tick-height` 40: the desktop Experience index tick (accent, `radius-pill`), centred on its row.
- **Placing the rail without more tokens:** the rail box sits at `right: space-md` (16) with `space-xs` padding, so the compact items end at viewport − 24. In the hero it carries `translateX(-distance.rail-fold)` (44px, a motion token), so its items end at viewport − 68; the fold animates that transform to 0.
- **Number or string:** the build writes a number as px and passes a string through (`42.4svh`). Only numbers go into the pen.dev payload, since pen.dev variables are numbers there. The build rejects anything else and writes nothing: `text`, `space`, `radius` and `font-weight` values (and `text` tracking) must be numbers (a `font-weight` is written bare, with no px); every font weight, `font-weight.*` and each `text.*.weight` (a digit string such as `"500"`, or a number), must be 1 to 1000, since CSS drops anything else silently; every group (`color`, `font`, `font-weight`, `text`, `space`, `radius`, `layout`, `shadow`, `motion`) must be present, or the build names the missing one; and a string `layout` value or a `motion.distance` value must be a plain length matching `^-?\d+(\.\d+)?(px|svh|dvh|lvh|vh|vw|rem|em|%)$` (no `calc()`, no comments, no bare numbers in quotes).
- Motion tokens are in `tokens.json` under `motion` and listed in the Motion section below. They are not pen.dev variables; they reach the site as `--duration-*`, `--ease-*`, `--distance-*` and `--scroll-*` in `tokens.css` and as `app/src/styles/motion.ts`.

### CSS variable names (`app/src/styles/tokens.css`)

All on `:root`, unlayered. The name is the `tokens.json` group plus key; colour `use` notes are copied in as comments.

| `tokens.json` | CSS variable | Example | Tailwind v4 namespace |
| --- | --- | --- | --- |
| `color.<k>` | `--color-<k>` | `--color-paper: #F4F6F8` | `--color-*` (`bg-paper`, `text-ink`) |
| `font.<k>` | `--font-<k>` | `--font-display: "Besley"` (family only, no fallback stack) | `--font-*` (`font-display`) |
| `font-weight.<k>` | `--font-weight-<k>` | `--font-weight-strong: 600` (bare number; not a pen.dev variable) | `--font-weight-*` (`font-strong`) |
| `text.<k>` | `--text-<k>`, `--text-<k>--line-height`, `--text-<k>--font-weight`, `--text-<k>--letter-spacing` | `--text-body: 18px`, `--text-body--line-height: 1.55` | `--text-*` (`text-body` sets all four) |
| `space.<k>` | `--space-<k>` | `--space-md: 16px`, `--space-gutter: 80px` | map to `--spacing-<k>` (`p-md`, `gap-lg`) |
| `radius.<k>` | `--radius-<k>` | `--radius-plate: 12px` | `--radius-*` (`rounded-plate`) |
| `layout.<k>` | `--layout-<k>` | `--layout-container: 1280px`, `--layout-nav-height: 72px`, `--layout-rail-top: 42.4svh` | map `container` to `--container-page` (`max-w-page`) if wanted; the rest to the utilities they size (`h-*`, `w-*`, `top-*`, `scroll-mt-*`) in `main.css` |
| `shadow.<k>` | `--shadow-<k>` | `--shadow-plate` | `--shadow-*` (`shadow-plate`) |
| `motion.duration.<k>` | `--duration-<k>` | `--duration-base: 320ms` | none: `duration-(--duration-base)` |
| `motion.easing.<k>` | `--ease-<k>` | `--ease-out`, `--ease-in-out`, `--ease-scrub` | `--ease-*` (`ease-out` now means the token, not Tailwind's default) |
| `motion.distance.<k>` | `--distance-<k>` | `--distance-rise: 24px`, `--distance-moon-set: 620px` | none: arbitrary values |
| `motion.scroll.<k>` | `--scroll-<k>` | `--scroll-hero-track: 260svh`, `--scroll-stagger: 80ms` | none: arbitrary values |

- **Wiring Tailwind v4:** import `tokens.css` unlayered, then register the names in `@theme inline`. Where the names already match Tailwind's namespace (colour, font, text, radius, shadow, ease) the mapping is the same name, for example `--color-paper: var(--color-paper);`. Tailwind 4.3.5 copies that self-reference into `@layer theme`; it is harmless only because the unlayered `:root` in `tokens.css` wins the cascade. So never import `tokens.css` into a layer (`@import "./tokens.css" layer(...)`) or paste it inside `@theme`, or every mapped variable becomes a cycle and resolves to nothing. Space maps under Tailwind's name: `--spacing-md: var(--space-md);`.

### Motion tokens in TypeScript (`app/src/styles/motion.ts`)

`duration`, `easing`, `distance` and `scroll`, each `as const`, keys in camelCase (`easing.inOut`, `distance.moonSet`, `scroll.heroTrack`). Durations and `scroll.stagger` are numbers in ms (motion/react takes seconds, so divide by 1000); easings are cubic-bezier tuples (`[0.16, 1, 0.3, 1]`) or `"linear"`; distances are numbers in px; `scroll.heroTrack` stays the string `"260svh"`. The rule is general: `ms` and `px` values become numbers, anything else stays a string.

## Motion

Built with `motion/react`. Only `transform` and `opacity` animate; the sky, fog and glow changes are stacked layers cross-faded by opacity (no colour interpolation, no animated `filter`). Native scroll and `position: sticky` only: no scroll hijacking, no wheel interception, no smooth-scroll library. Everything is visible with scripting off (the static state is the finished page; entrance hides apply only under a `.js` class).

### The signature move: night turns to misty dawn

The hero section is a 260svh track; the scene inside it is `position: sticky; top: 0; height: 100svh`. Progress `p` is `useScroll({ target: track, offset: ["start start", "end end"] }).scrollYProgress`, so the scrub runs over 160svh of scroll. Every track below is `useTransform(p, [...], [...])` with linear mapping (easing detaches the page from the thumb). Stills: `docs/designs/light/hero-desktop-1440-scroll-{000,035,070,100}-*.png` (frames `Hero · 0% night`, `Hero · 35% fog`, `Hero · 70% pre-dawn`, `Hero · 100% misty dawn`).

Layers, back to front, with their value at p 0 / 0.35 / 0.7 / 1 (linear between). "Op" is opacity, "Y" and "X" are translate in px. **Layer names in backticks are exact:** they are the pen.dev node names and the `name` keys in `design-system/assets/hero-layout.json` (geometry, paint and blur per breakpoint), and `tracks.test.ts` joins on them. Rename a layer in all three places at once.

| Layer | Fill | 0 | 0.35 | 0.7 | 1 |
| --- | --- | --- | --- | --- | --- |
| `Sky Night` (base) | linear `night-sky-*` | op 1 | 1 | 1 | 1 |
| `Sky Deep` | linear `deep-sky-*` | 0 | 1 | 1 | 1 |
| `Sky Pre-dawn` | linear `predawn-sky-*` | 0 | 0 | 1 | 1 |
| `Sky Dawn` | linear `dawn-sky-*` | 0 | 0 | 0 | 1 |
| `Stars` (12 desktop, 7 mobile, 1 to 2.4px, each at its own op 0.35 to 0.9) | `star` | op 1 | 0.35 | 0 by 0.6 | 0 |
| `Dawn Glow` (ellipse 1500 x 560, centre low behind the pines) | radial `dawn-glow` to `dawn-glow-0` | 0 | 0 | 0.55 | 1 |
| `Moon Halo` (560), `Moon Glow` (300), `Moon` (the disc, 240, blur 0.8) | radial `moon-glow` to `moon-glow-0`; `moon` | Y 0; halo op 0.55, glow 0.9 | Y 140; 0.4, 0.6 | Y 620 (set, hidden) by 0.6; 0, 0 | same |
| `Stratus High`, `Stratus Moon`, `Stratus Low` (blurred ellipses) | radial `fog-night` (0 to 0.5) or `fog-dawn` (0.5 to 1) to its `-0` | op 0.35 / 0.55 / 0; X 0 | 0.7 / 1 / 0.8 | 0.45 / 0.5 / 0.45 | 0.35 / 0.4 / 0.3; X ±40 (alternate directions) |
| `Mist Horizon`, then `Pines 1`, `Mist 1`, `Pines 2`, `Mist 2`, `Pines 3`, `Mist 3` | mist: vertical `fog-*-0`, `fog-*`, `fog-*-0`, blur; pines: `tree-1` to `tree-3` | mists op 0.55, 0.45, 0.4, 0.35; pines op 1, 1, 1 | mists 0.95, 0.9, 0.85, 0.8; pines 0.6, 0.75, 0.9 | 0.7, 0.65, 0.6, 0.55; pines 0.35, 0.55, 0.8 | 0.85, 0.8, 0.75, 0.7; pines 0.22, 0.4, 0.65 |
| `Branch Rim` | `moon` | op 0.3 | 0.2 | 0 | 0 |
| `Owl Rim` (a copy of the owl about 2% larger, behind it, blur 3 in pen.dev, so 1.5px in CSS) | `moon` | op 0.45 | 0.3 | 0 (gone with the moon by 0.6) | 0 |
| `Branch`, `Owl`, `Owl Lids` | `tree-near` | lids op 0 | 0 | 0 | lids 0 to 1 over 0.82 to 0.9 |
| `Branch Dawn` (the same path, its fill a horizontal gradient: `tree-near` to 0.85 of the frame width, 0.87 on mobile, then to `fog-dawn-0` at the right edge, so the branch dissolves into the edge fog instead of ending in a dark band) | `tree-near` to `fog-dawn-0` | op 0 | 0 | 1 (crossfades with the plain branch over 0.45 to 0.6, with the fog colour) | 1 |
| `Pines Near` (with the two edge giants) | `tree-near` | op 1 | 1 | 1 | 1 |
| `Edge Fog L`, `Edge Fog R` (over the edge giants; 240 x 650 desktop, 150 wide on mobile, horizontal gradient: solid `fog-dawn` at the outer edge to `fog-dawn-0` inward, blur 24 in pen.dev, so 12px in CSS) | `fog-dawn` to `fog-dawn-0` | op 0 | 0 (starts at 0.45) | 0.55 | 0.8 |
| `Low Mist` (night) | vertical `fog-night-0` to `fog-night` | op 0.4 | 0.75 | 0 | 0 |
| `Front Fog` (dawn) | vertical `fog-dawn-0` to `fog-dawn` | 0 | 0 | 0.3 | 0.6 |
| `Paper Fade` (desktop: bottom 260px) | vertical `paper-0` to `paper` | 0 | 0 | 0.25 | 1 |
| `Paper Fade` (mobile: y 410 to the bottom, `paper-0` at 0 to `paper` at 0.28, so it is solid paper from y 531, above the headline) | vertical `paper-0` to `paper` | 0 | 0 (then 0.15 at 0.48, 0.8 at 0.52) | 1 | 1 |
| `Grain` | noise, about 6% | constant | | | |
| Nav, rail, hero text | | night tone | night tone | day tone | day tone |

Parallax and drift, across the whole scrub (0 to 1): pines 1, 2, 3 translateY 4, 8 and 16px; the near group 48px (the layers with `"group": "near"` in `hero-layout.json`: `Branch Rim`, `Branch`, `Branch Dawn`, `Owl Rim`, `Owl`, `Owl Lids`, `Pines Near`, which are adjacent in z-order, so one wrapper carries them); stratus bands translateX ±40px (`fog-drift`); mist bands ±20px in alternating directions. The sky, glow and fade layers do not move.

- **Fog and mist colour:** each band has a night copy (`fog-night`) and a dawn copy (`fog-dawn`), cross-faded over p 0.45 to 0.6, while the band's own opacity follows the table.
- **The moon sets before the light comes:** the moon is behind the far pines by p 0.6, and its halo is gone with it; the dawn glow only starts at p 0.6. There is no sun disc.
- **The fade to paper:** at p 1 the bottom of the scene is `paper`, the same colour as About, so the pin releases with no band: About comes up out of the fog onto paper.
- **Text tone switch:** the sky passes through a band where neither tone reaches 4.5:1, so the pre-dawn sky layer is steepened around the switch: its opacity is 0 at p 0.35, 0.38 at 0.48, 0.8 at 0.52 and 1 at 0.7. The hero text crossfades (night-ink copy out, ink copy in, the ink copy `aria-hidden`) over p 0.48 to 0.52; nav and rail switch tone at p 0.5 (class toggle, 160ms). Outside that 4% window every text block passes AA (figures in Tokens). Inside it, contrast dips for about 6svh of scroll while the text is mid-crossfade. The user accepted this dip (2026-12-09).
- **The text never moves;** only its colour copy crossfades. The primary button does not change.
- **Mobile** (`Hero · 390 · night 0%`, `· fog 35%`, `· pre-dawn 70%`, `· misty dawn 100%`) uses the same named layers and the same per-keyframe values as desktop on its own portrait composition, with five differences:
  - **The text sits on the forest floor, not the sky,** so the sky can't carry the tone switch. The mobile fade to paper does instead (its own track in the table): 0.15 at p 0.48, 0.8 at 0.52, solid from 0.7. The hero text crossfades from night to day tone over the same p 0.48 to 0.52 as desktop, and the nav, the wordmark and the menu button switch at p 0.5. From 0.7 on, the text sits on paper, which is where the pin releases into About.
  - **The moon sets a shorter way:** Y +100 at p 0.35 and +440 by 0.6 (`distance.moon-set` is 620 on desktop), so it ends behind the near pines' solid ground.
  - **Edge Fog R sits at x 350** (150 wide), clear of the owl's right side, which ends at x 361; at x 320 it greyed the owl. There is only one edge giant on mobile (left).
  - **The owl lids** are the desktop lids scaled to the mobile owl (143 / 217), stroke 2.
  - **`Low Mist` starts lower:** op 0.3 at p 0 on mobile (0.4 on desktop), then the same 0.75, 0, 0. (Found while exporting `hero-layout.json`, 2026-12-09; the design has always had it.)
- **Building fog and grain in CSS:** fog and stratus bands are absolutely placed `div`s with `linear-gradient` or `radial-gradient` backgrounds and a static `filter: blur()`. pen.dev's blur radius maps to about half that in CSS: the export wrote radius 8 as `blur(4px)`, 12 as `blur(6px)`, 16 as `blur(8px)`, 2.5 as `blur(1.25px)`. Never animate the filter; animate the layer's opacity and transform, and give `will-change: transform, opacity` to the blurred layers and the layers that move (`[data-blur]`, `[data-move]`), only while the hero is on screen, under `html.js` and `prefers-reduced-motion: no-preference`. The pine and branch layers (`Pines 1` to `Pines 3`, `Pines Near`, `Branch`, `Branch Dawn`, `Branch Rim`) are CSS masks, not inline SVG (architect's call, accepted 2026-12-09; architecture §5.2): `scripts/build-hero-masks.mjs` writes each path in `design-system/assets/hero-scene.json` to its own SVG (viewBox 0 0 1440 900 desktop, 0 0 390 844 mobile), and each layer is a `div` with that SVG as `mask-image` at `mask-size: 100% 100%`, its background the layer's token colour (or `Branch Dawn`'s gradient). Blur goes on a wrapper, because a mask clips its own element's filter. The scene box is anchored bottom centre and covers the viewport, the CSS form of `xMidYMax slice`. Every other layer's box, paint and CSS blur are in `design-system/assets/hero-layout.json`. The owl, its rim and lids stay inline SVG. Grain: one fixed overlay over the scene (under the text), either a tiny tiled noise texture made at build time from a canvas, or an inline SVG `feTurbulence` filter rendered once into a pattern; about 6% strength, static (never re-rendered on scroll). The pen.dev grain is `design-system/assets/grain.glsl`, which the html-css export flattens into a 2.9MB WebP, so don't ship the export's grain.

### The rail fills (desktop, 2026-12-09)

The rail is a progress bar: each pill's fill is `transform: scaleY(progress)` with `transform-origin: top`. Transform only, scroll-linked, linear (`easing.scrub`): no spring, no smoothing, no transition, so the fill sits exactly where the scroll is.

- **The trigger line** is a horizontal line 72px below the top of the viewport: the bottom edge of the fixed nav bar, and the same 72px as every section's `scroll-margin-top`. A section has started when its top edge reaches the line, and is finished when its bottom edge passes it.
- **Progress per section,** in document pixels, where `y` is `window.scrollY`, `max` is `scrollHeight − innerHeight`, and `top` and `bottom` are the section element's edges in the document:
  - `a = clamp(top − 72, 0, max)` and `b = clamp(bottom − 72, 0, max)`;
  - progress is 0 while `y ≤ a`, 1 once `y ≥ b`, and `(y − a) / (b − a)` in between (linear). If `a = b`, it is 0 below `b` and 1 at `b`.
  - The clamp to `max` is what fills the last pills at the bottom of the page: a section whose bottom can never reach the line (Contact, and Projects too if Contact is shorter than the viewport minus 72) ends at `max`, so at the very bottom every pill is full.
  - **Hello is the exception:** its progress is the hero scrub's own `p` (the 260svh track, `["start start", "end end"]`), so it fills during the 160svh of night to dawn and is full when the dawn is complete. Between the end of the scrub and About's top reaching the line (about 92svh, while the dawn scene scrolls away), Hello is full and About is empty, as drawn at 100%. Under reduced motion there is no track, and Hello follows the general rule.
- **Current section:** the last section whose `a ≤ y`, or Hello before About starts. Its link gets `aria-current="location"` and the current label style. At the page bottom it is Contact.
- **Clicking a label** is a native anchor jump (`<a href="#about">`), with no JS: `scroll-behavior: smooth` on `html` only inside `@media (prefers-reduced-motion: no-preference)`, and `scroll-margin-top: 72px` on every section. The jump lands the section's top on the trigger line, so the pills before it are full, the clicked one is empty and current, and the fills track the scroll the whole way there (a smooth jump from the top to About plays the hero scrub through to dawn on the way). Hello links to the top of the page (all pills empty). Contact may not reach the line; the jump then stops at `max`, where every pill is full.
- **Measuring:** read `top` and `bottom` once on mount and again whenever the page height changes (a `ResizeObserver` on the page wrapper: fonts, images and the viewport all move them), never on every scroll frame. Drive each fill with `useTransform(scrollY, [a, b], [0, 1], { clamp: true })` from one shared `useScroll()`.
- **Without JS:** the fills render at `scaleY(0)` (empty pills), the rail is the compact rail, and the links still jump to their sections.

### Scroll score

Six acts, six device families, no family twice in a row, one peak.

| Section | Feeling | Device family | Trigger | Scroll distance | What moves |
| --- | --- | --- | --- | --- | --- |
| Hello (hero) | hush, then wonder, then ease | **scrub** with parallax planes (the peak) | pinned scrub | 160svh (the largest span on the page) | the signature move above |
| About | a plain voice | **kinetic** | on enter, once, at 30% visible | none (runs on time) | the statement's lines rise from a line mask, 24px, 640ms, 80ms stagger; then the path line scales Y 0 to 1 from the top |
| Skills | order, competence | **reveal** | on enter, once | none | each list row slides up out of an `overflow: clip` row mask (translateY 100% to 0), columns staggered 120ms, rows 40ms; the group titles fade in first; the "Also" rows reveal last, as one more column in the stagger |
| Experience | trust | **pin** (sticky diptych) | the index pane is sticky (`top: 120px`) while the entries scroll | about 4 x 300px (each entry fits its content, about 200px, plus a 96px gap) | the accent tick translates to the active row (the entry whose middle crosses the viewport middle), 320ms ease-out; the active company goes to full ink, the others to `ink-2`; each entry fades from 0.3 to 1 with a 16px rise on enter |
| Projects | curiosity | **pointer** | hover with a fine pointer | none | the rows are static content, not links (no project pages, user decision 2026-12-09), so there is no focus state and nothing happens for keyboard or touch; the logo plate fades and scales in (0.96 to 1, 320ms), then follows the pointer horizontally with a lerp of 0.15 per frame, centred on the row vertically, clamped to the band between the right edge of the name's longest rendered line plus 24px and the description column minus 24px, so it never covers any text; where that band is narrower than the plate (long two-line names), the plate does not show and the row's fill and nudge carry the hover; the name nudges 8px right; the row fill turns `paper-2` (160ms) |
| Contact (close) | resolution | **parallax** | scroll-linked as the close enters | the last 30svh | the footer owl drops 40px onto its perch with opacity 0 to 1, so the page ends with the owl landing in daylight; "Back to the night sky" scrolls to the top, and the hero scrub plays back to night |

- The peak is the opening act; its own first third (night at rest) is the quiet before the turn.
- **The section rail is chrome, not an act:** its fills run the whole page, scroll-linked and linear, trigger line 72px below the viewport top, over each section's own height (Hello over the 160svh scrub). See "The rail fills" above. It moves only with the scroll, so it never competes with an act's device.

**At 390, on touch.** Same acts and the same order; native touch scrolling, no scroll hijacking.

| Section | Device at 390 | Trigger and distance | What moves on a phone |
| --- | --- | --- | --- |
| Nav bar | none (state change) | fixed, 72px tall | transparent over the hero; as soon as the top of the hero text would pass under it, it takes a `paper` fill and a 1px `rule` hairline (`Nav · 390 · over content`), 160ms fill, always in day tone; while transparent, the wordmark and the menu button are in day tone from p 0.5 |
| Hello (hero) | **scrub**, the peak | pinned, 260svh track, 160svh of scrub (`svh`, so the address bar showing and hiding doesn't jump the scene) | the mobile layers and tracks above; the parallax distances stay in px (4, 8, 16, 48), which is a larger share of a 390-wide scene and still reads as depth |
| About | **kinetic** | on enter, once, 30% visible | the 22px statement's lines rise as on desktop; the path line under it draws left to right (scale X 0 to 1 from the left, since it is horizontal on mobile) |
| Skills | **reveal** | on enter, once | one group at a time, top to bottom (Frontend, Backend, Tools, Also), 120ms apart; within a group both columns reveal together, rows 40ms apart |
| Experience | **pin** (sticky heads) | each entry head is `position: sticky; top: 72px` (under the nav bar) while its entry scrolls; about 4 x the entry height | the next head pushes the stuck one up and out (layout, not animation); the stuck head's four ticks show its position; each entry fades 0.3 to 1 with a 16px rise on enter |
| Projects | **none on touch** | none | the rows are static; no hover, no logo plate, no nudge. On a phone the page has a still act between the pin and the close, which keeps "no device twice in a row" |
| Contact (close) | **parallax** | the last 30svh | the footer owl drops 40px onto its perch, as on desktop; "Back to the night sky" scrolls to the top and the hero plays back to night |
| Menu sheet | open and close | tap the menu button (44px); close on the close button, a link, or Esc | the sheet fades in (opacity, 160ms, `easing.out`), then the six links rise 8px with opacity, 40ms apart; closing is the fade alone, 160ms. Focus moves to the first link on open and back to the menu button on close; the page behind is `inert` and doesn't scroll |
- Page-load entrance (hero only): headline lines, then lede, then actions, rising 24px with opacity, 80ms stagger, 640ms. No other element carries both an entrance and a scroll effect.

### Motion tokens

| Token | Value | Use |
| --- | --- | --- |
| `duration.instant` | 0ms | focus rings |
| `duration.fast` | 160ms | hover fills, nav tone swap, row nudge |
| `duration.base` | 320ms | logo plate in and out, index tick |
| `duration.slow` | 640ms | entrances, kinetic lines |
| `easing.out` | cubic-bezier(0.16, 1, 0.3, 1) | entrances, hover |
| `easing.in-out` | cubic-bezier(0.65, 0, 0.35, 1) | the plate following the pointer |
| `easing.scrub` | linear | anything mapped to scroll, including the rail fills |
| `distance.rise` / `nudge` | 24px / 8px | entrances / project name |
| `distance.moon-set` | 620px | hero: the moon is set behind the far pines by p 0.6 |
| `distance.moon-set-mobile` | 440px | the 390 hero: the same move (100px by p 0.35), ending behind the near pines' solid ground by p 0.6 |
| `distance.parallax-far` / `parallax-near` | 16px / 48px | hero planes: pines 1, 2, 3 move 4, 8, 16px; the near group 48px |
| `distance.fog-drift` / `owl-land` | 40px / 40px | hero stratus (mist bands half) / footer owl |
| `distance.rail-fold` | 44px | the desktop rail's translate from its hero position to the compact rail past the hero |
| `scroll.hero-track` | 260svh | hero section height |
| `scroll.stagger` | 80ms | kinetic lines, list rows |

### Reduced motion (`prefers-reduced-motion: reduce`)

| Effect | Reduced version |
| --- | --- |
| Night to misty dawn | No pin and no scrub: the hero is 100svh and shows the night still (owl awake, moon up, fog at its 0% values, grain on, no drift). Its bottom edge gets the fade to paper at full opacity, so it still meets About without a hard band. The rail switches to day tone when the hero leaves the viewport; the nav turns solid, in day tone, by the rule in Build calls (b). Neither crossfades. |
| Hero entrance | Content is there at load, no rise or fade. |
| About kinetic lines | The statement is shown whole; the path line is drawn. |
| Skills reveal | Lists, including the "Also" rows, shown whole. |
| Experience | The index stays sticky (layout, not motion); the tick jumps to the active row without travel; entries are at full opacity. |
| Projects plate | Fine pointer only, as in the full version. The plate appears instantly beside the name, fixed in place (no following, no scale); no name nudge; the hover fill stays (colour, not motion). |
| Footer owl | Already perched. |
| Back to the night sky | Jumps to the top instead of scrolling. |
| Section rail fills | Unchanged: the fills still follow the scroll, because they are state (where you are), not decoration, and they move only as the visitor scrolls. Hello follows the general 72px rule, since the hero has no scrub track. Clicking a label jumps instantly (no `scroll-behavior: smooth`). The fold at `heroGone` and the panel open instantly. |

**At 390, reduced motion:**

| Effect | Reduced version at 390 |
| --- | --- |
| Night to misty dawn | As on desktop (no pin, the 0% night still, 100svh), except that the mobile fade to paper stays off: at full opacity it would cover the text, which is in night tone. The hero ends at its forest floor and About's paper starts below it, a plain edge. |
| Nav bar | Takes its paper fill and day tone by the same rule as the full version (when the hero text's top would pass under it), with no transition. |
| About, Skills | Shown whole, path line drawn. |
| Experience | The heads still stick (layout, not motion); entries at full opacity. |
| Projects | Nothing moves on touch in either version. |
| Menu sheet | Appears and disappears at once; the links don't rise. Focus handling is the same. |
| Footer owl | Already perched. |

## Components

All in the `Design system` frame (`KnaWC`) of `design-system.pen`.

| Component | Id | Variants and states | Notes |
| --- | --- | --- | --- |
| `Owl mark` | `Nt6CL` | one; fill overridden per use (`ink`, `night-ink`, `tree-near`) | traced path, evenodd, viewBox 0 0 408 715; same geometry as `assets/owl-mark.svg` |
| `Tag` | `dRxds` | one | not interactive; `text-small` (15/500) `muted` text, a 1px `rule-strong` outline drawn inside the box, radius 4, padding `tag-padding-y` / `tag-padding-x` (3 / 10, bound in pen.dev); 26 tall in pen.dev. Experience only: Projects sets its stack as a text line |
| `Button` | `WUfCS` | kind `primary`, `link` x state `default`, `hover`, `focus`, `active`, `disabled` | 48px tall; primary is the accent fill with ink; link is underlined text (`night-ink` on the hero), also used for the nav "CV" link (night or day tone to match the hero); focus is a 2px ring, offset 2px, instant (drawn as an outer stroke); disabled uses fill, ink, `not-allowed` cursor and the native attribute |
| `Rail item` | `MmB9F` | tone `day`, `night` x state `default`, `active` (the current section), `hover`, `focus`; the fill is an override, not a variant | 44 tall; label then a pill (`Rail Track`, 10 x 32, 1.5px border in `ink-2` / `night-ink-2`, transparent inside) holding the fill (`Rail Fill`, 4 x 26 at 3, 3, `ink` / `night-ink`, hidden by default). Per instance, override `Rail Fill` `{enabled: true, height: 26 * progress}` or `{enabled: false}` for empty. Desktop only. Past the hero, the compact rail uses the day variants at 44 wide with the label off (P4). Fill states per tone are drawn in `Rail fill states` (`C8TOC`) on the sheet |
| `Section heading` | `DPWU5` | one | Besley 500 at `text-section`, ink, tracking -1.2 |
| `Logo plate` | `HV2ck` | one | 200 x 128, paper, 1px rule, radius 12, the one shadow on the page; image contained |
| `Project row` | `r1993` | state `default`, `hover` x size `desktop`, `mobile` (only `default` + `mobile` exists, `Row mobile`) | desktop: name column 560, description and the stack line (`Row Tags` holds one `Project Stack` text, `text-small-prose` `muted`) beside it, padding `space-2xl` top and bottom, `space-lg` at the sides; static content, not a link and not focusable (user decision, 2026-12-09); hover (fine pointer only) fills `paper-2`, nudges the name and shows the logo plate. Mobile: name (`text-lede`), description, then the stack as one comma-separated `text-small-prose` `muted` line in `Row Tags`; 1px `rule` on top, `space-lg` above and below; no hover, no logo |
| `Menu link` | `Nrx27` | state `default`, `current`, `pressed`, `focus` | mobile menu sheet only; 56 tall, a 3px tick then the label in Besley 500 at `text-title`, line height 1.1; default label `ink-2` with a 16px `rule-strong` tick; current (`aria-current="location"`, the section in view) label `ink` with the 28px accent tick, so the state isn't carried by the accent alone; pressed fills `paper-2` (also the hover look with a fine pointer); focus is a 2px `focus` ring, instant |
| `Icon button` | `vhyS8` | tone `night`, `day` x state `default`, `pressed`, `focus` | 44 x 44, 1px outline (`night-ink-2` / `ink-2`), radius control, a 22px Lucide icon (`menu`, or `x` for close); pressed fills `fog-night` / `paper-2`; focus is a 2px ring in `focus-on-dark` / `focus`; day default is transparent. Used for the mobile menu button in all four hero frames and the nav bar, and for the close button |
| `Skill item` | `tly9l` | one; per use, override `Skill Icon` (geometry, viewBox, fillRule) and `Skill Name` (content) | not interactive; a 20 x 20 logo path in `ink-2`, then the name in the body face at `text-list` (18, line height 1.3), `ink`; gap `space-sm`, padding `space-xs` top and bottom, centred vertically (row 39px, the same as the text-only row it replaced); logos come from `design-system/assets/skills/` (sources in its `SOURCE.md`) |

`Desktop · after the hero` (`iAymD`) holds `Nav · 1440 · over content` (`FwrpA`), `Rail · 1440 · over content` (`CAYQJ`, compact) and `Rail · 1440 · over content · expanded` (`ELDNY`), each over an excerpt of Projects (see P4). The two rail frames show the page 40% of the way through Projects (the excerpt sits at y −588), so their pills show full, partial and empty fills.

Logo images in pen.dev use PNG copies in `design-system/assets/raster/` (pen.dev does not render SVG image fills). The site should use the original SVGs.

## Pages

- **`Page · Desktop` (`kVi2H`), 1440, light.** Hero (night, 0%), About, Skills, Experience, Projects (first row in its hover state with the logo plate), Contact (four profiles and "Download CV") and footer. The hero nav has the wordmark at the left and a "CV" link (`Nav CV`, a `link` Button) at the right gutter, in every hero frame. The Contractual developer tags (`R1yzyG`) are React, .NET, C#, MySQL and Docker (2026-12-09, matching the job as the user's live site describes it). 6274 tall after pass C: Experience (`mNkLJ`) entries fit their content, and the Projects rows (`s7Kog`) are tighter with the stack line; the hover demo plate (`u3URG`) sits at x 412, y 291 in Projects, centred on the 163-tall first row and 31px clear of the name. Export: `docs/designs/light/home-desktop-1440.png`.
- **Skills (`PRx3o`).** The heading "What I build with" sits over three columns (Frontend, Backend, Tools): a group title at `text-group` (Besley 500, 22), then one `Skill item` per row (no rules): the tool's logo, monochrome in `ink-2` at 20px, beside its name (user decision, 2026-12-09). In the build, the logo is an inline SVG with `aria-hidden="true"` and `fill="currentColor"`, since the name beside it is the text. Below them is `Skill Group Also` (`R1b8U`), which replaced the old icon wall with text (user's list, 2026-12-08). Its title "Also" sits in column 1, and the list `Also List` (`lZPuc`) spans columns 2 and 3. That list has seven rows, also without rules, each a `text-small` `muted` label (120px) followed by the names in `text-list` `ink` (`text-body` on mobile, where they wrap), comma-separated:
  - Web: HTML, CSS, Next.js, Vite, Redux, React Query, tRPC, shadcn/ui, Lucide.
  - Languages: JavaScript, C#, Bash.
  - Mobile: Expo.
  - Data: SQLite, MSSQL.
  - Workflow: GitHub, npm, Swagger, Figma.
  - Platforms: Windows, Ubuntu.
  - Blockchain: Solidity, Hardhat, MetaMask, Ethereum.

  These are the 25 names from the user's list that aren't already in the three columns; each appears once (React Native moved to the Frontend column, after React, 2026-12-09). The section holds about 63 words. In the build, the columns and the "Also" block are each a `<ul>` (or a `<dl>` for "Also", label as `<dt>`), and the commas are plain text, not separators drawn as glyphs.
- **`Hero scroll keyframes` (`ZOT2z`).** `Hero · 0% night` (`ZD5Sr`), `Hero · 35% fog` (`KghJC`), `Hero · 70% pre-dawn` (`PGGpc`), `Hero · 100% misty dawn` (`mfRVv`). Every hero frame has the same named layers (see the Motion table), with each layer's 0 to 1 values set for that keyframe; the page hero (`xE7Om`) is the 0% state.
- **`Page · Mobile` (`QLaUj`), 390, light.** Its row `Mobile Frames` (`ZE7mu`) holds, left to right:
  - **`Home · 390` (`M3jLsy`)**, the whole page as one frame (6562 tall):
    - `Hero · 390 · night 0%` (`HBMF3`): moon (176px, halo 340) and owl in the top half, a left edge giant pine, four pine layers, the text on the near pines' flat ground, a 44px menu button, 48px actions;
    - `About` (`SJrbl`): the statement at `text-lede`, then the path ("Web developer", a 32px line, "Software engineer") under it as a sign-off, not above it, where it would read as an eyebrow;
    - `Skills` (`NIEWL`), on `paper-2`: the heading, then Frontend, Backend and Tools stacked, each a group title over two columns of `Skill item`s (column-first order), then "Also" with each label above its names;
    - `Experience` (`ZwX6B`): the heading, then four entries, each a sticky head (`Entry Head (sticky)`, on `paper` with a bottom `rule`: company, role, `[Dates to confirm]`, four position ticks), the description and the `Tag`s;
    - `Projects` (`sHkGk`): the heading, then seven `Project row` instances, size `mobile`;
    - `Contact` (`aJT6T`), on `day-sky-top`: the heading, the placeholder note, five rows (the four profiles with `[URL to confirm]`, then "Download CV" with `[CV link to confirm]`), each row at least 61px tall, then the footer (owl perch, a 2px ink line, the copyright, and "Back to the night sky" in a 44px tap target).
  - **`Hero · 390 · fog 35%` (`iiTWJ`), `Hero · 390 · pre-dawn 70%` (`bzJL4`), `Hero · 390 · misty dawn 100%` (`UUaTS`)**: the other keyframes, same named layers.
  - **`Menu · 390 · open` (`Ktmxn`)**: a full-height `paper` sheet. The bar keeps the nav's geometry (the wordmark at the left; the close button, an `Icon button` with the `x` icon, exactly where the menu button was). The six `Menu link`s (Hello, About, Skills, Experience, Projects, Contact; Hello is current) sit in the lower half, in thumb reach, above a `rule` and the "CV" link (a `link` `Button`, 48 tall) with `[CV link to confirm]`. In the build it is a modal dialog (`aria-modal`, labelled "Menu"); a link closes it and scrolls to its section.
  - **`Nav · 390 · over content` (`uF9lU`)**: the fixed nav bar once the hero is gone, `paper` with a bottom `rule`.
- **Contact rows and the footer link on mobile** use the `link` `Button`'s states: a 2px `focus` ring, instant, and `paper` as the pressed fill on `day-sky-top`. They aren't drawn per row.
- **Semantics for the build:** the hero headline is the page's `h1`; section headings are `h2`; company and project names are `h3`; the About statement is a `<p>` (36px is the ceiling for a statement paragraph); the hero owl, moon, glows, fog, pines, stars and grain are decorative (`aria-hidden`, or CSS backgrounds); the nav owl sits inside the home link, which is labelled "Jerald, home".
- **Placeholders, clearly marked in the design:** experience dates (`[Dates to confirm]`), contact URLs (`[URL to confirm]`), the CV link (`[CV link to confirm]`), the contact method note.
- **Static content comes from `constants.json` in the build** (user decision, 2026-12-09): every link, the profile URLs, the CV link and the experience dates. Until the user supplies them it holds the same clearly marked placeholders as the design, and no component hard-codes them.
- **Copy proposed in this pass, pending the user's approval:** listed in the ui-designer report of 2026-12-04. Every change shortens or re-sets existing content; none adds a fact.
