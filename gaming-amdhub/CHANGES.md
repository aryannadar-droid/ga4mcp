# CHANGES: NEW_HOME_V2 ("You already play on AMD")

A new homepage layer added **beside** the locked build (`FEATURES_LOCKED.md`). It is switched by one flag:

```ts
// src/flags.ts
export const NEW_HOME_V2 = …; // set to false, or build with VITE_NEW_HOME_V2=false
```

- **Flag off:** the homepage is exactly the locked build. The new code is dropped from the bundle (verified: no V2 strings in the output) and all 84 locked checks pass.
- **Flag on:** the new sections render around the locked ones. All 84 locked checks still pass at 1440 × 900 and 390 × 844, `check:acceptance` passes, and all 58 new-layer checks pass.

## Storyboard redesign (latest)

Based on the reference sites (Arago, Oryzo, Amix, Insta360 Luna, MemoryQuest) and the *Homepage Flow* sheet of the experience plan. The *Decisions & Open Points* sheet was ignored, as asked.

- **Look:** brand black / orange / gold stay in charge. Orange is still only for actions and gold for proof. Cyan, violet and magenta are used only as light: glows, the RGB rule under titles, card edges on hover, HUD kickers ("02 / 05 · INSIDE"), and a violet grid backdrop.
- **Chip story hero** (`src/v2/ChipStory.tsx` + `src/v2/ChipSkeleton.tsx`, replaces `HeroV2.tsx`). It is one pinned scene, built from your two Ryzen 9000 reference images, with the scroll pacing of thewatch.60fps.fr.
  - **Frame 0:** the merged hero (same headline, CTA, offer chip, footnote, View in 3D and story video) next to the assembled processor.
  - **Exploded view:** the processor lifts apart into the seven layers of reference 1: heat spreader (AMD / RYZEN / 9000 Series), thermal interface layer, compute chiplets + I/O die, silicon interposer, package substrate and contact pins. Each has an orange dot, a leader line and the label copy from the image.
  - **Compute chiplet:** the view zooms in and one chiplet opens into the five layers of reference 2: compute die, L3 cache layer, silicon interconnect, dielectric layer and chiplet package base. The three facts card from that image (Zen 5 cores · up to 96 MB L3 · high-speed interconnect) sits beside it.
  - **Power:** the chiplet closes and glows orange. **Efficiency:** the processor re-assembles over cyan light and ends on "Will my game run?".
  - It's all drawn in CSS 3D: die tiles and surface parts are inline SVG images, and the chiplet only mounts once the story starts. Phones show numbered dots on the layers with a matching numbered list in the caption. Screen readers get every layer as text, and reduced motion shows both exploded views as static diagrams.
- **Radeon zoom** (`RadeonZoom.tsx`), the Insta360-style mid-page push-in. The card's shroud fades away and the view moves into the chip, lighting ray (cyan), AI (violet), FSR and video-memory zones, one caption at a time.
- **Six USPs** (`Usps.tsx`): performance, FPS, low latency, visual quality, efficiency and upgradeability. Each has one line and one proof placeholder with a source.
- **Compare side by side** (`CompareV2.tsx`): processor and graphics tabs; 2 columns on phones and 3 on desktop, picked with selects. Plain words and *Best for* come first, with *From ₹* below; full specs open on demand. *View sellers* picks the product in Find a seller. Fires `compare_view`.
- **Take your build with you** (`BuildSummary.tsx`, inside Find a seller). It downloads a one-page HTML summary of the saved builder build, else the game-check match, else a starting build. The summary lists parts, specs, case size and exact seller links with UTM, plus a disclaimer. Fires `build_save {channel: download}`.
- The phone bottom bar stays hidden while the chip story fills the screen.
- To keep the *From ₹* cards in the first half of the page (acceptance check), the story is 470vh on desktop and 430svh on phones, and the Radeon zoom is 240svh. They sit at 49%, so adding sections above them will need the story shortened.
- **Checks:** check:v2 96/96 (adds story stages, USPs, compare, build summary); check:locked 84/84 with the flag on and with it off; check:acceptance all pass. Lighthouse mobile on `/`: performance 91, accessibility 100.

## Page order with the flag on (no repeated sections)

Follows the experience plan: hero → product story → USPs → paths → discovery → creator builds → compare → where to buy.

1. **Chip story hero** (merged hero features kept)
2. **New:** Radeon zoom
3. **New:** Six USPs
4. **New:** Presence band (four stats that count up)
5. **Merged "What are you building?"** (new design, owns `#doors`). Brought over from the original doors: need-led line ("Play games without a graphics card."), the two-question quiz, the "Saved" badge, each door's page contents and budget.
6. **New:** "Will my game run?" check
7. **Original, unchanged:** From ₹ strip → FPS in your games → Build-your-PC journey
8. **New:** Know what you're getting (three 30-second explainers) → Builds from India's creators (sample data) → Compare side by side
9. **Original, unchanged:** Guides
10. **Merged Find a seller** (new quiet design, owns `#sellers`), now with the build summary download. Brought over from the original Sellers: product picker (shared with *View sellers* on the product cards), persona-first ordering, "Best match for you", verified ticks, kinds and seller CTAs.
11. **New, phones only:** bottom bar with "Will my game run?" and "Find a seller"

## Files added

| File | What |
| --- | --- |
| `FEATURES_LOCKED.md` | Inventory of every locked route, section, component, script and event |
| `CHANGES.md` | This file |
| `src/flags.ts` | The `NEW_HOME_V2` flag |
| `src/v2/content.ts` | All copy, stats (with sources), game-check rules, explainers, **sample** creator builds, seller settings |
| `src/v2/lib.ts` | `trackV2` (same payload shape as the locked `track`), seller links with `utm_campaign` = persona id or `home`, build matching, plain-words levels, count-up |
| `src/v2/v2.css` | New look and feel, scoped to `.v2`: black `#07080A`, orange `#FF6A13`, gold `#D4A64A`, light gold `#F2D58A`, off-white `#F3F1EC`; thumb-sized chips |
| `src/v2/HomeV2.tsx` | `HomeV2Lead` (sections 1–6) and `HomeV2Tail` (seller list + phone bar) |
| `src/v2/ChipStory.tsx` | Pinned chip-story hero (replaced the earlier `HeroV2.tsx`): headline with orange "AMD", one orange action, story button, three floating tags, then the scroll-led chip dissection |
| `src/v2/RadeonZoom.tsx`, `Usps.tsx`, `CompareV2.tsx`, `BuildSummary.tsx` | Storyboard sections (see above) |
| `src/v2/PresenceBand.tsx` | Four gold stat tiles with sources; count-up on scroll; `presence_view` at 50% visible |
| `src/v2/DoorsV2.tsx` | Three doors (stacked full-width on phones) to the existing persona pages |
| `src/v2/GameCheck.tsx` | Games, screen and budget → Ryzen + Radeon pair, plain-words bars (labelled illustrative), streaming line, See the full build / Save / Share on WhatsApp |
| `src/v2/Explainers.tsx` | Three explainer cards (play button, 0:30, one plain line) |
| `src/v2/VideoModal.tsx` | Native `<dialog>` video; `explainer_play` at 0 / 25 / 50 / 75 / 100 % |
| `src/v2/CreatorBuilds.tsx` | Horizontal creator build row (Copy build / Save); **sample data** |
| `src/v2/FindSeller.tsx` | Four named partners, one trust line each, exact product pages, UTM |
| `src/v2/PhoneActionBar.tsx` | Phone bottom bar; hidden while the hero's button or the game check is on screen (one orange per screen) |
| `public/placeholders/story-60s.webm`, `.mp4` | Placeholder 60-second story video (~45 KB each) |
| `public/placeholders/explainer-30s.webm`, `.mp4` | Placeholder 30-second explainer video (~22 KB each) |
| `scripts/locked-check.cjs` | Regression check of every locked feature at desktop and 390 × 844 (`npm run check:locked`) |
| `scripts/v2-check.cjs` | Checks for the new layer, events and phone rules (`npm run check:v2`) |
| `docs/screenshots/v2-*.png` | Screenshots of the new layer at 1440 and 390 |

## Existing files touched (minimum needed)

| File | Change | Why |
| --- | --- | --- |
| `src/pages/Home.tsx` | Imports plus a second layout used only when `NEW_HOME_V2` is on (merged hero → sentinel → new sections → original strip, FPS, build journey and guides → merged sellers). The flag-off layout is the original, line for line | Mount the new layer and, as you asked, merge the three repeated sections instead of showing old and new versions |
| `vite.config.ts` | Single-file inliner also accepts `.webm` / `.mp4` | So the single HTML file carries the placeholder videos |
| `package.json` | Added the `check:locked` and `check:v2` scripts | To run the new regression checks |
| `scripts/acceptance.cjs` | The "anchor jump past the hero" test clicks the hero's *Will my game run?* when the merged hero is present (the original *Start building* is no longer there) | The merged hero has no Start building button; the check itself is unchanged |

The original `Hero`, `PersonaDoors` and `Sellers` components are untouched; they render whenever the flag is off. The merged sections reuse the original data, the `OfferChip` component, the chip viewer, the persona store and the `selectedProduct` store.

No other locked file was changed. Event names are reused, not edited: the locked `track()` and `analytics.ts` are untouched, and new pushes go through `trackV2`.

## Tracking (new pushes, all with `layer: "home_v2"`)

| Event | Params from the brief | Also sent, so existing reports keep working |
| --- | --- | --- |
| `presence_view` *(new)* | `page` | `section` |
| `compare_view` *(reused)* | `compared`, `product` | `section: v2_compare`, `build` (tab) |
| `explainer_play` *(new)* | `video_id`, `percent_watched` | `section` |
| `persona_select` *(reused)* | `persona_id` | `persona`, `section: persona_doors`, `method` (`door` / `quiz` / `need_line`), same values as the original doors |
| `game_check` *(reused)* | `game`, `screen`, `budget_band` | `build_id`, `product`, `resolution`, `section` |
| `build_save` / `build_share` *(reused)* | `build_id`, `channel` (`device` / `whatsapp` / `copy` / `download`) | `build`, `method`, `section` |
| `partner_click` *(reused)* | `partner_name`, `partner_type`, `product`, `persona_id` | `seller_name`, `link_url`, `utm_campaign`, `section: sellers` (same as the original section) |
| `builder_start` *(locked event, unchanged)* | — | Fired by "See the full build →" with `section: v2_game_check` |

---

## Collisions with locked features: your decision needed

For each one, the version currently live leaves the locked feature untouched.

**Resolved by your instruction ("merge the repeated sections into the new design"):** C1, C3 and C4 below are now merged as described under *Page order*. The remaining collisions are still open.

**C1 · Hero (resolved: merged).** The locked hero ("The fastest gaming processors…") is a locked feature, so as instructed the new hero is added **above** it. The locked hero (Start building, offer chip, View in 3D) now sits on the second screen, and the page has two `<h1>`s.
- **A (live):** keep both heroes.
- **B:** hide the locked hero when the flag is on. That edits a locked page, and its 3D chip viewer and offer chip would need a new home.

**C2 · Header "Find a seller".** The brief wants a quiet outline link in the header. The locked header has the orange "Where to buy" button, which an earlier revision required in the first phone screen and which the locked acceptance check tests. So the first screen now has two orange buttons, the header's and the hero's (not side by side, but on one screen).
- **A (live):** keep the locked header.
- **B:** with the flag on, restyle the header button as a quiet "Find a seller" outline. That changes a locked component and the earlier first-screen rule.

**C3 · Two "What are you building?" sections (resolved: merged).** The new doors and the locked persona doors (different copy, plus the need-led line and the two-question quiz) both appear.
- **A (live):** keep both.
- **B:** hide the locked doors when the flag is on, and move the need-led line and quiz into the new doors.

**C4 · Two seller sections, two UTM fallbacks (resolved: merged; links use `utm_campaign=home` without a persona, as briefed).** The locked Sellers section (product picker; `utm_campaign=general` without a persona) and the new quiet Find a seller section (`utm_campaign=home`, as briefed) both appear, so reports will show both `general` and `home`.
- **A (live):** keep both.
- **B:** hide the locked Sellers when the flag is on, or align both on one fallback value.

**C5 · Phone bottom bar vs the locked pinned top bar.** An earlier revision replaced the phone bottom bar with the pinned top bar. With both bars showing after the locked hero, a phone screen shows the top bar's orange "Where to buy" and the bottom bar's orange "Will my game run?". I've reduced the overlap (the bottom bar hides on the first screen and inside the game check), but not removed it.
- **A (live):** keep both bars.
- **B:** make the top bar's buy button an outline while the flag is on (a locked change), or drop the bottom bar.

**C6 · Reused event names, different parameters.** The brief's parameters (`persona_id`, `partner_name`, `budget_band`…) differ from the locked ones (`persona`, `seller_name`, `resolution`…).
- **A (live):** new pushes carry both sets, plus `layer: home_v2` to filter on.
- **B:** brief parameters only. Locked reports keyed on the old names would then miss the new pushes.

**C7 · "No horizontal scroll except the creator row".** The new layer complies. The locked phone layouts still use deliberate side-scrollers: the From ₹ strip, the FPS tabs, the configurator's start chips and the persona-C compare swipe.
- **A (live):** leave the locked scrollers.
- **B:** convert them to stacked or wrapped layouts (locked changes).

**C8 · "Remove any expired offer banner".** The locked offer chip already hides itself after `offer.endsAt`, and `endsAt` is `null` (not expired), so nothing was removed. It now sits in the locked hero below the fold.
- **A (live):** leave it.
- **B:** set an end date, or hide the chip while the flag is on.

## Content notes (not locked, but please check)

- **Chip skeleton labels** are used exactly as in your reference images; please have AMD confirm them. Desktop Ryzen 9000 chips connect their chiplets through the organic package substrate, not a *silicon interposer*. The *L3 cache layer under the compute die* matches the X3D chips (2nd-gen 3D V-Cache), not every Ryzen 9000. "Up to 96 MB L3" holds for the Ryzen 7 9800X3D; the 9950X3D has 128 MB. All of this copy is in `chipStory` in `src/v2/content.ts`.

- **Hero sub copy:** "The same AMD chips inside PlayStation 5, Xbox Series X|S and Steam Deck…". The consoles and Steam Deck use custom AMD chips, not the same chips as Ryzen / Radeon PC parts. Suggested: "AMD chips also power PlayStation 5…". Your exact copy is live and editable in `src/v2/content.ts`.
- **Stats** (97.9M, 45%, 3,000, 1 in 4) are used as supplied with their sources; I haven't verified them.
- **Imagery:** the brief asks for real Indian setups and creators, but the original brief ruled out stock photos of people. The layer uses CSS light-and-glow art and initials until real, consenting creator photos exist. All creator builds are **sample data**.
- **Game-check bars** are illustrative plain-words levels from a simple rule (`gameCheck.tier`, `screenLoad`, game weight in `src/v2/content.ts`), clearly labelled until AMD-tested figures are wired in.
