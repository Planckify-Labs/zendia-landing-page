import { useEffect, useRef, useState } from 'react';
import type { PlaybackState } from '../audio/soundEngine';
import { REPO_URL, ZENDIA_VERSION } from '../data/zendiaData';

interface SwissHeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  audioState: PlaybackState;
  onToggleMusic: () => void;
}

const NAV_ITEMS = [
  { idx: '01', href: '#exhibition', label: 'Workspaces' },
  { idx: '02', href: '#essentials', label: 'Essentials' },
  { idx: '03', href: '#bench', label: 'Craft' },
  { idx: '04', href: '#agents', label: 'Agents' },
  { idx: '05', href: '#telemetry', label: 'Speed' },
];

export function SwissHeader({ theme, onToggleTheme, audioState, onToggleMusic }: SwissHeaderProps) {
  const [activeId, setActiveId] = useState<string>('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playing = audioState === 'playing';
  const soundLabel =
    audioState === 'loading'
      ? 'Loading'
      : audioState === 'error'
        ? 'Blocked'
        : playing
          ? 'Audio On'
          : 'Audio';

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    // The hero and download sections have no nav item, so reaching them clears the highlight
    const targets = ['#top', ...NAV_ITEMS.map((n) => n.href), '#download']
      .map((id) => document.querySelector(id)).filter(Boolean) as Element[];
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActiveId(`#${hit.target.id}`);
      },
      { rootMargin: '-35% 0px -64% 0px', threshold: 0 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  const openMenu = () => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  };

  const closeMenu = () => {
    const d = dialogRef.current;
    if (d && d.open) d.close();
  };

  return (
    <>
      <div className="scroll-rail" aria-hidden="true" />
      <header className="swiss-header">
        <div className="swiss-header-grid">
          <a href="#top" className="sh-cell sh-brand" aria-label="Zendia home">
            <img src="/brand/mark-transparent.svg" alt="" width={24} height={24} />
            <span className="sh-wordmark">ZENDIA</span>
            <span className="sh-coord" aria-hidden="true">v{ZENDIA_VERSION}</span>
          </a>

          <nav className="sh-cell sh-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`sh-nav-link${activeId === item.href ? ' is-current' : ''}`}
                aria-current={activeId === item.href ? 'true' : undefined}
              >
                <span className="sh-nav-idx" aria-hidden="true">[{item.idx}]</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="sh-cell sh-tools">
            <button
              type="button"
              className={`sh-tool-btn${playing ? ' is-active' : ''}`}
              onClick={onToggleMusic}
              aria-label={playing ? 'Pause Zendia ambient audio' : 'Play Zendia ambient audio'}
            >
              <span className="sh-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="sh-tool-text">{soundLabel}</span>
            </button>

            <button
              type="button"
              className="sh-tool-icon"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light stone theme' : 'Switch to dark carbon theme'}
              title={theme === 'dark' ? 'Switch to Light Stone' : 'Switch to Dark Carbon'}
            >
              {theme === 'dark' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.4 14.5A8.5 8.5 0 1 1 9.5 3.6a6.7 6.7 0 0 0 10.9 10.9Z" />
                </svg>
              )}
            </button>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sh-tool-icon sh-github"
              aria-label="Zendia repository on GitHub"
              title="GitHub"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>

            <button
              type="button"
              className="sh-menu-btn"
              onClick={openMenu}
              aria-label="Open navigation menu"
              aria-controls="mobile-nav-dialog"
            >
              Menu
            </button>
          </div>

          <a href="#download" className="sh-cta-block">
            <span>Download</span>
            <span className="sh-cta-ver">v{ZENDIA_VERSION}</span>
          </a>
        </div>
      </header>

      <dialog
        id="mobile-nav-dialog"
        ref={dialogRef}
        className="mobile-drawer"
        aria-label="Navigation menu"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeMenu();
        }}
      >
        <div className="mobile-drawer-inner">
          <div className="mobile-drawer-top">
            <span className="sh-brand">
              <img src="/brand/mark-transparent.svg" alt="" width={24} height={24} />
              <span className="sh-wordmark">ZENDIA</span>
            </span>
            <button type="button" className="sh-tool-icon" onClick={closeMenu} aria-label="Close navigation menu">
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="mobile-drawer-nav" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu}>
                <span className="sh-nav-idx">[{item.idx}]</span>
                <span>{item.label}</span>
              </a>
            ))}
            <a href="#download" onClick={closeMenu}>
              <span className="sh-nav-idx">[06]</span>
              <span>Download v{ZENDIA_VERSION}</span>
            </a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
              <span className="sh-nav-idx">[GH]</span>
              <span>GitHub Repository</span>
            </a>
          </nav>

          <div className="mobile-drawer-foot">
            <button type="button" className="arch-btn-secondary" onClick={onToggleMusic}>
              {playing ? 'Pause Ambient Audio' : 'Play Ambient Audio'}
            </button>
            <button type="button" className="arch-btn-secondary" onClick={onToggleTheme}>
              {theme === 'dark' ? 'Switch to Light Stone' : 'Switch to Dark Carbon'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
