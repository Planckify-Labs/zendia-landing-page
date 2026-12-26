// Real GPU WebGL2 port of Zendia's Liquid Glass shaders:
// - Zendia/UI/Freya/src/ui/onboarding/stage/glass.rs (smooth-min metaball merging, 3-level under/haze/frost
//   backdrop, clear-to-frosted morph, Apple curved bevel refraction, top-left key & bottom-right fill rim,
//   darkened outer edge ring, top-edge sheen, pointer touch light)
// - Zendia/UI/Freya/src/ui/liquid_glass/optics.rs (7-tap spectral chromatic RGB dispersion across curved bevel)
// - Zendia/UI/Freya/src/ui/liquid_glass/bowl.rs (Zendia's rounded half-disc logo bowl morphing into a drop)

export const FULLSCREEN_VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

// Separable 9-tap Gaussian blur pass used to pre-bake Zendia's `haze` and `frost` backdrop mip layers
export const BLUR_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uDir;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec4 acc = texture(uTex, vUv) * 0.22702703;
  acc += texture(uTex, clamp(vUv + uDir * 1.38461538, 0.001, 0.999)) * 0.31621622;
  acc += texture(uTex, clamp(vUv - uDir * 1.38461538, 0.001, 0.999)) * 0.31621622;
  acc += texture(uTex, clamp(vUv + uDir * 3.23076923, 0.001, 0.999)) * 0.07027027;
  acc += texture(uTex, clamp(vUv - uDir * 3.23076923, 0.001, 0.999)) * 0.07027027;
  fragColor = acc;
}
`;

// Full Zendia Liquid Glass Fragment Shader (stage/glass.rs + optics.rs 7-tap dispersion + bowl.rs)
// Supports up to 8 rounded boxes (smooth-min merged) plus 1 optional Logo Bowl SDF!
export const LIQUID_GLASS_FRAG = `#version 300 es
precision highp float;

uniform sampler2D uUnderDay;
uniform sampler2D uHazeDay;
uniform sampler2D uFrostDay;
uniform sampler2D uUnderNight;
uniform sampler2D uHazeNight;
uniform sampler2D uFrostNight;

uniform vec2 uRes;          // canvas physical pixel resolution
uniform float uDpr;
uniform float uNightMix;    // 0 = dawn painting, 1 = night painting
uniform float uHueShift;    // atmosphere hue rotation in radians (Lagoon / Meadow)
uniform vec2 uImgAspect;    // (imgWidth / imgHeight, coverYAnchor 0..1)
uniform float uParallaxY;   // subtle scroll parallax shift in px

uniform int uCount;
uniform vec4 uBoxes[8];     // (cx, cy, hw, hh) in px from top-left
uniform vec4 uAbout[8];     // (radius, life, glassy 0..1, 0)

// Optional Logo Bowl SDF (bowl.rs) that can merge with the other glass drops!
uniform vec4 uBowl;         // (cx, cy, radiusPx, life)
uniform vec2 uBowlAxis;     // unit down axis
uniform float uBowlRounded; // 0 = half-disc logo bowl, 1 = full drop
uniform float uBowlGlassy;  // 0..1 clarity

uniform float uMerge;       // smooth-min merge distance in px
uniform float uBevel;       // max bevel width in logical px
uniform float uReach;       // bend multiplier (refraction strength)
uniform float uSplit;       // chromatic dispersion split factor
uniform float uSaturation;
uniform float uRim;
uniform float uShade;
uniform float uFall;
uniform vec4 uTint;
uniform vec4 uTouch;        // (x, y, radiusPx, strength)
uniform vec4 uRipple;       // (cx, cy, radiusPx, strength)
uniform float uDrawBg;      // 1 = draw backdrop painting too, 0 = glass only

in vec2 vUv;
out vec4 fragColor;

float sdRoundBox(vec2 p, vec4 b, float r) {
  vec2 q = abs(p - b.xy) - b.zw + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Exact half_disc SDF from Zendia/UI/Freya/src/ui/liquid_glass/bowl.rs
float sdHalfDisc(vec2 p, float r, float h) {
  float w = sqrt(max(r * r - h * h, 0.0));
  p.x = abs(p.x);
  float s = max((h - r) * p.x * p.x + w * w * (h + r - 2.0 * p.y), h * p.x - w * p.y);
  return s < 0.0 ? length(p) - r : (p.x < w ? h - p.y : length(p - vec2(w, h)));
}

float sdBowl(vec2 p) {
  if (uBowl.w <= 0.002) return 1e5;
  vec2 d = p - uBowl.xy;
  vec2 q = vec2(dot(d, vec2(uBowlAxis.y, -uBowlAxis.x)), dot(d, uBowlAxis));
  float r = uBowl.z;
  float corner = r * (42.0 / 276.0);
  float halfD = sdHalfDisc(q, r - corner, corner) - corner;
  float discD = length(q) - r;
  return mix(halfD, discD, uBowlRounded);
}

// Smooth-min metaball field (stage/glass.rs:180)
float field(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    if (uAbout[i].y <= 0.002) continue;
    float b = sdRoundBox(p, uBoxes[i], uAbout[i].x);
    float h = uMerge > 0.0 ? max(uMerge - abs(d - b), 0.0) / uMerge : 0.0;
    d = min(d, b) - h * h * uMerge * 0.25;
  }
  if (uBowl.w > 0.002) {
    float b = sdBowl(p);
    float h = uMerge > 0.0 ? max(uMerge - abs(d - b), 0.0) / uMerge : 0.0;
    d = min(d, b) - h * h * uMerge * 0.25;
  }
  return d;
}

vec3 nearestMeta(vec2 p) {
  float best = 1e5;
  vec3 meta = vec3(24.0, 0.0, 0.5);
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    if (uAbout[i].y <= 0.002) continue;
    float b = sdRoundBox(p, uBoxes[i], uAbout[i].x);
    if (b < best) {
      best = b;
      meta = vec3(min(uBoxes[i].z, uBoxes[i].w), uAbout[i].y, uAbout[i].z);
    }
  }
  if (uBowl.w > 0.002) {
    float b = sdBowl(p);
    if (b < best) {
      meta = vec3(uBowl.z * 0.85, uBowl.w, uBowlGlassy);
    }
  }
  return meta;
}

// Hue rotation matching Lagoon / Meadow day atmospheres
vec3 hueRotate(vec3 col, float angle) {
  if (abs(angle) < 0.001) return col;
  const vec3 k = vec3(0.57735);
  float c = cos(angle);
  return col * c + cross(k, col) * sin(angle) + k * dot(k, col) * (1.0 - c);
}

// Map screen px (origin top-left) to cover-fitted artwork UV
vec2 pxToImgUv(vec2 px) {
  vec2 norm = vec2(px.x / uRes.x, (px.y + uParallaxY) / uRes.y);
  float viewAspect = uRes.x / max(uRes.y, 1.0);
  float imgAspect = uImgAspect.x;
  vec2 uv = norm;
  if (viewAspect > imgAspect) {
    float scale = imgAspect / viewAspect;
    uv.y = (norm.y - uImgAspect.y) * scale + uImgAspect.y;
  } else {
    float scale = viewAspect / imgAspect;
    uv.x = (norm.x - 0.5) * scale + 0.5;
  }
  return clamp(uv, 0.002, 0.998);
}

vec3 sampleLevel(vec2 px, float fog) {
  vec2 uv = pxToImgUv(px);
  vec3 day;
  if (fog >= 0.99) {
    day = texture(uFrostDay, uv).rgb;
  } else if (fog > 0.45) {
    day = mix(texture(uHazeDay, uv).rgb, texture(uFrostDay, uv).rgb, (fog - 0.45) / 0.55);
  } else if (fog > 0.0) {
    day = mix(texture(uUnderDay, uv).rgb, texture(uHazeDay, uv).rgb, fog / 0.45);
  } else {
    day = texture(uUnderDay, uv).rgb;
  }
  day = clamp(hueRotate(day, uHueShift), 0.0, 1.0);

  if (uNightMix <= 0.001) return day;

  vec3 night;
  if (fog >= 0.99) {
    night = texture(uFrostNight, uv).rgb;
  } else if (fog > 0.45) {
    night = mix(texture(uHazeNight, uv).rgb, texture(uFrostNight, uv).rgb, (fog - 0.45) / 0.55);
  } else if (fog > 0.0) {
    night = mix(texture(uUnderNight, uv).rgb, texture(uHazeNight, uv).rgb, fog / 0.45);
  } else {
    night = texture(uUnderNight, uv).rgb;
  }
  return mix(day, night, uNightMix);
}

void main() {
  // Screen coordinate in physical px, y-down (top-left origin)
  vec2 p = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);

  // Subtle concentric refraction ripple on click
  vec2 bgSamplePos = p;
  if (uRipple.w > 0.001) {
    vec2 rd = p - uRipple.xy;
    float dist = length(rd);
    float ringDist = abs(dist - uRipple.z);
    float band = exp(-(ringDist * ringDist) / (1600.0 * uDpr * uDpr));
    vec2 dir = dist > 0.5 ? rd / dist : vec2(0.0);
    bgSamplePos -= dir * band * 12.0 * uDpr * uRipple.w;
  }

  vec3 bgCol = uDrawBg > 0.5 ? sampleLevel(bgSamplePos, 0.0) : vec3(0.0);

  vec3 piece = nearestMeta(p);
  float life = piece.y;
  float glassy = piece.z;

  float d = field(p);
  float lower = field(p - vec2(0.0, 10.0 * uDpr));
  float shadow = uFall * life * (1.0 - smoothstep(-20.0 * uDpr, 28.0 * uDpr, lower));
  float ring = max(uShade, 0.2 * glassy) * life * clamp(1.0 - abs(d - uDpr) / (1.5 * uDpr), 0.0, 1.0);
  float cover = clamp(0.5 - d, 0.0, 1.0) * life;
  float dark = 1.0 - (1.0 - shadow) * (1.0 - ring);

  if (cover <= 0.001) {
    if (uDrawBg > 0.5) {
      fragColor = vec4(bgCol * (1.0 - dark), 1.0);
    } else {
      fragColor = vec4(0.0, 0.0, 0.0, dark);
    }
    return;
  }

  float depth = max(min(piece.x * 0.62, uBevel * uDpr), 1.0);
  float bend = depth * uReach;
  vec2 at = bgSamplePos;
  vec2 spread = vec2(0.0);
  vec2 n = vec2(0.0, -1.0);

  if (d > -max(depth, 2.0 * uDpr) - 1.5) {
    float e = 0.85 * uDpr;
    n = vec2(
      field(p + vec2(e, 0.0)) - field(p - vec2(e, 0.0)),
      field(p + vec2(0.0, e)) - field(p - vec2(0.0, e))
    );
    n /= max(length(n), 1e-4);
    // Exact Apple/Zendia circular bevel refraction curve (optics.rs:167, stage/glass.rs:219)
    float x = clamp(-d / depth, 0.0, 1.0);
    float pull = bend * (1.0 - sqrt(max((2.0 - x) * x, 0.0)));
    at = bgSamplePos - n * pull;
    spread = n * pull * uSplit;
  }

  float fog = 1.0 - sqrt(clamp(glassy, 0.0, 1.0));
  vec3 c;
  // Exact 7-tap spectral chromatic dispersion from Zendia/UI/Freya/src/ui/liquid_glass/optics.rs:175-189
  if (dot(spread, spread) < 0.08) {
    c = sampleLevel(at, fog);
  } else {
    vec3 a = sampleLevel(at + spread, fog);
    vec3 b = sampleLevel(at + spread * 0.6667, fog);
    vec3 c1 = sampleLevel(at + spread * 0.3333, fog);
    vec3 d0 = sampleLevel(at, fog);
    vec3 e1 = sampleLevel(at - spread * 0.3333, fog);
    vec3 f = sampleLevel(at - spread * 0.6667, fog);
    vec3 g = sampleLevel(at - spread, fog);
    c = vec3(
      (a.r + b.r * 0.6667 + c1.r * 0.3333) * 0.5,
      (b.g * 0.3333 + c1.g * 0.6667 + d0.g + e1.g * 0.6667 + f.g * 0.3333) / 3.0,
      (e1.b * 0.3333 + f.b * 0.6667 + g.b) * 0.5
    );
  }

  // Optical saturation boost
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = clamp(mix(vec3(grey), c, uSaturation), 0.0, 1.0);

  // Coat tint weakens gracefully as glass becomes crystal-clear (stage/glass.rs:228)
  float coatAlpha = uTint.a * (1.0 - 0.78 * glassy);
  c = mix(c, uTint.rgb, coatAlpha);

  // Top-left key specular + bottom-right counter-fill bevel rim (optics.rs:197, stage/glass.rs:237)
  float line = clamp(1.0 + d / (1.55 * uDpr), 0.0, 1.0);
  float glow = clamp(1.0 + d / max(depth * 0.58, 1.5), 0.0, 1.0);
  float key = clamp(dot(n, vec2(-0.7071, -0.7071)), 0.0, 1.0);
  float fill = clamp(dot(n, vec2(0.7071, 0.7071)), 0.0, 1.0);
  float lit = clamp(uRim * (0.3 + 0.7 * max(key, 0.6 * fill)) * max(line * line, 0.48 * glow * glow), 0.0, 1.0);
  c = mix(c, vec3(1.0), lit);

  // Pointer press/hover internal light spread (stage/glass.rs:241)
  if (uTouch.w > 0.001) {
    vec2 off = p - uTouch.xy;
    float rSq = max(uTouch.z * uTouch.z, 1.0);
    c = mix(c, vec3(1.0), 0.24 * uTouch.w * exp(-dot(off, off) / rSq));
  }

  if (uDrawBg > 0.5) {
    vec3 outCol = mix(bgCol * (1.0 - dark), c, cover);
    fragColor = vec4(outCol, 1.0);
  } else {
    float outA = cover + (1.0 - cover) * dark;
    vec3 outCol = cover > 0.001 ? c : vec3(0.0);
    fragColor = vec4(outCol * cover, outA);
  }
}
`;

export function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('Liquid Glass shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function createProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Liquid Glass link error:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export interface MipTriplet {
  under: WebGLTexture;
  haze: WebGLTexture;
  frost: WebGLTexture;
  aspect: number;
}

function makeTex(gl: WebGL2RenderingContext, w: number, h: number): WebGLTexture {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return t;
}

export interface LiveMip extends MipTriplet {
  update: (src: TexImageSource) => void;
  dispose: () => void;
}

// Zendia's `under` (sharp), `haze` (1/2 res soft blur) and `frost` (1/4 res deep blur) backdrop levels.
// The scratch textures and framebuffer are kept so a playing video can refresh all three every frame.
export function createLiveMip(
  gl: WebGL2RenderingContext,
  blurProg: WebGLProgram,
  w: number,
  h: number,
): LiveMip {
  const under = makeTex(gl, w, h);
  const w2 = Math.max(64, Math.round(w / 2));
  const h2 = Math.max(64, Math.round(h / 2));
  const w4 = Math.max(48, Math.round(w / 4));
  const h4 = Math.max(48, Math.round(h / 4));

  const tmpHaze = makeTex(gl, w2, h2);
  const haze = makeTex(gl, w2, h2);
  const tmpFrost = makeTex(gl, w4, h4);
  const frost = makeTex(gl, w4, h4);
  const fbo = gl.createFramebuffer()!;
  const uTex = gl.getUniformLocation(blurProg, 'uTex');
  const uDir = gl.getUniformLocation(blurProg, 'uDir');

  const blurPass = (src: WebGLTexture, dst: WebGLTexture, dw: number, dh: number, dx: number, dy: number) => {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0);
    gl.viewport(0, 0, dw, dh);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform2f(uDir, dx / dw, dy / dh);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const update = (src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, under);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.useProgram(blurProg);
    gl.uniform1i(uTex, 0);

    blurPass(under, tmpHaze, w2, h2, 2.2, 0);
    blurPass(tmpHaze, haze, w2, h2, 0, 2.2);
    blurPass(haze, tmpFrost, w4, h4, 3.0, 0);
    blurPass(tmpFrost, frost, w4, h4, 0, 3.0);
    blurPass(frost, tmpFrost, w4, h4, 4.2, 0);
    blurPass(tmpFrost, frost, w4, h4, 0, 4.2);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const dispose = () => {
    [under, haze, frost, tmpHaze, tmpFrost].forEach((t) => gl.deleteTexture(t));
    gl.deleteFramebuffer(fbo);
  };

  return { under, haze, frost, aspect: w / h, update, dispose };
}

export function buildMipTriplet(
  gl: WebGL2RenderingContext,
  blurProg: WebGLProgram,
  img: HTMLImageElement,
): LiveMip {
  const mip = createLiveMip(gl, blurProg, img.naturalWidth || 1344, img.naturalHeight || 756);
  mip.update(img);
  return mip;
}
