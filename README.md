# Alinma Secure Delivery — Prototype

Interactive prototype for Alinma Bank's secure payment escrow service for e-commerce.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173/FinTech/](http://localhost:5173/FinTech/)

## Build for Production

```bash
npm run build
```

Output goes to `dist/` — ready to upload to GitHub Pages under the `/FinTech/` path.

## Deploy to GitHub Pages

1. Make sure `gh-pages` is installed (it's in devDependencies).
2. In `package.json`, the `homepage` field should match your GitHub Pages URL if using CRA, but with Vite the `base` in `vite.config.js` handles this.
3. Run:

```bash
npm run deploy
```

This builds the project and pushes the `dist/` folder to the `gh-pages` branch.

Your app will be live at:
```
https://<your-username>.github.io/FinTech/
```

## Project Structure

```
alinma-secure-delivery/
├── index.html           # HTML entry point
├── vite.config.js       # Vite config (base: '/FinTech/')
├── tailwind.config.js   # Tailwind CSS config
├── postcss.config.js    # PostCSS config
├── package.json         # Dependencies & scripts
└── src/
    ├── main.jsx         # React entry point
    ├── App.jsx          # Full application (all components)
    └── index.css        # Tailwind directives + global styles
```

## Features

- 8 interactive stages covering the full payment escrow journey
- Alinma Agent Activity panel (auto-updates per stage)
- 8 demo scenarios (dispute, delayed, cancelled, etc.)
- Arabic RTL / English LTR language switcher
- Fully responsive (desktop, tablet, mobile)
- No backend — all mock data
