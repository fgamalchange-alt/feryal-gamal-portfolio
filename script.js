(function () {
  "use strict";

  var root = document.documentElement;

  /* ---- Words the script writes itself (everything else is data-ar) ---- */
  var UI = {
    en: { menu: "Menu", close: "Close", soundOn: "Sound on", soundOff: "Sound off",
          langBtn: "ع", langLabel: "اقرأ بالعربية", toDark: "Dark mode", toLight: "Light mode" },
    ar: { menu: "القائمة", close: "إغلاق", soundOn: "تشغيل الصوت", soundOff: "إيقاف الصوت",
          langBtn: "EN", langLabel: "Read in English", toDark: "الوضع الداكن", toLight: "الوضع الفاتح" }
  };
  function currentLang() { return root.lang === "ar" ? "ar" : "en"; }
  function t(key) { return UI[currentLang()][key]; }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  /* ---- Size the hero name to a share of the page width ---------------- */
  var heroName = document.querySelector(".hero-name");
  var heroInner = heroName && heroName.querySelector(".hero-name-inner");
  // Share of the page width the name spans (1 = edge to edge). Arabic letters
  // are narrower, so the Arabic name takes less width to look the same size.
  var HERO_WIDTH = { en: 0.8, ar: 0.5 };

  function fitHeroName() {
    if (!heroName || !heroInner) return;
    var probe = 100;
    heroName.style.fontSize = probe + "px";
    var textWidth = heroInner.scrollWidth;
    var available = heroName.clientWidth;
    if (textWidth > 0 && available > 0) {
      heroName.style.fontSize = (probe * available / textWidth) * HERO_WIDTH[currentLang()] + "px";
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
    menuBtn.textContent = open ? t("close") : t("menu");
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
        soundBtn.textContent = video.muted ? t("soundOn") : t("soundOff");
        soundBtn.setAttribute("aria-pressed", String(!video.muted));
      });
    }
  });

  /* ---- Current year --------------------------------------------------- */
  var year = String(new Date().getFullYear());
  function fillYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = year;
    });
  }
  fillYear();

  /* ---- Arabic / English ------------------------------------------------
     Every translated element carries its Arabic in data-ar; the English
     stays in the page and is kept in data-en the first time we switch. */
  var langBtn = document.querySelector("[data-lang-toggle]");

  function applyLang(lang) {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-ar]").forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = lang === "ar" ? el.dataset.ar : el.dataset.en;
    });
    fillYear();
    if (menuBtn && menu) menuBtn.textContent = menu.hidden ? t("menu") : t("close");
    document.querySelectorAll("[data-film]").forEach(function (wrap) {
      var v = wrap.querySelector("video"), b = wrap.querySelector(".sound-btn");
      if (v && b) b.textContent = v.muted ? t("soundOn") : t("soundOff");
    });
    if (langBtn) {
      langBtn.textContent = t("langBtn");
      langBtn.setAttribute("lang", lang === "ar" ? "en" : "ar");
      langBtn.setAttribute("aria-label", t("langLabel"));
    }
    updateThemeLabel();
    // The name changes script and width: measure again once its font is in
    fitHeroName();
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 100px "IBM Plex Sans Arabic"', "فريال جمال").then(fitHeroName, function () {});
    }
    root.classList.remove("i18n-pending");
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = currentLang() === "ar" ? "en" : "ar";
      store("fg-lang", next);
      applyLang(next);
    });
  }

  /* ---- Light / dark ---------------------------------------------------- */
  var themeBtn = document.querySelector("[data-theme-toggle]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function isDark() { return root.dataset.theme === "dark"; }
  function updateThemeLabel() {
    if (!themeBtn) return;
    themeBtn.setAttribute("aria-pressed", String(isDark()));
    themeBtn.setAttribute("aria-label", isDark() ? t("toLight") : t("toDark"));
  }
  function applyTheme(theme) {
    if (theme === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0e0e0e" : "#ffffff");
    updateThemeLabel();
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      store("fg-theme", next);
      applyTheme(next);
    });
  }

  // The head script already set data-theme / lang before the first paint
  applyTheme(isDark() ? "dark" : "light");
  if (currentLang() === "ar") applyLang("ar");
  else {
    if (langBtn) {
      langBtn.textContent = t("langBtn");
      langBtn.setAttribute("aria-label", t("langLabel"));
    }
    root.classList.remove("i18n-pending");
  }
})();
