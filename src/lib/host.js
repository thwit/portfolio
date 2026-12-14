// Loaded by run.html after the sketch. Wraps setup() to seed p5's random()
// and noise(), disables file downloads, and reports when setup has finished.
(function () {
  var S = window.__sketch;
  if (!S) return;
  if (typeof window.p5 === 'undefined') { S.post({ type: 'error', msg: 'Error: p5.js failed to load (offline?)' }); return; }
  var userSetup = window.setup;
  if (typeof userSetup !== 'function' && typeof window.draw !== 'function') {
    S.post({ type: 'error', msg: 'Error: No setup() or draw() found' });
    return;
  }
  var noop = function () {};
  window.setup = function () {
    try { randomSeed(S.seed); noiseSeed(S.seed); } catch (e) {}
    // Sketches that call save()/saveCanvas() would download a file on every run.
    ['save', 'saveCanvas', 'saveGif', 'saveFrames'].forEach(function (n) { try { window[n] = noop; } catch (e) {} });
    var r = typeof userSetup === 'function' ? userSetup.apply(this, arguments) : undefined;
    if (r && typeof r.then === 'function') return r.then(function (x) { S.post({ type: 'ready' }); return x; });
    S.post({ type: 'ready' });
    return r;
  };
})();
