// Lightweight smooth scroll (wheel lerp with inertia, Lenis-style) + eased jump used by the
// rail scrollbar and the keyboard. No dependencies; it never transforms the page — it only
// writes window.scrollTo(), so sticky/fixed layers, IntersectionObserver and design mode keep
// working on real scroll coordinates. Only wheel input with a fine pointer is hijacked;
// touch, keyboard, trackpads without hover and reduced-motion stay native.

const WHEEL_TAU = 160; // ms — time constant of the wheel lerp (Lenis' default lerp 0.1 ≈ 160 ms)
const STOP_EPS = 0.35; // px — close enough to the target to snap

// True when requestAnimationFrame is throttled (Safari in macOS Low Power Mode paints rAF at
// ~30 fps while native compositor scrolling stays at 60 Hz). SiteEffects then stops hijacking
// the wheel and lets the browser scroll natively — a 30 fps JS lerp always looks choppy.
let lowFrameRate = false;
export function setLowFrameRate(v: boolean) {
  lowFrameRate = v;
}
export function isLowFrameRate() {
  return lowFrameRate;
}

export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

type Jump = { from: number; to: number; start: number; dur: number };

const state = {
  current: 0,
  goal: 0,
  last: 0,
  lastApplied: -1,
  lastWriteAt: -1e9,
  raf: 0,
  wheel: false,
  jump: null as Jump | null,
};

export function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

export function clampScroll(y: number) {
  return Math.max(0, Math.min(maxScroll(), y));
}

/** Where the smooth scroller is heading right now (falls back to the real scroll position). */
export function scrollGoal() {
  if (state.jump) return state.jump.to;
  if (state.wheel) return state.goal;
  return window.scrollY;
}

function write(y: number) {
  state.lastApplied = y;
  state.lastWriteAt = performance.now();
  window.scrollTo(0, y);
}

function tick(now: number) {
  state.raf = 0;
  const dt = Math.min(64, Math.max(1, now - state.last));
  state.last = now;

  const jump = state.jump;
  if (jump) {
    const p = Math.min(1, (now - jump.start) / Math.max(1, jump.dur));
    const y = jump.from + (jump.to - jump.from) * easeOutExpo(p);
    state.current = state.goal = y;
    write(y);
    if (p >= 1) {
      state.jump = null;
      return;
    }
    state.raf = requestAnimationFrame(tick);
    return;
  }

  if (!state.wheel) return;

  // NOTE: never compare window.scrollY with the last value we wrote here — Safari reports the
  // scroll offset asynchronously (a frame late), so that check aborted the lerp after one frame and
  // made wheel scrolling stutter in steps. Foreign scrolls (keyboard, anchor, ruler drag) are
  // picked up through `syncScrollFromNative()` from a passive scroll listener instead.
  const k = 1 - Math.exp(-dt / WHEEL_TAU);
  state.current += (state.goal - state.current) * k;
  if (Math.abs(state.goal - state.current) < STOP_EPS) {
    state.current = state.goal;
    write(state.current);
    state.wheel = false;
    return;
  }
  write(state.current);
  state.raf = requestAnimationFrame(tick);
}

/** Feed a wheel delta (px) into the smooth scroller. */
export function smoothWheelBy(dy: number) {
  if (state.jump) {
    state.jump = null;
    state.wheel = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }
  if (!state.wheel) {
    // start from the last position we wrote (window.scrollY can lag a frame behind in Safari)
    const start = state.lastApplied >= 0 ? state.lastApplied : window.scrollY;
    state.current = state.goal = state.lastApplied = start;
    state.last = performance.now();
    state.wheel = true;
  }
  state.goal = clampScroll(state.goal + dy);
  if (!state.raf) state.raf = requestAnimationFrame(tick);
}

/** True while a wheel lerp or a glide is driving the scroll position. */
export function isScrollAnimating() {
  return state.raf !== 0 || state.wheel || state.jump !== null;
}

/** Adopt a scroll position that was changed outside the controller (keyboard, anchor, drag…). */
export function syncScrollFromNative() {
  // Ignore the asynchronous scroll event triggered by our own final write (Safari reports the
  // offset a frame late — adopting it would rewind `lastApplied` and make the next wheel gesture
  // start with a visible jump).
  const y = window.scrollY;
  if (Math.abs(y - state.lastApplied) <= 0.5) return;
  if (performance.now() - state.lastWriteAt < 60) return;
  state.current = state.goal = state.lastApplied = y;
}

/** Stop any wheel lerp / glide in progress (e.g. when the ruler thumb is grabbed). */
export function stopScrollAnimation() {
  state.jump = null;
  state.wheel = false;
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0;
  state.current = state.goal = state.lastApplied = state.lastApplied >= 0 ? state.lastApplied : window.scrollY;
}

/** Animate the page to an absolute Y with easeOutExpo (dur ≤ 0 = instant). */
export function glideTo(y: number, dur = 900) {
  const to = clampScroll(y);
  if (dur <= 0) {
    state.jump = null;
    state.wheel = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    state.current = state.goal = to;
    write(to);
    return;
  }
  state.wheel = false;
  if (state.raf) cancelAnimationFrame(state.raf);
  const now = performance.now();
  const from = state.lastApplied >= 0 ? state.lastApplied : window.scrollY;
  state.jump = { from, to, start: now, dur };
  state.last = now;
  state.lastApplied = from;
  state.raf = requestAnimationFrame(tick);
}
