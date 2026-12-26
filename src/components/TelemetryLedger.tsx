import { useEffect, useRef, useState } from 'react';
import { BENCHMARKS, PRIVACY_CONNECTIONS, REPO_URL } from '../data/zendiaData';

interface TelemetryLedgerProps {
  onOpenLightbox: (src: string, alt: string) => void;
}

export function TelemetryLedger({ onOpenLightbox }: TelemetryLedgerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const start = performance.now();
        const duration = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setProgress(1 - Math.pow(1 - t, 3));
          if (t < 1) raf = window.requestAnimationFrame(tick);
        };
        raf = window.requestAnimationFrame(tick);
      },
      { threshold: 0.18 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const topThree = BENCHMARKS.slice(0, 3);
  const tabScale = BENCHMARKS[3];

  return (
    <section ref={sectionRef} id="telemetry" className="telemetry-section obsidian-band" aria-labelledby="telemetry-heading">
      <div className="ex-top-bar">
        <div className="ex-top-left">
          <span className="band-idx">[05]</span>
          <span>SPEED, MEMORY &amp; PRIVACY · DEC 25, 2026</span>
        </div>
        <div className="ex-top-right">
          <span className="tel-tag">ZERO TELEMETRY · LOCAL-FIRST</span>
        </div>
      </div>

      <div className="ex-headline-row">
        <h2 id="telemetry-heading" className="band-title">
          Fast to open. <em>Light on your desk.</em>
        </h2>
        <p className="band-lede">
          Downloads, torrents, sync, and coding agents stay asleep until you use them. Everything
          Zendia contacts by itself is listed below.
        </p>
      </div>

      {/* Colossal 3-Column Tabular Scoreboard */}
      <div className="tel-scoreboard">
        {topThree.map((item) => {
          const num = (item.numericValue * progress).toFixed(item.decimals);
          return (
            <div key={item.metric} className="tel-score-cell">
              <div className="tel-score-top">
                <span>{item.metric.toUpperCase()}</span>
                <span className="tel-delta">{item.delta}</span>
              </div>
              <div className="tel-big-num">
                <strong>
                  {item.prefix ?? ''}
                  {progress > 0 ? num : item.value}
                </strong>
                <small>{item.unit}</small>
              </div>
              <div className="tel-bar-track" aria-hidden="true">
                <div
                  className="tel-bar-fill"
                  style={{ width: `${Math.round(item.ratio * 100 * Math.max(progress, 0.05))}%` }}
                />
              </div>
              <p className="tel-score-note">
                {item.context} <span>({item.baseline})</span>
              </p>
            </div>
          );
        })}
      </div>

      {/* 500-Tab Horizontal Strip */}
      {tabScale && (
        <div className="tel-strip">
          <span className="tel-strip-label">{tabScale.metric.toUpperCase()}</span>
          <strong className="tel-strip-val">
            {tabScale.value} {tabScale.unit}
          </strong>
          <span className="tel-delta">{tabScale.delta} vs {tabScale.baseline}</span>
          <span className="tel-strip-desc">{tabScale.context}</span>
        </div>
      )}

      {/* Proof & Plain Privacy Disclosure Split */}
      <div className="tel-proof-grid">
        <div className="tel-proof-left">
          <p className="tel-col-kicker">WINDOWS TASK MANAGER · YOUTUBE OPEN</p>
          <div className="ex-plate-frame">
            <img
              src="/screenshots/memory-youtube.webp"
              alt="Windows Task Manager capture showing Zendia using 129.5 MB RAM and 0.2% CPU on YouTube"
              width={1630}
              height={598}
              loading="lazy"
              decoding="async"
            />
            <button
              type="button"
              className="shot-zoom-btn"
              onClick={() =>
                onOpenLightbox(
                  '/screenshots/memory-youtube.webp',
                  'Windows Task Manager: Zendia using 129.5 MB RAM and 0.2% CPU on YouTube',
                )
              }
              aria-label="Inspect Windows Task Manager memory screenshot fullscreen"
            />
            <span className="shot-zoom-hint" aria-hidden="true">Enlarge</span>
          </div>

          <h3 className="tel-proof-title">129.5 MB on YouTube · 0.2% CPU</h3>
          <p className="tel-proof-copy">
            One YouTube tab open on Windows, as Task Manager shows it. Pages differ, and memory grows
            with every tab you open.
          </p>

          <details className="tel-colophon">
            <summary>
              <span>How the numbers above were measured</span>
              <span aria-hidden="true">+</span>
            </summary>
            <p>
              Medians from <code>Tests/Performance/Results/2026-12-25-round7.json</code>, on an AMD
              Ryzen 7 8845HS with 12 GB of RAM, Linux 7.3.7, plugged in, in power-saver mode. New
              profile, Vim mode off, no extensions, ad blocking off. The percentages compare with
              Zendia’s own build before tuning, not with other browsers. The method is in{' '}
              <a
                href={`${REPO_URL}/blob/dev/Zendia/Documentation/Performance.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="tel-link"
              >
                Documentation/Performance.md
              </a>
              .
            </p>
          </details>
        </div>

        <div className="tel-proof-right">
          <div className="tel-priv-head">
            <p className="tel-col-kicker">WHAT ZENDIA CONTACTS BY ITSELF</p>
            <button
              type="button"
              className="ex-zoom-link"
              onClick={() =>
                onOpenLightbox('/screenshots/sync.webp', 'Optional end-to-end encrypted Firefox Sync in Zendia')
              }
            >
              See Firefox Sync
            </button>
          </div>

          <p className="tel-priv-lead">
            No Zendia analytics, no Zendia account, and no Zendia proxy servers. History, bookmarks,
            tabs, and passwords stay on your computer. Sites you visit, Firefox Sync, extensions,
            agents, and web chats connect only when you use them.
          </p>

          <ul className="tel-disclosure-list">
            {PRIVACY_CONNECTIONS.map((row) => (
              <li key={row.what}>
                <div className="td-top">
                  <strong>{row.what}</strong>
                  <span>{row.who}</span>
                </div>
                <div className="td-ctrl">CONTROL: {row.control}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
