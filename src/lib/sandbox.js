// Runs a sketch in an iframe for the Studio, on a loopback IP (127.0.0.x) while the
// Studio itself is on "localhost". Being cross-site, the browser gives the sketch its own
// process, so an infinite loop can't freeze the Studio. The page inside sends a heartbeat:
// quiet for `busyMs` -> reported as busy; quiet for `hangMs` -> the iframe is thrown away.
//
// The browser would put the next run into the same (still stuck) process, so after
// discarding a stuck frame we move on to the next IP, which is a new site.
// scripts/studio.js listens on 127.0.0.1-127.0.0.9.
import { runUrl } from './works.js';

const port = location.port ? ':' + location.port : '';
const HOSTS = location.hostname === 'localhost'
  ? Array.from({ length: 9 }, (_, i) => `127.0.0.${i + 1}`)
  : ['localhost'];

export class Sandbox {
  constructor(host, { busyMs = 5000, hangMs = 60000 } = {}) {
    this.host = host;
    this.busyMs = busyMs;
    this.hangMs = hangMs;
    this.busy = null;
    this.hostIndex = 0;
    this.origin = '';
    this.frame = null;
    this.req = 0;
    this.pending = new Map();
    this.onError = null;  // (message) => void
    this.onReady = null;  // () => void, after setup() finished
    this.onBusy = null;   // (seconds | null) => void, while the sketch isn't responding
    window.addEventListener('message', e => this.message(e));
    // Background tabs throttle timers, so don't judge heartbeats while hidden.
    document.addEventListener('visibilitychange', () => { this.beat = performance.now(); });
    setInterval(() => this.check(), 500);
  }

  load(work, v = '') {
    this.stop();
    const f = document.createElement('iframe');
    f.title = 'Sketch preview';
    this.origin = `${location.protocol}//${HOSTS[this.hostIndex % HOSTS.length]}${port}`;
    f.src = runUrl(this.origin + '/', work, 'studio', v);
    this.frame = f;
    this.beat = performance.now();
    this.host.append(f);
  }

  stop() {
    if (this.frame) {
      if (this.busy) this.hostIndex++; // its process is stuck; don't reuse that site
      this.frame.remove();
      this.frame = null;
    }
    this.setBusy(null);
    for (const resolve of this.pending.values()) resolve(null);
    this.pending.clear();
  }

  check() {
    if (!this.frame || document.hidden) return;
    const quiet = performance.now() - this.beat;
    if (quiet > this.hangMs) {
      this.stop();
      this.onError?.(`TimeoutError: Sketch stopped responding for ${this.hangMs / 1000}s (infinite loop?)`);
    } else if (quiet > this.busyMs) this.setBusy(Math.round(quiet / 1000));
  }

  setBusy(s) {
    if (s === this.busy) return;
    this.busy = s;
    this.onBusy?.(s);
  }

  message(e) {
    if (!this.frame || e.source !== this.frame.contentWindow || e.origin !== this.origin) return;
    this.beat = performance.now();
    this.setBusy(null);
    const d = e.data || {};
    if (d.type === 'error') this.onError?.(String(d.msg));
    else if (d.type === 'ready') this.onReady?.();
    else if (d.type === 'capture') {
      const resolve = this.pending.get(d.req);
      if (resolve) { this.pending.delete(d.req); resolve(d.url || null); }
    }
  }

  // Resolves to a PNG data URL of the sketch's canvas, or null.
  capture() {
    if (!this.frame) return Promise.resolve(null);
    const req = ++this.req;
    return new Promise(resolve => {
      this.pending.set(req, resolve);
      this.frame.contentWindow.postMessage({ type: 'capture', req }, this.origin);
      setTimeout(() => { if (this.pending.delete(req)) resolve(null); }, 3000);
    });
  }
}
