# Skill: GitHub Pages Client App

Use this skill when building or extending a browser-only app that will be hosted on GitHub Pages.

This is the portable copy of the template contract. In this repo, `AGENTS.md` is canonical. Keep the two files in agreement. When you copy the skill into another repo, copy this file whole.

## Goal

Produce a self-contained, modern, client-side app with the same reliability as math-sheet-generator, simple_scheduler, ebook_converter, web-reader, brackettier, and livestream_tools. Live host: `https://vicholz.github.io/<repo>/`.

The app runs entirely in the browser, persists data on the machine, and looks current. No server.

## Stack

- Entry point is `index.html` at the repo root. Include `.nojekyll`. No build step.
- Vanilla HTML, CSS, and JavaScript.
- Modern CSS: custom properties, grid and flex, transitions, and print styles when the output is printed (column layout, `break-inside: avoid`, chrome hidden).
- A free open-source library only for genuinely complex work (heavy parsing, specialized formats). Document it. Prefer one that runs without a build.
- Modules with one concern each: `store.js`, `share.js`, template helper, thin `app.js`, domain files as needed. Clear names.
- Look: dark atmospheric background, restrained accents, Fraunces + Figtree, glass panels, clear primary and secondary actions, sticky controls. Turn motion off under `prefers-reduced-motion`.

## Rules

1. **Data entry.** One add field in a form. Enter submits (`preventDefault`, then `requestSubmit`). After a successful add, trim, ignore blanks, clear the field, and focus it again. Switching to a tab focuses that tab's primary input. Do not focus file pickers or destructive controls. Inline rename: input, Save, Cancel, Enter saves, Escape cancels, select the text when the editor opens, then return focus to the add field. Render names with `textContent`, never `innerHTML`.

2. **Notifications.** A fixed toast at the top of the viewport (`role="status"`, `aria-live="polite"`) that does not push the page down and does not cover the primary navigation (put that nav on its own row). Auto-dismiss after 10 seconds. Restart the timer when a new message is shown, not on unrelated re-renders. An × button (`aria-label="Dismiss message"`) closes it. Toast for success and recoverable errors. `confirm()` only before delete or reset. Hide the toast in print.

3. **Version hash.** Under the title, `Version` and the first 7 characters of `GET /repos/<owner>/<repo>/commits/main`, linked to `/commit/<sha>` with `target="_blank"` and `rel="noopener"`. Fetch after load, hide the node until it succeeds, ignore errors, do not block startup, hide in print. The commit label is not the JSON schema `version`. Copy `examples/version-snippet.js`.

4. **Persistence.** `localStorage` for data, configuration, and settings. Cookies only for tiny values. Stable storage key, schema version inside the JSON. `loadState` / `saveState` / `normalizeState`. Normalize on load so older data still works: migrate renamed fields, assign missing ids, drop invalid records. Autosave text with about a 300ms debounce. Save add, rename, and import immediately. Corrupt storage becomes the empty state.

5. **Import, export, share.** An obvious Data section. Export JSON (data and settings when they matter), copy JSON, import a file or pasted text, replace, and merge-by-id when ids are stable (incoming wins). Reset behind `confirm()`. Clear the file input after reading so the same file can be picked again. Larger shares are gzip + base64url in one query param (`CompressionStream` / `DecompressionStream`). Let the user share data, config, or both. On load, URL state beats `localStorage`. Apply a share payload, save, then strip the compressed param so refresh does not clobber newer edits. Keep small settings such as the open tab in ordinary query params and update them as they change. `#demo` may load samples and must not override a share payload.

6. **Templates.** `${token}` with a dictionary. No `eval`, no `new Function`. Unknown tokens stay literal and are called out. `${name + note}` is not a token. Blank template falls back to `${name}`. Show a preview.

7. **Tests.** `node --test` for pure logic (normalize, migrate, merge, tokens, share round-trip). No heavy runner. Do not import DOM modules into tests. `"type": "module"` in `package.json` is only so Node treats the files as ESM.

8. **Pages.** Settings → Pages → Deploy from branch `main` / root. Local: `python3 -m http.server 8080`.

## Checklist

- [ ] `index.html` is the entry, CSS and JS are linked, `.nojekyll` is present, nothing needs a build
- [ ] Enter adds, clears, and refocuses. Opening a data-entry tab focuses its field
- [ ] Inline rename saves on Enter and cancels on Escape
- [ ] Toast floats, lasts 10 seconds, closes with ×, and is aria-live
- [ ] Commit hash under the title, non-blocking
- [ ] Reload keeps state. Older shapes still normalize
- [ ] Import replace and merge-by-id, export JSON, compressed share link
- [ ] Tab (or other light settings) stays in the query string
- [ ] Token substitution does not eval
- [ ] `node --test` passes
- [ ] Print hides chrome and the toast and controls columns and page breaks when the app prints

## Reference

| Behavior | Where |
| --- | --- |
| Store and migration | `js/store.js`, `examples/store-snippet.js` |
| Share | `js/share.js`, `examples/share-snippet.js` |
| Tokens | `js/template.js`, `examples/template-snippet.js` |
| Enter and focus | `js/entry.js`, `examples/focus-snippet.js` |
| Toast | `js/status.js`, `examples/notify-snippet.js` |
| Version | `index.html`, `examples/version-snippet.js` |
