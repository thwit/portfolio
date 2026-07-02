// Thin client for the GitHub Contents API. Everything the app needs to
// read/write files lives here so app.js can stay focused on UI/routing.

const Github = (() => {
  const API = "https://api.github.com";

  function getAuth() {
    const raw = localStorage.getItem("p5portfolio.auth");
    return raw ? JSON.parse(raw) : null;
  }

  function setAuth(auth) {
    localStorage.setItem("p5portfolio.auth", JSON.stringify(auth));
  }

  function clearAuth() {
    localStorage.removeItem("p5portfolio.auth");
  }

  // Repo owner/name are derived from the Pages URL itself
  // (<owner>.github.io/<repo>/...) so nothing is hardcoded. Falls back to
  // ?owner=&repo= query params when running somewhere else (e.g. localhost
  // during local testing, where there's no github.io hostname to read).
  function detectRepoFromLocation() {
    const host = location.hostname; // "<owner>.github.io"
    if (host.endsWith(".github.io")) {
      const owner = host.slice(0, -".github.io".length);
      const parts = location.pathname.split("/").filter(Boolean);
      const repo = parts.length > 0 ? parts[0] : null;
      return { owner, repo };
    }
    const params = new URLSearchParams(location.search);
    return { owner: params.get("owner"), repo: params.get("repo") };
  }

  async function request(path, options = {}) {
    const auth = getAuth();
    if (!auth) throw new Error("Not connected");
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${auth.token}`,
        Accept: "application/vnd.github+json",
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) {
      clearAuth();
      throw new Error("Token rejected (401) - please reconnect");
    }
    return res;
  }

  // UTF-8 safe base64 encode/decode (plain atob/btoa mangle non-ASCII text)
  function bytesToBase64(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function base64ToText(base64) {
    const binary = atob(base64.replace(/\n/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function textToBase64(text) {
    return bytesToBase64(new TextEncoder().encode(text));
  }

  async function verifyAndConnect(token) {
    const { owner, repo } = detectRepoFromLocation();
    if (!owner || !repo) {
      throw new Error(
        "Could not detect owner/repo from this URL. On GitHub Pages this is automatic; " +
        "when testing locally, add ?owner=<github-username>&repo=<repo-name> to the address bar."
      );
    }
    const res = await fetch(`${API}/repos/${owner}/${repo}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (!res.ok) {
      throw new Error(`Could not access ${owner}/${repo} with this token (${res.status})`);
    }
    const data = await res.json();
    const auth = { token, owner, repo, branch: data.default_branch };
    setAuth(auth);
    return auth;
  }

  async function listDir(path) {
    const auth = getAuth();
    const res = await request(`/repos/${auth.owner}/${auth.repo}/contents/${path}?ref=${auth.branch}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`Failed to list ${path} (${res.status})`);
    const data = await res.json();
    return Array.isArray(data) ? data : [data];
  }

  // Returns { content, sha } with content decoded as text, or null if missing.
  async function getFile(path) {
    const auth = getAuth();
    const res = await request(`/repos/${auth.owner}/${auth.repo}/contents/${path}?ref=${auth.branch}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to read ${path} (${res.status})`);
    const data = await res.json();
    return { content: base64ToText(data.content), sha: data.sha };
  }

  async function putFile(path, content, sha, message) {
    const auth = getAuth();
    const res = await request(`/repos/${auth.owner}/${auth.repo}/contents/${path}`, {
      method: "PUT",
      body: JSON.stringify({
        message,
        content: textToBase64(content),
        branch: auth.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`Failed to save ${path} (${res.status}): ${body.message || ""}`);
    }
    return res.json();
  }

  async function deleteFile(path, sha, message) {
    const auth = getAuth();
    const res = await request(`/repos/${auth.owner}/${auth.repo}/contents/${path}`, {
      method: "DELETE",
      body: JSON.stringify({ message, sha, branch: auth.branch }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`Failed to delete ${path} (${res.status}): ${body.message || ""}`);
    }
    return res.json();
  }

  return {
    getAuth,
    clearAuth,
    verifyAndConnect,
    listDir,
    getFile,
    putFile,
    deleteFile,
  };
})();
