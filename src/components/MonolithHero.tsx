import { useEffect, useRef, useState } from 'react';
import { ZENDIA_VERSION } from '../data/zendiaData';
import { soundEngine } from '../audio/soundEngine';
import { detectPlatform, type Platform } from '../lib/platform';
import {
  BLUR_FRAG,
  buildMipTriplet,
  createProgram,
  FULLSCREEN_VERT,
  LIQUID_GLASS_FRAG,
  type LiveMip,
} from '../shaders/liquidGlassWebGL';
import { SendToComputer } from './SendToComputer';

interface MonolithHeroProps {
  theme: 'light' | 'dark';
}

type OpticPreset = 'crystal' | 'frost';

const PRESET_VALUES: Record<OpticPreset, { label: string; clarity: number; split: number }> = {
  crystal: { label: 'Clear', clarity: 0.9, split: 0.22 },
  frost: { label: 'Frosted', clarity: 0.26, split: 0.14 },
};

// Zendia 0.2.5's first run, filmed with the rig in release-video/projects/launch/capture. The sun is dragged in a
// closed path, so each clip ends on the frame it starts with.
const FOOTAGE = {
  light: {
    src: '/film/sun-day.mp4',
    poster: '/film/sun-day.webp',
    alt: 'Zendia’s setup: a sun inside a glass drop is dragged across a valley, and the whole scene changes colour with it',
    caption: 'Recorded in Zendia’s setup: drag the sun to choose your colours',
  },
  dark: {
    src: '/film/sun-night.mp4',
    poster: '/film/sun-night.webp',
    alt: 'Zendia’s setup by night: a moon inside a glass drop is dragged across a valley, and the whole scene changes colour with it',
    caption: 'Recorded in Zendia’s setup: hang the sun low and it’s night',
  },
} as const;

// How far down a short stage crops the footage from, as in .mh-stage-fallback. Keeps the title and the moon in view.
const CROP_Y = 0.14;

const DOWNLOAD_LABEL: Record<Exclude<Platform, 'mobile'>, string> = {
  linux: 'Download for Linux',
  windows: 'Download for Windows',
  macos: 'Build Zendia on macOS',
};

// The most canvas pixels drawn per frame, so 4K screens stay smooth
const PIXEL_BUDGET = 3_200_000;

export function MonolithHero({ theme }: MonolithHeroProps) {
  const [platform] = useState<Platform>(detectPlatform);
  const [preset, setPreset] = useState<OpticPreset>('crystal');
  const [webglReady, setWebglReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const optsRef = useRef({
    night: theme === 'dark' ? 1 : 0,
    preset,
  });

  useEffect(() => {
    optsRef.current.night = theme === 'dark' ? 1 : 0;
    optsRef.current.preset = preset;
  }, [theme, preset]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused || !onScreen) {
      video.pause();
      return;
    }
    // Some phones refuse autoplay in power saving mode, so fall back to the Play button.
    video.play().catch((err: DOMException) => {
      if (err.name === 'NotAllowedError') setPaused(true);
    });
  }, [paused, onScreen, theme]);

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
    let dayMip: LiveMip | null = null;
    let nightMip: LiveMip | null = null;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    Promise.all([loadImg(FOOTAGE.light.poster), loadImg(FOOTAGE.dark.poster)])
      .then(([dImg, nImg]) => {
        if (disposed) return;
        dayMip = buildMipTriplet(gl, blurProg, dImg);
        nightMip = buildMipTriplet(gl, blurProg, nImg);
      })
      .catch(() => {});

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Untouched, the drop rests on the meadow, clear of the sun's path and the title.
    const ptr = {
      x: 0.5,
      y: 0.82,
      tx: 0.5,
      ty: 0.82,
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
      ptr.tx = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / Math.max(r.width, 1)));
      ptr.ty = Math.max(0.06, Math.min(0.94, (e.clientY - r.top) / Math.max(r.height, 1)));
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
    stage.addEventListener('pointercancel', onLeave);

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
    let splitSmooth = PRESET_VALUES[optsRef.current.preset].split;
    let lastTime = performance.now();
    let shownVideo: HTMLVideoElement | null = null;
    let shownAt = -1;
    let drewOnce = false;
    let rafId = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (!dayMip || !nightMip) return;

      const sr = stage.getBoundingClientRect();
      if (sr.bottom < -40 || sr.top > window.innerHeight + 40) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(PIXEL_BUDGET / Math.max(sr.width * sr.height, 1)),
      );
      const cw = Math.max(1, Math.round(sr.width * dpr));
      const ch = Math.max(1, Math.round(sr.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const video = videoRef.current;
      if (video && video.readyState >= 2 && (video !== shownVideo || video.currentTime !== shownAt)) {
        shownVideo = video;
        shownAt = video.currentTime;
        (video.dataset.theme === 'dark' ? nightMip : dayMip).update(video);
      }

      if (!ptr.inside && !reduceMotion) {
        const t = now * 0.0007;
        ptr.tx = 0.5 + Math.cos(t) * 0.07;
        ptr.ty = 0.82 + Math.sin(t * 1.25) * 0.03;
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
      splitSmooth += (spec.split - splitSmooth) * damp;
      ptr.strength += ((ptr.inside ? 0.92 : 0.32) - ptr.strength) * damp;

      const minDim = Math.min(cw, ch);
      const dropR = minDim * 0.1;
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
      gl.uniform2f(u.uImgAspect, dayMip.aspect, CROP_Y);
      gl.uniform1f(u.uParallaxY, 0);

      gl.uniform1i(u.uCount, 1);
      gl.uniform4fv(u.uBoxes, boxes);
      gl.uniform4fv(u.uAbout, about);

      gl.uniform1f(u.uMerge, minDim * 0.09);
      gl.uniform1f(u.uBevel, 36.0);
      gl.uniform1f(u.uReach, 1.85);
      gl.uniform1f(u.uSplit, splitSmooth);
      gl.uniform1f(u.uSaturation, 1.3);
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
      if (!drewOnce) {
        drewOnce = true;
        setWebglReady(true);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointercancel', onLeave);
      gl.deleteProgram(blurProg);
      gl.deleteProgram(glassProg);
      gl.deleteVertexArray(vao);
      dayMip?.dispose();
      nightMip?.dispose();
    };
  }, []);

  const footage = FOOTAGE[theme];

  return (
    <section id="top" className="monolith-hero" aria-labelledby="hero-heading">
      <div className="mh-head-grid">
        <div className="mh-title-cell">
          <div className="mh-meta-strip">
            <span>PLANCKIFY LABS</span>
            <span>LADYBIRD ENGINE + RUST</span>
            <span>FREE &amp; OPEN SOURCE</span>
          </div>
          <h1 id="hero-heading" className="mh-display">
            OPEN A TAB.
            <br />
            <em>Breathe out.</em>
          </h1>
        </div>

        <div className="mh-action-cell">
          <p className="mh-promise">
            Zendia is a browser that feels like yours from the first minute. Drag the sun, and it
            takes on your colours. Chrome and Firefox extensions both work, and there’s no tracking
            and no account.
          </p>

          <div className="mh-actions">
            {platform === 'mobile' ? (
              <SendToComputer />
            ) : (
              <a href="#download" className="arch-btn-primary">
                <span>{DOWNLOAD_LABEL[platform]}</span>
                <span className="arch-btn-meta">v{ZENDIA_VERSION}</span>
              </a>
            )}
          </div>

          <div className="mh-micro-specs">
            <span>FOR LINUX AND WINDOWS</span>
            <span>378 MS COLD START</span>
          </div>
        </div>
      </div>

      {/* Real footage of Zendia, bent live by its own glass shader */}
      <div ref={stageRef} className="mh-optical-stage" role="img" aria-label={footage.alt}>
        <img
          src={footage.poster}
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="mh-stage-fallback"
        />
        <video
          key={theme}
          ref={videoRef}
          data-theme={theme}
          src={footage.src}
          poster={footage.poster}
          className="mh-stage-fallback"
          muted
          loop
          playsInline
          preload={paused ? 'none' : 'auto'}
          tabIndex={-1}
        />
        <canvas ref={canvasRef} className={`mh-stage-canvas${webglReady ? ' is-ready' : ''}`} />
      </div>

      <div className="mh-telemetry-bar">
        <p className="mh-caption">{footage.caption}</p>

        <div className="mh-stage-controls">
          <button type="button" className="mh-pause-btn" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Play' : 'Pause'}
          </button>
          <div className="mh-preset-group" role="group" aria-label="Glass finish">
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
      </div>
    </section>
  );
}
