(function () {
  "use strict";

  var root = document.documentElement;

  /* ---- Fit the hero name to the full width of the page ---------------- */
  var heroName = document.querySelector(".hero-name");
  var heroInner = heroName && heroName.querySelector(".hero-name-inner");

  function fitHeroName() {
    if (!heroName || !heroInner) return;
    var probe = 100;
    heroName.style.fontSize = probe + "px";
    var textWidth = heroInner.scrollWidth;
    var available = heroName.clientWidth;
    if (textWidth > 0 && available > 0) {
      heroName.style.fontSize = (probe * available / textWidth) * 0.995 + "px";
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

  /* ---- Current year --------------------------------------------------- */
  var year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = year;
  });
})();
