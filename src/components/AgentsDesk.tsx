import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { SUPPORTED_AGENTS, SUPPORTED_WEBCHATS } from '../data/zendiaData';

interface AgentsDeskProps {
  onOpenLightbox: (src: string, alt: string) => void;
}

export function AgentsDesk({ onOpenLightbox }: AgentsDeskProps) {
  const [tab, setTab] = useState<'agents' | 'webchat'>('agents');
  const [perm, setPerm] = useState<'pending' | 'allowed' | 'denied'>('pending');

  return (
    <section id="agents" className="agents-desk-section" aria-labelledby="agents-heading">
      <div className="band-header bench-header-bar">
        <div className="band-header-left">
          <span className="band-idx">[04]</span>
          <span>AI ON YOUR TERMS · OPTIONAL &amp; LOCAL</span>
        </div>

        <div className="inline-seg" role="tablist" aria-label="AI workflow panels">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'agents'}
            className={tab === 'agents' ? 'is-active' : ''}
            onClick={() => {
              setTab('agents');
              soundEngine.playSelect(true);
            }}
          >
            01 · Coding Agents (MCP)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'webchat'}
            className={tab === 'webchat' ? 'is-active' : ''}
            onClick={() => {
              setTab('webchat');
              soundEngine.playSelect(true);
            }}
          >
            02 · Web Chat Side Panel
          </button>
        </div>
      </div>

      <div className="ad-grid">
        {/* Left 58%: Full-scale real desktop capture (pre-mounted crossfade, zero jump) */}
        <div className="ad-visual-col">
          <div className="plate-box ad-plate-stage">
            <img
              src="/screenshots/agent.webp"
              alt={
                tab === 'agents'
                  ? 'Zendia multi-agent roster and Claude Code side dock asking permission'
                  : ''
              }
              aria-hidden={tab !== 'agents'}
              className={`crossfade-img${tab === 'agents' ? ' is-shown' : ''}`}
              loading="eager"
              decoding="async"
            />
            <img
              src="/screenshots/webchat.webp"
              alt={
                tab === 'webchat'
                  ? 'Zendia isolated Web Chat side panel open beside an article'
                  : ''
              }
              aria-hidden={tab !== 'webchat'}
              className={`crossfade-img${tab === 'webchat' ? ' is-shown' : ''}`}
              loading="eager"
              decoding="async"
            />
            <button
              type="button"
              className="shot-zoom-btn"
              onClick={() =>
                onOpenLightbox(
                  tab === 'agents' ? '/screenshots/agent.webp' : '/screenshots/webchat.webp',
                  tab === 'agents'
                    ? 'Zendia Coding Agents roster and Claude Code MCP side dock'
                    : 'Zendia isolated Web Chat side panel',
                )
              }
              aria-label="Inspect AI side panel screenshot fullscreen"
            />
            <span className="shot-zoom-hint" aria-hidden="true">Click to enlarge</span>
          </div>
        </div>

        {/* Right 42%: Narrative, interactive MCP permission check, and unboxed roster */}
        <div className="ad-detail-col">
          <h2 id="agents-heading" className="em-title">
            {tab === 'agents' ? (
              <>
                Mention any tab with <code>@</code>. <em>Stay in charge.</em>
              </>
            ) : (
              <>
                Your web chats, <em>beside any page.</em>
              </>
            )}
          </h2>

          {tab === 'agents' ? (
            <>
              <p className="em-copy">
                Connect the coding agents already signed in on your computer without paying for
                another AI subscription. Type <code>@</code> to share specific tabs, and approve or
                stop actions with a single keystroke.
              </p>

              {/* Compact interactive MCP permission preview */}
              <div className="mcp-sim">
                <div className="mcp-sim-top">
                  <strong>CLAUDE CODE · PERMISSION CHECK</strong>
                  <span className="mcp-status">
                    {perm === 'pending'
                      ? 'NEEDS YOU'
                      : perm === 'allowed'
                        ? 'APPROVED (1 TAB OPENED)'
                        : 'STOPPED BY YOU'}
                  </span>
                </div>
                <p>Allow Claude Code to open a reference link in a background tab?</p>
                <div className="mcp-sim-actions">
                  <button
                    type="button"
                    className={`mcp-btn${perm === 'denied' ? ' is-chosen' : ''}`}
                    onClick={() => {
                      setPerm('denied');
                      soundEngine.playSelect(false);
                    }}
                  >
                    Deny <kbd>n</kbd>
                  </button>
                  <button
                    type="button"
                    className={`mcp-btn is-primary${perm === 'allowed' ? ' is-chosen' : ''}`}
                    onClick={() => {
                      setPerm('allowed');
                      soundEngine.playSelect(true);
                    }}
                  >
                    Allow <kbd>y</kbd>
                  </button>
                </div>
              </div>

              <dl className="roster-ledger">
                {SUPPORTED_AGENTS.map((a) => (
                  <div key={a.id}>
                    <dt>{a.name}</dt>
                    <dd>{a.detail}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <p className="em-copy">
                Open ChatGPT, Claude, Gemini, Kimi, Grok, DeepSeek, Perplexity, Copilot, or any
                custom HTTPS chat URL in a float, slide, or split panel. Each service stays in its
                own isolated container, and highlighting text on any page lets you summarize,
                explain, or translate in one press.
              </p>

              <div className="webchat-grid" aria-label="Supported web chat sites">
                {SUPPORTED_WEBCHATS.map((wc, i) => (
                  <div key={wc.name} className="wc-cell">
                    <span>0{i + 1}</span>
                    <strong>{wc.name}</strong>
                  </div>
                ))}
              </div>

              <p className="ad-footnote">
                Prefer a browser that is simply a browser? Neither AgentServer nor any web chat
                container starts until you explicitly open it.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
