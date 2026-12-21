/* ==========================================================================
   The Elevate Framework — v2 Motion & Interaction Engine
   - Interactive 3D-projected kinetic ring canvas (zero WebGL crashes, 60fps)
   - Lenis smooth scroll synced to GSAP ScrollTrigger
   - Scroll-linked creator signal architecture, process rail & micro-interactions
   - Always visible fallback if JS or CDN scripts fail
   ========================================================================== */

(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const settledMode = params.get("settled") === "1" || params.has("jump");
  const systemReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let motionEnabled = !systemReduced && params.get("motion") !== "off";

  if (!motionEnabled) {
    document.documentElement.classList.add("reduced-motion");
  }

  // --------------------------------------------------------------------------
  // 1. Header Scroll State & Top Scroll Progress Bar
  // --------------------------------------------------------------------------
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress-bar");

  function updateScrollChrome() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }
    if (progressBar) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
  }
  window.addEventListener("scroll", updateScrollChrome, { passive: true });
  updateScrollChrome();

  // --------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      setDrawerOpen(!mobileDrawer.classList.contains("is-open"));
    });
    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setDrawerOpen(false); });
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. Copy Email Micro-Interaction
  // --------------------------------------------------------------------------
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const email = copyBtn.getAttribute("data-email") || "alim.miah@theelevateframework.com";
      const label = copyBtn.querySelector(".copy-label");
      const markCopied = function () {
        copyBtn.classList.add("is-copied");
        if (label) label.textContent = "Copied";
        setTimeout(function () {
          copyBtn.classList.remove("is-copied");
          if (label) label.textContent = "Copy";
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(markCopied);
      } else {
        markCopied();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Desktop Pointer Glow, Card Spotlights & Magnetic Buttons
  // --------------------------------------------------------------------------
  const hasFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const cursorGlow = document.getElementById("cursor-glow");

  if (hasFinePointer) {
    let targetX = -999, targetY = -999, curX = -999, curY = -999;

    window.addEventListener("pointermove", function (e) {
      if (!motionEnabled) return;
      document.body.classList.add("has-pointer");
      targetX = e.clientX - 260;
      targetY = e.clientY - 260;
    }, { passive: true });

    function tickGlow() {
      if (motionEnabled && cursorGlow && targetX > -900) {
        curX += (targetX - curX) * 0.12;
        curY += (targetY - curY) * 0.12;
        cursorGlow.style.transform = "translate3d(" + curX.toFixed(1) + "px, " + curY.toFixed(1) + "px, 0)";
      }
      requestAnimationFrame(tickGlow);
    }
    requestAnimationFrame(tickGlow);

    // Card radial spotlights
    document.querySelectorAll("[data-spotlight]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top) + "px");
      });
    });

    // Subtle magnetic pull on primary CTAs
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        if (!motionEnabled) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Hero 3D-Projected Kinetic Ring & Orbital Bridge Canvas
  // --------------------------------------------------------------------------
  const heroCanvas = document.getElementById("hero-canvas");
  let heroAnimId = null;

  if (heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    let pointerX = 0, pointerY = 0;
    let smoothPX = 0, smoothPY = 0;
    let t = 0.85; // Start at an attractive sculptural angle

    // Precompute 3 interlocking 3D rings + orbital nodes
    const rings = [
      { radius: 258, segments: 96, tiltX: 0.92, tiltY: 0.25, speed: 0.16, color: "rgba(255,255,255,0.22)", width: 1.25 },
      { radius: 202, segments: 84, tiltX: -0.68, tiltY: 0.72, speed: -0.22, color: "rgba(0,200,227,0.58)", width: 1.6 },
      { radius: 326, segments: 112, tiltX: 1.24, tiltY: -0.45, speed: 0.09, color: "rgba(59,98,255,0.34)", width: 1.15 }
    ];

    const nodes = [];
    for (let i = 0; i < 16; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      nodes.push({
        r: 175 + (i % 3) * 58,
        phi: phi,
        theta: theta,
        speed: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.04),
        isAccent: i % 4 === 0
      });
    }

    function resizeCanvas() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(320, rect.width);
      h = Math.max(480, rect.height);
      heroCanvas.width = Math.floor(w * dpr);
      heroCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    window.addEventListener("pointermove", function (e) {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function rotate3D(x, y, z, rx, ry) {
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;
      return { x: x2, y: y1, z: z2 };
    }

    function drawHeroFrame() {
      ctx.clearRect(0, 0, w, h);

      const isMobile = w < 760;
      const scale = isMobile ? Math.min(w / 540, 0.72) : Math.min(w / 1380, 1.08);
      const cx = isMobile ? w * 0.5 : w * 0.54;
      const cy = isMobile ? h * 0.28 : h * 0.5;
      const scrollProgress = Math.min(1, (window.scrollY || 0) / Math.max(500, h));

      smoothPX += (pointerX - smoothPX) * 0.05;
      smoothPY += (pointerY - smoothPY) * 0.05;

      const camRx = 0.28 + smoothPY * 0.22 + scrollProgress * 0.55;
      const camRy = t * 0.22 + smoothPX * 0.32 + scrollProgress * 0.8;
      const fov = 760;

      // Soft architectural core glow
      const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 290 * scale);
      coreGrad.addColorStop(0, "rgba(0, 200, 227, 0.14)");
      coreGrad.addColorStop(0.45, "rgba(0, 200, 227, 0.03)");
      coreGrad.addColorStop(1, "rgba(11, 13, 15, 0)");
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, w, h);

      // Draw 3D orbital rings
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const ring = rings[rIdx];
        ctx.beginPath();
        for (let i = 0; i <= ring.segments; i++) {
          const a = (i / ring.segments) * Math.PI * 2 + t * ring.speed;
          const lx = Math.cos(a) * ring.radius * scale;
          const ly = Math.sin(a) * ring.radius * scale;
          const p1 = rotate3D(lx, ly, 0, ring.tiltX, ring.tiltY);
          const p2 = rotate3D(p1.x, p1.y, p1.z, camRx, camRy);
          const persp = fov / (fov + p2.z + 180);
          const sx = cx + p2.x * persp;
          const sy = cy + p2.y * persp;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        ctx.stroke();
      }

      // Project orbital nodes & draw subtle tension chords between nearby nodes
      const projected = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const th = n.theta + t * n.speed;
        const r = n.r * scale;
        const x = r * Math.sin(n.phi) * Math.cos(th);
        const y = r * Math.cos(n.phi);
        const z = r * Math.sin(n.phi) * Math.sin(th);
        const p = rotate3D(x, y, z, camRx, camRy);
        const persp = fov / (fov + p.z + 180);
        projected.push({
          sx: cx + p.x * persp,
          sy: cy + p.y * persp,
          z: p.z,
          persp: persp,
          isAccent: n.isAccent
        });
      }

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 145 * scale) {
            const alpha = (1 - dist / (145 * scale)) * 0.14;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = (a.isAccent || b.isAccent)
              ? "rgba(0, 200, 227, " + (alpha * 1.4).toFixed(3) + ")"
              : "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const alpha = Math.max(0.18, Math.min(0.95, 0.55 - p.z / 520));
        const rad = (p.isAccent ? 3.2 : 2.0) * p.persp;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = p.isAccent
          ? "rgba(0, 200, 227, " + alpha.toFixed(2) + ")"
          : "rgba(245, 244, 240, " + (alpha * 0.78).toFixed(2) + ")";
        ctx.fill();
      }
    }

    function loopHero() {
      drawHeroFrame();
      if (motionEnabled) {
        t += 0.008;
        heroAnimId = requestAnimationFrame(loopHero);
      } else {
        heroAnimId = null;
      }
    }

    loopHero();

    // Re-draw static frame on resize when motion is paused
    window.addEventListener("resize", function () {
      if (!motionEnabled) drawHeroFrame();
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 6. Scroll-Linked Creator Signal Architecture
  // --------------------------------------------------------------------------
  const creatorCards = Array.from(document.querySelectorAll("[data-creator-step]"));
  const signalLine = document.getElementById("signal-progress-line");
  const signalNodes = Array.from(document.querySelectorAll("[data-signal-node]"));
  const activeNumEl = document.getElementById("creator-active-num");
  const activeLabelEl = document.getElementById("creator-active-label");

  function setActiveCreator(idx) {
    const safeIdx = Math.max(0, Math.min(creatorCards.length - 1, idx));
    creatorCards.forEach(function (card, i) {
      card.classList.toggle("is-active", i === safeIdx);
    });
    if (activeNumEl) {
      activeNumEl.textContent = "0" + (safeIdx + 1) + " / 0" + creatorCards.length;
    }
    if (activeLabelEl && creatorCards[safeIdx]) {
      activeLabelEl.textContent = creatorCards[safeIdx].getAttribute("data-creator-label") || "";
    }
    if (signalLine) {
      // 308px total line length across 4 nodes (offsets: 308, 205, 102, 0 -> show progress to active node)
      const offsets = [260, 180, 90, 0];
      signalLine.style.strokeDashoffset = String(offsets[safeIdx] !== undefined ? offsets[safeIdx] : 0);
    }
    signalNodes.forEach(function (node, i) {
      const circles = node.querySelectorAll("circle");
      if (circles[0]) {
        circles[0].setAttribute("stroke", i <= safeIdx ? "#00C8E3" : "rgba(255,255,255,0.22)");
        circles[0].setAttribute("stroke-width", i === safeIdx ? "2.2" : "1.5");
      }
      if (circles[1]) {
        circles[1].setAttribute("fill", i <= safeIdx ? "#F5F5F2" : "#C7CDD3");
      }
    });
  }

  if (creatorCards.length && "IntersectionObserver" in window) {
    const creatorObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const step = parseInt(entry.target.getAttribute("data-creator-step") || "0", 10);
          setActiveCreator(step);
        }
      });
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 });

    creatorCards.forEach(function (card) { creatorObserver.observe(card); });
  }

  // Active nav link indicator
  const navSections = ["brands", "creators", "services", "process"];
  const navLinks = new Map();
  navSections.forEach(function (id) {
    const a = document.querySelector('.nav-links a[href="#' + id + '"]');
    if (a) navLinks.set(id, a);
  });
  if ("IntersectionObserver" in window) {
    const navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link, id) {
            link.classList.toggle("is-current", id === entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    navSections.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) navObs.observe(el);
    });
  }

  // --------------------------------------------------------------------------
  // 7. Lenis Smooth Scroll + GSAP ScrollTrigger Choreography
  // --------------------------------------------------------------------------
  let lenisInstance = null;

  function initMotionStack() {
    if (!motionEnabled || settledMode) return;

    // Motion upgrade: Lenis smooth scroll still runs; the upgrade script owns the reveals

    // Lenis smooth scroll
    if (typeof window.Lenis === "function") {
      lenisInstance = new window.Lenis({
        duration: 1.15,
        easing: function (x) { return Math.min(1, 1.001 - Math.pow(2, -10 * x)); },
        smoothWheel: true,
        touchMultiplier: 1.4
      });

      function raf(time) {
        if (lenisInstance) lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);

      // Anchor smooth scroll integration
      document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener("click", function (e) {
          const href = anchor.getAttribute("href");
          if (!href || href === "#") return;
          const target = document.querySelector(href);
          if (target && lenisInstance) {
            e.preventDefault();
            lenisInstance.scrollTo(target, { offset: -76 });
          }
        });
      });
    }

    // GSAP + ScrollTrigger
    if (window.gsap && window.ScrollTrigger && !window.__mxUpgrade) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      if (lenisInstance) {
        lenisInstance.on("scroll", ScrollTrigger.update);
      }

      // Hero choreographed entrance (subtle y + scale, never leaves invisible on failure)
      gsap.from("[data-hero-in]", {
        y: 26,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity"
      });

      // Bento cards scroll reveal
      gsap.from(".bento-card", {
        y: 34,
        opacity: 0.45,
        duration: 0.55,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".bento-grid",
          start: "top 88%",
          once: true,
          fastScrollEnd: true
        }
      });

      // Capability rows sweep in
      gsap.from(".capability-row", {
        y: 24,
        opacity: 0.45,
        duration: 0.52,
        stagger: 0.045,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".capability-ledger",
          start: "top 88%",
          once: true,
          fastScrollEnd: true
        }
      });

      // Process rail progress line draw + step stagger
      const trackFill = document.getElementById("process-track-fill");
      if (trackFill) {
        gsap.fromTo(trackFill,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".process-rail-wrap",
              start: "top 80%",
              end: "bottom 55%",
              scrub: 0.6
            }
          }
        );
      }

      gsap.from(".process-step", {
        y: 28,
        opacity: 0.45,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".process-grid",
          start: "top 88%",
          once: true,
          fastScrollEnd: true
        }
      });

      // Manifesto cards
      gsap.from(".manifesto-card", {
        y: 28,
        opacity: 0.45,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".manifesto-grid",
          start: "top 88%",
          once: true,
          fastScrollEnd: true
        }
      });
    }
  }

  // Dev contract: ?jump=<y> lands pre-scrolled and settled
  if (params.has("jump")) {
    const jy = parseInt(params.get("jump") || "0", 10);
    if (!isNaN(jy)) {
      window.scrollTo(0, jy);
      updateScrollChrome();
    }
  }

  initMotionStack();

  // --------------------------------------------------------------------------
  // 8. Footer Motion Toggle (Calm Switch)
  // --------------------------------------------------------------------------
  const motionToggle = document.getElementById("motion-toggle");
  const motionToggleText = document.getElementById("motion-toggle-text");

  function syncMotionToggleUI() {
    if (!motionToggle || !motionToggleText) return;
    motionToggle.setAttribute("aria-pressed", motionEnabled ? "false" : "true");
    motionToggleText.textContent = motionEnabled ? "Motion: On" : "Motion: Reduced";
  }

  syncMotionToggleUI();

  if (motionToggle) {
    motionToggle.addEventListener("click", function () {
      motionEnabled = !motionEnabled;
      document.documentElement.classList.toggle("reduced-motion", !motionEnabled);
      syncMotionToggleUI();
      if (!motionEnabled && lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
      } else if (motionEnabled && !lenisInstance) {
        initMotionStack();
      }
    });
  }

  window.__ready = true;
})();
