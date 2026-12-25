import { useEffect, useRef, useState } from 'react';
import type { PlaybackState } from '../audio/soundEngine';
import { RELEASES_URL, ZENDIA_VERSION } from '../data/zendiaData';
import { soundEngine } from '../audio/soundEngine';
import {
  BLUR_FRAG,
  buildMipTriplet,
  createProgram,
  FULLSCREEN_VERT,
  LIQUID_GLASS_FRAG,
  type MipTriplet,
} from '../shaders/liquidGlassWebGL';

interface MonolithHeroProps {
  theme: 'light' | 'dark';
  audioState: PlaybackState;
  onToggleMusic: () => void;
}

type OpticPreset = 'crystal' | 'frost' | 'morph';
type DetectedOS = 'linux' | 'windows' | 'macos';

const PRESET_VALUES: Record<OpticPreset, { label: string; clarity: number; bowlRound: number; split: number; ior: string }> = {
  crystal: { label: 'Crystal Clear', clarity: 0.9, bowlRound: 0.0, split: 0.22, ior: '1.52' },
  frost: { label: 'Satin Frost', clarity: 0.26, bowlRound: 0.0, split: 0.14, ior: '1.46' },
  morph: { label: 'Water Drop', clarity: 0.84, bowlRound: 1.0, split: 0.28, ior: '1.54' },
};

function detectOS(): DetectedOS {
  if (typeof navigator === 'undefined') return 'linux';
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
  return 'linux';
}

export function MonolithHero({ theme, audioState, onToggleMusic }: MonolithHeroProps) {
  const [os, setOs] = useState<DetectedOS>('linux');
  const [preset, setPreset] = useState<OpticPreset>('crystal');
  const [webglReady, setWebglReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const optsRef = useRef({
    night: theme === 'dark' ? 1 : 0,
    preset,
  });

  useEffect(() => {
    setOs(detectOS());
  }, []);

  useEffect(() => {
    optsRef.current.night = theme === 'dark' ? 1 : 0;
    optsRef.current.preset = preset;
  }, [theme, preset]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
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
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    Promise.all([loadImg('/art/prism-hero-light.webp'), loadImg('/art/prism-hero-dark.webp')])
      .then(([dImg, nImg]) => {
        if (disposed) return;
        dayMip = buildMipTriplet(gl, blurProg, dImg);
        nightMip = buildMipTriplet(gl, blurProg, nImg);
        setWebglReady(true);
      })
      .catch(() => {});

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ptr = {
      x: 0.64,
      y: 0.48,
      tx: 0.64,
      ty: 0.48,
      vx: 0,
      vy: 0,
      inside: false,
      strength: 0.35,
      rippleX: 0.5,
      rippleY: 0.5,
      rippleStart: -10,
    };

    const setFromEvent = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      ptr.tx = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / Math.max(r.width, 1)));
      ptr.ty = Math.max(0.12, Math.min(0.88, (e.clientY - r.top) / Math.max(r.height, 1)));
    };

    const onMove = (e: PointerEvent) => {
      ptr.inside = true;
      setFromEvent(e);
    };

    const onDown = (e: PointerEvent) => {
      ptr.inside = true;
      setFromEvent(e);
      ptr.rippleX = ptr.tx;
      ptr.rippleY = ptr.ty;
      ptr.rippleStart = performance.now() / 1000;
      soundEngine.playSelect(true);
    };

    const onLeave = () => {
      ptr.inside = false;
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerdown', onDown);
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
    let nightMix = optsRef.current.night;
    let claritySmooth = PRESET_VALUES[optsRef.current.preset].clarity;
    let bowlRoundSmooth = PRESET_VALUES[optsRef.current.preset].bowlRound;
    let splitSmooth = PRESET_VALUES[optsRef.current.preset].split;
    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (!dayMip || !nightMip) return;

      const sr = stage.getBoundingClientRect();
      if (sr.bottom < -40 || sr.top > window.innerHeight + 40) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(sr.width * dpr));
      const ch = Math.max(1, Math.round(sr.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      if (!ptr.inside && !reduceMotion) {
        const t = now * 0.0007;
        ptr.tx = 0.56 + Math.cos(t) * 0.16;
        ptr.ty = 0.48 + Math.sin(t * 1.25) * 0.1;
      }

      const k = ptr.inside ? 170 : 75;
      const c = ptr.inside ? 20 : 14;
      ptr.vx += ((ptr.tx - ptr.x) * k - ptr.vx * c) * dt;
      ptr.vy += ((ptr.ty - ptr.y) * k - ptr.vy * c) * dt;
      ptr.x += ptr.vx * dt;
      ptr.y += ptr.vy * dt;

      const spec = PRESET_VALUES[optsRef.current.preset];
      const damp = 1 - Math.exp(-7 * dt);
      nightMix += (optsRef.current.night - nightMix) * damp;
      claritySmooth += (spec.clarity - claritySmooth) * damp;
      bowlRoundSmooth += (spec.bowlRound - bowlRoundSmooth) * damp;
      splitSmooth += (spec.split - splitSmooth) * damp;
      ptr.strength += ((ptr.inside ? 0.92 : 0.32) - ptr.strength) * damp;

      const minDim = Math.min(cw, ch);
      const bowlRadius = minDim * 0.24;
      const bowlCx = cw * 0.37;
      const bowlCy = ch * 0.51;

      const dropR = minDim * 0.145;
      const speed = Math.min(2.2, Math.hypot(ptr.vx, ptr.vy));
      const stretch = 1 + speed * 0.14;

      boxes.fill(0);
      about.fill(0);
      boxes[0] = ptr.x * cw;
      boxes[1] = ptr.y * ch;
      boxes[2] = dropR * stretch;
      boxes[3] = dropR / Math.sqrt(stretch);
      about[0] = Math.min(boxes[2], boxes[3]);
      about[1] = 1.0;
      about[2] = claritySmooth;

      gl.viewport(0, 0, cw, ch);
      gl.useProgram(glassProg);

      const bindTex = (unit: number, tex: WebGLTexture, loc: WebGLUniformLocation | null) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(loc, unit);
      };

      bindTex(0, dayMip.under, u.uUnderDay);
      bindTex(1, dayMip.haze, u.uHazeDay);
      bindTex(2, dayMip.frost, u.uFrostDay);
      bindTex(3, nightMip.under, u.uUnderNight);
      bindTex(4, nightMip.haze, u.uHazeNight);
      bindTex(5, nightMip.frost, u.uFrostNight);

      gl.uniform2f(u.uRes, cw, ch);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uNightMix, nightMix);
      gl.uniform1f(u.uHueShift, 0);
      gl.uniform2f(u.uImgAspect, dayMip.aspect, 0.5);
      gl.uniform1f(u.uParallaxY, 0);

      gl.uniform1i(u.uCount, 1);
      gl.uniform4fv(u.uBoxes, boxes);
      gl.uniform4fv(u.uAbout, about);

      const tilt = (-42 * Math.PI) / 180 + (reduceMotion ? 0 : Math.sin(now * 0.0008) * 0.05);
      gl.uniform4f(u.uBowl, bowlCx, bowlCy, bowlRadius, 1.0);
      gl.uniform2f(u.uBowlAxis, Math.sin(tilt), Math.cos(tilt));
      gl.uniform1f(u.uBowlRounded, bowlRoundSmooth);
      gl.uniform1f(u.uBowlGlassy, claritySmooth);

      gl.uniform1f(u.uMerge, 62.0 * dpr);
      gl.uniform1f(u.uBevel, 36.0);
      gl.uniform1f(u.uReach, 1.85);
      gl.uniform1f(u.uSplit, splitSmooth);
      gl.uniform1f(u.uSaturation, 1.68);
      gl.uniform1f(u.uRim, 0.84 - 0.16 * nightMix);
      gl.uniform1f(u.uShade, 0.12 + 0.12 * nightMix);
      gl.uniform1f(u.uFall, 0.18 + 0.1 * nightMix);
      gl.uniform4f(
        u.uTint,
        1.0 * (1 - nightMix) + 0.12 * nightMix,
        0.99 * (1 - nightMix) + 0.13 * nightMix,
        0.98 * (1 - nightMix) + 0.18 * nightMix,
        0.34 - 0.06 * nightMix,
      );
      gl.uniform4f(u.uTouch, ptr.x * cw, ptr.y * ch, 140 * dpr, ptr.strength);

      const ripElapsed = now / 1000 - ptr.rippleStart;
      const ripAlpha = ripElapsed >= 0 && ripElapsed < 1.1 ? Math.pow(1 - ripElapsed / 1.1, 2) : 0;
      const ripR = Math.max(0, ripElapsed) * 320 * dpr;
      gl.uniform4f(u.uRipple, ptr.rippleX * cw, ptr.rippleY * ch, ripR, ripAlpha);
      gl.uniform1f(u.uDrawBg, 1.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerleave', onLeave);
      gl.deleteProgram(blurProg);
      gl.deleteProgram(glassProg);
      gl.deleteVertexArray(vao);
      const delMip = (m: MipTriplet | null) => {
        if (!m) return;
        gl.deleteTexture(m.under);
        gl.deleteTexture(m.haze);
        gl.deleteTexture(m.frost);
      };
      delMip(dayMip);
      delMip(nightMip);
    };
  }, []);

  const primaryLabel =
    os === 'windows'
      ? 'Download for Windows'
      : os === 'macos'
        ? 'Get Zendia on GitHub'
        : 'Download for Linux';

  const curSpec = PRESET_VALUES[preset];
  const playing = audioState === 'playing';

  return (
    <section id="top" className="monolith-hero" aria-labelledby="hero-heading">
      {/* Upper Swiss Architectural Split (70 / 30 hairline grid, Monolith & VERSEATILE grammar) */}
      <div className="mh-head-grid">
        <div className="mh-title-cell">
          <div className="mh-meta-strip">
            <span>PLANCKIFY LABS</span>
            <span>LADYBIRD ENGINE + RUST</span>
            <span>FREE &amp; OPEN SOURCE · ZERO TELEMETRY</span>
          </div>
          <h1 id="hero-heading" className="mh-display">
            THE WEB,
            <br />
            THROUGH <em>real glass.</em>
          </h1>
        </div>

        <div className="mh-action-cell">
          <p className="mh-promise">
            A fast, quiet browser built from scratch. Blocks ads from your first tab, runs Chrome
            and Firefox extensions, brings your bookmarks over in seconds, and opens in{' '}
            <strong>176.2 ms</strong>.
          </p>

          <div className="mh-actions">
            <a
              href={os === 'macos' ? RELEASES_URL : '#download'}
              target={os === 'macos' ? '_blank' : undefined}
              rel={os === 'macos' ? 'noopener noreferrer' : undefined}
              className="arch-btn-primary"
            >
              <span>{primaryLabel}</span>
              <span className="arch-btn-meta">v{ZENDIA_VERSION}</span>
            </a>

            <button type="button" className="arch-btn-secondary" onClick={onToggleMusic}>
              <span>
                {audioState === 'loading'
                  ? 'Loading audio...'
                  : audioState === 'error'
                    ? 'Tap to allow sound'
                    : playing
                      ? 'Pause ambient score'
                      : 'Hear ambient score'}
              </span>
            </button>
          </div>

          <div className="mh-micro-specs">
            <span>176.2 MS COLD START</span>
            <span>121.4 MB AT REST</span>
            <span>UBLOCK BUILT IN</span>
          </div>
        </div>
      </div>

      {/* Lower Full-Bleed Live GPU WebGL2 Optical Crystal Stage */}
      <div
        ref={stageRef}
        className="mh-optical-stage"
        role="application"
        aria-label="Live WebGL2 Liquid Glass refraction stage. Move cursor across the studio optics to bend light and merge the crystal drop with Zendia's logo bowl."
      >
        <img
          src={theme === 'dark' ? '/art/prism-hero-dark.webp' : '/art/prism-hero-light.webp'}
          alt="Precision curved optical glass half-disc lens and crystal sphere refracting spectral light on studio stone"
          width={1344}
          height={756}
          fetchPriority="high"
          decoding="async"
          className="mh-stage-fallback"
        />
        <canvas ref={canvasRef} className={`mh-stage-canvas${webglReady ? ' is-ready' : ''}`} />
      </div>

      {/* Architectural Optical Telemetry & Live Mode Rail */}
      <div className="mh-telemetry-bar">
        <div className="mh-telemetry-readout">
          <span className="mh-tel-key">LIQUID GLASS OPTICS</span>
          <span>{webglReady ? 'LIVE WEBGL2' : 'STUDIO VIEW'}</span>
          <span>IOR {curSpec.ior}</span>
          <span>PRISM {Math.round(curSpec.split * 100)}%</span>
          <span className="mh-tel-hint">MOVE OR CLICK TO BEND LIGHT</span>
        </div>

        <div className="mh-preset-group" role="group" aria-label="Optical lens mode">
          {(Object.keys(PRESET_VALUES) as OpticPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`mh-preset-btn${preset === key ? ' is-active' : ''}`}
              aria-pressed={preset === key}
              onClick={() => {
                setPreset(key);
                soundEngine.playSelect(true);
              }}
            >
              {PRESET_VALUES[key].label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
