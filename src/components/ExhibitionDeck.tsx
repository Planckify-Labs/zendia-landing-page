import { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface ExhibitionDeckProps {
  onOpenLightbox: (src: string, alt: string) => void;
}

interface ExhibitPlate {
  id: string;
  num: string;
  label: string;
  title: string;
  /** Default key from Zendia's Base/res/keyboard/standard.toml, when the feature has one */
  shortcut?: string;
  summary: string;
  src: string;
  alt: string;
}

const PLATES: ExhibitPlate[] = [
  {
    id: 'spaces',
    num: '01',
    label: 'Liquid Glass Spaces',
    title: 'Every workspace keeps its own light, tabs, and calm.',
    shortcut: 'Ctrl+Alt+Right',
    summary:
      'Organize Atelier, Systems, Editorial, and Night into distinct translucent spaces with collapsible folders, Essentials tiles, and adaptive contrast typography.',
    src: '/screenshots/hero.webp',
    alt: 'Zendia Atelier Liquid Glass space with Essentials tiles, collapsible folders, and editorial reading view',
  },
  {
    id: 'colours',
    num: '02',
    label: 'Colours & Textures',
    title: 'Real optical material tuned to each space.',
    summary:
      'Dial glass strength from clear prism to satin frost, pick per-space palettes, and layer subtle Grain, Sand, Denim, or Tweed textures without losing ink legibility.',
    src: '/screenshots/colours.webp',
    alt: 'Zendia desktop capture showing Space Colours, frost controls, and surface textures',
  },
  {
    id: 'split',
    num: '03',
    label: 'Side-by-Side Split View',
    title: 'Two live pages framed inside one quiet glass window.',
    shortcut: 'Ctrl+Alt+V',
    summary:
      'Read documentation on the left and write, compare, or preview on the right with independent scrolling, zoom, and resize controls.',
    src: '/screenshots/split.webp',
    alt: 'Zendia desktop capture displaying two web pages side by side in Split View',
  },
  {
    id: 'compact',
    num: '04',
    label: 'Compact Mode',
    title: 'Every bar vanishes until your cursor asks for it.',
    shortcut: 'Ctrl+S',
    summary:
      'Tuck the sidebar and toolbar completely out of view so reading, video, and full-screen web apps claim every pixel of your display.',
    src: '/screenshots/layout-compact.webp',
    alt: 'Zendia desktop capture in distraction-free Compact Mode',
  },
  {
    id: 'profiles',
    num: '05',
    label: 'Isolated Profiles',
    title: 'Personal, Studio, and Systems never bleed together.',
    summary:
      'Each profile runs its own cookies, logins, extensions, pixel avatar, and calm New Tab page so switching contexts takes one click.',
    src: '/screenshots/profiles.webp',
    alt: 'Zendia desktop capture showing Personal, Studio, Systems, and Research profiles with 8x8 pixel avatars',
  },
  {
    id: 'toolbar',
    num: '06',
    label: 'Flexible Chrome Layout',
    title: 'Sidebar on the left, right, or classic top bar.',
    summary:
      'Keep vertical tabs in a left or right Liquid Glass sidebar, or switch back to a traditional horizontal top toolbar whenever you prefer.',
    src: '/screenshots/layout-toolbar.webp',
    alt: 'Zendia desktop capture in classic top toolbar layout mode',
  },
];

export function ExhibitionDeck({ onOpenLightbox }: ExhibitionDeckProps) {
  const [activeId, setActiveId] = useState(PLATES[0].id);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [query, setQuery] = useState('');
  const cmdRef = useRef<HTMLDialogElement>(null);

  const active = PLATES.find((p) => p.id === activeId) ?? PLATES[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const d = cmdRef.current;
    if (!d) return;
    if (cmdOpen && !d.open) {
      setQuery('');
      d.showModal();
    } else if (!cmdOpen && d.open) {
      d.close();
    }
  }, [cmdOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PLATES;
    return PLATES.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <section id="exhibition" className="exhibition-section obsidian-band" aria-labelledby="exhibition-heading">
      <div className="ex-top-bar">
        <div className="ex-top-left">
          <span className="band-idx">[01]</span>
          <span>WORKSPACES &amp; LAYOUTS</span>
        </div>
        <div className="ex-top-right">
          <button
            type="button"
            className="ex-cmd-trigger"
            onClick={() => {
              setCmdOpen(true);
              soundEngine.playSelect(true);
            }}
          >
            <kbd>Ctrl+K</kbd>
            <span>Command Bar</span>
          </button>
        </div>
      </div>

      <div className="ex-headline-row">
        <h2 id="exhibition-heading" className="band-title">
          A quiet workspace for <em>every mode of work.</em>
        </h2>
        <p className="band-lede">
          Organize tabs by Space, read two pages side by side, tuck every bar away in Compact Mode,
          or jump straight to any view with <code>Ctrl+K</code>.
        </p>
      </div>

      <div className="ex-stage-grid">
        {/* Index: beside the capture on wide screens, under it on phones so a tap changes what is in view */}
        <div className="ex-index-col" role="tablist" aria-label="Zendia interface captures">
          {PLATES.map((plate, i) => {
            const selected = plate.id === active.id;
            return (
              <button
                key={plate.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`ex-index-row${selected ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveId(plate.id);
                  soundEngine.playLadder(i);
                }}
              >
                <span className="ex-row-num">{plate.num}</span>
                <span className="ex-row-label">{plate.label}</span>
                {plate.shortcut && <kbd className="ex-row-key">{plate.shortcut}</kbd>}
              </button>
            );
          })}
        </div>

        {/* Right Full-Scale Gallery Vitrine (all plates pre-mounted for zero-glitch opacity crossfade) */}
        <div className="ex-vitrine-col">
          <div className="ex-plate-frame ex-plate-stage">
            {PLATES.map((plate) => {
              const isCurrent = plate.id === active.id;
              return (
                <img
                  key={plate.id}
                  src={plate.src}
                  alt={isCurrent ? plate.alt : ''}
                  aria-hidden={!isCurrent}
                  className={`crossfade-img${isCurrent ? ' is-shown' : ''}`}
                  loading="lazy"
                  decoding="async"
                />
              );
            })}
            <button
              type="button"
              className="shot-zoom-btn"
              onClick={() => onOpenLightbox(active.src, `${active.label}: ${active.title}`)}
              aria-label={`Inspect ${active.label} fullscreen`}
            />
            <span className="shot-zoom-hint" aria-hidden="true">Enlarge</span>
          </div>
        </div>

        <div className="ex-spec-foot">
          <div className="ex-spec-copy">
            <h3>{active.title}</h3>
            <p>{active.summary}</p>
          </div>
          <button
            type="button"
            className="ex-zoom-link"
            onClick={() => onOpenLightbox(active.src, `${active.label}: ${active.title}`)}
          >
            View full screen
          </button>
        </div>
      </div>

      {/* Real Frosted Command Bar Modal (1 of at most 1 CSS backdrop-filter overlay on site) */}
      <dialog
        ref={cmdRef}
        className="cmd-modal"
        aria-label="Zendia Command Bar"
        onClose={() => setCmdOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setCmdOpen(false);
        }}
      >
        {cmdOpen && (
          <div>
            <div className="cmd-head">
              <span className="cmd-prefix" aria-hidden="true">&gt;</span>
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try split, compact, or profiles"
                aria-label="Filter Zendia interface views"
              />
              <button type="button" className="cmd-esc" onClick={() => setCmdOpen(false)}>
                Close
              </button>
            </div>

            <ul className="cmd-list">
              {filtered.length === 0 ? (
                <li className="cmd-empty">No matching view. Try “split”, “compact”, or “profiles”.</li>
              ) : (
                filtered.map((p, idx) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="cmd-row"
                      onClick={() => {
                        setActiveId(p.id);
                        setCmdOpen(false);
                        soundEngine.playLadder(idx);
                      }}
                    >
                      <span className="cmd-row-num">{p.num}</span>
                      <span className="cmd-row-name">{p.label}</span>
                      {p.shortcut && <kbd>{p.shortcut}</kbd>}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </dialog>
    </section>
  );
}
