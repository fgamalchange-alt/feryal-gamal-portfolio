(function () {
  "use strict";

  var root = document.documentElement;

  /* ---- Size the hero name to a share of the page width ---------------- */
  var heroName = document.querySelector(".hero-name");
  var heroInner = heroName && heroName.querySelector(".hero-name-inner");
  var HERO_WIDTH = 0.8; // the name spans 80% of the page width (1 = edge to edge)

  function fitHeroName() {
    if (!heroName || !heroInner) return;
    var probe = 100;
    heroName.style.fontSize = probe + "px";
    var textWidth = heroInner.scrollWidth;
    var available = heroName.clientWidth;
    if (textWidth > 0 && available > 0) {
      heroName.style.fontSize = (probe * available / textWidth) * HERO_WIDTH + "px";
    }
  }

  var resizeFrame = null;
  window.addEventListener("resize", function () {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(fitHeroName);
  });

  /* ---- Intro: wait for the fonts so the name is measured correctly ---- */
  var started = false;
  function start() {
    if (started) return;
    started = true;
    fitHeroName();
    requestAnimationFrame(function () {
      root.classList.add("is-loaded");
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start);
  }
  setTimeout(start, 1500); // never wait longer than this for fonts
  fitHeroName();

  /* ---- Reveal blocks as they scroll into view ------------------------- */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---- Mobile menu ---------------------------------------------------- */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("mobile-menu");

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menu.hidden);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820 && !menu.hidden) setMenu(false);
    });
  }

  /* ---- Header hides on scroll down, returns on scroll up -------------- */
  var header = document.querySelector(".site-header");
  var lastY = window.scrollY;

  window.addEventListener("scroll", function () {
    if (!header) return;
    var y = window.scrollY;
    var menuOpen = menu && !menu.hidden;
    if (!menuOpen && y > lastY && y > 160) {
      header.classList.add("is-hidden");
    } else if (y < lastY - 4 || y <= 160) {
      header.classList.remove("is-hidden");
    }
    lastY = y;
  }, { passive: true });

  /* ---- Project films: autoplay muted, sound on request ---------------- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-film]").forEach(function (wrap) {
    var video = wrap.querySelector("video");
    var soundBtn = wrap.querySelector(".sound-btn");
    if (!video) return;

    if (reduceMotion) {
      video.removeAttribute("autoplay");
      video.pause();
      video.controls = true;
      if (soundBtn) soundBtn.hidden = true;
      return;
    }

    function tryPlay() {
      var playing = video.play();
      if (playing && playing.catch) playing.catch(function () {});
    }

    // Browsers already pause muted autoplay video while it is off screen
    // and resume it when it comes back, so only nudge it to start.
    tryPlay();

    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        video.muted = !video.muted;
        if (!video.muted) {
          video.currentTime = 0;
          tryPlay();
        }
        soundBtn.textContent = video.muted ? "Sound on" : "Sound off";
        soundBtn.setAttribute("aria-pressed", String(!video.muted));
      });
    }
  });

  /* ---- Current year --------------------------------------------------- */
  var year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = year;
  });
})();
