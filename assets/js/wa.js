/*
 * 墨と朱印 — the site-wide interaction layer.
 *
 *   - Reveal: section labels draw their hairline like a brush stroke, entries
 *     rise in gently as they scroll into view, award badges are stamped.
 *   - Threads: hovering a venue chip on the about page writes its paper title.
 *   - Ripple: a click leaves a small ring of ink on the paper.
 *
 * Everything is progressive: without JS (or with reduced motion) the page is
 * simply shown as-is.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- research threads: show the paper behind a venue chip ---------------
  function initThreads() {
    document.querySelectorAll(".wa-threads").forEach(function (box) {
      var caption = box.querySelector(".wa-thread-caption");
      if (!caption) return;
      function show(a) {
        caption.textContent = a.getAttribute("data-title") || "";
        caption.classList.add("is-on");
      }
      function hide() {
        caption.classList.remove("is-on");
      }
      box.querySelectorAll("a[data-title]").forEach(function (a) {
        a.addEventListener("mouseenter", function () {
          show(a);
        });
        a.addEventListener("focus", function () {
          show(a);
        });
        a.addEventListener("mouseleave", hide);
        a.addEventListener("blur", hide);
      });
    });
  }

  // ---- scroll reveal -------------------------------------------------------
  var REVEAL = [
    ".post > article > h2",
    ".publications h2.bibliography",
    ".publications h3.bibliography",
    ".publications ol.bibliography > li",
    ".cv .card",
    ".projects .card",
    ".post > article .card",
  ].join(",");

  function initReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var els = Array.prototype.slice.call(document.querySelectorAll(REVEAL));
    if (!els.length) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("wa-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    var stagger = 0;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      el.classList.add("wa-reveal");
      if (r.top < vh * 0.95 && r.bottom > 0) {
        // Already on screen: reveal at once (with a small cascade) so nothing flashes.
        el.style.transitionDelay = Math.min(stagger++ * 60, 480) + "ms";
        requestAnimationFrame(function () {
          el.classList.add("wa-in");
        });
        // Drop the delay once revealed so later hover transitions stay instant.
        setTimeout(function () {
          el.style.transitionDelay = "";
        }, 1600);
      } else {
        io.observe(el);
      }
    });
  }

  // ---- ink ripple ----------------------------------------------------------
  function initRipple() {
    if (reduceMotion) return;
    document.addEventListener(
      "pointerdown",
      function (ev) {
        if (ev.button !== 0 || ev.pointerType === "touch") return;
        var t = ev.target;
        if (t.closest && t.closest("input, textarea, select, ninja-keys")) return;
        var drop = document.createElement("span");
        drop.className = "wa-ripple";
        drop.style.left = ev.clientX + "px";
        drop.style.top = ev.clientY + "px";
        document.body.appendChild(drop);
        drop.addEventListener("animationend", function () {
          drop.remove();
        });
      },
      { passive: true }
    );
  }

  function init() {
    initThreads();
    initReveal();
    initRipple();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
