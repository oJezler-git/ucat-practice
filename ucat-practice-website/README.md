# UCAT Practice Website

Learner-facing UCAT practice app built with React + Vite.

## Current Scope

- Timed and untimed practice sessions
- Question bank browsing and filtering
- Per-topic progress tracking
- UCAT section score estimates for VR, DM, QR, plus SJT band estimates
- Offline-capable PWA shell
- Optional Ask Claude prompt workflow

This repo currently ships with a tiny starter sample so the app can boot. Add real UCAT-style content under `src/data/**` or generate it via `../ucat-data-pipeline`.

## Run Locally

```bash
npm install
npm run data:prepare
npm run dev
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start local dev server |
| `npm run data:prepare` | Build static data manifest + packs |
| `npm run build` | data:prepare + type-check + production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests |

## Data Notes

`pipeline-sample.json` is intentionally ignored by `data:prepare` and used only as an embedded fallback. Production question packs should live in nested folders under `src/data`.

UCAT raw-to-scaled conversion tables are not public. The in-app score widgets are approximate practice feedback rather than official score predictions.

## Disclaimer

This project is an independent educational tool and is not affiliated with, endorsed by, or sponsored by the UCAT Consortium, Pearson VUE, or any UCAT university.
