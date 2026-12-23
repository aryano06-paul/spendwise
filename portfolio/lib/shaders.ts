export const vert = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0., 1.); }
`;

const noise = /* glsl */ `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y) * 2. - 1.;
}
`;

/* Field simulation. Positions are in units of the screen's long side. */
export const simFrag = /* glsl */ `
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uTexel, uSpan;     // 1/size, screen size over its long side
uniform float uDt, uTime;
uniform vec4 uSeg[4];           // from.xy, to.xy
uniform vec2 uRad[4];           // radius at each end, 0 = unused
${noise}
void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 p = uv * uSpan;
  // A slow current, so the trail curls like oil.
  vec2 flow = vec2(noise(p * 5. + uTime * .15), noise(p * 5. + 40. - uTime * .13));
  vec2 q = uv - flow * uDt * .028 / uSpan;
  float c = texture2D(uPrev, q).r;
  float n = texture2D(uPrev, q + vec2(uTexel.x, 0)).r + texture2D(uPrev, q - vec2(uTexel.x, 0)).r
          + texture2D(uPrev, q + vec2(0, uTexel.y)).r + texture2D(uPrev, q - vec2(0, uTexel.y)).r;
  float f = mix(c, n * .25, clamp(uDt * 12., 0., .6));
  f = max(0., f * exp(-uDt * .8) - uDt * .05);
  for (int i = 0; i < 4; i++) {
    vec2 a = uSeg[i].xy, ab = uSeg[i].zw - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-8), 0., 1.);
    float r = mix(uRad[i].x, uRad[i].y, t);
    if (r > 0.) {
      float d = length(p - a - ab * t) / r;
      f = max(f, 1. - smoothstep(0., 1., d));
    }
  }
  gl_FragColor = vec4(f, 0., 0., 1.);
}
`;

export const displayFrag = /* glsl */ `
precision highp float;
uniform sampler2D uField;
uniform vec2 uRes, uSpan, uSimSize; // drawing buffer px, span, sim px
uniform float uTime, uQ, uDpr;
uniform vec3 uInk, uEmber, uIce;
${noise}
const float T = .34;

// Bicubic B-spline from four bilinear taps: hides the low-res buffer.
float field(vec2 uv) {
  vec2 st = uv * uSimSize - .5;
  vec2 i = floor(st), f = st - i;
  vec2 w0 = (1. - f) * (1. - f) * (1. - f) / 6.;
  vec2 w1 = (4. - 6. * f * f + 3. * f * f * f) / 6.;
  vec2 w3 = f * f * f / 6.;
  vec2 w2 = 1. - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (i + w1 / g0 - .5) / uSimSize, b = (i + w3 / g1 + 1.5) / uSimSize;
  return g0.y * (g0.x * texture2D(uField, a).r + g1.x * texture2D(uField, vec2(b.x, a.y)).r)
       + g1.y * (g0.x * texture2D(uField, vec2(a.x, b.y)).r + g1.x * texture2D(uField, b).r);
}
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float bayer8(vec2 a) { return bayer2(a * .25) * .0625 + bayer2(a * .5) * .25 + bayer2(a); }

void main() {
  vec2 px = gl_FragCoord.xy;
  // Cells jump 1, 2, 4 ... 12 CSS px as uQ rises.
  float cell = uQ <= 0. ? 1. : max(1., min(12., exp2(ceil(uQ * 4.))) * uDpr);
  vec2 id = floor(px / cell);
  vec2 sp = uQ <= 0. ? px : (id + .5) * cell;
  vec2 uv = sp / uRes;
  vec2 p = uv * uSpan;

  // Thick, slow edge: two octaves.
  vec2 warp = vec2(noise(p * 7. + uTime * .22), noise(p * 7. + 19. - uTime * .19)) * .016
            + vec2(noise(p * 19. - uTime * .3), noise(p * 19. + 7. + uTime * .27)) * .0045;
  uv += warp / uSpan;

  float longPx = max(uRes.x, uRes.y);
  vec2 e = 2.5 / uSimSize;
  float f = field(uv);
  vec2 g = vec2(field(uv + vec2(e.x, 0)) - field(uv - vec2(e.x, 0)),
                field(uv + vec2(0, e.y)) - field(uv - vec2(0, e.y))) / (2. * e) * uSpan.yx / (uSpan.x * uSpan.y);
  float gl = max(length(g), 1.2);               // field per long side
  float d = (f - T) / gl * longPx / uDpr;       // signed CSS px, inside > 0
  vec2 n = g / max(length(g), 1e-4);            // points inward
  float side = dot(-n, normalize(vec2(.75, .66)));
  vec3 hue = mix(uEmber, uIce, smoothstep(-.4, .4, side)) * mix(.3, 1., smoothstep(0., .55, abs(side)));

  // Full precision
  float body = smoothstep(-1., 1., d);
  vec3 dc = vec3(d + 1.3, d, d - 1.3);          // chromatic offset
  vec3 rim = exp(-dc * dc / 5.) + exp(-max(dc, 0.) / 13.) * step(0., d) * .22;
  vec3 N = normalize(vec3(-g * .16, 1.));
  float sheen = pow(max(dot(N, normalize(vec3(-.35, .6, .75))), 0.), 14.) * .13 * smoothstep(2., 40., d);
  vec3 smoothCol = uInk * body + (vec3(sheen) + hue * rim * smoothstep(-6., 0., d));
  float smoothA = max(body, .6 * max(rim.r, max(rim.g, rim.b)) * smoothstep(-6., 0., d));

  if (uQ <= 0.) { gl_FragColor = vec4(smoothCol, smoothA); return; }

  // Quantized: 8 tones, 8x8 Bayer, one value per cell
  float th = bayer8(id);
  float heat = exp(-abs(d) / (d > 0. ? 34. : 15.));
  float tone = clamp(floor(heat * 7. + th) / 7., 0., 1.);
  vec3 hot = mix(uEmber, uIce, smoothstep(-.55, .55, side + (th - .5) * .5));
  vec2 inCell = fract(px / cell);
  float gap = cell > 6. * uDpr ? step(1. * uDpr / cell, inCell.x) * step(1. * uDpr / cell, inCell.y) : 1.;
  vec3 qCol = uInk + hot * tone * gap;
  float flip = step(th, uQ * 1.02 - .01);
  gl_FragColor = mix(vec4(smoothCol, smoothA), vec4(qCol, 1.), flip);
}
`;
