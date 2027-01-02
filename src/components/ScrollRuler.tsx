"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useLang } from "@/lib/i18n";
import { clampScroll, glideTo, isLowFrameRate, maxScroll, stopScrollAnimation } from "@/lib/scroll";

// A minimal custom scrollbar pinned to the right edge of the viewport on desktop (based on the
// getartcraft.com "ruler", simplified): a quiet 2 %-tick rail with labels every 10 %, and a slim
// violet thumb that behaves like a real scrollbar — its length is proportional to the viewport,
// it glides after the page with a short lerp, and it can be dragged (the page follows 1:1).
// The percentage readout only shows up on hover/focus/drag. Hidden on touch/small screens; in
// reduced motion everything is static and jumps are instant.

const RULER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const TICK_STEP = 2; // a tick every 2 %
const LABEL_STEP = 10; // a major, labelled tick every 10 % (0, 10, … 100)
const PCTS = Array.from({ length: 100 / TICK_STEP + 1 }, (_, i) => i * TICK_STEP);
const MINOR_ALPHA = 0.16;
const MAJOR_ALPHA = 0.36;
const THUMB_MIN = 26; // px
const THUMB_TAU = 95; // ms — how quickly the thumb catches up with the scroll position
const JUMP_MAX_MS = 950;

export default function ScrollRuler() {
  const { lang } = useLang();
  const [on, setOn] = useState(false);
  const reduceRef = useRef(false);
  const draggingRef = useRef(false);
  const pendingRef = useRef<{ y: number } | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  // written by the scroll effect: refreshes the readout text when the rail becomes active
  const syncReadoutRef = useRef<() => void>(() => {});

  // shown only on desktop with a fine pointer; reduced motion is tracked without re-rendering
  useEffect(() => {
    const mq = window.matchMedia(RULER_QUERY);
    const rm = window.matchMedia(REDUCE_QUERY);
    const applyMq = () => setOn(mq.matches);
    const applyRm = () => {
      reduceRef.current = rm.matches;
    };
    applyMq();
    reduceRef.current = rm.matches;
    mq.addEventListener("change", applyMq);
    rm.addEventListener("change", applyRm);
    return () => {
      mq.removeEventListener("change", applyMq);
      rm.removeEventListener("change", applyRm);
    };
  }, []);

  // thumb: proportional height, lerped position, aria-valuenow + readout text
  useEffect(() => {
    if (!on) return;
    const rail = railRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!rail || !track || !thumb) return;

    let cur = window.scrollY;
    let thumbH = THUMB_MIN;
    let span = track.clientHeight;
    let max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let travel = 1;
    let prevPct = -1;
    let last = 0;

    const measure = () => {
      span = track.clientHeight;
      const vh = window.innerHeight || 1;
      const docH = Math.max(document.documentElement.scrollHeight, vh + 1);
      max = Math.max(1, docH - vh);
      thumbH = Math.max(THUMB_MIN, Math.min(span, (vh / docH) * span));
      travel = Math.max(1, span - thumbH);
      thumb.style.height = `${thumbH.toFixed(1)}px`;
    };

    // runs on every scroll frame: uses cached geometry only, no layout reads. The visible
    // readout text is only written while the rail is active — rewriting text inside the
    // composited thumb on every percent change made Safari repaint the thumb while scrolling.
    const draw = (y: number) => {
      const f = Math.max(0, Math.min(1, y / max));
      thumb.style.transform = `translate3d(0, ${(f * travel).toFixed(2)}px, 0)`;
      const pct = Math.round(f * 100);
      if (pct !== prevPct) {
        prevPct = pct;
        rail.setAttribute("aria-valuenow", String(pct));
        if (rail.hasAttribute("data-active") && readoutRef.current) {
          readoutRef.current.textContent = `${pct}%`;
        }
      }
    };
    syncReadoutRef.current = () => {
      if (readoutRef.current) readoutRef.current.textContent = `${Math.max(0, prevPct)}%`;
    };

    const step = (now: number) => {
      rafRef.current = 0;
      const dt = Math.min(64, Math.max(1, now - last));
      last = now;
      const target = window.scrollY;
      // when rAF is throttled (Low Power Mode) the extra lerp only adds lag on top of 30 fps steps
      if (reduceRef.current || draggingRef.current || isLowFrameRate()) cur = target;
      else cur += (target - cur) * (1 - Math.exp(-dt / THUMB_TAU));
      if (Math.abs(target - cur) < 0.25) {
        cur = target;
        draw(cur);
        return;
      }
      draw(cur);
      rafRef.current = requestAnimationFrame(step);
    };

    const kick = () => {
      if (rafRef.current) return;
      last = performance.now();
      rafRef.current = requestAnimationFrame(step);
    };

    const onResize = () => {
      measure();
      cur = window.scrollY;
      draw(cur);
    };

    measure();
    draw(cur);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(document.body);
    return () => {
      syncReadoutRef.current = () => {};
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      draggingRef.current = false;
    };
  }, [on]);

  // pointer geometry helpers (track = visible travel range of thumb positions)
  function travel() {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track) return { top: 0, travel: 1, thumbH: THUMB_MIN };
    const r = track.getBoundingClientRect();
    const thumbH = thumb?.offsetHeight ?? THUMB_MIN;
    return { top: r.top, travel: Math.max(1, r.height - thumbH), thumbH };
  }

  function scrollForThumbTop(thumbTop: number) {
    const { top, travel: range } = travel();
    const f = Math.max(0, Math.min(1, (thumbTop - top) / range));
    return f * maxScroll();
  }

  function activate(on: boolean, el?: HTMLElement | null) {
    const rail = el ?? railRef.current;
    if (!rail) return;
    if (on) {
      rail.setAttribute("data-active", "true");
      syncReadoutRef.current();
    } else if (!draggingRef.current) {
      rail.removeAttribute("data-active");
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !trackRef.current || !thumbRef.current) return;
    e.preventDefault();
    activate(true);
    const th = thumbRef.current.getBoundingClientRect();
    const onThumb = e.clientY >= th.top && e.clientY <= th.bottom;
    e.currentTarget.setPointerCapture(e.pointerId);
    pendingRef.current = null;
    if (onThumb) {
      // grabbed the thumb: it follows the pointer 1:1, like a native scrollbar
      stopScrollAnimation();
      draggingRef.current = true;
      return;
    }
    // clicked the rail: glide so the thumb lands centered under the cursor; moving > 4 px turns it into a drag
    pendingRef.current = { y: e.clientY };
    const target = scrollForThumbTop(e.clientY - th.height / 2);
    if (reduceRef.current) {
      stopScrollAnimation();
      window.scrollTo(0, clampScroll(target));
      return;
    }
    const vh = window.innerHeight || 1;
    const dist = Math.abs(target - window.scrollY);
    glideTo(target, 780 * (0.45 + 0.55 * Math.min(1, dist / (1.5 * vh))));
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pendingRef.current && !draggingRef.current) {
      if (Math.abs(e.clientY - pendingRef.current.y) < 4) return;
      pendingRef.current = null;
      stopScrollAnimation();
      draggingRef.current = true;
    }
    if (!draggingRef.current) return;
    const { top, thumbH } = travel();
    window.scrollTo(0, clampScroll(scrollForThumbTop(e.clientY - top - thumbH / 2)));
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    pendingRef.current = null;
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    if (!e.currentTarget.matches(":hover")) e.currentTarget.removeAttribute("data-active");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const vh = window.innerHeight || 800;
    let y: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") y = window.scrollY + vh * 0.08;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") y = window.scrollY - vh * 0.08;
    else if (e.key === "PageDown") y = window.scrollY + vh * 0.9;
    else if (e.key === "PageUp") y = window.scrollY - vh * 0.9;
    else if (e.key === "Home") y = 0;
    else if (e.key === "End") y = document.documentElement.scrollHeight;
    if (y === null) return;
    e.preventDefault();
    if (reduceRef.current) window.scrollTo(0, clampScroll(y));
    else glideTo(y, JUMP_MAX_MS);
  };

  if (!on) return null;

  return (
    <div
      ref={railRef}
      role="scrollbar"
      aria-controls="main"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      aria-label={lang === "pl" ? "Pozycja na stronie" : "Page position"}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={() => activate(true)}
      onPointerLeave={(e) => {
        if (!draggingRef.current) activate(false, e.currentTarget);
      }}
      onFocus={(e) => activate(true, e.currentTarget)}
      onBlur={(e) => {
        if (!draggingRef.current) activate(false, e.currentTarget);
      }}
      onKeyDown={onKeyDown}
      className="ruler"
    >
      <div className="ruler-frost" aria-hidden="true" />
      <div className="ruler-track" ref={trackRef} aria-hidden="true">
        {PCTS.map((pct) => {
          const major = pct % LABEL_STEP === 0;
          return (
            <span
              key={pct}
              className={`ruler-tick ${major ? "is-major" : ""}`}
              style={{ top: `${pct}%`, "--a": major ? MAJOR_ALPHA : MINOR_ALPHA } as CSSProperties}
            >
              <i />
              {major && <b className="ruler-label">{pct}</b>}
            </span>
          );
        })}
        <div ref={thumbRef} className="ruler-thumb">
          <span ref={readoutRef} className="ruler-readout">
            0%
          </span>
        </div>
      </div>
    </div>
  );
}
