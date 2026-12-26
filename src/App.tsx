import { useCallback, useEffect, useState } from 'react';
import { soundEngine, type PlaybackState } from './audio/soundEngine';
import { AgentsDesk } from './components/AgentsDesk';
import { CraftBench } from './components/CraftBench';
import { DownloadFooter } from './components/DownloadFooter';
import { EssentialsMatrix } from './components/EssentialsMatrix';
import { ExhibitionDeck } from './components/ExhibitionDeck';
import { FilmDialog } from './components/FilmDialog';
import { Lightbox } from './components/Lightbox';
import { MonolithHero } from './components/MonolithHero';
import { SwissHeader } from './components/SwissHeader';
import { TelemetryLedger } from './components/TelemetryLedger';

type Theme = 'light' | 'dark';

function readInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  return 'light';
}

export function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [audioState, setAudioState] = useState<PlaybackState>('idle');
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const [filmOpen, setFilmOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090a0e' : '#ecece7');
    try {
      localStorage.setItem('zendia_site_theme', theme);
    } catch {
      // Storage unavailable
    }
    soundEngine.setTheme(theme === 'dark');
  }, [theme]);

  useEffect(() => {
    return soundEngine.subscribe(setAudioState);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    soundEngine.playSelect(true);
  }, []);

  const handleToggleMusic = useCallback(() => {
    void soundEngine.toggleMusic();
  }, []);

  const openLightbox = useCallback((src: string, alt: string) => {
    setLightboxImage({ src, alt });
    soundEngine.playSelect(true);
  }, []);

  const openFilm = useCallback(() => {
    soundEngine.stopMusic();
    setFilmOpen(true);
  }, []);

  const closeFilm = useCallback(() => {
    setFilmOpen(false);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxImage(null);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SwissHeader
        theme={theme}
        onToggleTheme={handleToggleTheme}
        audioState={audioState}
        onToggleMusic={handleToggleMusic}
      />

      <main id="main">
        {/* Section 1: Headline, download and film, over real Zendia footage behind live glass */}
        <MonolithHero theme={theme} onOpenFilm={openFilm} />

        {/* Section 2: Obsidian Exhibition Deck of Real Zendia Captures + Command Bar */}
        <ExhibitionDeck onOpenLightbox={openLightbox} />

        {/* Section 3: 1px Swiss Grid Essentials Matrix (6-Browser Importer + uBlock + 4K/Torrents) */}
        <EssentialsMatrix onOpenLightbox={openLightbox} />

        {/* Section 4: Engineering Craft Bench (Live StrictMode-Safe mascot.rs Physics + optics.rs Shader) */}
        <CraftBench theme={theme} onOpenLightbox={openLightbox} />

        {/* Section 5: Local Agents & Web Chat Desk (Interactive MCP Permission Check) */}
        <AgentsDesk onOpenLightbox={openLightbox} />

        {/* Section 6: Obsidian Hardware Telemetry Scoreboard & Plain Network Disclosure */}
        <TelemetryLedger onOpenLightbox={openLightbox} />

        {/* Section 7: Architectural Glass Panorama, Download Desk, Real FAQ & Edge-to-Edge Masthead */}
        <DownloadFooter />
      </main>

      <Lightbox image={lightboxImage} onClose={closeLightbox} />
      <FilmDialog open={filmOpen} onClose={closeFilm} />
    </>
  );
}

export default App;
