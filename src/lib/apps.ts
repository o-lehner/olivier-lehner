export type AppCategory = "macos" | "web";

export type AppEntry = {
  slug: string;
  icon: string; // emoji or /icons/xxx.png
  name: string;
  category: AppCategory;
  version: string;
  size: string;
  os: string;
  languages?: ("pl" | "en")[];
  downloadUrl?: string;
  websiteUrl?: string;
  githubUrl?: string;
  description: { pl: string; en: string };
  longDescription: { pl: string; en: string };
  screenshots: string[]; // placeholder ids
  steps: { pl: string[]; en: string[] };
  features: { pl: string[]; en: string[] };
  updatedAt: string;
};

export const apps: AppEntry[] = [
  {
    slug: "memo",
    icon: "/icons/memo.png",
    name: "Memo",
    category: "macos",
    version: "1.4.0",
    size: "72 MB",
    os: "macOS 11+",
    languages: ["pl", "en"],
    downloadUrl: "/downloads/Memo.dmg",
    description: {
      pl: "mapy myśli na macOS. tworzysz gałęzie, przeciągasz, zwijasz i eksportujesz do PDF, PNG, SVG albo Markdown. interfejs PL / EN, mapy zapisują się automatycznie na dysku, bez chmury i konta.",
      en: "mind maps for macOS. create branches, drag, collapse and export to PDF, PNG, SVG or Markdown. PL / EN interface, maps save automatically on disk, no cloud or account needed.",
    },
    longDescription: {
      pl: "memo to aplikacja do map myśli na macOS. dodawaj podgałęzie Tabem, nowe gałęzie Enterem lub przyciskiem + przy węźle (pojawia się po najechaniu), przeciągaj węzły z podglądem, który pokazuje dokładnie przyszłe ułożenie gałęzi, zwijaj i rozwijaj gałęzie z animacją (także spacją) i cofaj zmiany. wybierz wygląd nowej gałęzi (kształt, kolor, wypełnienie, tekst) w inspektorze, a memo zapamięta go dla wszystkich kolejnych gałęzi w każdej mapie. przełącz cały interfejs między polskim a angielskim jednym kliknięciem (PL | EN w prawym dolnym rogu); przy wąskim oknie paski narzędzi przenoszą się pionowo na lewą krawędź. mapy zapisują się automatycznie na dysku, a eksport i import działają przez pliki .memo (z ikoną Memo), PDF, PNG, JPEG, SVG i Markdown.",
      en: "memo is a mind mapping app for macOS. add child branches with Tab, siblings with Enter or the + button on a node (shown on hover), drag nodes with a preview that shows exactly how the branches will land, collapse and expand branches with animation (also with Space) and undo changes. pick the look of a new branch (shape, color, fill, text) in the inspector and memo remembers it for every branch you create next, in every map. switch the whole interface between Polish and English with one click (PL | EN in the bottom-right corner); in a narrow window the toolbars dock vertically along the left edge. maps save automatically on disk, with import/export via .memo files (with a Memo icon), PDF, PNG, JPEG, SVG and Markdown.",
    },
    screenshots: ["/screenshots/memo/memo-mind-map-macos-1.jpg", "/screenshots/memo/memo-mind-map-macos-2.jpg", "/screenshots/memo/memo-mind-map-macos-3.jpg", "/screenshots/memo/memo-mind-map-macos-4.jpg", "/screenshots/memo/presentation.mp4"],
    steps: {
      pl: [
        "Pobierz Memo.dmg i przeciągnij Memo.app do /Applications",
        "Uruchom Memo — jeśli macOS zablokuje pierwsze uruchomienie, kliknij aplikację prawym przyciskiem i wybierz „Otwórz”",
        "Kliknij „Nowa mapa” i twórz gałęzie: Tab = podgałąź, Enter = nowa gałąź obok lub + przy węźle",
      ],
      en: [
        "Download Memo.dmg and drag Memo.app to /Applications",
        "Launch Memo — if macOS blocks the first launch, right-click the app and choose “Open”",
        "Click “New map” and build branches: Tab = child branch, Enter = sibling branch or + on a node",
      ],
    },
    features: {
      pl: ["Mapy myśli", "Konspekt / outline", "Interfejs PL / EN", "Szybkie dodawanie gałęzi (+)", "Zapamiętywany styl nowych gałęzi", "Zwijanie gałęzi z animacją", "Podgląd przeciągania 1:1", "Responsywne paski narzędzi", "Automatyczny zapis", "Eksport PDF, PNG, SVG, Markdown", "Motyw jasny/ciemny", "Cofnij / ponów"],
      en: ["Mind maps", "Outline view", "PL / EN interface", "Quick branch add (+)", "Remembered style for new branches", "Animated branch folding", "1:1 drag preview", "Responsive toolbars", "Autosave", "PDF, PNG, SVG, Markdown export", "Light/dark theme", "Undo / redo"],
    },
    updatedAt: "2026-12-20",
  },
  {
    slug: "remo",
    icon: "/icons/remo.png",
    name: "Remo",
    category: "macos",
    version: "1.1",
    size: "1.5 MB",
    os: "macOS 14+",
    downloadUrl: "/downloads/Remo.dmg",
    description: {
      pl: "remo to sticky notes, tylko trochę bardziej rozbudowane. możesz dowolnie zmieniać wygląd notatek, kolory, zwijać je, przypinać, sortować i ogólnie urządzić je tak, jak ci wygodnie. prosta apka do zapisywania wszystkiego, co może ci wylecieć z głowy.",
      en: "remo is sticky notes, just a bit more fleshed out. you can change how notes look, colors, collapse them, pin, sort and just set them up however you want. simple app for saving everything that might slip your mind.",
    },
    longDescription: {
      pl: "remo to sticky notes, tylko trochę bardziej rozbudowane. możesz dowolnie zmieniać wygląd notatek, kolory, zwijać je, przypinać, sortować i ogólnie urządzić je tak, jak ci wygodnie. prosta apka do zapisywania wszystkiego, co może ci wylecieć z głowy.",
      en: "remo is sticky notes, just a bit more fleshed out. you can change how notes look, colors, collapse them, pin, sort and just set them up however you want. simple app for saving everything that might slip your mind.",
    },
    screenshots: ["/screenshots/remo/remo-sticky-notes-macos-1.jpg", "/screenshots/remo/remo-sticky-notes-macos-2.jpg", "/screenshots/remo/remo-sticky-notes-macos-3.jpg", "/screenshots/remo/remo-sticky-notes-macos-4.jpg", "/screenshots/remo/remo-sticky-notes-macos-5.jpg"],
    steps: {
      pl: [
        "Pobierz Remo.dmg i przeciągnij Remo.app do /Applications",
        "Uruchom Remo — kliknij + lub Cmd+N aby dodać notatkę",
        "Kliknij ↗ przy notatce aby przypiąć pływające okno na wierzch",
      ],
      en: [
        "Download Remo.dmg and drag Remo.app to /Applications",
        "Launch Remo — click + or Cmd+N to add a note",
        "Click ↗ on a note to pin a floating window on top",
      ],
    },
    features: {
      pl: ["Sticky notes", "Rich text", "Kolorowe karteczki", "Pływające okna"],
      en: ["Sticky notes", "Rich text", "Colorful cards", "Floating windows"],
    },
    updatedAt: "2026-12-17",
  },
  {
    slug: "always-on-the-top",
    icon: "/icons/always-on-the-top.png",
    name: "Always On The Top",
    category: "macos",
    version: "1.0",
    size: "2.3 MB",
    os: "macOS 14+",
    downloadUrl: "/downloads/AlwaysOnTheTop.dmg",
    description: {
      pl: "przypina dowolne okno na wierzch po wciśnięciu wybranego skrótu klawiszowego. apka pozwala mieć coś zawsze na górze - przydatna sprawa.",
      en: "pins any window on top with a custom shortcut. lets you keep something always on top - handy stuff.",
    },
    longDescription: {
      pl: "przypina dowolne okno na wierzch po wciśnięciu wybranego skrótu klawiszowego. apka pozwala mieć coś zawsze na górze - przydatna sprawa.",
      en: "pins any window on top with a custom shortcut. lets you keep something always on top - handy stuff.",
    },
    screenshots: [
      "/screenshots/always-on-the-top/always-on-the-top-pin-window-macos-1.jpg",
      "/screenshots/always-on-the-top/presentation.mp4",
    ],
    steps: {
      pl: [
        "Pobierz AlwaysOnTheTop.dmg i przeciągnij Always On The Top.app do /Applications",
        "Uruchom i nadaj uprawnienia: Screen Recording + Accessibility (System Settings → Privacy & Security)",
        "Naciśnij ⌥ Option + P aby przypiąć aktywne okno — naciśnij ponownie aby odpiąć",
      ],
      en: [
        "Download AlwaysOnTheTop.dmg and drag Always On The Top.app to /Applications",
        "Launch and grant Screen Recording + Accessibility (System Settings → Privacy & Security)",
        "Press ⌥ Option + P to pin the active window — press again to unpin",
      ],
    },
    features: {
      pl: ["Przypinanie okien", "Live mirror", "Kolorowa ramka", "Własny skrót", "PL/EN"],
      en: ["Pin windows", "Live mirror", "Colored frame", "Custom shortcut", "PL/EN"],
    },
    updatedAt: "2026-09-03",
  },
];

export function getAppBySlug(slug: string) {
  return apps.find((a) => a.slug === slug);
}
