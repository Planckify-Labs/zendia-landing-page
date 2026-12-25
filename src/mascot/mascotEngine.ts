// Pixel-faithful TypeScript port of Zendia's real mascot engine:
// - Zendia/UI/Freya/src/ui/vim/mascot.rs (poses, springs, idle motion, eyes, body shader, letter placement)
// - Zendia/UI/Freya/src/ui/liquid_glass/field_glass.rs (Apple bevel refraction, chromatic RGB split, frost, rim glow)
// - Zendia/UI/Freya/src/ui/liquid_glass/spring.rs (exact closed-form damped harmonic oscillator)

import { MODE_LETTERS, type VimModeKey } from './mascotLetters';

export type MascotKind = 'pip' | 'duo' | 'drop';

const PI = Math.PI;
const TAU = PI * 2;
const VIEW = 0.78;
const REACH = 1.12;
const GROUND = 0.7;
const LETTER_SCALE = 0.21;
const BLINK_SECONDS = 0.18;
const IDLE_SECONDS = 6.0;
const TURN_SECONDS = 3.4;

const BODY = 0;
const GLASS = 7;
const FACING = 4;
const CUT = 5;
const EYES = 14;
const POSE_LEN = 20;
const WHOLE = 9.0;

type Shape = [number, number, number, number, number, number, number];
type Pose = number[];

function whole(x: number, y: number, hw: number, hh: number): Shape {
  return [x, y, hw, hh, 0, WHOLE, 1];
}

function boxed(x: number, y: number, hw: number, hh: number, roundness: number): Shape {
  return [x, y, hw, hh, 0, WHOLE, roundness];
}

function half(x: number, y: number, hw: number, hh: number, degrees: number): Shape {
  return [x, y, hw, hh, (degrees * PI) / 180, 0, 1];
}

function makePose(body: Shape, glass: Shape, eyes: [number, number, number, number, number, number]): Pose {
  return [...body, ...glass, ...eyes];
}

// Exact pose tables from Zendia/UI/Freya/src/ui/vim/mascot.rs:
// Order: normal (n), insert (i), visual (v), explorer (e), toolbar (t), library (l), window (w)
const MODE_INDEX: Record<VimModeKey, number> = { n: 0, i: 1, v: 2, e: 3, t: 4, l: 5, w: 6 };

const PIP_POSES: Pose[] = [
  makePose(whole(-0.2, -0.2, 0.42, 0.42), half(-0.08, -0.08, 0.72, 0.72, -135), [-0.3, -0.3, 0.2, 0.17, 0, 0]),
  makePose(whole(-0.29, 0.0, 0.25, 0.62), half(-0.05, 0.03, 0.6, 0.6, 180), [-0.31, -0.3, 0.17, 0.18, 0.02, 0.01]),
  makePose(whole(-0.02, 0.0, 0.64, 0.33), half(0.02, 0.02, 0.6, 0.6, 180), [-0.3, -0.02, 0.2, 0.17, 0.03, 0]),
  makePose(whole(0.2, 0.02, 0.43, 0.43), half(0.14, 0.02, 0.68, 0.68, 0), [0.38, -0.02, 0.19, 0.17, -0.03, 0]),
  makePose(whole(0.0, 0.2, 0.43, 0.43), half(0.0, 0.1, 0.7, 0.7, 90), [0.0, 0.34, 0.21, 0.16, 0, -0.03]),
  makePose(whole(0.0, -0.16, 0.43, 0.43), half(0.0, 0.0, 0.7, 0.7, -90), [0.0, -0.24, 0.21, 0.15, 0, 0.03]),
  makePose(whole(0.0, 0.0, 0.6, 0.6), half(0.0, 0.0, 0.6, 0.6, 180), [-0.29, -0.06, 0.2, 0.18, 0.02, 0]),
];

const DUO_POSES: Pose[] = [
  makePose(half(-0.02, -0.14, 0.6, 0.6, 0), half(0.04, 0.14, 0.6, 0.6, 180), [-0.25, -0.18, 0.2, 0.18, 0, 0]),
  makePose(half(-0.02, -0.1, 0.34, 0.68, 0), half(0.03, 0.1, 0.34, 0.68, 180), [-0.17, -0.3, 0.13, 0.17, 0.02, 0]),
  makePose(half(-0.17, 0.02, 0.58, 0.58, 90), half(0.17, -0.03, 0.58, 0.58, -90), [-0.2, -0.24, 0.22, 0.17, 0.04, 0]),
  makePose(half(-0.05, 0.06, 0.62, 0.62, 25), half(0.05, -0.02, 0.62, 0.62, 205), [-0.28, 0.1, 0.2, 0.18, -0.04, 0]),
  makePose(half(0.0, 0.08, 0.6, 0.6, -90), half(0.1, 0.14, 0.6, 0.6, 90), [0.0, 0.33, 0.22, 0.16, 0, -0.04]),
  makePose(half(-0.3, -0.08, 0.5, 0.5, -68), half(0.3, -0.08, 0.5, 0.5, -112), [-0.33, 0.1, 0.19, 0.15, 0.03, 0.02]),
  makePose(half(-0.12, 0.0, 0.58, 0.58, 0), half(0.12, 0.0, 0.58, 0.58, 180), [-0.35, -0.05, 0.2, 0.18, 0.03, 0]),
];

const DROP_POSES: Pose[] = [
  makePose(whole(0.2, 0.25, 0.28, 0.28), whole(0.0, 0.0, 0.64, 0.64), [-0.08, -0.18, 0.26, 0.19, 0, 0]),
  makePose(whole(0.0, 0.32, 0.23, 0.23), whole(0.0, 0.0, 0.37, 0.7), [0.0, -0.26, 0.2, 0.19, 0, 0.02]),
  makePose(whole(0.36, 0.03, 0.27, 0.27), whole(0.0, 0.03, 0.76, 0.42), [-0.24, -0.04, 0.24, 0.18, 0.03, 0]),
  makePose(whole(-0.22, 0.16, 0.28, 0.28), whole(-0.02, 0.02, 0.66, 0.58), [-0.2, -0.2, 0.24, 0.19, -0.05, 0]),
  makePose(whole(0.0, -0.2, 0.28, 0.28), whole(0.0, 0.02, 0.6, 0.62), [0.0, 0.22, 0.26, 0.17, 0, -0.05]),
  makePose(whole(0.0, 0.34, 0.26, 0.26), boxed(0.0, 0.1, 0.74, 0.5, 0.75), [0.0, -0.1, 0.26, 0.15, 0, 0.05]),
  makePose(whole(0.17, 0.17, 0.28, 0.28), boxed(0.0, 0.0, 0.6, 0.6, 0.5), [-0.06, -0.2, 0.28, 0.19, 0, 0]),
];

type RGB = [number, number, number];

function hexRgb(r: number, g: number, b: number): RGB {
  return [r / 255, g / 255, b / 255];
}

const AMBER = hexRgb(0xff, 0xc7, 0x77);
const PINK = hexRgb(0xfc, 0xa7, 0xea);
const PURPLE = hexRgb(0xc0, 0x99, 0xff);
const BLUE = hexRgb(0x82, 0xaa, 0xff);
const TEAL = hexRgb(0x4f, 0xd6, 0xbe);

const LOGO_COLORS: [RGB, RGB, RGB] = [AMBER, PINK, PURPLE];

const MODE_COLORS: Record<VimModeKey, [RGB, RGB, RGB]> = {
  n: [hexRgb(0xc3, 0xe8, 0x8d), hexRgb(0x8f, 0xe3, 0xa8), TEAL],
  i: [PINK, hexRgb(0xe3, 0xa0, 0xf5), PURPLE],
  v: [PURPLE, hexRgb(0xa1, 0xa2, 0xff), BLUE],
  e: [AMBER, hexRgb(0xfe, 0xb7, 0xb0), PINK],
  t: [BLUE, hexRgb(0x69, 0xc0, 0xdf), TEAL],
  l: [TEAL, hexRgb(0x69, 0xc0, 0xdf), BLUE],
  w: [hexRgb(0xff, 0x96, 0x6c), hexRgb(0xfd, 0x9f, 0xab), PINK],
};

function poseOf(kind: MascotKind, mode: VimModeKey): Pose {
  const idx = MODE_INDEX[mode];
  if (kind === 'duo') return DUO_POSES[idx];
  if (kind === 'drop') return DROP_POSES[idx];
  return PIP_POSES[idx];
}

function faceOnGlass(kind: MascotKind): boolean {
  return kind === 'drop';
}

// Exact closed-form damped harmonic oscillator from Zendia/UI/Freya/src/ui/liquid_glass/spring.rs
function solveSpring(x: number, v: number, stiffness: number, damping: number, dt: number): [number, number] {
  const halfD = damping / 2;
  const disc = halfD * halfD - stiffness;
  if (Math.abs(disc) < 1e-4) {
    const decay = Math.exp(-halfD * dt);
    const b = v + halfD * x;
    return [decay * (x + b * dt), decay * (v - halfD * b * dt)];
  }
  if (disc > 0) {
    const root = Math.sqrt(disc);
    const r1 = -halfD + root;
    const r2 = -halfD - root;
    const a = (v - r2 * x) / (r1 - r2);
    const b = x - a;
    const e1 = Math.exp(r1 * dt);
    const e2 = Math.exp(r2 * dt);
    return [a * e1 + b * e2, a * r1 * e1 + b * r2 * e2];
  }
  const omega = Math.sqrt(-disc);
  const decay = Math.exp(-halfD * dt);
  const c = Math.cos(omega * dt);
  const s = Math.sin(omega * dt);
  return [
    decay * (x * c + ((v + halfD * x) / omega) * s),
    decay * (v * c - ((halfD * v + stiffness * x) / omega) * s),
  ];
}

interface Sprung {
  value: number;
  speed: number;
}

function advanceSprung(s: Sprung, target: number, stiffness: number, damping: number, dt: number): boolean {
  const [off, spd] = solveSpring(s.value - target, s.speed, stiffness, damping, dt);
  if (Math.abs(off) < 0.0008 && Math.abs(spd) < 0.01) {
    s.value = target;
    s.speed = 0;
    return false;
  }
  s.value = target + off;
  s.speed = spd;
  return true;
}

function remEuclid(a: number, b: number): number {
  return ((a % b) + b) % b;
}

export interface MascotWanted {
  kind: MascotKind;
  mode: VimModeKey;
  portrait: boolean;
  awake: boolean;
  blinks: number;
  hops: number;
  taps: number;
  turns: number;
  lookX: number;
  lookY: number;
}

export function lookToward(dx: number, dy: number): [number, number] {
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return [0, 0];
  const angle = Math.round(Math.atan2(dy, dx) / (PI / 8)) * (PI / 8);
  const far = (Math.min(3, Math.ceil((dist / 160) * 3)) / 3) * 0.045;
  return [Math.cos(angle) * far, Math.sin(angle) * far];
}

export class MascotRig {
  wanted: MascotWanted;
  pose: Sprung[];
  colors: [RGB, RGB, RGB];
  lift: Sprung = { value: 0, speed: 0 };
  squash: Sprung = { value: 0, speed: 0 };
  lean: Sprung = { value: 0, speed: 0 };
  eyelids: Sprung = { value: 0, speed: 0 };
  look: [Sprung, Sprung] = [{ value: 0, speed: 0 }, { value: 0, speed: 0 }];
  letter: Sprung = { value: 1, speed: 0 };
  lettered: VimModeKey;
  clock = 0;
  tapped = 0;
  idle = 0;
  blink = 0;
  turn: number | null = null;

  constructor(wanted: MascotWanted) {
    this.wanted = { ...wanted };
    this.pose = poseOf(wanted.kind, wanted.mode).map((v) => ({ value: v, speed: 0 }));
    this.colors = this.goalColors();
    this.lettered = wanted.mode;
    this.idle = wanted.awake ? IDLE_SECONDS : 0;
  }

  private goalColors(): [RGB, RGB, RGB] {
    const src = this.wanted.portrait ? LOGO_COLORS : MODE_COLORS[this.wanted.mode];
    return [
      [src[0][0], src[0][1], src[0][2]],
      [src[1][0], src[1][1], src[1][2]],
      [src[2][0], src[2][1], src[2][2]],
    ];
  }

  land() {
    this.pose = poseOf(this.wanted.kind, this.wanted.mode).map((v) => ({ value: v, speed: 0 }));
    this.colors = this.goalColors();
    this.lettered = this.wanted.mode;
    this.letter = { value: 1, speed: 0 };
    this.eyelids = { value: 0, speed: 0 };
    this.look = [{ value: 0, speed: 0 }, { value: 0, speed: 0 }];
    this.lift = { value: 0, speed: 0 };
    this.squash = { value: 0, speed: 0 };
    this.lean = { value: 0, speed: 0 };
    this.blink = 0;
    this.turn = null;
  }

  want(next: MascotWanted, instant = false) {
    const was = this.wanted;
    this.wanted = { ...next };
    if (was.kind !== next.kind) {
      this.land();
      if (!instant) this.squash.speed += 2.2;
    } else if (was.mode !== next.mode) {
      if (!instant) this.squash.speed += 2.2;
    }
    if (next.awake && (!was.awake || was.mode !== next.mode)) {
      this.idle = IDLE_SECONDS;
    } else if (!next.awake) {
      this.idle = Math.min(this.idle, 1.0);
    }
    if (was.blinks !== next.blinks && (next.awake || !next.portrait)) {
      this.blink = BLINK_SECONDS;
    }
    if (was.hops !== next.hops) {
      this.lift.speed -= 17.0;
      this.squash.speed -= 5.0;
      this.lean.speed += 4.0;
    }
    if (was.taps !== next.taps) {
      this.tap();
    }
    if (was.turns !== next.turns && this.turn === null) {
      this.turn = 0;
    }
    if (instant) {
      this.land();
    }
  }

  private tap() {
    this.lift.speed -= 4.5;
    this.squash.speed -= 2.4;
  }

  private goalPose(): Pose {
    const goal = [...poseOf(this.wanted.kind, this.wanted.mode)];
    const time = this.clock;
    const strength = Math.max(0, Math.min(1, this.idle));
    if (strength > 0) {
      const wave = (speed: number) => Math.sin(time * speed) * strength;
      const glance = (speed: number) => {
        const turn = time * speed;
        const fl = Math.floor(turn);
        return fl + Math.min(1, (turn - fl) * 4);
      };
      switch (this.wanted.mode) {
        case 'n':
          goal[GLASS + FACING] += 0.07 * wave(1.5);
          goal[BODY + 1] += 0.014 * wave(1.3);
          break;
        case 'i': {
          const raw = time * 5.2;
          const beat = raw - Math.floor(raw);
          if (beat < this.tapped && Math.sin(time * 0.9) > -0.55 && strength >= 1) {
            this.tap();
          }
          this.tapped = beat;
          break;
        }
        case 'v':
          goal[GLASS] += 0.07 * (strength + wave(1.7));
          goal[EYES + 4] += 0.03 * wave(1.7);
          break;
        case 'e':
          goal[EYES + 5] += 0.05 * Math.sin(glance(0.7) * 2.1) * strength;
          goal[BODY + 1] += 0.02 * wave(1.3);
          break;
        case 't':
          goal[BODY + 1] -= 0.05 * Math.max(0, wave(1.9));
          goal[GLASS + 1] -= 0.035 * Math.max(0, wave(1.9));
          break;
        case 'l':
          goal[EYES + 4] += 0.06 * ((remEuclid(glance(1.4), 4) / 1.5) - 1) * strength;
          goal[GLASS + 1] += 0.012 * wave(1.2);
          break;
        case 'w': {
          const apart = 0.07 * Math.max(0, wave(1.6));
          goal[GLASS] += apart;
          if (this.wanted.kind === 'duo') goal[BODY] -= apart;
          break;
        }
      }
    }
    return goal;
  }

  step(dt: number): boolean {
    const clampedDt = Math.min(dt, 0.05);
    this.clock += clampedDt;
    this.idle = Math.max(0, this.idle - clampedDt);
    this.blink = Math.max(0, this.blink - clampedDt);
    if (this.turn !== null) {
      this.turn += clampedDt / TURN_SECONDS;
      if (this.turn >= 1) this.turn = null;
    }
    let moving = this.idle > 0 || this.blink > 0 || this.turn !== null;

    const goal = this.goalPose();
    for (let i = 0; i < POSE_LEN; i++) {
      let target = goal[i];
      if (i === BODY + FACING || i === GLASS + FACING) {
        target = this.pose[i].value + remEuclid(target - this.pose[i].value + PI, TAU) - PI;
      }
      const [k, d] = i < GLASS ? [500, 21] : i < EYES ? [300, 17] : [560, 26];
      if (advanceSprung(this.pose[i], target, k, d, clampedDt)) moving = true;
    }

    const share = 1 - Math.exp(-11 * clampedDt);
    const gc = this.goalColors();
    for (let c = 0; c < 3; c++) {
      for (let ch = 0; ch < 3; ch++) {
        const diff = gc[c][ch] - this.colors[c][ch];
        if (Math.abs(diff) < 0.002) {
          this.colors[c][ch] = gc[c][ch];
        } else {
          this.colors[c][ch] += diff * share;
          moving = true;
        }
      }
    }

    if (advanceSprung(this.lift, 0, 420, 17, clampedDt)) moving = true;
    if (advanceSprung(this.squash, 0, 420, 15, clampedDt)) moving = true;
    if (advanceSprung(this.lean, 0, 260, 14, clampedDt)) moving = true;
    if (advanceSprung(this.eyelids, 0, 300, 34, clampedDt)) moving = true;
    if (advanceSprung(this.look[0], this.wanted.lookX, 160, 24, clampedDt)) moving = true;
    if (advanceSprung(this.look[1], this.wanted.lookY, 160, 24, clampedDt)) moving = true;

    const stale = this.lettered !== this.wanted.mode;
    if (advanceSprung(this.letter, stale ? 0 : 1, 600, 27, clampedDt) || stale) moving = true;
    if (stale && this.letter.value < 0.12) {
      this.lettered = this.wanted.mode;
    }
    return moving;
  }

  lids(): number {
    const b = Math.sin((PI * this.blink) / BLINK_SECONDS);
    return Math.max(0, Math.min(1, Math.max(this.eyelids.value, b)));
  }

  drawn(): Pose {
    const now = this.pose.map((p) => p.value);
    if (this.turn === null) return now;
    const t = this.turn;
    const angle = t * t * (3 - 2 * t) * 2 * TAU;
    const strength = Math.min(1, Math.sin(PI * t) * 2.2);
    const onGlass = faceOnGlass(this.wanted.kind);
    const still = onGlass ? GLASS : BODY;
    const other = onGlass ? BODY : GLASS;
    const dx = now[other] - now[still];
    const dy = now[other + 1] - now[still + 1];
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const x = dx * ca - dy * sa;
    const y = dx * sa + dy * ca;
    const away = Math.max(0.001, Math.hypot(x, y));
    const fromX = now[still];
    const fromY = now[still + 1];
    const midX = fromX * (1 - strength);
    const midY = fromY * (1 - strength);
    if (onGlass) {
      now[EYES] += midX - fromX - (x / away) * 0.16 * strength;
      now[EYES + 1] += midY - fromY - (y / away) * 0.16 * strength;
    } else {
      const halved = now[BODY + CUT] < WHOLE / 2;
      let tx: number;
      let ty: number;
      let dist: number;
      if (halved) {
        const f = now[BODY + FACING] + angle;
        tx = Math.cos(f);
        ty = Math.sin(f);
        dist = 0.27;
      } else {
        tx = x / away;
        ty = y / away;
        dist = 0.13;
      }
      now[EYES] += (midX - tx * dist - now[EYES]) * strength;
      now[EYES + 1] += (midY - ty * dist - now[EYES + 1]) * strength;
      now[GLASS + FACING] += angle;
      if (halved) now[BODY + FACING] += angle;
    }
    now[still] = midX;
    now[still + 1] = midY;
    now[other] = midX + x;
    now[other + 1] = midY + y;
    return now;
  }
}

// ============================================================================
// Exact Software Port of SPACE + BODY_SKSL + field_glass.rs OPTICS
// Runs on any browser/device (including headless & low-power GPUs) with zero
// WebGL context limit overhead and stops at 0% CPU the moment springs settle.
// ============================================================================

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function cover(edge: number, soft: number): number {
  return 1 - smoothstep(-soft, soft, edge);
}

function shapeSdf(
  px: number,
  py: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  cutAngle: number,
  cutPos: number,
  roundness: number,
): number {
  const x = px - bx;
  const y = py - by;
  const sx = Math.max(bw, 0.001);
  const sy = Math.max(bh, 0.001);
  const small = Math.min(sx, sy);
  const roundBy = small * roundness;
  const qx = Math.abs(x) - (sx - roundBy);
  const qy = Math.abs(y) - (sy - roundBy);
  const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - roundBy;
  if (cutPos > 4.0) return d;
  const corner = Math.min(0.1, small * 0.4);
  const s0 = d + corner;
  const s1 = x * Math.cos(cutAngle) + y * Math.sin(cutAngle) - cutPos + corner;
  return Math.min(Math.max(s0, s1), 0) + Math.hypot(Math.max(s0, 0), Math.max(s1, 0)) - corner;
}

function eyeSdf(
  px: number,
  py: number,
  ex: number,
  ey: number,
  sep: number,
  eh: number,
  lx: number,
  ly: number,
  lids: number,
): number {
  const width = 0.036 + (0.02 - 0.036) * lids;
  const tall = Math.max(Math.max(eh * 0.5 * (1 - lids), width) - width, 0);
  const wide = 0.04 * lids;
  const rx = px - (ex + lx);
  const ry = py - (ey + ly);

  const ax = rx + sep * 0.5;
  const bx = rx - sep * 0.5;
  const cax = ax - Math.max(-wide, Math.min(wide, ax));
  const cay = ry - Math.max(-tall, Math.min(tall, ry));
  const cbx = bx - Math.max(-wide, Math.min(wide, bx));
  const cby = ry - Math.max(-tall, Math.min(tall, ry));
  return Math.min(Math.hypot(cax, cay), Math.hypot(cbx, cby)) - width;
}

// Fast 2-pass separable box blur approximating Skia's Gaussian frost for the glass backdrop
function blurRgba(src: Float32Array, w: number, h: number, radius: number, tmp: Float32Array, dst: Float32Array) {
  const r = Math.max(1, Math.round(radius));
  const inv = 1 / (2 * r + 1);
  // Horizontal pass -> tmp
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      for (let k = -r; k <= r; k++) {
        const sx = Math.max(0, Math.min(w - 1, x + k));
        const idx = (row + sx) * 4;
        sr += src[idx];
        sg += src[idx + 1];
        sb += src[idx + 2];
        sa += src[idx + 3];
      }
      const o = (row + x) * 4;
      tmp[o] = sr * inv;
      tmp[o + 1] = sg * inv;
      tmp[o + 2] = sb * inv;
      tmp[o + 3] = sa * inv;
    }
  }
  // Vertical pass -> dst
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      for (let k = -r; k <= r; k++) {
        const sy = Math.max(0, Math.min(h - 1, y + k));
        const idx = (sy * w + x) * 4;
        sr += tmp[idx];
        sg += tmp[idx + 1];
        sb += tmp[idx + 2];
        sa += tmp[idx + 3];
      }
      const o = (y * w + x) * 4;
      dst[o] = sr * inv;
      dst[o + 1] = sg * inv;
      dst[o + 2] = sb * inv;
      dst[o + 3] = sa * inv;
    }
  }
}

function sampleBilinear(buf: Float32Array, w: number, h: number, fx: number, fy: number, out: [number, number, number, number]) {
  const cx = Math.max(0, Math.min(w - 1.001, fx));
  const cy = Math.max(0, Math.min(h - 1.001, fy));
  const x0 = cx | 0;
  const y0 = cy | 0;
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const tx = cx - x0;
  const ty = cy - y0;
  const i00 = (y0 * w + x0) * 4;
  const i10 = (y0 * w + x1) * 4;
  const i01 = (y1 * w + x0) * 4;
  const i11 = (y1 * w + x1) * 4;
  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;
  out[0] = buf[i00] * w00 + buf[i10] * w10 + buf[i01] * w01 + buf[i11] * w11;
  out[1] = buf[i00 + 1] * w00 + buf[i10 + 1] * w10 + buf[i01 + 1] * w01 + buf[i11 + 1] * w11;
  out[2] = buf[i00 + 2] * w00 + buf[i10 + 2] * w10 + buf[i01 + 2] * w01 + buf[i11 + 2] * w11;
  out[3] = buf[i00 + 3] * w00 + buf[i10 + 3] * w10 + buf[i01 + 3] * w01 + buf[i11 + 3] * w11;
}

export interface RenderScratch {
  size: number;
  bodyBuf: Float32Array;
  blurTmp: Float32Array;
  blurDst: Float32Array;
  imageData: ImageData | null;
  offscreen: HTMLCanvasElement | null;
}

export function createRenderScratch(): RenderScratch {
  return {
    size: 0,
    bodyBuf: new Float32Array(0),
    blurTmp: new Float32Array(0),
    blurDst: new Float32Array(0),
    imageData: null,
    offscreen: null,
  };
}

export function paintMascotToCanvas(
  ctx: CanvasRenderingContext2D,
  logicalSize: number,
  dpr: number,
  rig: MascotRig,
  darkBackdrop: boolean,
  scratch: RenderScratch,
) {
  // Internal raster resolution scaled sharply for crisp SDF edges & fast animation
  const side = Math.max(96, Math.min(220, Math.round(logicalSize * Math.min(dpr, 2))));
  if (scratch.size !== side) {
    scratch.size = side;
    scratch.bodyBuf = new Float32Array(side * side * 4);
    scratch.blurTmp = new Float32Array(side * side * 4);
    scratch.blurDst = new Float32Array(side * side * 4);
    const off = document.createElement('canvas');
    off.width = side;
    off.height = side;
    scratch.offscreen = off;
    scratch.imageData = off.getContext('2d')!.createImageData(side, side);
  }

  const now = rig.drawn();
  const onGlass = faceOnGlass(rig.wanted.kind);
  const unit = (side * 0.5) / REACH;
  const midX = side * 0.5;
  const midY = side * 0.5;
  const stretch = Math.max(-0.16, Math.min(0.16, (Math.abs(rig.pose[BODY].speed) - Math.abs(rig.pose[BODY + 1].speed)) * 0.05));
  const lift = rig.lift.value * 0.5;
  const lean = rig.lean.value * 0.35;
  const cosL = Math.cos(lean);
  const sinL = Math.sin(lean);
  const scaleX = Math.max(0.01, 1 - rig.squash.value * 0.5);
  const scaleY = Math.max(0.01, 1 + rig.squash.value * 0.5);
  const pixel = 1.0 / unit;

  const bx = now[BODY];
  const by = now[BODY + 1];
  const bw = now[BODY + 2] * (1 + stretch);
  const bh = now[BODY + 3] * (1 - stretch);
  const bFacing = now[BODY + FACING];
  const bCut = now[BODY + CUT];
  const bRound = now[BODY + 6];

  const gx = now[GLASS];
  const gy = now[GLASS + 1];
  const gw = now[GLASS + 2];
  const gh = now[GLASS + 3];
  const gFacing = now[GLASS + FACING];
  const gCut = now[GLASS + CUT];
  const gRound = now[GLASS + 6];

  const ex = now[EYES];
  const ey = now[EYES + 1];
  const eSep = now[EYES + 2];
  const eH = now[EYES + 3];
  const lx = now[EYES + 4] + rig.look[0].value;
  const ly = now[EYES + 5] + rig.look[1].value;
  const lids = rig.lids();

  const [cStart, cMid, cEnd] = rig.colors;
  // Zendia night ink (#1a1b26)
  const inkR = 0x1a / 255;
  const inkG = 0x1b / 255;
  const inkB = 0x26 / 255;

  // Ambient backdrop color behind the transparent canvas (matches surrounding surface so frost blends organically)
  const bgR = darkBackdrop ? 0.14 : 0.96;
  const bgG = darkBackdrop ? 0.15 : 0.95;
  const bgB = darkBackdrop ? 0.21 : 0.97;

  const bodyBuf = scratch.bodyBuf;

  const placeX = (ax: number, ay: number) => {
    const px = (ax - midX) / unit;
    const py = (ay - midY) / unit - lift - GROUND;
    return (cosL * px + sinL * py) / scaleX;
  };
  const placeY = (ax: number, ay: number) => {
    const px = (ax - midX) / unit;
    const py = (ay - midY) / unit - lift - GROUND;
    return (cosL * py - sinL * px) / scaleY + GROUND;
  };

  // Pass 1: Render Body + Eyes (if !onGlass) + Soft Glass Drop Shadow into bodyBuf
  const bodyMaxDim = Math.max(bw, bh) * 1.7;
  for (let y = 0; y < side; y++) {
    const ay = y + 0.5;
    for (let x = 0; x < side; x++) {
      const ax = x + 0.5;
      const px = placeX(ax, ay);
      const py = placeY(ax, ay);

      const dBody = shapeSdf(px, py, bx, by, bw, bh, bFacing, bCut, bRound);
      const bodyAlpha = cover(dBody, pixel);

      let eyeAlpha = 0;
      if (!onGlass && bodyAlpha > 0.001) {
        eyeAlpha = cover(eyeSdf(px, py, ex, ey, eSep, eH, lx, ly, lids), pixel);
      }

      const along = Math.max(0, Math.min(1, ((px - bx) * 0.7071 + (py - by) * 0.7071) / bodyMaxDim + 0.5));
      let cr: number;
      let cg: number;
      let cb: number;
      if (along < 0.5) {
        const t = along * 2;
        cr = cStart[0] + (cMid[0] - cStart[0]) * t;
        cg = cStart[1] + (cMid[1] - cStart[1]) * t;
        cb = cStart[2] + (cMid[2] - cStart[2]) * t;
      } else {
        const t = along * 2 - 1;
        cr = cMid[0] + (cEnd[0] - cMid[0]) * t;
        cg = cMid[1] + (cEnd[1] - cMid[1]) * t;
        cb = cMid[2] + (cEnd[2] - cMid[2]) * t;
      }

      if (eyeAlpha > 0) {
        cr = cr + (inkR - cr) * eyeAlpha;
        cg = cg + (inkG - cg) * eyeAlpha;
        cb = cb + (inkB - cb) * eyeAlpha;
      }

      // Soft cast shadow from the glass piece onto body & ground (mascot.rs:647)
      const dGlassNow = shapeSdf(px, py, gx, gy, gw, gh, gFacing, gCut, gRound);
      const dGlassShad = shapeSdf(px, py - 0.045, gx, gy, gw, gh, gFacing, gCut, gRound);
      const shadow = 0.2 * cover(dGlassShad, 0.13) * (1 - cover(dGlassNow, pixel));

      const outR = cr * bodyAlpha * (1 - shadow);
      const outG = cg * bodyAlpha * (1 - shadow);
      const outB = cb * bodyAlpha * (1 - shadow);
      const outA = bodyAlpha + shadow * (1 - bodyAlpha);

      const idx = (y * side + x) * 4;
      bodyBuf[idx] = outR;
      bodyBuf[idx + 1] = outG;
      bodyBuf[idx + 2] = outB;
      bodyBuf[idx + 3] = outA;
    }
  }

  // Pass 2: Frost blur of the backdrop (body composited over ambient surface so refractions stay luminous)
  const frostSrc = scratch.blurTmp;
  for (let i = 0; i < side * side * 4; i += 4) {
    const a = bodyBuf[i + 3];
    const invA = 1 - a;
    frostSrc[i] = bodyBuf[i] + bgR * invA;
    frostSrc[i + 1] = bodyBuf[i + 1] + bgG * invA;
    frostSrc[i + 2] = bodyBuf[i + 2] + bgB * invA;
    frostSrc[i + 3] = 1;
  }
  const blurRadius = Math.max(1.5, side * 0.022);
  // Two-pass box blur approximates Gaussian frost smoothly
  blurRgba(frostSrc, side, side, blurRadius, scratch.blurDst, frostSrc);
  blurRgba(frostSrc, side, side, blurRadius, scratch.blurDst, scratch.blurDst);
  const frosted = scratch.blurDst;

  // Pass 3: Field Liquid Glass optics (field_glass.rs) + Drop's eyes on top of glass
  const halved = gCut < WHOLE / 2 ? 0.55 : 1.0;
  const depth = Math.min(gw, gh) * halved * 0.6 * unit;
  const bend = depth * 0.6;
  const split = 0.12;
  const saturate = 1.9;
  const rim = 0.28 * 1.6;
  // Light glass washed with end mode color (mascot.rs:688)
  const tintR = cEnd[0] + (1 - cEnd[0]) * 0.34;
  const tintG = cEnd[1] + (1 - cEnd[1]) * 0.34;
  const tintB = cEnd[2] + (1 - cEnd[2]) * 0.34;
  const tintA = darkBackdrop ? 0.56 : 0.45;

  const pixels = scratch.imageData!.data;
  const sR: [number, number, number, number] = [0, 0, 0, 0];
  const sG: [number, number, number, number] = [0, 0, 0, 0];
  const sB: [number, number, number, number] = [0, 0, 0, 0];

  const glassFieldPx = (ax: number, ay: number) =>
    shapeSdf(placeX(ax, ay), placeY(ax, ay), gx, gy, gw, gh, gFacing, gCut, gRound) * unit;

  for (let y = 0; y < side; y++) {
    const ay = y + 0.5;
    for (let x = 0; x < side; x++) {
      const ax = x + 0.5;
      const idx = (y * side + x) * 4;

      let r = bodyBuf[idx];
      let g = bodyBuf[idx + 1];
      let b = bodyBuf[idx + 2];
      let a = bodyBuf[idx + 3];

      const d = glassFieldPx(ax, ay);
      const gCover = Math.max(0, Math.min(1, 0.5 - d));
      // Subtle edge ring just outside the glass so Drop & light glass read crisply on pure white pages
      const outerRing = (darkBackdrop ? 0.14 : 0.085) * Math.max(0, Math.min(1, 1 - Math.abs(d - 1.0) / 1.4));

      if (gCover > 0.001) {
        // Gradient normal along SDF
        const e = 0.75;
        let nx = glassFieldPx(ax + e, ay) - glassFieldPx(ax - e, ay);
        let ny = glassFieldPx(ax, ay + e) - glassFieldPx(ax, ay - e);
        const nLen = Math.max(Math.hypot(nx, ny), 1e-4);
        nx /= nLen;
        ny /= nLen;

        // Apple-style bevel refraction curve (field_glass.rs:48)
        const bxNorm = Math.max(0, Math.min(1, -d / Math.max(depth, 0.001)));
        const pull = bend * (1 - Math.sqrt((2 - bxNorm) * bxNorm));
        const atX = ax - nx * pull;
        const atY = ay - ny * pull;
        const apX = nx * pull * split;
        const apY = ny * pull * split;

        sampleBilinear(frosted, side, side, atX + apX, atY + apY, sR);
        sampleBilinear(frosted, side, side, atX, atY, sG);
        sampleBilinear(frosted, side, side, atX - apX, atY - apY, sB);

        let gr = sR[0];
        let gg = sG[1];
        let gb = sB[2];

        // Saturation boost
        const grey = gr * 0.2126 + gg * 0.7152 + gb * 0.0722;
        gr = Math.max(0, Math.min(1, grey + (gr - grey) * saturate));
        gg = Math.max(0, Math.min(1, grey + (gg - grey) * saturate));
        gb = Math.max(0, Math.min(1, grey + (gb - grey) * saturate));

        // Mode-end pastel glass wash
        gr = gr + (tintR - gr) * tintA;
        gg = gg + (tintG - gg) * tintA;
        gb = gb + (tintB - gb) * tintA;

        // Soft top-left key + bottom-right fill internal bevel glow
        const glow = Math.max(0, Math.min(1, 1 + d / Math.max(depth * 0.6, 1.5)));
        const key = Math.max(0, Math.min(1, nx * -0.7071 + ny * -0.7071));
        const fill = Math.max(0, Math.min(1, nx * 0.7071 + ny * 0.7071));
        const lit = Math.max(0, Math.min(1, rim * (0.34 + 0.66 * Math.max(key, 0.6 * fill)) * (0.56 * glow * glow)));

        gr = gr + (1 - gr) * lit;
        gg = gg + (1 - gg) * lit;
        gb = gb + (1 - gb) * lit;

        // Source-over glass (premultiplied) onto body
        const invG = 1 - gCover;
        r = gr * gCover + r * invG;
        g = gg * gCover + g * invG;
        b = gb * gCover + b * invG;
        a = gCover + a * invG;
      } else if (outerRing > 0.001) {
        r *= 1 - outerRing;
        g *= 1 - outerRing;
        b *= 1 - outerRing;
        a = a + outerRing * (1 - a);
      }

      // Drop draws its eyes on TOP of the glass (face_on_glass = true)
      if (onGlass) {
        const px = placeX(ax, ay);
        const py = placeY(ax, ay);
        const eyeA = cover(eyeSdf(px, py, ex, ey, eSep, eH, lx, ly, lids), pixel);
        if (eyeA > 0.001) {
          const invE = 1 - eyeA;
          r = inkR * eyeA + r * invE;
          g = inkG * eyeA + g * invE;
          b = inkB * eyeA + b * invE;
          a = eyeA + a * invE;
        }
      }

      // Un-premultiply for ImageData
      if (a > 0.001) {
        const inv = 255 / a;
        pixels[idx] = Math.max(0, Math.min(255, Math.round(r * inv)));
        pixels[idx + 1] = Math.max(0, Math.min(255, Math.round(g * inv)));
        pixels[idx + 2] = Math.max(0, Math.min(255, Math.round(b * inv)));
        pixels[idx + 3] = Math.max(0, Math.min(255, Math.round(a * 255)));
      } else {
        pixels[idx] = 0;
        pixels[idx + 1] = 0;
        pixels[idx + 2] = 0;
        pixels[idx + 3] = 0;
      }
    }
  }

  const offCtx = scratch.offscreen!.getContext('2d')!;
  offCtx.putImageData(scratch.imageData!, 0, 0);

  // Composite onto crisp HiDPI display canvas + draw exact vector mode letter from mascot_data.rs
  const fullPx = logicalSize * dpr;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, fullPx, fullPx);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(scratch.offscreen!, 0, 0, fullPx, fullPx);

  const letterScaleVal = Math.max(0, rig.letter.value);
  if (!rig.wanted.portrait && letterScaleVal >= 0.02) {
    const uOut = (fullPx * 0.5) / REACH;
    const mxOut = fullPx * 0.5;
    const myOut = fullPx * 0.5;

    let lxPos: number;
    let lyPos: number;
    if (onGlass) {
      lxPos = now[BODY];
      lyPos = now[BODY + 1];
    } else {
      const into = now[GLASS + 2] * 0.5;
      const facing = now[GLASS + FACING];
      lxPos = now[GLASS] - Math.cos(facing) * into;
      lyPos = now[GLASS + 1] - Math.sin(facing) * into;
    }

    const spec = MODE_LETTERS[rig.lettered];
    ctx.translate(mxOut, myOut + (lift + GROUND) * uOut);
    ctx.rotate(lean);
    ctx.scale(scaleX * uOut, scaleY * uOut);
    ctx.translate(lxPos, lyPos - GROUND);
    ctx.rotate((spec.leanDeg * PI) / 180);
    ctx.scale(LETTER_SCALE * letterScaleVal, LETTER_SCALE * letterScaleVal);

    ctx.beginPath();
    for (const poly of spec.polygons) {
      if (poly.length === 0) continue;
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
    }
    ctx.fillStyle = '#1a1b26';
    ctx.fill('evenodd');
  }
  ctx.restore();
}

export const MASCOT_VIEW_RATIO = REACH / VIEW;
