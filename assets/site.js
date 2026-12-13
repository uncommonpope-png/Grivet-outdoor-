/* Grivet Outdoors — landing motion layer.
   Scroll reveal, sample-counter count-up, sticky-nav active link.
   Everything degrades: no JS = final values visible, nothing hidden. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- scroll reveal ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    revealEls.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 3) * 70 + "ms";
    });
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---- counters (SAMPLE numbers, count up/down on view) ---- */
  function format(n) { return Math.round(n).toLocaleString("en-US"); }
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var from = parseFloat(el.getAttribute("data-count-from"));
    if (isNaN(from)) from = 0;
    if (reduced) { el.textContent = format(target); return; }
    var dur = 1500, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = format(target);
    }
    el.textContent = format(from);
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll("[data-count]");
  if (!("IntersectionObserver" in window)) {
    counters.forEach(runCounter);
  } else {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---- sticky nav active link (in-page anchors) ---- */
  var navLinks = {};
  document.querySelectorAll('nav.menu a[href^="#"]').forEach(function (a) {
    navLinks[a.getAttribute("href").slice(1)] = a;
  });
  var sections = Object.keys(navLinks)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if (sections.length && "IntersectionObserver" in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(navLinks).forEach(function (id) {
            navLinks[id].removeAttribute("aria-current");
          });
          navLinks[entry.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (s) { navIO.observe(s); });
  }
})();

/* ================= 10X LAYER (Task D) ================= */
(function () {
  "use strict";
  /* Single source for NEW count references. Legacy static text is inventoried
     for the integrator; change this + static refs together, never alone. */
  window.GRIVET_SYSTEM_COUNT = 142;
  document.querySelectorAll("[data-syscount]").forEach(function (el) {
    el.textContent = String(window.GRIVET_SYSTEM_COUNT);
  });
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* reading progress */
  var bar = document.createElement("div");
  bar.id = "read-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var ticking = false;
  function progress() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    ticking = false;
  }
  document.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(progress); }
  }, { passive: true });
  progress();

  /* story chapters light up as they pass center-screen */
  var chapters = document.querySelectorAll(".chapter");
  if (chapters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle("active", e.isIntersecting); });
    }, { rootMargin: "-38% 0px -38% 0px" });
    chapters.forEach(function (c) { cio.observe(c); });
  }

  /* ---- live twin-floor canvas teaser (SAMPLE sim, decorative) ---- */
  var canvas = document.getElementById("twin-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var fig = canvas.closest(".twin");
  var scansEl = document.getElementById("ticker-scans");
  var catchEl = document.getElementById("ticker-catches");
  var W = 560, H = 300, raf = null, running = false, t0 = performance.now();
  var scans = 0, catches = 0, lastScan = 0;
  function resize() {
    var r = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(280, r.width) * dpr;
    canvas.height = canvas.width * (H / W);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function hall(x, lit, label, sub, t) {
    ctx.fillStyle = lit ? "rgba(242,177,131,.10)" : "rgba(247,245,240,.05)";
    ctx.strokeStyle = lit ? "rgba(242,177,131,.65)" : "rgba(247,245,240,.25)";
    ctx.lineWidth = 1.5; rr(x, 14, 258, 256, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lit ? "#F2B183" : "#9DB4A8";
    ctx.font = "800 12px system-ui,sans-serif"; ctx.fillText(label, x + 16, 40);
    /* racks */
    for (var rI = 0; rI < 2; rI++) for (var cI = 0; cI < 3; cI++) {
      var bx = x + 22 + rI * 120 + cI * 34, by = 62 + ((rI + cI) % 2) * 34;
      ctx.strokeStyle = lit ? "rgba(242,177,131,.55)" : "rgba(247,245,240,.3)";
      ctx.strokeRect(bx, by, 28, 52);
      ctx.fillStyle = lit ? (cI === 1 ? "#E86A2C" : "#F2B183") : "rgba(242,177,131,.4)";
      ctx.fillRect(bx + 4, by + 6 + ((cI * 13) % 26), 20, 13);
    }
    /* belt + boxes */
    ctx.strokeStyle = lit ? "#F2B183" : "rgba(247,245,240,.4)";
    ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.setLineDash([7, 7]); ctx.lineDashOffset = -t * (lit ? 60 : 18);
    ctx.beginPath(); ctx.moveTo(x + 16, 216); ctx.lineTo(x + 242, 216); ctx.stroke();
    ctx.setLineDash([]);
    for (var i = 0; i < 3; i++) {
      var speed = lit ? 55 : 16;
      var px = x + 18 + ((t * speed + i * 82) % 205);
      ctx.fillStyle = lit ? (i === 1 ? "#F2B183" : "#F7F5F0") : "rgba(247,245,240,.35)";
      rr(px, 195, 30, 18, 3); ctx.fill();
    }
    /* workers */
    for (var wI = 0; wI < 2; wI++) {
      var wx = x + 70 + wI * 120 + Math.sin(t * (lit ? 1.1 : .6) + wI * 2) * 18;
      ctx.fillStyle = lit ? (wI ? "#F2B183" : "#F7F5F0") : "#9DB4A8";
      ctx.beginPath(); ctx.arc(wx, 168, 7, 0, 7); ctx.fill();
      rr(wx - 7, 175, 14, 20, 6); ctx.fill();
    }
    ctx.fillStyle = lit ? "#F2B183" : "#8AA295";
    ctx.font = "700 13px system-ui,sans-serif"; ctx.fillText(sub, x + 16, 252);
  }
  function draw(now) {
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    hall(8, false, "TODAY", "Scans prove a step — then disappear", t);
    hall(294, true, "WITH OUR LAYER", "Every scan → the Scribe", t);
    /* scan pulses + beams to Scribe core (right hall) */
    var pts = [[339, 84], [459, 84], [393, 118]];
    pts.forEach(function (p, i) {
      var ph = ((t * 0.55 + i * 0.33) % 1);
      ctx.strokeStyle = "rgba(232,106,44," + (0.9 * (1 - ph)) + ")";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p[0], p[1], 6 + ph * 20, 0, 7); ctx.stroke();
      ctx.fillStyle = "#E86A2C";
      ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(242,177,131,.55)"; ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(423, 168); ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.fillStyle = "#E86A2C";
    ctx.beginPath(); ctx.arc(423, 172, 15 + Math.sin(t * 3) * 1.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#F2B183"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(423, 172, 22, 0, 7); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "850 12px system-ui,sans-serif";
    ctx.textAlign = "center"; ctx.fillText("S", 423, 177); ctx.textAlign = "left";
    /* SAMPLE ticker: deterministic-ish cadence, labeled sample in markup */
    if (now - lastScan > 420) {
      lastScan = now; scans += 1;
      if (scans % 17 === 0) catches += 1;
      if (scansEl) scansEl.textContent = scans.toLocaleString("en-US");
      if (catchEl) catchEl.textContent = String(catches);
    }
    if (running) raf = requestAnimationFrame(draw);
  }
  function start() { if (!running && !reduced) { running = true; raf = requestAnimationFrame(draw); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
  if (fig) fig.classList.add("canvas-on");
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  if (reduced) { draw(performance.now()); return; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }, { threshold: 0.08 }).observe(canvas);
  } else start();
  document.addEventListener("visibilitychange", function () {
    document.hidden ? stop() : start();
  });
})();
