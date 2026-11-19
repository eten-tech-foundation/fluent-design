// ── Draft Comments (web #610 to #613, #635 to #637, #639) ───────────────────
// Comment indicators, Add comment control, comment side panel, composer and
// replies, resolve / reopen / delete, stage scoping, whole-chapter list and
// the stage-advance warning, and pericope-level comments (WCC-8, web #639):
// "Pericope" composer target in every mode, pericope / verse labels,
// cross-chapter pericopes, and targets kept across display-mode switches.
// Loaded by drafting.html only.
//
// The panel is the Comments tab of #resources-panel (next to AI Assistant and
// Resources; same width, same resize handle).
// Page hooks (see drafting.html): cmtControlsHTML, cmtWrapClass,
// cmtOnVersesRendered, cmtSetActive, cmtGuardAdvance, cmtOpenChapter,
// and the cmtDev* buttons next to the other dev triggers.
(function () {
  'use strict';

  // ── Icons (Lucide paths) ───────────────────────────────────────────────────
  var ICON_PATHS = {
    'message-square':      '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
    'messages-square':     '<path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"/>',
    'message-square-plus': '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M12 8v6"/><path d="M9 11h6"/>',
    'x':                   '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'lock':                '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'check':               '<path d="M20 6 9 17l-5-5"/>',
    'check-check':         '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    'ellipsis-vertical':   '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
    'trash':               '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    'chevron-down':        '<path d="m6 9 6 6 6-6"/>',
    'chevron-up':          '<path d="m18 15-6-6-6 6"/>',
    'rotate-ccw':          '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'reply':               '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
    'audio-lines':         '<path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/>',
    'triangle-alert':      '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'
  };
  function icon(name, size) {
    size = size || 16;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON_PATHS[name] + '</svg>';
  }
  var PLAY_SVG  = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE_SVG = '<svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>';

  // ── Styles ─────────────────────────────────────────────────────────────────
  var CSS = `
    /* ── Comment indicator + Add comment control (verse draft cell) ── */
    /* Fixed slots, right to left: comment indicator (when open threads exist), Add comment, recorded-take pill */
    .translation-wrap { --cmt-shift: 0px; --pcmt-shift: 0px; --add-shift: 36px; }
    .translation-wrap.has-cmt  { --cmt-shift: 62px; }
    .translation-wrap.has-pcmt { --pcmt-shift: 62px; }
    .translation-wrap.has-cmt .translation-input,
    .translation-wrap.has-pcmt .translation-input { padding-right: calc(10px + var(--cmt-shift) + var(--pcmt-shift)); }
    .translation-wrap .take-audio-group { right: calc(12px + var(--cmt-shift) + var(--pcmt-shift) + var(--add-shift)); }

    .cmt-ind {
      position: absolute; top: 8px; right: 12px; z-index: 2;
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 0 8px;
      border: none; border-radius: 999px;
      background: var(--accent); color: var(--primary);
      font-family: var(--font); font-size: 13px; font-weight: 700;
      cursor: pointer;
      transition: background 0.15s;
    }
    .cmt-ind:hover { background: var(--popover); }
    /* Pericope comment indicator (comments made on the whole pericope on mobile): outlined, sits left of the verse indicator */
    .cmt-ind.cmt-pind { right: calc(12px + var(--cmt-shift)); background: var(--background); box-shadow: inset 0 0 0 1.5px var(--primary); }
    .cmt-ind.cmt-pind:hover { background: var(--accent); }

    .cmt-add-group {
      position: absolute; top: 8px; z-index: 2;
      right: calc(12px + var(--cmt-shift) + var(--pcmt-shift));
      display: flex; align-items: center;
      opacity: 0; pointer-events: none;
      transition: opacity 0.15s;
      background: var(--background);
      border-radius: 999px;
      padding: 3px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.12);
    }
    .translation-wrap:hover .cmt-add-group,
    .cmt-add-group:focus-within { opacity: 1; pointer-events: auto; }
    .cmt-add-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 24px; height: 24px; padding: 0;
      border: 1.5px solid var(--primary); border-radius: 50%;
      background: var(--background); color: var(--primary);
      cursor: pointer; transition: background 0.15s;
    }
    .cmt-add-btn:hover { background: var(--muted); }

    /* ── Panel shell (swaps in for the resources content) ── */
    #comment-pane { display: none; flex: 1; min-height: 0; flex-direction: column; }
    .resources-panel.comments-mode > :not(#comment-pane):not(.resources-tab-row) { display: none !important; }
    .resources-panel.comments-mode > #comment-pane { display: flex; }

    /* ── Tab count: small primary circle after the label, a pill for two digits or more ── */
    .resources-tab-count {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 20px; height: 20px; margin-left: 6px; padding: 0;
      border-radius: 999px; background: var(--primary); color: var(--primary-foreground);
      font-size: 12px; font-weight: 700; line-height: 1;
    }
    .resources-tab-count.pill { padding: 0 6px; }
    .resources-tab-count:empty { display: none; }

    .cmt-head { padding: 6px 16px 10px; flex-shrink: 0; }
    .cmt-ref  { font-size: 1.125rem; font-weight: 700; color: var(--foreground); }
    .cmt-icon-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 28px; height: 28px; padding: 0; flex-shrink: 0;
      border: none; border-radius: var(--radius-sm);
      background: transparent; color: var(--muted-foreground);
      cursor: pointer; transition: background 0.15s, color 0.15s;
    }
    .cmt-icon-btn:hover { background: var(--muted); color: var(--foreground); }

    .cmt-controls { padding: 0 16px 10px; display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
    .cmt-seg {
      display: grid; grid-template-columns: 1fr 1fr;
      padding: 3px; gap: 3px;
      background: var(--muted); border-radius: var(--radius-sm);
    }
    .cmt-seg button {
      height: 30px; border: none; border-radius: calc(var(--radius-sm) - 2px);
      background: transparent; color: var(--muted-foreground);
      font-family: var(--font); font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .cmt-seg button.active { background: var(--background); color: var(--foreground); box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .cmt-chips { display: flex; gap: 8px; flex-wrap: wrap; }
    .cmt-chips .chip { height: 30px; padding: 0 14px; font-size: 13px; }

    .cmt-list { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 16px 12px; display: flex; flex-direction: column; gap: 12px; }
    .cmt-empty { padding: 28px 8px; text-align: center; font-size: 14px; color: var(--muted-foreground); }
    .cmt-readonly {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 12px; border-radius: var(--radius-sm);
      background: var(--muted); color: var(--muted-foreground);
      font-size: 13px; font-weight: 500;
    }

    /* ── Threads and comments ── */
    .cmt-thread {
      border: 1px solid var(--border); border-radius: var(--radius-lg);
      background: var(--background); padding: 10px 12px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .cmt-thread.resolved { background: var(--muted); }
    .cmt-thread.flash { animation: cmt-flash 1.6s ease-out 1; }
    @keyframes cmt-flash { 0%, 40% { box-shadow: 0 0 0 3px var(--primary); } 100% { box-shadow: 0 0 0 0 transparent; } }
    .cmt-item { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .cmt-item-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-height: 28px; }
    .cmt-author { font-size: 14px; font-weight: 700; color: var(--foreground); }
    .cmt-role, .cmt-time { font-size: 12px; color: var(--muted-foreground); }
    .cmt-time { cursor: default; }
    .cmt-spacer { flex: 1; }
    .cmt-text { font-size: 14px; line-height: 1.5; color: var(--foreground); white-space: pre-wrap; overflow-wrap: anywhere; }
    .cmt-tag {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 1px 8px; border: 1px solid var(--border); border-radius: 999px;
      font-size: 12px; font-weight: 600; color: var(--muted-foreground);
    }
    .cmt-replies { display: flex; flex-direction: column; gap: 8px; margin-left: 12px; padding-left: 12px; border-left: 2px solid var(--border); }
    .cmt-resolved-note { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--success-foreground); }

    .cmt-link-btn, .cmt-resolve-btn {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 0 8px; border: none; border-radius: var(--radius-sm);
      background: transparent; color: var(--primary);
      font-family: var(--font); font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .cmt-link-btn:hover, .cmt-resolve-btn:hover { background: var(--accent); }
    .cmt-link-btn { align-self: flex-start; margin-left: -8px; }
    .cmt-resolve-btn { width: 28px; padding: 0; justify-content: center; color: var(--success-foreground); }

    /* ── Overflow menu (hover-revealed) ── */
    .cmt-menu-wrap { position: relative; }
    .cmt-menu-btn { opacity: 0; transition: opacity 0.15s, background 0.15s; }
    .cmt-item:hover > .cmt-item-head .cmt-menu-btn,
    .cmt-item:focus-within > .cmt-item-head .cmt-menu-btn,
    .cmt-menu-wrap.open .cmt-menu-btn { opacity: 1; }
    @media (hover: none) { .cmt-menu-btn { opacity: 1; } }
    .cmt-menu {
      display: none; position: absolute; right: 0; top: 30px; z-index: 20;
      min-width: 168px; padding: 4px;
      background: var(--popover); color: var(--popover-foreground);
      border: 1px solid var(--border); border-radius: var(--radius-sm);
      box-shadow: 0 4px 16px rgba(0,0,0,0.14);
    }
    .cmt-menu-wrap.open .cmt-menu { display: block; }
    .cmt-menu button {
      display: flex; align-items: center; gap: 8px; width: 100%;
      padding: 7px 8px; border: none; border-radius: calc(var(--radius-sm) - 2px);
      background: transparent; color: var(--destructive);
      font-family: var(--font); font-size: 13px; font-weight: 500; text-align: left; cursor: pointer;
    }
    .cmt-menu button:hover:not(:disabled):not([aria-disabled="true"]) { background: var(--popover-hover); }
    .cmt-menu button:disabled, .cmt-menu button[aria-disabled="true"] { color: var(--text-disabled); cursor: not-allowed; }

    /* ── Show resolved toggle ── */
    .cmt-toggle-resolved {
      display: inline-flex; align-items: center; gap: 6px; align-self: flex-start;
      height: 30px; padding: 0 4px; border: none; background: transparent;
      color: var(--muted-foreground); font-family: var(--font); font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .cmt-toggle-resolved:hover { color: var(--foreground); }

    /* ── Composers ── */
    .cmt-composer {
      display: flex; flex-direction: column; gap: 8px; flex-shrink: 0;
      padding: 12px 16px 16px; border-top: 1px solid var(--border); background: var(--background);
    }
    .cmt-composer .btn-primary { align-self: flex-end; }
    .cmt-textarea {
      width: 100%; box-sizing: border-box; resize: none; outline: none;
      min-height: 42px; max-height: 142px; overflow-y: hidden;
      padding: 9px 12px; line-height: 20px;
      border: 2px solid var(--border); border-radius: var(--radius-lg);
      background: var(--background); color: var(--foreground);
      font-family: var(--font); font-size: 14px;
      transition: border-color 0.15s;
    }
    .cmt-textarea:focus { border-color: var(--primary); }
    /* Scrollbar only past six lines (autoGrow sets .scroll), inset so it clears the rounded corners */
    .cmt-textarea.scroll { overflow-y: auto; scrollbar-width: thin; }
    .cmt-textarea::-webkit-scrollbar { width: 8px; }
    .cmt-textarea::-webkit-scrollbar-track { background: transparent; margin: 10px 0; }
    .cmt-textarea::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; border: 2px solid var(--background); }
    .cmt-reply-box { display: flex; flex-direction: column; gap: 8px; }
    .cmt-actions { display: flex; gap: 8px; }
    .cmt-actions .btn-primary, .cmt-actions .btn-outline { height: 32px; font-size: 13px; }

    /* ── Audio comment (same circular play button as verse audio) ── */
    .cmt-audio { display: flex; align-items: center; gap: 10px; }
    .cmt-audio-track { flex: 1; height: 6px; background: var(--border); border-radius: 999px; overflow: hidden; }
    .cmt-audio-fill { height: 100%; width: 0%; background: var(--primary); border-radius: 999px; }
    .cmt-audio-time { font-size: 12px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; min-width: 32px; text-align: right; }

    /* ── Whole chapter list ── */
    .cmt-group { display: flex; flex-direction: column; gap: 8px; }
    .cmt-group-h { font-size: 13px; font-weight: 700; color: var(--muted-foreground); }
    .cmt-row {
      display: flex; flex-direction: column; gap: 4px; width: 100%;
      padding: 10px 12px; text-align: left; cursor: pointer;
      border: 1px solid var(--border); border-radius: var(--radius-lg);
      background: var(--background); color: var(--foreground); font-family: var(--font);
      transition: background 0.15s;
    }
    .cmt-row:hover { background: var(--muted); }
    .cmt-row-text {
      font-size: 14px; line-height: 1.5; overflow: hidden;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    }
    .cmt-row-audio { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--muted-foreground); }
    .cmt-row-meta { display: flex; align-items: center; gap: 10px; font-size: 12px; font-weight: 600; color: var(--muted-foreground); }
    .cmt-row-meta .ok { display: inline-flex; align-items: center; gap: 4px; color: var(--success-foreground); }

    /* ── Dialogs (delete confirmation, stage-advance warning) ── */
    .cmt-modal-ov {
      position: fixed; inset: 0; z-index: 2000; display: none;
      align-items: center; justify-content: center; padding: 16px;
      background: rgba(0,0,0,0.45);
    }
    .cmt-modal-ov.open { display: flex; }
    .cmt-modal {
      width: 100%; max-width: 420px; padding: 24px;
      background: var(--background); color: var(--foreground);
      border-radius: var(--radius-xl); box-shadow: 0 12px 40px rgba(0,0,0,0.25);
      display: flex; flex-direction: column; gap: 12px;
    }
    .cmt-modal-title { display: flex; align-items: center; gap: 8px; font-size: 1.125rem; font-weight: 700; }
    .cmt-modal-title svg { color: var(--warning-foreground); }
    .cmt-modal-body { font-size: 14px; line-height: 1.5; color: var(--muted-foreground); }
    .cmt-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
    .cmt-btn-destructive {
      background: var(--destructive); color: var(--destructive-foreground); border: none;
      border-radius: var(--radius); padding: 0 16px; height: 36px;
      font-family: var(--font); font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .cmt-btn-destructive:hover { filter: brightness(0.92); }

    /* ── Long comments: clamp to 5 lines with Show more / Show less ── */
    .cmt-text.clamped { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
    .cmt-more {
      align-self: flex-start; padding: 0; border: none; background: none;
      color: var(--primary); font-family: var(--font); font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .cmt-more:hover { text-decoration: underline; }

    /* ── Inline verse badge (pericope draft text and chapter view, beside the verse number) ── */
    .cmt-vbadge {
      display: inline-flex; align-items: center; gap: 3px; vertical-align: 2px;
      height: 18px; padding: 0 6px; margin: 0 5px 0 -1px;
      border-radius: 999px; background: var(--accent); color: var(--primary);
      font-family: var(--font); font-size: 11px; font-weight: 700; font-style: normal; line-height: 1;
      cursor: pointer; user-select: none; -webkit-user-select: none;
    }
    .cmt-vbadge:hover { background: var(--popover); }
    .cmt-vbadge.cmt-pbadge { background: var(--background); box-shadow: inset 0 0 0 1.5px var(--primary); }
    .cmt-vbadge.cmt-pbadge:hover { background: var(--accent); }

    /* ── Pericope comments (WCC-8: created on web or mobile; own group above verse threads) ── */
    .cmt-group-h { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .cmt-group-h svg { flex-shrink: 0; }
    .cmt-group-h.pericope { color: var(--primary); }
    .cmt-group-sub {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 12px; font-weight: 500; color: var(--muted-foreground);
    }

    /* ── Composer target: This verse / Pericope (verse and chapter modes) ── */
    .cmt-target { grid-template-columns: auto 1fr; }
    .cmt-target button { padding: 0 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cmt-target button[aria-disabled="true"] { color: var(--text-disabled); cursor: not-allowed; }
    .cmt-verse-select .res-select-opt[aria-disabled="true"] { color: var(--text-disabled); cursor: not-allowed; background: transparent; }
    .cmt-verse-select .res-select-opt { display: flex; align-items: center; gap: 6px; }
    .cmt-verse-select .res-select-label { display: inline-flex; align-items: center; gap: 6px; }

    /* ── Pericope controls (draft-side range row; Add comment is hover-revealed) ── */
    .cmt-pctl { margin-left: auto; display: flex; align-items: center; gap: 6px; text-transform: none; letter-spacing: normal; }
    .cmt-pctl .cmt-ind, .cmt-pctl .cmt-add-group { position: static; }
    .cmt-pctl .cmt-ind { height: 26px; }
    .pericope-block:hover .cmt-pctl .cmt-add-group { opacity: 1; pointer-events: auto; }

    /* ── Chapter view: Add comment pinned to the active verse's first line ── */
    .chapter-tgt-col { position: relative; }
    .cmt-ch-add { position: absolute; z-index: 3; }
    .cmt-ch-add .cmt-add-group { position: static; opacity: 1; pointer-events: auto; }

    /* ── Tooltips (Fluent standard: popover surface, border, small shadow, 12px) ── */
    .cmt-tip {
      position: fixed; z-index: 3000; display: none; pointer-events: none;
      background: var(--popover); color: var(--foreground);
      border: 1px solid var(--border); border-radius: var(--radius);
      padding: 6px 10px; font-family: var(--font); font-size: 12px; font-weight: 450;
      white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .cmt-tip.show { display: block; }

    /* ── Pericope composer: required verse dropdown ── */
    .cmt-verse-select .res-select-btn.placeholder .res-select-label { color: var(--muted-foreground); }
  `;

  // ── People, stages, seed data ──────────────────────────────────────────────
  var CHAPTER_REF = 'Genesis 3';
  var CHAPTER_NUM = 3;
  var STAGES = [
    { id: 'drafting',  name: 'Drafting' },
    { id: 'peer',      name: 'Peer Check' },
    { id: 'community', name: 'Community Check' }
  ];
  var USERS = {
    anita: { id: 'anita', name: 'Anita', role: 'Translator' },
    rohan: { id: 'rohan', name: 'Rohan', role: 'Project Manager' },
    meera: { id: 'meera', name: 'Meera', role: 'Peer Checker' },
    dev:   { id: 'dev',   name: 'Dev',   role: 'Observer' }
  };
  var ROLE_USER = { translator: 'anita', manager: 'rohan', peer: 'meera', observer: 'dev' };
  var ROLE_NAMES = { translator: 'Translator', manager: 'Project Manager', peer: 'Peer Checker', observer: 'Observer' };
  var ROLE_CYCLE = ['translator', 'manager', 'peer', 'observer'];

  var MIN = 60000;
  function ago(minutes) { return Date.now() - minutes * MIN; }
  var uid = 100;
  function nextId(p) { uid += 1; return p + uid; }

  var threads = [
    // Drafting (current stage by default)
    { id: 't1', stage: 'drafting', verse: 2, resolved: false, comments: [
      { id: 'c1', user: 'rohan', ts: ago(120), text: 'Check this against the Gujarati source. The word for "fruit" may read better as "produce" for our community.' },
      { id: 'c2', user: 'anita', ts: ago(60),  text: 'Good catch. I will try "produce" and check it with the community.' } ] },
    { id: 't2', stage: 'drafting', verse: 3, resolved: false, comments: [
      { id: 'c3', user: 'dev', ts: ago(5), audio: { dur: 14 } } ] },
    { id: 't3', stage: 'drafting', verse: 3, resolved: false, comments: [
      { id: 'c4', user: 'rohan', ts: ago(1500), text: 'The closing quote does not match the opening quote in verse 2.' } ] },
    { id: 't4', stage: 'drafting', verse: 6, resolved: true, resolvedBy: 'anita', resolvedAt: ago(2880), comments: [
      { id: 'c5', user: 'anita', ts: ago(4320), text: 'Not sure "pleasant to look at" is the right sense here.' },
      { id: 'c6', user: 'rohan', ts: ago(4000), text: 'It reads fine to me.' } ] },
    { id: 't5', stage: 'drafting', verse: 8, resolved: false, comments: [
      { id: 'c7', user: 'rohan', ts: ago(14400), text: 'Please confirm the name used for God matches the earlier chapters.\n\nIn chapters 1 and 2 we used the same term throughout.\nHere it switches in the second half of the verse.\nIf that is intentional, add a translator note.\nIf not, match the earlier chapters.\nThe community check team will ask about it either way.' } ] },
    { id: 't6', stage: 'drafting', verse: 7, resolved: false, comments: [
      { id: 'c8',  user: 'dev',   ts: ago(30), text: 'This verse seems to be missing the part about covering themselves.' },
      { id: 'c9',  user: 'anita', ts: ago(20), text: 'That is in the second half of the verse.' },
      { id: 'c10', user: 'dev',   ts: ago(10), text: 'Thanks, I see it now.' } ] },
    // Pericope comments made on mobile (OBT pericope recordings have no verse boundaries)
    { id: 'pp1', stage: 'drafting', pericope: 1, resolved: false, comments: [
      { id: 'ppc1', user: 'dev',   ts: ago(240), audio: { dur: 22 } },
      { id: 'ppc2', user: 'anita', ts: ago(90),  text: 'Thanks. I will listen again to the whole passage and smooth the flow between verses 6 and 7.' } ] },
    { id: 'pp2', stage: 'drafting', pericope: 3, resolved: false, comments: [
      { id: 'ppc3', user: 'dev', ts: ago(400), text: 'The curse on the serpent sounds harsher in our language than the source. Please check the whole passage with the elders.' } ] },
    // Cross-chapter pericope (lives in Genesis 2, where it starts); only shown while the dev trigger simulates 2:25–3:5
    { id: 'pp0', stage: 'drafting', pericope: 0, cross: true, resolved: false, comments: [
      { id: 'ppc0', user: 'rohan', ts: ago(600), text: 'Keep "naked" and "crafty" as a word play across 2:25 and 3:1 if the language allows it.' } ] },
    // Peer Check (earlier stage when simulating Community Check)
    { id: 'p1', stage: 'peer', verse: 2, resolved: true, resolvedBy: 'anita', resolvedAt: ago(30000), comments: [
      { id: 'pc1', user: 'meera', ts: ago(32000), text: 'Verse 2 ends without a closing quotation mark.' },
      { id: 'pc2', user: 'anita', ts: ago(31000), text: 'Fixed.' } ] },
    { id: 'p2', stage: 'peer', verse: 6, resolved: false, comments: [
      { id: 'pc3', user: 'meera', ts: ago(31500), text: 'Consider a simpler word for "desirable" so the verse reads naturally aloud.' } ] },
    { id: 'p3', stage: 'peer', verse: 7, resolved: false, comments: [
      { id: 'pc4', user: 'meera', ts: ago(31200), audio: { dur: 9 } } ] }
  ];

  // ── State ──────────────────────────────────────────────────────────────────
  var roleOverride = null;
  var currentStage = 'drafting';
  var viewStage = 'drafting';
  var open = false;              // true while the Comments tab is selected
  var mode = 'verse';            // 'verse' | 'chapter'
  var commentVerse = 8;
  var commentPericope = 0;       // pericope mode: index into drafting.html PERICOPES
  var targetVerse = null;        // pericope mode: verse picked in the composer dropdown
  var targetP = null;            // pericope index while "Pericope" is the composer target (kept across mode switches)
  var crossSim = false;          // dev: pericope 0 starts in Genesis 2 (2:25–3:5), where this user can't comment
  var expanded = {};             // comment id → true while "Show more" is expanded
  var statusFilter = 'open';     // 'open' | 'resolved'
  var mineFilter = false;
  var showResolved = false;
  var replyingTo = null;
  var replyDraft = '';
  var flashThread = null;
  var audioTimer = null;
  var audioPlaying = null;

  function $(id) { return document.getElementById(id); }
  function escHtml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function roleKey() {
    if (roleOverride) return roleOverride;
    var r = (typeof currentRole !== 'undefined') ? currentRole : 'translator';
    if (r === 'org-manager' || r === 'super-user') r = 'manager';
    return ROLE_USER[r] ? r : 'translator';
  }
  function me() { return USERS[ROLE_USER[roleKey()]]; }
  function canModerate() { var r = roleKey(); return r === 'translator' || r === 'manager'; }
  function isReadOnly() { return viewStage !== currentStage; }
  function stageIndex(id) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i; return 0; }
  function stageName(id) { return STAGES[stageIndex(id)].name; }

  // Drafting display mode ('verse' | 'pericope' | 'chapter') from drafting.html
  function hostMode() { return (typeof viewMode !== 'undefined') ? viewMode : 'verse'; }
  function pericopeScope() { return mode === 'verse' && hostMode() === 'pericope' && typeof PERICOPES !== 'undefined'; }
  function pericopeVerses() { return PERICOPES[commentPericope].verses; }
  function pericopeOf(n) {
    for (var i = 0; i < PERICOPES.length; i++) if (PERICOPES[i].verses.indexOf(n) !== -1) return i;
    return 0;
  }
  function pericopeRef() { return pRange(commentPericope, true); }
  // Pericope comments: thread.pericope is an index into PERICOPES; thread.verse is unset
  function hasPericopes() { return typeof PERICOPES !== 'undefined'; }
  function isPThread(t) { return t.pericope != null; }
  function pFirst(pi) { return PERICOPES[pi].verses[0]; }
  // Cross-chapter pericope (dev simulation): starts at Genesis 2:25
  var PREV_CHAPTER_REF = 'Genesis 2';
  function startsEarlier(pi) { return crossSim && pi === 0; }
  function pRange(pi, full) {
    var v = PERICOPES[pi].verses, end = v[v.length - 1];
    if (startsEarlier(pi)) return (full ? 'Genesis ' : '') + '2:25–3:' + end;
    return (full ? CHAPTER_REF + ':' : CHAPTER_NUM + ':') + v[0] + '–' + end;
  }
  // A pericope that starts in another chapter is commented on there; here its threads are read-only
  function crossRO(t) { return isPThread(t) && startsEarlier(t.pericope); }
  function threadRO(t) { return isReadOnly() || crossRO(t); }
  function wholeDisabled(pi) { return startsEarlier(pi); }
  var WHOLE_TIP = "This pericope starts in " + PREV_CHAPTER_REF + ", which you can't comment on.";
  // Pericope the composer targets: the open pericope in pericope mode, else the active verse's pericope
  function composerPericope() { return !hasPericopes() ? -1 : pericopeScope() ? commentPericope : pericopeOf(commentVerse); }
  function wholeSelected() { var pi = composerPericope(); return pi !== -1 && targetP === pi && !wholeDisabled(pi); }
  function anchorVerse(t) { return isPThread(t) ? pFirst(t.pericope) : t.verse; }
  function openPThreadsFor(stage, pi) { return stageThreads(stage).filter(function (t) { return !t.resolved && t.pericope === pi; }); }
  function pericopeStartingAt(n) {
    if (!hasPericopes()) return -1;
    for (var i = 0; i < PERICOPES.length; i++) if (pFirst(i) === n) return i;
    return -1;
  }
  var CARET_SVG = '<svg class="res-select-caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

  // ── Time ───────────────────────────────────────────────────────────────────
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function shortDate(ts) { var d = new Date(ts); return MONTHS[d.getMonth()] + ' ' + d.getDate(); }
  function fullDate(ts) {
    return new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function relTime(ts) {
    var m = Math.floor((Date.now() - ts) / MIN);
    if (m < 1) return 'Just now';
    if (m < 60) return m + 'm ago';
    var h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    var d = Math.floor(h / 24);
    if (d < 2) return 'Yesterday';
    if (d <= 7) return d + 'd ago';
    return shortDate(ts);
  }
  function fmtDur(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  // ── Queries ────────────────────────────────────────────────────────────────
  function firstTs(t) { return t.comments[0].ts; }
  function stageThreads(stage) {
    return threads.filter(function (t) { return t.stage === stage && (!t.cross || crossSim); })
      .sort(function (a, b) { return firstTs(a) - firstTs(b); });
  }
  function openThreadsFor(stage, verse) {
    // Cross-chapter pericope threads count toward the chapter where the pericope starts, not this one
    return stageThreads(stage).filter(function (t) { return !t.resolved && !crossRO(t) && (verse == null || t.verse === verse); });
  }
  function commentCount(stage) {
    return stageThreads(stage).reduce(function (n, t) { return n + t.comments.length; }, 0);
  }
  function findThread(id) { for (var i = 0; i < threads.length; i++) if (threads[i].id === id) return threads[i]; return null; }
  function participated(t) { var id = me().id; return t.comments.some(function (c) { return c.user === id; }); }

  // ── Verse draft cell hooks (called from drafting.html renderVerses) ────────
  window.cmtWrapClass = function (n, isPending) {
    if (isPending) return '';
    var cls = '';
    if (typeof hasVerseTake === 'function' && hasVerseTake(n)) cls += ' has-take';
    if (openThreadsFor(currentStage, n).length) cls += ' has-cmt';
    if (pIndicatorHTML(n)) cls += ' has-pcmt';
    return cls;
  };
  // Verse mode: pericope comments show on the pericope's first verse row, outlined so they don't read as verse comments
  function pIndicatorHTML(n) {
    var pi = pericopeStartingAt(n);
    if (pi === -1) return '';
    var count = openPThreadsFor(currentStage, pi).length;
    if (!count) return '';
    return '<button class="cmt-ind cmt-pind" type="button" data-tip="Comments on ' + pRange(pi, true) + '" onclick="cmtOpenVerse(' + n + ', false, event)"'
      + ' aria-label="' + count + ' open comment thread' + (count > 1 ? 's' : '') + ' on ' + pRange(pi, true) + '">'
      + icon('messages-square', 15) + '<span>' + count + '</span></button>';
  }
  function indicatorHTML(n) {
    var count = openThreadsFor(currentStage, n).length;
    if (!count) return '';
    return '<button class="cmt-ind" type="button" onclick="cmtOpenVerse(' + n + ', false, event)" aria-label="' + count + ' open comment thread' + (count > 1 ? 's' : '') + '">'
      + icon('message-square', 15) + '<span>' + count + '</span></button>';
  }
  function addControlHTML(n) {
    return '<div class="cmt-add-group" onclick="event.stopPropagation()">'
      + '<button class="cmt-add-btn" type="button" data-tip="Add comment" aria-label="Add comment" onclick="cmtOpenVerse(' + n + ', true, event)">'
      + icon('message-square-plus', 13) + '</button></div>';
  }
  window.cmtControlsHTML = function (n, isPending) {
    if (isPending) return '';
    return addControlHTML(n) + pIndicatorHTML(n) + indicatorHTML(n);
  };
  window.cmtAddControlHTML = addControlHTML;   // chapter view pins this to the active verse

  // ── Inline verse badges (pericope draft text, chapter view) ────────────────
  // Hosts tag each draft verse number with data-cmt-v and insert this right after it.
  function verseBadgeHTML(n) {
    return pBadgeHTML(n) + vBadgeHTML(n);
  }
  function pBadgeHTML(n) {
    if (hostMode() === 'pericope') return '';
    var pi = pericopeStartingAt(n);
    if (pi === -1) return '';
    var count = openPThreadsFor(currentStage, pi).length;
    if (!count) return '';
    return '<span class="cmt-vbadge cmt-pbadge" contenteditable="false" data-tip="Comments on ' + pRange(pi, true) + '" onmousedown="event.preventDefault()" onclick="cmtOpenVerseBadge(' + n + ', event)"'
      + ' role="button" aria-label="' + count + ' open comment thread' + (count > 1 ? 's' : '') + ' on ' + pRange(pi, true) + '">'
      + icon('messages-square', 11) + count + '</span>';
  }
  function vBadgeHTML(n) {
    var count = openThreadsFor(currentStage, n).length;
    if (!count) return '';
    return '<span class="cmt-vbadge" contenteditable="false" onmousedown="event.preventDefault()" onclick="cmtOpenVerseBadge(' + n + ', event)"'
      + ' role="button" aria-label="' + count + ' open comment thread' + (count > 1 ? 's' : '') + ' on verse ' + n + '">'
      + icon('message-square', 11) + count + '</span>';
  }
  window.cmtVerseBadgeHTML = verseBadgeHTML;
  window.cmtOpenVerseBadge = function (n, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    if (hostMode() === 'pericope') { cmtOpenPericope(pericopeOf(n), n, false); return; }
    if (hostMode() === 'chapter' && typeof chSetActiveVerse === 'function') chSetActiveVerse(n);
    cmtOpenVerse(n, false);
  };

  // ── Pericope draft hooks (called from drafting.html renderPericopes) ───────
  function pericopeControlsInner(pi) {
    var vs = PERICOPES[pi].verses;
    var count = openThreadsFor(currentStage).filter(function (t) { return t.pericope === pi || vs.indexOf(t.verse) !== -1; }).length;
    return '<div class="cmt-add-group" onclick="event.stopPropagation()">'
      + '<button class="cmt-add-btn" type="button" data-tip="Add comment" aria-label="Add comment" onclick="cmtOpenPericope(' + pi + ', null, true, event)">'
      + icon('message-square-plus', 13) + '</button></div>'
      + (count ? '<button class="cmt-ind" type="button" onclick="cmtOpenPericope(' + pi + ', null, false, event)" aria-label="' + count + ' open comment thread' + (count > 1 ? 's' : '') + '">'
        + icon('message-square', 15) + '<span>' + count + '</span></button>' : '');
  }
  window.cmtPericopeControlsHTML = function (pi) {
    return '<div class="cmt-pctl" data-cmt-p="' + pi + '">' + pericopeControlsInner(pi) + '</div>';
  };
  window.cmtOnPericopesRendered = function () {
    if (typeof activePericope !== 'undefined') commentPericope = activePericope;
    // targetVerse / targetP stay put: renderVerseSelect and wholeSelected drop them if the pericope changed
    if (open && mode === 'verse') { showResolved = false; replyingTo = null; renderPane(); }
  };

  // ── Chapter view hook (drafting.html calls this when the active verse changes) ─
  window.cmtOnChapterVerse = function (n) {
    commentVerse = n;
    if (open && mode === 'verse') { showResolved = false; replyingTo = null; renderPane(); }
  };

  function refreshIndicators() {
    updateTabCount();
    var total = (typeof TOTAL_VERSES !== 'undefined') ? TOTAL_VERSES : 24;
    for (var n = 1; n <= total; n++) {
      var wrap = $('wrap-' + n);
      if (!wrap || wrap.querySelector('.translation-input.pending')) continue;
      wrap.querySelectorAll('.cmt-ind').forEach(function (el) { el.remove(); });
      var html = indicatorHTML(n), phtml = pIndicatorHTML(n);
      wrap.classList.toggle('has-cmt', !!html);
      wrap.classList.toggle('has-pcmt', !!phtml);
      if (html) wrap.insertAdjacentHTML('afterbegin', html);
      if (phtml) wrap.insertAdjacentHTML('afterbegin', phtml);
      var input = $('input-' + n);
      if (input && typeof autoResize === 'function') autoResize(input);
    }
    document.querySelectorAll('.cmt-vbadge').forEach(function (b) { b.remove(); });
    document.querySelectorAll('[data-cmt-v]').forEach(function (el) {
      var html = verseBadgeHTML(+el.dataset.cmtV);
      if (html) el.insertAdjacentHTML('afterend', html);
    });
    document.querySelectorAll('[data-cmt-p]').forEach(function (el) { el.innerHTML = pericopeControlsInner(+el.dataset.cmtP); });
    if (typeof chPositionAdd === 'function') chPositionAdd();
  }

  window.cmtOnVersesRendered = function () {
    commentVerse = (typeof activeVerse !== 'undefined') ? activeVerse : commentVerse;
    if (open && mode === 'verse') { showResolved = false; replyingTo = null; renderPane(); }
  };

  // ── Panel shell ────────────────────────────────────────────────────────────
  function buildPane() {
    var panel = $('resources-panel');
    var pane = document.createElement('div');
    pane.id = 'comment-pane';
    pane.innerHTML =
      '<div class="cmt-head"><div class="cmt-ref" id="cmt-ref"></div></div>'
      + '<div class="cmt-controls">'
      + '<div class="res-select-wrap" id="cmt-stage-select"></div>'
      + '<div class="cmt-seg" role="group" aria-label="Comment view">'
      + '<button type="button" data-mode="verse">This verse</button>'
      + '<button type="button" data-mode="chapter">Whole chapter</button></div>'
      + '<div class="cmt-chips" id="cmt-chips">'
      + '<button class="chip" type="button" data-filter="open">Open</button>'
      + '<button class="chip" type="button" data-filter="resolved">Resolved</button>'
      + '<button class="chip" type="button" data-filter="mine">Mine</button></div>'
      + '</div>'
      + '<div class="cmt-list" id="cmt-list"></div>'
      + '<div class="cmt-composer" id="cmt-composer">'
      + '<div class="cmt-seg cmt-target" id="cmt-target" role="group" aria-label="Comment on"></div>'
      + '<div class="res-select-wrap cmt-verse-select" id="cmt-verse-select"></div>'
      + '<textarea class="cmt-textarea" id="cmt-input" rows="1" placeholder="Add a comment…" aria-label="Add a comment"></textarea>'
      + '<button class="btn-primary" type="button" id="cmt-post" data-act="post" disabled>Comment</button>'
      + '</div>';
    panel.appendChild(pane);

    var input = $('cmt-input');
    input.addEventListener('input', function () {
      autoGrow(input);
      updatePostBtn();
    });
    pane.addEventListener('click', onPaneClick);
    pane.addEventListener('input', function (e) {
      if (e.target.id === 'cmt-reply-input') {
        replyDraft = e.target.value;
        autoGrow(e.target);
        var btn = pane.querySelector('[data-act="reply-post"]');
        if (btn) btn.disabled = !replyDraft.trim();
      }
    });
  }

  function autoGrow(el) {
    // scrollHeight excludes the border; with border-box sizing it must be added back or the box is always 4px short
    var border = el.offsetHeight - el.clientHeight;
    el.style.height = 'auto';
    var full = el.scrollHeight + border;
    el.style.height = Math.min(full, 142) + 'px';
    el.classList.toggle('scroll', full > 142);
  }

  // ── Tab selection ──────────────────────────────────────────────────────────
  // Comments is a peer of the AI Assistant / Resources tabs; selectResourceTab
  // (drafting.html) calls cmtSetActive. Leaving the tab just hides the pane,
  // so the other tabs keep their state.
  // Clicking the tab directly keeps the last-used view (This verse / Whole chapter and its filters).
  function resetView() {
    viewStage = currentStage;
    showResolved = false;
    replyingTo = null;
    refreshIndicators();   // pick up comments added by other users since last open
  }
  window.cmtSetActive = function (on) {
    var panel = $('resources-panel');
    if (on && !open) {
      open = true;
      panel.classList.add('comments-mode');
      resetView();
      renderPane();
    } else if (!on && open) {
      open = false;
      stopAudio();
      panel.classList.remove('comments-mode');
    }
  };
  function updateTabCount() {
    var el = $('cmt-tab-count');
    if (!el) return;
    var n = openThreadsFor(currentStage).length;
    var label = n > 99 ? '99+' : (n ? String(n) : '');
    el.textContent = label;
    el.classList.toggle('pill', label.length > 1);
    el.setAttribute('aria-label', n + ' open comment thread' + (n === 1 ? '' : 's'));
  }
  // Select the Comments tab (opening the pane if it is collapsed), then apply a view.
  function openPanel(newMode) {
    var panel = $('resources-panel');
    if (panel.classList.contains('closed')) {
      panel.classList.remove('closed');
      var handle = $('resize-handle'); if (handle) handle.style.display = '';
      var btn = $('resources-toggle-btn'); if (btn) btn.classList.remove('closed');
    }
    selectResourceTab(document.querySelector('.resources-tab[data-tab="comments"]'));
    resetView();
    mode = newMode;          // opened from an indicator, Add comment or the stage warning: always a fresh view
    statusFilter = 'open';
    mineFilter = false;
    renderPane();
  }
  window.cmtOpenChapter = function () { openPanel('chapter'); };
  window.cmtOpenVerse = function (n, focusComposer, ev) {
    if (ev) ev.stopPropagation();
    commentVerse = n;
    openPanel('verse');
    if (focusComposer) setTimeout(function () { var i = $('cmt-input'); if (i) i.focus(); }, 0);
  };
  // Pericope mode: verse (optional) preselects the composer dropdown; focusSelect focuses it.
  window.cmtOpenPericope = function (pi, verse, focusSelect, ev) {
    if (ev) ev.stopPropagation();
    commentPericope = pi;
    targetVerse = verse;
    targetP = null;          // opened from Add comment or a badge: the dropdown starts fresh
    openPanel('verse');
    if (focusSelect) setTimeout(function () { var b = document.querySelector('#cmt-verse-select .res-select-btn'); if (b) b.focus(); }, 0);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  function renderPane() {
    if (!open) return;
    var chapterMode = mode === 'chapter';
    var pScope = pericopeScope();
    $('cmt-ref').textContent = chapterMode ? CHAPTER_REF : pScope ? pericopeRef() : CHAPTER_REF + ':' + commentVerse;

    renderStageSelect();
    var segVerse = document.querySelector('#comment-pane .cmt-seg [data-mode="verse"]');
    segVerse.textContent = hostMode() === 'pericope' ? 'This pericope' : 'This verse';
    document.querySelectorAll('#comment-pane .cmt-seg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    $('cmt-chips').style.display = chapterMode ? 'flex' : 'none';
    document.querySelectorAll('#cmt-chips .chip').forEach(function (c) {
      var f = c.dataset.filter;
      c.classList.toggle('selected', f === 'mine' ? mineFilter : statusFilter === f);
    });

    var list = $('cmt-list');
    list.innerHTML = (isReadOnly()
      ? '<div class="cmt-readonly">' + icon('lock', 14) + '<span>Comments from ' + escHtml(stageName(viewStage)) + ' are read-only.</span></div>'
      : '') + (chapterMode ? chapterListHTML() : pScope ? pericopeListHTML() : verseListHTML());
    measureClamps(list);

    $('cmt-composer').style.display = (!chapterMode && !isReadOnly()) ? 'flex' : 'none';
    renderTarget();
    renderVerseSelect();
    updatePostBtn();

    if (replyingTo) {
      var ri = $('cmt-reply-input');
      if (ri) { ri.value = replyDraft; autoGrow(ri); }
    }
    if (flashThread) {
      var el = list.querySelector('[data-tid="' + flashThread + '"]');
      if (el) { el.classList.add('flash'); el.scrollIntoView({ block: 'nearest' }); }
      flashThread = null;
    }
  }

  function renderStageSelect() {
    var wrap = $('cmt-stage-select');
    var upTo = stageIndex(currentStage);
    var opts = '';
    for (var i = 0; i <= upTo; i++) {
      var s = STAGES[i];
      var label = s.id === currentStage ? s.name + ' (current)' : s.name + ' (' + commentCount(s.id) + ')';
      opts += '<div class="res-select-opt' + (s.id === viewStage ? ' selected' : '') + '" data-stage="' + s.id + '">' + escHtml(label) + '</div>';
    }
    var cur = viewStage === currentStage ? stageName(viewStage) + ' (current)' : stageName(viewStage) + ' (' + commentCount(viewStage) + ')';
    wrap.innerHTML =
      '<button class="res-select-btn" type="button" data-act="stage-toggle" aria-label="Workflow stage">'
      + '<span class="res-select-label">' + escHtml(cur) + '</span>' + CARET_SVG
      + '</button><div class="res-select-dropdown">' + opts + '</div>';
  }

  // Pericope mode: required target for a new top-level comment, "Pericope" or a verse (does not filter the list);
  // every option carries its thread icon so the pericope row reads as a peer of the verses
  function renderVerseSelect() {
    var wrap = $('cmt-verse-select');
    var show = pericopeScope();
    wrap.style.display = show ? '' : 'none';
    if (!show) { wrap.classList.remove('open'); return; }
    var vs = pericopeVerses();
    if (vs.indexOf(targetVerse) === -1) targetVerse = null;
    var whole = wholeSelected();
    if (whole) targetVerse = null;
    var wholeLabel = 'Pericope (' + pericopeRef() + ')';
    var off = wholeDisabled(commentPericope);
    var opts = '<div class="res-select-opt whole' + (whole ? ' selected' : '') + '" data-twhole="1"'
      + (off ? ' aria-disabled="true" data-tip="' + escHtml(WHOLE_TIP) + '"' : '') + '>'
      + icon('messages-square', 14) + escHtml(wholeLabel) + '</div>'
      + vs.map(function (v) {
        return '<div class="res-select-opt' + (v === targetVerse ? ' selected' : '') + '" data-tverse="' + v + '">' + icon('message-square', 14) + 'Verse ' + v + '</div>';
      }).join('');
    // Empty state names no target type, so the pericope option reads as a choice, not a group header
    var label = whole ? wholeLabel : targetVerse ? 'Verse ' + targetVerse : 'Comment on…';
    var labelIcon = icon(whole ? 'messages-square' : targetVerse ? 'message-square' : 'message-square-plus', 14);
    wrap.innerHTML =
      '<button class="res-select-btn' + (whole || targetVerse ? '' : ' placeholder') + '" type="button" data-act="verse-toggle" aria-label="Comment on">'
      + '<span class="res-select-label">' + labelIcon + escHtml(label) + '</span>' + CARET_SVG
      + '</button><div class="res-select-dropdown">' + opts + '</div>';
  }
  // Verse and chapter modes: "This verse" (default) or "Pericope", when the active verse is in a pericope
  function renderTarget() {
    var wrap = $('cmt-target');
    var pi = composerPericope();
    if (pericopeScope() || pi === -1) { wrap.style.display = 'none'; return; }
    wrap.style.display = '';
    var whole = wholeSelected(), off = wholeDisabled(pi);
    wrap.innerHTML = '<button type="button" data-target="verse" class="' + (whole ? '' : 'active') + '" aria-pressed="' + !whole + '">This verse</button>'
      + '<button type="button" data-target="whole" class="' + (whole ? 'active' : '') + '" aria-pressed="' + whole + '"'
      + (off ? ' aria-disabled="true" data-tip="' + escHtml(WHOLE_TIP) + '"' : ' data-tip="Pericope (' + pRange(pi, true) + ')"') + '>'
      + 'Pericope (' + pRange(pi, true) + ')</button>';
  }
  function updatePostBtn() {
    $('cmt-post').disabled = !$('cmt-input').value.trim() || (pericopeScope() && !targetVerse && !wholeSelected());
  }

  // This verse: the active verse's threads, plus its pericope's comments (made on mobile) in their own group above them
  function verseListHTML() {
    var pi = hasPericopes() ? pericopeOf(commentVerse) : -1;
    var all = stageThreads(viewStage).filter(function (t) { return t.verse === commentVerse || (pi !== -1 && t.pericope === pi); });
    var grouped = all.some(isPThread);
    return threadListHTML(all, 'No comments on this verse yet.', grouped);
  }
  function pericopeListHTML() {
    var vs = pericopeVerses();
    return threadListHTML(stageThreads(viewStage).filter(function (t) { return t.pericope === commentPericope || vs.indexOf(t.verse) !== -1; }),
      'No comments on this pericope yet.', true);
  }
  // Group heading: "Pericope: Genesis 3:1–5" (messages-square) or the verse reference (message-square);
  // a cross-chapter pericope adds "Started in Genesis 2"
  function groupHeadHTML(t) {
    if (!isPThread(t)) return '<div class="cmt-group-h">' + icon('message-square', 13) + CHAPTER_REF + ':' + t.verse + '</div>';
    return '<div class="cmt-group-h pericope">' + icon('messages-square', 13) + escHtml('Pericope: ' + pRange(t.pericope, true))
      + (crossRO(t) ? '<span class="cmt-group-sub">' + icon('lock', 12) + 'Started in ' + PREV_CHAPTER_REF + '</span>' : '') + '</div>';
  }
  function groupKey(t) { return isPThread(t) ? 'p' + t.pericope : 'v' + t.verse; }
  // Pericope threads sort just before their first verse
  function sortKey(t) { return isPThread(t) ? pFirst(t.pericope) - 0.5 : t.verse; }
  function threadListHTML(all, emptyMsg, grouped) {
    var openT = all.filter(function (t) { return !t.resolved; });
    var resolvedT = all.filter(function (t) { return t.resolved; });
    var html = openT.length ? threadsHTML(openT, grouped) : '<div class="cmt-empty">' + emptyMsg + '</div>';
    if (resolvedT.length) {
      html += '<button class="cmt-toggle-resolved" type="button" data-act="toggle-resolved" aria-expanded="' + showResolved + '">'
        + icon(showResolved ? 'chevron-up' : 'chevron-down', 14)
        + (showResolved ? 'Hide resolved' : 'Show resolved (' + resolvedT.length + ')') + '</button>';
      if (showResolved) html += threadsHTML(resolvedT, grouped);
    }
    return html;
  }
  // grouped: one labeled group per verse, in verse order (pericope mode)
  function threadsHTML(list, grouped) {
    if (!grouped) return list.map(threadHTML).join('');
    var html = '';
    list.slice().sort(function (a, b) { return sortKey(a) - sortKey(b) || firstTs(a) - firstTs(b); }).forEach(function (t, i, arr) {
      if (!i || groupKey(arr[i - 1]) !== groupKey(t)) {
        html += (i ? '</div>' : '') + '<div class="cmt-group">' + groupHeadHTML(t);
      }
      html += threadHTML(t);
    });
    return html + '</div>';
  }

  // Show "Show more" only on text comments taller than 5 lines (14px × 1.5 line height)
  function measureClamps(root) {
    root.querySelectorAll('.cmt-text').forEach(function (el) {
      var more = el.nextElementSibling;
      if (more && more.classList.contains('cmt-more')) more.hidden = el.scrollHeight <= 5 * 21 + 2;
    });
  }

  function audioHTML(c) {
    return '<div class="cmt-audio" data-cid="' + c.id + '">'
      + '<button class="play-btn" type="button" data-act="audio" data-tip="Play" aria-label="Play audio comment">' + PLAY_SVG + '</button>'
      + '<div class="cmt-audio-track"><div class="cmt-audio-fill"></div></div>'
      + '<span class="cmt-audio-time">' + fmtDur(c.audio.dur) + '</span></div>';
  }

  function menuItems(t, c, isTop) {
    var items = [];
    if (threadRO(t)) return items;
    if (isTop && canModerate()) items.push({ act: 'del-thread', label: 'Delete thread' });
    if (c.user === me().id) {
      if (isTop && t.comments.length > 1) items.push({ act: 'del-comment', label: 'Delete comment', disabled: true, tip: "Comments with replies can't be deleted." });
      else items.push({ act: 'del-comment', label: 'Delete comment' });
    }
    return items;
  }

  function commentHTML(t, c, isTop) {
    var u = USERS[c.user];
    var items = menuItems(t, c, isTop);
    var menu = items.length
      ? '<div class="cmt-menu-wrap"><button class="cmt-icon-btn cmt-menu-btn" type="button" data-act="menu" data-tip="More actions" aria-label="More actions" aria-haspopup="menu">' + icon('ellipsis-vertical', 16) + '</button>'
        + '<div class="cmt-menu" role="menu">' + items.map(function (it) {
          return '<button type="button" role="menuitem" data-act="' + it.act + '" data-tid="' + t.id + '" data-cid="' + c.id + '"'
            + (it.disabled ? ' aria-disabled="true" data-tip="' + escHtml(it.tip) + '"' : '') + '>' + icon('trash', 14) + escHtml(it.label) + '</button>';
        }).join('') + '</div></div>'
      : '';
    var resolveBtn = (isTop && !t.resolved && !threadRO(t) && canModerate())
      ? '<button class="cmt-resolve-btn" type="button" data-act="resolve" data-tid="' + t.id + '" data-tip="Resolve" aria-label="Resolve">' + icon('check', 16) + '</button>'
      : '';
    return '<div class="cmt-item" data-cid="' + c.id + '">'
      + '<div class="cmt-item-head">'
      + '<span class="cmt-author">' + escHtml(u.name) + '</span>'
      + '<span class="cmt-role">' + escHtml(u.role) + '</span>'
      + '<span class="cmt-time" data-tip="' + escHtml(fullDate(c.ts)) + '">' + relTime(c.ts) + '</span>'
      + (isTop && !t.resolved && isReadOnly() ? '<span class="cmt-tag">Left open</span>' : '')
      + '<span class="cmt-spacer"></span>' + resolveBtn + menu
      + '</div>'
      + (c.audio ? audioHTML(c)
        : '<div class="cmt-text' + (expanded[c.id] ? '' : ' clamped') + '">' + escHtml(c.text) + '</div>'
          + '<button class="cmt-more" type="button" data-act="more" data-cid="' + c.id + '" hidden>' + (expanded[c.id] ? 'Show less' : 'Show more') + '</button>')
      + '</div>';
  }

  function threadHTML(t) {
    var top = t.comments[0];
    var replies = t.comments.slice(1);
    var ro = threadRO(t);
    var html = '<div class="cmt-thread' + (t.resolved ? ' resolved' : '') + '" data-tid="' + t.id + '">';
    if (t.resolved) {
      html += '<div class="cmt-resolved-note">' + icon('check-check', 14) + 'Resolved by ' + escHtml(USERS[t.resolvedBy].name) + ', ' + shortDate(t.resolvedAt) + '</div>';
    }
    html += commentHTML(t, top, true);
    if (!ro && !t.resolved) {
      html += '<button class="cmt-link-btn" type="button" data-act="reply" data-tid="' + t.id + '">' + icon('reply', 14) + 'Reply</button>';
    }
    if (replies.length || replyingTo === t.id) {
      html += '<div class="cmt-replies">' + replies.map(function (r) { return commentHTML(t, r, false); }).join('');
      if (replyingTo === t.id) {
        html += '<div class="cmt-reply-box"><textarea class="cmt-textarea" id="cmt-reply-input" rows="1" placeholder="Reply…" aria-label="Reply"></textarea>'
          + '<div class="cmt-actions"><button class="btn-primary" type="button" data-act="reply-post" data-tid="' + t.id + '"' + (replyDraft.trim() ? '' : ' disabled') + '>Reply</button>'
          + '<button class="btn-outline" type="button" data-act="reply-cancel">Cancel</button></div></div>';
      }
      html += '</div>';
    }
    if (t.resolved && !ro && participated(t)) {
      html += '<button class="cmt-link-btn" type="button" data-act="reopen" data-tid="' + t.id + '">' + icon('rotate-ccw', 14) + 'Reopen</button>';
    }
    return html + '</div>';
  }

  function chapterListHTML() {
    var meId = me().id;
    var rows = stageThreads(viewStage).filter(function (t) {
      if (statusFilter === 'open' && t.resolved) return false;
      if (statusFilter === 'resolved' && !t.resolved) return false;
      if (mineFilter && !t.comments.some(function (c) { return c.user === meId; })) return false;
      return true;
    }).sort(function (a, b) { return sortKey(a) - sortKey(b) || firstTs(a) - firstTs(b); });

    if (!rows.length) {
      var msg = (statusFilter === 'open' && !mineFilter) ? 'No open comments in this chapter.' : 'No comments match these filters.';
      return '<div class="cmt-empty">' + msg + '</div>';
    }
    var html = '', lastKey = null;
    rows.forEach(function (t) {
      if (groupKey(t) !== lastKey) {
        if (lastKey !== null) html += '</div>';
        html += '<div class="cmt-group">' + groupHeadHTML(t);
        lastKey = groupKey(t);
      }
      var c = t.comments[0], u = USERS[c.user], n = t.comments.length - 1;
      html += '<button class="cmt-row" type="button" data-act="goto" data-tid="' + t.id + '">'
        + '<div class="cmt-item-head"><span class="cmt-author">' + escHtml(u.name) + '</span><span class="cmt-role">' + escHtml(u.role) + '</span>'
        + '<span class="cmt-time" data-tip="' + escHtml(fullDate(c.ts)) + '">' + relTime(c.ts) + '</span></div>'
        + (c.audio ? '<div class="cmt-row-audio">' + icon('audio-lines', 16) + 'Audio comment</div>' : '<div class="cmt-row-text">' + escHtml(c.text) + '</div>')
        + ((n || t.resolved) ? '<div class="cmt-row-meta">' + (n ? '<span>' + n + (n === 1 ? ' reply' : ' replies') + '</span>' : '')
          + (t.resolved ? '<span class="ok">' + icon('check-check', 13) + 'Resolved</span>' : '') + '</div>' : '')
        + '</button>';
    });
    return html + '</div>';
  }

  // ── Events ─────────────────────────────────────────────────────────────────
  function closeMenus() { document.querySelectorAll('.cmt-menu-wrap.open').forEach(function (w) { w.classList.remove('open'); }); }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.cmt-menu-wrap')) closeMenus();
    if (!e.target.closest('#cmt-stage-select')) {
      var w = $('cmt-stage-select'); if (w) w.classList.remove('open');
    }
    if (!e.target.closest('#cmt-verse-select')) {
      var vw = $('cmt-verse-select'); if (vw) vw.classList.remove('open');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenus(); hideModal(); }
  });

  function onPaneClick(e) {
    var verseOpt = e.target.closest('[data-tverse]');
    if (verseOpt) { targetVerse = +verseOpt.dataset.tverse; targetP = null; renderVerseSelect(); updatePostBtn(); return; }
    var wholeOpt = e.target.closest('[data-twhole]');
    if (wholeOpt) {
      if (wholeOpt.getAttribute('aria-disabled') === 'true') return;
      targetP = commentPericope; targetVerse = null; renderVerseSelect(); updatePostBtn(); return;
    }
    var tgtBtn = e.target.closest('[data-target]');
    if (tgtBtn) {
      if (tgtBtn.getAttribute('aria-disabled') === 'true') return;
      targetP = tgtBtn.dataset.target === 'whole' ? composerPericope() : null;
      renderTarget(); updatePostBtn(); return;
    }
    var stageOpt = e.target.closest('[data-stage]');
    if (stageOpt) { viewStage = stageOpt.dataset.stage; showResolved = false; replyingTo = null; renderPane(); return; }
    var modeBtn = e.target.closest('[data-mode]');
    if (modeBtn) { mode = modeBtn.dataset.mode; showResolved = false; replyingTo = null; renderPane(); return; }
    var chip = e.target.closest('[data-filter]');
    if (chip) {
      var f = chip.dataset.filter;
      if (f === 'mine') mineFilter = !mineFilter; else statusFilter = f;
      renderPane(); return;
    }
    var btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    var act = btn.dataset.act, t = btn.dataset.tid ? findThread(btn.dataset.tid) : null;

    if (act === 'stage-toggle') {
      var wrap = $('cmt-stage-select'), wasOpen = wrap.classList.contains('open');
      wrap.classList.toggle('open', !wasOpen);
      if (!wasOpen) {
        var rect = wrap.getBoundingClientRect(), dd = wrap.querySelector('.res-select-dropdown');
        dd.style.top = (rect.bottom + 2) + 'px'; dd.style.left = rect.left + 'px'; dd.style.width = rect.width + 'px';
      }
    }
    else if (act === 'verse-toggle') {
      // The composer sits at the bottom of the pane, so this dropdown opens upward.
      var vw = $('cmt-verse-select'), vOpen = vw.classList.contains('open');
      vw.classList.toggle('open', !vOpen);
      if (!vOpen) {
        var vr = vw.getBoundingClientRect(), vd = vw.querySelector('.res-select-dropdown');
        vd.style.top = 'auto'; vd.style.bottom = (window.innerHeight - vr.top + 2) + 'px';
        vd.style.left = vr.left + 'px'; vd.style.width = vr.width + 'px';
      }
    }
    else if (act === 'more') { expanded[btn.dataset.cid] = !expanded[btn.dataset.cid]; renderPane(); }
    else if (act === 'post') postComment();
    else if (act === 'reply') { replyingTo = t.id; replyDraft = ''; renderPane(); var ri = $('cmt-reply-input'); if (ri) ri.focus(); }
    else if (act === 'reply-cancel') { replyingTo = null; replyDraft = ''; renderPane(); }
    else if (act === 'reply-post') postReply(t);
    else if (act === 'resolve') { t.resolved = true; t.resolvedBy = me().id; t.resolvedAt = Date.now(); renderPane(); refreshIndicators(); }
    else if (act === 'reopen') { t.resolved = false; delete t.resolvedBy; delete t.resolvedAt; renderPane(); refreshIndicators(); }
    else if (act === 'toggle-resolved') { showResolved = !showResolved; renderPane(); }
    else if (act === 'menu') { var mw = btn.closest('.cmt-menu-wrap'), was = mw.classList.contains('open'); closeMenus(); mw.classList.toggle('open', !was); }
    else if (act === 'del-comment') { closeMenus(); confirmDeleteComment(t, btn.dataset.cid); }
    else if (act === 'del-thread') { closeMenus(); confirmDeleteThread(t); }
    else if (act === 'audio') toggleAudio(btn);
    else if (act === 'goto') gotoThread(t);
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  function postComment() {
    var input = $('cmt-input'), text = input.value.trim();
    var whole = wholeSelected();
    var verse = pericopeScope() ? targetVerse : commentVerse;
    if (!text || (!verse && !whole) || isReadOnly()) return;
    var id = nextId('t');
    // Pericope: text only, anchored to the pericope instead of a verse
    var anchor = whole ? { pericope: composerPericope() } : { verse: verse };
    threads.push(Object.assign({ id: id, stage: currentStage, resolved: false,
      comments: [{ id: nextId('c'), user: me().id, ts: Date.now(), text: text }] }, anchor));
    input.value = ''; autoGrow(input);
    flashThread = id;
    renderPane(); refreshIndicators();
    var list = $('cmt-list'); list.scrollTop = list.scrollHeight;
  }
  function postReply(t) {
    var text = replyDraft.trim();
    if (!text || !t) return;
    t.comments.push({ id: nextId('c'), user: me().id, ts: Date.now(), text: text });
    replyingTo = null; replyDraft = '';
    renderPane();
  }
  function deleteThread(t) {
    threads.splice(threads.indexOf(t), 1);
    renderPane(); refreshIndicators();
  }
  function deleteComment(t, cid) {
    var idx = t.comments.map(function (c) { return c.id; }).indexOf(cid);
    if (idx === 0) { deleteThread(t); return; }   // only reachable with no replies
    t.comments.splice(idx, 1);
    renderPane();
  }
  function confirmDeleteComment(t, cid) {
    showModal({ title: 'Delete comment', body: "Delete this comment? This can't be undone.",
      confirm: 'Delete', cancel: 'Cancel', destructive: true, onConfirm: function () { deleteComment(t, cid); } });
  }
  function confirmDeleteThread(t) {
    showModal({ title: 'Delete thread', body: "Delete this thread and all its replies? This can't be undone.",
      confirm: 'Delete thread', cancel: 'Cancel', destructive: true, onConfirm: function () { deleteThread(t); } });
  }

  function gotoThread(t) {
    var av = anchorVerse(t);   // pericope threads go to the pericope's first verse
    commentVerse = av;
    mode = 'verse';
    showResolved = t.resolved;
    replyingTo = null;
    flashThread = t.id;
    var hm = hostMode();
    if (hm === 'pericope' && typeof PERICOPES !== 'undefined') {
      var pi = pericopeOf(av);
      if (activePericope !== pi && typeof activatePericope === 'function') activatePericope(pi);   // re-renders pericopes
      commentPericope = pi;
    } else if (hm === 'chapter') {
      if (typeof chSetActiveVerse === 'function') chSetActiveVerse(av, true);
    } else if (typeof activeVerse !== 'undefined' && activeVerse !== av && typeof activateVerse === 'function') {
      activateVerse(av);        // re-renders verses; cmtOnVersesRendered refreshes the panel
    } else if (typeof scrollToActive === 'function') {
      scrollToActive();
    }
    commentVerse = av;
    showResolved = t.resolved;
    flashThread = t.id;
    renderPane();
  }

  // ── Audio comment playback (demo timer) ────────────────────────────────────
  function stopAudio() {
    clearInterval(audioTimer); audioTimer = null;
    if (audioPlaying) {
      var b = audioPlaying.btn; if (b && b.isConnected) { b.innerHTML = PLAY_SVG; b.title = 'Play'; }
      audioPlaying = null;
    }
  }
  function toggleAudio(btn) {
    var wrap = btn.closest('.cmt-audio');
    var same = audioPlaying && audioPlaying.btn === btn;
    stopAudio();
    if (same) return;
    var cid = wrap.dataset.cid, dur = 0, c;
    threads.some(function (t) { return t.comments.some(function (x) { if (x.id === cid) { c = x; return true; } }); });
    dur = c.audio.dur;
    var elapsed = 0, fill = wrap.querySelector('.cmt-audio-fill'), time = wrap.querySelector('.cmt-audio-time');
    btn.innerHTML = PAUSE_SVG; btn.title = 'Stop';
    audioPlaying = { btn: btn };
    audioTimer = setInterval(function () {
      elapsed += 0.25;
      fill.style.width = Math.min(100, (elapsed / dur) * 100) + '%';
      time.textContent = fmtDur(Math.max(0, Math.ceil(dur - elapsed)));
      if (elapsed >= dur) { stopAudio(); fill.style.width = '0%'; time.textContent = fmtDur(dur); }
    }, 250);
  }

  // ── Tooltips ───────────────────────────────────────────────────────────────
  // Any comment control with data-tip gets the standard Fluent tooltip, centered above it (below if no room).
  var tipEl = null;
  function showTip(target) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'cmt-tip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
    tipEl.textContent = target.getAttribute('data-tip');
    tipEl.classList.add('show');
    var r = target.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var top = r.top - h - 6;
    if (top < 4) top = r.bottom + 6;
    var left = Math.max(4, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 4));
    tipEl.style.top = top + 'px'; tipEl.style.left = left + 'px';
  }
  function hideTip() { if (tipEl) tipEl.classList.remove('show'); }
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (t) showTip(t); else hideTip();
  });
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('click', hideTip, true);

  // ── Dialogs ────────────────────────────────────────────────────────────────
  var modalEl = null, modalAction = null;
  function ensureModal() {
    if (modalEl) return;
    modalEl = document.createElement('div');
    modalEl.className = 'cmt-modal-ov';
    modalEl.innerHTML = '<div class="cmt-modal" role="dialog" aria-modal="true" aria-labelledby="cmt-modal-title">'
      + '<div class="cmt-modal-title" id="cmt-modal-title"></div><div class="cmt-modal-body" id="cmt-modal-body"></div>'
      + '<div class="cmt-modal-actions" id="cmt-modal-actions"></div></div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (e) { if (e.target === modalEl) hideModal(); });
  }
  function hideModal() { if (modalEl) modalEl.classList.remove('open'); modalAction = null; }
  // opts: title, body, titleIcon, confirm, cancel, destructive, onConfirm, onCancel
  function showModal(o) {
    ensureModal();
    $('cmt-modal-title').innerHTML = (o.titleIcon ? icon(o.titleIcon, 20) : '') + '<span>' + escHtml(o.title) + '</span>';
    $('cmt-modal-body').textContent = o.body;
    var acts = $('cmt-modal-actions');
    acts.innerHTML = '';
    var cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-outline'; cancel.textContent = o.cancel;
    cancel.onclick = function () { hideModal(); if (o.onCancel) o.onCancel(); };
    var ok = document.createElement('button');
    ok.type = 'button'; ok.className = o.destructive ? 'cmt-btn-destructive' : 'btn-primary'; ok.textContent = o.confirm;
    ok.onclick = function () { hideModal(); if (o.onConfirm) o.onConfirm(); };
    acts.appendChild(cancel); acts.appendChild(ok);
    modalEl.classList.add('open');
    cancel.focus();
  }

  window.cmtShowModal = showModal;   // also used by the Checks tab (Ignore Everywhere confirm)

  // Stage-advance warning. Returns true when the dialog was shown (caller must not advance).
  window.cmtGuardAdvance = function (advance) {
    var n = openThreadsFor(currentStage).length;
    if (!n) return false;
    showModal({
      titleIcon: 'triangle-alert', title: 'Open comments',
      body: 'This chapter has ' + n + ' open comment' + (n === 1 ? '' : 's') + '. They will stay with ' + stageName(currentStage) + ", won't carry into the next stage, and can't be resolved after advancing.",
      cancel: 'Review comments', confirm: 'Advance anyway',
      onCancel: function () { openPanel('chapter'); },
      onConfirm: advance
    });
    return true;
  };

  // ── Dev triggers (mockup only, next to the other dev buttons) ──────────────
  window.cmtDevRoleLabel = function () { return 'Comments: viewing as ' + ROLE_NAMES[roleKey()] + ' (switch)'; };
  window.cmtDevCycleRole = function (btn) {
    roleOverride = ROLE_CYCLE[(ROLE_CYCLE.indexOf(roleKey()) + 1) % ROLE_CYCLE.length];
    btn.textContent = cmtDevRoleLabel();
    replyingTo = null; renderPane();
  };
  window.cmtDevToggleStage = function (btn) {
    currentStage = currentStage === 'drafting' ? 'community' : 'drafting';
    viewStage = currentStage;
    var badge = document.querySelector('.draft-badge');
    if (badge) badge.textContent = currentStage === 'drafting' ? 'Draft' : stageName(currentStage);
    btn.textContent = currentStage === 'drafting' ? 'Comments: simulate Community Check stage' : 'Comments: back to Drafting stage';
    refreshIndicators(); renderPane();
  };
  window.cmtDevIncoming = function () {
    // Another user comments; the open panel does not live-update (see openPanel).
    threads.push({ id: nextId('t'), stage: currentStage, verse: commentVerse, resolved: false,
      comments: [{ id: nextId('c'), user: 'meera', ts: Date.now(), text: 'New comment from another user.' }] });
  };
  window.cmtDevToggleCross = function (btn) {
    crossSim = !crossSim;
    btn.textContent = crossSim ? 'Comments: pericope 3:1–5 back in this chapter' : 'Comments: simulate pericope starting in Genesis 2';
    if (typeof viewMode !== 'undefined' && viewMode === 'pericope' && typeof renderPericopes === 'function') renderPericopes();
    refreshIndicators(); renderPane();
  };
  window.cmtDevAdvanceWarning = function () {
    if (!window.cmtGuardAdvance(function () { alert('Chapter submitted for Peer Checking.'); })) {
      alert('No open comments in the current stage, so the warning would not show.');
    }
  };

  // ── Init ───────────────────────────────────────────────────────────────────
  function init() {
    var style = document.createElement('style');
    style.id = 'comments-styles';
    style.textContent = CSS;
    document.head.appendChild(style);
    buildPane();
    updateTabCount();
    document.querySelectorAll('[data-cmt-dev-role]').forEach(function (b) { b.textContent = cmtDevRoleLabel(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
