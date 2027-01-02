# Olivier Lehner — Apps · żywy opis projektu

> **Dokument nadrzędny (single source of truth) dla ludzi i agentów.**
> Opisuje czym jest strona, co na niej jest, jak działa, co zostało sprawdzone, co wycofano i jakie są plany.
> Przy każdej zmianie wpływającej na stronę, dane aplikacji, API, deploy lub plan — zaktualizuj ten plik w tym samym commicie (albo przynajmniej przed raportem końcowym).

| Pole | Wartość |
|---|---|
| Ostatnia aktualizacja dokumentu | 2026-12-20 |
| Ostatnia weryfikacja live | 2026-12-20 |
| Repozytorium | `/Users/olivier/Documents/olivier-lehner` |
| GitHub | `https://github.com/o-lehner/olivier-lehner` (publiczne, branch `main`) |
| Stan repo | `main` (2026-12-20) + niezacommitowane zmiany lokalne (m.in. `DonateModal.tsx`, `globals.css`, `public/blik.svg`) |
| Produkcja | `https://www.olivierlehner.xyz` (Vercel, auto-deploy z `git push`) |
| Źródła | kod repo, historia git, sesje OpenCode z września i grudnia 2026 |

**Status skrótem:** strona żyje, ma 3 aplikacje macOS (**Memo**, **Remo**, **Always On The Top**), filtr wszystkich/macOS/Web (Web jest pusty), menu wsparcia Stripe + PayPal, feedback mailem, pełne SEO i statyczne podstrony. **Lokalnie (niezacommitowane, nie na live)** dodano subtelną sekcję „O mnie” z animowanym zdjęciem i linkiem LinkedIn (sekcja 3.4). **Memo:** wersja **1.4.0** (zwijanie gałęzi z animacją, plusy po zewnętrznej stronie dodające podgałąź, zapamiętywany styl nowych gałęzi, naprawiony eksport, ikona plików `.memo`, responsywne paski pionowe, podgląd przeciągania 1:1 z cieniem poddrzewa, układ dowolny → auto bez przeskoków) jest **NA STRONIE** od 2026-12-20; `/Applications/Memo.app` pozostaje starą, przywróconą wersją (nie ruszano go).

---

## 1. Czym jest ta strona

**Olivier Lehner — Apps** to osobista strona-wizytówka i biblioteka pobrań aplikacji zbudowanych przez Oliviera Lehnera. Cel: pokazać w jednym miejscu użyteczne narzędzia (głównie macOS) i dać każdemu możliwość pobrania ich za darmo.

- **Dla kogo:** osoby szukające prostych, darmowych narzędzi produktywności na Maca; użytkownicy przeglądający portfolio; potencjalni użytkownicy z LinkedIn.
- **Ton i pozycjonowanie:** surowa, techniczna estetyka w stylu `opencode.ai` (mono font, ciemna kolumna z borderami, fioletowy akcent), ale z własną, ciepłą nutą (animowany JSON, kot przy przycisku wsparcia).
- **Model:** aplikacje darmowe, bez subskrypcji i kont. Strona umożliwia symboliczne wsparcie przez Stripe (Apple Pay / Google Pay / karta) lub PayPal.
- **Języki interfejsu strony:** polski (domyślny) i angielski, przełącznik PL | EN zapisany w `localStorage`.
- **Brak backendu danych:** brak CMS, bazy danych i logowania. Jedyny dynamiczny endpoint to `POST /api/feedback`.

### Co strona komunikuje użytkownikowi

1. Na stronie głównej: hasło „Aplikacje które oszczędzają czas.”, animowany podgląd `config.json` oraz wyróżniony blok **Memo**.
2. Niżej: zakładki filtra `Wszystkie / macOS / Web`, licznik wyników i karty aplikacji.
3. Po wejściu w aplikację: ikona, nazwa, opis, przycisk pobrania, rozmiar, system, języki, galeria zrzutów/wideo z lightboxem oraz formularz feedbacku.
4. Wsparcie finansowe: przycisk `WESPRZYJ` + animowany kot w nagłówku (desktop) lub w przypiętym pasku dolnym (mobile), otwierający modal z Stripe i PayPal.

---

## 2. Aktualny stan aplikacji (stan na 2026-12-20)

Źródło prawdy dla strony: `src/lib/apps.ts`. Poniższa tabela opisuje to, co jest **na stronie**, a nie to, co akurat leży w lokalnych źródłach aplikacji.

| Aplikacja | Slug | Kategoria | Wersja na stronie | Rozmiar (UI) | System | Języki wg strony | Pobranie | Ostatnia aktualizacja wg `apps.ts` |
|---|---|---|---|---|---|---|---|---|
| Memo | `memo` | `macos` | `1.4.0` | `72 MB` | macOS 11+ | PL, EN | `/downloads/Memo.dmg` · 76 176 018 B | 2026-12-20 |
| Remo | `remo` | `macos` | `1.1` | `1.5 MB` | macOS 14+ | domyślne PL, EN | `/downloads/Remo.dmg` · 1 548 288 B | 2026-12-17 |
| Always On The Top | `always-on-the-top` | `macos` | `1.0` | `2.3 MB` | macOS 14+ | domyślne PL, EN | `/downloads/AlwaysOnTheTop.dmg` · 2 382 038 B | 2026-09-03 |

- Aplikacji kategorii `web` obecnie **nie ma** — filtr `Web` pokazuje pusty stan „Brak wyników”.
- Rozmiar `72 MB` to zaokrąglenie w dół z MiB (76 176 018 B ≈ 72,65 MiB); GitHub odrzuca pliki > 100 MB, więc DMG Memo musi być pakowany kompresją **ULMO** (szczegóły w sekcji 14).
- Ikony: `/icons/memo.png`, `/icons/remo.png`, `/icons/always-on-the-top.png` (pełne, kwadratowe, `object-cover`, zaokrąglane przez box na stronie).

### 2.1. Memo

- **Co to jest (na stronie):** aplikacja do map myśli na macOS (wersja **1.4.0**). Tworzenie gałęzi (Tab = podgałąź, Enter = nowa gałąź obok, `+` po zewnętrznej stronie węzła = podgałąź od tego węzła), przeciąganie (Shift = swobodne ustawianie, bez Shifta = auto z podglądem), zwijanie/rozwijanie gałęzi z animacją i licznikiem, cofanie/ponawianie, motywy jasny/ciemny, autosave na dysku, brak chmury i konta, import/eksport `.memo` (ikona dokumentu Memo), PDF, PNG, JPEG, SVG, Markdown (menu eksportu pod przyciskiem strzałki w górę na pasku). Wygląd nowych gałęzi (kształt: tekst na linii / kapsułka / kwadrat, wypełnienie, kolor i wielkość tekstu, pogrubienie/kursywa, kolor gałęzi) jest zapamiętywany globalnie i stosowany do każdej nowo tworzonej gałęzi w każdej mapie i po restarcie; „Domyślny styl” czyści pamięć. Interfejs PL/EN przełącznikiem w prawym dolnym rogu; przy wąskim oknie (min. 560 px) paski narzędzi kolejno (prawy, potem środkowy) przechodzą z animacją na lewą krawędź i układają się pionowo. Ręcznie ustawiona gałąź wraca do auto (cała podgałęź) dopiero po rozpoczęciu przeciągania bez Shifta; upuszczenie w auto od razu ustawia docelowy układ (bez przeskoku).
- **Na stronie:** `downloadUrl: /downloads/Memo.dmg`, `screenshots`: `1.jpg`–`4.jpg` + `presentation.mp4`; opis i funkcje w `apps.ts`; wyróżniony blok na homepage (`src/app/page.tsx`, sekcja `featured app — Memo`).
- **Status pliku na stronie (NA STRONIE od 2026-12-20, wersja 1.4.0):** build ULMO, 76 176 018 B, `version: 1.4.0`, `size: 72 MB`, `updatedAt: 2026-12-20`, SHA-256 `2e64135145f10fd3327acbb089f7da52d349270e56c2c3c9b23be38c81d12d28`. Live zweryfikowany 2026-12-20: `content-length: 76176018`, SHA-256 pobranego pliku zgodny, strona główna pokazuje `v1.4.0 · 72 MB · macOS 11+`, `/app/memo` 200, `/sitemap.xml` i `/robots.txt` 200. Źródła w repo `o-lehner/memo` (private, branch `main`), commit `735b3e8`.
- **Lokalne źródła:** `/Users/olivier/Documents/projects/memo` — Electron + HTML/JS (`main.js`, `preload.js`, `renderer.js`, `ui.js`, `i18n.js`, `index.html`, `extend-info.plist`, `memo-doc.icns`), **repo git** `https://github.com/o-lehner/memo.git` (private), branch `main`, HEAD `735b3e8` (wersja `1.4.0`).
- **Lokalny build:** `projects/memo/dist/Memo-darwin-arm64/Memo.app` (20 gru 06:33, `CFBundleIdentifier: com.olivierlehner.memo`, `CFBundleShortVersionString: 1.4.0`, `app.asar` 3 175 166 B zgodny 1:1 ze źródłami); z niego zrobiono DMG ULMO na stronie.
- **Zainstalowana apka:** `/Applications/Memo.app` to nadal przywrócona **stara, działająca wersja** (sprzed 2026-12-20, bundle id `com.electron.memo`). Nie podmieniano jej — użytkownik może pobrać nowy DMG ze strony lub poprosić o instalację.
- **Zasada bezpieczeństwa:** każdą kolejną publikację / podmianę `public/downloads/Memo.dmg` nowym buildem Memo ustalać z użytkownikiem (push na `main` = deploy). Użytkownik testuje lokalnie i zgłasza, co poprawić.

### 2.2. Remo

- **Co to jest:** rozbudowane sticky notes na macOS (SwiftUI). Notatki z formatowaniem, kolorami, zwijaniem, przypinaniem pływających okien (sticky) na wierzchu, archiwizacją, autosave do `~/Library/Application Support/Remo/notes.json`.
- **Na stronie:** `downloadUrl: /downloads/Remo.dmg`, 5 zrzutów `screenshots/remo/1.jpg`–`5.jpg`; kategoria `macos`, wersja `1.1`, 1.5 MB, macOS 14+.
- **Nazewnictwo:** wyświetlana nazwa to **Remo** (wcześniej „REMO” — poprawione w `0be45e2`, `1fbffa5`).
- **Lokalne źródła:** `/Users/olivier/Documents/projects/remo` (SwiftUI, repo git z niezacommitowanymi zmianami PL/EN m.in. `Localization.swift`, widocznymi w `git status`).
- **Galeria — ważne:** aktywna jest oryginalna piątka `1.jpg`–`5.jpg`. Alternatywne 6 zrzutów z grudnia 2026 leży w `public/screenshots/remo/2026-12/1.jpg`–`6.jpg`, ale zostało wycofane z galerii (commit `f7e758e`). Sposób przełączenia opisuje `docs/remo-gallery-rollback.md`.
- **Duplikat pliku:** `public/downloads/Remo-1.1.dmg` jest identycznym duplikatem `Remo.dmg` (1 548 288 B) i nie jest używany przez stronę.

### 2.3. Always On The Top

- **Co to jest:** mała aplikacja macOS przypinająca dowolne okno na wierzch po wciśnięciu wybranego skrótu (domyślnie `⌥ Option + P`), z kolorową ramką wokół okna, menu w pasku i ustawieniami (kolor ramki, grubość, skrót, PL/EN).
- **Na stronie:** `downloadUrl: /downloads/AlwaysOnTheTop.dmg`, `screenshots`: `1.jpg` + `presentation.mp4`; wersja `1.0`, 2.3 MB, macOS 14+, opis PL/EN.
- **Lokalne źródła:** `/Users/olivier/Documents/projects/Always On The Top` (Swift/macOS, nie jest w publicznym gicie). W sesji z 17 grudnia podmieniano lokalny projekt na wersje v4/v5 i budowano je do `/Applications/Always On The Top.app`, ale **strona nadal wskazuje DMG 1.0 z 3 września 2026** (`content-length` 2 382 038 B). To potencjalna rozbieżność do decyzji, nie automatyczna publikacja.
- **Uprawnienia:** aplikacja wymaga Accessibility (i wg opisu na stronie Screen Recording); podpisywanie stałą tożsamością deweloperską jest opisane w lokalnym `README.md` projektu.

---

## 3. Mapa strony i UX

### 3.1. Trasy

| Ścieżka | Typ | Plik | Opis |
|---|---|---|---|
| `/` | strona główna | `src/app/page.tsx` | Hero + animowany JSON + featured Memo + filtr + siatka kart aplikacji + sekcja „O mnie” (`AboutSection`) |
| `/app/[slug]` | podstrona aplikacji (SSG dla znanych slugów) | `src/app/app/[slug]/page.tsx` + `AppDetailClient.tsx` | Metadane SEO/JSON-LD po stronie serwera i interaktywny UI po stronie klienta |
| `/api/feedback` | Route Handler (`POST`, `GET` z tokenem) | `src/app/api/feedback/route.ts` | Przyjmuje feedback i fan-outuje do Redis / Telegram / Discord / Resend; `GET ?token=` zwraca zapisane wiadomości |
| `/admin/feedback` | strona (klient, `noindex`) | `src/app/admin/feedback/page.tsx` + `src/components/FeedbackAdmin.tsx` | Prywatna skrzynka feedbacku (token = `FEEDBACK_ADMIN_TOKEN`, dane z Redisa) |
| `/robots.txt` | generowane | `src/app/robots.ts` | `Allow: /` + wskazanie sitemapy |
| `/sitemap.xml` | generowane | `src/app/sitemap.ts` | `/` + wszystkie `/app/[slug]` z `apps.ts`, z rozszerzeniem `images` (zdjęcie profilowe, `/og.jpg`, ikony i zrzuty ekranu apek) dla Google Images |
| favicon / ikony | statyczne | `src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png` + kopie w `public/` | Ikony przeglądarki: pełne logo `logo-pixel.png` na czarnym tle (bez przycinania) — `OLIVIER` (białe) nad `LEHNER` (fioletowe) w dwóch wierszach, wyśrodkowane; `icon.png` 512×512 RGB, `apple-icon.png` 180×180, `favicon.ico` z ramkami 16/32/48 (2027-01-02) |
| pliki statyczne | — | `public/downloads/*`, `public/icons/*`, `public/screenshots/*` (opisowe nazwy plików), `public/olivier-lehner.jpg`, `public/og.jpg`, `public/logo-pixel.png`, `public/kot.png` | DMG, ikony, screeny, wideo, zdjęcie do sekcji „O mnie” |

### 3.2. Layout globalny (`src/app/layout.tsx`)

- `html lang="pl"` (potem aktualizowane przez i18n), fonty `Geist` + `Geist_Mono` z `next/font/google` (ale cały interfejs jest wymuszony na mono).
- `body`: tło `#050507`, tekst `#fafafa`, układ kolumnowy.
- Wyśrodkowana „kolumna opencode”: `max-w-[1080px]`, wewnętrzne tło `#09090b`, bordery boczne `#1f1f23`, delikatny cień, `overflow-x-clip` (nie `hidden` — `clip` przycina poziomy overflow, ale nie tworzy scroll-kontenera, dzięki czemu sticky header naprawdę się przykleja; analogicznie `html`/`body` mają `overflow-x: clip`).
- Kolejność: `<Header />` → `{children}` (wrapper `flex-1` z `pb-[60px] sm:pb-0` na mobile, żeby treść nie chowała się pod paskiem dolnym) → `<Footer />` → desktopowy pasek copyright (ukryty na mobile).
- Stopka desktopowa: `© 2026 OLIVIER LEHNER` z linkiem do profilu LinkedIn (`https://www.linkedin.com/in/olivier-lehner/`, nowa karta).
- W `body` osadzony jest globalny JSON-LD (WebSite + Person) — patrz sekcja 11.
- Po kolumnie (nadal w `LanguageProvider`) renderowane są dwa globalne komponenty klienckie (nie zajmują miejsca w układzie):
  - **`<SiteEffects />`** — (1) gładkie przewijanie kółkiem w stylu Lenis/getartcraft.com (własny kontroler w `src/lib/scroll.ts`: lerp wykładniczy z `WHEEL_TAU = 160 ms` ≈ domyślne `lerp: 0.1` Lenisa, zapis przez `window.scrollTo` bez transformowania strony, więc fixed/sticky, `IntersectionObserver`, scrollbar i design mode działają na prawdziwych współrzędnych); aktywne tylko przy `(hover: hover) and (pointer: fine)` i bez `prefers-reduced-motion`, pomija gesty poziome, pinch-zoom, zablokowaną stronę (`body.style.overflow === "hidden"`) i zagnieżdżone scrollowalne boxy, a gdy użytkownik przewinie natywnie (klawiatura, kotwica, find-in-page) przejmuje nową pozycję; **sonda rAF (od 2027-01-02):** medianowo 6 klatek co >24 ms (~42 fps) oznacza przytłumiony rAF (Safari w macOS Low Power Mode ≈ 30 fps przy kompozytorze 60 Hz) — wtedy kontroler oddaje `wheel` natywnemu scrollowi (30 fps lerp zawsze judderuje), a sonda co 5 s / po powrocie karty przywraca tryb płynny; (2) reveal przy scrollu — `IntersectionObserver` (`rootMargin: 0 0 -15% 0`, ekwiwalent `start: "top 85%"` z getartcraft, jednorazowo) dodaje `.is-in` do `[data-reveal]`, a dla dzieci `[data-reveal-group]` nadaje kaskadę `--rd: i * 110 ms`; `MutationObserver` obserwuje też elementy montowane później (zmiana filtra apek, nawigacja klienta między trasami) — od 2027-01-02 reaguje tylko na dodane węzły-elementy zawierające `[data-reveal]`, więc aktualizacje tekstu (np. typewriter JSON-a) nie wywołują już skanu całego dokumentu;
  - **`<ScrollRuler />`** — niestandardowy pasek przewijania („ruler”) przy prawej krawędzi ekranu na PC (szczegóły w 3.7).
- W `globals.css` media query `(hover: hover) and (pointer: fine) and (min-width: 1024px)` (te same warunki co ruler) od razu, jeszcze przed hydracją: ukrywa natywny scrollbar (`html { scrollbar-width: none; scrollbar-gutter: auto }` + `html::-webkit-scrollbar { width: 0; height: 0; display: none }`) i rezerwuje `body { padding-right: 60px }` na railę ruler-a — dzięki temu nic nie chowa się pod tickami (nawet na 1024–1280 px), a układ nie przeskakuje po zamontowaniu komponentu; poniżej 1024 px / na dotyku zostaje natywny scrollbar i `scrollbar-gutter: stable`.
- `<noscript>` w layoucie przywraca widoczność `[data-reveal]` (bez JS treść nie zostaje ukryta).

### 3.3. Nagłówek (`src/components/Header.tsx`)

- **Sticky, `z-50` — pasek jest widoczny cały czas na górze viewportu** (działa od 2026-12-20 po zamianie `overflow-x: hidden` na `clip` na `html`, `body` i kolumnie wrappera; wcześniej `hidden` tworzył scroll-kontener i sticky nie przyklejał się wcale). Tło `bg-[#09090b]/95` bez `backdrop-blur` (usunięty 2026-12-20 — pełnoszerokościowy blur sticky paska nad przewijaną treścią to typowe źródło zacinania scrolla) i dolny border. Pulsujący fioletowy glow przycisku `WESPRZYJ`/`WSPIERAJ` to animacja `opacity` na `::before` (nie animowany `box-shadow` — ten w nieskończonej pętli przemalowuje przycisk w każdej klatce; to samo w mobilnej stopce). Wysokość `64px` mobile / `80px` desktop. Kotwice mają `scroll-margin-top`: `#about` `scroll-mt-24`, `#apps` `scroll-mt-20 sm:scroll-mt-24` (link `← WRÓĆ` z podstrony `/#apps` ląduje pod headerem, a nie za nim).
- Wysokość: `64px` mobile, `80px` desktop.
- **Mobile:** wyłącznie wycentrowane logo `/logo-pixel.png` (`h-[26px]`, `image-rendering: pixelated`), link do `/`.
- **Desktop (`sm+`):** logo po lewej (`h-[20px] lg:h-[24px]`), po prawej:
  - przełącznik `PL | EN` (aktywny język na fiolecie `#8b5cf6`, nieaktywny szary z hoverem),
  - przycisk `WESPRZYJ` / `DONATE`: biały, ciemny tekst, lekko zaokrąglony, fioletowy cień, pulsująca poświata, na hover zmienia się na fioletowy; obok kot `/kot.png` (`56px`, odbity lustrzanie, animacja `kotBeg`, podskakuje/obraca się na hover).
- Kliknięcie `WESPRZYJ` otwiera modal na desktopie (na mobile ta instancja modala jest ukryta — obsługuje go stopka).
- Modal: tło `bg-black/70 backdrop-blur-sm`, panel `max-w-[520px]`, nagłówek „WESPRZYJ — WYBIERZ METODĘ”, zamknięcie przez ×, klik w tło lub `Escape`; dwie opcje: Stripe (Apple Pay / G Pay / karta) i PayPal + podpis „Dzięki za wsparcie! c:”.

### 3.4. Strona główna (`src/app/page.tsx`)

Cały plik jest komponentem klienta (`"use client"`). Sekcje:

1. **Hero** (`max-w-[1080px]`, grid ok. `1.05fr / 0.95fr`):
   - lewa: `h1` z tekstem `Aplikacje które\noszczędzają czas.` + fioletowe `_` (PL) / `Apps that\nsave your time.` (EN); wrapper `h1` ma `data-reveal` (`--rd: 60 ms`), a wrapper `AnimatedJson` `data-reveal` (`--rd: 160 ms`) — wejście przy scrollu/ładowaniu przez globalny reveal (fade + `translateY(60px)` + `scale(0.965)` + `blur(14px)` → 0/1, 1,05 s, `cubic-bezier(0.16, 1, 0.3, 1)`); `main` nadal ma `animate-[pageIn_0.5s_ease-out]`;
   - prawa: `AnimatedJson` — okienko terminala `config.json — olivier` z nagłówkiem `● READY`, kropkami macOS i animowanym wpisywaniem JSON-a (`want`, `found`, `so`, `now`, `share`) z kolorowaniem składni i migającym kursorem.
2. **Featured Memo** (zatwierdzony wygląd, nie zmieniać bez zgody; `<section data-reveal>` — wjeżdża revealem zamiast dawnego `pageIn`, sam link-karta zachowuje swoje `transition-colors` na hover):
   - link do `/app/memo`, karta z lekkim fioletowym glow w tle i pionowym fioletowym akcentem po lewej na hover;
   - eyebrow `NOWA APLIKACJA · macOS —— DARMOWA` (EN: `NEW APP · macOS —— FREE`);
   - **pełna ikona aplikacji** `/icons/memo.png` (`44px` mobile / `56px` desktop, zaokrąglona) obok dużej nazwy `Memo_` (fioletowe `_`), opis z `memo.description[lang]`;
   - CTA `ZOBACZ MEMO →` / `VIEW MEMO →` + `v1.4.0 · 72 MB · macOS 11+`;
   - po prawej podgląd w ramce okna `mapa.memo` ze zrzutem `/screenshots/memo/2.jpg` (16:10, hover unosi o 1px), na mobile `max-w-[560px]`, `loading="eager"`.
3. **Sekcja aplikacji** `id="apps"`:
   - pasek filtrów: `Wszystkie`, `macOS`, `Web` (aktywny: biały tekst + fioletowy dolny border); po prawej licznik `N · ALL/MACOS/WEB` (ukryty na małych ekranach); pasek ma `data-reveal`;
   - siatka: 1 wynik → wycentrowana karta `max-w-[360px]`; inaczej `sm:grid-cols-2 lg:grid-cols-3`; kontener siatki ma `data-reveal-group`, a każda karta `AppCard` (`<Link>` z `data-reveal`) wjeżdża z kaskadą 0/110/220 ms (także po powrocie z filtra, który wyczyścił listę — nowe węzły przechwytuje `MutationObserver` w `SiteEffects`);
   - pusty stan: `Brak wyników` (obecnie tylko po polsku; `data-reveal`, więc pojawia się z tym samym revealem).
4. **Sekcja „O mnie”** (`src/components/AboutSection.tsx`, `<section id="about">`, lokalnie — niezacommitowana, nie na live):
   - subtelny blok pod siatką aplikacji: nagłówek `O MNIE` / `ABOUT` (klucz `about` z i18n) + linia + `OLIVIER LEHNER`; karta `#0f0f10` z borderem `#27272a` i delikatną fioletową poświatą;
   - układ: na mobile kolumna wycentrowana (zdjęcie `148px`), od `sm` dwie kolumny `172px / 1fr`, od `lg` `208px / 1fr` (ramka zdjęcia do `220px`);
   - treść PL/EN w `COPY` w komponencie: `Olivier Lehner_`, rola `Menedżer ds. treści | Tworzenie rozwiązań cyfrowych` / `Content Manager | Building Digital Solutions`, bio **w nowej wersji od użytkownika (2026-12-20), trzy akapity, bez tagów/`ul` i bez lokalizacji** — PL: „Łączę projektowanie, technologię i kreatywne podejście do rozwiązywania problemów.” / „Z wykształcenia jestem grafikiem komputerowym, a obecnie rozwijam się również w kierunku UI/UX, programowania i AI. Interesuje mnie tworzenie cyfrowych produktów, optymalizacja procesów i budowanie narzędzi, które upraszczają codzienną pracę.” / „Lubię rozumieć, jak coś działa, szukać lepszych rozwiązań i tworzyć rzeczy, które mają praktyczne zastosowanie.”; EN — sensowne tłumaczenie tych samych trzech akapitów (`I combine design, technology and a creative approach to solving problems.` / `I have a background in computer graphics, and I'm currently growing my skills in UI/UX, programming and AI as well. I'm interested in creating digital products, streamlining processes and building tools that make everyday work simpler.` / `I like understanding how things work, finding better solutions, and creating things that have practical applications.`); przycisk-link `LINKEDIN ↗` (`https://www.linkedin.com/in/olivier-lehner/`, `target="_blank"`, `rel="noopener noreferrer"`, `aria-label` PL/EN);
   - zdjęcie: `public/olivier-lehner.jpg` (720×720, ~115 KB, z dostarczonego pliku; wcześniej `/olivier.jpg`, przekierowanie 308) jako warstwa zwykła oraz `public/olivier-skeleton.jpg` (720×720, ~107 KB, dostarczony przez użytkownika szkielet „prześwietlenia”), renderowane przez `next/image` (`fill`, `sizes`, `alt="Olivier Lehner"`) jako dwie warstwy: bazowa `.about-bw` (na desktopie `grayscale`) i kolorowa nakładka `.about-color` (`alt=""`, `aria-hidden`, widoczna tylko w promieniu świetlnym); wizualnie **samo zdjęcie bez ramki/borderu i bez żadnych nakładek (brak glossu, scanu, kropek, aureoli)**, tylko zaokrąglone rogi i delikatny fioletowy cień (`box-shadow`: czerń + `rgba(139,92,246,0.30)`, na hover `0.38`); obrazów nie da się oznaczyć/przeciągnąć/zapisać przez menu kontekstowe ani skopiować — `pointer-events-none`, `select-none`, `draggable={false}`, blokada `onMouseDown`/`onContextMenu`/`onDragStart`, CSS `-webkit-user-drag: none`, `-webkit-touch-callout: none`; w trybie „design mode” na zdjęciu (klasa `.is-design` na `.about-frame`) nakłada się warstwa `.about-skeleton` (ten sam układ warstw `.about-bw`/`.about-color`, `opacity` 0→1 w 1,2 s zsynchronizowane z przyciemnieniem strony) i wraca do zwykłego zdjęcia w końcowej fazie odwracania (fade 1,2 s);
   - **easter egg „design mode / blueprint” po kliknięciu zdjęcia** (kierunek wybrany przez użytkownika po odrzuceniu kiczowatego „boop” z dymkiem; przebudowany 2026-12-20): zdjęcie ma `role="button"`, `tabIndex={0}`, `aria-label` PL/EN („Olivier Lehner — tryb projektanta” / „Olivier Lehner — design mode”), `onClick` + Enter/Space; klik/tap/Enter otwiera nakładkę-portal (`createPortal` do `document.body`, `.bp-overlay`, `position: absolute; top: 0; left: 0; width: 100%; height: docHeight; z-index: 200`, **bez blokowania scrolla**), która **przemienia całą przewijalną stronę (od góry do dołu dokumentu) w widok z Figmy**. Oś czasu (ms): **budowanie 5000** (`BUILD_MS`), **hold 1200** (`HOLD_MS` — skrócony z 3000, żeby wpisany tekst nie wisiał na ekranie za długo: pełny tekst gotowy po ~3,73 s, stoi ~2,5 s do kliknięcia z boku i startu wyjścia), **odwracanie 2800** (`EXIT_MS` — skrócone z 5000, żeby zamykanie nie ciągnęło się w nieskończoność), potem sprzątanie; cały cykl 5 + 1,2 + 2,8 = 9 s (zmierzone od kliknięcia w zdjęcie: pełny tekst ~4,2 s, wyjście ~6,45 s, kursor za krawędzią ekranu ~7,4 s, koniec ~9,3 s); klik i `Esc` w fazie budowania/holdu od razu uruchamiają odwracanie. W trakcie:
     - **przyciemnienie jak hover, nie nagle:** osobna warstwa `.bp-dim` (`rgba(8,7,18,0.58)` + `backdrop-filter: grayscale(1) brightness(0.56) contrast(1.05)`) wjeżdża fade `bpDimIn` 1,2 s, a w odwracaniu znika `bpDimOut` 1,1 s z opóźnieniem 3,9 s (czyli na końcu); siatka 40/200 px w `#8b5cf6` wjeżdża fade 0,7 s;
     - **kolejność od dołu strony:** `measureBlueprintBoxes()` mierzy w momencie otwarcia wszystkie bloki w współrzędnych dokumentu (`rect.top + scrollY`) i sortuje **od dołu do góry** (blok przy zdjęciu startuje pierwszy); `delay` = kaskada budowania (`(BUILD_MS - BUILD_TAIL 1800) / (n-1)`), `exitDelay` = ta sama kolejność od dołu w odwracaniu (`(EXIT_MS - EXIT_TAIL 1600) / (n-1)`); mierzone bloki: `main > section` → `HERO` / `FEATURED · MEMO` / `APPS` / `ABOUT`, `H1`, karty `#apps a[href^="/app/"]` → `CARD · <NAZWA>`, `#about .about-frame` → `PHOTO`, stopki `footer` → `FOOTER` (9 ramek w współrzędnych dokumentu); **sticky header** (`position: sticky` jest pomijany w `measureBlueprintBoxes`) dostaje osobną, **przypiętą do viewportu ramkę `.bp-hdr`** w `.bp-chrome` (`measureHeaderBox()`: `left/top/szerokość/wysokość` z `getBoundingClientRect()` headera, np. 1078×81 na 1440 / 388×65 na 390), z tymi samymi animacjami co ramki overlay (`bpSlideIn`, `bpDraw`, `bpHandleIn`, `bpTypeIn` / `bpSlideOut`, `bpUndraw`…, kaskada `delay = BUILD_MS - BUILD_TAIL`, `exitDelay = EXIT_MS - EXIT_TAIL`), więc podczas scrolla w design mode ramka headera zostaje na górze razem z prawdziwym headerem; toolbar ma `position: relative; z-index: 1`, żeby rysował się nad ramką headera;
     - **rysowanie linii:** każda ramka to `div` w `absolute` z lekkim fioletowym wypełnieniem `rgba(139,92,246,0.055)`, SVG `rect` 1 px `rgba(167,139,250,0.82)` z `pathLength=1`, animowany `stroke-dashoffset` 1→0 (`bpDraw` 0,75 s, start `delay+120 ms`), „slajd hover” `bpSlideIn` (`translateY(14px) scale(0.985)` → brak, 0,65 s, start `delay`), 4 uchwyty 6 px (border `#c4b5fd`, pop `bpHandleIn` start `delay+620 ms`) i wypełnienie `bpFillIn` start `delay+250 ms`;
     - **napisy piszą się:** etykieta mono z wymiarami (`szer.×wys.`) odsłaniana typewriterem `bpTypeIn` (`clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`, `steps(chars, end)`, czas `420–1350 ms` zależny od długości, start `delay+420 ms`); etykiety bloków przy samej górze dokumentu (`y < 26`) są wsuwane do środka ramki (`top: 4px`);
     - **strona jest przewijalna w trakcie:** nakładka obejmuje cały dokument, ramki są w współrzędnych dokumentu (przy scrollu zostają przy swoich blokach), `html` nie dostaje `overflow: hidden` ani kompensacji `padding-right`; pasek `.bp-chrome` jest `position: fixed` w prawym górnym rogu (`● olivier-lehner.fig / DESIGN · 100% · klik lub Esc, aby wyjść` PL / `click or Esc to exit` EN, na ≤480 px ukryta podpowiedź);
     - **hold 1,2 s** — kompletny blueprint stoi tylko chwilę: pełne zdanie (gotowe po ~3,7 s) jest na ekranie ~2,5 s, po czym kursor (odsunięty w bok) klika i tym kliknięciem zamyka pole tekstowe oraz uruchamia odwracanie; **odwracanie 2,8 s** — lustrzane animacje wsteczne: `bpTypeOut` (znika od prawej, `inset(0 0 0 0)` → `inset(0 100% 0 0)`), `bpUndraw` (`stroke-dashoffset` 0→1), `bpSlideOut`, `bpFillOut`, `bpHandleOut`, `bpLabelOut`, toolbar `bpToolOut`, wszystko sterowane `exitDelay` (od dołu; `EXIT_TAIL 1600 ms` zostaje, więc najdłuższa ramka z `typeMs` 1350 ms domyka się w ~2,76 s); przyciemnienie `bpDimOut` startuje `EXIT_MS - 1100 = 1700 ms`, overlay `bpOverlayOut` `EXIT_MS - 550 = 2250 ms` (oba kończą się równo z `EXIT_MS`), kursor odjeżdża 2,4 s (do 2,5 s), szkielet zdjęcia wraca od `EXIT_MS - 1200 = 1600 ms`;
     - **duży kursor macOS → przeciąga i tworzy pole tekstowe, klika w nim, odsuwa się i klika z boku, żeby zamknąć** (tylko `hover: hover` + `pointer: fine` + `min-width: 640px`; bez zaznaczania/marquee): `.bp-cursor` (SVG strzałka 34×41 px, biały obrys, cień) w `.bp-chrome` (`fixed`), animacja `CYCLE_MS = BUILD_MS + HOLD_MS = 6,2 s` (`bpCursorShow`; klatki kluczowe liczone w prawdziwych milisekundach helperem `at(ms) = ms / 6200`, żeby kursor był zablokowany z polem tekstowym): kursor wjeżdża z prawego dołu (84vw, 82vh; `scale` 0,7→1, fade, 0–250 ms), sunie do lewego górnego narożnika przyszłego pola `(50% - var(--field-w)/2, 43vh)` (1050 ms = `FIELD_AT - 150`), **wciska i przeciąga prostokąt po przekątnej do prawego dolnego narożnika `(50% + var(--field-w)/2, 43vh + var(--field-h))`** (press 1200 ms = `FIELD_AT`, drag 1200–1760 ms liniowo, `scale` 0,85), puszcza (1920 ms — wtedy wskakują uchwyty i etykieta `TEXT`), **wjeżdża do środka pola po prawej stronie `(50% + 30vw, 43vh + var(--field-h)/2)` i klika w nim** (dojazd 2320 ms, press 2400 ms, przytrzymanie do 2540 ms, puszczenie 2660 ms; `scale` 0,8; **dopiero po tym kliknięciu — od 2580 ms = `FIELD_TYPE_AT` — pojawia się karetka i zaczyna się wpisywanie tekstu**), **od razu po kliknięciu odsuwa się na bok do (82vw, 63vh)** (2,74–3,64 s, czyli w trakcie gdy tekst się jeszcze wypisuje; na 1440 to ok. 1181×630 px, poniżej i z prawej strony pola), stoi tam, **klika z boku (press 5,93 s → release 6,18 s, `scale` 0,8 — ten klik zamyka pole tekstowe i całą animację, bo exit startuje o `BUILD_MS + HOLD_MS = 6,2 s`)**, a w odwracaniu `.bp-cursor` (`bpCursorOut` 2,4 s od 0,1 s) **wyjeżdża poza stronę za prawą krawędź viewportu do (106vw, 66vh)** (po drodze nie znika — fade dopiero gdy jest poza ekranem; na 1440 px mija krawędź ~1,2 s po starcie wyjścia i znika poza widocznością); na mobile/tablecie ukryty;
     - **duże pole tekstowe tworzone przez przeciągnięcie (Figma-style text box; bez dodatkowego pola w tle)**: `.bp-field` (`fixed`, wyśrodkowane: `left: 50%; margin-left: -var(--field-w)/2`, `--field-w: min(78vw, 980px)` i `--field-h: clamp(64px, 5.4vw, 82px)` na `.bp-chrome` → na 1440 px ma 980×78 px, na 1024 px 799×64 px, czyli większość szerokości strony; `top: 43vh`; tylko desktop `min-width: 640px` + fine pointer) — od 1,2 s (`FIELD_AT`, `data-on="true"`) `.bp-field-box` **rysuje się w rytm przeciągania kursora**: animacja `bpFieldDraw` (`width: 0; height: 0` → `100% × var(--field-h)`, liniowo, 0,56 s od `FIELD_AT`) rośnie od lewego górnego narożnika do prawego dolnego razem z kursorem (overflow hidden, nic nie wystaje), więc powstaje prawdziwy prostokąt „przeciągnięty” myszką; po puszczeniu (1,92 s) wskakują 4 uchwyty (`bpHandleIn`, delay `FIELD_AT + 740 ms`) i mała etykieta `TEXT` nad lewym górnym rogiem (`bpTagIn`); po kliknięciu w środku pola (2,4 s) pojawia się migająca karetka `.bp-field-caret` (2 px, `bpCaret` 1 s `step-end`, ukryta do kliknięcia) i dopiero po kliknięciu w polu — od 2,58 s (`FIELD_TYPE_AT`, z tym samym opóźnieniem startuje karetka `bpCaret`) — tekst wypisuje się typewriterem: `.bp-field-text` (`font-size: clamp(18px, 2.5vw, 32px)` = 32 px na 1440, `font-weight: 500`, biały) animacją szerokości `bpFieldType` (`width: 0 → chars * 1ch`, `steps(chars, end)`, `FIELD_TYPE_MS = 1150 ms` → pełny napis po ~3,73 s od otwarcia design mode, jeszcze w fazie budowania, gdy kursor już stoi z boku): **PL „siemano brachu, witam na mojej stronie”** (37 znaków, 730 px przy 32 px), **EN „hey dude, welcome to my site”** (28 znaków) — stałe `COPY.*.blueprintTyped`, liczba znaków w `--chars`; pole stoi przez resztę budowania i cały hold, a w odwracaniu tekst się „odpisuje” (`bpFieldUntype`, `steps`, 0,6 s od 0,05 s), ramka i uchwyty znikają (`bpFieldOut` 0,32 s od 0,5 s, `bpHandleOut`); jeśli wyjście (Esc/klik) nastąpi przed 1,2 s, pole jest ukryte (`data-on="false"` → `visibility: hidden`) i nic nie mignie; na mobile i w `prefers-reduced-motion` pole jest ukryte razem z kursorem;
     - **zdjęcie w trybie design:** `.about-frame.is-design` pokazuje warstwę `.about-skeleton` (`public/olivier-skeleton.jpg`, ten sam mechanizm bw/kolor) fade 1,2 s razem z przyciemnieniem; w odwracaniu, 3,8 s od startu wyjścia (czyli gdy dim zaczyna znikać), `skeletonOn` wraca na `false` i zdjęcie wraca do normalnego wyglądu;
     - sprzątanie po 2,8 s wyjścia: overlay znika, `bpPhase = "off"`, timery czyszczone, można otworzyć ponownie; nic nie nawiguje ani nie pobiera; `prefers-reduced-motion` (CSS + JS) wyłącza animacje i kursor (nakładka, ramki i teksty pokazują się od razu w fazie hold 1,2 s, potem zamykają);
   - animacje: wejście sekcji po scrollu (`IntersectionObserver`, próg 0.15, jednorazowo) — wzmocniony reveal: fade + `translate-y` 8/14/10 + `blur` 10–12 px → 0, 0,9 s, `cubic-bezier(0.16, 1, 0.3, 1)`, opóźnienia 0/120/260 ms (bez scanu); subtelny dryf całego zdjęcia przy scrollu — deklaratywna animacja CSS `animation-timeline: view()` na `.about-frame` (`@keyframes aboutDrift`: `translate: 0 6px → 0 -6px`, w Chrome i Safari 26.4+ liczona poza wątkiem głównym, bez listenera `scroll`/zapisu stylu na klatkę; karta „O mnie” nie może mieć `overflow-hidden`, bo stałaby się scroll-kontenerem zdjęcia i zatrzymała timeline — poświata jest przycinana własną warstwą `overflow-hidden`); zdjęcia profilowe ładują się `loading="eager"` (dekodowanie przy ładowaniu strony, nie w trakcie pierwszego scrolla); na desktopie (`hover: hover`, `pointer: fine`, `min-width: 640px`) **bez powiększania i bez ramki**: kursor nad zdjęciem bardzo powoli przechyla je w 3D w stronę kursora (`perspective(900px)`, `rotateX` ±4°, `rotateY` ±5,5°, `rotateZ` ±0,7°, przesunięcie ±2/1,5 px, zmienne `--rx/--ry/--rz/--tx/--ty`), a okrągły promień za kursorem (maska `radial-gradient` 88 px, `--mx`/`--my`) odsłania **wyłącznie kolorową wersję zdjęcia — bez fioletu, aureoli ani tintu**; poza promieniem zdjęcie jest czarno-białe; ruch jest „ciężki” i płynny: tilt i pozycja promienia są interpolowane w jednej pętli `requestAnimationFrame` z bezwładnością (`TILT_EASE 0.04` przy podążaniu, `TILT_RETURN 0.03` przy powrocie, `LIGHT_EASE 0.11`, korekta na `dt`), bez przeskoków; przy pierwszym najechaniu promień startuje pod kursorem (fade-in `opacity` 0.35 s), a `mouseleave` łagodnie zeruje tilt; na mobile/tablecie (brak hovera) zdjęcie od razu kolorowe bez tiltu i maski; w trybie „design mode” zdjęcie zmienia się w szkielet (`.about-skeleton`, fade 1,2 s zsynchronizowany z przyciemnieniem) i wraca do normy przy końcu odwracania; wszystko respektuje `prefers-reduced-motion` (CSS/JS wyłącza tilt, dryf i filtr, pokazuje kolor od razu, a nakładka blueprintu i kursor są bez animacji / ukryte).

#### Karta aplikacji (`src/components/AppCard.tsx`)

- Cała karta jest linkiem do `/app/[slug]`, tło `#0f0f10`, border `#27272a`, hover `#8b5cf6/40` + jaśniejsze tło + lewy fioletowy pasek.
- Ikona `80px` / `96px`, zaokrąglona (`18px` / `22px`), z cieniem, ringiem i „3D gloss” (gradient + wewnętrzny błysk). Dla ikony będącej ścieżką (`/...`) używa `next/image`; inaczej renderuje znak/emoji.
- Nazwa `h3`, podtytuł i CTA `ZOBACZ →` / `VIEW →`.
- **Uwaga:** podtytuły są zaszyte w komponencie po `app.slug` (Memo → „apka do map myśli”, Always On The Top → „pin okien na wierzch”, reszta → „apka sticky notes”). Nowa aplikacja bez zmiany tego kodu dostanie domyślnie „apka sticky notes”.

### 3.5. Podstrona aplikacji (`src/app/app/[slug]/...`)

- `page.tsx` (serwer): `generateStaticParams` z `apps`, `generateMetadata` per aplikacja, JSON-LD `SoftwareApplication`, render `<AppDetailClient slug={slug} />`.
- `AppDetailClient.tsx` (klient): cały interaktywny widok, `max-w-[900px]`, padding `py-6 sm:py-8`, `<main id="main">` (cel `aria-controls` rulera); górny grid ma `data-reveal`, nagłówek galerii `data-reveal`, siatka kafli `data-reveal-group` z kaflami `data-reveal` (kaskada 80 ms), a `FeedbackSection` `<section data-reveal>` — wszystko wjeżdża globalnym revelem przy scrollu.
- Górny link `← WRÓĆ` prowadzi do `/#apps`.
- **Nagłówek 3/4 + 1/4** na desktopie (`lg:grid-cols-4`):
  - główna karta: duża ikona `96px` (na mobile wycentrowana nad tekstem, na desktopie obok), nazwa, opis `description[lang]`, biały przycisk pobrania `POBIERZ ↓` (lub `OTWÓRZ STRONĘ ↓`, jeśli apka ma tylko `websiteUrl`; link `#` ma alert zastępczy), pod nim pillse z rozmiarem i systemem;
  - boczna karta `JĘZYKI / LANGUAGES`: fioletowe kropki + „Polski” / „English”; jeśli `languages` nie jest ustawione, domyślnie pokazuje PL i EN.
- **Galeria** (`SCREENSHOTY / SCREENSHOTS`): siatka `sm:grid-cols-2 lg:grid-cols-3`, kafle 16:10, hover zoom `1.02`; dla `.mp4/.mov/.webm` pokazuje `<video muted loop playsInline preload="metadata">` z ikoną ▶.
- **Lightbox:** klik w kafelek otwiera nakładkę `z-[200]` z tłem `black/85` + blur; obsługa strzałek ←/→ (z zapętleniem), `Escape`, przycisk ×, klik w tło, licznik `n / total`, blokada przewijania `body`; wideo w lightboxie ma `controls autoPlay`. Obrazy `next/image` z `sizes="90vw"`.
- **Feedback** (`FeedbackSection`) pod galerią.
- **Pływający przycisk `← WRÓĆ`:** pojawia się po przewinięciu > 300 px, po lewej stronie, na mobile nad paskiem dolnym (`bottom-[76px] sm:bottom-6`).
- Nieznany slug: komponent klienta zwraca „404 — nie znaleziono apki / app not found” + link powrotny (strona serwerowa nadal wygeneruje metadane domyślne).

### 3.6. Stopka mobilna (`src/components/Footer.tsx`)

- `<footer>` `fixed bottom-0` widoczny tylko poniżej `sm` (`sm:hidden`), tło `#09090b/95` z blur, górny border.
- Zawartość: przełącznik `PL | EN`, `© 2026 OLIVIER LEHNER` (link LinkedIn), przycisk `WESPRZYJ` z kotem (`38px`).
- Modal wsparcia jest współdzielony z tym samym wyglądem i linkami co w nagłówku; na mobile otwiera go przycisk stopki.

### 3.7. Animacje i drobne elementy

- `pageIn` — fade + translateY 8px, 0.5 s; został tylko na `<main>` (wrapperze strony głównej — przejście między trasami), a poszczególne bloki hero/featured/apps wjeżdżają globalnym revelem (poniżej).
- **Smooth scroll (wzór: getartcraft.com = Lenis + GSAP ScrollTrigger, u nas własna implementacja bez bibliotek)** — `src/lib/scroll.ts` + `SiteEffects.tsx`: przechwycenie `wheel` (tylko `(hover: hover) and (pointer: fine)`, bez `prefers-reduced-motion`, nie w zagnieżdżonych scrollach, nie przy `body[style*=hidden]`, nie przy pinch/poziomym geście), normalizacja `deltaMode`, cel `goal = clamp(goal + dy)`, w pętli `requestAnimationFrame` pozycja dogania cel wykładniczo `1 - exp(-dt / 160 ms)` (Lenis `lerp: 0.1`), zapis `window.scrollTo(0, y)` (bez `transform` na stronie); po zatrzymaniu (`< 0,35 px`) pętla gaśnie; `glideTo(y, dur)` — animacja `easeOutExpo` używana przez ruler i klawiaturę ruler-a; natywne scrolle (klawiatura, kotwica, drag) przechwytuje pasywny listener `scroll` w `SiteEffects` i wywołuje `syncScrollFromNative()` tylko gdy kontroler nie animuje (`isScrollAnimating()`), zamiast porównywać `window.scrollY` z ostatnio zapisaną wartością w `tick()` — **to porównanie w Safari (które raportuje scroll asynchronicznie, o klatkę później) przerywało lerp po pierwszej klatce i powodowało skokowe zacięcia kółka; usunięte 2026-12-20**; na granicach strony (`scrollGoal()` ≤ 0 przy scrollu w górę lub ≥ `maxScroll()` w dół) `wheel` **nie jest przechwytywany** — oddaje zdarzenie przeglądarce, żeby natywny rubber-band dał feedback zamiast „zamrożonej” strony; wyjątek: dopóki lerp jeszcze się dogasa (`isScrollAnimating()`), `wheel` jest przechwytywany, żeby natywny rubber-band nie walczył z `window.scrollTo` (2027-01-02). `syncScrollFromNative()` ignoruje pozycje ≤0,5 px od ostatniego zapisu oraz zdarzenia w ciągu 60 ms od zapisu (2027-01-02; wcześniej 120 ms) — dość na spóźniony o klatkę `scroll` w Safari, a szybki scroll z klawiatury zaraz po kółku nie gubi synchronizacji. **Low Power Mode (Safari na baterii):** rAF chodzi ~30 fps, więc każdy JS-owy lerp wygląda na przycinający (przycinanie „co drugą klatkę”); sonda kadencji w `SiteEffects` wykrywa to (`LOW_FPS_MS = 24`, 6 klatek, mediana) i wyłącza przechwytywanie `wheel` (`isLowFrameRate()`), zostawiając natywny scroll (2027-01-02).
- **Reveal przy scrollu (wzór: getartcraft.com: `autoAlpha 0, y 28, blur 8 → 1/0/0`, 0,9 s `power3.out`, `start: "top 85%"`, once, stagger w grupach)** — globalne CSS w `globals.css`: `[data-reveal]` startuje jako `opacity: 0; translate3d(0, 56px, 0) scale(0.94)` (tylko compositor: opacity + transform), `.is-in` uruchamia keyframes `revealIn` (1 s, `cubic-bezier(0.16, 1, 0.3, 1)`, opóźnienie `var(--rd)`; keyframes zamiast `transition`, żeby nie kasować hoverowych `transition-colors` na kartach); **blur (10 px) tylko dla małych bloków tekstowych** oznaczonych `data-reveal="blur"` (nagłówek hero, okienko JSON, pasek filtrów, nagłówek galerii; `revealInBlur`) — wcześniejszy `blur(14px)` na dużych kartach/obrazach (featured Memo, karty apek, kafle galerii) był głównym powodem zacinania scrolla na live i został usunięty; `[data-reveal-group]` → dzieci dostają `--rd` 0/110/220 ms; `.is-bp` (nadawane tylko blokom jeszcze nieodkrytym przy otwarciu design mode) na stałe ustawia finalny stan i `animation: none`, więc zakończone revele nie odtwarzają się po zamknięciu design mode; `prefers-reduced-motion` i `<noscript>` pokazują wszystko od razu. Oznaczone: hero `h1` (`blur`), `AnimatedJson` (`blur`), sekcja featured Memo (bez blur), pasek filtrów (`blur`), karty `AppCard`, pusty stan, a na `/app/[slug]`: górny grid, nagłówek galerii (`blur`), kafle screenshotów (grupa) i sekcja feedbacku. Sekcja „O mnie” ma własny reveal (`about-reveal`: 0,9 s, `translate-y` 10/16/12 bez blur, opóźnienia 0/120/260 ms).
- **Minimal ruler scrollbar (wzór: getartcraft.com „ruler”, uproszczony; zachowuje się jak scroll) — `src/components/ScrollRuler.tsx` + style `.ruler*` w `globals.css`** — widoczny tylko przy `(hover: hover) and (pointer: fine) and (min-width: 1024px)` (desktop/PC; na mobile/tablecie `null`), `position: fixed; right: 0; top: 0; bottom: 0; width: 60px; z-index: 60`, `role="scrollbar"`, `aria-controls="main"` (oba `<main>` mają `id="main"`), `aria-orientation="vertical"`, `aria-valuemin/max 0/100`, `aria-valuenow` aktualizowane przy scrollu, `aria-label` PL „Pozycja na stronie” / EN „Page position”, `tabIndex={0}` + klawiatura (↑/↓ ±8% vh, PageUp/PageDown ±90% vh, Home/End); wnętrze:
  - `.ruler-frost` — delikatna mrożona tafla przy krawędzi (zwykły gradientowy welon (`linear-gradient(to left, rgba(5,5,7,0.96) …, transparent)`) bez `backdrop-filter` (stały blurred pas przy krawędzi nad przewijaną treścią re-bluruje się co klatkę — usunięty 2026-12-20));
  - `.ruler-track` — `top: 16px; bottom: 16px; left: 0; right: 0` (pełna wysokość viewportu z 16 px marginesem), cały tor wjeżdża jednym cichym fade (`rulerFadeIn` 0,7 s, bez kaskady ticków); w nim **51 ticków co 2%** (długość 6 px, `opacity` 0,16) i **11 większych co 10%** (12 px, `opacity` 0,36) z etykietami `0, 10, 20, …, 100` po lewej (`right: 18px`, 8,5 px mono, `opacity` 0,32); hover nie skaluje już ticków (brak „skakania” i brak linii-ducha);
  - `.ruler-thumb` — **minimalistyczny kciuk-scrollbar** zamiast igły: pionowa kapsułka 3×`max(26 px, vh/docH * tor)` px (wysokość proporcjonalna do viewportu, np. 561 px przy 1000/1724), `right: 2px`, kolor `#a78bfa` z delikatnym glow `#8b5cf6`; pozycja `translate3d(0, f * (tor - thumbH), 0)` liczona w `rAF` z lerpem `THUMB_TAU = 95 ms` — kciuk płynnie dogania scroll (także po skoku), zamiast skakać; odczyt `NN%` (`textContent`) jest zapisywany tylko, gdy rail jest aktywny (2027-01-02 — wcześniej tekst w kompozytowanym kciuku był przepisywany przy każdej zmianie o 1% także w trakcie zwykłego scrolla, co w Safari przemalowywało kciuk); przy `data-active` (hover / focus / przeciąganie) kciuk pogrubia się do 5 px i jaśnieje, obok pokazuje się mały odczyt `NN%` (`opacity` 0,92, tło `rgba(9,9,11,0.86)`, bez przewijanych cyfr);
  - **zachowanie jak scrollbar**: `pointerdown` na kciuku → przeciąganie 1:1 (kciuk pod kursorem, `window.scrollTo` w `pointermove`, `stopScrollAnimation()` przerywa lerp kółkiem); `pointerdown` na torze → kciuk centruje się pod kursorem, a strona płynie tam `glideTo` (`easeOutExpo`, 780 ms skalowane dystansem), kciuk podąża za nią lerpem; ruch > 4 px w trakcie przytrzymania zamienia to w przeciąganie; w `prefers-reduced-motion` ruler zostaje jako statyczny wskaźnik (bez animacji toru i przejść kciuka, bez odczytu na hover), a klikanie/klawiatura przewijają natychmiast; przy przytłumionym rAF (Low Power Mode, `isLowFrameRate()`) kciuk nie dogania lerpem — idzie 1:1 za `scrollY` (2027-01-02);
  - natywny scrollbar jest schowany, a `body { padding-right: 60px }` rezerwuje miejsce na railę (patrz 3.2).
- `AnimatedJson` — 22 ms na znak, 180 ms przerwy między liniami, kursor `blink` 0.9 s; linie w trakcie animacji mają rezerwowaną wysokość `1.5em`.
- `donateGlow` — pulsujący cień przycisku wsparcia (2.2 s); `kotBeg` — kot porusza się co ~2.8 s (pauza, potem kilka ruchów).
- Wszystkie animacje są czysto CSS/React, bez zewnętrznych bibliotek (smooth scroll, reveal i ruler też — własny kontroler `src/lib/scroll.ts`, zero zależności).
- Sekcja „O mnie”: `IntersectionObserver` + CSS transitions (reveal), subtelny dryf zdjęcia przy scrollu `animation-timeline: view()` (`@keyframes aboutDrift`, `translate: 0 6px → 0 -6px`, od 2027-01-02 zamiast JS `requestAnimationFrame` + `--about-shift`), tilt 3D i „latarka koloru” na CSS custom properties (`--rx/--ry/--rz/--tx/--ty/--mx/--my`) interpolowane w pętli `rAF` z bezwładnością (bez CSS transition na `transform`); easter egg „design mode” — portal do `body` z blueprintem w współrzędnych całego przewijalnego dokumentu (`.bp-overlay` `absolute`, wysokość = `scrollHeight`, strona pozostaje przewijalna), przyciemnienie `bpDimIn`/`bpDimOut` (fade jak hover) + siatka, ramki rysowane po kolei od dołu strony (`bpSlideIn`, `bpDraw` na `stroke-dashoffset`, `bpFillIn`, `bpHandleIn`), etykiety typewriterem (`bpTypeIn`, `steps`), hold 3 s, odwracanie 5 s (`bpTypeOut`, `bpUndraw`, `bpSlideOut`, `bpFillOut`, `bpHandleOut`, `bpLabelOut`) od dołu, duży kursor macOS (`.bp-cursor`, tylko desktop z precyzyjnym wskaźnikiem, bez zaznaczania/marquee), który przeciąga prostokąt dużego pola tekstowego `.bp-field` na większość szerokości strony (`bpFieldDraw`), puszcza (uchwyty + `TEXT`), klika w środku i wtedy wpisuje się fraza PL/EN (`bpFieldType`/`steps`, `bpCaret`, w odwracaniu `bpFieldUntype`, `bpFieldOut`), szkielet zdjęcia `.about-skeleton` zsynchronizowany z przyciemnieniem, `Esc`/klik uruchamia odwracanie, `@media (prefers-reduced-motion: reduce)` + sprawdzenie w JS zerują ruch, filtr i pokazują treść/kolor od razu, a także wyłączają animacje nakładki, kursor i pole tekstowe. Przed pomiarem ramek design mode blokom `[data-reveal]:not(.is-in)` (pominiętym szybkim skokiem scrolla) dodaje na stałe `.is-in.is-bp` — finalna pozycja do pomiaru i brak odtwarzania revealu po zamknięciu design mode (wcześniejszy `html.bp-on` przełączany przy wyjściu restartował animacje `revealIn` wszystkich odkrytych bloków, co dawało czarny mrugający błysk na końcu — usunięte 2026-12-20).

### 3.8. Modal wsparcia — gify i finały (`src/components/DonateModal.tsx`)

Wspólny komponent dla przycisku `WESPRZYJ`/`DONATE` w headerze (desktop, wariant `desktop`, `hidden sm:flex`) i w stopce mobilnej (wariant `mobile`, `flex sm:hidden`); Header i Footer trzymają tylko `open` i renderują `<DonateModal open onClose variant />`. Teksty PL/EN w lokalnym `COPY` komponentu.

- **Gify (Tenor, pobrane do `public/donate/`, bez hotlinkowania)** — lista w `src/lib/donateGifs.ts` (`DonateGif = { src, kind: "video" | "img", w, h }`), łącznie ~3,4 MB, 33 pliki: małe animacje jako GIF, cięższe jako rendition MP4 Tenora odtwarzane w pętli (`<video autoPlay loop muted playsInline preload="auto">`); jeśli MP4 Tenora ma tylko 1–4 klatki (statyczny podgląd), używamy GIF-a, żeby gif naprawdę się ruszał:
  - `HYPE_GIFS` (9, wokół okna płatności): confused cat, shocked, side-eye whales, zuh cat, sad hamster, attention cat, shocked baby, shocked face, almost-there squirrel;
  - `SAD_GIFS` (8, ekran po wyjściu bez wpłaty): bruh sad cat, sad cat omg, sad bruh oof, sad meme, ronaldo sad, sad cat 2, cat ok yes, sad gatos;
  - `HAPPY_GIFS` (12, ekran podziękowania): yes hell yeah, m, minions, srgod dance, cat dance, khoc, moula, money bands, rich pooh, ai dog money, ai dog dance, happy dance.
- **Układ bez nakładania się i bez „okien”** — `gridSpots()` kładzie gify na zrandomizowanej siatce (losowy przydział gif→komórka, losowy tilt ±4°, pozycja z jitterem ≤25% luzu, rozmiar 76–90% komórki): komórki się nie przecinają, więc żaden gif nie nachodzi na inny ani nie wychodzi poza ekran, a każdy jest duży (na 1440×1000: hype ~150–360 px, sad ~215–300 px, happy ~200–300 px; mobile ~90–160 px). `makeScatter()` = siatka na cały viewport z zarezerwowanym dolnym pasem na tekst (sad 56 px, happy 190/156 px mobile); `makeSpots()` = pasma wokół panelu (lewo/prawo/góra/dół — rozłączne, nic nie wchodzi na panel), gify rozdzielane proporcjonalnie do pól pasm. Gify delikatnie „pływają” (`donateFloat` ±3 px, ±1,5°), wjeżdżają popem (`donateGifIn`). Pozycje losują się na nowo przy każdym otwarciu.
- **Jeden overlay `.donate-layer` z trzema fazami (`data-phase`) i płynnym morphingiem** (bez twardego podmieniania ekranów):
  - `idle` — **minimalistyczny panel płatności** (`max-w-[460px]`, nagłówek `● WESPRZYJ` + ×, dwie kafelkowe opcje: Stripe [Apple Pay / G Pay / karta + **BLIK tylko w wersji PL** — prawdziwe logo `/public/blik.svg`, ciemny kafelek; w EN ikony BLIK nie ma] i PayPal, pod nimi tylko „Dzięki za wsparcie! c:”; bez zbędnych opisów — czytelność priorytetem). **Panel jest wyśrodkowany na każdej szerokości** (także na telefonie: 390×844 → panel 366×330 na środku, 5 gifów nad nim i 4 pod nim; badge na mobile: PL 2×2, EN 3 w jednym rzędzie, od `sm` jeden rząd 4/3); backdrop `blur(4px)` + ciemny tint, 9 gifów reakcji wokół; klik w Stripe/PayPal ustawia `attempted` i pokazuje podpowiedź „Dokończ płatność w nowej karcie, a potem wróć tutaj i zamknij to okno.” / EN. Zamknięcie (×, backdrop, Esc) bez klikniętej płatności → `sad`; po klikniętej płatności → `thanks`. Dostępność: focus przenoszony do dialogu przy otwarciu, Tab uwięziony w dialogu, Esc zamyka wg tych samych zasad, focus wraca do przycisku `WESPRZYJ` po zamknięciu, widoczne `focus-visible` ringi na linkach i ×.
  - **morph `idle → sad/thanks`** (płynne, spokojne przejście; dopracowane po uwagach „przycina jakby strona się zacięła” i „gify znikają na ułamek sekundy i wracają z shuffle”): panel zostaje na 500 ms z `data-leaving="true"` i miękko się zwija (`donatePanelOut` 0,45 s: fade + `translateY(10px) scale(0.96)`); **te same 8 slotów gifów** (klucze po indeksie) przechodzą na nowe pozycje **wyłącznie transformem** (FLIP): `requestClose` liczy scatter i offsety `flip = { dx, dy, s }` **synchronicznie, w tym samym batchu co zmiana fazy** (zero luki na rAF przed startem), `SlotGif` renderuje slot w nowym miejscu, a na 2 klatki cofa go `translate3d(dx, dy, 0) scale(oldW/newW)` z klasą `.is-flip-prep` (`transition: none`, `transform-origin: 0 0`), po czym puszcza do `transform: none` — animuje się tylko `transform` (**0,9 s `cubic-bezier(0.45, 0, 0.25, 1)`**, kaskada **`--i * 42 ms`**, `will-change: transform`); zero animowania `left/top/width`; **zamiana grafiki jest natychmiastowa, bez crossfade’u**: gdy modal jest otwarty, w tle preloadują się wszystkie gify finałów (SAD + HAPPY: `Image()` dla GIF-ów, `<video preload="auto">` dla MP4 → HTTP cache + zdekodowana pierwsza klatka), a `SlotGif` trzyma starą grafikę pod nową (`data-swap="false"`) aż nowe medium zgłosi `load`/`loadeddata` (fallback 450 ms), po czym **w tej samej klatce** chowa starą warstwę (`data-swap="true"` → `.donate-gif-prev { display: none }`) — nowy gif pojawia się dokładnie tam, gdzie był stary (ten sam rect i przechył), i dopiero potem odjeżdża na nowe miejsce; dzięki temu nie ma ani pustej/ciemnej klatki (nowe wideo nie jest jeszcze gotowe), ani półprzezroczystego „ducha” (stara i nowa grafika nigdy nie są widoczne jednocześnie napół transparentne); nadmiarowe sloty znikają jako „ghosty” (`donateGhostOut` 0,65 s); nowe gify w thanks (3 sztuki) wjeżdżają miękkim fade+scale (0,86→1, `donateGifIn` 0,7 s ease-out); **backdrop to trzy statyczne warstwy krzyżowo przełączane opacity** (`.donate-bd-idle`, `.donate-bd-sad`, `.donate-bd-thanks`, `transition: opacity 0,85 s`) zamiast animowania parametrów `backdrop-filter`; poświata thanks `.donate-glow` 0,85 s; nagłówek thanks `donateCaptionIn` 0,85 s (`translateY(12px) scale(0.98)`) od 0,35 s; w finale dół przykrywa delikatny gradientowy scrim (`.donate-layer::after`, 136 px). Zweryfikowane: `PerformanceObserver` longtask w trakcie morphu → `[]`, sloty startują dokładnie w starych rectach (`DIST_FROM_IDLE@40 = [0,0,…]`), `transitionProperty` slotu to `transform`; nagranie `Page.startScreencast` (klatki ~30 fps) potwierdza: pierwsza klatka po kliknięciu pokazuje już smutne gify na starych pozycjach (bez pustych klatek i bez duchów), potem czysty poślizg na nowe miejsca; po ~1,5 s wszystkie na miejscu.
  - `sad` — przyszarza całą stronę, 8 dużych smutnych gifów na siatce na całym ekranie, **żadnego nagłówka** (tekst tylko po płatności), na dole `kliknij gdziekolwiek, żeby wyjść` / `click anywhere to exit`; klik gdziekolwiek lub Esc → animowane zamknięcie. Układ responsywny: panel i gify liczą się z rzeczywistego viewportu (mobile: panel na dole ~280 px wysokości, 9 gifów w 3×3 nad nim ~80–110 px; desktop 1440: gify ~140–400 px; rezerwa dołu w thanks skaluje się z wysokością: `min(base, 0.3 * vh)`, więc w krajobrazie telefonu też się mieszczą).
  - `thanks` — 12 dużych radosnych gifów + nagłówek **„O JA!!! DZIĘKI BARDZO :O”** / **„OH WOW!!! THANK YOU SO MUCH :O”** widoczny od razu (bez podtytułu); **zamknięcie zablokowane przez 5 s** (`THANKS_MIN_MS`, kliknięcia/Esc ignorowane, `cursor: default`); po 5 s pojawia się na dole `kliknij gdziekolwiek, żeby wyjść` / `click anywhere to exit` i dopiero wtedy klik/Esc zamyka.
  - **animowane zamykanie finałów** (`FINALE_OUT_MS = 860 ms`): `data-closing="true"` → gify „spadają” kaskadą (`donateGifOut` 0,52 s, `translateY(96px) scale(0.5) rotate(+14°)`, delay `--i * 26 ms`), nagłówek/podpowiedź gasną (`donateCaptionOut` 0,28 s), cały layer fade-out (`donateFinaleOut` 0,5 s od 0,14 s), po czym stan się resetuje i modal się zamyka; w trakcie zamykania kliknięcia są ignorowane.
  - `prefers-reduced-motion`: wyłączone transitiony i animacje (gify statyczne, morph/close natychmiastowe).
  - Zweryfikowane w Chrome headless (1440×1000, 390×844, PL/EN): idle 9 gifów `ok` i 0 par nachodzących / 0 na panelu; sad 8 gifów 0 par, morph: `data-swap` 8, ghost 1, backdrop w trakcie interpolacji (np. grayscale 0,95 przy 240 ms), wszystkie 8 slotów przesunięte z układu idle, panel zwinięty; thanks 12 gifów 0 par, nagłówek od razu, podpowiedź dopiero po 5 s, wcześniejszy klik/Esc ignorowane; zamykanie animowane (gify w dół, `op` 0,87→0); mobile bez overflow (`docW 390`); `ERRORS []`, build i ESLint czyste.

---

## 4. Design system

Zdefiniowany głównie przez klasy Tailwind w komponentach + `src/app/globals.css`.

| Element | Wartość |
|---|---|
| Tło zewnętrzne (`body`) | `#050507` |
| Tło kolumny / głównej treści | `#09090b` |
| Tło kart / paneli | `#0f0f10` |
| Tło paneli zagnieżdżonych / hover / nagłówków okien | `#18181b` |
| Border podstawowy | `#27272a` |
| Border kolumny (boki) | `#1f1f23` |
| Akcent | `#8b5cf6` (hover `#7c3aed`, jasny `#a78bfa`) |
| Tekst główny | `#fafafa` / biały |
| Tekst muted | `#a1a1aa` / klasy `zinc-400`–`zinc-600` |
| Sukces / błąd | `#22c55e` / `#ef4444` (tekst błędu `#fca5a5`) |
| Font | wszędzie `Geist Mono` (zmienna `--font-geist-mono`), fallback `ui-monospace, SFMono-Regular, monospace`; `Geist Sans` jest ładowany, ale nadpisywany globalnie na mono |
| Szerokość treści | layout `1080px`; podstrona apki `900px`; modal `520px` |
| Scrollbar | 8px, tor `#09090b`, kciuk `#27272a` → hover `#3f3f46`, bez zaokrągleń; na PC ≥1024 px z fine pointerem natywny schowany, zastąpiony minimalistycznym rulerem (kciuk `#a78bfa`/`#c4b5fd`, odczyt `#c4b5fd`, ticki `#fafafa` 0,16/0,36) — patrz 3.7 |
| Zaznaczanie tekstu | `rgba(139, 92, 246, 0.3)` |
| Promienie | kolumna i większość kart bez zaokrągleń; zaokrąglone są: ikony w kartach/detalu, ramki podglądów, modale, inputy/textarea, przyciski akcji, galeria i badge |
| Sygnatura marki | logo `logo-pixel.png` (pixel-art), fioletowy `_` po nagłówkach, kot `/kot.png`, „3D gloss” na ikonach |

**Uwaga:** `README.md` nadal mówi „zero zaokrągleń”, co nie odpowiada już rzeczywistości (patrz sekcja 14).

---

## 5. Architektura i pliki

### 5.1. Stack

- **Next.js 16.3.4** (App Router, Turbopack w dev/build)
- **React 19.2.8**, **React DOM 19.2.8**
- **TypeScript 5** (`strict: true`, alias `@/*` → `src/*`)
- **Tailwind CSS v4** (`@tailwindcss/postcss`, `@import "tailwindcss"` w `globals.css`)
- **ESLint 9** (`eslint-config-next`)
- Zero dodatkowych bibliotek runtime (brak UI kitów, state managerów, ORM, analityki).
- `next.config.ts`: tylko `devIndicators: false` (wyłącza pływający wskaźnik dev; w produkcji nie występuje).

### 5.2. Drzewo projektu

```text
olivier-lehner/
├── AGENTS.md                 # reguły dla agentów + wskaźnik do tego pliku
├── CLAUDE.md                 # @AGENTS.md
├── README.md                 # start projektu i (nieaktualny) opis moków
├── PROJECT.md                # ten dokument
├── docs/
│   └── remo-gallery-rollback.md
├── .env.example              # opcjonalna konfiguracja Resend
├── .vscode/                  # launch.json, tasks.json (dev)
├── next.config.ts
├── package.json / package-lock.json
├── tsconfig.json / eslint.config.mjs / postcss.config.mjs
├── public/
│   ├── downloads/            # DMG + README.txt
│   ├── icons/                # ikony aplikacji
│   ├── screenshots/          # zrzuty i wideo per aplikacja
│   ├── olivier-lehner.jpg    # kolorowe zdjęcie do sekcji „O mnie” (720×720) + JSON-LD/OG
│   ├── og.jpg                # karta OG 1200×630 (zdjęcie + nazwa + opis)
│   ├── olivier-skeleton.jpg  # szkielet zdjęcia do easter eggu „design mode” (720×720)
│   ├── donate/               # gify Tenora do modala wsparcia (GIF lub MP4, ~3,4 MB, 33 pliki)
│   ├── blik.svg              # logo BLIK (badge w panelu płatności, tylko wersja PL)
│   ├── logo-pixel.png, kot.png, favicon.ico, icon.png, apple-touch-icon.png
│   └── ...                   # nieużywane pliki (sekcja 14)
└── src/
    ├── app/
    │   ├── layout.tsx        # root layout, fonty, metadata, JSON-LD, Header/Footer
    │   ├── page.tsx          # strona główna (hero, AnimatedJson, featured Memo, filtr, AppCard)
    │   ├── globals.css       # Tailwind + zmienne, typografia mono, scrollbar
    │   ├── robots.ts
    │   ├── sitemap.ts
    │   ├── api/feedback/route.ts
    │   ├── admin/feedback/page.tsx  # prywatna skrzynka feedbacku (noindex)
    │   └── app/[slug]/
    │       ├── page.tsx      # server: metadata + JSON-LD + render klienta
    │       └── AppDetailClient.tsx
    ├── components/
    │   ├── Header.tsx
    │   ├── Footer.tsx
    │   ├── AppCard.tsx
    │   ├── AboutSection.tsx  # sekcja „O mnie” na homepage (zdjęcie, bio, LinkedIn, design mode)
    │   ├── FeedbackSection.tsx
    │   ├── FeedbackAdmin.tsx # klient /admin/feedback: token + lista wiadomości z Redisa
    │   ├── SiteEffects.tsx   # globalny smooth wheel (Lenis-like) + reveal on scroll (IntersectionObserver + MutationObserver)
    │   ├── ScrollRuler.tsx   # niestandardowy pasek przewijania „ruler” przy prawej krawędzi (PC)
    │   └── DonateModal.tsx   # modal wsparcia: panel + gify reakcji + finały sad / thanks (morph, animowane zamykanie)
    └── lib/
        ├── apps.ts           # dane aplikacji (SSOT treści)
        ├── i18n.tsx          # LanguageProvider, słownik PL/EN
        ├── donateGifs.ts     # listy gifów Tenora (HYPE 9 / SAD 8 / HAPPY 12) dla DonateModal
        └── scroll.ts         # kontroler przewijania: lerp kółkiem (smoothWheelBy), glideTo (easeOutExpo)
```

### 5.3. Odpowiedzialności plików

- **`src/lib/apps.ts`** — jedyne źródło prawdy o aplikacjach: typ `AppEntry`, tablica `apps`, pomocnik `getAppBySlug`. Zmiana tej tablicy automatycznie aktualizuje homepage, karty, statyczne podstrony, metadane, JSON-LD i sitemapę.
- **`src/lib/i18n.tsx`** — kontekst języka `pl/en`, słownik `t`, `useLang`, `useT`; zapis `localStorage["olivier-lang"]`; domyślnie polski, a przy braku zapisu język przeglądarki (jeśli zaczyna się od `en` → angielski); synchronizuje `document.documentElement.lang`.
- **`src/app/layout.tsx`** — SEO globalne, fonty, provider języka, wspólna rama, stopka desktopowa, globalny JSON-LD; od 2026-12-24 także `<Analytics />` z `@vercel/analytics` (Web Analytics — odsłony/odwiedzający w panelu Vercel → Analytics; wcześniejsze wejścia nie były mierzone, bo skryptu nie było na stronie).
- **`src/app/page.tsx`** — cała strona główna łącznie z `AnimatedJson` i blokiem featured Memo (Memo jest tam pobierane przez `apps.find(a => a.slug === "memo")!` — usunięcie Memo z `apps.ts` wysadzi stronę); renderuje też `<AboutSection />` pod siatką aplikacji.
- **`src/components/AboutSection.tsx`** — sekcja „O mnie” (`<section id="about">`): zdjęcie `public/olivier-lehner.jpg` (warstwa czarno-biała + kolorowa odsłaniana maską za kursorem) z ochroną przed przeciąganiem/pobieraniem, ciężka animacja reveal / dryf przy scrollu / tilt 3D / latarka koloru, easter egg „design mode” po kliknięciu zdjęcia (nakładka-portal na cały przewijalny dokument — najpierw od dołu buduje się 5 s: przyciemnienie fade, linie rysowane `stroke-dashoffset` od dołu strony, napisy typewriterem, ramki z uchwytami i wymiarami wszystkich bloków, duży kursor macOS na desktopie (bez marquee), który przeciąga prostokąt dużego pola tekstowego na większość szerokości strony, puszcza, klika w środku i wypisuje w nim frazę `COPY.*.blueprintTyped` — PL „siemano brachu, witam na mojej stronie” / EN „hey dude, welcome to my site”, zdjęcie zmienia się w szkielet `public/olivier-skeleton.jpg`; potem hold 3 s i 5 s odwracanie wsteczne z odpisaniem tekstu; toolbar `olivier-lehner.fig`, `Esc`/klik), bio PL/EN w `COPY` (nowe, 3 akapity), link LinkedIn (nowa karta), `prefers-reduced-motion`; przy otwarciu dokłada `html.bp-on` + `.is-in.is-bp` ukrytym jeszcze blokom `[data-reveal]`, żeby pomiar ramek był w finalnym układzie.
- **`src/app/app/[slug]/page.tsx`** — metadane per aplikacja, canonical, OG/Twitter, JSON-LD `SoftwareApplication`, generowanie statycznych parametrów.
- **`src/app/app/[slug]/AppDetailClient.tsx`** — UI detalu, galeria, lightbox, przyciski, feedback, pływający powrót.
- **`src/components/Header.tsx`** — nagłówek (sticky, widoczny cały czas), PL/EN (desktop), kot; przycisk `WESPRZYJ` otwiera `<DonateModal variant="desktop" />`.
- **`src/components/Footer.tsx`** — mobilny fixed bar (PL/EN, copyright, wsparcie + kot); przycisk wsparcia otwiera `<DonateModal variant="mobile" />`.
- **`src/components/DonateModal.tsx`** — wspólny modal wsparcia (desktop + mobile): panel płatności z 9 gifami reakcji wokół, płynny morph w ekran smutku (8 gifów, przyszarzona strona, tylko dolna podpowiedź, zamknięcie klikiem) lub podziękowania (12 gifów + „O JA!!! DZIĘKI BARDZO :O”, blokada zamknięcia 5 s, potem podpowiedź na dole), animowane zamykanie (gify spadają kaskadą); teksty PL/EN w `COPY`, style `.donate-*` w `globals.css`.
- **`src/lib/donateGifs.ts`** — typ `DonateGif` i listy `HYPE_GIFS` (9), `SAD_GIFS` (8), `HAPPY_GIFS` (12) wskazujące na `/donate/*`.
- **`src/components/AppCard.tsx`** — karta aplikacji na homepage.
- **`src/components/FeedbackSection.tsx`** — formularz feedbacku (klient): wybór typu (Pomysł/Błąd/Inne), wiadomość, kontakt, honeypot, 30 s cooldown, przy błędzie komunikat + przycisk „Skopiuj treść” (bez adresu e-mail i bez `mailto:` — adres nie występuje nigdzie w kodzie strony).
- **`src/app/api/feedback/route.ts`** — walidacja, rate limit (5/10 min/IP, in-memory), fan-out równoległy do Upstash Redis (`LPUSH olivier:feedback`), Telegrama, Discorda i Resend (timeout 6 s każdy), uczciwe `ok`/`502`; `GET ?token=` czyta wiadomości z Redisa.
- **`src/components/FeedbackAdmin.tsx` + `src/app/admin/feedback/page.tsx`** — prywatna skrzynka `/admin/feedback` (token `FEEDBACK_ADMIN_TOKEN`, filtry, kopiowanie, `noindex`).
- **`src/app/robots.ts` / `sitemap.ts`** — SEO techniczne.
- **`src/app/globals.css`** — zmienne kolorów, wymuszenie mono, scrollbar, selection; style modala wsparcia (`.donate-layer`, `.donate-backdrop`, `.donate-glow`, `.donate-scatter`, `.donate-gif*`, `.donate-panel`, `.donate-thanks-*`, `.donate-bottom-hint`, `.donate-ghost`, keyframes morphu/zamykania); style reveal (`[data-reveal]`: 60 px + `scale(0.965)` + `blur(14px)`, `revealIn` 1,05 s, `[data-reveal-group]`, `.is-bp`), oraz komplet stylów minimalistycznego rulera (`.ruler`, `.ruler-frost`, `.ruler-track`, `.ruler-tick`, `.ruler-label`, `.ruler-thumb`, `.ruler-readout`), media query ukrywające natywny scrollbar + `body { padding-right: 60px }` na PC i wariant `prefers-reduced-motion`.
- **`src/lib/scroll.ts`** — bezstanowy moduł kontrolera przewijania: `smoothWheelBy(dy)` (lerp kółkiem, `WHEEL_TAU 160 ms`, przejmuje pozycję po natywnym scrollu), `glideTo(y, dur)` (animacja `easeOutExpo`, `dur ≤ 0` = natychmiast), `stopScrollAnimation()` (przerwanie lerpa/skoku przy chwytaniu kciuka rulera), `clampScroll`, `maxScroll`, `easeOutExpo`.
- **`src/components/SiteEffects.tsx`** — kliencki komponent bez UI (renderuje `null`), montowany raz w layoucie: nasłuch `wheel` (tylko fine pointer + bez reduced motion; pomija gesty poziome, pinch, `overflow: hidden` i zagnieżdżone scrollowalne kontenery; na krawędzi strony oddaje `wheel` natywnemu rubber-bandowi dopiero, gdy lerp nie jest w toku) wołający `smoothWheelBy` oraz obserwator reveal (`IntersectionObserver` z `rootMargin: 0px 0px -15% 0px`, jednorazowo, kaskada `--rd` co 110 ms w grupach, `MutationObserver` reagujący tylko na dodane elementy z `[data-reveal]`).
- **`src/components/ScrollRuler.tsx`** — minimalistyczny ruler scrollbar: 51 ticków co 2% + 11 etykiet 0–100 co 10%, kciuk proporcjonalny do viewportu (`max(26 px, vh/docH * tor)`) z lerpem `THUMB_TAU 95 ms`, odczyt `NN%` tylko przy hover/focus/drag (tekst odczytu aktualizowany wyłącznie wtedy; `aria-valuenow` zawsze co 1%), przeciąganie kciuka 1:1, klik w tor → `glideTo` z centrowaniem kciuka (ruch > 4 px zamienia w drag), kółko/klawiatura, `aria-valuenow`; renderuje się tylko dla `(hover: hover) and (pointer: fine) and (min-width: 1024px)` i jest statyczny w reduced motion; `useLang` tylko do `aria-label`.

### 5.4. Model danych aplikacji (`AppEntry`)

```ts
type AppEntry = {
  slug: string;            // URL: /app/<slug>
  icon: string;            // ścieżka /icons/... albo znak/emoji
  name: string;
  category: "macos" | "web";
  version: string;
  size: string;            // np. "72 MB" (fraza wyświetlana)
  os: string;              // np. "macOS 11+"
  languages?: ("pl" | "en")[];
  downloadUrl?: string;    // np. "/downloads/Memo.dmg"
  websiteUrl?: string;     // dla apki web bez pliku
  githubUrl?: string;      // obecnie nieużywane w UI
  description: { pl: string; en: string };
  longDescription: { pl: string; en: string };
  screenshots: string[];   // ścieżki JPG/PNG/MP4; pierwszy nie-MP4 służy jako OG image
  steps: { pl: string[]; en: string[] };
  features: { pl: string[]; en: string[] };
  updatedAt: string;       // YYYY-MM-DD; używane w sitemap
};
```

Obecnie w UI detalu renderowane są: `name`, `icon`, `description[lang]`, `size`, `os`, `languages`, `screenshots`, akcja z `downloadUrl`/`websiteUrl`. Pola `version` (poza pillami? **nie** — w detalu nie ma pigulki wersji od commita `d114886`), `longDescription`, `steps`, `features`, `githubUrl` nie są wyświetlane w obecnym UI (historyczne/SEO). `updatedAt` zasila `sitemap.ts`. Jeśli dodajesz nową apkę, wypełnij je i tak — są częścią kontraktu.

---

## 6. Internacjonalizacja (PL/EN)

- Domyślny język: polski; wybór zapisywany w `localStorage` pod kluczem `olivier-lang`; wykrywanie `navigator.language` tylko przy braku zapisu.
- Przełącznik:
  - desktop: w nagłówku (`PL | EN`),
  - mobile: w dolnym pasku (`PL | EN`).
- Tłumaczone są teksty interfejsu (nawigacja, hero, filtry, CTA, nagłówki sekcji, feedback, przyciski wsparcia) oraz opisy aplikacji (`description[lang]`). Wyjątki: niektóre komunikaty w `AppDetailClient` (404), `Brak wyników`, część etykiet w modalach płatności (częściowo przez `lang`), nazwa „Memo_” itp.
- Słownik `t` w `src/lib/i18n.tsx` zawiera też klucze nieużywane lub historyczne (`apps`, `about`, `contact`, `heroSub`, `allApps`, `details`, `howItWorks`, `features`, `info`, `version`, `size`, `system`, `updated`, `footer`, `donatePlaceholder`, `feedbackType*`, itd.).
- **Uwaga:** `count: { pl: "3 aplikacje", en: "3 apps" }` jest nieaktualne, jeśli liczba aplikacji się zmieni — obecnie nie jest używane w głównym UI, ale nie Polegaj na nim.
- `document.documentElement.lang` jest aktualizowane przy każdej zmianie języka (`pl`/`en`).

---

## 7. Feedback — UI, API, dostarczanie

### 7.1. Formularz (`src/components/FeedbackSection.tsx`)

- Widoczny na każdej podstronie `/app/[slug]` pod galerią.
- Pola: wybór typu jako 3 pill-przyciski `Pomysł | Błąd | Inne` (`feature | bug | other`, `aria-pressed`, domyślnie `Inne`; 2026-12-22), textarea wiadomości (wymagane, min. 10 znaków, `maxLength=2000`), opcjonalny kontakt `email` (`maxLength=120`), ukryty honeypot (`type="text"`, `tabIndex=-1`, `aria-hidden`).
- Przycisk wysyłki jest aktywny dopiero od 10 znaków (po trim) i nie podczas wysyłania.
- Limit po stronie klienta: `localStorage["feedback-last"]`, min. 30 s między wysłaniami z danej przeglądarki.
- Po sukcesie: zielony box z podziękowaniem i przyciskiem „WYŚLIJ KOLEJNY →”; sukces „wygasa” po 6 s. Po błędzie: czerwony box z komunikatem z API oraz — jeśli wiadomość ma ≥10 znaków — przycisk **„Skopiuj treść”** (kopiuje wiadomość + opcjonalny kontakt do schowka; `mailto:` i adres e-mail usunięte 2026-12-31, żeby adres nigdy nie był widoczny na stronie). Pod formularzem krótka nota „Trafia prosto do mnie. Bez spamu.” (bez adresu).
- Body żądania:
  ```json
  { "appSlug": "memo", "appName": "Memo", "type": "bug", "message": "...", "contact": "...", "lang": "pl" }
  ```

### 7.2. Endpoint (`src/app/api/feedback/route.ts`) — przebudowany 2026-12-22

**Dlaczego przebudowany:** wcześniej endpoint miał tylko `Resend` (nie skonfigurowany — brak env) i fallback `FormSubmit` z tokenem-hashem i `Origin/Referer: https://olivierlehner.pl` (stara domena). FormSubmit na ten token zwraca dziś **HTTP 500 „Server Error”** (a na goły e-mail timeout), więc **żaden e-mail nie wychodził**, a endpoint i tak zwracał `200 { ok: true }` — formularz pokazywał „Dzięki! 🙏”, a wiadomości lądowały wyłącznie w `console.log` (logi Vercel Functions na Hobby mają krótką retencję, więc starsze przepadły; można je jeszcze sprawdzić w Vercel → projekt → Logs po `[feedback]`, jeśli nie minęła retencja, oraz w spamie Gmaila / mailu aktywacyjnym FormSubmit). FormSubmit został **usunięty** z kodu.

Nowy pipeline (bez dodatkowych zależności — czysty `fetch`, każdy kanał z własnym timeoutem 6 s, wszystkie wywoływane **równolegle**):

- **Upstash Redis (REST) — trwały zapis** (zalecany): env `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (albo `KV_REST_API_URL` + `KV_REST_API_TOKEN`; integracja „Upstash for Redis” z Vercel Marketplace wstrzykuje je sama). Wpis JSON trafia przez `LPUSH olivier:feedback <json>` (najnowsze na początku listy).
- **Telegram bot — natychmiastowy push + historia czatu** (najszybszy w konfiguracji): env `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` → `sendMessage` (`parse_mode: HTML`, escape'owana treść, bez preview).
- **Discord webhook** (opcjonalnie): `DISCORD_WEBHOOK_URL` → wiadomość na kanał (`allowed_mentions: none`).
- **Resend — e-mail** (skonfigurowany 2026-12-22): `RESEND_API_KEY`, `FEEDBACK_TO` (wymagane; adres odbiorcy wyłącznie z env — brak hardcoded fallbacku w kodzie), `RESEND_FROM` (domyślnie `Feedback <onboarding@resend.dev>`; po weryfikacji domeny `Olivier Lehner <feedback@mail.olivierlehner.xyz>`). **Mail jest czysty — bez zbędnych informacji** (na życzenie użytkownika, 2026-12-22): temat `Feedback: <appName>`, treść = sama wiadomość, a pod nią tylko `Aplikacja: <appName>` i — jeśli autor podał — `Email: <kontakt>` (gdy nie podał, linijki Email nie ma); zero IP, ID, języka, typu, daty, nagłówków. HTML: ten sam układ w prostym mono (`white-space: pre-wrap`, szara linijka meta). `reply_to` = kontakt jeśli zawiera `@`. Telegram i Discord również dostały ten sam minimalistyczny format (`<b>App</b>` + wiadomość + opcjonalny `Email:`).
- **`console.log("[feedback]", …)`** — krótki log (id, app, typ, kanały które dostarczyły) jako backup; przy całkowitej porażce pełny wpis leci przez `console.warn("[feedback:undelivered]", …)` i endpoint zwraca **`502 { ok: false, error }`** (PL/EN) — klient pokazuje błąd + przycisk „Skopiuj treść”.
- **`ok: true` tylko gdy przynajmniej jeden kanał naprawdę dostarczył** (`200 { ok: true, id }`). Jeśli żaden kanał nie jest skonfigurowany → `502` z komunikatem (bez cichego sukcesu).
- Walidacja bez zmian: `appSlug` wymagany (≤80), `appName` ≤80, `type ∈ {feature, bug, other}`, `message` 10–2000 znaków, `contact` ≤120, `lang ∈ {pl, en}`, maks. 3 linki `http(s)://` w wiadomości (400).
- **Rate limit (in-memory, per instancja funkcji):** 5 wiadomości / 10 min / IP → `429` z komunikatem PL/EN. Honeypot po stronie klienta bez zmian.
- **`GET /api/feedback?token=…` — podgląd zapisanych wiadomości** (dla `/admin/feedback`): wymaga `FEEDBACK_ADMIN_TOKEN` (503 gdy brak) i zgodnego `?token=` (401 gdy zły) oraz skonfigurowanego Redisa (503 gdy brak); zwraca `{ ok: true, count, items: [...] }` (najnowsze pierwsze, `Cache-Control: no-store`).
- **`/admin/feedback`** (`src/app/admin/feedback/page.tsx` + `src/components/FeedbackAdmin.tsx`, `noindex`, nigdzie niepodlinkowana): pole na token (zapamiętywany w `localStorage["feedback-admin-token"]`), lista wiadomości (typ, aplikacja, data, treść, klikalny kontakt, ID), filtry typów z licznikami, kopiowanie pojedynczej wiadomości i wszystkich (JSON), komunikaty błędów 401/503 z podpowiedzią, jakich env brakuje. Strona jest w layoucie globalnym (własne `<main>`), renderuje się tylko po stronie klienta po podaniu tokenu.
- `.env.example` opisuje wszystkie kanały i zmienne (patrz plik). **Ważne:** zmienne środowiskowe dodaje się w Vercel → Project → Settings → Environment Variables (Production), po czym trzeba zrobić **Redeploy**; lokalnie można je wrzucić do `.env.local`.
- **Resend — stan na 2026-12-22 (skonfigurowany przez agenta przez `resend login --web`):** konto Resend użytkownika (oauth, full_access w Keychain), domena **`mail.olivierlehner.xyz`** utworzona w Resend (id `2fa0fc7c-50df-4532-a7c0-fa81b86f2373`, region `eu-west-1`, TLS enforced, sending enabled / receiving disabled; status `not_started` — czeka na rekordy DNS w Spaceship: TXT `resend._domainkey.mail` = DKIM `p=MIGf…`, MX `send.mail` → `feedback-smtp.eu-west-1.amazonses.com` (prio 10), TXT `send.mail` = `v=spf1 include:amazonses.com ~all`, CNAME `rsend.mail` → `send.forge.rmta.net`; brak Domain Connect; brak rekordu DMARC — dodać `_dmarc` TXT `v=DMARC1; p=none;`). Klucz API tylko do wysyłki, ograniczony do tej domeny (`resend api-keys create --permission sending_access --domain-id …`), zapisany w `.env.local` (chmod 600, poza gitem) i w Vercel Production (`RESEND_API_KEY`); env w Vercel: `RESEND_API_KEY`, `RESEND_FROM` (tymczasowo `Olivier Lehner <onboarding@resend.dev>` — działa w trybie testowym na adres rejestracyjny; po weryfikacji domeny zmienić na `Olivier Lehner <feedback@mail.olivierlehner.xyz>`), `FEEDBACK_TO` = adres Gmail użytkownika (tylko w env, nigdy w kodzie), `FEEDBACK_ADMIN_TOKEN` (32 znaki, w `.env.local`; potrzebny też Redis do `/admin/feedback`). Testowy mail z `onboarding@resend.dev` na adres użytkownika przyjęty przez Resend (id `01a29dc8-…`). Vercel CLI 69.7.0 zainstalowany w `~/.local/bin/vercel` (npm global był root-owned), projekt zalinkowany (`.vercel/project.json`, `olivier23/olivier-lehner`), plugin Vercel dodany do OpenCode (`~/.config/opencode/opencode.jsonc`: `plugins: ["github:vercel/vercel-plugin"]`, `mcp.servers.vercel` = `https://mcp.vercel.com`).
- Minimalna konfiguracja, żeby feedback znów działał: **Telegram** (bot z @BotFather → token + `getUpdates` po wysłaniu „/start” do bota daje `chat.id`) i/lub **Upstash Redis** (Vercel → Storage → Upstash Redis → Connect) + `FEEDBACK_ADMIN_TOKEN` do podglądu na `/admin/feedback`. Resend/Discord są opcjonalne.

---

## 8. Wsparcie / płatności

- **Stripe:** `https://donate.stripe.com/5kQ5kDfGIbj18C4b4Qao801` (bieżący link od commita `ea3b0e3`; wcześniejszy link zmieniony).
- **PayPal:** `https://paypal.me/OlivierLehner2006`.
- Oba linki są otwierane w nowej karcie (`target="_blank" rel="noopener noreferrer"`).
- Wizualnie opcje są przedstawione jako białe „logotypy” (Apple Pay / G Pay / karta dla Stripe; PayPal) w panelach z hoverem.
- Historia: wcześniej w modalach był też badge BLIK (usunięty w `ea3b0e3`); pierwsza wersja używała prostego alertu/placeholdera (README nadal to opisuje). Obecnie nie ma backendu płatności — to zwykłe linki zewnętrzne.

---

## 9. SEO i metadane

### Globalne (`src/app/layout.tsx`)

- `metadataBase`: `https://www.olivierlehner.xyz`
- `title.default`: `Olivier Lehner` (bez „— Apps”, 2027-01-02); szablon: `%s — Olivier Lehner`
- `description`: „Olivier Lehner — proste aplikacje na macOS i web, które oszczędzają czas. Bez subskrypcji.” (uniwersalny, bez nazw apek — 2026-12-31)
- `keywords`: Olivier Lehner, aplikacje macOS, aplikacje web, narzędzia produktywności, aplikacje użytkowe, bez subskrypcji
- `authors`, `creator`: Olivier Lehner
- `alternates.canonical`: `/`
- `openGraph`: `website`, `pl_PL`, `siteName: Olivier Lehner`, `url` www, image `/og.jpg` (1200×630 — kolorowe zdjęcie + „Olivier Lehner” + uniwersalny opis; wygenerowana 2026-12-31), title „Olivier Lehner”, uniwersalny opis
- `twitter`: `summary_large_image`, `/og.jpg`, te same tytuły/opisy
- `robots`: `index, follow`, googleBot z `max-image-preview: large`, `max-snippet: -1`
- **JSON-LD** (jeden blok w `layout.tsx`, `@graph`, rozszerzony 2026-12-31 pod Google Search/Images):
  - `WebSite`: `@id` `…#website`, nazwa `Olivier Lehner`, URL `https://www.olivierlehner.xyz`, `inLanguage: ["pl","en"]`, `publisher` → Person;
  - `ProfilePage`: `@id` `…#profile`, `url` www, `isPartOf` → WebSite, `mainEntity` → Person;
  - `Person`: `@id` `…#person`, `name: "Olivier Lehner"`, `url` www, `jobTitle: "Menedżer ds. treści"`, uniwersalny `description`, `image` jako `ImageObject` (`https://www.olivierlehner.xyz/olivier-lehner.jpg`, 720×720, `caption: "Olivier Lehner — zdjęcie profilowe"`), `sameAs` LinkedIn, `mainEntityOfPage` → ProfilePage.

### Podstrony (`/app/[slug]`)

- `title` absolutny: `<Nazwa> — Olivier Lehner`.
- `description`: `<Nazwa>: <description.pl> (<os>, <size>)`.
- `canonical`: `https://www.olivierlehner.xyz/app/<slug>`.
- OpenGraph: `type: article`, `locale pl_PL`, tytuł, opis `description.pl`, `og:image` = pierwszy z `screenshots` niebędący `.mp4` (fallback `icon`).
- Twitter: `summary_large_image` z tym samym obrazem.
- JSON-LD `SoftwareApplication`: `name`, `url`, `applicationCategory: "UtilitiesApplication"`, `operatingSystem`, `softwareVersion`, `description: app.description.en`, `image` (ikona + zrzuty ekranu, bez `.mp4`), `screenshot` (same zrzuty), `author` Person z `@id` `…#person` i zdjęciem `/olivier-lehner.jpg`, `offers` z ceną `0` i walutą `PLN`.
- Strona serwerowa (`page.tsx`) oddzielona od klienta (`AppDetailClient.tsx`), żeby Google widziało treść i unikalne metadane (refaktor z `0c95abb`).

### Techniczne SEO

- `robots.ts`: `User-Agent: *` → `Allow: /`, dodatkowo `Googlebot-Image` → `Allow: /`, `Sitemap: https://www.olivierlehner.xyz/sitemap.xml`.
- `sitemap.ts`: `/` (`lastModified: new Date()`, `daily`, priority 1, `images`: `/olivier-lehner.jpg`, `/og.jpg`) + każda apka `/app/[slug]` (`lastModified` z `updatedAt`, `weekly`, priority 0.8, `images`: ikona + wszystkie zrzuty ekranu poza `.mp4`).
- **Zdjęcia pod Google Images (2026-12-31):** kolorowe zdjęcie pod opisową nazwą `public/olivier-lehner.jpg` (stary `/olivier.jpg` → przekierowanie 308 w `next.config.ts`), opisowe `alt` („Olivier Lehner — zdjęcie profilowe”, „<Apka> — zrzut ekranu N”, „<Apka> — ikona aplikacji”), opisowe nazwy plików zrzutów (`memo-mind-map-macos-N.jpg`, `remo-sticky-notes-macos-N.jpg`, `always-on-the-top-pin-window-macos-1.jpg`), karta OG `/og.jpg` (1200×630).
- Domena: `https://www.olivierlehner.xyz` jest kanoniczna; `olivierlehner.xyz` (apex) przekierowuje na `www` (308 wg sesji). Live sprawdzone 2026-12-18: `/robots.txt`, `/sitemap.xml` (4 URL-e: `/`, `/app/memo`, `/app/remo`, `/app/always-on-the-top`), `/` → 200, tytuł OK; `/app/memo` → tytuł `Memo — Olivier Lehner`, canonical OK, `softwareVersion: 1.0.0`.
- Brak Google Analytics / pixel / cookies. Brak weryfikacji Search Console w kodzie (integracja po stronie użytkownika).

---

## 10. Deploy i środowisko

- **GitHub:** `o-lehner/olivier-lehner`, publiczne, branch `main`; remote `origin https://github.com/o-lehner/olivier-lehner.git`.
- **Vercel:** projekt podłączony do repo; **`git push origin main` automatycznie buduje i publikuje** (zwykle ~30–60 s). Brak lokalnego `.vercel` w repo. Nie ma potrzeby ręcznego `vercel --prod`.
- **Domena:** `https://www.olivierlehner.xyz`; DNS/HTTPS obsługiwane przez Vercel (domena kupiona w Spaceship, historyczne rekordy A/CNAME zmieniane w sesji).
- **Funkcja serverless:** `/api/feedback` (Route Handler) działa na Vercel Functions; logi dostępne w Vercel. Zmienne środowiskowe (`RESEND_API_KEY`, `FEEDBACK_TO`, `RESEND_FROM`) ustawiane w Vercel, opcjonalne.
- **Lokalnie:**
  ```bash
  cd ~/Documents/olivier-lehner
  npm install
  npm run dev      # http://localhost:3000
  npm run build    # weryfikacja przed commitem
  npm run start    # serwowanie produkcyjnego builda lokalnie
  npm run lint
  ```
  Brak skryptu testowego i brak testów automatycznych — głównym sprawdzianem jest `npm run build` + ręczna weryfikacja/curl.
- **Artefakty:** DMG, ikony i screeny są commitowane bezpośrednio do repo (GitHub → Vercel jako statyki). Limit GitHuba: 100 MB na plik; `Memo.dmg` musi być < 100 MB (stosujemy ULMO lzma).
- **Next dev a AGENTS.md:** `next dev` potrafi dopisywać blok `<!-- BEGIN:nextjs-agent-rules -->…<!-- END:nextjs-agent-rules -->` w `AGENTS.md`. Nie usuwaj tego bloku; zmiany rób poza nim.

---

## 11. Historia i decyzje — co się sprawdziło, a co nie

Chronologia na podstawie 71 commitów (48 z września 2026, 23 z grudnia 2026) i sesji OpenCode.

### 11.1. Kamienie milowe

| Data | Commit / wydarzenie | Co się stało |
|---|---|---|
| 2026-09-01 | `a17bcc0`, `c16ffe5` | Start Next.js; strona w stylu opencode z 3 mockami (SzybkiZapis, MergePro, Katalog Stron), PL/EN |
| 2026-09-01 | `d4a6df1`–`9e0455f` | Dopracowanie stylu opencode (kolumna 1080px, tła, mono, bordery, logo); podmiana mocków na prawdziwe **Remo 1.1** + PayPal |
| 2026-09-01 | `95918f2`–`4d7e807` | Uproszczenie podstrony apki, prawdziwa ikona i opis Remo |
| 2026-09-02 | `e8c6953`–`8f2881e` | Stripe donate link, centrowanie modala, powiększenie ikon płatności |
| 2026-09-02 | `45b3514`, `0e06fa5`–`7856d48` | Ikona z efektem 3D, prawdziwe screeny Remo, galeria 16:10, in-page lightbox, kompresja/opiski |
| 2026-09-02 | `2f8a53c`–`d114886` | Układ detalu 3/4 + 1/4 (JĘZYKI), rozmiar/OS, usunięcie pigulki wersji |
| 2026-09-02 | `6760ecb`–`f6445ce` | Animowany kot przy `WESPRZYJ`, mocniejszy hover, poprawki pozycji kota |
| 2026-09-03 | `acc39c5` | **Always On The Top 1.0** + prosty feedback + wideo w screenshotach |
| 2026-09-03 | `21f31fe`, `30dc8af`, `8026373` | Mobile: sam header z logo + fixed bottom bar; kompresja mediów; ikona detalu 96px |
| 2026-09-06 | `0c95abb` | SEO: canonical na `olivierlehner.xyz`, sitemap, robots, per-app metadata + JSON-LD; podział detalu na server/client |
| 2026-09-06 | `ea3b0e3` | Nowy link Stripe, usunięcie BLIK |
| 2026-09-06 | `0c95abb` + sesja | Domena `olivierlehner.xyz` podpięta (Vercel), Search Console, sitemap |
| 2026-12-16 | `58cbd19` i seria `d934930`–`be0a7e4` | **Memo** dołącza do strony: Electron, mapy myśli, ikona (kilka iteracji), zrzuty, demo MP4, poprawka checkboxa, finalny build, featured block |
| 2026-12-16 | `88654d8` | Featured Memo na homepage + adaptacyjny mark w apce; nowy build |
| 2026-12-16 | `9f2679f` | Memo: kontrola obrazów w węzłach, grubość strzałek, nowy build ULMO 74 MB i nowe screeny; LinkedIn + Person JSON-LD |
| 2026-12-16 | `3a8658c`, `ac036bf`, `5bc6efa`, `a3a9059` | Memo PL/EN, szybkie `+`, pełna ikona na homepage, poprawki plusów/rozwijania; buildy na stronie |
| 2026-12-17 | `434c8df`, `1836362`, `f7e758e`, `0be45e2`, `1fbffa5` | Remo: nowy DMG 1.5 MB, eksperymentalna galeria 2026-12 → przywrócenie oryginalnych 5 screenów, nazwa „Remo” |
| 2026-12-17 | `c4f1608` → `1db9a5f` | Memo: publikacja nowego drag/drop z szarymi podpowiedziami → użytkownik zgłasza „podgląd się psuje” → **revert strony do starego DMG** (`1db9a5f`), przywrócenie starej apki w `/Applications` |
| 2026-12-19 | lokalnie (niezacommitowane) | **Sekcja „O mnie”** na homepage (`AboutSection`): samo zdjęcie `public/olivier.jpg` bez ramki (tylko delikatny fioletowy cień), z ciężką, subtelną animacją (interpolacja `rAF` z bezwładnością): reveal, dryf przy scrollu (±6 px), delikatny tilt 3D (±4°/±5,5°/±0,7°) zamiast powiększania i „latarnia koloru” (88 px) za kursorem odsłaniająca wyłącznie kolorową wersję zdjęcia (bez fioletu); bio PL/EN jako swobodna parafraza profilu (Microsoft 365, SharePoint, Teams, AI, zdalna ekipa, Excel/Word/Power Automate, zdanie o apkach i puenta) bez tagów i lokalizacji; usunięty kiczowaty easter egg „boop”/dymek; nowy easter egg „design mode / blueprint” po kliknięciu zdjęcia (kierunek wybrany): cała widoczna strona na 3,8 s staje się widokiem z Figmy (grayscale backdrop, siatka, fioletowe ramki z uchwytami i etykietami wymiarów wszystkich widocznych bloków, kaskadowe wejście, toolbar `olivier-lehner.fig`, wyjście auto/klik/Esc); blokada przeciągania/pobierania, link LinkedIn w stylu strony; dodane też `AGENTS.md`/`README.md`/`PROJECT.md` (żywy opis projektu) |
| 2026-12-20 | lokalnie (niezacommitowane) | **Nowe bio PL/EN** (3 akapity od użytkownika, bez tagów) + **przebudowa easter eggu „design mode”**: cała przewijalna strona (bez blokady scrolla) zamiast widocznego viewportu; wejście płynne — przyciemnienie fade jak hover (`bpDimIn` 1,2 s), budowanie od dołu strony przez 5 s (ramki „slajdem hover”, linie rysowane po kolei `stroke-dashoffset`, napisy typewriterem `steps`, uchwyty), hold 3 s, odwracanie 5 s od dołu (lustrzane `bpTypeOut`/`bpUndraw`/`bpSlideOut` itd.); dodany duży kursor macOS z zaznaczaniem (Screen Studio-like, tylko desktop) i szkielet zdjęcia `public/olivier-skeleton.jpg` zsynchronizowany z prześwietleniem strony (wraca do normalnego zdjęcia przy końcu odwracania); `Esc`/klik uruchamia odwracanie; zweryfikowane desktop 1440 / mobile 390 / PL-EN / reduced-motion, scroll w trakcie działa, 0 błędów |
| 2026-12-20 | `e8b49ad` (Memo) + publikacja strony | **Memo NA STRONIE:** nowy build z lokalnych źródeł — zwijanie gałęzi (przyciski, liczniki, animacja 420 ms zakotwiczona na krawędzi), plusy tylko po wewnętrznej stronie węzła (dodają gałąź obok), 4 plusy wokół roota z rozwijaniem zwiniętych boków, płynny hover plusa bez migotania, przywrócony podgląd przeciągania z podświetleniem celu, **zapamiętywany globalnie wygląd nowych gałęzi** (`mymind:newStyle`) i **naprawiony eksport** (menu pod przyciskiem strzałki: PDF/PNG/JPEG/SVG/.memo/Markdown/Import; wcześniej menu i funkcje eksportu zniknęły z `ui.js` przy refaktorze PL/EN; dodatkowo naprawiono pozycjonowanie węzłów w SVG/PNG/PDF — `left/top` z computed style nadpisywane `!important`, bo `left:auto` z inline styles wygrywało). Nowy ULMO DMG 75 687 417 B (`72 MB`), `apps.ts` (`size`, `updatedAt`, opis, funkcje), `PROJECT.md`; testy Electron (newstyle, export, fold, plusy, drag) 0 błędów |
| 2026-12-20 | lokalnie (niezacommitowane) | **Pole tekstowe w design mode + smooth scroll + reveal przy scrollu + ruler scrollbar (wzór: getartcraft.com)**: kursor macOS w design mode po zaznaczeniu podjeżdża i klika, tworząc ramkę tekstową w stylu Figmy (`TEXT`, 4 uchwyty, karetka), w której typewriterem (`bpFieldType`, `steps`) wpisuje się **PL „siemano brachu, witam na mojej stronie”** / **EN „hey dude, welcome to my site”**; w odwracaniu tekst się odpisuje i ramka znika (`bpFieldUntype`/`bpFieldOut`); przy wyjściu przed 5,2 s pole w ogóle się nie pokazuje. Globalnie: `SiteEffects` (własny, bezbiblioteczny odpowiednik Lenisa — `wheel` + lerp `WHEEL_TAU 160 ms` + `scrollTo` w `rAF`, tylko fine pointer bez reduced motion; oraz `IntersectionObserver` `rootMargin -15%` + `MutationObserver` dla `[data-reveal]`/`[data-reveal-group]`, fade + 28 px + blur 8 → 0, 0,9 s, stagger 80 ms, once; `html.bp-on`/`.is-bp` dla pomiaru w design mode) i `ScrollRuler` (stały `role="scrollbar"` przy prawej krawędzi na PC ≥1024 px z fine pointerem: 101 ticków co 1%, 21 większych co 5% z etykietami 0–100, mrożona tafla z maską, fioletowa igła z przewijanym odczytem `NNN%`, ghost na hover, klik-to-jump z `easeOutExpo` skalowanym dystansem, klawiatura, `aria-valuenow`; w reduced motion statyczny; natywny scrollbar schowany, `body { padding-right: 60px }` rezerwuje railę). Zweryfikowane w Chrome headless: desktop 1440 (wheel 200→600 płynnie próbkami, klik w railę trafia w 343 px, hover ghost, reveal z kaskadą i opóźnieniami, pole PL bez obcięcia tekstu — `scrollWidth == clientWidth`, kursor nie zasłania tekstu, boxy blueprintu pokrywają się z layoutem), 1024 (kolumna kończy się przed railą, kontrolki headera widoczne), mobile 390 (brak rulera/paddingu, docW 390, reveal i design mode działają, pole i kursor ukryte), reduced motion (wszystko widoczne od razu, ruler statyczny, pole/cursor `display:none`, auto-close po 3 s), EN + `Esc`, filtr apek („Brak wyników” i powrót kart z kaskadą), `/app/memo` (ruler + reveal + smooth wheel), `ERRORS []`, ESLint nowych plików czysty, `npm run build` OK |
| 2026-12-20 | lokalnie (niezacommitowane) | **Korekty po uwagach do design mode / rulera / revealu:** (1) kursor nie tworzy już przerywanego zaznaczenia (`.bp-marquee` usunięte) — od razu „stawia” samo **duże pole tekstowe** na większość szerokości strony (`--field-w: min(78vw, 980px)` = 980×78 px na 1440, wyśrodkowane, `top: 43vh`), z dużym tekstem `clamp(18px, 2.5vw, 32px)` (32 px na 1440; PL 37 znaków = 730 px), etykietą `TEXT`, 4 uchwytami i karetką 2 px; animacja szybsza: kursor dojeżdża i klika po 1,6–1,84 s (`FIELD_AT 1840`), tekst wypisuje się `FIELD_TYPE_MS 1550 ms` (`steps`) i jest kompletny po ~3,6 s (wcześniej 5,2–6,5 s), przed końcem fazy budowania; odwracanie nadal odpisuje tekst i zwija pole; (2) **ruler przeprojektowany na minimalistyczny i „zachowujący się jak scroll”**: 51 cichych ticków co 2% (6 px, 0,16) + 11 większych co 10% (12 px, 0,36) z etykietami 0–100 (8,5 px, 0,32), tor na pełną wysokość (16 px marginesu), jeden cichy fade zamiast kaskady 101 ticków, brak hoverowego skalowania ticków i brak linii-ducha, zamiast igły z przewijanymi cyframi **kciuk-scrollbar** (3 px kapsułka `#a78bfa` o wysokości proporcjonalnej do viewportu, np. 561 px przy 1000/1724), pozycjonowany w `rAF` z lerpem 95 ms (płynnie dogania scroll), pogrubiający się na hover/focus/drag z odczytem `NN%` tylko wtedy, **przeciąganie kciuka 1:1** (nowe `stopScrollAnimation()` w `scroll.ts`), klik w tor → kciuk centruje się pod kursorem, a strona płynie `glideTo` (ruch > 4 px zamienia w drag); (3) **mocniejszy reveal przy scrollu**: `translateY(60px) + scale(0.965) + blur(14px)` → 0, 1,05 s, stagger 110 ms, własny reveal sekcji „O mnie” też wzmocniony (`blur` 10–12 px, `translate-y` 8/14/10, 0,9 s, opóźnienia 0/120/260 ms); (4) **naprawiony błąd błysku na końcu design mode**: usunięto przełączany `html.bp-on`, który przy zamykaniu przywracał animację `revealIn` wszystkim wcześniej odkrytym blokom (strona na chwilę czerniała i wjeżdżała od nowa) — teraz `.is-in.is-bp` dostają tylko jeszcze nieodkryte bloki i zostaje ono na stałe; weryfikacja headless: klatki 4,95–5,10 s po starcie wyjścia mają `opacity` 1,00 i `currentTime` animacji bez restartu, drag/klik rulera trafiają w cel (328 px i 719 px), 0 błędów konsoli, build OK · **dodatkowo (ta sama sesja): kursor nie stawia pola jednym kliknięciem, tylko je tworzy jak w Figmie** — podjeżdża do lewego górnego narożnika, wciska i przeciąga prostokąt po przekątnej (kursor liniowo 1,2–1,76 s, `.bp-field-box` rośnie `bpFieldDraw` 0→`100% × var(--field-h)` w tym samym tempie, `scale` 0,85), puszcza (1,92 s — uchwyty i `TEXT`), wjeżdża w prawą część pola i klika (2,4 s — startuje karetka), tekst wypisuje się od 2,54 s przez 1,15 s (pełny ~3,7 s); zweryfikowane próbkami: 1,48 s box 574×46 px z kursorem przy krawędzi, 2,1 s box 980×78 z uchwytami, 2,7 s tekst już się pisze, 3,76 s pełne 730 px, `ERRORS []` · **dodatkowo: sticky header + szybsze zamykanie design mode** — `html`/`body`/kolumna mają `overflow-x: clip` zamiast `hidden` (sticky wreszcie działa; pasek z logo, PL/EN, WESPRZYJ i kotem jest widoczny cały czas na górze, z blur i borderem), `#apps` dostało `scroll-mt-20 sm:scroll-mt-24`; `EXIT_MS` skrócone 5000 → 2800 ms (przyciemnienie i overlay zsynchronizowane przez `EXIT_MS - 1100` / `EXIT_MS - 550`, kursor 2,4 s, szkielet od `EXIT_MS - 1200`), zmierzone zamknięcie ≈ 2,8 s na desktopie i mobile; ramka `HEADER` w design mode jest teraz przypięta do viewportu (`.bp-hdr` w `.bp-chrome`, 9 ramek w dokumencie + stała ramka headera 1078×81), więc nie ucieka przy scrollu · **hold skrócony 3000 → 1200 ms** (pełny wpisany tekst stoi teraz ~2,5 s zamiast ~4,3 s; animacja kursora ma długość `BUILD_MS + HOLD_MS = 6,2 s` z odjazdem 64–80%, cały cykl 5 + 1,2 + 2,8 = 9 s) · **finał animacji: kursor odsuwa się na bok i klika, żeby zamknąć** — po wypisaniu tekstu (3,69 s) kursor odjeżdża do (82vw, 63vh) (4,14–5,2 s), stoi tam, o 5,93–6,18 s „klika” (`scale` 0,8) i ten klik uruchamia wyjście (exit startuje o `BUILD_MS + HOLD_MS = 6,2 s`): pole tekstowe znika (untype + collapse), ramki się zwijają, a kursor (`bpCursorOut` 2,4 s) wyjeżdża poza prawą krawędź viewportu do (106vw, 66vh) i znika poza widocznością; zweryfikowane próbkami: 5,3 s kursor na (1181,630), 6,05 s `scale` 0,8, 6,35 s `exit` + tekst się odpisuje, 7,0 s kursor 1359 px (slideOp 0,02), 7,6 s kursor 1501 px (za krawędzią 1440), 9,1 s overlay `null`, hero `opacity` 1, `ERRORS []` · **kolejność finału doprecyzowana:** kursor tworzy pole przeciągnięciem → **klika w nim** (press 2,4 s, release 2,66 s) → dopiero wtedy pojawia się karetka (2,58 s) i zaczyna się wpisywanie → **kursor od razu odsuwa się na bok (2,74–3,64 s), w trakcie gdy tekst się dopisuje** (pełny ~3,73 s) → stoi z boku ~2,3 s → **klika z boku (5,93–6,18 s)** → wszystko znika (untype + collapse + zwijanie ramek) → kursor jednocześnie wyjeżdża za prawą krawędź ekranu (za 1440 px ~7,4 s) i znika poza widocznością; zweryfikowane próbkami co ~0,3–0,5 s (2,45 s klik w polu `scale` 0,80 przy `caret` 0,0 i `tw` 0; 2,75 s karetka 1,0 i pierwsze znaki; 3,05–3,65 s kursor w drodze na bok 1162→1178→1181 px a tekst rośnie 250→442→634 px; 4,2 s pełne 730 px i kursor na (1181,630); 6,25 s `exit`; 6,9 s kursor 1294 px i tekst prawie zdjęty; 7,4–7,9 s kursor 1469→1520 px za ekranem; 9,3 s overlay `null`), `ERRORS []`
| 2026-12-20 | lokalnie (niezacommitowane) | **Gify w modalu wsparcia (DONATE / WESPRZYJ):** wspólny `DonateModal` dla headera i stopki, 29 gifów Tenora pobranych do `public/donate/` (GIF lub MP4, ~3,4 MB; statyczne MP4 Tenora zastąpione GIF-ami): 9 reakcji (confused cat, shocked, side-eye whales, zuh cat, sad hamster, attention cat, shocked baby, shocked face, almost-there) losowo i bez nachodzenia wokół panelu płatności na siatce komórkowej; po zamknięciu bez kliknięcia płatności — płynny morph (panel się zwija, te same sloty gifów przejeżdżają i rosną, grafika krzyżowo gaśnie w 8 smutnych gifów, backdrop interpoluje się w grayscale) → przyszarzona strona, same duże gify + dolna podpowiedź „kliknij gdziekolwiek, żeby wyjść”, zamknięcie dopiero po kliknięciu (animowane: gify spadają kaskadą, layer gaśnie); po klikniętej płatności i zamknięciu — 12 radosnych gifów + „O JA!!! DZIĘKI BARDZO :O” od razu, blokada zamknięcia 5 s, potem podpowiedź na dole i odblokowanie; teksty PL/EN; zweryfikowane 1440/390, PL/EN, `ERRORS []` · **poprawki UX (2026-12-20):** panel płatności odchudzony do minimum (`max-w-[460px]`, nagłówek `● WESPRZYJ`, dwie kafelkowe opcje Stripe/PayPal, jedna linijka „Dzięki za wsparcie! c:”, ukryte opisy na mobile), na węższych ekranach dockuje się do dołu (bottom-sheet) i zostawia górny pas na gify (mobile 390: panel 366×280 na dole, 9 gifów 3×3 nad nim ~80–110 px; 360×740, 768×1024, 844×390 — wszędzie 0 nakładek, 0 wyjść za ekran, `docW` bez overflow); morph złagodniony (0,9 s ease-in-out, kaskada 42 ms, crossfade 0,7–0,8 s, backdrop 0,85 s, panel 0,45 s `scale(0.96)`, nowe gify bez sprężystego odbicia), animowane zamykanie bez zmian; dodany gradientowy scrim pod tekstem finałów, focus-trap + przywracanie focusu i `focus-visible` na panelu · **dalsze poprawki (2026-12-20):** morph przepisany na FLIP (tylko `transform`: translate+scale ze starych rectów, bez animowania `left/top/width`), backdrop jako 3 statyczne warstwy z crossfade `opacity` zamiast animowanego `backdrop-filter` → brak długich zadań w trakcie przejścia, zero „przycinania”; panel płatności wyśrodkowany także na telefonie (390×844: 366×330 na środku, 5 gifów nad i 4 pod), badge na mobile 2×2 (PL) / 3 w rzędzie (EN); dodane logo BLIK (`public/blik.svg`) w karcie Stripe tylko dla PL (EN bez BLIK-a); regresja na 1440/1024/768/390/360/844×390: 0 nakładek, 0 wyjść za ekran, `docW` bez overflow, `ERRORS []` · **fiksa morpha (2026-12-20):** usunięty crossfade stary→nowy gif (to on dawał „znikają i wracają z shuffle” — przez ~0,7 s widniały dwa na wpół przezroczyste gify naraz, a nowe wideo startowało puste); teraz preload finałowych gifów przy otwarciu modala (`Image()` / `<video preload=auto>`), zamiana grafiki w slocie jest natychmiastowa w momencie, gdy nowe medium ma zdekodowaną pierwszą klatkę (`data-swap`), stara warstwa jest ukrywana w tej samej klatce, a scatter + offsety FLIP liczone są synchronicznie w `requestClose` (start ruchu w kolejnej klatce, bez luki); `screencast` ~30 fps: 80–210 ms — smutne gify już na starych pozycjach, 372–443 ms — czysty poślizg, 1500 ms — na miejscach; longtask `[]`, 6 viewportów bez regresji, `ERRORS []` · **optymalizacja scrolla na live (2026-12-20):** usunięte `backdrop-blur` ze sticky headera (teraz `bg-[#09090b]/95`) i z mobilnej stopki, `.ruler-frost` bez `backdrop-filter` (gradientowy welon); reveal bez animowanego `blur(14px)` na dużych elementach — domyślnie tylko `opacity + translateY(56px) + scale(0.94)` na kompozytorze, a blur 10 px został tylko na małych blokach tekstowych (`data-reveal="blur"`: nagłówek hero, JSON, pasek filtrów, nagłówek galerii); reveal sekcji „O mnie” też bez blur (większe przesunięcia); smooth scroll na granicach strony oddaje `wheel` natywnej przeglądarce (rubber-band zamiast „zamrożenia” na końcu strony — `scrollGoal()` w `scroll.ts`); zweryfikowane: reveal działa (mid: opacity 0.65, transform scale), wheel 100→349 płynnie, po dojściu do końca strony kolejny wheel nie psuje stanu, `ERRORS []` · **Safari: naprawa zacinającego scrolla (2026-12-20):** wykryto, że domyślną przeglądarką użytkownika jest Safari — nasz kontroler w `tick()` porównywał `window.scrollY` z ostatnio zapisaną wartością, a Safari raportuje pozycję scrolla asynchronicznie (o klatkę później), więc lerp kółkiem przerywał się po pierwszej klatce i scroll szedł skokami; porównanie usunięte, a natywne scrolle synchronizuje pasywny listener `scroll` → `syncScrollFromNative()` (tylko gdy `!isScrollAnimating()`); dodatkowo geometria rulera (`span`, `max`, `travel`) i pozycja zdjęcia „O mnie” są cache'owane (zero odczytów layoutu na klatkę scrolla); headed Chrome na tej maszynie (1440×913, DPR 2): średnia klatka 8,9 ms, p95 9,1 ms (120 Hz) — po fixie nadal płynnie, ruler click/drag i wheel działają |
| 2026-12-22 | lokalnie (niezacommitowane) | **Feedback po awarii — diagnoza i przebudowa:** endpoint zawsze zwracał `ok:true`, a e-mail nie wychodził: `Resend` nie skonfigurowany (brak env), a fallback `FormSubmit` (token-hash + `Origin/Referer: olivierlehner.pl`) zwraca dziś HTTP 500 „Server Error” (goły e-mail → timeout) → wiadomości trafiały tylko do `console.log` (logi Vercel Functions, krótka retencja; część można jeszcze podejrzeć w Vercel → Logs po `[feedback]`). Nowy `route.ts`: równoległy fan-out do **Upstash Redis** (trwały zapis, `LPUSH olivier:feedback`), **Telegrama** (`TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID`), **Discorda** (`DISCORD_WEBHOOK_URL`) i **Resend** (`RESEND_API_KEY`…), każdy z timeoutem 6 s; `ok:true` tylko gdy co najmniej jeden kanał naprawdę dostarczył, inaczej `502` + pełny wpis w `console.warn`; rate limit 5/10 min/IP; `GET /api/feedback?token=` i prywatna strona **`/admin/feedback`** (`FEEDBACK_ADMIN_TOKEN`, `noindex`) do przeglądania zapisanych wiadomości; w formularzu wybór typu (`Pomysł/Błąd/Inne`) i przy błędzie link `mailto:` z gotową treścią (usunięty 2026-12-31); `.env.example` opisuje kanały. Zweryfikowane lokalnie: POST bez env → 502 z komunikatem, UI pokazuje błąd + „Wyślij ją e-mailem”, `GET` bez tokenu → 503, `/admin/feedback` → 200, lint/tsc/build czyste. **Wymaga od użytkownika:** dodania env w Vercel i Redeploy. · **Resend skonfigurowany (2026-12-22):** `resend login --web` (OAuth, full_access w Keychain), domena `mail.olivierlehner.xyz` (eu-west-1, id `2fa0fc7c-…`, czeka na 4 rekordy DNS w Spaceship), klucz sending_access tylko dla tej domeny w `.env.local` i Vercel Production (`RESEND_API_KEY`), `RESEND_FROM` tymczasowo `onboarding@resend.dev` (po weryfikacji DNS → `feedback@mail.olivierlehner.xyz`), `FEEDBACK_TO`, `FEEDBACK_ADMIN_TOKEN`; testowy mail przyjęty przez Resend; Vercel CLI w `~/.local/bin/vercel` + `vercel link` + plugin Vercel i MCP dla OpenCode · **czysty mail feedbacku (2026-12-22):** temat `Feedback: <appName>`, treść = tylko wiadomość + `Aplikacja: …` + (jeśli podano) `Email: …`, bez IP/ID/typu/języka/daty/nagłówków; ten sam minimalny format w Telegramie/Discordzie; zweryfikowane przez `resend emails get` („TEST lokalny… / Aplikacja: Remo / Email: ktos@example.com”) i lokalnym POST → `ok:true`
| 2026-12-24 | lokalnie (niezacommitowane) | **Statystyki wejść:** Vercel Web Analytics nie zbierał danych (brak `@vercel/analytics` / skryptu na stronie, `/_vercel/insights/script.js` → 404; `vercel metrics` na Hobby wymaga płatnego Observability Plus). Z CLI Vercel (`vercel billing usage`, Hobby, ostatnie 30 dni): **12 323 żądania CDN (Edge Requests)**, 1,69 GB transferu, 19 wywołań funkcji; szczyty: 16.12 ~2968, 20.12 ~1885, 17.12 ~1436, 21.12 ~948 (sporo to boty i moje testy live; ~15–30 requestów na wizytę → szacunkowo kilkaset odsłon). Dodano `@vercel/analytics` + `<Analytics />` w layoucie, żeby od teraz panel Vercel → Analytics liczył odsłony i unikalnych użytkowników. |
| 2026-12-31 | lokalnie (niezacommitowane) | **Całkowite ukrycie adresu e-mail właściciela:** usunięty widoczny tekst „Trafia prosto na …” z adresem Gmail i link `mailto:` z `FeedbackSection` (przy błędzie zamiast tego przycisk „Skopiuj treść”), usunięty `TO_FALLBACK` z `route.ts` (Resend wymaga teraz `FEEDBACK_TO` z env; brak fallbacku w kodzie), `.env.example` i `PROJECT.md` bez adresu (placeholder). **Przepisana cała historia git** (`git filter-repo --replace-text --replace-message --mailmap`): adres zastąpiony placeholderem we wszystkich plikach i commitach, autorzy/komiterzy zmienieni na `246890465+o-lehner@users.noreply.github.com`, repo-local `user.email` ustawiony na noreply; force-push `main` (repo publiczne, 0 forków). |
| 2026-12-31 | lokalnie (niezacommitowane) | **Uniwersalny opis strony:** `metadata.description`, `openGraph.description` i `twitter.description` w `src/app/layout.tsx` bez nazw apek i liczby aplikacji („Olivier Lehner — proste aplikacje na macOS i web, które oszczędzają czas. Bez subskrypcji.”; wcześniej „Surowe, szybkie…” — poprawione na bardziej intuicyjne 2026-12-31), `keywords` bez nazw konkretnych apek — nie trzeba będzie zmieniać przy dodawaniu nowych aplikacji. |
| 2026-12-31 | lokalnie (niezacommitowane) | **SEO pod Google Search + Google Images:** `Person`/`ProfilePage` JSON-LD z kolorowym zdjęciem `/olivier-lehner.jpg` (ImageObject 720×720) i `mainEntity`, `SoftwareApplication` z `image`/`screenshot` + zdjęciem autora, `sitemap.ts` z rozszerzeniem `images` (homepage: zdjęcie + `/og.jpg`; apki: ikony + zrzuty), `robots.ts` z jawnym `Googlebot-Image: Allow /`; zdjęcie i zrzuty ekranu przemianowane na opisowe nazwy (stary `/olivier.jpg` → 308), opisowe `alt`-y, nowa karta OG `/og.jpg` 1200×630 (zdjęcie + nazwa + uniwersalny opis) w `openGraph`/`twitter` zamiast `/logo-pixel.png`. |
| 2027-01-02 | lokalnie (niezacommitowane) | **Tytuł strony bez „— Apps”:** `title.default`, `openGraph.title`, `twitter.title`, `siteName` (homepage i podstrony apek) oraz `WebSite.name` w JSON-LD = `Olivier Lehner` (tytuły podstron apek nadal `<Apka> — Olivier Lehner` z szablonu). |
| 2027-01-02 | lokalnie (niezacommitowane) | **Nowe favicony/ikony (pełne logo na czarnym tle):** zamiast przyciętego fragmentu logo — `src/app/icon.png` + `public/icon.png` (512×512, RGB, tło #000), `src/app/apple-icon.png` + `public/apple-touch-icon.png` (180×180), `src/app/favicon.ico` + `public/favicon.ico` (ramki 16/32/48). Grafika: pełny wordmark z `public/logo-pixel.png` w dwóch wyśrodkowanych wierszach — `OLIVIER` (białe) nad `LEHNER` (fioletowe), bez przycinania, z zachowaniem cieni 3D i pixel-art (skala 3× w 512). `logo-pixel.png` i zdjęcie profilowe bez zmian. |
| 2027-01-02 | `d6fa1b5` (live, zweryfikowane na produkcji w Chrome headless) | **Naprawa przycinania scrolla (głównie Safari, także Chrome):** (1) usunięty JS-owy dryf zdjęcia „O mnie” piszący `--about-shift` do `transform` w każdym `rAF` scrolla (przeliczał styl całego `.about-frame`) → deklaratywna animacja CSS `animation-timeline: view()` (`@keyframes aboutDrift`: `translate: 0 6px → 0 -6px`; w Chrome i Safari 26.4+ liczona poza wątkiem głównym); karta „O mnie” straciła `overflow-hidden` (był najbliższym scroll-kontenerem zdjęcia i blokował timeline na stałym postępie), a jej fioletową poświatę przycina własna warstwa `overflow-hidden`; zdjęcie profilowe `loading="eager"` (pierwszy dojazd do sekcji nie dekoduje już JPEG-a w trakcie scrolla — wcześniej jedyna klatka 33 ms); (2) pulsujący glow przycisków WSPIERAJ (header i mobilna stopka) z animowanego `box-shadow` (nieskończony repaint) → `opacity` na pseudo-elemencie `::before` (kompozytor); (3) `ScrollRuler` nie przepisuje już `textContent` odczytu `NN%` w ukrytym kciuku przy każdej zmianie o 1% — tylko gdy rail jest aktywny (hover/focus/drag), a `aria-valuenow` aktualizuje jak dotąd; (4) `MutationObserver` revealu obserwuje tylko dodane węzły-elementy zawierające `[data-reveal]` (koniec pełnych skanów `querySelectorAll` przy każdym znaku wpisywanego JSON-a i zmianach readoutu); (5) kontroler kółka przechwytuje `wheel` do końca wygaszania lerpa na krawędzi strony (`isScrollAnimating()`), żeby natywny rubber-band nie walczył ze `scrollTo`; `syncScrollFromNative()` ignoruje pozycje ≤0,5 px od ostatniego zapisu i zdarzenia w ciągu 60 ms (zamiast 120 ms) od zapisu, więc szybka klawiatura po kółku nie gubi synchronizacji. Zweryfikowane w Chrome headless na buildzie produkcyjnym (`next start`): scroll 1440×900 — 0 klatek >20 ms (wcześniej 1×33 ms przy pierwszym dojściu do „O mnie”), z throttle 4× — 0 klatek >22 ms, dryf `translate` 6 → 1,57 px przy scrollu 0→823, ruler po najechaniu pokazuje 68% (nieaktywny nie zmienia tekstu), glow `::before` z animacją `opacity` i cieniem, reveal 7/7, mobile 390 bez overflow, `/app/memo` OK, `ERRORS []` (poza lokalnym 404 `/_vercel/insights/script.js`). Safari nie da się tu zautomatyzować (`safaridriver` wymaga włączenia Allow Remote Automation) — poprawki celują w znane koszty WebKit; wymaga potwierdzenia użytkownika na Safari. Live `https://www.olivierlehner.xyz/` po deployu: 0 klatek >22 ms (4× throttle), 0 błędów, dryf 6 → 1,57 px, ruler 68% po najechaniu. |
| 2027-01-02 | `cbe1ca8` (live) | **Przycinanie scrolla nadal w Safari → przyczyna: Low Power Mode.** Komputer pracował na baterii z włączonym Low Power Mode (`pmset -g`: Battery Power → Low Power Mode: Yes); w tym trybie Safari dławi `requestAnimationFrame` do ~30 fps, a kompozytor przewija dalej 60 Hz — JS-owy lerp kółka aktualizowany co drugą klatkę wygląda jak przycinanie niezależnie od kosztu klatki. Rozwiązanie: sonda kadencji rAF w `SiteEffects` (mediana 6 klatek; >24 ms ⇒ tryb przytłumiony), wtedy `wheel` nie jest przechwytywany i strona scrolluje natywnie; sonda powtarza się co 5 s i po `visibilitychange`, więc po podłączeniu zasilania / wyłączeniu Low Power wraca płynny lerp. `ScrollRuler` w trybie przytłumionym nie dogania kciuka lerpem (`isLowFrameRate()`); `scroll.ts` eksportuje `setLowFrameRate`/`isLowFrameRate`. Test Chrome headless: normalnie `preventDefault` nadal `true` (lerp aktywny, 0 klatek >22 ms z throttle 4×); z rAF sztucznie dławionym (setTimeout 33 ms) `preventDefault` = `false`, koło przewija natywnie (y 0→360), 0 błędów. Live po deployu: ten sam test na produkcji — tryb normalny lerp aktywny, tryb dławiony natywny scroll, 0 błędów. |

| 2026-12-20 | `735b3e8` (Memo 1.4.0) + publikacja strony | **Memo 1.4.0 NA STRONIE:** plusy po zewnętrznej stronie węzła (fold bez zmian) dodają podgałąź od klikniętego węzła; `.memo` ma ikonę dokumentu Memo (`memo-doc.icns`, `extend-info.plist`, bundle id `com.olivierlehner.memo`); PL \| EN w prawym dolnym rogu z subtelniejszą kreską; usunięta podpowiedź o Shift na dole; responsywne paski narzędzi (prawy, potem środkowy) z animacją obrotu na lewą krawędź przy wąskim oknie (min. 560 px, tryb kompaktowy przy niskim oknie, eksport otwiera się w prawo); podgląd przeciągania 1:1 z cieniem całego poddrzewa (sylwetki bez szczegółów w kształcie i rozmiarze węzłów, przyszłe połączenia zewnętrzne i wewnętrzne w kolorze/grubości finalnych krawędzi, pierścień celu także na rootcie i kształtach); układ dowolny → auto: ręczne offsety (`ox/oy`) całej podgałęzi wracają do auto dopiero po rozpoczęciu przeciągania bez Shifta, upuszczenie od razu ustawia docelowy układ (bez animowanego przeskoku), undo przywraca ręczne offsety; zwijanie ręcznie przesuniętej gałęzi stabilne (strona przycisku/anchor z układu dzieci także po zwinięciu — brak przeskoków); wersja `1.4.0`, DMG ULMO 76 176 018 B (`72 MB`, SHA-256 `2e641351…12d28`), `apps.ts` (`version`, `size`, opis, funkcje, `updatedAt`), `PROJECT.md`; testy Electron (auto-free, fold-across, drag-audit z 10 scenariuszami, drop-top, fold, plusy, paski, eksport, styl) 0 błędów |

### 11.2. Co się sprawdziło

- **Estetyka opencode:** ciemna wyśrodkowana kolumna z borderami, wszędzie mono, fioletowy akcent — zaakceptowana i rozwijana od pierwszego dnia.
- **Podział mobile/desktop:** na mobile header tylko z wycentrowanym logo, a `PL/EN + WSPIERAJ + kot` w przypiętym pasku dolnym; desktop zachowuje oryginalne kontrolki w headerze. (Próba zmiany desktopu przy okazji mobile została cofnięta.)
- **Featured Memo na homepage:** dwukolumnowy blok z **pełną ikoną aplikacji** + dużą nazwą `Memo_` + opisem + CTA + podglądem mapy w ramce okna. Użytkownikowi podoba się ta wersja i kazał ją zostawić.
- **Galeria + lightbox** z obsługą wideo, klawiatury i przewijania — działa i jest używana na wszystkich podstronach.
- **Feedback na maila bez konfiguracji:** FormSubmit działał od razu (do 2026-12-22 — potem okazał się martwy: HTTP 500/timeout, e-maile nie dochodziły; zastąpiony pipeline'em Redis/Telegram/Discord/Resend opisem w 7.2). Prosty formularz bez zbędnych pól.
- **Rozdzielenie server/client na podstronie** — Google widzi treść i unikalne tytuły przy zachowaniu tego samego UI.
- **Vercel + `git push`:** automatyczny deploy sprawdził się przy wszystkich publikacjach; brak potrzeby ręcznego CLI.
- **ULMO dla DMG Memo:** pozwoliło zejść z ~96–106 MB do ~74 MB i ominąć limit GitHuba 100 MB.
- **Ikony full-bleed na stronie:** pełna ikona wypełniająca kwadratowy box z zaokrągleniem nadawanym przez box wygląda spójnie dla wszystkich apek.
- **Remo — oryginalna galeria:** po eksperymencie z 6 nowymi screenami wróciła stara piątka; nowe pliki zostały w repo jako alternatywa.
- **LinkedIn + JSON-LD Person** osadzone bez zmian wizualnych strony.
- **Sekcja „O mnie” (2026-12-19):** subtelna karta pod aplikacjami zamiast osobnej podstrony — nie rusza zaakceptowanego hero, featured Memo, nagłówka ani stopki; samo zdjęcie bez ramki i nakładek, z delikatnym fioletowym cieniem (czarno-białe, kolor tylko w promieniu za kursorem — bez fioletu w promieniu) + ciężki, delikatny tilt 3D z interpolacją `rAF` zamiast powiększania, dryf przy scrollu, reveal; bio bez tagów jako parafraza (nie kopia) opisu z LinkedIn; easter egg po kliknięciu: wariant z dymkiem/„boop” odrzucony przez użytkownika jako kiczowaty; wybrany „Blueprint / tryb designera” — cała widoczna strona na ~3,8 s zmienia się w widok z Figmy (backdrop grayscale + siatka, ramki 1 px z uchwytami i etykietami wymiarów mierzone na żywo dla header/sekcji/H1/kart/zdjęcia/footer, kaskada 45 ms, toolbar w rogu, wyjście auto/klik/Esc, blokada scrolla na czas otwarcia); obrazów nie da się przeciągnąć/zapisać przez menu kontekstowe; respektuje `prefers-reduced-motion` (nakładka bez animacji). Zweryfikowano lokalnie w Chrome headless (desktop 1440, mobile 390, PL/EN): brak overflow i nachodzenia na mobilny pasek, brak borderu i nakładek (tylko 2 warstwy `img`), powolne doganianie kursora i łagodny powrót po `mouseleave`, klik/Enter/tap otwierają blueprint (8 ramek na desktopie, 5 na mobile — wszystkie etykiety w kadrze, bez nachodzenia siebie i toolbara, toolbar PL/EN), auto-zamknięcie po ~4,2 s, `Esc` i klik zamykają z fade-outem, ponowne otwarcie działa, scroll i tilt po zamknięciu wracają do normy, brak błędów konsoli, build i ESLint czyste.

- **Design mode v2 (2026-12-20):** kierunek „od dołu strony + płynne, hoverowe przyciemnienie + szkielet zdjęcia + kursor macOS z zaznaczaniem” zaakceptowany wizualnie; strona w trakcie animacji pozostaje przewijalna (ramki w współrzędnych dokumentu, więc nie uciekają przy scrollu), budowanie 5 s → hold 3 s → odwracanie 5 s domyka się samo, `Esc`/klik tylko przyspiesza wyjście; kursor i zaznaczenie tylko na desktopie z precyzyjnym wskaźnikiem (na mobile ukryte); `prefers-reduced-motion` pokazuje gotowy blueprint od razu i zamyka po 3 s.
- **Kursor tworzący pole tekstowe + scroll jak na getartcraft.com (2026-12-20):** kursor w design mode po zaznaczeniu klika i „rysuje” warstwę tekstową w stylu Figmy, w której typewriterem pojawia się powitanie PL/EN — czyta się to jak prawdziwe nagranie z projektowania i nie zasłania treści (pole jest w obszarze zaznaczenia, kursor stoi z lewej, tekst kończy się przed prawą krawędzią ramki). Smooth scroll zrobiony bez Lenisa/GSAP (własny lerp `1 - exp(-dt/160 ms)` zapisujący `window.scrollTo`) nie psuje fixed/backdrop-filter design mode ani pomiarów `getBoundingClientRect`; reveal na keyframes (`revealIn`) nie kasuje hoverowych `transition-colors`; ruler z prawdziwym `role="scrollbar"`, 101 tickami i przewijanym odczytem wygląda jak instrument z getartcraft, a rezerwacja `body { padding-right: 60px }` w media query sprawia, że nie zasłania treści ani nie powoduje skoku layoutu przy hydracji; natywny scrollbar jest schowany tylko na PC z fine pointerem, na mobile zostaje natywny.
- **Korekty design mode / rulera / revealu (2026-12-20, po uwagach użytkownika):** duże pole tekstowe na większość szerokości strony (bez zbędnego zaznaczania w tle) i szybsze wpisywanie (pełny tekst po ~3,6 s, hold skrócony do 1,2 s) czytają się znacznie lepiej niż mały text box w środku marquee; minimalistyczny ruler z kciukiem proporcjonalnym do viewportu, płynnie doganiającym scroll (lerp 95 ms), przeciąganym 1:1 i z cichym `glideTo` po kliknięciu toru zachowuje się jak prawdziwy scrollbar i nie „skacze” (brak kaskady ticków, hoverowego skalowania i ghosta); mocniejszy reveal (`y 60 px`, `scale 0.965`, `blur 14 px`, 1,05 s, stagger 110 ms) jest wyraźnie widoczny podczas scrolla; błysk czerni na końcu design mode zniknął po usunięciu przełączanego `html.bp-on` (restart `revealIn` na odkrytych blokach) i zastąpieniu go trwałym `.is-bp` tylko dla nieodkrytych bloków. Zweryfikowano w Chrome headless (1440, 1024, 390, reduced motion): `ERRORS []`, build i ESLint czyste. Kursor tworzy pole tak, jak w Figmie: przeciąga prostokąt wzdłuż przekątnej (box rośnie razem z kursorem), puszcza, klika w środku i dopiero wtedy zaczyna pisać — czytelnie pokazuje „skąd się bierze” pole tekstowe. Modal wsparcia z gifami: gify leżą losowo na siatce (zero nachodzenia, duże i widoczne — także na mobile), przejście z okna płatności w ekran smutku jest płynnym morphem (panel się zwija, te same gify jadą i rosną, grafika się krzyżowo zmienia, tło płynnie szarzeje), a zamykanie finałów jest animowane kaskadowym „spadaniem” gifów; na ekranie radości nagłówek jest od razu, a podpowiedź i odblokowanie zamknięcia pojawiają się po 5 s.

### 11.3. Co się nie sprawdziło / zostało wycofane

- **Nowy drag/drop i podgląd przypięcia gałęzi w Memo (commit `c4f1608`):** zamiast płynnego, starego podglądu (auto-reflow z podświetleniem poddrzewa i ścieżki) pojawiły się m.in. szare/przerywane znaczniki i inne zachowanie; użytkownik zgłosił „podgląd się psuje” i kazał wrócić do starej wersji na stronie. Strona wróciła do `1db9a5f`. W nowym buildzie z 2026-12-20 (`e8b49ad`) przywrócono starą animację podglądu (`.target`/podświetlenie celu) i opublikowano na stronie; w wersji **1.4.0** (`735b3e8`) podgląd przeciągania dopracowano: cień całego poddrzewa (sylwetki 1:1 z węzłami + przyszłe połączenia) i upuszczenie w auto od razu w docelowym układzie.
- **Eksperymentalne zmiany plusów w Memo:** użytkownik wielokrotnie odrzucał poszczególne iteracje (dwa plusy widoczne od razu po obu stronach, krzywe centrowanie, nachodzenie plusów sąsiednich węzłów, plus po złej stronie po przeniesieniu gałęzi). Zaakceptowany i opublikowany kierunek (2026-12-20, wersja 1.4.0): jeden plus pokazywany po najechaniu po zewnętrznej stronie węzła (prawa gałąź → prawo, lewa → lewo), dodaje podgałąź od klikniętego węzła, z fade ~0.13 s i bez nachodzenia; 4 plusy wokół roota. Wcześniejsza wersja z plusem po wewnętrznej stronie i dodawaniem rodzeństwa została zastąpiona.
- **Nowe wersje AOTT v4/v5 lokalnie:** zbudowane i zainstalowane na PC, ale **nie opublikowane** na stronie; strona nadal ma 1.0.
- **Próba zmiany wyglądu desktopu przy poprawkach mobile:** natychmiast cofnięta — desktop ma zostać jak był.
- **Wcześniejsze pomysły na hero (inne warianty):** wybrany został wariant 1 — animowany JSON.
- **Mocki (SzybkiZapis, MergePro, Katalog Stron):** usunięte, zostały puste katalogi w `public/screenshots/`.
- **`&quot;` w animowanym JSON:** naprawione przez bezpośrednie renderowanie cudzysłowów.
- **DMG > 100 MB:** push do GitHuba odrzucony (`GH001`); rozwiązaniem jest ULMO.
- **„REMO” wielkimi literami:** zmienione na „Remo” wszędzie na stronie i w danych.

---

## 12. Znane rozbieżności, dług techniczny i pułapki

### Krytyczne dla publikacji

1. **Memo na stronie vs `/Applications/Memo.app`.** Na stronie (od 2026-12-20): wersja **1.4.0**, 76 176 018 B z `o-lehner/memo` (`735b3e8`). `/Applications/Memo.app` to nadal stara, przywrócona wersja (bundle id `com.electron.memo`) — nie podmieniano jej bez zgody użytkownika. Źródła i build lokalny są zsynchronizowane z tym, co na stronie (`app.asar` identyczny).
2. **AOTT na stronie ≠ lokalny projekt.** Strona: 1.0 z 2026-09-03. Lokalnie: v5 z 17 grudnia, zainstalowane w `/Applications`. Brak decyzji o aktualizacji strony.
3. **Remo na stronie vs lokalne źródła.** Strona: 1.1. Lokalne repo ma niezacommitowane zmiany PL/EN; nie zostały wydane jako nowy DMG na stronie.
4. **`README.md` jest przestarzały.** Nadal opisuje 3 mocki, placeholdery, `alert()` przy donate, „zero zaokrągleń”, `Hero` z terminalem itd. Nie traktuj go jako źródła stanu; służy tylko do podstawowych komend. Docelowo warto go skrócić i odesłać do `PROJECT.md`.

### Drobny dług techniczny / niespójności

- `src/lib/i18n.tsx`: nieużywany `count: "3 aplikacje"` — grozi nieaktualnością przy zmianie liczby apek; część kluczy nieużywana.
- `src/components/AppCard.tsx`: podtytuły zaszyte po `slug`; nowa apka dostanie domyślnie „apka sticky notes”.
- `src/app/page.tsx`: `memo` jest wymagane przez `apps.find(...)!`; `Brak wyników` po polsku tylko; część tekstów w `AnimatedJson` po angielsku niezależnie od języka; featured Memo ma zaszyte teksty PL/EN inline.
- `src/components/FeedbackSection.tsx`: zawsze `type: "other"` mimo że API wspiera `feature`/`bug`/`other`; brak wyboru typu w UI; limit 30 s tylko po stronie klienta.
- `src/app/api/feedback/route.ts`: **przebudowany 2026-12-22** (usunięty martwy FormSubmit; fan-out Redis/Telegram/Discord/Resend z timeoutami; uczciwe `ok`/`502`; rate limit 5/10 min/IP tylko in-memory per instancja — bez Redisa nie jest globalny; wymaga ustawienia env w Vercel: Telegram lub Upstash Redis, inaczej endpoint zwraca 502). Stare wiadomości sprzed 2026-12-22 były tylko w logach Vercel Functions (krótka retencja) — do sprawdzenia w Vercel → Logs / spamie Gmaila.
- `src/app/layout.tsx`: `og:description` i `twitter:description` nie wymieniają Memo; `Person.url` to `https://olivierlehner.xyz` (bez `www`), podczas gdy canonical/metadataBase to `www`. Drobna niespójność do ujednolicenia przy okazji.
- `AppDetailClient.tsx`: `longDescription`, `steps`, `features`, `updatedAt`, `version` i `githubUrl` nie są prezentowane w UI (mimo że są w `apps.ts` i częściowo w README). Przy dodawaniu apki warto je uzupełnić, ale nie liczyć na ich wyświetlanie.
- Duplikaty i nieużywane pliki w `public/`: `downloads/Remo-1.1.dmg` (duplikat `Remo.dmg`), `downloads/README.txt`, `hero-step1.png`, `memo-mark-white.png` (po zmianie featured na pełną ikonę), `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`, puste katalogi `screenshots/{katalog-stron,merge-pro,szybki-zapis}`.
- Ikony/pliki źródłowe w `public/` i `src/app/` mają duplikaty (Next generuje favicon/icon/apple-icon; w `public/` są kopie) — przy podmianie ikon aktualizować **oba** zestawy (`src/app/*` i `public/*`) z tego samego źródła, żeby nie wrócił stary, przycięty kadr.
- Brak testów automatycznych i skryptu `test`; przed publikacją wymagany `npm run build` i sprawdzenie kluczowych ścieżek (home, `/app/memo`, `/app/remo`, `/app/always-on-the-top`, `/sitemap.xml`, `/robots.txt`, `/downloads/Memo.dmg`).
- **Pułapki scrolla (2027-01-02):** (0) jeśli strona „płynnie, ale przycina” tylko na baterii — sprawdź `pmset -g` / Low Power Mode: Safari dławi wtedy `requestAnimationFrame` do ~30 fps, a kompozytor przewija dalej 60 Hz; nie da się tego naprawić lerpem w JS, dlatego sonda kadencji oddaje wtedy scroll natywny (nie zwiększaj `LOW_FPS_MS` ani nie usuwaj sondy). (a) dryf zdjęcia „O mnie” działa na `animation-timeline: view()` i wymaga, żeby między `.about-frame` a dokumentem nie było żadnego scroll-kontenera (`overflow: hidden/auto/scroll`) — nie dodawaj `overflow-hidden` z powrotem do karty `.about-reveal` (poświatę przycinaj osobną warstwą `absolute inset-0 overflow-hidden`); (b) nie animuj w nieskończoność `box-shadow`/`filter` na stale widocznych elementach (sticky header, stopka) — używaj `opacity`/`transform` na pseudo-elemencie; (c) `MutationObserver` w `SiteEffects` ma reagować tylko na dodane elementy z `[data-reveal]`, nie skanować dokumentu przy każdej mutacji tekstu; (d) w `ScrollRuler` nie aktualizuj widocznego tekstu odczytu, gdy rail nie jest aktywny; (e) duże zdjęcia poniżej folda (zdjęcie profilowe) trzymaj `loading="eager"`, żeby ich dekodowanie nie trafiło w pierwszą klatkę scrolla.
- Uwaga na `next dev` i `AGENTS.md`: blok Next.js jest zarządzany automatycznie; dodawaj treść poza nim.

---

## 13. Plany i kierunki

### 13.1. Memo (priorytet bieżący)

- [x] **Przywrócona stara animacja podglądu przypięcia gałęzi** (podgląd na żywo + podświetlenie celu) przy zachowaniu nowego zachowania plusów (jeden plus po najechaniu po stronie kursora, fade, brak nachodzenia) — w źródłach i na stronie (`e8b49ad`).
- [x] **Globalne zapamiętywanie wyglądu nowych gałęzi** (kształt, wypełnienie, kolor/wielkość tekstu, pogrubienie/kursywa, kolor gałęzi; `mymind:newStyle`; reset przez „Domyślny styl”).
- [x] **Naprawiony eksport** — przywrócone menu eksportu (PDF/PNG/JPEG/SVG/.memo/Markdown/Import) i poprawione renderowanie węzłów w SVG/PNG/PDF.
- [x] **Wersja 1.4.0** — plusy po zewnętrznej stronie dodające podgałąź, ikona `.memo` + bundle id `com.olivierlehner.memo`, PL|EN w prawym dolnym rogu, pionowe paski przy wąskim oknie, podgląd przeciągania 1:1 z cieniem poddrzewa, auto/dowolny bez przeskoków, stabilne zwijanie ręcznie przesuniętych gałęzi.
- [x] **Publikacja nowego builda** — ULMO DMG 76 176 018 B (`72 MB`) na stronie, `apps.ts` (`version: 1.4.0`, opis, funkcje) + `PROJECT.md`, commit i push (2026-12-20), weryfikacja live.
- [ ] **Nie ruszać drag/moving** bez uzgodnienia z użytkownikiem (podgląd cienia i upuszczanie zaakceptowane; nie wracać do „tragicznych” znaczników).
- [ ] `/Applications/Memo.app` pozostaje starą wersją — zainstalować nowy build tylko na wyraźną prośbę użytkownika.
- [ ] Ewentualne kolejne uwagi użytkownika do nowego builda: testować lokalnie (okno testowe bez fokusa), zbierać poprawki, potem nowy ULMO DMG, `apps.ts` (`version`, `size`, `updatedAt`), `npm run build`, nowy commit i push (nigdy `--amend` na już wypchniętym commicie), weryfikacja live.
- [x] Wcześniejsze funkcje Memo (w źródłach i na stronie): PL/EN jednym przełącznikiem, szybkie `+`, grubość strzałek, kontrola obrazów w węzłach, autosave, eksporty, motywy, cofanie, zwijanie gałęzi, podgląd przeciągania.

### 13.2. Strona / treści

- [ ] Rozważyć aktualizację **Always On The Top** na stronie do lokalnego v5 (nowy DMG, wersja, opis, być może screeny) — tylko po decyzji użytkownika i testach.
- [ ] Rozważyć wydanie nowego DMG **Remo** z lokalnymi zmianami PL/EN (wersja, opis, ewentualne screeny) — obecny wpis 1.1 i oryginalna galeria mają zostać, dopóki nowy build nie będzie gotowy.
- [ ] Uporządkować `README.md` (odesłanie do `PROJECT.md`, usunięcie nieaktualnych moków/placeholderów).
- [x] Wybór typu feedbacku (`Pomysł`/`Błąd`/`Inne`) w UI, obsługa błędów wysyłki i nowy pipeline (Redis/Telegram/Discord/Resend) — zrobione 2026-12-22; link `mailto:` zastąpiony przyciskiem „Skopiuj treść” 2026-12-31 (adres e-mail usunięty z kodu i historii repo). **Do zrobienia przez użytkownika:** dodać env w Vercel (Telegram bot i/lub Upstash Redis + `FEEDBACK_ADMIN_TOKEN`), zrobić Redeploy i sprawdzić `/admin/feedback`.
- [ ] Ewentualnie ujednolicić `www` w `Person.url`, zaktualizować `og:description`, usunąć nieużywane pliki z `public/`.
- [ ] Ewentualnie dodać apkę kategorii `web` (obecnie filtr Web jest pusty) lub kolejne aplikacje — wymaga wpisu w `apps.ts`, ikony, pobrań, screenów i ewentualnej poprawki podtytułów w `AppCard`.
- [x] Lokalnie dodana sekcja „O mnie” (`AboutSection.tsx`) z linkiem LinkedIn i zdjęciem; **do potwierdzenia publikacji** (commit + push na `main` wywoła deploy Vercel).

### 13.3. Pomysły / opcje biznesowe (nierozstrzygnięte)

- W sesji o monetyzacji rozważano model „darmowe + symboliczne wsparcie” (obecny), GitHub Sponsors / Sponsorware, Gumroad/LemonSqueezy, Ko-fi/Buy Me a Coffee, Mac App Store oraz Setapp. **Nie podjęto wiążącej decyzji** — obecnie działają wyłącznie linki Stripe i PayPal.
- Rozważano promocję przez LinkedIn (wygenerowany post i grafika `~/Desktop/Memo-LinkedIn.png` / `projects/memo/linkedin-post.png`), Reddit `r/macapps`, Product Hunt, Hacker News, `awesome-macos`, Homebrew Tap. Nic z tego nie jest zaimplementowane w repo.

---

## 14. Zasady aktualizacji tego dokumentu

Ten plik ma być **żywy**. Traktuj go jak `AGENTS.md`/`CLAUDE.md` dla całego projektu: uniwersalny kontekst, który każdy nowy agent powinien przeczytać przed pracą.

### Kiedy aktualizować

Zaktualizuj `PROJECT.md` w tym samym commicie (lub przed raportem końcowym), gdy zmieniasz:

1. listę aplikacji, ich wersje, rozmiary, linki pobrań, ikony, screeny, języki, opisy lub status publikacji (sekcje 2, 5.4, 11);
2. wygląd/UX stron, komponenty, nawigację, modale, animacje lub design system (sekcje 3–4);
3. API feedbacku, walidację, providery e-mail, zmienne środowiskowe lub płatności (sekcje 7–8);
4. SEO, domenę, canonical, JSON-LD, sitemap/robots (sekcja 9);
5. sposób deployu, branch, repo, domenę, komendy (sekcja 10);
6. decyzje „co się sprawdziło / co wycofano”, nowe pułapki i dług techniczny (sekcje 11–12);
7. plany, priorytety, rzeczy wstrzymane lub wymagające zgody użytkownika (sekcja 13).

### Jak aktualizować

- Zaktualizuj datę w nagłówku („Ostatnia aktualizacja dokumentu”) i — jeśli weryfikowałeś produkcję — „Ostatnia weryfikacja live”.
- Pisz zwięźle, po polsku, konkretnie: fakty, pliki, komendy, statusy. Zaznaczaj, co jest **na stronie**, a co tylko **lokalnie**.
- Nie wpisuj sekretów, kluczy API, tokenów sesji ani haseł. Publiczne linki (Stripe, PayPal, LinkedIn, profil e-mail widoczny na stronie) są OK.
- Zmieniając zachowanie, dopisz wpis w historii/decyzjach oraz — jeśli coś wycofano — wyraźnie zaznacz, że jest wycofane i dlaczego.
- Zaktualizuj też `AGENTS.md`/`CLAUDE.md`, jeśli zmieniają się ogólne zasady pracy (nie ruszaj automatycznego bloku Next.js).
- Przed commitem: `npm run build` (jeśli zmieniałeś stronę) i szybki przegląd diffu tego pliku.

### Statusy, których używamy

- **NA STRONIE / LIVE** — zmiana jest w `main`, wypchnięta i potwierdzona na `https://www.olivierlehner.xyz`.
- **LOKALNIE / NIEPUBLIKOWANE** — zmiana istnieje tylko w plikach lub lokalnym buildzie; nie jest na stronie.
- **WSTRZYMANE** — temat świadomie odłożony (np. aktualizacja AOTT na stronie, instalacja nowego Memo w `/Applications`).
- **WYMAGA ZGODY** — nie publikować / nie instalować globalnie bez wyraźnej zgody użytkownika.
- **WYCOFANE** — zmiana była, została cofnięta; podaj commit i powód.

---

## 15. Szybkie checklisty operacyjne

### Dodanie nowej aplikacji na stronę

1. Dodaj wpis do `apps` w `src/lib/apps.ts` (wszystkie pola z sekcji 5.4; `slug`, `category`, `description` PL/EN, `languages`, `updatedAt`).
2. Wrzuć ikonę do `public/icons/<slug>.png` lub podaj znak.
3. Wrzuć plik pobrania do `public/downloads/` (jeśli macOS) i podaj `downloadUrl`; dla apki web użyj `websiteUrl`.
4. Wrzuć screeny/wideo do `public/screenshots/<slug>/` i wpisz ścieżki w `screenshots`.
5. Sprawdź `AppCard.tsx` — podtytuł karty jest zaszyty po `slug`; dodaj obsługę nowej apki albo zaakceptuj domyślny.
6. `npm run build`, sprawdź `/`, `/app/<slug>`, `/sitemap.xml`, `/robots.txt`.
7. Zaktualizuj ten plik (sekcje 2, 11, ewentualnie 5.4), `git add`, commit, `git push`.
8. Po ~1 min sprawdź live: tytuł, canonical, JSON-LD, pobranie.

### Aktualizacja builda istniejącej apki

1. Zbuduj i przetestuj nową wersję w projekcie źródłowym.
2. Sprawdź rozmiar DMG: **< 100 MB** (dla dużych Electronów użyj kompresji ULMO; nie commituj UDZO > 100 MB).
3. Podmień plik w `public/downloads/`, zaktualizuj `size` (i `version`/`updatedAt`, jeśli się zmieniły) w `apps.ts`; jeśli zmienił się wygląd — podmień screeny i listę w `screenshots`.
4. `npm run build`, zweryfikuj lokalnie, zaktualizuj ten plik, commit, push.
5. Potwierdź live `content-length` pliku i treść podstrony.
6. Dla Memo: **najpierw zgoda użytkownika**; testuj lokalnie w Electronie (harnessy `*-test.js`), publikuj dopiero po zielonych testach.

### Edycja samej treści / wyglądu strony

- Teksty globalne: `src/lib/i18n.tsx`; treści apek: `src/lib/apps.ts`; layout/SEO: `src/app/layout.tsx`; strona główna: `src/app/page.tsx`; detal: `src/app/app/[slug]/AppDetailClient.tsx` (UI) i `page.tsx` (SEO); style globalne: `src/app/globals.css`.
- Po zmianie: `npm run build`, sprawdź PL i EN oraz mobile/desktop (breakpoint `sm` = 640 px), zaktualizuj ten plik, commit, push (jeśli użytkownik chce publikować).

---

## 16. Źródła historyczne

- Kod i assety w tym repo (stan `main` z 2026-12-20; wcześniej `1db9a5f`).
- Historia git: 71 commitów, `git log --reverse --date=iso --pretty='%h | %ad | %s'`.
- Lokalna baza sesji OpenCode (`~/.local/share/opencode/opencode.db`, czytana tylko do odczytu) — wykorzystane sesje:
  - start strony i mocki (1 wrz 2026),
  - pierwsze prawdziwe apki, styl, płatności, mobile, SEO, feedback, Always On The Top (1–6 wrz 2026),
  - Remo — fonty, PL/EN, badge Docka (1 wrz 2026),
  - **Memo — mapa myśli** (16–18 gru 2026): instalacja, ikony, buildy, funkcje, decyzje o plusach, eksperymenty z drag/drop, publikacje i revert,
  - **Przeniesienie i build Always On The Top** (17 gru 2026): v4/v5 lokalnie,
  - bieżąca sesja analityczna (18–19 gru 2026), z której powstał ten dokument.
- Lokalne projekty aplikacji: `~/Documents/projects/memo`, `~/Documents/projects/remo`, `~/Documents/projects/Always On The Top` (poza tym repo; nie są publicznie udostępnione).
- `docs/remo-gallery-rollback.md` — instrukcja przełączania galerii Remo.

---

*Koniec dokumentu. Jeśli czytasz to jako agent: zanim cokolwiek zmienisz, sprawdź sekcję 12 (pułapki) i 13 (co jest wstrzymane / wymaga zgody), a po zmianie zaktualizuj ten plik.*
