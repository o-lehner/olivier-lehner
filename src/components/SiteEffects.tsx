"use client";

import { useEffect } from "react";
import { isScrollAnimating, maxScroll, scrollGoal, setLowFrameRate, smoothWheelBy, syncScrollFromNative } from "@/lib/scroll";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";
const STAGGER_MS = 110; // delay between siblings of a [data-reveal-group]
// Above this median frame interval (~42 fps) rAF is considered throttled (Low Power Mode ≈ 33 ms).
// A JS lerp updated at 30 fps visibly stutters; native compositor scrolling stays smooth.
const LOW_FPS_MS = 24;
const PROBE_FRAMES = 6;
const PROBE_EVERY_MS = 5000;

// computed overflowY rarely changes for an element, so cache it instead of calling
// getComputedStyle for every ancestor on every wheel event (trackpads fire 60–120 events/s)
const overflowCache = new WeakMap<Element, string>();

/** Is the wheel event over a nested scrollable box that can still move in that direction? */
function insideScrollable(target: EventTarget | null, dy: number) {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    let oy = overflowCache.get(el);
    if (oy === undefined) {
      oy = getComputedStyle(el).overflowY;
      overflowCache.set(el, oy);
    }
    if (oy === "auto" || oy === "scroll" || oy === "overlay") {
      const scrollable = el.scrollHeight > el.clientHeight + 1;
      if (scrollable) {
        const canDown = dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        const canUp = dy < 0 && el.scrollTop > 0;
        if (canDown || canUp) return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export default function SiteEffects() {
  // 1) Lenis-like smooth wheel scrolling on desktop (fine pointer, motion allowed)
  useEffect(() => {
    const fine = window.matchMedia(FINE);
    const reduce = window.matchMedia(REDUCE);
    let active = false;
    let alive = true;
    let smoothAllowed = false; // enabled only once a probe confirms a healthy frame cadence
    let probing = false;
    let probeRaf = 0;
    let lastProbe = -1e9;

    // Measure the rAF cadence with a few frames. In Safari's Low Power Mode rAF runs at ~30 fps
    // (33 ms) while the compositor keeps scrolling at 60 Hz, so the JS lerp would stutter on
    // every frame; in that case we leave wheel events to native scrolling instead.
    const probe = () => {
      if (!alive || probing || document.visibilityState !== "visible") return;
      probing = true;
      lastProbe = performance.now();
      const samples: number[] = [];
      let last = 0;
      const step = (t: number) => {
        if (!alive) {
          probing = false;
          return;
        }
        if (last) samples.push(t - last);
        last = t;
        if (samples.length < PROBE_FRAMES) {
          probeRaf = requestAnimationFrame(step);
          return;
        }
        samples.sort((a, b) => a - b);
        const median = samples[samples.length >> 1];
        smoothAllowed = median <= LOW_FPS_MS;
        setLowFrameRate(!smoothAllowed);
        probing = false;
      };
      probeRaf = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return; // pinch-zoom / browser zoom stay native
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // horizontal gestures (filter bar) stay native
      // locked page (lightbox) or nested scrollable area → let the browser handle it
      if (document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden") return;
      if (insideScrollable(e.target, e.deltaY)) return;
      // frame cadence throttled (Low Power Mode) — native scrolling is smoother than a 30 fps
      // lerp; re-probe occasionally so plugging in / disabling Low Power restores the smooth mode
      if (!smoothAllowed) {
        if (performance.now() - lastProbe > 1000) probe();
        return;
      }
      // already at the very top / bottom: don't swallow the event, let native overscroll (bounce)
      // give feedback instead of making the page feel frozen
      const goal = scrollGoal();
      const max = maxScroll();
      const animating = isScrollAnimating();
      if (!animating && ((e.deltaY > 0 && goal >= max - 0.5) || (e.deltaY < 0 && goal <= 0.5))) return;

      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16; // lines → px
      else if (e.deltaMode === 2) dy *= window.innerHeight; // pages → px
      smoothWheelBy(dy);
    };

    const update = () => {
      const next = fine.matches && !reduce.matches;
      if (next === active) return;
      active = next;
      if (active) window.addEventListener("wheel", onWheel, { passive: false });
      else window.removeEventListener("wheel", onWheel);
    };

    // native scrolls (keyboard, scrollbar drag, anchors, find-in-page) re-sync the controller
    const onScroll = () => {
      if (!isScrollAnimating()) syncScrollFromNative();
    };

    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    window.addEventListener("scroll", onScroll, { passive: true });
    const firstProbe = window.setTimeout(probe, 250);
    const probeTimer = window.setInterval(probe, PROBE_EVERY_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") probe();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      alive = false;
      if (probeRaf) cancelAnimationFrame(probeRaf);
      window.clearTimeout(firstProbe);
      window.clearInterval(probeTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // 2) reveal on scroll: [data-reveal] fades/rises/unblurs once it crosses 85% of the viewport;
  //    members of [data-reveal-group] cascade with a stagger.
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const seen = new WeakSet<Element>();

    const reveal = (el: Element) => {
      const group = el.closest("[data-reveal-group]");
      if (group) {
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal]"));
        items.forEach((item, i) => {
          if (item.classList.contains("is-in")) return;
          if (!item.style.getPropertyValue("--rd")) item.style.setProperty("--rd", `${i * STAGGER_MS}ms`);
          item.classList.add("is-in");
          io?.unobserve(item);
        });
        return;
      }
      el.classList.add("is-in");
      io?.unobserve(el);
    };

    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      return;
    }

    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) reveal(entry.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 }
    );

    const watch = (el: Element) => {
      if (seen.has(el) || el.classList.contains("is-in")) return;
      seen.add(el);
      io?.observe(el);
    };
    const scan = (root: ParentNode) => {
      root.querySelectorAll("[data-reveal]").forEach(watch);
    };

    scan(document);

    // next.js route changes and the apps filter mount new [data-reveal] nodes at runtime. Only
    // look at added element nodes that actually contain a reveal target — plain text updates
    // (the typing JSON) must not trigger a full-document rescan every few milliseconds.
    const roots = new Set<Element>();
    let pending = 0;
    const mo = new MutationObserver((records) => {
      for (const rec of records) {
        for (const node of rec.addedNodes) {
          if (node.nodeType !== 1) continue;
          const el = node as Element;
          if (el.matches("[data-reveal]") || el.querySelector("[data-reveal]")) roots.add(el);
        }
      }
      if (!roots.size || pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        const batch = Array.from(roots);
        roots.clear();
        for (const root of batch) {
          if (root.matches("[data-reveal]")) watch(root);
          scan(root);
        }
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      if (pending) cancelAnimationFrame(pending);
      io?.disconnect();
    };
  }, []);

  return null;
}
