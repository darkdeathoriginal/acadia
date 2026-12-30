// Time helpers. The film is a pure function of t, so nothing here keeps state.
export const W = 1920;
export const H = 1080;
export const DURATION = 50;
export const FPS = 60;

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const mixObj = (a, b, p) =>
  Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], p)]));

export const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
export const expoIn = (x) => (x <= 0 ? 0 : 2 ** (10 * x - 10));
export const cubicOut = (x) => 1 - (1 - x) ** 3;
export const cubicIn = (x) => x ** 3;
export const inOut = (x) =>
  x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2;
export const smooth = (x) => x * x * (3 - 2 * x);
export const linear = (x) => x;
/** Overshoots a little and settles, like the app's peaks. */
export const back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

/** 0 before a, 1 after b, eased in between. */
export const ramp = (t, a, b, ease = cubicOut) => ease(clamp((t - a) / (b - a)));

/** In over [a, a+d], out over [b-e, b]. */
export const window01 = (t, a, b, d = 0.4, e = 0.3) =>
  ramp(t, a, a + d) * (1 - ramp(t, b - e, b, cubicIn));

/** Follows [time, value] keys, easing each step over `d` seconds. */
export function steps(t, keys, d = 0.35, ease = cubicOut) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    v = lerp(v, keys[i][1], ramp(t, keys[i][0], keys[i][0] + d, ease));
  }
  return v;
}

/** 1 at `at`, falling away: for pulses and taps. */
export const hit = (t, at, d = 0.5) =>
  t < at ? 0 : (1 - clamp((t - at) / d)) ** 2;

export const rand = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
