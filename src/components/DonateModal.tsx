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

type Spot = { gif: DonateGif; x: number; y: number; w: number; rot: number; dx: number; dy: number; dur: number; delay: number };
type Rect = { x0: number; y0: number; x1: number; y1: number };

const THANKS_MIN_MS = 5000; // closing stays locked for 5 s (gifs only); then the bottom hint appears
const FINALE_OUT_MS = 860; // gifs pop down (staggered) + layer fades before the state resets
const PANEL_OUT_MS = 380; // payment panel shrink/fade when a finale takes over

const COPY = {
  pl: {
    dialogLabel: "Wesprzyj projekt",
    closeBtn: "Zamknij",
    title: "WESPRZYJ — WYBIERZ METODĘ",
    note: "Dzięki za wsparcie! c:",
    clickedHint: "Dokończ płatność w nowej karcie, a potem wróć tutaj i zamknij to okno.",
    thanksHead: "O JA!!! DZIĘKI BARDZO :O",
    dismiss: "kliknij gdziekolwiek, żeby wyjść",
  },
  en: {
    dialogLabel: "Support the project",
    closeBtn: "Close",
    title: "SUPPORT — CHOOSE METHOD",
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

function GifMedia({ gif }: { gif: DonateGif }) {
  const style = { aspectRatio: `${gif.w} / ${gif.h}` } as CSSProperties;
  if (gif.kind === "img") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={gif.src} alt="" draggable={false} style={style} />;
  }
  return <video src={gif.src} autoPlay loop muted playsInline preload="auto" style={style} />;
}

// One persistent gif slot. When the phase changes the same DOM node glides/sizes to its new spot
// (CSS transitions on left/top/width) while the old media crossfades into the new one.
function SlotGif({ s, i, prev }: { s: Spot; i: number; prev: DonateGif | null }) {
  const swap = !!prev && prev.src !== s.gif.src;
  return (
    <span
      className="donate-gif"
      data-swap={swap}
      style={
        {
          left: s.x,
          top: s.y,
          width: s.w,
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
            <GifMedia gif={s.gif} />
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
  }, [onClose]);

  // finale screens do not vanish: gifs pop down one after another, then the layer fades and resets
  const dismiss = useCallback(() => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(finish, FINALE_OUT_MS);
  }, [closing, finish]);

  // closing while idle: paid (a payment link was opened) → thank-you, otherwise → sad screen.
  // The panel is kept mounted for a moment so it can shrink away while the gifs morph.
  const requestClose = useCallback(() => {
    if (phase === "idle") {
      setPanelLeaving(true);
      if (panelTimer.current) clearTimeout(panelTimer.current);
      panelTimer.current = setTimeout(() => {
        panelTimer.current = null;
        setPanelLeaving(false);
      }, PANEL_OUT_MS);
      setPhase(attempted ? "thanks" : "sad");
      return;
    }
    if (phase === "thanks") {
      if (thanksReady && !closing) dismiss(); // locked during the first 5 s (gifs only)
      return;
    }
    if (!closing) dismiss(); // sad: any click dismisses (gifs pop down first)
  }, [phase, attempted, thanksReady, closing, dismiss]);

  // spots: reaction gifs around the panel in idle, big scatter for the finales. Slots keep their
  // index so the existing gif elements can glide from one layout into the other.
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    raf = requestAnimationFrame(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let next: Spot[] = [];
      if (phase === "idle") {
        const panel = panelRef.current;
        if (!panel) return;
        next = makeSpots(HYPE_GIFS, panel.getBoundingClientRect(), vw, vh);
      } else {
        next = phase === "thanks" ? makeScatter(HAPPY_GIFS, vw, vh, vw < 640 ? 156 : 190) : makeScatter(SAD_GIFS, vw, vh, 56);
        // keep tilt + pop timing of slots that already exist so nothing snaps while morphing
        next.forEach((s, i) => {
          const old = spotsRef.current[i];
          if (old && i < gifsRef.current.length) {
            s.rot = old.rot;
            s.delay = old.delay;
          }
        });
      }
      // extra slots (e.g. the 9th reaction gif when only 8 sad gifs follow) fade out as ghosts
      const gone = spotsRef.current.slice(next.length);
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
      spotsRef.current = next;
      setPrevGifs(gifsRef.current);
      gifsRef.current = next.map((s) => s.gif);
      setSpots(next);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, phase]);

  // thank-you: closing is unlocked after THANKS_MIN_MS of gifs, when the bottom hint appears
  useEffect(() => {
    if (!open || phase !== "thanks") return;
    const id = setTimeout(() => setThanksReady(true), THANKS_MIN_MS);
    return () => clearTimeout(id);
  }, [open, phase]);

  // Esc follows the same rules as clicking
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestClose]);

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

  return (
    <div
      className={`donate-layer ${variant === "desktop" ? "hidden sm:flex" : "flex sm:hidden"} items-center justify-center p-4`}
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
      <div className="donate-backdrop" aria-hidden="true" />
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
          className="donate-panel relative z-10 w-full max-w-[520px] max-h-[90vh] overflow-auto border border-[#27272a] bg-[#0f0f10] rounded-[12px] overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-[#27272a] bg-[#18181b] px-4 py-3">
            <span className="text-[11px] font-mono tracking-widest text-zinc-400">{c.title}</span>
            <button onClick={requestClose} className="text-zinc-500 hover:text-white text-[18px] leading-none px-1" aria-label={c.closeBtn}>
              ×
            </button>
          </div>
          <div className="grid gap-2.5 p-3">
            <a
              href="https://donate.stripe.com/5kQ5kDfGIbj18C4b4Qao801"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAttempted(true)}
              className="flex flex-col items-center justify-center border border-[#27272a] bg-[#09090b] hover:border-[#8b5cf6]/40 hover:bg-[#18181b] py-5 px-3 transition-colors group"
            >
              <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap w-full">
                <span className="inline-flex items-center justify-center rounded-[10px] bg-white px-5 py-2 h-[46px] flex-1 min-w-[92px] max-w-[120px]"><span className="text-[18px] font-bold tracking-tight text-black leading-none">{"\uF8FF Pay"}</span></span>
                <span className="inline-flex items-center justify-center rounded-[10px] bg-white px-5 py-2 h-[46px] flex-1 min-w-[92px] max-w-[120px] gap-0.5"><span className="text-[18px] font-bold tracking-tight leading-none"><span className="text-[#4285F4]">G</span><span className="text-black"> Pay</span></span></span>
                <span className="inline-flex items-center justify-center rounded-[10px] bg-white px-4 py-2 h-[46px] flex-1 min-w-[92px] max-w-[120px]"><svg width="28" height="18" viewBox="0 0 20 14" fill="none" className="shrink-0"><rect x="0.5" y="0.5" width="19" height="13" rx="2" stroke="black" strokeOpacity="0.15" /><rect x="1" y="4.5" width="18" height="3" fill="black" /><rect x="2.5" y="9.8" width="6" height="3" rx="0.7" fill="black" fillOpacity="0.12" /></svg></span>
              </div>
            </a>
            <a
              href="https://paypal.me/OlivierLehner2006"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAttempted(true)}
              className="flex flex-col items-center justify-center border border-[#27272a] bg-[#09090b] hover:border-[#8b5cf6]/40 hover:bg-[#18181b] py-5 px-3 transition-colors group"
            >
              <span className="inline-flex items-center justify-center rounded-[10px] bg-white px-8 py-2 h-[46px] w-full max-w-[260px]"><span className="text-[18px] font-bold italic tracking-tight leading-none"><span className="text-[#003087]">Pay</span><span className="text-[#009CDE]">Pal</span></span></span>
            </a>
            {attempted && <p className="text-[10px] font-mono leading-relaxed text-[#a78bfa] px-1 text-center">{c.clickedHint}</p>}
            <p className="text-[10px] font-mono leading-relaxed text-zinc-600 px-1 text-center">{c.note}</p>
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
