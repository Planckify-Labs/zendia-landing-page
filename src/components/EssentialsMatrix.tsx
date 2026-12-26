import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { CGX_WEBEXT_URL } from '../data/zendiaData';

interface EssentialsMatrixProps {
  onOpenLightbox: (src: string, alt: string) => void;
}

const IMPORT_BROWSERS = [
  {
    id: 'chrome',
    name: 'Chrome',
    items: ['Bookmarks & folders', 'Browsing history', 'Open tabs', 'Saved passwords (via OS keychain)'],
    note: 'Detected automatically on first launch. Stays 100% local on your machine.',
  },
  {
    id: 'firefox',
    name: 'Firefox',
    items: ['Bookmarks & tags', 'Browsing history', 'Open tabs', 'Optional encrypted Firefox Sync'],
    note: 'Already using Firefox Sync? Sign into your own Mozilla account anytime.',
  },
  {
    id: 'arc',
    name: 'Arc',
    items: ['Spaces & pinned folders', 'Bookmarks', 'History', 'Saved credentials'],
    note: 'Maps smoothly into Zendia Spaces and collapsible sidebar folders.',
  },
  {
    id: 'zen',
    name: 'Zen',
    items: ['Workspaces & folders', 'Bookmarks', 'History', 'Firefox Sync compatibility'],
    note: 'Familiar vertical sidebar rhythm with native Rust + Ladybird performance.',
  },
  {
    id: 'brave',
    name: 'Brave',
    items: ['Bookmarks', 'History', 'Open tabs', 'Saved passwords'],
    note: 'Pairs directly with Zendia’s built-in uBlock Origin blocker.',
  },
  {
    id: 'edge',
    name: 'Edge',
    items: ['Favorites & folders', 'History', 'Open tabs', 'Saved passwords'],
    note: 'One-click local profile migration with zero cloud account required.',
  },
];

export function EssentialsMatrix({ onOpenLightbox }: EssentialsMatrixProps) {
  const [sourceBrowser, setSourceBrowser] = useState(IMPORT_BROWSERS[0].id);

  const currentSource = IMPORT_BROWSERS.find((b) => b.id === sourceBrowser) ?? IMPORT_BROWSERS[0];

  return (
    <section id="essentials" className="essentials-section" aria-labelledby="essentials-heading">
      <div className="band-header">
        <span className="band-idx">[02]</span>
        <span>EVERYDAY ESSENTIALS · READY DAY ONE</span>
      </div>

      {/* Row 1: Asymmetric 56 / 44 Swiss Split: 1-Click Migration Inspector + Chrome and Firefox extensions */}
      <div className="em-row em-row-top">
        <div className="em-cell em-cell-migrate">
          <p className="cell-kicker">02.A · SWITCH IN SECONDS</p>
          <h2 id="essentials-heading" className="em-title">
            Bring your web <em>straight over.</em>
          </h2>
          <p className="em-copy">
            Pick the browser you use today to see what Zendia imports locally on first launch.
            Streaming sites, Picture-in-Picture video, and Spotify work right out of the box.
          </p>

          <div className="browser-selector" role="tablist" aria-label="Import source browser">
            {IMPORT_BROWSERS.map((b) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={b.id === currentSource.id}
                className={`bs-tab${b.id === currentSource.id ? ' is-active' : ''}`}
                onClick={() => {
                  setSourceBrowser(b.id);
                  soundEngine.playSelect(true);
                }}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div className="import-manifest">
            <div className="import-manifest-head">
              <span>LOCAL IMPORT FROM {currentSource.name.toUpperCase()}</span>
              <span>OFFLINE · NO ACCOUNT</span>
            </div>
            <ul className="import-checklist">
              {currentSource.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="import-note">{currentSource.note}</p>
          </div>
        </div>

        <div className="em-cell em-cell-ext">
          <p className="cell-kicker">02.B · EXTENSIONS</p>
          <h3 className="em-sub">Chrome and Firefox extensions, in one browser.</h3>
          <p className="em-copy">
            Install from either store. Our open-source Rust runtime{' '}
            <a href={CGX_WEBEXT_URL} target="_blank" rel="noopener noreferrer" className="text-link">
              cgx-webext
            </a>{' '}
            runs both kinds side by side, and you choose where each one works: always, only when you
            click it, or never on this site.
          </p>

          <div className="plate-box">
            <img
              src="/screenshots/extension-sites.webp"
              alt="An extension’s menu in Zendia: always run on this site, only when clicked, or never"
              width={1500}
              height={1000}
              loading="lazy"
              decoding="async"
            />
            <button
              type="button"
              className="shot-zoom-btn"
              onClick={() =>
                onOpenLightbox(
                  '/screenshots/extension-sites.webp',
                  'Choosing where an extension runs in Zendia',
                )
              }
              aria-label="Inspect extensions screenshot fullscreen"
            />
            <span className="shot-zoom-hint" aria-hidden="true">Enlarge</span>
          </div>
        </div>
      </div>

      {/* Row 2: Inverted 42 / 58 Split: Native Downloads, BitTorrent & 4K Media Saver */}
      <div className="em-row em-row-bottom">
        <div className="em-cell em-cell-dl-copy">
          <p className="cell-kicker">02.C · DOWNLOADS &amp; MEDIA</p>
          <h3 className="em-sub">Save 4K video, audio, and large files in one place.</h3>
          <p className="em-copy">
            Large downloads pause and resume across restarts, torrents download natively in your
            Library, and the helper processes start only when you need them.
          </p>

          <dl className="spec-ledger">
            <div>
              <dt>Multi-segment</dt>
              <dd>Split transfers with pause and resume across browser restarts</dd>
            </div>
            <div>
              <dt>BitTorrent</dt>
              <dd>Native torrent and magnet handling right inside the Library</dd>
            </div>
            <div>
              <dt>4K / MP3 Saver</dt>
              <dd>Managed <code>yt-dlp</code> &amp; <code>ffmpeg</code>: quality, subtitles, trim, chapters, sponsor skip</dd>
            </div>
            <div>
              <dt>Streaming Media</dt>
              <dd>Picture-in-Picture video &amp; Widevine verified live on Spotify</dd>
            </div>
          </dl>
        </div>

        <div className="em-cell em-cell-dl-plate">
          <div className="plate-box">
            <img
              src="/screenshots/downloads.webp"
              alt="Zendia Library Downloads manager with 4K video, subtitles, trim, chapters, and sponsor skip controls"
              width={1920}
              height={1200}
              loading="lazy"
              decoding="async"
            />
            <button
              type="button"
              className="shot-zoom-btn"
              onClick={() =>
                onOpenLightbox(
                  '/screenshots/downloads.webp',
                  'Zendia Download Manager and built-in 4K/audio media downloader',
                )
              }
              aria-label="Inspect downloads screenshot fullscreen"
            />
            <span className="shot-zoom-hint" aria-hidden="true">Enlarge</span>
          </div>
        </div>
      </div>
    </section>
  );
}
