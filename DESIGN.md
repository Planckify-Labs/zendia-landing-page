# Zendia Landing Page Design Direction (Clean-Slate Optical Monolith)

## Identity
- **Product:** Zendia (`v0.2.5`, Planckify Labs), an independent desktop web browser built from scratch on the Ladybird engine and native Rust (Freya).
- **Personality:** Swiss-Japanese architectural precision meets physical optical hardware. Clean `1px` edge-to-edge structural grid lines, monumental tight-tracked grotesk typography, cool white and deep night-navy chapters, and real GPU WebGL2 optical glass refraction over bespoke studio photography.
- **Dials:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

## Palette (Zendia's own default theme, purple from the logo)
- **Light mode:** Ground `#F5F6FA`, Surface `#FFFFFF`, Secondary Band `#E6E8F0`, Primary Ink `#1F2335`, Secondary Ink `#3B4261`, Tertiary Ink `#545C8A`, Structural Hairline `rgba(31, 35, 53, 0.14)`, Accent `#7340CC`.
- **Dark mode:** Ground `#1E2030`, Surface `#2A2D45`, Secondary Band `#1A1B26`, Primary Ink `#C8D3F5`, Secondary Ink `#ABB5DE` (midpoint of text and muted), Tertiary Ink `#8F98C4`, Structural Hairline `rgba(200, 211, 245, 0.14)`, Accent `#C099FF`.
- **Night chapters (dark in both themes):** Ground `#1A1B26`, Surfaces `#1E2030` and `#2A2D45`, inks as in dark mode, Accent `#C099FF`.
- **Why:** the page and the product should read as one thing. The colours come from `Zendia/UI/Freya/src/ui/theme/data.rs`; purple is the logo's own colour, and the app's green accent stays in the app because it clashes with the logo.

## Typography
- **Monumental Display & Structural UI:** `Bricolage Grotesque` (400–800) with crisp architectural proportions and `-0.026em` display tracking, tight without letters touching.
- **Sculptural Poetic Accents:** Italic `Fraunces` reserved strictly for 1–2 emphasized words in primary statements.
- **Coordinates, Shortcuts, CLI & Hardware Telemetry:** `IBM Plex Mono` (`tabular-nums`) strictly for grid indices (`[01]`), optical readouts, keycaps, URLs, and benchmarks.

## Radius, Grid & Material Discipline
- **Architectural Grid Grammar:** Edge-to-edge `1px` hairlines divide structural bands and asymmetric splits without rounded SaaS card soup.
- **Radius Hierarchy:** `0px` structural grid cells and edge-to-edge top/footer rails; crisp `4px`–`6px` architectural controls and action blocks; `10px` framed desktop specimen plates; `999px` excluded from generic buttons (used only for actual circular lens/orb geometry inside optical physics demos).
- **Glassmorphism Dose Cap (`R-10`):** Zero decorative CSS `backdrop-filter` across chrome, cards, or bars; real GPU WebGL2 shaders (`optics.rs` + `bowl.rs` + `stage/glass.rs`) provide genuine optical refraction in the Hero Stage and Craft Bench.

## 7-Section Clean-Slate Architecture
1. **Swiss Architectural Top Bar (`SwissHeader`):** Edge-to-edge grid bar with brand coordinate cell, live chapter nav, sound/theme utility cells, and a full-height solid inverted `DOWNLOAD` block.
2. **The Monolith Hero (`MonolithHero`):** Asymmetric 70/30 hairline header (`THE INTERNET, but yours.` + concise promise and download; the headline says whose browser it is, the promise gives the reasons in plain words) directly above a 16:9 stage showing Zendia's own setup: the sun in its glass drop dragged across the valley, which recolours with it (a seamless day loop in light, a night loop in dark). It matches the headline and the logo, and no other browser has it, so features every browser shares, such as ad blocking, don't belong here. One WebGL2 glass drop rests on the meadow and follows the pointer; there is a caption, a Pause control, and two glass finishes. Phones, which cannot run Zendia, get `Send to my computer` instead of a download.
3. **Obsidian Exhibition Deck (`ExhibitionDeck`):** Full-bleed dark gallery staging all 6 real Zendia desktop captures (`Spaces`, `Colours`, `Split View`, `Compact`, `Profiles`, `Layouts`) with numbered index selectors and lightbox inspection. Zendia's command bar appears only as a real capture, never as a web imitation, and the page leaves `Ctrl+K` to the browser.
4. **Swiss Essentials Matrix (`EssentialsMatrix`):** Asymmetric `1px`-ruled architectural matrix featuring an interactive 6-browser Migration Inspector (`Chrome`/`Firefox`/`Edge`/`Brave`/`Arc`/`Zen`), Chrome and Firefox extensions through `cgx-webext` with the per-site control capture, and native 4K/BitTorrent Downloads plate.
5. **The Engineering Craft Bench (`CraftBench`):** Interactive dual-mode workbench switching between the code-accurate `mascot.rs` Physics Studio (`Pip`, `Duo`, `Drop` at gallery scale + 7-mode keycap console + real `vim.webp`/`command-bar.webp` plates) and the interactive WebGL2 `optics.rs` + `bowl.rs` Shader Bench.
6. **Local Intelligence Desk (`AgentsDesk`):** Clean split showcasing local MCP Coding Agents (`@tab` mentions; the permission prompt is shown only in the real capture) and isolated Web Chat Side Panels alongside real desktop captures.
7. **Obsidian Hardware Telemetry, Privacy & Closing Monolith (`TelemetryLedger` + `DownloadFooter`):** Colossal 3-column tabular benchmark scoreboard (Round 7: `378.4 ms`, `113.0 MB`, `6.7 ms`), real `129.5 MB` YouTube Task Manager proof, plain network disclosure ledger, panoramic architectural glass band, platform Download Desk + FAQ, and edge-to-edge `ZENDIA` masthead footer. The strip above the download desk is the valley from Zendia's own setup, by day or by night with the theme.

## Responsive States
- **Above 1840px:** content stops growing; the obsidian and white bands still reach both edges.
- **1080px and below (tablet):** menu button, full-width captures, paired cells stay side by side.
- **860px and below:** paired cells stack.
- **620px and below (phone):** one column, choice strips fill the width, captures pan in the lightbox.
- **Touch screens at any width:** 44px targets, no keyboard hints. Smallest label size everywhere is `12px` (`--fs-micro`).
