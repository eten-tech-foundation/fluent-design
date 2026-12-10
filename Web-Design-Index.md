---
width: 85
date: 2026-05-28
tags: design, reference, web
---

This note was last modified at `= this.file.mtime` (`=round((date(now) - this.file.mtime).days, 2)` days ago).

# Fluent Web — Design Reference

Design reference files for the Fluent web application. Source: `eten-tech-foundation/fluent-web`.

- This repo publishes two mockup sets to GitHub Pages on every push to `main` (via `.github/workflows/pages.yml`):
  - **V1** (current app look, plain HTML at the repo root): https://eten-tech-foundation.github.io/fluent-design/
  - **V2** (new design system, React app in `.v2/`): https://eten-tech-foundation.github.io/fluent-design/v2/
- Everything below "V2 Mockups" describes V1.

## V2 Mockups

- **Where:** `.v2/` (dot folder so Obsidian skips its `node_modules`; Finder hides it, `Cmd + Shift + .` shows it)
- **Stack:** Vite, React 18, TypeScript, Tailwind v4, hash routes (`#/passage`) so deep links work on GitHub Pages
- **Components:** installed from the Fluent UI registry at https://ui.fluent.bible (docs and component APIs live there; setup in [[Fluent-UI-Registry-Setup]])
  - Kit files: `src/components/fluent`, `src/lib/fluent`, `src/styles/fluent`; never edit them in place, wrap them
  - Add or update: `pnpm dlx shadcn@latest add @fluent/<name>` from `.v2/` (add `--overwrite` to pull a newer version)
- **Screens:** `src/screens/<screen>/`, with fake data in a `data.ts` beside the screen; routes are registered in `src/main.tsx`
- **Current screens:**
  - `#/` Projects list, project overview, book tabs, team panel, assign, export and New project dialogs (ported from the registry's project example)
  - `#/passage` Passage review with community notes (ported from the registry's passage example)
- **Preview on the Mac:** `cd .v2 && pnpm install && pnpm dev`, then open http://localhost:5173/fluent-design/v2/
- **Before pushing:** `pnpm build` in `.v2/` (it also typechecks); a broken V2 build stops V1 from publishing too
- **Local only:** `.v2/pnpm-workspace.yaml` (installs native binaries for both the Mac and the container) is gitignored; if it's missing, copy it from `/.repos/fluent-ui-registry`
- V1 conventions below (`header.js`, Inter, the V1 tokens) do not apply to V2

## Files

- [[fluent-web-tokens.css]] — full CSS custom property color system, light + dark mode, radius/spacing tokens
- [[fluent-web-components]] — button and badge variants, typography, component list

## Mockup Files

- `mockup-manager-dashboard.html` — Projects listing page; all rows link to the view project page
- `mockup-view-project.html` — Project detail page with left panel (metadata, progress bar, Project Users) and right panel (chapter table)
- `mockup-org-switcher.html` — Org switcher spec page; toggle between single-org (label only) and multi-org (dropdown) states; logs `orgchange` events
- `header.js` — shared header, nav, org switcher, dark mode, and design tokens; loaded on every page via `<script src="header.js" defer>`
- `settings-dialog.js` — Settings dialog (opened from the header user menu); loaded on every page
- `edit-profile.js` — Edit Profile dialog (opened from the header user menu); loaded on every page
- `create-project.js` — Create Project dialog (blank-project form only; USFM import lives in the Add Milestone dialog on `view-project.html`); only loaded on pages with a "Create Project" entry point (`manager-dashboard.html`, `project-list-translator.html`, `observer-dashboard.html`)
- `comments.js` — Draft comments for `drafting.html` only (web #610 to #613, #635 to #637, #639): verse indicators, Add comment control, side panel (a tab in the resources pane), composer and replies, resolve / reopen / delete, stage scoping, whole-chapter list, stage-advance warning, and pericope-level comments (WCC-8: "Pericope" composer target in every mode, pericope and verse thread labels, targets kept across mode switches). The Comments tab sits beside AI Assistant and Resources; self-contained (injects its own CSS); the dev buttons at the bottom of the OSN resource switch role (Translator, Project Manager, Peer Checker, Observer), simulate the Community Check stage, add an incoming comment, simulate a pericope starting in Genesis 2, and show the stage-advance warning
- `login.html` — Pre-login sign-in screen (BetterAuth look, see `Attachments/FluentLogin.png`); no shared header; submit goes to `manager-dashboard.html`, and header Logout returns here
- `welcome-splash.html` — First-visit terms splash for project-level (access link) users (web #662, spec D19); no shared header; intro to Fluent, Terms of Use and Privacy Policy links, Continue goes to `translator-dashboard.html`
- `access-link.html` — Access Link sign-in page for project-level users (web #661, spec D7, D9, D21); no shared header; `?state=signing-in` (spinner), `?state=switch` ("You're signed in as X. Continue as Y?"), `?state=invalid` ("This link no longer works. Ask your project manager for a new one."); no sign-in form, avoids the words account, password and login
- `prelogin-nav.js` — Mockup-only bar at the top of every signed-out page (`login.html`, `access-link.html`, `welcome-splash.html`) linking all signed-out views, so Logout leads to a place where each can be viewed; not part of the real app
- `login-language.js` — Pre-login language dropdown and string table for `login.html` (English, Hindi, Arabic, Spanish, Russian; Arabic flips to RTL; choice saved to `localStorage`)
- `Fluent-White Logo Only.svg` — white wordmark asset used in the header

## Mockup Conventions

- **New pages:** include `<div id="fluent-header"></div>` as the header placeholder, then in `<head>`: `<script src="header.js" defer>`, `<script src="settings-dialog.js" defer>`, `<script src="edit-profile.js" defer>`, and (only if the page needs a "Create Project" entry point) `<script src="create-project.js" defer>`
- **Header / nav / org switcher changes:** edit `header.js` only — all pages pick up changes automatically
- **Settings / Edit Profile dialog changes:** edit `settings-dialog.js` / `edit-profile.js` respectively
- **Create Project dialog changes:** edit `create-project.js` — only touches the 3 pages that load it
- **Reference mockups:** always read files in `ReferenceMockups/` before building a new screen
- **Table rows:** clickable with `cursor: pointer` and hover background; text is black — no blue link color inside table cells
- **Dropdown menus:** background `#dde3ed` (the `--popover` token), matching the real app
- **Font:** Inter variable font (`wght@100..900`), base weight 450 set in `header.js`
- **Design tokens:** primary `#0b50d0`, background `#ffffff`, card `#eaeef5`, border `#c4cad6`, popover `#dde3ed`, radius `0.75rem`

## Screenshots to Add

- Home / dashboard
- Lesson / drafting view
- Navigation / sidebar
- Modals and overlays
