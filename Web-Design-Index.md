---
width: 85
date: 2026-05-28
tags: design, reference, web
---

This note was last modified at `= this.file.mtime` (`=round((date(now) - this.file.mtime).days, 2)` days ago).

# Fluent Web — Design Reference

Design reference files for the Fluent web application. Source: `eten-tech-foundation/fluent-web`.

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
