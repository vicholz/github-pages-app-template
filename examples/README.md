# Examples

Copy-paste patterns. The working reference is `js/` and `index.html`. Keep these snippets aligned with that code.

| File | Pattern |
| --- | --- |
| `store-snippet.js` | Stable `localStorage` key, schema version inside the JSON, normalize-on-load (including `entries` / `title`), merge by id, debounced autosave |
| `share-snippet.js` | Gzip + base64url query payload. The reference `js/share.js` also builds a data/config payload |
| `version-snippet.js` | Short commit hash from the GitHub commits API, under the title |
| `focus-snippet.js` | Enter submits, then clear the field and focus it. Focus a tab's primary input when that tab opens |
| `notify-snippet.js` | Fixed toast, 10-second auto-dismiss, × to close, `aria-live` |
| `template-snippet.js` | `${token}` substitution with no `eval`. Unknown tokens stay put |
