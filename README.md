# GitHub Pages App Template

Template, reference app, and rules for modern client-side GitHub Pages apps.

Derived from:

- [math-sheet-generator](https://vicholz.github.io/math-sheet-generator/)
- [simple_scheduler](https://vicholz.github.io/simple_scheduler/)
- [ebook_converter](https://vicholz.github.io/ebook_converter/)
- [web-reader](https://vicholz.github.io/web-reader/)
- [brackettier](https://vicholz.github.io/brackettier/)
- [livestream_tools](https://vicholz.github.io/livestream_tools/)

**Live host:** `https://vicholz.github.io/`

Normative rules: [AGENTS.md](AGENTS.md). Portable skill: [skill/SKILL.md](skill/SKILL.md). Snippets: [examples/](examples/).

## What this is for

Self-contained browser apps that:

- Run entirely on the client (no server)
- Use vanilla HTML, CSS, and JavaScript, with a free open-source library only when the problem is complex enough to justify it
- Persist data and settings in the browser
- Share and import/export when that is useful
- Look modern and feel responsive

## Quick start

1. Use this repo as a template, or copy the structure.
2. Replace the reference `index.html`, styles, and scripts with the app. Keep the behaviors in [AGENTS.md](AGENTS.md).
3. Enable GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`.
4. The site is `https://vicholz.github.io/<repo>/` (or `https://<user>.github.io/<repo>/`).

```bash
python3 -m http.server 8080   # local preview
node --test                    # or: npm test
```

Open `http://localhost:8080`. Add `#demo` (or use **Demo**) for sample items and tags. A share link wins over demo data.

## Layout

```
index.html                 # Entry point (required for GitHub Pages)
css/style.css              # Theme, fixed toast, print
js/app.js                  # UI: tabs, focus, import/export, share
js/store.js                # localStorage, normalize, migrate, merge
js/share.js                # gzip + base64url, share payload
js/template.js             # ${token} substitution, no eval
js/status.js               # 10s toast
js/entry.js                # Enter-to-submit helper
examples/                  # Copy-paste versions of the same patterns
skill/SKILL.md             # Portable agent skill
AGENTS.md                  # Rules for this repo
tests/                     # node --test
package.json               # "type": "module" and npm test only. No dependencies
.nojekyll
```

## Reference app

The published page is a working example, not a placeholder. It exists so a new app can copy behavior instead of reconstructing it.

- **Items / Tags.** Enter adds a record, clears the field, and leaves focus there. Switching to either tab focuses its field. Rename is inline (Enter saves, Escape cancels).
- **Notices.** A fixed toast at the top of the viewport. It does not move the page. It closes with × and disappears after 10 seconds. `role="status"` and `aria-live="polite"`.
- **Version.** Under the title, the short hash of the latest commit on `main`, linked to that commit. The fetch does not block startup. The `version` field inside the JSON file is the data schema, not this hash.
- **Template.** Label text uses `${token}`. Unknown tokens stay literal. Nothing is evaluated as JavaScript.
- **Data.** Export and copy JSON. Import a file or pasted JSON, replacing or merging by id. Copy a compressed `?data=` link, choosing items/tags, the label template, or both. The open tab is a normal `?view=` param and updates as you switch.
- **Older saves.** `normalizeState` accepts the previous shape (`entries`, `title`, `labels`) and assigns missing ids.

`package.json` is not a build. It only marks the files as ES modules so `node --test` can import them.

## Requirements

Details and the finish checklist are in [AGENTS.md](AGENTS.md). Each of these is required:

- **Import / export** when the app has durable data. Export JSON of the data and, when it matters, settings. Import supports replace, and merge-by-id when records have stable ids. Put the controls in an obvious Data section.
- **Sharing.** Larger payloads use gzip + base64url in one query parameter. The user can share data, config, or both. On load, URL state beats stored state. Apply a share once, then drop the compressed param so a refresh does not wipe later edits. Small settings (the open view, and any other light config) also live in ordinary query params and update as they change, so the page is bookmarkable without a share button.
- **Technology.** Modern CSS (custom properties, grid/flex, transitions, print styles when the output is printed). Vanilla JavaScript. A documented free open-source library only for heavy parsing or specialized formats, preferably with no build. `index.html` is the entry.
- **Persistence.** `localStorage` for data, configuration, and settings. Cookies only for very small values. Stable storage key, schema version inside the JSON, normalize on load so older data remains usable, debounced autosave for text, immediate save for discrete edits.
- **Experience.** Clear hierarchy, consistent spacing, restrained color, subtle transitions, immediate feedback, no full-page reload for ordinary actions. Sticky header. Skip link. Destructive actions ask first. List text is not HTML.
- **Version hash.** Short commit from the GitHub commits API, first 7 characters, linked, under the title, hidden until the request succeeds, hidden in print, ignored on failure. See `examples/version-snippet.js`.
- **Data entry.** Enter submits an add and returns focus to the cleared field. The active data-entry tab focuses its primary input. Inline rename commits on Enter and cancels on Escape.
- **Notices.** Fixed overlay, 10-second auto-dismiss, × button, `aria-live`. See `examples/notify-snippet.js`.
- **Templates.** `${token}` substitution without `eval`. Unknown tokens remain and are reported.
- **Tests.** Pure logic (normalize, migrate, merge, tokens, share encode/decode) runs with `node --test`. Do not add a heavy test stack for a small app.
- **Structure.** Separate files, focused modules, clear names, `.nojekyll` at the root.

## Design

- Dark, atmospheric background and restrained accents
- Fraunces for display, Figtree for UI text
- Glass-style panels and clear primary / secondary actions
- When the output is printed: hide chrome and the toast, use a multi-column grid, and avoid breaking a card across pages

## License

MIT. Adapt as needed for your app.
