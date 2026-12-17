# REMO gallery versions

The active gallery in `src/lib/apps.ts` currently points to the original five files:

```ts
screenshots: [
  "/screenshots/remo/1.jpg",
  "/screenshots/remo/2.jpg",
  "/screenshots/remo/3.jpg",
  "/screenshots/remo/4.jpg",
  "/screenshots/remo/5.jpg",
],
```

The six December 2026 interface renders remain under `public/screenshots/remo/2026-12/`. To switch back to them, replace the `screenshots` array with:

```ts
screenshots: [
  "/screenshots/remo/2026-12/1.jpg",
  "/screenshots/remo/2026-12/2.jpg",
  "/screenshots/remo/2026-12/3.jpg",
  "/screenshots/remo/2026-12/4.jpg",
  "/screenshots/remo/2026-12/5.jpg",
  "/screenshots/remo/2026-12/6.jpg",
],
```

Neither image set is overwritten when switching versions.
