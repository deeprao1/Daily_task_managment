# Daily Employee Work Update & Work Management System — local dev setup

This is a runnable Vite + React project. It's the same app that runs as a
Claude artifact, wired up to run standalone on your machine.

## 1. Install dependencies

You need [Node.js](https://nodejs.org) 18+ installed. Then, in this folder:

```bash
npm install
```

## 2. Run it

```bash
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`) and should
open it automatically. If not, open that URL in your browser.

## 3. Log in

- **Employee tab:** pick a name, PIN is `1111` (Deepesh), `2222` (Manish),
  `3333` (Aryan), or `4444` (Tushar).
- **Admin tab:** PIN `9999`.

These are demo PINs hardcoded in `src/App.jsx` — change them there before
using this for anything real.

## About persistence here vs. the Claude artifact version

Inside Claude's artifact panel, the app uses a built-in `window.storage`
API that Anthropic provides, and can be set to sync data across anyone
who opens that artifact.

Locally, there's no such service, so `src/storage-shim.js` implements
the same `get/set/delete/list` interface on top of the browser's
`localStorage` instead. That means:

- Data persists across page reloads on **this machine, in this browser**.
- It is **not** shared across different computers or browsers — each
  local install has its own independent data.
- Clearing your browser's site data / localStorage will wipe it.

If you want real shared, multi-device persistence for a local
deployment, you'd swap the shim for calls to an actual backend
(e.g. a small Node/Express API backed by Postgres or SQLite) — the rest
of the app only talks to `window.storage`, so that's the one file you'd
need to replace.

## Project structure

```
index.html            entry HTML
src/main.jsx           React entry point, loads the storage shim first
src/storage-shim.js     localStorage-backed stand-in for window.storage
src/App.jsx             the entire application (all views, all logic)
src/index.css           Tailwind directives
tailwind.config.js
postcss.config.js
vite.config.js
```

## Build for production

```bash
npm run build
npm run preview   # serve the production build locally to sanity-check it
```

`npm run build` outputs static files to `dist/` — you can host those on
any static file host. Remember: with the localStorage shim, "production"
here still means single-browser, single-device storage. For a real
multi-employee deployment you'd want a proper backend and database
behind it, plus real authentication in place of the PIN screen.
