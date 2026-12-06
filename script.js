(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const languageKey = "gianfrancoPortfolioLanguage";
  const mobileBreakpoint = 820;

  function updateYear() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function setDirectText(element, value) {
    const node = Array.from(element.childNodes).find((child) =>
      child.nodeType === Node.TEXT_NODE && child.textContent.trim()
    );
    if (node) node.nodeValue = value;
    else if (!element.children.length) element.textContent = value;
  }

  function setupLanguage() {
    const button = $("#languageToggle");
    if (!button) return;

    let language = "es";
    try {
      const saved = localStorage.getItem(languageKey);
      if (saved === "es" || saved === "en") language = saved;
    } catch (_) { /* Storage may be disabled by the browser. */ }

    const apply = (next) => {
      language = next === "en" ? "en" : "es";
      $$('[data-es][data-en]').forEach((element) => {
        setDirectText(element, element.dataset[language]);
      });
      document.documentElement.lang = language;
      button.textContent = language === "es" ? "EN" : "ES";
      button.setAttribute("aria-label", language === "es" ? "Cambiar idioma a inglés" : "Change language to Spanish");
      const menuButton = $("#menuToggle");
      if (menuButton && menuButton.getAttribute("aria-expanded") !== "true") {
        menuButton.setAttribute("aria-label", language === "es" ? "Abrir menú" : "Open menu");
      }
      try { localStorage.setItem(languageKey, language); } catch (_) {}
    };

    button.addEventListener("click", () => apply(language === "es" ? "en" : "es"));
    apply(language);
  }

  function setupMobileMenu() {
    const button = $("#menuToggle");
    const nav = $("#nav");
    if (!button || !nav) return;

    const close = () => {
      nav.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", document.documentElement.lang === "en" ? "Open menu" : "Abrir menú");
      button.textContent = "☰";
    };
    const open = () => {
      nav.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", document.documentElement.lang === "en" ? "Close menu" : "Cerrar menú");
      button.textContent = "✕";
    };

    button.setAttribute("aria-controls", "nav");
    button.addEventListener("click", () => nav.classList.contains("open") ? close() : open());
    $$('a[href^="#"]', nav).forEach((link) => link.addEventListener("click", close));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
    document.addEventListener("click", (event) => {
      if (nav.classList.contains("open") && !nav.contains(event.target) && !button.contains(event.target)) close();
    });
    window.addEventListener("resize", () => { if (window.innerWidth > mobileBreakpoint) close(); }, { passive: true });
  }

  function setupReveal() {
    const targets = $$(".section-block, .skill-card, .project-feature, .concept-card, .timeline-item, .education-card, .cert-card, .contact-panel");
    if (!targets.length) return;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    targets.forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });
  }

  function setupActiveNavigation() {
    const links = $$("#nav a[href^='#']");
    const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const activeId = visible[0].target.id;
      links.forEach((link) => {
        const active = link.getAttribute("href") === `#${activeId}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-28% 0px -62% 0px", threshold: [0, 0.1, 0.25] });

    sections.forEach((section) => observer.observe(section));
  }

  function setupBackToTop() {
    const button = $(".back-top");
    if (!button) return;
    let ticking = false;
    const update = () => {
      button.classList.toggle("is-visible", window.scrollY > 450);
      button.setAttribute("aria-hidden", String(window.scrollY <= 450));
      button.tabIndex = window.scrollY > 450 ? 0 : -1;
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
    update();
  }

  function setupHeroParallax() {
    const scene = $(".hero-tech-scene");
    if (!scene || reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const move = (event) => {
      const rect = scene.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        scene.style.setProperty("--pointer-x", `${pointerX * 5}px`);
        scene.style.setProperty("--pointer-y", `${pointerY * 5}px`);
        frame = 0;
      });
    };

    const reset = () => {
      scene.style.setProperty("--pointer-x", "0px");
      scene.style.setProperty("--pointer-y", "0px");
    };

    scene.addEventListener("pointermove", move, { passive: true });
    scene.addEventListener("pointerleave", reset, { passive: true });
  }

  function initialize() {
    updateYear();
    setupLanguage();
    setupMobileMenu();
    setupReveal();
    setupActiveNavigation();
    setupBackToTop();
    setupHeroParallax();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
