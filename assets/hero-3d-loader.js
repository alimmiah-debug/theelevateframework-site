/* The Elevate Framework: preview 3D hero loader (preview/hero-3d only).
   Waits until the page has loaded and the browser is idle, then loads the
   self-hosted Three.js bundle on larger screens only. Phones, small tablets,
   data-saver and low-memory devices keep the lightweight static SVG mark. */
(function () {
  "use strict";
  var selfSrc = document.currentScript ? document.currentScript.src : new URL("assets/hero-3d-loader.js", document.baseURI).href;
  var hero = document.querySelector(".hero");
  if (!hero || !document.getElementById("hero-3d")) return;

  function lowPower() {
    var c = navigator.connection || {};
    if (c.saveData) return true;
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
    return false;
  }
  function canUse3D() {
    if (!window.matchMedia('(min-width: 1025px)').matches || lowPower()) return false;
    try {
      var t = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (t.getContext("webgl2") || t.getContext("webgl")));
    } catch (e) { return false; }
  }
  function start() {
    if (!canUse3D()) { hero.classList.add("hero-3d-static"); return; }
    import(new URL("hero-3d.bundle.js", selfSrc).href).catch(function () { hero.classList.add("hero-3d-static"); });
  }
  function idle() {
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2500 });
    else setTimeout(start, 1200);
  }
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
})();
