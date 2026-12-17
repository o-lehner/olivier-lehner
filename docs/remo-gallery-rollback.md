# REMO gallery rollback

The December 2026 gallery is wired in `src/lib/apps.ts` under `slug: "remo"` and points to `public/screenshots/remo/2026-12/`.

To restore the previous gallery, set that entry's `screenshots` array to:

```ts
screenshots: [
  "/screenshots/remo/1.jpg",
  "/screenshots/remo/2.jpg",
  "/screenshots/remo/3.jpg",
  "/screenshots/remo/4.jpg",
  "/screenshots/remo/5.jpg",
],
```

The original five files were left untouched, so restoring the list is enough. The December 2026 assets are separate and can remain in place or be removed later.
