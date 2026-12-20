<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Projekt — żywy opis i zasady

Pełny opis projektu (cel, aplikacje, architektura, design system, API feedbacku, płatności, SEO, deploy, historia decyzji, znane długi i plany) znajduje się w **`PROJECT.md`** w katalogu głównym repo. Przeczytaj go przed jakąkolwiek zmianą — to uniwersalny dokument dla ludzi i wszystkich agentów (nie tylko Claude/OpenCode).

- **Zasada aktualizacji:** każda zmiana strony, danych w `src/lib/apps.ts`, komponentów/UI, API feedbacku, płatności, SEO, sposobu deployu lub planów musi zaktualizować `PROJECT.md` w tym samym commicie (albo przed raportem końcowym). Szczegóły w sekcji 14 `PROJECT.md`.
- **Statusy:** wyraźnie oznaczaj, co jest NA STRONIE / LIVE, co tylko LOKALNIE, co WSTRZYMANE i co wymaga zgody użytkownika.
- **Memo:** nowy build Memo (drag/drop, podgląd przypięcia gałęzi) jest **WSTRZYMANY** i **WYMAGA ZGODY** — nie podmieniaj `public/downloads/Memo.dmg`, `apps.ts` ani `/Applications/Memo.app` bez wyraźnej zgody użytkownika.
- **Publikacja:** nie commituj/pushuj ani nie publikuj buildów na Vercel bez polecenia użytkownika (push na `main` = automatyczny deploy).
- **Other apps:** lokalne źródła AOTT (v4/v5) i Remo (PL/EN) nie są opublikowane; strona ma aktualny stan opisany w `PROJECT.md` sekcja 2.
- Nie wpisuj do `PROJECT.md` sekretów, kluczy API ani tokenów sesji.


