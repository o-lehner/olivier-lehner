"use client";
import { useState } from "react";
import { useLang, t } from "@/lib/i18n";
import DonateModal from "@/components/DonateModal";

export default function Footer() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const tr = (k: keyof typeof t) => t[k][lang];
  return (
    <>
      {/* mobile only fixed bar — hidden on desktop (desktop has header controls) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 mt-8 border-t border-[#27272a] bg-[#09090b]/95 backdrop-blur supports-[backdrop-filter]:bg-[#09090b]/80 sm:hidden">
        <div className="mx-auto w-full max-w-[1080px] px-3 py-2.5 flex items-center justify-between gap-1.5">
          {/* lang switch */}
          <div className="flex items-center border border-[#27272a] text-[11px] font-mono shrink-0">
            <button
              onClick={() => setLang("pl")}
              className={`px-2.5 py-1.5 tracking-widest transition-colors ${lang === "pl" ? "bg-[#8b5cf6] text-white" : "text-zinc-500 hover:text-zinc-200 hover:bg-[#18181b]"}`}
            >
              PL
            </button>
            <div className="w-px h-4 bg-[#27272a]" />
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1.5 tracking-widest transition-colors ${lang === "en" ? "bg-[#8b5cf6] text-white" : "text-zinc-500 hover:text-zinc-200 hover:bg-[#18181b]"}`}
            >
              EN
            </button>
          </div>

          <div className="flex items-center min-w-0 flex-1 justify-center px-1">
            <span className="text-[8px] sm:text-[10px] font-mono tracking-[0.12em] text-zinc-500 whitespace-nowrap">© 2026 <a href="https://www.linkedin.com/in/olivier-lehner/" target="_blank" rel="noopener noreferrer">OLIVIER LEHNER</a></span>
          </div>

          <div className="relative group/kot shrink-0">
            <button
              onClick={() => setOpen(true)}
              className="relative z-10 inline-flex items-center gap-2 bg-white text-black border border-white px-3.5 py-2 text-[11px] tracking-widest font-mono font-bold rounded-[6px] shadow-[0_0_14px_rgba(139,92,246,0.35),0_0_0_1px_rgba(139,92,246,0.25)] ring-1 ring-[#8b5cf6]/20 animate-[donateGlow_2.2s_ease-in-out_infinite] hover:bg-[#8b5cf6] hover:text-white hover:border-[#8b5cf6] hover:shadow-[0_0_24px_rgba(139,92,246,0.6),0_0_0_1px_rgba(139,92,246,0.5)] hover:ring-[#8b5cf6]/40 hover:scale-[1.03] active:scale-[0.98] cursor-pointer transition-all duration-150 group-hover/kot:bg-[#8b5cf6] group-hover/kot:text-white group-hover/kot:border-[#8b5cf6] group-hover/kot:shadow-[0_0_24px_rgba(139,92,246,0.6)] whitespace-nowrap pr-3"
            >
              <span className="pr-2">{tr("donate")}</span>
            </button>
            <div className="absolute -top-[22px] -right-[10px] w-[38px] h-[38px] pointer-events-none select-none z-20 scale-x-[-1] drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)] animate-[kotBeg_2.8s_ease-in-out_infinite] group-hover/kot:animate-none transition-transform duration-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kot.png" alt="" width={38} height={38} draggable={false} className="w-full h-full object-contain group-hover/kot:scale-110 group-hover/kot:rotate-[6deg] group-hover/kot:-translate-y-0.5 transition-transform duration-200" />
            </div>
          </div>
        </div>
        {/* desktop copyright is in layout footer below, this is just mobile bar */}
        <style>{`@keyframes kotBeg { 0%,72%,100% { transform: translateY(0) rotate(0deg) } 76% { transform: translateY(-2px) rotate(-4deg) } 80% { transform: translateY(-2px) rotate(4deg) } 84% { transform: translateY(0) rotate(-2deg) } } @keyframes donateGlow { 0%,100% { box-shadow: 0 0 14px rgba(139,92,246,0.35), 0 0 0 1px rgba(139,92,246,0.25) } 50% { box-shadow: 0 0 22px rgba(139,92,246,0.55), 0 0 0 1px rgba(139,92,246,0.4) } }`}</style>
      </footer>

      <DonateModal open={open} onClose={() => setOpen(false)} variant="mobile" />
    </>
  );
}
