import { uid } from "./id.js";
import { bindEnterSubmit, readEntry } from "./entry.js";
import { createStatus } from "./status.js";
import { buildSharePayload, compressToBase64, decompressFromBase64 } from "./share.js";
import {
  emptyState,
  loadState,
  makeAutosave,
  mergeStates,
  normalizeState,
  sampleState,
  saveState,
  todayIso,
} from "./store.js";
import { applyTemplate, TEMPLATE_TOKENS, unknownTokens } from "./template.js";

const VIEWS = ["items", "tags", "data"];

const PRIMARY_INPUT = {
  items: "#item-name",
  tags: "#tag-name",
};

const state = {
  data: loadState(),
  view: "items",
  status: "",
  editingItemId: null,
  editingTagId: null,
};

const els = {};
let status;

const saveSoon = makeAutosave(() => saveState(state.data), 300);

function $(sel, root = document) {
  return root.querySelector(sel);
}

function init() {
  els.status = $("#global-status");
  status = createStatus(els.status);
  bind();
  renderTokenHelp();
  void bootFromUrl();
}

async function bootFromUrl() {
  const params = new URLSearchParams(location.search);
  const token = params.get("data");
  if (token) {
    try {
      state.data = normalizeState(await decompressFromBase64(token));
      saveState(state.data);
      state.status = "Opened shared data.";
    } catch {
      state.status = "Could not read the share link. Showing saved data.";
    }
    params.delete("data");
    const qs = params.toString();
    history.replaceState(null, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
  } else if (location.hash === "#demo") {
    state.data = sampleState();
    saveState(state.data);
    state.status = "Demo data loaded.";
  }

  const view = params.get("view");
  if (VIEWS.includes(view)) state.view = view;
  render();
  if (state.status) status.show(state.status, { restart: true });
  focusPrimary();
}

function bind() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  $("#item-form").addEventListener("submit", onAddItem);
  $("#tag-form").addEventListener("submit", onAddTag);
  bindEnterSubmit($("#item-name"), $("#item-form"));
  bindEnterSubmit($("#tag-name"), $("#tag-form"));

  $("#label-template").addEventListener("input", onTemplateInput);
  $("#label-template").addEventListener("blur", () => {
    state.data = normalizeState(state.data);
    saveState(state.data);
    renderTemplateField();
  });

  $("#global-status-close").addEventListener("click", dismissStatus);
  $("#btn-export-json").addEventListener("click", onExportJson);
  $("#btn-copy-json").addEventListener("click", onCopyJson);
  $("#btn-copy-share").addEventListener("click", onCopyShare);
  $("#btn-import-json-paste").addEventListener("click", onImportJsonPaste);
  $("#import-json-file").addEventListener("change", onImportJsonFile);
  $("#btn-reset").addEventListener("click", onReset);

  window.addEventListener("hashchange", onHashChange);
  $("#btn-demo").addEventListener("click", onDemoClick);
}

function setView(view) {
  if (!VIEWS.includes(view)) return;
  state.view = view;
  state.editingItemId = null;
  state.editingTagId = null;
  const url = new URL(location.href);
  if (view === "items") url.searchParams.delete("view");
  else url.searchParams.set("view", view);
  history.replaceState(null, "", url);
  render();
  focusPrimary();
}

function focusPrimary() {
  const sel = PRIMARY_INPUT[state.view];
  if (!sel) return;
  const input = $(sel);
  if (!input) return;
  input.focus();
}

function dismissStatus() {
  state.status = "";
  status.dismiss();
}

function commit(next, message = "") {
  state.data = normalizeState(next);
  state.status = message;
  saveState(state.data);
  render();
  status.show(message, { restart: Boolean(message) });
}

function flash(message) {
  state.status = message;
  status.show(message, { restart: Boolean(message) });
}

function onAddItem(event) {
  event.preventDefault();
  const input = $("#item-name");
  const name = readEntry(input.value);
  if (!name) {
    input.value = "";
    input.focus();
    return;
  }
  const items = [...state.data.items, { id: uid("item"), name, note: "" }];
  input.value = "";
  commit({ ...state.data, items }, `Added ${name}.`);
  focusPrimary();
}

function onAddTag(event) {
  event.preventDefault();
  const input = $("#tag-name");
  const name = readEntry(input.value);
  if (!name) {
    input.value = "";
    input.focus();
    return;
  }
  const tags = [...state.data.tags, { id: uid("tag"), name }];
  input.value = "";
  commit({ ...state.data, tags }, `Added ${name}.`);
  focusPrimary();
}

function onTemplateInput(event) {
  state.data = { ...state.data, labelTemplate: event.target.value };
  saveSoon();
  renderTemplateFeedback();
}

function onRenameItem(id, name) {
  const trimmed = readEntry(name);
  if (!trimmed) return;
  state.editingItemId = null;
  commit(
    {
      ...state.data,
      items: state.data.items.map((item) => (item.id === id ? { ...item, name: trimmed } : item)),
    },
    `Renamed to ${trimmed}.`
  );
  focusPrimary();
}

function onRenameTag(id, name) {
  const trimmed = readEntry(name);
  if (!trimmed) return;
  state.editingTagId = null;
  commit(
    {
      ...state.data,
      tags: state.data.tags.map((tag) => (tag.id === id ? { ...tag, name: trimmed } : tag)),
    },
    `Renamed to ${trimmed}.`
  );
  focusPrimary();
}

function cancelEdit() {
  state.editingItemId = null;
  state.editingTagId = null;
  render();
  focusPrimary();
}

function onDeleteItem(id) {
  const item = state.data.items.find((entry) => entry.id === id);
  if (!item) return;
  if (!confirm(`Remove ${item.name}?`)) return;
  state.editingItemId = null;
  commit(
    { ...state.data, items: state.data.items.filter((entry) => entry.id !== id) },
    `Removed ${item.name}.`
  );
  focusPrimary();
}

function onDeleteTag(id) {
  const tag = state.data.tags.find((entry) => entry.id === id);
  if (!tag) return;
  if (!confirm(`Remove ${tag.name}?`)) return;
  state.editingTagId = null;
  commit(
    { ...state.data, tags: state.data.tags.filter((entry) => entry.id !== id) },
    `Removed ${tag.name}.`
  );
  focusPrimary();
}

function importMode() {
  return document.querySelector('input[name="importMode"]:checked')?.value || "replace";
}

function applyImported(parsed, mode) {
  const next = mergeStates(state.data, parsed, mode);
  state.editingItemId = null;
  state.editingTagId = null;
  commit(next, `JSON imported (${mode}).`);
}

function onImportJsonPaste() {
  const raw = $("#json-paste").value.trim();
  if (!raw) return;
  try {
    applyImported(JSON.parse(raw), importMode());
    $("#json-paste").value = "";
  } catch (err) {
    flash(`Could not import JSON: ${err.message}`);
  }
}

function onImportJsonFile(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      applyImported(JSON.parse(String(reader.result)), importMode());
    } catch (err) {
      flash(`Could not import JSON: ${err.message}`);
    }
  };
  reader.onerror = () => flash("Could not read that file.");
  reader.readAsText(file);
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function onExportJson() {
  const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
  downloadBlob(`pages-template-${todayIso()}.json`, blob);
  flash("JSON exported.");
}

async function onCopyJson() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(state.data, null, 2));
    flash("JSON copied.");
  } catch {
    flash("Could not copy. Use Export JSON instead.");
  }
}

async function onCopyShare() {
  const includeData = $("#share-data").checked;
  const includeConfig = $("#share-config").checked;
  const payload = buildSharePayload(state.data, { data: includeData, config: includeConfig });
  if (!payload) {
    flash("Choose data, config, or both to share.");
    return;
  }
  try {
    const packed = await compressToBase64(payload);
    const url = new URL(location.href);
    url.searchParams.set("data", packed);
    url.hash = "";
    const link = url.toString();
    const out = $("#share-url");
    out.value = link;
    out.hidden = false;
    try {
      await navigator.clipboard.writeText(link);
      flash("Share link copied.");
    } catch {
      out.focus();
      out.select();
      flash("Copy failed. The share link is selected.");
    }
  } catch {
    flash("Could not build a share link.");
  }
}

function onReset() {
  if (!confirm("Erase all saved data in this browser?")) return;
  if (location.hash === "#demo") location.hash = "";
  state.editingItemId = null;
  state.editingTagId = null;
  commit(emptyState(), "All data cleared.");
  focusPrimary();
}

function onHashChange() {
  if (location.hash === "#demo") {
    state.editingItemId = null;
    state.editingTagId = null;
    commit(sampleState(), "Demo data loaded.");
  }
  updateDemoButton();
}

function onDemoClick(event) {
  event.preventDefault();
  if (location.hash === "#demo") {
    location.hash = "";
    state.editingItemId = null;
    state.editingTagId = null;
    commit(emptyState(), "Demo cleared.");
    return;
  }
  location.hash = "#demo";
}

function updateDemoButton() {
  const btn = $("#btn-demo");
  if (!btn) return;
  const active = location.hash === "#demo";
  btn.textContent = active ? "Exit demo" : "Demo";
  btn.title = active ? "Clear demo data and leave demo mode" : "Load sample items and tags";
}

function render() {
  updateDemoButton();
  renderNav();
  renderTemplateField();
  renderItems();
  renderTags();
  renderData();
}

function renderNav() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const active = btn.dataset.view === state.view;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  for (const view of VIEWS) {
    const section = $(`#view-${view}`);
    const active = view === state.view;
    section.hidden = !active;
    section.classList.toggle("is-active", active);
  }
}

function renderTokenHelp() {
  const el = $("#template-tokens");
  el.replaceChildren();
  for (const { token, label } of TEMPLATE_TOKENS) {
    const span = document.createElement("span");
    const code = document.createElement("code");
    code.textContent = `\${${token}}`;
    span.append(code, ` ${label}`);
    el.appendChild(span);
  }
}

function renderTemplateField() {
  const input = $("#label-template");
  if (document.activeElement !== input) input.value = state.data.labelTemplate;
  renderTemplateFeedback();
}

function renderTemplateFeedback() {
  const template = state.data.labelTemplate;
  const sample = state.data.items[0] || { name: "Sample", note: "Note" };
  $("#template-preview").textContent = applyTemplate(template, {
    name: sample.name,
    note: sample.note || "",
    index: "1",
    count: String(Math.max(state.data.items.length, 1)),
  });
  const unknown = unknownTokens(template);
  const warn = $("#template-unknown");
  warn.hidden = unknown.length === 0;
  warn.textContent = unknown.length
    ? `Unknown tokens left as-is: ${unknown.map((token) => `\${${token}}`).join(", ")}`
    : "";
}

function renderItems() {
  renderEditableList({
    records: state.data.items,
    listId: "#items-list",
    emptyId: "#items-empty",
    editingId: state.editingItemId,
    label: "Item name",
    detail: (record) => record.note,
    onSave: onRenameItem,
    onStart: (id) => {
      state.editingItemId = id;
      state.editingTagId = null;
      render();
    },
    onRemove: onDeleteItem,
  });
}

function renderTags() {
  renderEditableList({
    records: state.data.tags,
    listId: "#tags-list",
    emptyId: "#tags-empty",
    editingId: state.editingTagId,
    label: "Tag name",
    onSave: onRenameTag,
    onStart: (id) => {
      state.editingTagId = id;
      state.editingItemId = null;
      render();
    },
    onRemove: onDeleteTag,
  });
}

function renderEditableList(config) {
  const list = $(config.listId);
  const empty = $(config.emptyId);
  list.replaceChildren();
  empty.hidden = config.records.length > 0;
  let editor = null;

  for (const record of config.records) {
    const li = document.createElement("li");
    li.className = "row-card";
    const main = document.createElement("div");
    main.className = "row-main";

    if (config.editingId === record.id) {
      const wrap = document.createElement("div");
      wrap.className = "inline-edit";
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 80;
      input.value = record.name;
      input.setAttribute("aria-label", config.label);
      const save = document.createElement("button");
      save.type = "button";
      save.className = "btn btn-primary btn-sm";
      save.textContent = "Save";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "btn btn-ghost btn-sm";
      cancel.textContent = "Cancel";
      const commitName = () => config.onSave(record.id, input.value);
      save.addEventListener("click", commitName);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commitName();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancelEdit();
        }
      });
      cancel.addEventListener("click", cancelEdit);
      wrap.append(input, save, cancel);
      main.appendChild(wrap);
      editor = input;
    } else {
      const title = document.createElement("span");
      title.className = "row-title";
      title.textContent = record.name;
      main.appendChild(title);
      const detail = config.detail?.(record);
      if (detail) {
        const note = document.createElement("span");
        note.className = "row-note";
        note.textContent = detail;
        main.appendChild(note);
      }
    }

    const actions = document.createElement("div");
    actions.className = "row-actions";
    if (config.editingId !== record.id) {
      const rename = document.createElement("button");
      rename.type = "button";
      rename.className = "btn btn-ghost btn-sm";
      rename.textContent = "Rename";
      rename.addEventListener("click", () => config.onStart(record.id));
      actions.appendChild(rename);
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-danger btn-sm";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => config.onRemove(record.id));
    actions.appendChild(remove);
    li.append(main, actions);
    list.appendChild(li);
  }

  if (editor && !list.closest("[hidden]")) {
    editor.focus();
    editor.select();
  }
}

function renderData() {
  const summary = $("#data-summary");
  const items = state.data.items.length;
  const tags = state.data.tags.length;
  summary.textContent = `${items} item${items === 1 ? "" : "s"} · ${tags} tag${tags === 1 ? "" : "s"} · schema v${state.data.version} · saved in this browser`;
}

init();
