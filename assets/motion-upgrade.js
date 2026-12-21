/* ==========================================================================
   The Elevate Framework — Motion upgrade (motion upgrade)
   Vanilla JS, no libraries, no paid assets. Techniques reused from the
   Physio v1 motion build: IntersectionObserver reveals with a scroll sweep
   failsafe, scrubbed scroll progress, canvas pause when off-screen.
   Respects prefers-reduced-motion and the footer "Motion" switch.
   ========================================================================== */
window.__mxUpgrade = true;

(function () {
  "use strict";

  var root = document.documentElement;
  var mqReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var params = new URLSearchParams(location.search);
  var settled = params.get("settled") === "1" || params.has("jump");

  function motionOff() {
    return settled || (mqReduce && mqReduce.matches) || root.classList.contains("reduced-motion") || params.get("motion") === "off";
  }

  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMobile = function () { return window.innerWidth < 760; };

  // ---------------------------------------------------------------- helpers
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // Stagger siblings that share a parent
  function stagger(list, step, max) {
    var groups = new Map();
    list.forEach(function (el) {
      var p = el.parentElement;
      if (!groups.has(p)) groups.set(p, 0);
      var i = groups.get(p);
      el.style.setProperty("--mx-d", Math.min(i * step, max || 0.6).toFixed(2) + "s");
      groups.set(p, i + 1);
    });
  }

  // Split a heading into visual lines (keeps the text and inline <em> intact)
  function splitLines(h) {
    if (h.classList.contains("mx-lines")) return;
    var words = [];
    (function walk(node, wrappers) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { words.push({ space: true }); return; }
            var s = document.createElement("span");
            s.className = "mw";
            s.textContent = part;
            wrappers.forEach(function (tag) {
              var w = document.createElement(tag.name);
              Array.prototype.forEach.call(tag.attrs, function (a) { w.setAttribute(a.name, a.value); });
              w.appendChild(s); s = w;
            });
            words.push({ el: s });
          });
        } else if (n.nodeType === 1) {
          walk(n, wrappers.concat([{ name: n.tagName.toLowerCase(), attrs: n.attributes }]));
        }
      });
    })(h, []);
    var frag = document.createDocumentFragment();
    words.forEach(function (w) { frag.appendChild(w.space ? document.createTextNode(" ") : w.el); });
    h.textContent = "";
    h.appendChild(frag);

    // group words by their top offset
    var lines = [], lastTop = null;
    $all(".mw", h).forEach(function (w) {
      var top = w.offsetTop;
      if (lastTop === null || Math.abs(top - lastTop) > 4) { lines.push([]); lastTop = top; }
      var outer = w; while (outer.parentElement !== h) outer = outer.parentElement;
      lines[lines.length - 1].push(outer);
    });
    lines.forEach(function (line, i) {
      var ml = document.createElement("span"); ml.className = "ml";
      var inner = document.createElement("span"); inner.className = "ml-in";
      inner.style.setProperty("--mx-i", i);
      line.forEach(function (node, j) {
        if (j) inner.appendChild(document.createTextNode(" "));
        inner.appendChild(node);
      });
      ml.appendChild(inner);
      h.appendChild(ml);
      h.appendChild(document.createTextNode(" "));
    });
    h.classList.add("mx-lines");
  }

  // ---------------------------------------------------------------- setup
  var reveals = [];

  function prepare() {
    // Hero title lines -> masked inner spans
    $all(".hero-title .title-line").forEach(function (line, i) {
      var inner = document.createElement("span");
      inner.className = "tl-inner";
      inner.style.setProperty("--mx-d", (0.12 + i * 0.11).toFixed(2) + "s");
      while (line.firstChild) inner.appendChild(line.firstChild);
      line.appendChild(inner);
    });
    $all(".hero-panel .tier-tag").forEach(function (t, i) { t.style.setProperty("--mx-d", (0.75 + i * 0.06).toFixed(2) + "s"); });
    var bc = document.querySelector(".hero-panel .bridge-core"); if (bc) bc.style.setProperty("--mx-d", "1.15s");
    var bcap = document.querySelector(".hero-panel .bridge-caption"); if (bcap) bcap.style.setProperty("--mx-d", "1.3s");

    // Section headings: line masks
    $all(".section-title, .contact-title").forEach(function (h) { splitLines(h); reveals.push(h); });

    // Eyebrows, leads
    $all(".section .eyebrow, .section .section-lead, .contact-lead, .contact-email-row").forEach(function (el) {
      el.classList.add("mx-reveal"); reveals.push(el);
    });

    // Cards
    $all(".bento-card, .creator-card, .process-step, .manifesto-card, .signal-stage, .contact-panel").forEach(function (el) {
      el.classList.add("mx-card"); reveals.push(el);
      if (finePointer && el.matches(".bento-card, .creator-card, .manifesto-card")) el.classList.add("mx-tilt");
    });

    // Service rows
    $all(".capability-row").forEach(function (el, i) {
      el.classList.add("mx-row");
      el.style.setProperty("--mx-d", (i * 0.08).toFixed(2) + "s");
      reveals.push(el);
    });

    var fl = document.querySelector(".footer-logo");
    if (fl) { fl.classList.add("mx-reveal"); reveals.push(fl); }

    stagger(reveals.filter(function (el) { return el.classList.contains("mx-card"); }), 0.09, 0.45);
  }

  // ---------------------------------------------------------------- reveals
  var pending = [];
  var io = null;

  function show(el) { el.classList.add("mx-in"); }
  function showAll() { reveals.forEach(show); pending = []; }

  function sweep() {
    if (!pending.length) return;
    var vh = window.innerHeight;
    pending = pending.filter(function (el) {
      if (el.classList.contains("mx-in")) return false;
      if (el.getBoundingClientRect().top < vh * 0.94) { show(el); return false; }
      return true;
    });
  }

  function startReveals() {
    pending = reveals.slice();
    if (!("IntersectionObserver" in window)) { showAll(); return; }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    // Anything already above the fold on load shows straight away
    setTimeout(sweep, 60);
  }

  // ---------------------------------------------------------------- parallax + scrub
  var hero = document.querySelector(".hero");
  var heroCanvas = document.querySelector(".hero-canvas");
  var heroGrid = document.querySelector(".hero-grid-overlay");
  var heroCopy = document.querySelector(".hero-copy");
  var heroPanel = document.querySelector(".hero-panel");
  var ghosts = $all(".manifesto-ghost");
  var track = document.getElementById("kinetic-track");
  var trackFill = document.getElementById("process-track-fill");
  var steps = $all(".process-step");

  [heroCanvas, heroGrid, heroCopy, heroPanel].forEach(function (el) { if (el) el.classList.add("mx-parallax"); });
  ghosts.forEach(function (g) { g.classList.add("mx-parallax"); });

  var lastY = window.scrollY, vel = 0, drift = 0, halfWidth = 0, rafId = null, running = false;
  var trackBase = 0;

  function measureTrack() {
    if (!track) return;
    halfWidth = track.scrollWidth / 2;
  }

  function frame() {
    rafId = null;
    var y = window.scrollY || 0;
    var vh = window.innerHeight;
    var dy = y - lastY; lastY = y;
    vel += (dy - vel) * 0.12;

    if (hero) {
      var hh = hero.offsetHeight || vh;
      var p = clamp(y / hh, 0, 1);
      var k = isMobile() ? 0.5 : 1;
      if (heroCanvas) heroCanvas.style.setProperty("--mx-py", (p * 90 * k).toFixed(1) + "px");
      if (heroGrid) heroGrid.style.setProperty("--mx-py", (p * 50 * k).toFixed(1) + "px");
      if (heroCopy) {
        heroCopy.style.setProperty("--mx-py", (-p * 70 * k).toFixed(1) + "px");
        heroCopy.style.setProperty("--mx-fade", (1 - p * 0.85).toFixed(3));
      }
      if (heroPanel && root.classList.contains("mx-hero-in")) {
        heroPanel.style.setProperty("--mx-py", (-p * 130 * k).toFixed(1) + "px");
      }
    }

    // Ghost numerals drift gently
    ghosts.forEach(function (g) {
      var r = g.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh; // -1 .. 1
      g.style.setProperty("--mx-py", (-c * 46).toFixed(1) + "px");
    });

    // Kinetic strip: base drift + scroll push, slight skew with speed
    if (track && halfWidth > 0) {
      drift -= 0.55 + clamp(Math.abs(vel) * 0.25, 0, 5);
      drift += clamp(vel, -40, 40) * -0.15;
      var x = ((drift % halfWidth) - halfWidth) % halfWidth;
      var skew = clamp(vel * 0.06, -4, 4);
      track.style.animation = "none";
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
    }

    // Process rail fill follows scroll (replaces the older GSAP scrub)
    if (trackFill) {
      var wrap = trackFill.closest(".process-rail-wrap") || trackFill.parentElement;
      var wr = wrap.getBoundingClientRect();
      var fp = clamp((vh * 0.8 - wr.top) / Math.max(1, wr.height + vh * 0.25), 0, 1);
      if (window.innerWidth <= 760) fp = 1;
      trackFill.style.transformOrigin = "left center";
      trackFill.style.transform = "scaleX(" + fp.toFixed(4) + ")";
    }

    // Process steps light up with the rail fill
    if (trackFill && steps.length) {
      var m = new DOMMatrixReadOnly(getComputedStyle(trackFill).transform);
      var prog = m.a; // scaleX
      steps.forEach(function (s, i) {
        s.classList.toggle("mx-lit", prog >= (i + 0.5) / steps.length - 0.02);
      });
    }

    sweep();
    vel *= 0.9;

    if (running) rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function clearMotionStyles() {
    [heroCanvas, heroGrid, heroCopy, heroPanel].concat(ghosts).forEach(function (el) {
      if (!el) return;
      el.style.removeProperty("--mx-py"); el.style.removeProperty("--mx-fade");
    });
    if (track) { track.style.transform = ""; track.style.animation = ""; }
    if (trackFill) { trackFill.style.transform = ""; }
    steps.forEach(function (s) { s.classList.remove("mx-lit"); });
  }

  // ---------------------------------------------------------------- hero entrance
  function heroIn() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.add("mx-hero-in"); });
    });
  }

  // ---------------------------------------------------------------- hover tilt (3D micro-interaction)
  function setupTilt() {
    if (!finePointer) return;
    $all(".mx-tilt").forEach(function (card) {
      var raf = 0, tx = 0, ty = 0;
      card.addEventListener("pointerenter", function () {
        if (motionOff()) return;
        card.classList.add("mx-hovering");
      });
      card.addEventListener("pointermove", function (e) {
        if (motionOff() || !root.classList.contains("mx-on")) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tx = (px - 0.5) * 2; ty = (py - 0.5) * 2;
        card.style.setProperty("--mx-sx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--mx-sy", (py * 100).toFixed(1) + "%");
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          card.style.transform = "perspective(900px) rotateX(" + (-ty * 3.2).toFixed(2) + "deg) rotateY(" + (tx * 3.6).toFixed(2) + "deg) translate3d(0,-4px,0)";
        });
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("mx-hovering");
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        card.style.transition = "transform 0.6s cubic-bezier(0.16,1,0.3,1), border-color 0.35s ease, box-shadow 0.45s ease";
        card.style.transform = "";
        setTimeout(function () { card.style.transition = ""; }, 650);
      });
    });
  }

  // ---------------------------------------------------------------- boot
  function enable() {
    root.classList.add("mx-on");
    startReveals();
    heroIn();
    measureTrack();
    startLoop();
  }

  function disable() {
    root.classList.remove("mx-on", "mx-hero-in");
    showAll();
    stopLoop();
    clearMotionStyles();
  }

  function boot() {
    prepare();
    setupTilt();
    if (motionOff()) { disable(); }
    else { enable(); }

    // Follow the footer Motion switch and OS setting
    var toggle = document.getElementById("motion-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        setTimeout(function () { if (motionOff()) disable(); else enable(); }, 0);
      });
    }
    if (mqReduce && mqReduce.addEventListener) {
      mqReduce.addEventListener("change", function () { if (motionOff()) disable(); else enable(); });
    }

    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        measureTrack();
        $all(".mx-lines").forEach(function (h) {
          // re-split on width change so line masks match the new wrapping
          var plain = h.textContent.replace(/\s+/g, " ").trim();
        });
      }, 150);
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop(); else if (!motionOff()) startLoop();
    });

    // Fonts can change line breaks; split happens after fonts are ready where possible
    window.__mxReady = true;
  }

  function ready(fn) {
    if (document.fonts && document.fonts.ready) {
      var done = false;
      document.fonts.ready.then(function () { if (!done) { done = true; fn(); } });
      setTimeout(function () { if (!done) { done = true; fn(); } }, 1200);
    } else if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else { fn(); }
  }
  ready(boot);
})();
