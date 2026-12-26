// Real verified Zendia product data, spaces, keymaps, benchmarks, privacy disclosures,
// and release metadata sourced directly from Planckify-Labs/zendia-desktop (v0.2.6)
// and Planckify-Labs/cgx-webext.

export const ZENDIA_VERSION = '0.2.6';
export const REPO_URL = 'https://github.com/Planckify-Labs/zendia-desktop';
export const RELEASES_URL = 'https://github.com/Planckify-Labs/zendia-desktop/releases';
export const RELEASE_FILES = `${RELEASES_URL}/download/v${ZENDIA_VERSION}`;
export const LINUX_APPIMAGE_URL = `${RELEASE_FILES}/Zendia-${ZENDIA_VERSION}-x86_64.AppImage`;
export const LINUX_ARM_APPIMAGE_URL = `${RELEASE_FILES}/Zendia-${ZENDIA_VERSION}-aarch64.AppImage`;
export const WINDOWS_SETUP = `Zendia-${ZENDIA_VERSION}-windows-x86_64-setup.exe`;
export const WINDOWS_SETUP_URL = `${RELEASE_FILES}/${WINDOWS_SETUP}`;
export const WINDOWS_ARM_SETUP_URL = `${RELEASE_FILES}/Zendia-${ZENDIA_VERSION}-windows-aarch64-setup.exe`;
export const ISSUES_URL = 'https://github.com/Planckify-Labs/zendia-desktop/issues';
export const CGX_WEBEXT_URL = 'https://github.com/Planckify-Labs/cgx-webext';
export const LADYBIRD_URL = 'https://github.com/LadybirdBrowser/ladybird';
export const FREYA_URL = 'https://github.com/freya-rs/freya';
export const AUTHOR_X_HANDLE = '@satriaali07';
export const AUTHOR_X_URL = 'https://x.com/satriaali07';

export type AtmosphereId = 'dawn' | 'lagoon' | 'meadow' | 'twilight';

export interface AtmosphereSpec {
  id: AtmosphereId;
  label: string;
  caption: string;
  theme: 'light' | 'dark';
  swatch: string;
  sunX: number; // percentage across valley
  sunY: number; // percentage from top
}

export const ATMOSPHERES: AtmosphereSpec[] = [
  {
    id: 'dawn',
    label: 'Dawn',
    caption: 'Warm apricot horizon over lilac meadow.',
    theme: 'light',
    swatch: '#e8a2c8',
    sunX: 38,
    sunY: 49,
  },
  {
    id: 'lagoon',
    label: 'Lagoon',
    caption: 'Clear alpine sky washed in cool lake glass.',
    theme: 'light',
    swatch: '#7eb2e8',
    sunX: 52,
    sunY: 43,
  },
  {
    id: 'meadow',
    label: 'Meadow',
    caption: 'Soft morning sage across quiet hills.',
    theme: 'light',
    swatch: '#86c496',
    sunX: 64,
    sunY: 46,
  },
  {
    id: 'twilight',
    label: 'Night',
    caption: 'Starry indigo sky with village lanterns lit.',
    theme: 'dark',
    swatch: '#8f7ee0',
    sunX: 48,
    sunY: 62,
  },
];

export interface BrowserSpace {
  id: string;
  name: string;
  tintLight: string;
  tintDark: string;
  accent: string;
  darkChrome?: boolean;
  folder: string;
  folderItems: string[];
  tabs: { title: string; host: string; active?: boolean }[];
  pageTitle: string;
  pageLead: string;
  pageBody: string[];
  splitTitle: string;
  splitBody: string;
}

export const BROWSER_SPACES: BrowserSpace[] = [
  {
    id: 'home',
    name: 'Home',
    tintLight: 'rgba(241, 212, 232, 0.78)',
    tintDark: 'rgba(54, 41, 66, 0.84)',
    accent: '#b0307f',
    folder: 'Reading',
    folderItems: ['Quanta Magazine', 'Aeon: a world of ideas'],
    tabs: [
      { title: 'Alps (Wikipedia)', host: 'en.wikipedia.org', active: true },
      { title: 'Ladybird Browser', host: 'ladybird.org' },
      { title: 'MDN Web Docs', host: 'developer.mozilla.org' },
      { title: 'OpenStreetMap', host: 'openstreetmap.org' },
    ],
    pageTitle: 'The Alps',
    pageLead: 'The highest and most extensive mountain range system in Europe, stretching approximately 1,200 km across eight Alpine countries.',
    pageBody: [
      'The Alpine arch extends from Nice on the western Mediterranean to Trieste on the Adriatic and Vienna at the beginning of the Pannonian Basin.',
      'The mountains were formed over tens of millions of years as the African and Eurasian tectonic plates collided, pushing marine sedimentary rocks upward into peaks like Mont Blanc and the Matterhorn.',
    ],
    splitTitle: 'Field Notes · Mont Blanc',
    splitBody: 'Elevation 4,808.73 m (15,776.7 ft). First ascent 8 August 1786 by Jacques Balmat and Michel-Gabriel Paccard. Glacial meltwater feeds the Rhone, Rhine, Po, and Danube basins.',
  },
  {
    id: 'work',
    name: 'Work',
    tintLight: 'rgba(204, 224, 246, 0.8)',
    tintDark: 'rgba(32, 46, 74, 0.86)',
    accent: '#2160c4',
    folder: 'Launch',
    folderItems: ['The Rust Programming Language', 'Docs.rs'],
    tabs: [
      { title: 'Getting started (Rust)', host: 'rust-lang.org', active: true },
      { title: 'zendia-desktop · GitHub', host: 'github.com' },
      { title: 'cgx-webext · API Coverage', host: 'github.com' },
    ],
    pageTitle: 'The Rust Programming Language',
    pageLead: 'Build reliable and efficient native software without a garbage collector.',
    pageBody: [
      'Zendia pairs the Ladybird web engine with a native Rust UI built in Freya, isolating downloads, torrents, extensions, sync, and coding agents in sandboxed helper processes.',
      'Every browser command flows through one typed registry, so keyboard shortcuts, the command palette, extensions, and AI agents share the exact same permissions and audit trail.',
    ],
    splitTitle: 'Architecture · Process Map',
    splitBody: 'UI process (Freya + Skia GPU Liquid Glass) communicates over typed IPC with Hub, WebContent, ExtensionServer (cgx-webext), DownloadServer, TorrentServer, SyncServer, and AgentServer.',
  },
  {
    id: 'studio',
    name: 'Studio',
    tintLight: 'rgba(246, 224, 200, 0.8)',
    tintDark: 'rgba(66, 46, 36, 0.85)',
    accent: '#9c4f00',
    folder: 'Type',
    folderItems: ['Google Fonts', 'APCA Contrast Spec'],
    tabs: [
      { title: 'Color theory (Wikipedia)', host: 'en.wikipedia.org', active: true },
      { title: 'Are.na · Optical Glass', host: 'are.na' },
      { title: 'Ink System Spec', host: 'local/InkSystem.md' },
    ],
    pageTitle: 'APCA Adaptive Ink',
    pageLead: 'Text and icons on Liquid Glass solve their colour mathematically against the glass tint, never faded by opacity.',
    pageBody: [
      'Primary labels target Lc 75 contrast, secondary metadata Lc 60, and tertiary hints Lc 45 in OKLCH lightness space while preserving subtle hue vibrancy.',
      'Floating glass surfaces over busy pages smoothly compress backdrop lightness into a legible band before tinting, keeping menus readable over bright articles and dark video alike.',
    ],
    splitTitle: 'Material Tokens · Surface Textures',
    splitBody: 'Choose from Grain, Sand, Denim, or Tweed micro-textures and tune glass strength per Space, so each space keeps its own mood without losing legibility.',
  },
  {
    id: 'night',
    name: 'Night',
    tintLight: 'rgba(54, 52, 92, 0.9)',
    tintDark: 'rgba(30, 32, 52, 0.92)',
    accent: '#c099ff',
    darkChrome: true,
    folder: 'Docs',
    folderItems: ['Docs.rs', 'MDN Web Docs'],
    tabs: [
      { title: 'Vim (Wikipedia)', host: 'en.wikipedia.org', active: true },
      { title: 'Lobsters', host: 'lobste.rs' },
      { title: 'LWN.net', host: 'lwn.net' },
    ],
    pageTitle: 'Modal Keyboard Navigation',
    pageLead: 'Off by default so Zendia feels familiar immediately. Turn on Vim mode and every key gains a clear job.',
    pageBody: [
      'Navigate pages with j/k, summon UI-drawn jump labels on any link with s, drive the sidebar Explorer with Space e, or summon your coding agent with Space a a.',
      'Your Liquid Glass mascot rests quietly in the corner, morphing between Normal, Insert, Visual, Explorer, Toolbar, Library, and Window poses, and ducks politely when your cursor approaches.',
    ],
    splitTitle: 'Which-Key · Compiled Profiles',
    splitBody: 'Keymaps compile into an instant local lookup table in the UI process so standard motions answer within a single frame with zero IPC lag on keystrokes.',
  },
];

export interface VimModeSpec {
  key: 'n' | 'i' | 'v' | 'e' | 't' | 'l' | 'w';
  name: string;
  color: string;
  endColor: string;
  shortcut: string;
  summary: string;
}

export const VIM_MODES: VimModeSpec[] = [
  { key: 'n', name: 'Normal', color: '#c3e88d', endColor: '#4fd6be', shortcut: 'Esc', summary: 'Scroll with j / k, jump links with s, summon command palette with Ctrl+K.' },
  { key: 'i', name: 'Insert', color: '#fca7ea', endColor: '#c099ff', shortcut: 'i', summary: 'Type into fields, search bars, and editors naturally.' },
  { key: 'v', name: 'Visual', color: '#c099ff', endColor: '#82aaff', shortcut: 'v', summary: 'Select text with motions and text objects, yank or ask Web Chat.' },
  { key: 'e', name: 'Explorer', color: '#ffc777', endColor: '#fca7ea', shortcut: 'Space e', summary: 'Browse spaces, folders, pinned tabs, and splits right in the sidebar.' },
  { key: 't', name: 'Toolbar', color: '#82aaff', endColor: '#4fd6be', shortcut: 'Space m', summary: 'Step across top-bar buttons, extensions, and the address bar.' },
  { key: 'l', name: 'Library', color: '#4fd6be', endColor: '#82aaff', shortcut: 'Space o o', summary: 'Jump through Downloads, History, Bookmarks, Media, and Routing.' },
  { key: 'w', name: 'Window', color: '#ff966c', endColor: '#fca7ea', shortcut: 'Space w', summary: 'Move focus across Split View panes, resize panels, and manage windows.' },
];

export const MASCOT_SPECS = [
  { id: 'pip' as const, name: 'Pip', description: 'The logo, awake in its glass bowl' },
  { id: 'duo' as const, name: 'Duo', description: 'Two halves that move as a pair' },
  { id: 'drop' as const, name: 'Drop', description: 'A calm drop with a warm heart' },
];

export const SUPPORTED_AGENTS = [
  { id: 'claude', name: 'Claude Code', color: '#d97757', detail: 'Reads tabs, fills forms, and runs multi-step tasks under explicit permission prompts.' },
  { id: 'codex', name: 'Codex', color: '#10a37f', detail: 'Audits pages, inspects network traffic, and reports structured findings in the dock.' },
  { id: 'antigravity', name: 'Antigravity', color: '#4285f4', detail: 'Runs parallel tab inspections and visual checks without stealing your active view.' },
  { id: 'cursor', name: 'Cursor', color: '#8f98c4', detail: 'Connects straight through Zendia’s built-in local agent server.' },
  { id: 'opencode', name: 'OpenCode', color: '#f5a742', detail: 'Uses your existing local configuration and model choices.' },
  { id: 'kiro', name: 'Kiro', color: '#9046ff', detail: 'Detected automatically if installed on your machine.' },
];

export const SUPPORTED_WEBCHATS = [
  { name: 'ChatGPT', color: '#10a37f' },
  { name: 'Claude', color: '#d97757' },
  { name: 'Gemini', color: '#4285f4' },
  { name: 'Kimi', color: '#1783ff' },
  { name: 'Grok', color: '#8f98c4' },
  { name: 'DeepSeek', color: '#4d6bfe' },
  { name: 'Perplexity', color: '#20b8cd' },
  { name: 'Copilot', color: '#7f5af0' },
];

export const EVERYDAY_ESSENTIALS = [
  {
    step: '01',
    title: 'Move over in seconds',
    body: 'Import bookmarks, history, open tabs, and saved passwords directly from Chrome, Firefox, Edge, Brave, Arc, or Zen during first launch.',
  },
  {
    step: '02',
    title: 'Profiles that stay truly separate',
    body: 'Keep Personal, Work, and School in isolated windows with their own logins, extensions, colors, and a calm new tab featuring your pixel avatar.',
  },
  {
    step: '03',
    title: 'Watch, listen, and stream',
    body: 'Built-in media playback, Picture-in-Picture video, and Widevine protected-media support (verified live with Spotify) so everyday sites just work.',
  },
  {
    step: '04',
    title: 'Encrypted sync when you want it',
    body: 'No Zendia account needed. Connect your own Mozilla account anytime for end-to-end encrypted Firefox Sync across your computers.',
  },
];

// Real verified benchmarks from Zendia/Documentation/Performance.md (Dec 25, 2026, Round 7).
// Round 6's cold start (176.2 ms) read files that were still in memory, so it must not be quoted
export interface BenchmarkItem {
  metric: string;
  headline: string;
  numericValue: number;
  prefix?: string;
  decimals: number;
  value: string;
  unit: string;
  baseline: string;
  delta: string;
  context: string;
  ratio: number;
}

export const BENCHMARKS: BenchmarkItem[] = [
  {
    metric: 'Cold launch to first frame',
    headline: 'Opens in under 0.4 seconds',
    numericValue: 378.4,
    decimals: 1,
    value: '378.4',
    unit: 'ms',
    baseline: '626.3 ms before tuning',
    delta: '-39.6%',
    context: 'Answers your first keystroke after 392.1 ms. A warm start shows its first frame in 166.9 ms.',
    ratio: 0.6,
  },
  {
    metric: 'Memory with an empty window',
    headline: 'Leaves room for everything else',
    numericValue: 113.0,
    decimals: 1,
    value: '113.0',
    unit: 'MB',
    baseline: '339.5 MB before tuning',
    delta: '-66.7%',
    context: 'Two processes and 0.1% of one CPU core while idle.',
    ratio: 0.33,
  },
  {
    metric: 'Command bar typing response',
    headline: 'Instant search across every tab',
    numericValue: 6.7,
    decimals: 1,
    value: '6.7',
    unit: 'ms',
    baseline: '18.6 ms before tuning',
    delta: '-63.8%',
    context: 'No late frames while typing in the command bar.',
    ratio: 0.36,
  },
  {
    metric: '500 unloaded tabs in 25 folders',
    headline: 'Tab hoarders welcome',
    numericValue: 19.2,
    prefix: '+',
    decimals: 1,
    value: '+19.2',
    unit: 'MB',
    baseline: '+133.9 MB before tuning',
    delta: '-85.7%',
    context: 'Keep whole research projects in the sidebar without loading every page.',
    ratio: 0.14,
  },
];

// Real privacy disclosure rows straight from Zendia/Documentation/Privacy.md
export const PRIVACY_CONNECTIONS = [
  {
    what: 'Search suggestions',
    who: 'Your search engine, off in private windows',
    control: 'Settings > Search: "Show search suggestions"',
  },
  {
    what: 'Update check, every 12 hours',
    who: 'GitHub',
    control: 'Cannot be turned off yet. You choose whether updates install by themselves',
  },
  {
    what: 'uBlock Origin, installed on first start and updated',
    who: 'addons.mozilla.org',
    control: 'Turn off the Shield',
  },
  {
    what: 'Ad and tracker lists, once a day',
    who: 'The lists’ own servers, such as easylist.to',
    control: 'Settings > Privacy & Security: "Built-in content blocker"',
  },
  {
    what: 'Known password breaches, once a day',
    who: 'Mozilla (compared on your computer)',
    control: 'Settings > Passwords and Autofill',
  },
  {
    what: 'Video download helpers, when missing',
    who: 'GitHub (yt-dlp, ffmpeg, deno)',
    control: 'Downloads > Video settings',
  },
  {
    what: 'Widevine, when a site asks to play protected video',
    who: 'Google, then daily updates',
    control: 'Settings, search for "DRM"',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Can I bring my bookmarks, tabs, and passwords from Chrome or Firefox?',
    a: 'Yes. On first launch, Zendia finds browsers already on your computer (Chrome, Firefox, Edge, Brave, Arc, and Zen) and lets you import bookmarks, history, open tabs, and passwords in a single press.',
  },
  {
    q: 'Do my favorite Chrome and Firefox extensions actually work?',
    a: 'Yes. Through Planckify Labs’ open-source Rust WebExtensions engine (cgx-webext), Zendia runs Manifest V2 and V3 add-ons from both the Chrome Web Store and Firefox Add-ons. uBlock Origin is ready from launch, and you control per-site access for every extension.',
  },
  {
    q: 'Can I listen to Spotify and watch streaming video?',
    a: 'Zendia includes native video/audio playback, Picture-in-Picture, and sandboxed Widevine protected-media support (verified live on Spotify), plus a built-in 4K/1080p/MP3 video downloader when you want to save clips offline.',
  },
  {
    q: 'Do I have to use Vim keys or AI features?',
    a: 'Not at all. Vim mode is off by default so Zendia opens like any familiar browser, and both coding agents and web chat side panels stay completely asleep unless you open them.',
  },
  {
    q: 'Is Zendia free, private, and available for my OS?',
    a: 'Zendia is free and open source under the BSD-2-Clause license, with zero telemetry and no Zendia account. There are v0.2.6 downloads for Linux (Ubuntu 22.04 or as new) and Windows 10 and 11, each also for ARM processors. There is no macOS download yet.',
  },
  {
    q: 'Is Zendia ready to be my only browser?',
    a: 'Not for everyone yet. Zendia is at version 0.2.6, and Ladybird, the engine it is built on, is still alpha software. Some sites won’t work and it can crash, so keep your current browser installed while you try it.',
  },
];
