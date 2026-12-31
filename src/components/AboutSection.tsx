"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLang, t } from "@/lib/i18n";

const LINKEDIN = "https://www.linkedin.com/in/olivier-lehner/";
const FINE_HOVER = "(hover: hover) and (pointer: fine) and (min-width: 640px)";
const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

// heavy, subtle motion: the frame and the light trail the cursor very slowly, with inertia
const TILT_EASE = 0.04; // while following the pointer (per 60 fps frame)
const TILT_RETURN = 0.03; // while settling back after mouse leave
const LIGHT_EASE = 0.11; // how quickly the colour circle catches up

// "design mode" easter egg timeline (ms): builds itself, stays, then unwinds in reverse
const BUILD_MS = 5000; // lines draw, labels type, boxes slide in (whole scrollable page)
const HOLD_MS = 1200; // complete blueprint just sits there (short: the typed greeting should not linger)
const EXIT_MS = 2800; // reverse: labels untype, lines retract, boxes slide out (snappy close)
const BUILD_TAIL = 1800; // time left for the last box to finish its own draw + typing
const EXIT_TAIL = 1600; // time left for the first-to-leave box to unwind
const FIELD_AT = 1200; // ms into the cursor timeline (BUILD_MS + HOLD_MS = 6.2 s): cursor presses and starts dragging the box open
const FIELD_TYPE_AT = 2580; // ms: the cursor clicked inside the box (2.4–2.56 s), the caret appears and typing starts
const FIELD_TYPE_MS = 1150; // how long the greeting takes to type itself into the field
const CYCLE_MS = BUILD_MS + HOLD_MS; // the cursor's animation spans build + hold (6.2 s)
const at = (ms: number) => `${((ms / CYCLE_MS) * 100).toFixed(3)}%`; // ms → keyframe percentage on the cursor timeline

const COPY = {
  pl: {
    role: "Menedżer ds. treści | Tworzenie rozwiązań cyfrowych",
    bio: [
      "Łączę projektowanie, technologię i kreatywne podejście do rozwiązywania problemów.",
      "Z wykształcenia jestem grafikiem komputerowym, a obecnie rozwijam się również w kierunku UI/UX, programowania i AI. Interesuje mnie tworzenie cyfrowych produktów, optymalizacja procesów i budowanie narzędzi, które upraszczają codzienną pracę.",
      "Lubię rozumieć, jak coś działa, szukać lepszych rozwiązań i tworzyć rzeczy, które mają praktyczne zastosowanie.",
    ],
    photoAlt: "Olivier Lehner — zdjęcie profilowe",
    blueprintHint: "tryb projektanta",
    blueprintExit: "klik lub Esc, aby wyjść",
    blueprintTyped: "siemano brachu, witam na mojej stronie",
    linkedinAria: "Profil LinkedIn Oliviera Lehnera (otwiera się w nowej karcie)",
  },
  en: {
    role: "Content Manager | Building Digital Solutions",
    bio: [
      "I combine design, technology and a creative approach to solving problems.",
      "I have a background in computer graphics, and I'm currently growing my skills in UI/UX, programming and AI as well. I'm interested in creating digital products, streamlining processes and building tools that make everyday work simpler.",
      "I like understanding how things work, finding better solutions, and creating things that have practical applications.",
    ],
    photoAlt: "Olivier Lehner — profile photo",
    blueprintHint: "design mode",
    blueprintExit: "click or Esc to exit",
    blueprintTyped: "hey dude, welcome to my site",
    linkedinAria: "Olivier Lehner's LinkedIn profile (opens in a new tab)",
  },
} as const;

function preventInteraction(e: { preventDefault: () => void }) {
  e.preventDefault();
}

type Motion = {
  rx: number;
  ry: number;
  rz: number;
  tx: number;
  ty: number;
  mx: number;
  my: number;
};

const IDLE: Motion = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, mx: 50, my: 50 };

function easeFactor(ease: number, dt: number) {
  return 1 - Math.pow(1 - ease, dt / (1000 / 60));
}

type BlueprintBox = {
  key: string;
  label: string;
  dims: string;
  x: number;
  y: number;
  w: number;
  h: number;
  delay: number; // build start
  exitDelay: number; // unwind start
  typeMs: number;
  chars: number;
  // null = the label floats just above the box; otherwise it sits inside at this offset from the box top
  labelTop: number | null;
};

type HeaderBox = { x: number; y: number; w: number; h: number; chars: number; typeMs: number; delay: number; exitDelay: number };

// the header is sticky (always pinned to the top of the viewport), so its wireframe is a fixed box
// inside .bp-chrome instead of a document-coordinate box that would scroll away from it
function measureHeaderBox(): HeaderBox | null {
  const el = document.querySelector("header");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return null;
  const w = Math.round(r.width);
  const h = Math.round(r.height);
  const chars = `HEADER ${w}×${h}`.length;
  return {
    x: Math.round(r.left),
    y: Math.round(r.top),
    w,
    h,
    chars,
    typeMs: Math.max(450, Math.min(1350, Math.round(chars * 42))),
    // same cascade slot the header had before: the last block to arrive, the last to leave
    delay: BUILD_MS - BUILD_TAIL,
    exitDelay: EXIT_MS - EXIT_TAIL,
  };
}

// measures the whole page (document coordinates) to draw the "design mode" wireframe over every block
function measureBlueprintBoxes(): BlueprintBox[] {
  const picks: { el: Element; label: string }[] = [];
  const add = (el: Element | null | undefined, label: string) => {
    if (el) picks.push({ el, label });
  };

  const sectionNames = ["HERO", "FEATURED · MEMO", "APPS", "ABOUT"];
  document.querySelectorAll("main > section").forEach((el, i) => {
    add(el, sectionNames[i] ?? `SECTION ${i + 1}`);
  });

  add(document.querySelector("main h1"), "H1");

  document.querySelectorAll('#apps a[href^="/app/"]').forEach((el) => {
    const slug = el.getAttribute("href")?.replace("/app/", "") ?? "";
    add(el, `CARD · ${slug.replace(/-/g, " ").toUpperCase()}`);
  });

  add(document.querySelector("#about .about-frame"), "PHOTO");

  document.querySelectorAll("footer").forEach((el) => add(el, "FOOTER"));

  const scrollY = window.scrollY;
  const raw: Omit<BlueprintBox, "key" | "delay" | "exitDelay" | "typeMs" | "chars">[] = [];
  for (const { el, label } of picks) {
    const style = getComputedStyle(el);
    if (style.position === "fixed" || style.position === "sticky" || style.display === "none" || style.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.width < 20 && r.height < 20) continue;
    const y = Math.round(r.top + scrollY);
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    // labels on blocks at the very top of the document sit inside the frame instead of above it
    const labelTop = y < 26 ? 4 : null;
    raw.push({ label, dims: `${w}×${h}`, x: Math.round(r.left), y, w, h, labelTop });
  }

  // build starts at the bottom of the page (that's where the photo is) and works upwards;
  // the reverse also starts at the bottom, so it leaves the same way it arrived
  raw.sort((a, b) => b.y - a.y || a.x - b.x);

  const n = raw.length;
  const buildStagger = n > 1 ? (BUILD_MS - BUILD_TAIL) / (n - 1) : 0;
  const exitStagger = n > 1 ? (EXIT_MS - EXIT_TAIL) / (n - 1) : 0;

  return raw.map((b, i) => {
    const text = `${b.label} ${b.dims}`;
    const chars = text.length;
    return {
      ...b,
      key: `${b.label}-${i}`,
      chars,
      typeMs: Math.max(450, Math.min(1350, Math.round(chars * 42))),
      delay: Math.round(i * buildStagger),
      exitDelay: Math.round(i * exitStagger),
    };
  });
}

export default function AboutSection() {
  const { lang } = useLang();
  const tr = (k: keyof typeof t) => t[k][lang];
  const copy = COPY[lang];
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [blueprint, setBlueprint] = useState<"off" | "build" | "hold" | "exit">("off");
  const [boxes, setBoxes] = useState<BlueprintBox[]>([]);
  const [docHeight, setDocHeight] = useState(0);
  const bpPhase = useRef<"off" | "build" | "hold" | "exit">("off");
  const bpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skeletonTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fieldTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [skeletonOn, setSkeletonOn] = useState(false);
  const [fieldOn, setFieldOn] = useState(false);
  const [headerBox, setHeaderBox] = useState<HeaderBox | null>(null);

  // target/current values for the frame tilt + light position, driven by one rAF loop
  const motion = useRef({
    active: false,
    target: { ...IDLE },
    current: { ...IDLE },
    raf: 0,
    last: 0,
  });

  const writeVars = (frame: HTMLDivElement, m: Motion) => {
    frame.style.setProperty("--rx", `${m.rx.toFixed(2)}deg`);
    frame.style.setProperty("--ry", `${m.ry.toFixed(2)}deg`);
    frame.style.setProperty("--rz", `${m.rz.toFixed(2)}deg`);
    frame.style.setProperty("--tx", `${m.tx.toFixed(2)}px`);
    frame.style.setProperty("--ty", `${m.ty.toFixed(2)}px`);
    frame.style.setProperty("--mx", `${m.mx.toFixed(1)}%`);
    frame.style.setProperty("--my", `${m.my.toFixed(1)}%`);
  };

  const startLoop = () => {
    const a = motion.current;
    if (a.raf) return;
    a.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(64, Math.max(1, now - a.last));
      a.last = now;
      const frame = frameRef.current;
      if (!frame) {
        a.raf = 0;
        return;
      }
      const s = a.target;
      const c = a.current;
      const kTilt = easeFactor(a.active ? TILT_EASE : TILT_RETURN, dt);
      const kLight = easeFactor(LIGHT_EASE, dt);
      c.rx += (s.rx - c.rx) * kTilt;
      c.ry += (s.ry - c.ry) * kTilt;
      c.rz += (s.rz - c.rz) * kTilt;
      c.tx += (s.tx - c.tx) * kTilt;
      c.ty += (s.ty - c.ty) * kTilt;
      c.mx += (s.mx - c.mx) * kLight;
      c.my += (s.my - c.my) * kLight;
      writeVars(frame, c);
      const settled =
        Math.abs(s.rx - c.rx) < 0.01 &&
        Math.abs(s.ry - c.ry) < 0.01 &&
        Math.abs(s.rz - c.rz) < 0.005 &&
        Math.abs(s.tx - c.tx) < 0.01 &&
        Math.abs(s.ty - c.ty) < 0.01 &&
        Math.abs(s.mx - c.mx) < 0.05 &&
        Math.abs(s.my - c.my) < 0.05;
      if (settled) {
        Object.assign(c, s);
        writeVars(frame, c);
        a.raf = 0;
        return;
      }
      a.raf = requestAnimationFrame(step);
    };
    a.raf = requestAnimationFrame(step);
  };

  // reveal on scroll (one-shot); prefers-reduced-motion is handled in CSS
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // heavy, subtle drift of the whole photo while scrolling
  useEffect(() => {
    if (window.matchMedia(REDUCE_MOTION).matches) return;
    const frame = frameRef.current;
    if (!frame) return;
    let raf = 0;
    let top = 0;
    let height = 1;
    let geometryDirty = true;
    // layout is measured only when it may have changed (resize / content resize), never per scroll frame
    const measure = () => {
      const rect = frame.getBoundingClientRect();
      top = rect.top + window.scrollY;
      height = rect.height || 1;
      geometryDirty = false;
    };
    const update = () => {
      raf = 0;
      if (geometryDirty) measure();
      const vh = window.innerHeight || 1;
      const center = top + height / 2 - window.scrollY;
      const p = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2 + height / 2)));
      frame.style.setProperty("--about-shift", `${(p * 6).toFixed(2)}px`);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const invalidate = () => {
      geometryDirty = true;
      schedule();
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidate);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidate) : null;
    ro?.observe(document.body);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", invalidate);
      ro?.disconnect();
    };
  }, []);

  const clearBpTimer = useCallback(() => {
    if (bpTimer.current) {
      clearTimeout(bpTimer.current);
      bpTimer.current = null;
    }
  }, []);

  const finishBlueprint = useCallback(() => {
    clearBpTimer();
    if (skeletonTimer.current) {
      clearTimeout(skeletonTimer.current);
      skeletonTimer.current = null;
    }
    if (fieldTimer.current) {
      clearTimeout(fieldTimer.current);
      fieldTimer.current = null;
    }
    setSkeletonOn(false);
    setFieldOn(false);
    setHeaderBox(null);
    bpPhase.current = "off";
    setBlueprint("off");
  }, [clearBpTimer]);

  // start (or fast-forward) the 5 s reverse: labels untype, lines retract, boxes slide out
  const exitBlueprint = useCallback(() => {
    const phase = bpPhase.current;
    if (phase !== "build" && phase !== "hold") return;
    clearBpTimer();
    if (window.matchMedia(REDUCE_MOTION).matches) {
      finishBlueprint();
      return;
    }
    bpPhase.current = "exit";
    setBlueprint("exit");
    // the skeleton photo turns back into the normal one just as the dimming fades away
    if (skeletonTimer.current) clearTimeout(skeletonTimer.current);
    skeletonTimer.current = setTimeout(() => setSkeletonOn(false), EXIT_MS - 1200);
    bpTimer.current = setTimeout(finishBlueprint, EXIT_MS);
  }, [clearBpTimer, finishBlueprint]);

  // easter egg: the whole scrollable page turns into a blueprint view that draws itself in, holds, then unwinds
  const openBlueprint = useCallback(() => {
    if (bpPhase.current !== "off") return;
    clearBpTimer();
    const reduce = window.matchMedia(REDUCE_MOTION).matches;
    // blocks skipped by a fast jump may still be waiting for their scroll reveal: snap them into
    // their final place first so the wireframes are measured against the real layout.
    // .is-bp is permanent and only touches not-yet-revealed blocks, so already finished
    // reveals keep their animation state and never replay when design mode closes.
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => el.classList.add("is-in", "is-bp"));
    setBoxes(measureBlueprintBoxes());
    setHeaderBox(measureHeaderBox());
    setDocHeight(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    setSkeletonOn(true);
    setFieldOn(false);
    if (fieldTimer.current) clearTimeout(fieldTimer.current);
    fieldTimer.current = setTimeout(
      () => {
        fieldTimer.current = null;
        setFieldOn(true);
      },
      reduce ? 0 : FIELD_AT
    );
    bpPhase.current = "build";
    setBlueprint("build");
    bpTimer.current = setTimeout(
      () => {
        bpPhase.current = "hold";
        setBlueprint("hold");
        bpTimer.current = setTimeout(exitBlueprint, HOLD_MS);
      },
      reduce ? 0 : BUILD_MS
    );
  }, [clearBpTimer, exitBlueprint]);

  // Esc starts leaving design mode (page stays scrollable the whole time)
  useEffect(() => {
    if (blueprint !== "build" && blueprint !== "hold") return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") exitBlueprint();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [blueprint, exitBlueprint]);

  // stop the motion loop and any pending design-mode timer on unmount
  useEffect(() => {
    const a = motion.current;
    return () => {
      if (a.raf) cancelAnimationFrame(a.raf);
      a.raf = 0;
      if (bpTimer.current) clearTimeout(bpTimer.current);
      bpTimer.current = null;
      if (skeletonTimer.current) clearTimeout(skeletonTimer.current);
      skeletonTimer.current = null;
      if (fieldTimer.current) clearTimeout(fieldTimer.current);
      fieldTimer.current = null;
    };
  }, []);

  // pointer position -> target tilt + target light position (eased in rAF, never snapped)
  const moveSpotlight = (e: MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia(FINE_HOVER).matches) return;
    if (window.matchMedia(REDUCE_MOTION).matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const nx = px * 2 - 1;
    const ny = py * 2 - 1;
    const a = motion.current;
    const firstMove = !a.active;
    a.active = true;
    a.target.rx = ny * 4;
    a.target.ry = -nx * 5.5;
    a.target.rz = nx * 0.7;
    a.target.tx = nx * 2;
    a.target.ty = ny * 1.5;
    a.target.mx = px * 100;
    a.target.my = py * 100;
    if (firstMove) {
      // the light appears right under the cursor (faded in by CSS) instead of flying in
      a.current.mx = a.target.mx;
      a.current.my = a.target.my;
      writeVars(el, a.current);
    }
    startLoop();
  };

  const resetTilt = () => {
    const a = motion.current;
    if (!a.active) return;
    a.active = false;
    a.target.rx = 0;
    a.target.ry = 0;
    a.target.rz = 0;
    a.target.tx = 0;
    a.target.ty = 0;
    startLoop();
  };

  const onFrameKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openBlueprint();
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="mx-auto max-w-[1080px] scroll-mt-24 px-4 sm:px-6 mt-12 sm:mt-16 pb-10 sm:pb-14"
    >
      <div
        className={`about-reveal flex items-center gap-3 mb-3 transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <h2 id="about-heading" className="font-mono font-bold tracking-widest text-[11px] text-zinc-300">
          {tr("about")}
        </h2>
        <span className="h-px flex-1 bg-[#27272a]" aria-hidden />
        <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-600">OLIVIER LEHNER</span>
      </div>

      <div
        className={`about-reveal relative overflow-hidden border border-[#27272a] bg-[#0f0f10] p-5 sm:p-6 lg:p-7 transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-16"
        }`}
        style={{ transitionDelay: inView ? "120ms" : "0ms" }}
      >
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-[#8b5cf6]/[0.07] blur-3xl" />

        <div className="relative grid grid-cols-1 sm:grid-cols-[172px_1fr] lg:grid-cols-[208px_1fr] items-center gap-6 sm:gap-7 lg:gap-9">
          {/* photo — bare image with a soft violet drop shadow only: no border, no overlays, no link, no drag/save */}
          <div
            ref={frameRef}
            role="button"
            tabIndex={0}
            aria-label={`${copy.photoAlt} — ${copy.blueprintHint}`}
            onClick={openBlueprint}
            onKeyDown={onFrameKeyDown}
            onMouseMove={moveSpotlight}
            onMouseLeave={resetTilt}
            onMouseDown={preventInteraction}
            onContextMenu={preventInteraction}
            onDragStart={preventInteraction}
            className={`about-frame relative mx-auto aspect-square w-[148px] shrink-0 cursor-default select-none overflow-hidden rounded-[16px] bg-[#18181b] outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]/60 sm:mx-0 sm:w-full sm:max-w-[208px] lg:max-w-[220px] ${
              skeletonOn ? "is-design" : ""
            }`}
          >
            {/* base layer: colour on touch devices, grayscale on desktop hover-capable screens */}
            <Image
              src="/olivier-lehner.jpg"
              alt={copy.photoAlt}
              fill
              sizes="(max-width: 640px) 148px, 220px"
              draggable={false}
              className="about-img about-bw pointer-events-none select-none object-cover object-center"
            />
            {/* colour layer: the only thing the light reveals — no violet tint, just the colour photo */}
            <Image
              src="/olivier-lehner.jpg"
              alt=""
              aria-hidden
              fill
              sizes="(max-width: 640px) 148px, 220px"
              draggable={false}
              className="about-img about-color pointer-events-none select-none object-cover object-center"
            />
            {/* design mode: the photo turns into a skeleton for as long as the page is "exposed" */}
            <div className="about-skeleton pointer-events-none select-none" aria-hidden>
              <Image
                src="/olivier-skeleton.jpg"
                alt=""
                fill
                sizes="(max-width: 640px) 148px, 220px"
                draggable={false}
                className="about-img about-bw select-none object-cover object-center"
              />
              <Image
                src="/olivier-skeleton.jpg"
                alt=""
                fill
                sizes="(max-width: 640px) 148px, 220px"
                draggable={false}
                className="about-img about-color select-none object-cover object-center"
              />
            </div>
          </div>

          <div
            className={`about-reveal min-w-0 text-center sm:text-left transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
            style={{ transitionDelay: inView ? "260ms" : "0ms" }}
          >
            <h3 className="font-mono font-bold tracking-[-0.04em] text-[24px] sm:text-[27px] leading-none text-[#fafafa]">
              Olivier Lehner<span className="text-[#8b5cf6]">_</span>
            </h3>
            <p className="mt-3 font-mono text-[11px] tracking-[0.12em] leading-[1.6] text-zinc-500">
              {copy.role}
            </p>
            {copy.bio.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-3 max-w-[580px] font-mono text-[12px] sm:text-[12.5px] leading-5 text-zinc-400 first:mt-4"
              >
                {paragraph}
              </p>
            ))}

            <div className="mt-5 flex justify-center sm:justify-start">
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={copy.linkedinAria}
                className="group/link inline-flex items-center gap-2 rounded-[8px] border border-[#27272a] bg-[#09090b] px-4 py-2.5 font-mono text-[11px] font-bold tracking-widest text-zinc-300 transition-colors duration-200 hover:border-[#8b5cf6]/50 hover:bg-[#18181b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]/60"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#8b5cf6]" />
                LINKEDIN
                <span
                  aria-hidden
                  className="text-[#a78bfa] transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {blueprint !== "off" &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              className="bp-overlay"
              data-phase={blueprint}
              aria-hidden="true"
              style={{ height: docHeight }}
              onClick={exitBlueprint}
            >
              <div className="bp-dim" />
              <div className="bp-grid" />
              {boxes.map((b) => (
                <div
                  key={b.key}
                  className="bp-box"
                  style={
                    {
                      left: b.x,
                      top: b.y,
                      width: b.w,
                      height: b.h,
                      "--d": `${b.delay}ms`,
                      "--e": `${b.exitDelay}ms`,
                      "--type": `${b.typeMs}ms`,
                    } as CSSProperties
                  }
                >
                  <div className="bp-slide">
                    <span className="bp-fill" />
                    <svg className="bp-frame" width={b.w} height={b.h} viewBox={`0 0 ${b.w} ${b.h}`} aria-hidden="true">
                      <rect
                        className="bp-rect"
                        x="0.5"
                        y="0.5"
                        width={Math.max(0, b.w - 1)}
                        height={Math.max(0, b.h - 1)}
                        pathLength={1}
                      />
                    </svg>
                    <i className="bp-handle bp-tl" />
                    <i className="bp-handle bp-tr" />
                    <i className="bp-handle bp-bl" />
                    <i className="bp-handle bp-br" />
                    <span
                      className={`bp-label ${b.labelTop !== null ? "bp-label-inset" : ""}`}
                      style={b.labelTop !== null ? { top: b.labelTop } : undefined}
                    >
                      <span
                        className="bp-text"
                        style={{ animationTimingFunction: `steps(${b.chars}, end)` }}
                      >
                        {b.label} <span className="bp-dims">{b.dims}</span>
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bp-chrome" data-phase={blueprint} aria-hidden="true">
              {headerBox && (
                <div
                  className="bp-hdr"
                  style={
                    {
                      left: headerBox.x,
                      top: headerBox.y - 12,
                      width: headerBox.w,
                      height: headerBox.h,
                      "--d": `${headerBox.delay}ms`,
                      "--e": `${headerBox.exitDelay}ms`,
                      "--type": `${headerBox.typeMs}ms`,
                    } as CSSProperties
                  }
                >
                  <div className="bp-slide">
                    <span className="bp-fill" />
                    <svg className="bp-frame" width={headerBox.w} height={headerBox.h} viewBox={`0 0 ${headerBox.w} ${headerBox.h}`} aria-hidden="true">
                      <rect className="bp-rect" x="0.5" y="0.5" width={Math.max(0, headerBox.w - 1)} height={Math.max(0, headerBox.h - 1)} pathLength={1} />
                    </svg>
                    <i className="bp-handle bp-tl" />
                    <i className="bp-handle bp-tr" />
                    <i className="bp-handle bp-bl" />
                    <i className="bp-handle bp-br" />
                    <span className="bp-label bp-label-inset">
                      <span className="bp-text" style={{ animationTimingFunction: `steps(${headerBox.chars}, end)` }}>
                        HEADER <span className="bp-dims">{headerBox.w}×{headerBox.h}</span>
                      </span>
                    </span>
                  </div>
                </div>
              )}
              <div className="bp-toolbar">
                <span className="bp-dot" />
                <span>olivier-lehner.fig</span>
                <span className="bp-sep">/</span>
                <span className="bp-tool-strong">DESIGN</span>
                <span className="bp-sep">·</span>
                <span>100%</span>
                <span className="bp-hint bp-hint-sep">·</span>
                <span className="bp-hint">{copy.blueprintExit}</span>
              </div>
              {/* the big macOS-style cursor clicks and creates a Figma-style text field, typing the greeting */}
              <div className="bp-field" data-on={fieldOn} aria-hidden="true" style={{ "--chars": copy.blueprintTyped.length } as CSSProperties}>
                <div className="bp-field-slide">
                  <span className="bp-field-tag">TEXT</span>
                  <div className="bp-field-box">
                    <span className="bp-field-text">{copy.blueprintTyped}</span>
                    <i className="bp-field-caret" />
                  </div>
                  <i className="bp-handle bp-tl" />
                  <i className="bp-handle bp-tr" />
                  <i className="bp-handle bp-bl" />
                  <i className="bp-handle bp-br" />
                </div>
              </div>
              <div className="bp-cursor" aria-hidden="true">
                <svg viewBox="0 0 28 34" width="34" height="41">
                  <path d="M2 2 L2 27.5 L8.4 21.6 L13 31.4 L17.8 29.2 L13.2 19.5 L22.8 19.5 Z" />
                </svg>
              </div>
            </div>
          </>,
          document.body
        )}

      <style>{`
        .about-frame {
          transform-origin: 50% 50%;
          transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) rotateZ(var(--rz, 0deg)) translate3d(var(--tx, 0px), calc(var(--ty, 0px) + var(--about-shift, 0px)), 0);
          box-shadow: 0 18px 38px -16px rgba(0, 0, 0, 0.85), 0 14px 34px -12px rgba(139, 92, 246, 0.30);
          transition: box-shadow 0.6s ease;
          will-change: transform;
        }
        .about-frame img { pointer-events: none; user-select: none; -webkit-user-drag: none; -webkit-touch-callout: none; }
        .about-skeleton {
          position: absolute;
          inset: 0;
          opacity: 0;
          pointer-events: none;
          transition: opacity 1.2s ease;
        }
        .about-frame.is-design .about-skeleton { opacity: 1; }
        .about-color {
          display: none;
          opacity: 0;
          transition: opacity 0.35s ease;
          -webkit-mask-image: radial-gradient(circle 88px at var(--mx, 50%) var(--my, 50%), #000 0%, #000 42%, rgba(0, 0, 0, 0.5) 68%, transparent 84%);
          mask-image: radial-gradient(circle 88px at var(--mx, 50%) var(--my, 50%), #000 0%, #000 42%, rgba(0, 0, 0, 0.5) 68%, transparent 84%);
        }
        @media (hover: hover) and (pointer: fine) and (min-width: 640px) {
          .about-bw { filter: grayscale(1) contrast(1.06) brightness(0.92); transition: filter 0.6s ease; }
          .about-color { display: block; }
          .about-frame:hover { box-shadow: 0 20px 42px -16px rgba(0, 0, 0, 0.85), 0 18px 44px -10px rgba(139, 92, 246, 0.38); }
          .about-frame:hover .about-color { opacity: 1; }
        }

        /* "design mode": a blueprint over the whole scrollable page — built in 5 s, held 3 s, unwound in 5 s */
        .bp-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 200;
          overflow: hidden;
          cursor: default;
        }
        .bp-overlay[data-phase="exit"] { animation: bpOverlayOut 0.55s ease ${EXIT_MS - 550}ms both; }
        /* the dimming eases in like a hover (and fades back out at the very end) */
        .bp-dim {
          position: absolute;
          inset: 0;
          background-color: rgba(8, 7, 18, 0.58);
          -webkit-backdrop-filter: grayscale(1) brightness(0.56) contrast(1.05);
          backdrop-filter: grayscale(1) brightness(0.56) contrast(1.05);
        }
        .bp-overlay:not([data-phase="exit"]) .bp-dim { animation: bpDimIn 1.2s ease both; }
        .bp-overlay[data-phase="exit"] .bp-dim { animation: bpDimOut 1.1s ease ${EXIT_MS - 1100}ms both; }
        @keyframes bpDimIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bpDimOut { from { opacity: 1; } to { opacity: 0; } }
        .bp-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(139, 92, 246, 0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.07) 1px, transparent 1px),
            linear-gradient(rgba(139, 92, 246, 0.11) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.11) 1px, transparent 1px);
          background-size: 40px 40px, 40px 40px, 200px 200px, 200px 200px;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-grid { animation: bpGridIn 0.7s ease both; }
        @keyframes bpGridIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bpOverlayOut { from { opacity: 1; } to { opacity: 0; } }

        .bp-box { position: absolute; pointer-events: none; }
        .bp-slide { position: absolute; inset: 0; }
        .bp-fill { position: absolute; inset: 0; background: rgba(139, 92, 246, 0.055); }
        .bp-frame { position: absolute; inset: 0; overflow: visible; }
        .bp-rect {
          fill: none;
          stroke: rgba(167, 139, 250, 0.82);
          stroke-width: 1;
          vector-effect: non-scaling-stroke;
          stroke-dasharray: 1;
          stroke-dashoffset: 0;
        }
        .bp-handle {
          position: absolute;
          width: 6px;
          height: 6px;
          box-sizing: border-box;
          background: #0f0f10;
          border: 1px solid #c4b5fd;
          transform-origin: 50% 50%;
        }
        .bp-tl { left: -3px; top: -3px; }
        .bp-tr { right: -3px; top: -3px; }
        .bp-bl { left: -3px; bottom: -3px; }
        .bp-br { right: -3px; bottom: -3px; }
        .bp-label {
          position: absolute;
          left: -1px;
          bottom: calc(100% + 3px);
          display: inline-flex;
          align-items: baseline;
          padding: 1px 5px;
          white-space: nowrap;
          background: rgba(9, 9, 11, 0.92);
          border: 1px solid rgba(139, 92, 246, 0.4);
          color: #c4b5fd;
          font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 9px;
          line-height: 1.55;
          letter-spacing: 0.12em;
        }
        .bp-label-inset { bottom: auto; left: 6px; }
        .bp-text { display: inline-block; white-space: nowrap; clip-path: inset(0 0 0 0); }
        .bp-dims { color: rgba(196, 181, 253, 0.55); letter-spacing: 0.08em; }

        /* build: frame slides in, border draws itself, handles pop, label types out */
        .bp-overlay:not([data-phase="exit"]) .bp-slide {
          animation: bpSlideIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0ms) both;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-fill {
          animation: bpFillIn 0.6s ease calc(var(--d, 0ms) + 250ms) both;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-rect {
          animation: bpDraw 0.75s linear calc(var(--d, 0ms) + 120ms) both;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-handle {
          animation: bpHandleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) calc(var(--d, 0ms) + 620ms) both;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-label {
          animation: bpLabelIn 0.3s ease calc(var(--d, 0ms) + 380ms) both;
        }
        .bp-overlay:not([data-phase="exit"]) .bp-text {
          animation: bpTypeIn var(--type, 600ms) linear calc(var(--d, 0ms) + 420ms) both;
        }
        @keyframes bpSlideIn { from { opacity: 0; transform: translateY(14px) scale(0.985); } to { opacity: 1; transform: none; } }
        @keyframes bpFillIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bpDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes bpHandleIn { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }
        @keyframes bpLabelIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bpTypeIn { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }

        /* exit: the exact same process backwards (bottom-most block leaves first) */
        .bp-overlay[data-phase="exit"] .bp-slide {
          animation: bpSlideOut 0.55s cubic-bezier(0.55, 0, 0.55, 0.2) calc(var(--e, 0ms) + var(--type, 600ms) * 0.75) both;
        }
        .bp-overlay[data-phase="exit"] .bp-fill {
          animation: bpFillOut 0.5s ease calc(var(--e, 0ms) + var(--type, 600ms) * 0.75) both;
        }
        .bp-overlay[data-phase="exit"] .bp-rect {
          animation: bpUndraw 0.75s linear calc(var(--e, 0ms) + 250ms) both;
        }
        .bp-overlay[data-phase="exit"] .bp-handle {
          animation: bpHandleOut 0.28s ease var(--e, 0ms) both;
        }
        .bp-overlay[data-phase="exit"] .bp-label {
          animation: bpLabelOut 0.22s ease calc(var(--e, 0ms) + var(--type, 600ms)) both;
        }
        .bp-overlay[data-phase="exit"] .bp-text {
          animation: bpTypeOut var(--type, 600ms) linear var(--e, 0ms) both;
        }
        @keyframes bpSlideOut { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(14px) scale(0.985); } }
        @keyframes bpFillOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes bpUndraw { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 1; } }
        @keyframes bpHandleOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0); } }
        @keyframes bpLabelOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes bpTypeOut { from { clip-path: inset(0 0 0 0); } to { clip-path: inset(0 100% 0 0); } }

        /* toolbar stays pinned to the viewport while the page scrolls */
        .bp-chrome {
          --field-w: min(78vw, 980px);
          --field-h: clamp(64px, 5.4vw, 82px);
          position: fixed;
          top: 12px;
          left: 0;
          right: 0;
          z-index: 201;
          display: flex;
          justify-content: flex-end;
          padding: 0 12px;
          pointer-events: none;
        }
        /* the sticky header is pinned to the viewport, so its wireframe lives in .bp-chrome (fixed) */
        .bp-hdr { position: absolute; pointer-events: none; }
        .bp-hdr .bp-label-inset { top: 6px; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-slide { animation: bpSlideIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0ms) both; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-fill { animation: bpFillIn 0.6s ease calc(var(--d, 0ms) + 250ms) both; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-rect { animation: bpDraw 0.75s linear calc(var(--d, 0ms) + 120ms) both; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-handle { animation: bpHandleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) calc(var(--d, 0ms) + 620ms) both; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-label { animation: bpLabelIn 0.3s ease calc(var(--d, 0ms) + 380ms) both; }
        .bp-chrome:not([data-phase="exit"]) .bp-hdr .bp-text { animation: bpTypeIn var(--type, 600ms) linear calc(var(--d, 0ms) + 420ms) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-slide { animation: bpSlideOut 0.55s cubic-bezier(0.55, 0, 0.55, 0.2) calc(var(--e, 0ms) + var(--type, 600ms) * 0.75) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-fill { animation: bpFillOut 0.5s ease calc(var(--e, 0ms) + var(--type, 600ms) * 0.75) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-rect { animation: bpUndraw 0.75s linear calc(var(--e, 0ms) + 250ms) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-handle { animation: bpHandleOut 0.28s ease var(--e, 0ms) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-label { animation: bpLabelOut 0.22s ease calc(var(--e, 0ms) + var(--type, 600ms)) both; }
        .bp-chrome[data-phase="exit"] .bp-hdr .bp-text { animation: bpTypeOut var(--type, 600ms) linear var(--e, 0ms) both; }
        .bp-toolbar {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 9px;
          white-space: nowrap;
          background: rgba(9, 9, 11, 0.94);
          border: 1px solid rgba(139, 92, 246, 0.38);
          color: #a1a1aa;
          font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 9.5px;
          line-height: 1.5;
          letter-spacing: 0.12em;
        }
        .bp-chrome:not([data-phase="exit"]) .bp-toolbar {
          animation: bpToolIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
        }
        .bp-chrome[data-phase="exit"] .bp-toolbar {
          animation: bpToolOut 0.4s ease both;
        }
        @keyframes bpToolIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
        @keyframes bpToolOut { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-8px); } }
        .bp-dot { width: 6px; height: 6px; background: #8b5cf6; box-shadow: 0 0 8px rgba(139, 92, 246, 0.8); }
        .bp-sep { color: #3f3f46; }
        .bp-tool-strong { color: #c4b5fd; font-weight: 700; }
        .bp-hint { color: #71717a; }
        @media (max-width: 480px) {
          .bp-hint { display: none; }
        }

        /* macOS-style cursor: glides in, clicks next to the text field, waits while the greeting
           types itself in, then drifts off. No selection marquee — the cursor creates only the field. */
        .bp-cursor { display: none; }
        @media (hover: hover) and (pointer: fine) and (min-width: 640px) {
          .bp-cursor {
            display: block;
            position: fixed;
            left: 84vw;
            top: 82vh;
            width: 34px;
            height: 41px;
            pointer-events: none;
            transform-origin: 2px 2px;
            filter: drop-shadow(0 5px 9px rgba(0, 0, 0, 0.55));
            opacity: 0;
          }
          .bp-cursor svg { display: block; width: 100%; height: 100%; }
          .bp-cursor path { fill: #0b0b0f; stroke: #fafafa; stroke-width: 2; stroke-linejoin: round; }
          .bp-chrome:not([data-phase="exit"]) .bp-cursor {
            animation: bpCursorShow ${CYCLE_MS}ms linear both;
          }
          .bp-chrome[data-phase="exit"] .bp-cursor {
            animation: bpCursorOut 2.4s linear 0.1s both;
          }
        }
        /* cursor timeline = BUILD_MS + HOLD_MS (6.2 s), keyed in real milliseconds so it stays locked
           to the text field: glide in (0.25 s) · reach the top-left corner of the future box
           (1.05 s) · press (1.2 s) and drag the rectangle open to its bottom-right corner (1.76 s) ·
           release (1.92 s) · glide inside the box (2.32 s) and click it (press 2.4 s, release 2.66 s
           — only now the caret appears and typing starts) · while the text types itself in, the
           cursor steps aside to (82vw, 63vh) (2.74–3.64 s) · the finished text stays ~2.5 s ·
           cursor clicks there (5.93–6.18 s; the click closes the box and starts the reverse) */
        @keyframes bpCursorShow {
          0% { left: 84vw; top: 82vh; scale: 0.7; opacity: 0; animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
          ${at(250)} { left: 84vw; top: 82vh; scale: 1; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          ${at(FIELD_AT - 150)} { left: calc(50% - var(--field-w) / 2); top: 43vh; scale: 1; opacity: 1; animation-timing-function: linear; }
          ${at(FIELD_AT)} { left: calc(50% - var(--field-w) / 2); top: 43vh; scale: 0.85; opacity: 1; animation-timing-function: linear; }
          ${at(FIELD_AT + 560)} { left: calc(50% + var(--field-w) / 2); top: calc(43vh + var(--field-h)); scale: 0.85; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          ${at(FIELD_AT + 720)} { left: calc(50% + var(--field-w) / 2); top: calc(43vh + var(--field-h)); scale: 1; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          ${at(FIELD_TYPE_AT - 260)} { left: calc(50% + 30vw); top: calc(43vh + var(--field-h) / 2); scale: 1; opacity: 1; animation-timing-function: linear; }
          ${at(FIELD_TYPE_AT - 180)} { left: calc(50% + 30vw); top: calc(43vh + var(--field-h) / 2); scale: 0.8; opacity: 1; animation-timing-function: linear; }
          ${at(FIELD_TYPE_AT - 40)} { left: calc(50% + 30vw); top: calc(43vh + var(--field-h) / 2); scale: 0.8; opacity: 1; animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1); }
          ${at(FIELD_TYPE_AT + 80)} { left: calc(50% + 30vw); top: calc(43vh + var(--field-h) / 2); scale: 1; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          ${at(FIELD_TYPE_AT + 160)} { left: calc(50% + 30vw); top: calc(43vh + var(--field-h) / 2); scale: 1; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          ${at(FIELD_TYPE_AT + 1060)} { left: 82vw; top: 63vh; scale: 1; opacity: 1; animation-timing-function: linear; }
          ${at(CYCLE_MS - 270)} { left: 82vw; top: 63vh; scale: 1; opacity: 1; animation-timing-function: linear; }
          ${at(CYCLE_MS - 220)} { left: 82vw; top: 63vh; scale: 0.8; opacity: 1; animation-timing-function: linear; }
          ${at(CYCLE_MS - 80)} { left: 82vw; top: 63vh; scale: 0.8; opacity: 1; animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1); }
          ${at(CYCLE_MS - 20)} { left: 82vw; top: 63vh; scale: 1; opacity: 1; animation-timing-function: linear; }
          100% { left: 82vw; top: 63vh; scale: 1; opacity: 1; }
        }
        /* after the click the cursor glides out past the right edge of the viewport, out of sight */
        @keyframes bpCursorOut {
          0% { left: 82vw; top: 63vh; scale: 1; opacity: 1; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
          78% { left: 106vw; top: 66vh; scale: 1; opacity: 1; animation-timing-function: linear; }
          100% { left: 106vw; top: 66vh; scale: 1; opacity: 0; }
        }
        /* the big Figma-style text box: the cursor drags it open from its top-left corner to its
           bottom-right corner (1.2 s → 1.76 s, width and height grow together with the drag),
           releases (handles + TEXT tag pop in), clicks inside (2.4 s → caret starts blinking) and
           the caret appears only once the cursor has clicked inside (2.58 s) and the greeting types
           itself in from 2.58 s to ~3.73 s while the cursor steps aside; the finished sentence then
           stays ~2.5 s. At BUILD_MS + HOLD_MS = 6.2 s the cursor (waiting aside) clicks and the
           reverse starts: the text untypes, the box fades/collapses, the cursor leaves the screen. */
        .bp-field { display: none; }
        @media (hover: hover) and (pointer: fine) and (min-width: 640px) {
          .bp-field {
            display: block;
            position: fixed;
            left: 50%;
            top: 43vh;
            width: var(--field-w);
            margin-left: calc(var(--field-w) / -2);
            pointer-events: none;
            font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          }
          .bp-field-slide { position: relative; transform-origin: 50% 50%; }
          .bp-field[data-on="false"] .bp-field-slide { visibility: hidden; }
          .bp-chrome[data-phase="exit"] .bp-field[data-on="true"] .bp-field-slide {
            animation: bpFieldOut 0.32s ease 0.5s both;
          }
          .bp-field-tag {
            position: absolute;
            left: -1px;
            bottom: calc(100% + 5px);
            display: inline-flex;
            padding: 1px 5px;
            white-space: nowrap;
            background: rgba(9, 9, 11, 0.92);
            border: 1px solid rgba(139, 92, 246, 0.4);
            color: #c4b5fd;
            font-size: 9px;
            line-height: 1.55;
            letter-spacing: 0.12em;
            animation: bpTagIn 0.25s ease ${FIELD_AT + 740}ms both;
          }
          .bp-field-box {
            position: relative;
            display: flex;
            align-items: center;
            box-sizing: border-box;
            width: 100%;
            height: var(--field-h);
            padding: 0 clamp(16px, 2vw, 28px);
            overflow: hidden;
            font-size: clamp(18px, 2.5vw, 32px);
            background: rgba(9, 9, 11, 0.9);
            border: 1px solid rgba(167, 139, 250, 0.9);
            box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.16), 0 30px 70px -28px rgba(0, 0, 0, 0.9), 0 0 46px -14px rgba(139, 92, 246, 0.4);
            /* the box grows out of its top-left corner in sync with the cursor's linear drag (15% → 22% of 8 s) */
            animation: bpFieldDraw 0.56s linear ${FIELD_AT}ms both;
          }
          .bp-field-text {
            display: block;
            flex: none;
            height: 1.25em;
            line-height: 1.25em;
            overflow: hidden;
            white-space: nowrap;
            font-size: 1em;
            font-weight: 500;
            letter-spacing: 0;
            color: #fafafa;
            width: calc(var(--chars, 30) * 1ch);
          }
          .bp-chrome:not([data-phase="exit"]) .bp-field-text {
            animation: bpFieldType ${FIELD_TYPE_MS}ms steps(var(--chars, 30), end) ${FIELD_TYPE_AT}ms both;
          }
          .bp-chrome[data-phase="exit"] .bp-field[data-on="true"] .bp-field-text {
            animation: bpFieldUntype 0.6s steps(var(--chars, 30), end) 0.05s both;
          }
          .bp-field-caret {
            display: block;
            flex: none;
            width: 2px;
            height: 1.15em;
            margin-left: 2px;
            background: #c4b5fd;
            opacity: 0;
            animation: bpCaret 1s step-end ${FIELD_TYPE_AT}ms infinite;
          }
          .bp-field .bp-handle { animation: bpHandleIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1) ${FIELD_AT + 740}ms both; }
          .bp-chrome[data-phase="exit"] .bp-field[data-on="true"] .bp-handle {
            animation: bpHandleOut 0.28s ease 0.5s both;
          }
        }
        @keyframes bpFieldDraw { from { width: 0; height: 0; } to { width: 100%; height: var(--field-h); } }
        @keyframes bpTagIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @keyframes bpFieldOut { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(6px) scale(0.97); } }
        @keyframes bpFieldType { from { width: 0; } to { width: calc(var(--chars, 30) * 1ch); } }
        @keyframes bpFieldUntype { from { width: calc(var(--chars, 30) * 1ch); } to { width: 0; } }
        @keyframes bpCaret { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }

        @media (prefers-reduced-motion: reduce) {
          .about-frame { transform: none !important; transition: none !important; }
          .about-bw { filter: none !important; transition: none !important; }
          .about-color { display: none !important; }
          .about-skeleton { transition: none !important; }
          .about-reveal { opacity: 1 !important; transform: none !important; filter: none !important; transition: none !important; }
          .bp-overlay, .bp-overlay *, .bp-chrome, .bp-chrome * { animation: none !important; transition: none !important; }
          .bp-cursor, .bp-field { display: none !important; }
        }
      `}</style>
    </section>
  );
}
