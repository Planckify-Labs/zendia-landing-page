import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  AUTHOR_X_HANDLE,
  AUTHOR_X_URL,
  CGX_WEBEXT_URL,
  FAQ_ITEMS,
  FREYA_URL,
  ISSUES_URL,
  LADYBIRD_URL,
  LINUX_APPIMAGE_URL,
  LINUX_ARM_APPIMAGE_URL,
  RELEASE_FILES,
  RELEASES_URL,
  REPO_URL,
  WINDOWS_ARM_SETUP_URL,
  WINDOWS_SETUP_URL,
  ZENDIA_VERSION,
} from '../data/zendiaData';
import { detectPlatform } from '../lib/platform';
import { SendToComputer } from './SendToComputer';

type PlatformId = 'linux' | 'windows' | 'source';

// `uname -m` says x86_64 or aarch64, as the file names do.
const LINUX_APPIMAGE_HERE = `Zendia-${ZENDIA_VERSION}-$(uname -m).AppImage`;

const COMMANDS: Partial<Record<PlatformId, string>> = {
  linux: `curl -LO ${RELEASE_FILES}/${LINUX_APPIMAGE_HERE} && chmod +x ${LINUX_APPIMAGE_HERE}`,
  source:
    'git clone https://github.com/Planckify-Labs/cgx-webext.git && git clone https://github.com/Planckify-Labs/zendia-desktop.git && cd zendia-desktop && Zendia/Meta/zendia.py run',
};

export function DownloadFooter({ theme }: { theme: 'light' | 'dark' }) {
  const [visitor] = useState(detectPlatform);
  const [platform, setPlatform] = useState<PlatformId>(
    visitor === 'windows' ? 'windows' : visitor === 'macos' ? 'source' : 'linux',
  );
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const command = COMMANDS[platform];

  const handleCopy = async () => {
    if (!command) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopyStatus('copied');
      soundEngine.playSelect(true);
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  return (
    <>
      {/* The valley from Zendia's setup, by day or by night with the theme */}
      <div className="valley-strip" aria-hidden="true">
        <img
          src={theme === 'dark' ? '/film/valley-night.webp' : '/film/valley-day.webp'}
          alt=""
          width={2560}
          height={818}
          loading="lazy"
          decoding="async"
        />
      </div>

      {/* Section 7: Architectural Download Desk + Real Questions Accordion */}
      <section id="download" className="download-desk-section" aria-labelledby="download-heading">
        <div className="band-header">
          <span className="band-idx">[06]</span>
          <span>DOWNLOAD ZENDIA · v{ZENDIA_VERSION} · FREE &amp; OPEN SOURCE</span>
        </div>

        <div className="dd-grid">
          <div className="dd-install-col">
            <h2 id="download-heading" className="dd-title">
              Download <em>Zendia.</em>
            </h2>
            <p className="em-copy">
              Free and open source under BSD-2-Clause, for Linux and Windows computers.
              {visitor === 'macos' && ' There is no macOS download yet, but you can build it from source.'}
            </p>

            {visitor === 'mobile' && (
              <div className="dd-mobile-send">
                <p>Zendia doesn’t run on phones or tablets. Open this page on your computer to install it.</p>
                <SendToComputer />
              </div>
            )}

            <div className="browser-selector dd-plat-tabs" role="tablist" aria-label="Choose your platform">
              {(
                [
                  { id: 'linux', label: 'Linux' },
                  { id: 'windows', label: 'Windows' },
                  { id: 'source', label: 'Source' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={platform === p.id}
                  className={`bs-tab${platform === p.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setPlatform(p.id);
                    soundEngine.playSelect(true);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="dd-panel">
              {platform === 'linux' && (
                <>
                  <p className="dd-desc">
                    One <strong>AppImage</strong> file that runs without installing. Needs Ubuntu 22.04
                    or a system as new. Choose ARM only if your computer has an ARM processor.
                  </p>
                  <div className="dd-actions">
                    <a href={LINUX_APPIMAGE_URL} className="arch-btn-primary">
                      <span>Download the AppImage</span>
                      <span className="arch-btn-meta">v{ZENDIA_VERSION}</span>
                    </a>
                    <a href={LINUX_ARM_APPIMAGE_URL} className="arch-btn-secondary">
                      Download for ARM
                    </a>
                    <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="arch-btn-secondary">
                      All files and release notes
                    </a>
                  </div>
                </>
              )}

              {platform === 'windows' && (
                <>
                  <p className="dd-desc">
                    An installer for 64-bit Windows 10 and 11. Choose ARM only if your computer has an
                    ARM processor, such as a Snapdragon laptop. Removing Zendia later keeps your profile
                    unless you choose to delete it too.
                  </p>
                  <div className="dd-actions">
                    <a href={WINDOWS_SETUP_URL} className="arch-btn-primary">
                      <span>Download the installer</span>
                      <span className="arch-btn-meta">v{ZENDIA_VERSION}</span>
                    </a>
                    <a href={WINDOWS_ARM_SETUP_URL} className="arch-btn-secondary">
                      Download for ARM
                    </a>
                    <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="arch-btn-secondary">
                      All files and release notes
                    </a>
                  </div>
                </>
              )}

              {platform === 'source' && (
                <>
                  <p className="dd-desc">
                    Clone <code>zendia-desktop</code> alongside <code>cgx-webext</code> and build
                    with Cargo + CMake. macOS packaging lives under{' '}
                    <code>Meta/packaging/macos.py</code>.
                  </p>
                  <div className="dd-actions">
                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="arch-btn-primary">
                      <span>Open GitHub Repository</span>
                    </a>
                    <a href={CGX_WEBEXT_URL} target="_blank" rel="noopener noreferrer" className="arch-btn-secondary">
                      See cgx-webext
                    </a>
                  </div>
                </>
              )}

              {command && (
                <div className="dd-cli-box">
                  <code>{command}</code>
                  <button
                    type="button"
                    className="dd-copy-btn"
                    onClick={handleCopy}
                    aria-label="Copy install command"
                  >
                    {copyStatus === 'copied'
                      ? 'Copied'
                      : copyStatus === 'error'
                        ? 'Select to copy'
                        : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="dd-faq-col">
            <p className="cell-kicker">FREQUENT QUESTIONS</p>
            <div className="dd-faq-list">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="dd-faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <span className="dd-faq-plus" aria-hidden="true">+</span>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Edge-to-Edge Architectural Colophon & Monumental Masthead Footer */}
      <footer className="monolith-footer">
        <div className="mf-meta-grid">
          <div className="mf-cell mf-brand-col">
            <div className="sh-brand">
              <img src="/brand/mark-transparent.svg" alt="" width={24} height={24} />
              <span className="sh-wordmark">ZENDIA</span>
            </div>
            <p>
              Crafted by Planckify Labs on top of Ladybird and Freya. Open source under the
              BSD-2-Clause license.
            </p>
            <a
              href={AUTHOR_X_URL}
              target="_blank"
              rel="noopener noreferrer me"
              className="mf-author"
              aria-label={`Follow the author, ${AUTHOR_X_HANDLE}, on X`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>{AUTHOR_X_HANDLE}</span>
            </a>
          </div>

          <nav className="mf-cell mf-links-col" aria-label="Project links">
            <h4>PROJECT</h4>
            <ul>
              <li><a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">Releases (v{ZENDIA_VERSION})</a></li>
              <li><a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">Issues &amp; Bug Reports</a></li>
            </ul>
          </nav>

          <nav className="mf-cell mf-links-col" aria-label="Foundation links">
            <h4>FOUNDATIONS</h4>
            <ul>
              <li><a href={CGX_WEBEXT_URL} target="_blank" rel="noopener noreferrer">cgx-webext (Rust)</a></li>
              <li><a href={LADYBIRD_URL} target="_blank" rel="noopener noreferrer">Ladybird Engine</a></li>
              <li><a href={FREYA_URL} target="_blank" rel="noopener noreferrer">Freya UI</a></li>
            </ul>
          </nav>
        </div>

        <div className="mf-masthead" aria-hidden="true">
          <span>ZENDIA</span>
        </div>
      </footer>
    </>
  );
}
