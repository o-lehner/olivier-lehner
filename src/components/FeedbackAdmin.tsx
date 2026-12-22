"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

// Private inbox for feedback stored in Upstash Redis (read through /api/feedback?token=…).
// Not linked anywhere; the token is FEEDBACK_ADMIN_TOKEN from the environment.

type Entry = {
  id: string;
  createdAt: string;
  appSlug: string;
  appName: string;
  type: string;
  message: string;
  contact: string | null;
  lang: string;
  ip: string | null;
  ua: string | null;
};

const STORE_KEY = "feedback-admin-token";

const TYPE_LABEL: Record<string, string> = { feature: "POMYSŁ", bug: "BŁĄD", other: "INNE" };
const TYPE_COLOR: Record<string, string> = {
  feature: "border-[#22c55e]/40 bg-[#22c55e]/10 text-[#86efac]",
  bug: "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#fca5a5]",
  other: "border-[#8b5cf6]/40 bg-[#8b5cf6]/10 text-[#c4b5fd]",
};

export default function FeedbackAdmin() {
  const [token, setToken] = useState("");
  const [items, setItems] = useState<Entry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "feature" | "bug" | "other">("all");
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async (t: string) => {
    if (!t) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/feedback?token=${encodeURIComponent(t)}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setItems(null);
        if (res.status === 401) setError("Nieprawidłowy token (FEEDBACK_ADMIN_TOKEN).");
        else if (res.status === 503) setError(data.error || "Brak konfiguracji: ustaw FEEDBACK_ADMIN_TOKEN oraz UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN w Vercel.");
        else setError(data.error || `Błąd ${res.status}`);
        return;
      }
      localStorage.setItem(STORE_KEY, t);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Brak połączenia z /api/feedback.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      // deferred so the first paint happens before the request (no sync state update in the effect body)
      const id = setTimeout(() => {
        setToken(saved);
        void load(saved);
      }, 0);
      return () => clearTimeout(id);
    }
  }, [load]);

  const shown = (items ?? []).filter((e) => filter === "all" || e.type === filter);
  const counts = {
    all: items?.length ?? 0,
    feature: (items ?? []).filter((e) => e.type === "feature").length,
    bug: (items ?? []).filter((e) => e.type === "bug").length,
    other: (items ?? []).filter((e) => e.type === "other").length,
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <main className="mx-auto w-full max-w-[900px] px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <h1 className="font-mono text-[11px] font-bold tracking-widest text-zinc-300">FEEDBACK — ADMIN</h1>
        <span className="h-px flex-1 bg-[#27272a]" />
        <Link href="/" className="font-mono text-[11px] tracking-widest text-zinc-500 hover:text-white transition-colors">
          ← STRONA
        </Link>
      </div>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          void load(token.trim());
        }}
      >
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="FEEDBACK_ADMIN_TOKEN"
          autoComplete="off"
          className="flex-1 rounded-[10px] border border-[#27272a] bg-[#09090b] px-3.5 py-2.5 font-mono text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-[#8b5cf6]/60 focus:outline-none focus:ring-1 focus:ring-[#8b5cf6]/20"
        />
        <button
          type="submit"
          disabled={loading || !token.trim()}
          className="inline-flex items-center justify-center rounded-[10px] bg-white px-5 py-2.5 font-mono text-[11px] font-bold tracking-widest text-black transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "ŁADOWANIE…" : items ? "ODŚWIEŻ" : "POKAŻ WIADOMOŚCI"}
        </button>
      </form>

      {error && <p className="mt-3 rounded-[10px] border border-[#ef4444]/30 bg-[#ef4444]/10 px-3.5 py-2 font-mono text-[12px] text-[#fca5a5]">{error}</p>}

      {items && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {(["all", "feature", "bug", "other"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-[8px] border px-3 py-1.5 font-mono text-[11px] tracking-wide transition-colors ${
                  filter === f ? "border-[#8b5cf6]/70 bg-[#8b5cf6]/15 text-white" : "border-[#27272a] bg-[#09090b] text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {f === "all" ? "WSZYSTKIE" : TYPE_LABEL[f]} · {counts[f]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => void copy(JSON.stringify(items, null, 2), "all")}
              className="ml-auto rounded-[8px] border border-[#27272a] bg-[#09090b] px-3 py-1.5 font-mono text-[11px] tracking-wide text-zinc-400 transition-colors hover:border-[#8b5cf6]/40 hover:text-white"
            >
              {copied === "all" ? "SKOPIOWANO ✓" : "KOPIUJ WSZYSTKIE (JSON)"}
            </button>
          </div>

          {shown.length === 0 ? (
            <p className="mt-6 font-mono text-[12px] text-zinc-500">{items.length === 0 ? "Brak wiadomości w bazie." : "Brak wiadomości w tym filtrze."}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {shown.map((e) => (
                <li key={e.id} className="rounded-[12px] border border-[#27272a] bg-[#0f0f10] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-[6px] border px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest ${TYPE_COLOR[e.type] ?? TYPE_COLOR.other}`}>
                      {TYPE_LABEL[e.type] ?? e.type.toUpperCase()}
                    </span>
                    <span className="font-mono text-[12px] font-bold text-white">{e.appName}</span>
                    <span className="font-mono text-[10px] tracking-wider text-zinc-500">/{e.appSlug}</span>
                    <span className="ml-auto font-mono text-[10px] tracking-wider text-zinc-500">
                      {new Date(e.createdAt).toLocaleString("pl-PL", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words font-mono text-[12.5px] leading-5 text-zinc-200">{e.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#27272a] pt-2.5 font-mono text-[10px] tracking-wide text-zinc-500">
                    <span>
                      KONTAKT:{" "}
                      {e.contact ? (
                        <a href={`mailto:${e.contact}`} className="text-[#c4b5fd] hover:text-white">
                          {e.contact}
                        </a>
                      ) : (
                        "—"
                      )}
                    </span>
                    <span>JĘZYK: {e.lang.toUpperCase()}</span>
                    <span>ID: {e.id}</span>
                    <button
                      type="button"
                      onClick={() => void copy(`${e.appName} (${e.appSlug}) · ${e.type} · ${e.createdAt}\nKontakt: ${e.contact || "—"}\n\n${e.message}`, e.id)}
                      className="ml-auto text-zinc-500 underline-offset-2 hover:text-white hover:underline"
                    >
                      {copied === e.id ? "SKOPIOWANO ✓" : "KOPIUJ"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {!items && !error && (
        <p className="mt-5 font-mono text-[11px] leading-5 text-zinc-500">
          Wiadomości z formularza trafiają równolegle do: Upstash Redis (baza — tutaj), Telegram / Discord (powiadomienie) oraz Resend (e-mail), zależnie od tego, które zmienne środowiskowe są ustawione w Vercel.
        </p>
      )}
    </main>
  );
}
