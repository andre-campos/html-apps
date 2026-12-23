# HTML Apps

Mobile-first, offline-capable web apps. No third-party dependencies or tracking. Data stays on the device. Never commit personal records or exported backups.

## Deploy

In Settings → Pages, select Deploy from a branch, `main`, `/ (root)`. GitHub Pages from a private repository requires an eligible paid plan; the site itself may be public. Do not change repository visibility just to deploy.

Open the Pages URL in Safari and use Share → Add to Home Screen for each app. Open online once to cache its files. Export JSON backups regularly; browser storage can be cleared. Each app has a separate local data key. Update service worker cache versions when releasing changes.

- `hyrox-tracker/`: 22-week training template, configurable start date, workout and set logging, Zone 2, check-ins and progress.
- `basketball-manager/`: 5–10 players, maximal substitutions, balanced rotations, shift scoring and game archives.

The HYROX template reproduces the weekly schedule and core strength exercises but simplifies some session-specific coaching notes; it is not a byte-for-byte copy of the earlier tracker. Set personal dates and HR targets locally. No preloaded player names or health records. Backup formats are specific to these versions.
