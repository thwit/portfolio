// App: hash router + views. No framework, no build step.

const PROJECTS_DIR = "projects";
const EXCLUDED_DIRS = new Set(["_template", "sketches_processing"]);
const STARTER_SKETCH = `function setup() {
  createCanvas(400, 400);
  background(220);
}

function draw() {
  ellipse(mouseX, mouseY, 50, 50);
}
`;

const root = document.getElementById("app");

function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function titleFromSlug(slug) {
  return slug
    .replace(/^\d+[_-]?/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || slug;
}

function slugify(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "sketch";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function buildSrcdoc(sketchJs, styleCss) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;overflow:hidden;background:#111;}${styleCss || ""}</style>
<script src="https://cdn.jsdelivr.net/npm/p5@2.1.1/lib/p5.js"></script>
</head><body>
<script>
window.onerror = function(msg) {
  document.body.innerHTML = '<pre style="color:#f66;padding:1em;white-space:pre-wrap;">' + msg + '</pre>';
};
<\/script>
<script>${sketchJs}<\/script>
</body></html>`;
}

// ---------- Router ----------

function parseHash() {
  const hash = location.hash.slice(1) || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts.length === 0) return { view: "gallery" };
  if (parts[0] === "view" && parts[1]) return { view: "viewer", slug: decodeURIComponent(parts[1]) };
  if (parts[0] === "edit" && parts[1]) return { view: "editor", slug: decodeURIComponent(parts[1]) };
  if (parts[0] === "new") return { view: "editor", slug: null };
  if (parts[0] === "settings") return { view: "settings" };
  return { view: "gallery" };
}

async function render() {
  const auth = Github.getAuth();
  if (!auth) return renderConnect();

  const route = parseHash();
  try {
    if (route.view === "gallery") return await renderGallery();
    if (route.view === "viewer") return await renderViewer(route.slug);
    if (route.view === "editor") return await renderEditor(route.slug);
    if (route.view === "settings") return renderSettings(auth);
  } catch (err) {
    renderError(err);
  }
}

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", render);

// ---------- Views ----------

function renderConnect() {
  root.innerHTML = "";
  root.appendChild(h(`
    <div class="screen connect-screen">
      <h1>p5.js Portfolio</h1>
      <p>Connect with a GitHub Personal Access Token to browse, run, edit, and
      manage the sketches in this repo, right from this page.</p>
      <ol>
        <li>GitHub &rarr; Settings &rarr; Developer settings &rarr; Fine-grained tokens &rarr; Generate new token</li>
        <li>Limit it to <strong>this repository only</strong></li>
        <li>Grant <strong>Contents: Read and write</strong> permission</li>
        <li>Paste the token below</li>
      </ol>
      <form id="connect-form">
        <input type="password" id="token-input" placeholder="github_pat_..." autocomplete="off" required />
        <button type="submit">Connect</button>
      </form>
      <p class="warn">Note: the token is stored in this browser's local storage, unencrypted.
      Only do this on a device you trust, and use a token scoped to this one repo.</p>
      <p id="connect-error" class="error"></p>
    </div>
  `));
  document.getElementById("connect-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = document.getElementById("token-input").value.trim();
    const errorEl = document.getElementById("connect-error");
    errorEl.textContent = "";
    try {
      await Github.verifyAndConnect(token);
      location.hash = "#/";
      render();
    } catch (err) {
      errorEl.textContent = err.message;
    }
  });
}

async function listProjectSlugs() {
  const entries = await Github.listDir(PROJECTS_DIR);
  const dirs = entries.filter((e) => e.type === "dir" && !EXCLUDED_DIRS.has(e.name));
  const results = [];
  for (const dir of dirs) {
    const files = await Github.listDir(`${PROJECTS_DIR}/${dir.name}`);
    const hasSketch = files.some((f) => f.type === "file" && f.name === "sketch.js");
    const hasThumb = files.some((f) => f.type === "file" && f.name === "thumbnail.jpg");
    if (hasSketch) results.push({ slug: dir.name, hasThumb });
  }
  return results;
}

async function renderGallery() {
  root.innerHTML = `<div class="screen"><p>Loading sketches...</p></div>`;
  const projects = await listProjectSlugs();
  const auth = Github.getAuth();

  root.innerHTML = "";
  const wrap = h(`
    <div class="screen gallery-screen">
      <header class="topbar">
        <h1>p5.js Portfolio</h1>
        <div class="topbar-actions">
          <a href="#/new" class="btn primary">+ New Sketch</a>
          <a href="#/settings" class="btn ghost">${escapeHtml(auth.owner)}/${escapeHtml(auth.repo)}</a>
        </div>
      </header>
      <div class="grid"></div>
    </div>
  `);
  const grid = wrap.querySelector(".grid");
  if (projects.length === 0) {
    grid.appendChild(h(`<p class="empty">No sketches yet. Click "+ New Sketch" to create one.</p>`));
  }
  for (const p of projects) {
    const thumbSrc = p.hasThumb
      ? `https://raw.githubusercontent.com/${auth.owner}/${auth.repo}/${auth.branch}/${PROJECTS_DIR}/${encodeURIComponent(p.slug)}/thumbnail.jpg`
      : null;
    const card = h(`
      <div class="card">
        <div class="card-thumb">${thumbSrc ? `<img src="${thumbSrc}" alt="" loading="lazy" />` : `<div class="placeholder"></div>`}</div>
        <div class="card-body">
          <h3>${escapeHtml(titleFromSlug(p.slug))}</h3>
          <div class="card-actions">
            <a href="#/view/${encodeURIComponent(p.slug)}" class="btn">View</a>
            <a href="#/edit/${encodeURIComponent(p.slug)}" class="btn">Edit</a>
            <button type="button" class="btn danger" data-delete="${escapeHtml(p.slug)}">Delete</button>
          </div>
        </div>
      </div>
    `);
    grid.appendChild(card);
  }
  root.appendChild(wrap);

  grid.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteProject(btn.getAttribute("data-delete")));
  });
}

async function deleteProject(slug) {
  if (!confirm(`Delete "${titleFromSlug(slug)}"? This removes all its files from the repo.`)) return;
  try {
    const files = await Github.listDir(`${PROJECTS_DIR}/${slug}`);
    for (const f of files) {
      if (f.type === "file") {
        await Github.deleteFile(f.path, f.sha, `Delete ${slug}/${f.name}`);
      }
    }
    render();
  } catch (err) {
    renderError(err);
  }
}

async function renderViewer(slug) {
  root.innerHTML = `<div class="screen"><p>Loading...</p></div>`;
  const [sketch, style] = await Promise.all([
    Github.getFile(`${PROJECTS_DIR}/${slug}/sketch.js`),
    Github.getFile(`${PROJECTS_DIR}/${slug}/style.css`),
  ]);
  if (!sketch) {
    renderError(new Error(`sketch.js not found for "${slug}"`));
    return;
  }
  root.innerHTML = "";
  root.appendChild(h(`
    <div class="screen viewer-screen">
      <header class="topbar">
        <a href="#/" class="btn ghost">&larr; Back</a>
        <h1>${escapeHtml(titleFromSlug(slug))}</h1>
        <a href="#/edit/${encodeURIComponent(slug)}" class="btn primary">Edit</a>
      </header>
      <iframe class="viewer-frame" sandbox="allow-scripts" srcdoc="${escapeHtml(buildSrcdoc(sketch.content, style ? style.content : ""))}"></iframe>
    </div>
  `));
}

async function renderEditor(slug) {
  const isNew = !slug;
  root.innerHTML = `<div class="screen"><p>Loading...</p></div>`;

  let code = STARTER_SKETCH;
  let sha = null;
  if (!isNew) {
    const sketch = await Github.getFile(`${PROJECTS_DIR}/${slug}/sketch.js`);
    if (!sketch) {
      renderError(new Error(`sketch.js not found for "${slug}"`));
      return;
    }
    code = sketch.content;
    sha = sketch.sha;
  }

  root.innerHTML = "";
  root.appendChild(h(`
    <div class="screen editor-screen">
      <header class="topbar">
        <a href="#/" class="btn ghost">&larr; Back</a>
        <h1>${isNew ? "New Sketch" : escapeHtml(titleFromSlug(slug))}</h1>
        <div class="topbar-actions">
          <button type="button" class="btn" id="run-btn">Run</button>
          <button type="button" class="btn primary" id="save-btn">Save</button>
          ${!isNew ? `<button type="button" class="btn danger" id="delete-btn">Delete</button>` : ""}
        </div>
      </header>
      <p id="editor-status" class="status"></p>
      <div class="editor-split">
        <div id="code-editor" class="code-editor"></div>
        <iframe id="preview-frame" class="preview-frame" sandbox="allow-scripts"></iframe>
      </div>
    </div>
  `));

  const cm = CodeMirror(document.getElementById("code-editor"), {
    value: code,
    mode: "javascript",
    lineNumbers: true,
    theme: "default",
    tabSize: 2,
  });

  const preview = document.getElementById("preview-frame");
  function runPreview() {
    preview.srcdoc = buildSrcdoc(cm.getValue(), "");
  }
  runPreview();
  document.getElementById("run-btn").addEventListener("click", runPreview);

  const statusEl = document.getElementById("editor-status");

  document.getElementById("save-btn").addEventListener("click", async () => {
    statusEl.textContent = "Saving...";
    try {
      let targetSlug = slug;
      if (isNew) {
        const name = prompt("Sketch name:");
        if (!name) {
          statusEl.textContent = "";
          return;
        }
        targetSlug = await uniqueSlug(slugify(name));
      }
      const result = await Github.putFile(
        `${PROJECTS_DIR}/${targetSlug}/sketch.js`,
        cm.getValue(),
        sha,
        `${isNew ? "Create" : "Update"} ${targetSlug}/sketch.js`
      );
      sha = result.content.sha;
      statusEl.textContent = "Saved.";
      if (isNew) {
        location.hash = `#/edit/${encodeURIComponent(targetSlug)}`;
      }
    } catch (err) {
      statusEl.textContent = "";
      renderError(err);
    }
  });

  if (!isNew) {
    document.getElementById("delete-btn").addEventListener("click", () => deleteProject(slug));
  }
}

async function uniqueSlug(base) {
  const existing = new Set((await listProjectSlugs()).map((p) => p.slug));
  if (!existing.has(base)) return base;
  let i = 2;
  while (existing.has(`${base}_${i}`)) i++;
  return `${base}_${i}`;
}

function renderSettings(auth) {
  root.innerHTML = "";
  root.appendChild(h(`
    <div class="screen settings-screen">
      <header class="topbar">
        <a href="#/" class="btn ghost">&larr; Back</a>
        <h1>Settings</h1>
      </header>
      <p>Connected to <strong>${escapeHtml(auth.owner)}/${escapeHtml(auth.repo)}</strong> (branch: ${escapeHtml(auth.branch)})</p>
      <button type="button" class="btn danger" id="signout-btn">Sign out</button>
    </div>
  `));
  document.getElementById("signout-btn").addEventListener("click", () => {
    Github.clearAuth();
    location.hash = "#/";
    render();
  });
}

function renderError(err) {
  console.error(err);
  const el = h(`<div class="screen"><p class="error">${escapeHtml(err.message || String(err))}</p><a href="#/" class="btn">Back to gallery</a></div>`);
  root.innerHTML = "";
  root.appendChild(el);
}
