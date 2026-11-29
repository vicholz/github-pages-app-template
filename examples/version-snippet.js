// Short commit hash under the title. Keep aligned with the script in index.html.
// HTML: <p class="app-version" id="app-version" hidden></p>
// Hide it in print. Do not block startup. Ignore failures.

const APP_REPO = "vicholz/your-repo";

function renderAppVersion(sha) {
  const el = document.querySelector("#app-version");
  if (!el || !sha) return;
  el.replaceChildren();
  el.append("Version ");
  const a = document.createElement("a");
  a.href = "https://github.com/" + APP_REPO + "/commit/" + sha;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = sha.slice(0, 7);
  a.title = "View the diff for this version";
  el.appendChild(a);
  el.hidden = false;
}

export function loadAppVersion() {
  fetch("https://api.github.com/repos/" + APP_REPO + "/commits/main")
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((commit) => {
      if (commit.sha) renderAppVersion(commit.sha);
    })
    .catch(() => {});
}
