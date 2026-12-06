(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const languageKey = "gianfrancoPortfolioLanguage";
  const mobileBreakpoint = 820;

  function updateYear() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  // Change only the direct text node so icons and nested spans remain intact.
  function setDirectText(element, value) {
    const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    if (textNode) {
      textNode.nodeValue = value;
    } else {
      element.insertBefore(document.createTextNode(value), element.firstChild);
    }
  }

  function setupLanguage() {
    const button = $("#languageToggle");
    if (!button) return;

    let language = "es";
    try {
      const stored = localStorage.getItem(languageKey);
      if (stored === "es" || stored === "en") language = stored;
    } catch (_) {}

    const applyLanguage = (nextLanguage) => {
      language = nextLanguage === "en" ? "en" : "es";

      $$("[data-es][data-en]").forEach((element) => {
        setDirectText(element, element.dataset[language]);
      });

      document.documentElement.lang = language;
      button.textContent = language === "es" ? "EN" : "ES";
      button.setAttribute("aria-label", language === "es" ? "Switch to English" : "Cambiar a español");

      const menuButton = $("#menuToggle");
      if (menuButton && !$("#nav")?.classList.contains("open")) {
        menuButton.setAttribute("aria-label", language === "es" ? "Abrir menú" : "Open menu");
      }

      try { localStorage.setItem(languageKey, language); } catch (_) {}
    };

    button.addEventListener("click", () => applyLanguage(language === "es" ? "en" : "es"));
    applyLanguage(language);
  }

  function setupMobileMenu() {
    const button = $("#menuToggle");
    const nav = $("#nav");
    if (!button || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", document.documentElement.lang === "en" ? "Open menu" : "Abrir menú");
      button.textContent = "☰";
    };

    const openMenu = () => {
      nav.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", document.documentElement.lang === "en" ? "Close menu" : "Cerrar menú");
      button.textContent = "✕";
    };

    button.setAttribute("aria-controls", "nav");
    button.addEventListener("click", () => {
      nav.classList.contains("open") ? closeMenu() : openMenu();
    });

    $$('a[href^="#"]', nav).forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (nav.classList.contains("open") && !nav.contains(event.target) && !button.contains(event.target)) {
        closeMenu();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > mobileBreakpoint) closeMenu();
    }, { passive: true });
  }

  function setupReveal() {
    const targets = $$(".section-block, .skill-card, .project-feature, .concept-card, .timeline-item, .education-card, .cert-card, .contact-panel");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("visible"));
      return;
    }

    targets.forEach((element, index) => {
      element.classList.add("reveal");
      if (element.matches(".skill-card, .concept-card, .cert-card")) {
        element.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      }
    });

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });

    targets.forEach((element) => observer.observe(element));
  }

  function setupActiveNavigation() {
    const links = $$("#nav a[href^='#']");
    const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);
    if (!("IntersectionObserver" in window) || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          if (link.getAttribute("href") === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-32% 0px -58% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  function setupBackToTop() {
    const button = $(".back-top");
    if (!button) return;
    const update = () => button.classList.toggle("is-visible", window.scrollY > 500);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }


  function initialize() {
    updateYear();
    setupLanguage();
    setupMobileMenu();
    setupReveal();
    setupActiveNavigation();
    setupBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
