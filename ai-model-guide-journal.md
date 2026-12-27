# AI model guide — working journal

Read first when this work resumes in another conversation.

## What exists (2026-12-27)

- White paper (doc): "Choosing the right AI model: a guide for SKEMA Business School students and staff" — https://claude.ai/artifact/1pDXgYxMss1ZXWp9QMvJpQ
- Interactive HTML MVP: "SKEMA AI model guide" — https://claude.ai/artifact/41wAdSw3pSq88vtxSd47Dr
- Data file `data.json` v0.1.0: 21 models, 25 use cases, 20 evidence items, routes, audiences, changelog.

## Version 2 (2026-12-27, later the same day)

- White paper is now a technical paper and tutorial delivered as PDF in English and French (`docs/skema-ai-model-white-paper-en.pdf`, `-fr.pdf`), 18 and 21 pages. The earlier editable doc is superseded and no longer matches.
- Paper sources: `paper.en.html`, `paper.fr.html`; tables, figures and reference numbers are generated from `data.json` by `build.py` (Chrome headless to PDF).
- `data.json` v0.2.0: 30 models (Azure OpenAI GPT-6 and GPT-5 families, Anthropic, Mistral, Google, DeepSeek, Qwen), French fields, energy per tier, water factors per hosting, vendor priority by campus.
- Vendor priority: Azure OpenAI, Anthropic, Mistral, Google by default; Chinese models first for mainland China campuses. Keyed on campus, not nationality.
- Energy per request is a class estimate from Jegham et al. 2025 (small 0.3 Wh, balanced 0.7, high 1.5, frontier 2.3; high reasoning x7.4); water = energy x hosting factor including electricity generation.
- The guide links to the PDFs by relative path; the delivered folder has no reference to the tool used to build it.
- Not done: French version of the interactive guide; GPT-5 family prices are launch list prices, to confirm on Azure.

## React application v1 (2026-12-27)

- Delivered as `skema-ai-model-guide-react.zip`: Vite, React 18 (JSX), pure CSS, self-hosted fonts, no router dependency (hash routes).
- Data: `src/data/guide.json` (same file as the MVP's `data.json` v0.2.0). `src/lib/dataSource.js` is the only place that knows where data comes from; `src/lib/guide.js` computes cost, energy, water, Azure availability and vendor order.
- Logo (shield) in header, fixed footer and PDFs; hover hints through one `Hints` component reading `data-hint` attributes.
- Build and all six views tested in a headless browser; interface is English only.
- v2, not started: PostgreSQL on Neon behind an API returning the same JSON shape; weekly review agent using an Azure OpenAI model that writes proposals for human approval and records a no-change check.

## Decisions

1. Recommendations are by tier (none, small, balanced, high, frontier, local, specialised); models are examples inside a tier.
2. All content lives in one JSON file; the page only renders it. Collections map one to one onto future Neon tables.
3. Look follows skema.edu (burgundy masthead, stone background, serif headings, black pill buttons). Logo not reproduced.
4. Energy is shown as order of magnitude only (0.24 Wh median prompt; ×3.7 to ×30 with reasoning). No per-model energy figure is published by vendors.
5. Weekly agent proposes changes; a person approves before release.

## Not verified

- Prices read from vendor pages on 2026-12-27; Mistral's pages showed two different line-ups. Mistral Large 4 weights status not confirmed.
- No test on real SKEMA tasks; SKEMA's own licences are not reflected in the routes.

## Next

- React (JSX, pure CSS, Vite) app reading `data.json`; later PostgreSQL on Neon.
- Weekly scheduled review of vendor pages against `data.json`.
- French version.
