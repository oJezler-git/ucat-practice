# UCAT Practice

Monorepo for a UCAT practice platform derived from the ESAT practice app, but kept as a separate project and browser data namespace.

## Apps

1. `ucat-data-pipeline`
   Data extraction/classification tooling for UCAT-style question content.
2. `ucat-practice-website`
   Learner-facing UCAT practice app.

## Quick Start

Prerequisites:

- Node.js 20+
- npm 10+

Install dependencies:

```bash
cd ucat-data-pipeline
npm install

cd ../ucat-practice-website
npm install
```

Run both apps in separate terminals:

```bash
cd ucat-data-pipeline
npm run dev
```

```bash
cd ucat-practice-website
npm run data:prepare
npm run dev
```

## Migration Notes

- The frontend/session plumbing is reused from `esat-practice`.
- ESAT question packs and revision guides were removed from this copy.
- UCAT section taxonomy now covers VR, DM, QR, and SJT.
- The bundled question data is a small starter sample only; real UCAT content should be added through the pipeline or `src/data`.
- Score estimates are practice feedback, not official UCAT raw-to-scaled conversions.

## License

Licensed under MIT. See [LICENSE](./LICENSE).
