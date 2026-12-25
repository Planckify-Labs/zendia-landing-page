import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { soundEngine, type SoundMode } from '../audio/soundEngine';
import { MASCOT_SPECS, VIM_MODES } from '../data/zendiaData';
import type { MascotKind } from '../mascot/mascotEngine';
import { GlassMascot } from './GlassMascot';
import {
  BLUR_FRAG,
  buildMipTriplet,
  createProgram,
  FULLSCREEN_VERT,
  LIQUID_GLASS_FRAG,
  type MipTriplet,
} from '../shaders/liquidGlassWebGL';

interface CraftBenchProps {
  theme: 'light' | 'dark';
  onOpenLightbox: (src: string, alt: string) => void;
}

function ShaderSandbox({ theme }: { theme: 'light' | 'dark' }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [clarity, setClarity] = useState(0.84);
  const [bowlRound, setBowlRound] = useState(0.0);
  const [dispersion, setDispersion] = useState(0.22);
  const [ready, setReady] = useState(false);

  const refVals = useRef({ clarity, bowlRound, dispersion, night: theme === 'dark' ? 1 : 0 });
  useEffect(() => {
    refVals.current = { clarity, bowlRound, dispersion, night: theme === 'dark' ? 1 : 0 };
  }, [clarity, bowlRound, dispersion, theme]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return;

    const blurProg = createProgram(gl, FULLSCREEN_VERT, BLUR_FRAG);
    const glassProg = createProgram(gl, FULLSCREEN_VERT, LIQUID_GLASS_FRAG);
    if (!blurProg || !glassProg) return;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    let disposed = false;
    let dayMip: MipTriplet | null = null;
    let nightMip: MipTriplet | null = null;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
      });

    Promise.all([loadImg('/art/prism-hero-light.webp'), loadImg('/art/prism-hero-dark.webp')])
      .then(([d, n]) => {
        if (disposed) return;
        dayMip = buildMipTriplet(gl, blurProg, d);
        nightMip = buildMipTriplet(gl, blurProg, n);
        setReady(true);
      })
      .catch(() => {});

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const drop = { x: 0.65, y: 0.48, tx: 0.65, ty: 0.48, vx: 0, vy: 0, down: false, hover: false };

    const setFromEvt = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      drop.tx = Math.max(0.1, Math.min(0.9, (e.clientX - r.left) / Math.max(r.width, 1)));
      drop.ty = Math.max(0.14, Math.min(0.86, (e.clientY - r.top) / Math.max(r.height, 1)));
    };
    const onDown = (e: PointerEvent) => {
      drop.down = true;
      stage.setPointerCapture(e.pointerId);
      setFromEvt(e);
      soundEngine.playSelect(true);
    };
    const onMove = (e: PointerEvent) => {
      drop.hover = true;
      setFromEvt(e);
    };
    const onUp = () => {
      drop.down = false;
    };
    const onLeave = () => {
      drop.hover = false;
      drop.down = false;
    };

    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointerleave', onLeave);

    const u = {
      uUnderDay: gl.getUniformLocation(glassProg, 'uUnderDay'),
      uHazeDay: gl.getUniformLocation(glassProg, 'uHazeDay'),
      uFrostDay: gl.getUniformLocation(glassProg, 'uFrostDay'),
      uUnderNight: gl.getUniformLocation(glassProg, 'uUnderNight'),
      uHazeNight: gl.getUniformLocation(glassProg, 'uHazeNight'),
      uFrostNight: gl.getUniformLocation(glassProg, 'uFrostNight'),
      uRes: gl.getUniformLocation(glassProg, 'uRes'),
      uDpr: gl.getUniformLocation(glassProg, 'uDpr'),
      uNightMix: gl.getUniformLocation(glassProg, 'uNightMix'),
      uHueShift: gl.getUniformLocation(glassProg, 'uHueShift'),
      uImgAspect: gl.getUniformLocation(glassProg, 'uImgAspect'),
      uParallaxY: gl.getUniformLocation(glassProg, 'uParallaxY'),
      uCount: gl.getUniformLocation(glassProg, 'uCount'),
      uBoxes: gl.getUniformLocation(glassProg, 'uBoxes'),
      uAbout: gl.getUniformLocation(glassProg, 'uAbout'),
      uBowl: gl.getUniformLocation(glassProg, 'uBowl'),
      uBowlAxis: gl.getUniformLocation(glassProg, 'uBowlAxis'),
      uBowlRounded: gl.getUniformLocation(glassProg, 'uBowlRounded'),
      uBowlGlassy: gl.getUniformLocation(glassProg, 'uBowlGlassy'),
      uMerge: gl.getUniformLocation(glassProg, 'uMerge'),
      uBevel: gl.getUniformLocation(glassProg, 'uBevel'),
      uReach: gl.getUniformLocation(glassProg, 'uReach'),
      uSplit: gl.getUniformLocation(glassProg, 'uSplit'),
      uSaturation: gl.getUniformLocation(glassProg, 'uSaturation'),
      uRim: gl.getUniformLocation(glassProg, 'uRim'),
      uShade: gl.getUniformLocation(glassProg, 'uShade'),
      uFall: gl.getUniformLocation(glassProg, 'uFall'),
      uTint: gl.getUniformLocation(glassProg, 'uTint'),
      uTouch: gl.getUniformLocation(glassProg, 'uTouch'),
      uRipple: gl.getUniformLocation(glassProg, 'uRipple'),
      uDrawBg: gl.getUniformLocation(glassProg, 'uDrawBg'),
    };

    const boxes = new Float32Array(32);
    const about = new Float32Array(32);
    let nightMix = refVals.current.night;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame);
      if (!dayMip || !nightMip) return;
      const sr = stage.getBoundingClientRect();
      if (sr.bottom < -40 || sr.top > window.innerHeight + 40) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(sr.width * dpr));
      const ch = Math.max(1, Math.round(sr.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      if (!drop.hover && !reduceMotion) {
        const t = now * 0.00085;
        drop.tx = 0.54 + Math.cos(t) * 0.16;
        drop.ty = 0.5 + Math.sin(t * 1.25) * 0.1;
      }

      const k = drop.down ? 240 : 120;
      const c = drop.down ? 22 : 16;
      drop.vx += ((drop.tx - drop.x) * k - drop.vx * c) * dt;
      drop.vy += ((drop.ty - drop.y) * k - drop.vy * c) * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      nightMix += (refVals.current.night - nightMix) * (1 - Math.exp(-7 * dt));

      const minDim = Math.min(cw, ch);
      const dropR = minDim * 0.15;
      boxes.fill(0);
      about.fill(0);
      boxes[0] = drop.x * cw;
      boxes[1] = drop.y * ch;
      boxes[2] = dropR;
      boxes[3] = dropR;
      about[0] = dropR;
      about[1] = 1.0;
      about[2] = refVals.current.clarity;

      gl.viewport(0, 0, cw, ch);
      gl.useProgram(glassProg);
      const bind = (unit: number, tex: WebGLTexture, loc: WebGLUniformLocation | null) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(loc, unit);
      };
      bind(0, dayMip.under, u.uUnderDay);
      bind(1, dayMip.haze, u.uHazeDay);
      bind(2, dayMip.frost, u.uFrostDay);
      bind(3, nightMip.under, u.uUnderNight);
      bind(4, nightMip.haze, u.uHazeNight);
      bind(5, nightMip.frost, u.uFrostNight);

      gl.uniform2f(u.uRes, cw, ch);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uNightMix, nightMix);
      gl.uniform1f(u.uHueShift, 0);
      gl.uniform2f(u.uImgAspect, dayMip.aspect, 0.5);
      gl.uniform1f(u.uParallaxY, 0);
      gl.uniform1i(u.uCount, 1);
      gl.uniform4fv(u.uBoxes, boxes);
      gl.uniform4fv(u.uAbout, about);

      const tilt = (-44 * Math.PI) / 180;
      gl.uniform4f(u.uBowl, cw * 0.39, ch * 0.52, minDim * 0.26, 1.0);
      gl.uniform2f(u.uBowlAxis, Math.sin(tilt), Math.cos(tilt));
      gl.uniform1f(u.uBowlRounded, refVals.current.bowlRound);
      gl.uniform1f(u.uBowlGlassy, refVals.current.clarity);
      gl.uniform1f(u.uMerge, 60.0 * dpr);
      gl.uniform1f(u.uBevel, 34.0);
      gl.uniform1f(u.uReach, 1.8);
      gl.uniform1f(u.uSplit, refVals.current.dispersion);
      gl.uniform1f(u.uSaturation, 1.7);
      gl.uniform1f(u.uRim, 0.82 - 0.16 * nightMix);
      gl.uniform1f(u.uShade, 0.12 + 0.12 * nightMix);
      gl.uniform1f(u.uFall, 0.18 + 0.1 * nightMix);
      gl.uniform4f(
        u.uTint,
        1.0 * (1 - nightMix) + 0.12 * nightMix,
        0.99 * (1 - nightMix) + 0.13 * nightMix,
        0.98 * (1 - nightMix) + 0.18 * nightMix,
        0.36 - 0.06 * nightMix,
      );
      gl.uniform4f(u.uTouch, drop.x * cw, drop.y * ch, 120 * dpr, drop.down ? 1 : 0.45);
      gl.uniform4f(u.uRipple, 0, 0, 0, 0);
      gl.uniform1f(u.uDrawBg, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    raf = window.requestAnimationFrame(frame);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointerleave', onLeave);
      gl.deleteProgram(blurProg);
      gl.deleteProgram(glassProg);
      gl.deleteVertexArray(vao);
      const del = (m: MipTriplet | null) => {
        if (!m) return;
        gl.deleteTexture(m.under);
        gl.deleteTexture(m.haze);
        gl.deleteTexture(m.frost);
      };
      del(dayMip);
      del(nightMip);
    };
  }, []);

  return (
    <div className="shader-bench-wrap">
      <div
        ref={stageRef}
        className="shader-bench-stage"
        role="application"
        aria-label="Interactive WebGL2 Liquid Glass shader bench"
      >
        <img
          src={theme === 'dark' ? '/art/prism-hero-dark.webp' : '/art/prism-hero-light.webp'}
          alt="Optical glass studio stage"
          className="mh-stage-fallback"
          loading="lazy"
          decoding="async"
        />
        <canvas ref={canvasRef} className={`mh-stage-canvas${ready ? ' is-ready' : ''}`} />
      </div>

      <div className="shader-bench-controls">
        <label className="sb-control">
          <span>
            <strong>CLARITY</strong>
            <em>{clarity > 0.65 ? 'Crystal Clear' : clarity > 0.3 ? 'Satin Haze' : 'Deep Frost'}</em>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={clarity}
            onChange={(e) => setClarity(Number(e.target.value))}
          />
        </label>

        <label className="sb-control">
          <span>
            <strong>BOWL MORPH</strong>
            <em>{bowlRound < 0.25 ? 'Logo Bowl' : bowlRound > 0.75 ? 'Water Drop' : 'Morphing'}</em>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={bowlRound}
            onChange={(e) => setBowlRound(Number(e.target.value))}
          />
        </label>

        <label className="sb-control">
          <span>
            <strong>PRISM SPLIT</strong>
            <em>{Math.round(dispersion * 100)}%</em>
          </span>
          <input
            type="range"
            min={0}
            max={0.38}
            step={0.01}
            value={dispersion}
            onChange={(e) => setDispersion(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}

export function CraftBench({ theme, onOpenLightbox }: CraftBenchProps) {
  const [benchMode, setBenchMode] = useState<'mascot' | 'optics'>('mascot');
  const [vimMode, setVimMode] = useState<SoundMode>('n');
  const [mascotKind, setMascotKind] = useState<MascotKind>('pip');
  const [hoveredCard, setHoveredCard] = useState<MascotKind | null>(null);
  const [pickerHops, setPickerHops] = useState<Record<MascotKind, number>>({ pip: 0, duo: 0, drop: 0 });
  const [stageHops, setStageHops] = useState(0);
  const [stageTurns, setStageTurns] = useState(0);

  const activeSpec = VIM_MODES.find((m) => m.key === vimMode) ?? VIM_MODES[0];

  const selectMascot = (kind: MascotKind) => {
    setMascotKind(kind);
    setPickerHops((p) => ({ ...p, [kind]: p[kind] + 1 }));
    setStageHops((h) => h + 1);
    soundEngine.playSelect(true);
  };

  return (
    <section id="bench" className="bench-section" aria-labelledby="bench-heading">
      <div className="band-header bench-header-bar">
        <div className="band-header-left">
          <span className="band-idx">[03]</span>
          <span>KEYBOARD &amp; OPTICS · TRY IT LIVE</span>
        </div>

        <div className="inline-seg" role="tablist" aria-label="Switch interactive preview">
          <button
            type="button"
            role="tab"
            aria-selected={benchMode === 'mascot'}
            className={benchMode === 'mascot' ? 'is-active' : ''}
            onClick={() => {
              setBenchMode('mascot');
              soundEngine.playSelect(true);
            }}
          >
            01 · Vim Mode &amp; Mascots
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={benchMode === 'optics'}
            className={benchMode === 'optics' ? 'is-active' : ''}
            onClick={() => {
              setBenchMode('optics');
              soundEngine.playSelect(true);
            }}
          >
            02 · Liquid Glass Optics
          </button>
        </div>
      </div>

      {benchMode === 'mascot' ? (
        <div className="bench-mascot-layout">
          {/* Left Chamber: Giant live mascot canvas + 3-mascot portrait picker */}
          <div className="bench-chamber-col">
            <div
              className="mascot-chamber"
              style={
                {
                  '--mode-start': activeSpec.color,
                  '--mode-end': activeSpec.endColor,
                } as CSSProperties
              }
            >
              <div className="chamber-hud-top">
                <span>LIVE VIM MODE INDICATOR</span>
                <span>{mascotKind.toUpperCase()} · {activeSpec.name.toUpperCase()} [{vimMode.toUpperCase()}]</span>
              </div>

              <div className="chamber-stage">
                <GlassMascot
                  kind={mascotKind}
                  mode={vimMode}
                  size={156}
                  darkBackdrop={theme === 'dark'}
                  awake
                  hops={stageHops}
                  turns={stageTurns}
                  interactive
                  onClick={() => {
                    const idx = VIM_MODES.findIndex((m) => m.key === vimMode);
                    const next = VIM_MODES[(idx + 1) % VIM_MODES.length];
                    setVimMode(next.key);
                    soundEngine.playMode(next.key);
                  }}
                />
              </div>

              <div className="chamber-hud-foot">
                <span>CLICK MASCOT TO HOP &amp; CYCLE MODE</span>
                <div className="chamber-actions">
                  <button
                    type="button"
                    className="chamber-btn"
                    onClick={() => {
                      setStageHops((h) => h + 1);
                      soundEngine.playSelect(true);
                    }}
                  >
                    Hop
                  </button>
                  <button
                    type="button"
                    className="chamber-btn"
                    onClick={() => {
                      setStageTurns((t) => t + 1);
                      soundEngine.playLadder(4);
                    }}
                  >
                    Orbit glass (Agent)
                  </button>
                </div>
              </div>
            </div>

            {/* Authentic 3-cell Mascot Picker with live portrait canvases */}
            <div className="bench-picker-row" role="radiogroup" aria-label="Choose Liquid Glass mascot">
              {MASCOT_SPECS.map((m) => {
                const selected = mascotKind === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`bp-cell${selected ? ' is-selected' : ''}`}
                    onClick={() => selectMascot(m.id)}
                    onMouseEnter={() => setHoveredCard(m.id)}
                    onMouseLeave={() => setHoveredCard((cur) => (cur === m.id ? null : cur))}
                  >
                    <GlassMascot
                      kind={m.id}
                      mode="n"
                      size={66}
                      darkBackdrop={theme === 'dark'}
                      portrait
                      awake={hoveredCard === m.id}
                      hops={pickerHops[m.id]}
                      interactive
                    />
                    <strong>{m.name}</strong>
                    <span>{m.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Console: Editorial intro + 7-Mode Interactive Keycap Matrix + Real Specimens */}
          <div className="bench-console-col">
            <p className="cell-kicker">OPTIONAL VIM MODE · OFF BY DEFAULT</p>
            <h2 id="bench-heading" className="em-title">
              Keep your hands on the keys, <em>only when you want to.</em>
            </h2>
            <p className="em-copy">
              Zendia opens like any familiar browser (<code>Ctrl+T</code>, clicks, normal typing).
              Turn Vim mode on to drive tabs, splits, link hints, folders, and library views
              straight from the keyboard, with a Liquid Glass mascot in the corner showing your
              current mode.
            </p>

            {/* Active Mode Readout Bar */}
            <div className="mode-readout-strip">
              <div className="mode-readout-badges">
                <span className="mode-color-tag" style={{ background: activeSpec.color }}>
                  {activeSpec.name}
                </span>
                <kbd className="mode-kbd">{activeSpec.shortcut}</kbd>
              </div>
              <p>{activeSpec.summary}</p>
            </div>

            {/* All 7 Real Zendia Vim Modes */}
            <div className="vim-key-matrix" role="tablist" aria-label="Preview all seven Zendia Vim modes">
              {VIM_MODES.map((m) => {
                const active = vimMode === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`vk-btn${active ? ' is-active' : ''}`}
                    onClick={() => {
                      setVimMode(m.key);
                      soundEngine.playMode(m.key);
                    }}
                  >
                    <kbd>{m.key}</kbd>
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Real Vim & Command Bar Specimens */}
            <div className="bench-specimens">
              <figure className="mini-plate">
                <div className="plate-box">
                  <img
                    src="/screenshots/vim.webp"
                    alt="Zendia Night space with Vim mode and Pip mascot active in the corner"
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className="shot-zoom-btn"
                    onClick={() =>
                      onOpenLightbox('/screenshots/vim.webp', 'Zendia Night Space with Vim Mode and Pip mascot')
                    }
                    aria-label="Enlarge Vim mode desktop capture"
                  />
                  <span className="shot-zoom-hint" aria-hidden="true">Zoom</span>
                </div>
                <figcaption>FIG 03.A · Night space + Pip corner indicator</figcaption>
              </figure>

              <figure className="mini-plate">
                <div className="plate-box">
                  <img
                    src="/screenshots/command-bar.webp"
                    alt="Zendia floating Liquid Glass Command Bar filtering Split View and Space actions"
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className="shot-zoom-btn"
                    onClick={() =>
                      onOpenLightbox('/screenshots/command-bar.webp', 'Zendia floating Liquid Glass Command Bar')
                    }
                    aria-label="Enlarge Command Bar desktop capture"
                  />
                  <span className="shot-zoom-hint" aria-hidden="true">Zoom</span>
                </div>
                <figcaption>FIG 03.B · Unified Command Bar &amp; typed actions</figcaption>
              </figure>
            </div>
          </div>
        </div>
      ) : (
        <div className="bench-optics-layout">
          <div className="bench-optics-intro">
            <p className="cell-kicker">LIVE OPTICAL GLASS</p>
            <h2 id="bench-heading" className="em-title">
              Glass that actually <em>bends light.</em>
            </h2>
            <p className="em-copy">
              Drag the crystal drop directly into Zendia’s curved logo bowl. Beveled edges refract
              what sits behind them, catch subtle prism light along the rim, and continuously adapt
              label contrast so menus stay readable over bright pages and dark video alike.
            </p>
            <dl className="spec-ledger">
              <div>
                <dt>Engine</dt>
                <dd>Real GPU Skia RuntimeEffect shaders inside native Rust Freya</dd>
              </div>
              <div>
                <dt>Adaptive Ink</dt>
                <dd>Targets Lc 75 primary contrast in OKLCH space automatically</dd>
              </div>
              <div>
                <dt>Accessibility</dt>
                <dd>Honors OS Reduce Transparency, Reduce Motion, and Increase Contrast</dd>
              </div>
            </dl>
          </div>

          <ShaderSandbox theme={theme} />
        </div>
      )}
    </section>
  );
}
