# Zendia Landing Page Design Direction (Clean-Slate Optical Monolith)

## Identity
- **Product:** Zendia (`v0.2.5`, Planckify Labs), an independent desktop web browser built from scratch on the Ladybird engine and native Rust (Freya).
- **Personality:** Swiss-Japanese architectural precision meets physical optical hardware. Clean `1px` edge-to-edge structural grid lines, monumental tight-tracked grotesk typography, dramatic Museum Stone and Obsidian Carbon chapters, and real GPU WebGL2 optical glass refraction over bespoke studio photography.
- **Dials:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

## Palette (Museum Stone + Carbon Ink + Optical Vermilion-Amber)
- **Light Mode (Museum Stone):** Ground `#ECECE7`, Surface `#FFFFFF`, Secondary Band `#E3E3DC`, Primary Ink `#0B0C10`, Secondary Ink `#464954`, Tertiary Ink `#595D6A`, Structural Hairline `rgba(11, 12, 16, 0.14)`, Deliberate Accent `#B83B14` (Optical Vermilion-Amber, `>= 5.3:1` on stone, `6.1:1` on white).
- **Dark Mode (Carbon Studio):** Ground `#090A0E`, Surface `#12141B`, Secondary Band `#0E1016`, Primary Ink `#F4F5F7`, Secondary Ink `#BCC1D0`, Tertiary Ink `#949BB0`, Structural Hairline `rgba(244, 245, 247, 0.14)`, Deliberate Accent `#FFAE63` (Luminous Optical Amber, `>= 11.4:1` on carbon).
- **Exhibition & Telemetry Obsidian Chapters:** Dedicated deep carbon `#090A0E` with `#F4F5F7` ink (`18.5:1`), `#BCC1D0` secondary (`11.2:1`), and `#FFAE63` amber telemetry highlights (`11.4:1`).

## Typography
- **Monumental Display & Structural UI:** `Bricolage Grotesque` (400–800) with crisp architectural proportions and `-0.026em` display tracking, tight without letters touching.
- **Sculptural Poetic Accents:** Italic `Fraunces` reserved strictly for 1–2 emphasized words in primary statements.
- **Coordinates, Shortcuts, CLI & Hardware Telemetry:** `IBM Plex Mono` (`tabular-nums`) strictly for grid indices (`[01]`), optical readouts, keycaps, URLs, and benchmarks.

## Radius, Grid & Material Discipline
- **Architectural Grid Grammar:** Edge-to-edge `1px` hairlines divide structural bands and asymmetric splits without rounded SaaS card soup.
- **Radius Hierarchy:** `0px` structural grid cells and edge-to-edge top/footer rails; crisp `4px`–`6px` architectural controls and action blocks; `10px` framed desktop specimen plates; `999px` excluded from generic buttons (used only for actual circular lens/orb geometry inside optical physics demos).
- **Glassmorphism Dose Cap (`R-10`):** Zero decorative CSS `backdrop-filter` across chrome, cards, or bars; real GPU WebGL2 shaders (`optics.rs` + `bowl.rs` + `stage/glass.rs`) provide genuine optical refraction in the Hero Stage and Craft Bench, with at most 1 frosted command bar modal (`.cmd-modal`) when summoned.

## 7-Section Clean-Slate Architecture
1. **Swiss Architectural Top Bar (`SwissHeader`):** Edge-to-edge grid bar with brand coordinate cell, live chapter nav, sound/theme utility cells, and a full-height solid inverted `DOWNLOAD` block.
2. **The Monolith Hero (`MonolithHero`):** Asymmetric 70/30 hairline header (`OPEN A TAB. Breathe out.` + concise promise and download; the headline says how Zendia feels, the promise gives the reasons) directly above a 16:9 stage showing Zendia's own setup: the sun in its glass drop dragged across the valley, which recolours with it (a seamless day loop in light, a night loop in dark). It matches the headline and the logo, and no other browser has it, so features every browser shares, such as ad blocking, don't belong here. One WebGL2 glass drop rests on the meadow and follows the pointer; there is a caption, a Pause control, and two glass finishes. Phones, which cannot run Zendia, get `Send to my computer` instead of a download.
3. **Obsidian Exhibition Deck (`ExhibitionDeck`):** Full-bleed dark gallery staging all 6 real Zendia desktop captures (`Spaces`, `Colours`, `Split View`, `Compact`, `Profiles`, `Layouts`) with numbered index selectors, lightbox inspection, and an interactive `Ctrl+K` Command Bar modal.
4. **Swiss Essentials Matrix (`EssentialsMatrix`):** Asymmetric `1px`-ruled architectural matrix featuring an interactive 6-browser Migration Inspector (`Chrome`/`Firefox`/`Edge`/`Brave`/`Arc`/`Zen`), Chrome and Firefox extensions through `cgx-webext` with the per-site control capture, and native 4K/BitTorrent Downloads plate.
5. **The Engineering Craft Bench (`CraftBench`):** Interactive dual-mode workbench switching between the code-accurate `mascot.rs` Physics Studio (`Pip`, `Duo`, `Drop` at gallery scale + 7-mode keycap console + real `vim.webp`/`command-bar.webp` plates) and the interactive WebGL2 `optics.rs` + `bowl.rs` Shader Bench.
6. **Local Intelligence Desk (`AgentsDesk`):** Clean split showcasing local MCP Coding Agents (`@tab` mentions + interactive `Allow [y]` / `Deny [n]` permission simulator) and isolated Web Chat Side Panels alongside real desktop captures.
7. **Obsidian Hardware Telemetry, Privacy & Closing Monolith (`TelemetryLedger` + `DownloadFooter`):** Colossal 3-column tabular benchmark scoreboard (Round 7: `378.4 ms`, `113.0 MB`, `6.7 ms`), real `129.5 MB` YouTube Task Manager proof, plain network disclosure ledger, panoramic architectural glass band, platform Download Desk + FAQ, and edge-to-edge `ZENDIA` masthead footer.

## Responsive States
- **Above 1840px:** content stops growing; the obsidian and white bands still reach both edges.
- **1080px and below (tablet):** menu button, full-width captures, paired cells stay side by side.
- **860px and below:** paired cells stack.
- **620px and below (phone):** one column, choice strips fill the width, captures pan in the lightbox.
- **Touch screens at any width:** 44px targets, no keyboard hints. Smallest label size everywhere is `12px` (`--fs-micro`).
