import { NextRequest, NextResponse } from "next/server";

// Feedback pipeline: every submission is fanned out to all configured sinks in parallel and the
// response is honest — `ok: true` only when at least one sink really delivered it.
//   • Upstash Redis (REST)  → durable store, readable on /admin/feedback   (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL + KV_REST_API_TOKEN)
//   • Telegram bot          → instant push + permanent chat history        (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID)
//   • Discord webhook       → channel message + push notification          (DISCORD_WEBHOOK_URL)
//   • Resend                → e-mail via API                               (RESEND_API_KEY, RESEND_FROM, FEEDBACK_TO)
//   • console.log           → Vercel function logs (short retention, backup only)

type Body = {
  appSlug?: string;
  appName?: string;
  type?: string;
  message?: string;
  contact?: string;
  lang?: string;
};

type Entry = {
  id: string;
  createdAt: string;
  appSlug: string;
  appName: string;
  type: string;
  message: string;
  contact: string | null;
  lang: "pl" | "en";
  ip: string | null;
  ua: string | null;
};

type SinkResult = { channel: string; ok: boolean; detail?: string };

const ALLOWED_TYPES = new Set(["feature", "bug", "other"]);
const SINK_TIMEOUT_MS = 6000;
const REDIS_KEY = "olivier:feedback";

// simple in-memory rate limit per warm serverless instance (5 messages / 10 min / IP)
const hits = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

function redisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  return url && token ? { url, token } : null;
}

function telegramConfig() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  return token && chat ? { token, chat } : null;
}

function discordConfig() {
  const url = process.env.DISCORD_WEBHOOK_URL;
  return url ? { url } : null;
}

function resendConfig() {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.FEEDBACK_TO;
  // destination comes ONLY from the server-side env — never hardcoded in the bundle/repo
  if (!key || !to) return null;
  return {
    key,
    from: process.env.RESEND_FROM || "Feedback <onboarding@resend.dev>",
    to,
  };
}

async function redisCommand(cmd: (string | number)[]): Promise<{ ok: boolean; result?: unknown }> {
  const cfg = redisConfig();
  if (!cfg) return { ok: false };
  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify([cmd]),
      cache: "no-store",
      signal: AbortSignal.timeout(SINK_TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => null)) as Array<{ result?: unknown; error?: string }> | null;
    const first = Array.isArray(data) ? data[0] : null;
    if (!res.ok || !first || first.error) return { ok: false };
    return { ok: true, result: first.result };
  } catch {
    return { ok: false };
  }
}

async function sinkRedis(entry: Entry): Promise<SinkResult> {
  if (!redisConfig()) return { channel: "redis", ok: false, detail: "not configured" };
  const r = await redisCommand(["LPUSH", REDIS_KEY, JSON.stringify(entry)]);
  return { channel: "redis", ok: r.ok };
}

async function sinkTelegram(entry: Entry): Promise<SinkResult> {
  const cfg = telegramConfig();
  if (!cfg) return { channel: "telegram", ok: false, detail: "not configured" };
  // only what matters: the message, the app, and the contact e-mail if it was given
  const text =
    `<b>${escapeHtml(entry.appName)}</b>\n\n${escapeHtml(entry.message)}` +
    (entry.contact ? `\n\nEmail: ${escapeHtml(entry.contact)}` : "");
  try {
    const res = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: cfg.chat, text, parse_mode: "HTML", disable_web_page_preview: true }),
      cache: "no-store",
      signal: AbortSignal.timeout(SINK_TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    return { channel: "telegram", ok: res.ok && !!data?.ok };
  } catch {
    return { channel: "telegram", ok: false };
  }
}

async function sinkDiscord(entry: Entry): Promise<SinkResult> {
  const cfg = discordConfig();
  if (!cfg) return { channel: "discord", ok: false, detail: "not configured" };
  const content =
    `**${entry.appName}**\n\n${entry.message}` +
    (entry.contact ? `\n\nEmail: ${entry.contact}` : "");
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.slice(0, 1900), allowed_mentions: { parse: [] } }),
      cache: "no-store",
      signal: AbortSignal.timeout(SINK_TIMEOUT_MS),
    });
    return { channel: "discord", ok: res.ok };
  } catch {
    return { channel: "discord", ok: false };
  }
}

// Clean notification e-mail: only the feedback message, the app it came from and — if the author
// left one — their e-mail address. No IP, ID, language, type, timestamps or other noise.
function feedbackSubject(entry: Entry) {
  return `Feedback: ${entry.appName}`;
}

function feedbackText(entry: Entry) {
  const meta = [`Aplikacja: ${entry.appName}`];
  if (entry.contact) meta.push(`Email: ${entry.contact}`);
  return `${entry.message}\n\n${meta.join("\n")}`;
}

function feedbackHtml(entry: Entry) {
  const meta = [`Aplikacja: ${escapeHtml(entry.appName)}`];
  if (entry.contact) meta.push(`Email: ${escapeHtml(entry.contact)}`);
  return (
    `<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px;line-height:1.6;color:#111">` +
    `<p style="margin:0 0 18px;white-space:pre-wrap">${escapeHtml(entry.message)}</p>` +
    `<p style="margin:0;color:#666;font-size:12px">${meta.join(" · ")}</p>` +
    `</div>`
  );
}

async function sinkResend(entry: Entry): Promise<SinkResult> {
  const cfg = resendConfig();
  if (!cfg) return { channel: "email", ok: false, detail: "not configured" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: cfg.from,
        to: [cfg.to],
        subject: feedbackSubject(entry),
        text: feedbackText(entry),
        html: feedbackHtml(entry),
        reply_to: entry.contact && entry.contact.includes("@") ? entry.contact : undefined,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(SINK_TIMEOUT_MS),
    });
    return { channel: "email", ok: res.ok };
  } catch {
    return { channel: "email", ok: false };
  }
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const appSlug = String(body.appSlug || "").trim().slice(0, 80);
  const appName = String(body.appName || appSlug || "").trim().slice(0, 80);
  const type = String(body.type || "").trim().toLowerCase();
  const message = String(body.message || "").trim();
  const contact = String(body.contact || "").trim().slice(0, 120);
  const lang: "pl" | "en" = body.lang === "en" ? "en" : "pl";

  if (!appSlug) return NextResponse.json({ error: lang === "pl" ? "Brak appSlug" : "Missing appSlug" }, { status: 400 });
  if (!ALLOWED_TYPES.has(type)) return NextResponse.json({ error: lang === "pl" ? "Nieprawidłowy typ" : "Invalid type" }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: lang === "pl" ? "Wiadomość za krótka (min 10 znaków)" : "Message too short (min 10 chars)" }, { status: 400 });
  if (message.length > 2000) return NextResponse.json({ error: lang === "pl" ? "Wiadomość za długa (max 2000)" : "Message too long (max 2000)" }, { status: 400 });

  // anti-spam: too many links
  const linkCount = (message.match(/https?:\/\//g) || []).length;
  if (linkCount > 3) {
    return NextResponse.json({ error: lang === "pl" ? "Za dużo linków" : "Too many links" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  if (ip && rateLimited(ip)) {
    return NextResponse.json(
      { error: lang === "pl" ? "Za dużo wiadomości — spróbuj ponownie za chwilę." : "Too many messages — try again in a moment." },
      { status: 429 }
    );
  }

  const entry: Entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    appSlug,
    appName,
    type,
    message,
    contact: contact || null,
    lang,
    ip,
    ua: req.headers.get("user-agent")?.slice(0, 200) || null,
  };

  const configured = [redisConfig(), telegramConfig(), discordConfig(), resendConfig()].filter(Boolean).length;

  // fan out to every configured sink in parallel (each has its own timeout, so a dead channel can
  // never hang the request or swallow the message from the others)
  const results = await Promise.all([sinkRedis(entry), sinkTelegram(entry), sinkDiscord(entry), sinkResend(entry)]);
  const delivered = results.filter((r) => r.ok);

  // backup log (Vercel function logs, short retention — never the only place when a sink works)
  console.log("[feedback]", JSON.stringify({ id: entry.id, app: appSlug, type, delivered: delivered.map((d) => d.channel), configured, at: entry.createdAt }));

  if (!delivered.length) {
    // keep the full entry in the logs as a last resort (searchable in Vercel dashboard → Logs)
    console.warn("[feedback:undelivered]", JSON.stringify(entry));
    return NextResponse.json(
      {
        ok: false,
        id: entry.id,
        error:
          lang === "pl"
            ? "Nie udało się zapisać wiadomości. Spróbuj ponownie za chwilę."
            : "Could not deliver the message. Please try again in a moment.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, id: entry.id });
}

// Admin read: GET /api/feedback?token=… → stored messages (newest first) from Upstash Redis.
// Requires FEEDBACK_ADMIN_TOKEN (and UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
export async function GET(req: NextRequest) {
  const adminToken = process.env.FEEDBACK_ADMIN_TOKEN || "";
  if (!adminToken) {
    return NextResponse.json({ error: "FEEDBACK_ADMIN_TOKEN is not configured" }, { status: 503 });
  }
  const token = req.nextUrl.searchParams.get("token") || "";
  if (token !== adminToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!redisConfig()) {
    return NextResponse.json({ error: "Storage is not configured (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)" }, { status: 503 });
  }
  const r = await redisCommand(["LRANGE", REDIS_KEY, 0, -1]);
  if (!r.ok) {
    return NextResponse.json({ error: "Storage read failed" }, { status: 502 });
  }
  const raw = Array.isArray(r.result) ? (r.result as string[]) : [];
  const items = raw
    .map((s) => {
      try {
        return JSON.parse(s) as Entry;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  return NextResponse.json({ ok: true, count: items.length, items }, { headers: { "Cache-Control": "no-store" } });
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
