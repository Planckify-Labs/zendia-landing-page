import { useEffect, useRef } from 'react';
import {
  createRenderScratch,
  lookToward,
  MascotRig,
  MASCOT_VIEW_RATIO,
  paintMascotToCanvas,
  type MascotKind,
  type MascotWanted,
} from '../mascot/mascotEngine';
import type { VimModeKey } from '../mascot/mascotLetters';

export type { MascotKind } from '../mascot/mascotEngine';

interface GlassMascotProps {
  kind: MascotKind;
  mode: VimModeKey;
  size?: number;
  portrait?: boolean;
  awake?: boolean;
  darkBackdrop?: boolean;
  hops?: number;
  turns?: number;
  interactive?: boolean;
  onClick?: () => void;
}

export function GlassMascot({
  kind,
  mode,
  size = 96,
  portrait = false,
  awake = false,
  darkBackdrop,
  hops = 0,
  turns = 0,
  interactive = false,
  onClick,
}: GlassMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<MascotRig | null>(null);
  const scratchRef = useRef(createRenderScratch());
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const stateRef = useRef<{
    wanted: MascotWanted;
    dark: boolean;
    size: number;
    drawnSize: number;
    reduceMotion: boolean;
  }>({
    wanted: {
      kind,
      mode,
      portrait,
      awake,
      blinks: 0,
      hops,
      taps: 0,
      turns,
      lookX: 0,
      lookY: 0,
    },
    dark: false,
    size,
    drawnSize: Math.round(size * MASCOT_VIEW_RATIO),
    reduceMotion: false,
  });

  const drawnSize = Math.round(size * MASCOT_VIEW_RATIO);
  stateRef.current.size = size;
  stateRef.current.drawnSize = drawnSize;

  const paintFrameNow = () => {
    const canvas = canvasRef.current;
    const rig = rigRef.current;
    if (!canvas || !rig) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const curDrawn = stateRef.current.drawnSize;
    const targetPx = Math.round(curDrawn * dpr);
    if (canvas.width !== targetPx || canvas.height !== targetPx) {
      canvas.width = targetPx;
      canvas.height = targetPx;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      paintMascotToCanvas(ctx, curDrawn, dpr, rig, stateRef.current.dark, scratchRef.current);
    }
  };

  const scheduleDraw = () => {
    if (rafRef.current) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      rafRef.current = 0;
      const rig = rigRef.current;
      if (!canvasRef.current || !rig) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const moving = stateRef.current.reduceMotion ? false : rig.step(dt);
      paintFrameNow();

      if (moving) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  // Observe document theme so frosted backdrop matches light/dark ground automatically
  useEffect(() => {
    const readDark = () => {
      if (typeof darkBackdrop === 'boolean') return darkBackdrop;
      return document.documentElement.getAttribute('data-theme') === 'dark';
    };
    stateRef.current.dark = readDark();
    stateRef.current.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rigRef.current) paintFrameNow();

    const mo = new MutationObserver(() => {
      const nextDark = readDark();
      if (nextDark !== stateRef.current.dark) {
        stateRef.current.dark = nextDark;
        paintFrameNow();
        scheduleDraw();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, [darkBackdrop]);

  // Sync props into physics rig + render synchronously on mount (React 18 StrictMode safe!)
  useEffect(() => {
    const nextWanted: MascotWanted = {
      ...stateRef.current.wanted,
      kind,
      mode,
      portrait,
      awake,
      hops,
      turns,
    };
    stateRef.current.wanted = nextWanted;
    if (!rigRef.current) {
      rigRef.current = new MascotRig(nextWanted);
    } else {
      rigRef.current.want(nextWanted, stateRef.current.reduceMotion);
    }
    // Paint immediately so canvas is never blank on first frame or after StrictMode remount
    paintFrameNow();
    scheduleDraw();

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [kind, mode, portrait, awake, hops, turns, size]);

  // Randomized eye blink (2600..6000 ms, matching mascot.rs VIM-SL-10)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive = true;
    let timer = 0;
    const queue = () => {
      const delay = 2600 + Math.floor(Math.random() * 3400);
      timer = window.setTimeout(() => {
        if (!alive || !rigRef.current) return;
        const next: MascotWanted = {
          ...stateRef.current.wanted,
          blinks: stateRef.current.wanted.blinks + 1,
        };
        stateRef.current.wanted = next;
        rigRef.current.want(next, false);
        scheduleDraw();
        queue();
      }, delay);
    };
    queue();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Quantized pointer gaze tracking (mascot.rs look_toward)
  useEffect(() => {
    if (!interactive || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: PointerEvent) => {
      const el = canvasRef.current;
      const rig = rigRef.current;
      if (!el || !rig) return;
      const r = el.getBoundingClientRect();
      const [lx, ly] = lookToward(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (lx !== stateRef.current.wanted.lookX || ly !== stateRef.current.wanted.lookY) {
        const next: MascotWanted = { ...stateRef.current.wanted, lookX: lx, lookY: ly };
        stateRef.current.wanted = next;
        rig.want(next, false);
        scheduleDraw();
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive]);

  const triggerHop = () => {
    if (rigRef.current && !stateRef.current.reduceMotion) {
      const next: MascotWanted = {
        ...stateRef.current.wanted,
        hops: stateRef.current.wanted.hops + 1,
        awake: true,
      };
      stateRef.current.wanted = next;
      rigRef.current.want(next, false);
      scheduleDraw();
    }
    onClick?.();
  };

  const overhang = (drawnSize - size) / 2;

  return (
    <span
      className={`glass-mascot-box${interactive || onClick ? ' is-interactive' : ''}`}
      style={{ width: size, height: size }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={
        onClick
          ? `${kind.charAt(0).toUpperCase() + kind.slice(1)} mascot${portrait ? ' portrait' : ` in ${mode.toUpperCase()} mode`}. Activate to hop and switch mode.`
          : undefined
      }
      onClick={onClick ? triggerHop : undefined}
      onMouseEnter={() => {
        if (!rigRef.current || stateRef.current.reduceMotion) return;
        const next: MascotWanted = { ...stateRef.current.wanted, awake: true };
        stateRef.current.wanted = next;
        rigRef.current.want(next, false);
        scheduleDraw();
      }}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerHop();
              }
            }
          : undefined
      }
    >
      <canvas
        ref={canvasRef}
        className="glass-mascot-canvas"
        style={{
          width: drawnSize,
          height: drawnSize,
          left: -overhang,
          top: -overhang,
        }}
        aria-hidden="true"
      />
    </span>
  );
}
