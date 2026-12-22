# Interactive write-up (web)

Source of the interactive case-study site: **https://home-credit-default-risk-psi.vercel.app/**

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Motion. Static pre-rendering is done by `scripts/prerender.mjs`.

```bash
npm ci
npm run dev      # local development
npm run build    # verify data, type-check, build, pre-render
```

`src/data/` contains the verified result tables (`research.json`, `eda.json`, `roc.json`) that every chart in the site
and in the top-level README is generated from. `npm run verify` checks them for internal consistency.

> **Status note:** this snapshot does not contain the UI component sources (`src/components/**`), so `npm run build`
> cannot run until they are restored. The deployed site was built from the full source earlier.
