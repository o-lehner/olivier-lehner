"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { HAPPY_GIFS, HYPE_GIFS, SAD_GIFS, type DonateGif } from "@/lib/donateGifs";

// Donate modal shared by the desktop header and the mobile footer. One overlay (`.donate-layer`)
// whose look morphs smoothly between three phases instead of swapping screens:
//  - idle:    payment panel in the middle; 8 reaction gifs (shocked / confused / side-eye) float
//             around it, on a jittered grid in the free bands around the panel (never overlapping)
//  - thanks:  the modal was closed after a payment link was opened. The panel shrinks away while
//             the very same 8 gif slots glide + grow into a big full-screen scatter and crossfade
//             into the happy gifs (4 more pop in). "O JA!!! DZIĘKI BARDZO :O" is visible from the
//             start; closing stays locked for 5 s; then the bottom "click anywhere to exit" hint
//             appears and a click (or Esc) starts the animated pop-down exit
//  - sad:     the modal was closed without touching any payment link. Panel shrinks away, backdrop
//             blends into greyscale, the same 8 slots glide + grow and crossfade into the sad gifs
//             scattered over the whole screen; no text except the bottom hint; any click dismisses
//             (animated: gifs pop down one by one while the layer fades)

type Phase = "idle" | "thanks" | "sad";
type Variant = "desktop" | "mobile";

type Flip = { id: number; dx: number; dy: number; s: number };
type Spot = { gif: DonateGif; x: number; y: number; w: number; rot: number; dx: number; dy: number; dur: number; delay: number; flip?: Flip };
type Rect = { x0: number; y0: number; x1: number; y1: number };

const THANKS_MIN_MS = 5000; // closing stays locked for 5 s (gifs only); then the bottom hint appears
const FINALE_OUT_MS = 860; // gifs pop down (staggered) + layer fades before the state resets
const PANEL_OUT_MS = 500; // payment panel shrink/fade when a finale takes over

const COPY = {
  pl: {
    dialogLabel: "Wesprzyj projekt",
    closeBtn: "Zamknij",
    title: "WESPRZYJ",
    stripeAria: "Wesprzyj przez Stripe (karta, Apple Pay, Google Pay, BLIK) — otwiera się w nowej karcie",
    paypalAria: "Wesprzyj przez PayPal — otwiera się w nowej karcie",
    note: "Dzięki za wsparcie! c:",
    clickedHint: "Dokończ płatność w nowej karcie, a potem wróć tutaj i zamknij to okno.",
    thanksHead: "O JA!!! DZIĘKI BARDZO :O",
    dismiss: "kliknij gdziekolwiek, żeby wyjść",
  },
  en: {
    dialogLabel: "Support the project",
    closeBtn: "Close",
    title: "SUPPORT",
    stripeAria: "Support via Stripe (card, Apple Pay, Google Pay) — opens in a new tab",
    paypalAria: "Support via PayPal — opens in a new tab",
    note: "Thanks for your support! c:",
    clickedHint: "Finish the payment in the new tab, then come back here and close this window.",
    thanksHead: "OH WOW!!! THANK YOU SO MUCH :O",
    dismiss: "click anywhere to exit",
  },
} as const;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function spot(gif: DonateGif, x: number, y: number, w: number): Spot {
  return {
    gif,
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    rot: Math.round(rand(-4, 4)),
    dx: Math.round(rand(3, 6)),
    dy: Math.round(rand(3, 6)),
    dur: +rand(3.2, 4.6).toFixed(2),
    delay: +rand(0, 0.8).toFixed(2),
  };
}

// Places gifs on a jittered grid inside `area`. Cells never overlap, so no gif can cover another
// one, while every gif is scaled up to (almost) fill its cell — big and fully visible, yet the
// order of cells/gifs, the tilt and the exact position are random on every open.
function gridSpots(gifs: DonateGif[], area: Rect, gap: number): Spot[] {
  const n = gifs.length;
  const areaW = area.x1 - area.x0;
  const areaH = area.y1 - area.y0;
  if (!n || areaW < 48 || areaH < 48) return [];

  // pick the cols × rows grid that gives the largest cells (small penalty for empty cells)
  let cols = 1;
  let rows = n;
  let best = -Infinity;
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c);
    const cw = (areaW - gap * (c - 1)) / c;
    const ch = (areaH - gap * (r - 1)) / r;
    if (cw < 24 || ch < 24) continue;
    const score = Math.min(cw, ch) - (c * r - n) * 3;
    if (score > best) {
      best = score;
      cols = c;
      rows = r;
    }
  }
  const cw = (areaW - gap * (cols - 1)) / cols;
  const ch = (areaH - gap * (rows - 1)) / rows;
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ x: area.x0 + c * (cw + gap), y: area.y0 + r * (ch + gap) });
  }

  const order = [...gifs].sort(() => Math.random() - 0.5);
  const chosen = cells.sort(() => Math.random() - 0.5).slice(0, n);

  return order.map((gif, i) => {
    const cell = chosen[i];
    const ratio = gif.h / gif.w;
    // 0.76–0.9 of the cell leaves room for the tilt, the float and a little jitter
    const w = Math.max(36, Math.min(cw, ch / ratio) * rand(0.76, 0.9));
    const h = w * ratio;
    const slackX = Math.max(0, cw - w);
    const slackY = Math.max(0, ch - h);
    const s = spot(gif, cell.x + slackX / 2 + rand(-0.25, 0.25) * slackX, cell.y + slackY / 2 + rand(-0.25, 0.25) * slackY, w);
    s.dx = 3;
    s.dy = 3;
    s.dur = +rand(3.2, 4.6).toFixed(2);
    return s;
  });
}

// Reaction gifs around the modal panel: only in the free bands left / right / above / below it
// (disjoint areas, nothing covers the panel), distributed by band area and laid out on a grid.
function makeSpots(gifs: DonateGif[], panel: DOMRect, vw: number, vh: number): Spot[] {
  const p = Math.max(12, Math.round(Math.min(vw, vh) * 0.018));
  const gap = p;
  const bands: Rect[] = [
    { x0: p, y0: p, x1: panel.left - gap, y1: vh - p }, // left of the panel
    { x0: panel.right + gap, y0: p, x1: vw - p, y1: vh - p }, // right of the panel
    { x0: panel.left, y0: p, x1: panel.right, y1: panel.top - gap }, // above the panel
    { x0: panel.left, y0: panel.bottom + gap, x1: panel.right, y1: vh - p }, // below the panel
  ]
    .filter((b) => b.x1 - b.x0 >= 90 && b.y1 - b.y0 >= 90)
    .sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0));

  const n = gifs.length;
  if (!bands.length) return [];
  const use = bands.slice(0, Math.min(bands.length, n));
  const counts = use.map(() => 1);
  const areas = use.map((b) => (b.x1 - b.x0) * (b.y1 - b.y0));
  for (let left = n - use.length; left > 0; left--) {
    let bi = 0;
    let top = -1;
    for (let i = 0; i < use.length; i++) {
      const v = areas[i] / (counts[i] + 1);
      if (v > top) {
        top = v;
        bi = i;
      }
    }
    counts[bi]++;
  }

  const order = [...gifs].sort(() => Math.random() - 0.5);
  const out: Spot[] = [];
  let k = 0;
  use.forEach((band, i) => {
    out.push(...gridSpots(order.slice(k, k + counts[i]), band, Math.min(gap, 14)));
    k += counts[i];
  });
  return out;
}

// Full-screen finale (thank-you / sad): big gifs on a jittered grid over the whole viewport,
// with the bottom strip reserved for the caption / hint.
function makeScatter(gifs: DonateGif[], vw: number, vh: number, reserveBottom: number): Spot[] {
  const p = Math.max(10, Math.round(Math.min(vw, vh) * 0.018));
  return gridSpots(gifs, { x0: p, y0: p, x1: vw - p, y1: vh - reserveBottom }, Math.max(10, Math.round(p * 0.8)));
}

function GifMedia({ gif, onReady }: { gif: DonateGif; onReady?: () => void }) {
  const style = { aspectRatio: `${gif.w} / ${gif.h}` } as CSSProperties;
  if (gif.kind === "img") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={gif.src} alt="" draggable={false} style={style} onLoad={onReady} />;
  }
  return <video src={gif.src} autoPlay loop muted playsInline preload="auto" style={style} onLoadedData={onReady} onCanPlay={onReady} />;
}

// One persistent gif slot. When the phase changes the same DOM node moves to its new spot with a
// FLIP transform: it is rendered at the new layout position, inverted back to the old rect with
// translate+scale (transition off), then released so only `transform` animates — fully composited,
// no left/top/width animation (those caused layout + repaint on every frame and looked janky).
function SlotGif({ s, i, prev }: { s: Spot; i: number; prev: DonateGif | null }) {
  const swap = !!prev && prev.src !== s.gif.src;
  const curSrc = s.gif.src;
  const flip = s.flip;
  const [doneId, setDoneId] = useState<number | null>(null);
  // the old media stays fully visible until the new one has decoded its first frame (preloaded
  // while idle), so a swap can never flash a blank/black tile
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const swapped = swap && readySrc === curSrc;

  useEffect(() => {
    if (!flip || doneId === flip.id) return;
    let r2 = 0;
    // two frames: paint the inverted state first, then transition to the identity transform
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setDoneId(flip.id));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [flip, doneId]);

  useEffect(() => {
    if (!swap || swapped) return;
    // fallback: never keep the old gif if the new media is slow to report readiness
    const t = setTimeout(() => setReadySrc(curSrc), 450);
    return () => clearTimeout(t);
  }, [swap, swapped, curSrc]);

  const inverted = !!flip && doneId !== flip.id;
  return (
    <span
      className={`donate-gif${inverted ? " is-flip-prep" : ""}`}
      data-swap={swapped}
      style={
        {
          left: s.x,
          top: s.y,
          width: s.w,
          transform: inverted && flip ? `translate3d(${flip.dx.toFixed(2)}px, ${flip.dy.toFixed(2)}px, 0) scale(${flip.s.toFixed(4)})` : undefined,
          "--i": i,
          "--rot": `${s.rot}deg`,
          "--dx": `${s.dx}px`,
          "--dy": `${s.dy}px`,
          "--dur": `${s.dur}s`,
          "--delay": `${s.delay}s`,
        } as CSSProperties
      }
    >
      <span className="donate-gif-in">
        <span className="donate-gif-float">
          {swap && prev && (
            <span className="donate-gif-prev" aria-hidden="true">
              <GifMedia gif={prev} />
            </span>
          )}
          <span className="donate-gif-cur">
            <GifMedia gif={s.gif} onReady={swap ? () => setReadySrc(curSrc) : undefined} />
          </span>
        </span>
      </span>
    </span>
  );
}

export default function DonateModal({ open, onClose, variant = "desktop" }: { open: boolean; onClose: () => void; variant?: Variant }) {
  const { lang } = useLang();
  const c = COPY[lang];
  const [phase, setPhase] = useState<Phase>("idle");
  const [attempted, setAttempted] = useState(false);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [prevGifs, setPrevGifs] = useState<DonateGif[]>([]);
  const [ghosts, setGhosts] = useState<Spot[]>([]);
  const [panelLeaving, setPanelLeaving] = useState(false);
  const [thanksReady, setThanksReady] = useState(false);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const spotsRef = useRef<Spot[]>([]);
  const gifsRef = useRef<DonateGif[]>([]);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ghostTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const flipSeq = useRef(0);
  const openerRef = useRef<HTMLElement | null>(null);

  const finish = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (panelTimer.current) {
      clearTimeout(panelTimer.current);
      panelTimer.current = null;
    }
    if (ghostTimer.current) {
      clearTimeout(ghostTimer.current);
      ghostTimer.current = null;
    }
    spotsRef.current = [];
    gifsRef.current = [];
    setClosing(false);
    setPanelLeaving(false);
    setPhase("idle");
    setThanksReady(false);
    setAttempted(false);
    setSpots([]);
    setPrevGifs([]);
    setGhosts([]);
    onClose();
    // return keyboard focus to the button that opened the modal
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
  }, [onClose]);

  // finale screens do not vanish: gifs pop down one after another, then the layer fades and resets
  const dismiss = useCallback(() => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(finish, FINALE_OUT_MS);
  }, [closing, finish]);

  // closing while idle: paid (a payment link was opened) → thank-you, otherwise → sad screen.
  // The finale scatter (and every slot's FLIP offset) is computed right here, in the same batch as
  // the phase change, so the gifs start moving in the very next frame instead of after a rAF gap.
  const requestClose = useCallback(() => {
    if (phase === "idle") {
      const next: Phase = attempted ? "thanks" : "sad";
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const reserve = (base: number) => Math.round(Math.min(base, vh * 0.3));
      const following = next === "thanks" ? makeScatter(HAPPY_GIFS, vw, vh, reserve(vw < 640 ? 128 : 190)) : makeScatter(SAD_GIFS, vw, vh, 56);
      const prevSpots = spotsRef.current;
      const morphId = ++flipSeq.current;
      following.forEach((sp, i) => {
        const old = prevSpots[i];
        if (old && i < gifsRef.current.length) {
          sp.rot = old.rot;
          sp.delay = old.delay;
          sp.flip = { id: morphId, dx: old.x - sp.x, dy: old.y - sp.y, s: old.w / sp.w };
        }
      });
      const gone = prevSpots.slice(following.length);
      if (ghostTimer.current) clearTimeout(ghostTimer.current);
      if (gone.length) {
        setGhosts(gone);
        ghostTimer.current = setTimeout(() => {
          ghostTimer.current = null;
          setGhosts([]);
        }, 520);
      } else {
        setGhosts([]);
      }
      setPrevGifs(gifsRef.current);
      gifsRef.current = following.map((sp) => sp.gif);
      spotsRef.current = following;
      setSpots(following);
      setPanelLeaving(true);
      if (panelTimer.current) clearTimeout(panelTimer.current);
      panelTimer.current = setTimeout(() => {
        panelTimer.current = null;
        setPanelLeaving(false);
      }, PANEL_OUT_MS);
      setPhase(next);
      return;
    }
    if (phase === "thanks") {
      if (thanksReady && !closing) dismiss(); // locked during the first 5 s (gifs only)
      return;
    }
    if (!closing) dismiss(); // sad: any click dismisses (gifs pop down first)
  }, [phase, attempted, thanksReady, closing, dismiss]);

  // idle spots: reaction gifs around the panel once it is laid out (fresh random layout on every open).
  // The finale scatter is computed synchronously in requestClose instead.
  useEffect(() => {
    if (!open || phase !== "idle") return;
    let raf = 0;
    raf = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const next = makeSpots(HYPE_GIFS, panel.getBoundingClientRect(), window.innerWidth, window.innerHeight);
      spotsRef.current = next;
      setPrevGifs(gifsRef.current);
      gifsRef.current = next.map((sp) => sp.gif);
      setSpots(next);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, phase]);

  // while the payment panel is open, warm up the finale gifs (HTTP cache + first decoded frame) so
  // the swap from reaction gifs to sad / happy gifs happens instantly, without blank tiles
  useEffect(() => {
    if (!open) return;
    const warm: HTMLVideoElement[] = [];
    for (const gif of [...SAD_GIFS, ...HAPPY_GIFS]) {
      if (gif.kind === "img") {
        const img = new Image();
        img.src = gif.src;
      } else {
        const v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.src = gif.src;
        v.load();
        warm.push(v);
      }
    }
    return () => {
      // drop the preloaders once the modal state resets (they are only helpers)
      warm.length = 0;
    };
  }, [open]);

  // thank-you: closing is unlocked after THANKS_MIN_MS of gifs, when the bottom hint appears
  useEffect(() => {
    if (!open || phase !== "thanks") return;
    const id = setTimeout(() => setThanksReady(true), THANKS_MIN_MS);
    return () => clearTimeout(id);
  }, [open, phase]);

  // Esc follows the same rules as clicking; Tab stays inside the dialog while it is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        requestClose();
        return;
      }
      if (e.key !== "Tab") return;
      const layer = layerRef.current;
      if (!layer) return;
      const focusables = [...layer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !layer.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !layer.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestClose]);

  // move keyboard focus into the dialog on open (and remember who opened it)
  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    openerRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    const id = requestAnimationFrame(() => {
      const layer = layerRef.current;
      if (!layer) return;
      const target = layer.querySelector<HTMLElement>(".donate-panel a[href], .donate-panel button") ?? layer;
      target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  // safety: drop pending timers if the component goes away mid-animation
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      if (panelTimer.current) clearTimeout(panelTimer.current);
      if (ghostTimer.current) clearTimeout(ghostTimer.current);
    },
    []
  );

  if (!open) return null;

  // PL has 4 badges (2×2 on phones), EN has 3 (one row on phones) — both become one flex row on sm+
  const badgeBox =
    "inline-flex h-[42px] min-w-0 items-center justify-center rounded-[10px] transition-transform duration-200 group-hover:scale-[1.03] sm:h-[46px] sm:min-w-[84px] sm:flex-1 sm:max-w-[120px] " +
    (lang === "pl" ? "basis-[calc(50%-4px)] sm:basis-auto" : "flex-1");
  const badgeCls = `${badgeBox} bg-white px-3 py-2 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] sm:px-5`;

  return (
    <div
      ref={layerRef}
      tabIndex={-1}
      className={`donate-layer ${variant === "desktop" ? "hidden sm:flex" : "flex sm:hidden"} p-3 outline-none sm:p-4`}
      data-phase={phase}
      data-ready={thanksReady}
      data-closing={closing}
      role="dialog"
      aria-modal="true"
      aria-label={phase === "thanks" ? c.thanksHead : c.dialogLabel}
      onClick={(e) => {
        const t = e.target as Element;
        if (t.closest && t.closest(".donate-panel")) return;
        requestClose();
      }}
    >
      {/* three static backdrops crossfading by opacity (animating backdrop-filter itself was the jank) */}
      <div className="donate-backdrop donate-bd-idle" aria-hidden="true" />
      <div className="donate-backdrop donate-bd-sad" aria-hidden="true" />
      <div className="donate-backdrop donate-bd-thanks" aria-hidden="true" />
      <div className="donate-glow" aria-hidden="true" />

      <div className="donate-scatter" aria-hidden="true">
        {ghosts.map((s, i) => (
          <span key={`ghost-${i}`} className="donate-gif donate-ghost" style={{ left: s.x, top: s.y, width: s.w, "--rot": `${s.rot}deg`, "--dx": `${s.dx}px`, "--dy": `${s.dy}px` } as CSSProperties}>
            <span className="donate-gif-in">
              <span className="donate-gif-float">
                <GifMedia gif={s.gif} />
              </span>
            </span>
          </span>
        ))}
        {spots.map((s, i) => (
          <SlotGif key={i} s={s} i={i} prev={prevGifs[i] ?? null} />
        ))}
      </div>

      {(phase === "idle" || panelLeaving) && (
        <div
          ref={panelRef}
          data-leaving={panelLeaving}
          className="donate-panel relative z-10 max-h-[78vh] w-full max-w-[460px] overflow-y-auto rounded-[16px] border border-[#8b5cf6]/30 bg-[#0f0f10] shadow-[0_0_90px_-28px_rgba(139,92,246,0.6),0_34px_80px_-28px_rgba(0,0,0,0.95)] sm:max-h-[90vh]"
        >
          {/* accent hairline + soft violet bloom in the corner */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent" />
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[#8b5cf6]/15 blur-3xl" />

          <div className="relative flex items-center justify-between gap-3 border-b border-[#27272a] px-4 py-3 sm:px-5 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span aria-hidden className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8b5cf6] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8b5cf6]" />
              </span>
              <span className="truncate font-mono text-[11px] font-bold tracking-[0.22em] text-zinc-200">{c.title}</span>
            </div>
            <button
              onClick={requestClose}
              aria-label={c.closeBtn}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#27272a] bg-[#09090b] text-[18px] leading-none text-zinc-400 transition-colors hover:border-[#8b5cf6]/60 hover:bg-[#18181b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]/60 sm:h-9 sm:w-9"
            >
              ×
            </button>
          </div>

          <div className="relative grid gap-2.5 p-4 sm:gap-3 sm:p-5">
            {/* 01 · Stripe — card / Apple Pay / Google Pay */}
            <a
              href="https://donate.stripe.com/5kQ5kDfGIbj18C4b4Qao801"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={c.stripeAria}
              onClick={() => setAttempted(true)}
              className="group flex flex-col items-center justify-center rounded-[12px] border border-[#27272a] bg-gradient-to-b from-[#151518] to-[#0c0c0f] px-3 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8b5cf6]/55 hover:shadow-[0_12px_36px_-16px_rgba(139,92,246,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]/60"
            >
              <span className="flex w-full flex-wrap items-center justify-center gap-2 sm:gap-3">
                <span className={badgeCls}><span className="whitespace-nowrap text-[17px] font-bold leading-none tracking-tight text-black sm:text-[18px]">{"\uF8FF Pay"}</span></span>
                <span className={badgeCls}><span className="whitespace-nowrap text-[17px] font-bold leading-none tracking-tight sm:text-[18px]"><span className="text-[#4285F4]">G</span><span className="text-black"> Pay</span></span></span>
                <span className={badgeCls}><svg width="28" height="18" viewBox="0 0 20 14" fill="none" className="shrink-0"><rect x="0.5" y="0.5" width="19" height="13" rx="2" stroke="black" strokeOpacity="0.15" /><rect x="1" y="4.5" width="18" height="3" fill="black" /><rect x="2.5" y="9.8" width="6" height="3" rx="0.7" fill="black" fillOpacity="0.12" /></svg></span>
                {/* BLIK badge only in the Polish version */}
                {lang === "pl" && (
                  <span className={badgeBox}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/blik.svg"
                      alt="BLIK"
                      draggable={false}
                      className="h-full w-auto max-w-full rounded-[10px] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </span>
                )}
              </span>
            </a>

            {/* 02 · PayPal */}
            <a
              href="https://paypal.me/OlivierLehner2006"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={c.paypalAria}
              onClick={() => setAttempted(true)}
              className="group flex flex-col items-center justify-center rounded-[12px] border border-[#27272a] bg-gradient-to-b from-[#151518] to-[#0c0c0f] px-3 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8b5cf6]/55 hover:shadow-[0_12px_36px_-16px_rgba(139,92,246,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]/60"
            >
              <span className="inline-flex h-[42px] w-full max-w-[260px] items-center justify-center rounded-[10px] bg-white px-8 py-2 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] transition-transform duration-200 group-hover:scale-[1.03] sm:h-[46px]"><span className="text-[17px] font-bold italic leading-none tracking-tight sm:text-[18px]"><span className="text-[#003087]">Pay</span><span className="text-[#009CDE]">Pal</span></span></span>
            </a>

            {attempted && (
              <p className="rounded-[10px] border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-3 py-2 text-center font-mono text-[11px] leading-4 text-[#c4b5fd]">
                {c.clickedHint}
              </p>
            )}

            <p className="pt-0.5 text-center font-mono text-[10px] tracking-[0.06em] text-zinc-500">{c.note}</p>
          </div>
        </div>
      )}

      {/* paid: heading from the very start; the hint (and the unlock) comes after 5 s */}
      {phase === "thanks" && (
        <div className="donate-thanks-caption">
          <h3 className="donate-thanks-head font-mono font-bold tracking-[-0.03em] text-[28px] sm:text-[48px] leading-[1.02] text-white">{c.thanksHead}</h3>
        </div>
      )}
      {phase === "thanks" && thanksReady && <span className="donate-bottom-hint">{c.dismiss}</span>}
      {phase === "sad" && <span className="donate-bottom-hint">{c.dismiss}</span>}
    </div>
  );
}
