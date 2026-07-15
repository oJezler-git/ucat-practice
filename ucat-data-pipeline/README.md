# UCAT Data Pipeline

Interactive tooling for extracting, cleaning, and classifying UCAT-style practice questions.

## Tech Stack

- React 18
- TypeScript
- Vite
- Dexie + dexie-react-hooks
- PDF processing via `pdfjs-dist`
- Anthropic API integration for classification stages

## Run Locally

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` - start local dev server
- `npm run check:question-counts` - verify extracted/segmented question counts
- `npm run build` - type-check + production build
- `npm run preview` - preview production build locally

## UCAT Taxonomy

The starter classifier taxonomy covers:

- Verbal Reasoning
- Decision Making
- Quantitative Reasoning
- Situational Judgement

Classification requires an Anthropic API key entered in the UI control panel.
