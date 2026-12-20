"use client";

import { useEffect } from "react";
import { isScrollAnimating, maxScroll, scrollGoal, smoothWheelBy, syncScrollFromNative } from "@/lib/scroll";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";
const STAGGER_MS = 110; // delay between siblings of a [data-reveal-group]

/** Is the wheel event over a nested scrollable box that can still move in that direction? */
function insideScrollable(target: EventTarget | null, dy: number) {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === "auto" || oy === "scroll" || oy === "overlay") && el.scrollHeight > el.clientHeight + 1) {
      const canDown = dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      const canUp = dy < 0 && el.scrollTop > 0;
      if (canDown || canUp) return true;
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

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return; // pinch-zoom / browser zoom stay native
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // horizontal gestures (filter bar) stay native
      // locked page (lightbox) or nested scrollable area → let the browser handle it
      if (document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden") return;
      if (insideScrollable(e.target, e.deltaY)) return;
      // already at the very top / bottom: don't swallow the event, let native overscroll (bounce)
      // give feedback instead of making the page feel frozen
      const goal = scrollGoal();
      const max = maxScroll();
      if ((e.deltaY > 0 && goal >= max - 0.5) || (e.deltaY < 0 && goal <= 0.5)) return;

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
    return () => {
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

    const scan = () => {
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (seen.has(el) || el.classList.contains("is-in")) return;
        seen.add(el);
        io?.observe(el);
      });
    };

    scan();

    // next.js route changes and the apps filter mount new [data-reveal] nodes at runtime
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        scan();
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
