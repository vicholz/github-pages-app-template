# Agent rules — GitHub Pages client apps

Build browser-only apps from this template. `index.html` and `js/` are a working reference (items, tags, label template). Keep these behaviors when you replace that sample domain. `skill/SKILL.md` is the same contract, written so it can be copied into another repo.

## Outcome

A self-contained app that runs entirely in the browser, looks current, and keeps data on the user's machine until they export or share it.

Match the reliability of [math-sheet-generator](https://vicholz.github.io/math-sheet-generator/), [simple_scheduler](https://vicholz.github.io/simple_scheduler/), [ebook_converter](https://vicholz.github.io/ebook_converter/), [web-reader](https://vicholz.github.io/web-reader/), [brackettier](https://vicholz.github.io/brackettier/), and [livestream_tools](https://vicholz.github.io/livestream_tools/). Live host: `https://vicholz.github.io/`.

## Stack

- `index.html` at the repo root is the entry point GitHub Pages serves. Commit `.nojekyll`.
- Vanilla HTML, CSS, and JavaScript. No build step is required to run the app.
- Modern CSS: custom properties, grid and flex, transitions, and print styles when something is printed.
- Add a free open-source library only when the task is genuinely complex (heavy parsing, specialized formats). Document it. Prefer a library that runs without a build.
- Split code by concern: `js/store.js`, `js/share.js`, `js/template.js`, a thin `js/app.js`, and domain modules as the app grows. Clear names. No monoliths.
- Visual language: dark atmospheric background, restrained accents, Fraunces + Figtree, glass panels, obvious primary and secondary actions, sticky header. Honor `prefers-reduced-motion`.

## Data entry

- Put the add control in a form with one text field. Enter submits: `preventDefault`, then `requestSubmit`, so the submit handler runs once.
- On success, trim the value, ignore blanks, append the record, clear the field, and `focus()` it again.
- Each tab whose job is typing has one primary input. Switching to that tab focuses it. Do not focus file pickers, paste areas, or destructive buttons.
- Inline rename replaces the label with an input plus Save and Cancel. Enter saves. Escape cancels. Focus the editor and select its text when it opens. After save or cancel, focus that tab's add field.
- Build rows with DOM APIs and `textContent`. Do not inject names with `innerHTML`.

## Notifications

- One toast, `#global-status`, with `role="status"` and `aria-live="polite"`.
- `position: fixed` at the top, above the page (`z-index` above the header). It must not push content down. Keep the primary navigation on its own row so a centered toast does not cover it.
- Auto-dismiss after 10 seconds. Restart that timer when the message is set again, not on every re-render.
- An × button with `aria-label="Dismiss message"` dismisses it immediately.
- Use the toast for success and for recoverable errors. Use `confirm()` only before a destructive action.
- Hide the toast in print.

## Version hash

- Under the title, show `Version` plus the first 7 characters of the latest commit on `main`, linking to that commit (`target="_blank"`, `rel="noopener"`).
- Fetch `https://api.github.com/repos/<owner>/<repo>/commits/main` after load. Do not block startup. Hide the element until the fetch succeeds. Ignore failures. Hide it in print.
- This git label is not the `version` field inside saved JSON. That field is the data schema.
- Copy `examples/version-snippet.js`. The reference markup is in `index.html`.

## Persistence and migration

- Store data, configuration, and settings in `localStorage`. Use cookies only for very small values.
- Keep the storage key stable. Put the schema version inside the JSON.
- `loadState` / `saveState` / `normalizeState`. Normalize on load, import, and commit. Drop invalid records, fill defaults, and keep older saves usable.
- Migrate renamed fields inside `normalizeState` (the reference maps `entries` → `items`, `title` → `name`, and `labels` → `tags`). Assign ids when they are missing. Do not discard a save because a field is new.
- Autosave text fields with about a 300ms debounce. Save discrete actions (add, rename, import) immediately.
- Corrupt or empty storage loads the empty state and does not throw.

## Import, export, and share

- When the app has durable data, give it an obvious Data section:
  - Export JSON of the current data, and of settings when they matter.
  - Copy JSON.
  - Import from a file and from pasted text.
  - Support replace. When records have stable ids, also support merge-by-id, and let the incoming record win.
  - Reset behind `confirm()`.
- Clear the file input after a read so the same file can be chosen again.
- Share larger state as gzip + base64url in one query parameter (`CompressionStream` / `DecompressionStream`). See `js/share.js` and `examples/share-snippet.js`. A parameter such as `?sheet=` or `?data=` is fine.
- Let the user choose data, config, or both when both exist. The link replaces local state with exactly that snapshot. Parts left out come back as the empty default, not as whatever the recipient already had.
- On load, a share payload or other relevant query params win over `localStorage`. Apply the payload, save it, then remove the compressed param so a later refresh does not overwrite newer edits. The copied link still holds the snapshot.
- Keep lightweight view state (which tab, or other small settings) in ordinary query params and update the URL as they change, so that part is bookmarkable without a share button.
- `#demo` may load sample data and must be exitable. Do not let it override a share payload.

## Templates

- User-authored placeholders use `${token}`, where the name is letters, digits, and underscore. Substitute from a dictionary.
- Never `eval` or `new Function`. A non-token such as `${name + note}` stays unchanged.
- Unknown tokens stay as `${token}`. Tell the user which ones those are.
- Show a live preview. A blank template falls back to `${name}`.
- See `js/template.js`.

## Tests

- Test pure logic with `node --test` and `node:assert/strict`: normalize, migrate, merge, template substitution, share round-trip.
- No test framework and no build. Do not import `app.js` from tests. It needs the DOM.
- `package.json` sets `"type": "module"` so Node loads these files as ESM. `npm test` runs `node --test`.

## Pages

1. Settings → Pages → Deploy from a branch → `main` / `(root)`.
2. The site is `https://vicholz.github.io/<repo>/` or `https://<user>.github.io/<repo>/`.
3. Local preview: `python3 -m http.server 8080`.

## Finish checklist

- [ ] `index.html` links the CSS and the module script, and `.nojekyll` is present
- [ ] No build step
- [ ] Enter adds an item, clears the field, and focuses it
- [ ] Opening a data-entry tab focuses its primary input
- [ ] Inline rename: Enter saves, Escape cancels, focus returns to the add field
- [ ] Toast floats, does not shift the page, dismisses at 10 seconds and with ×, and is an aria-live status
- [ ] Short commit hash sits under the title, linked, and does not block startup
- [ ] State survives reload
- [ ] Older saved shapes still load
- [ ] Import replace and merge-by-id, and export JSON, are obvious
- [ ] Share link restores state and beats stored state once
- [ ] The open tab is a normal query param that updates as it changes
- [ ] `${token}` substitution does not eval
- [ ] `node --test` passes
- [ ] Print hides the chrome and the toast. Printed output uses columns and `break-inside: avoid` when the app prints
- [ ] Rows are text, not HTML strings

## Where to copy from

| Behavior | Reference |
| --- | --- |
| Store, migrate, merge, autosave | `js/store.js`, `examples/store-snippet.js` |
| Share | `js/share.js`, `examples/share-snippet.js` |
| Tokens | `js/template.js`, `examples/template-snippet.js` |
| Enter and focus | `js/entry.js`, `focusPrimary` in `js/app.js`, `examples/focus-snippet.js` |
| Toast | `js/status.js`, `.toast` in `css/style.css`, `examples/notify-snippet.js` |
| Version hash | `index.html`, `examples/version-snippet.js` |
| Tests | `tests/*.test.js` |
