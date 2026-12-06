
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const languageKey = "gianfrancoPortfolioLanguage";

  // AÑO AUTOMÁTICO
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // IDIOMA ESPAÑOL / INGLÉS
  function setupLanguage() {
    const button = $("#languageToggle");
    if (!button) return;

    let language = "es";

    try {
      const saved = localStorage.getItem(languageKey);
      if (saved === "es" || saved === "en") language = saved;
    } catch (_) {}

    const apply = (next) => {
      language = next === "en" ? "en" : "es";

      $$("[data-es][data-en]").forEach((element) => {
        element.textContent = element.dataset[language];
      });

      document.documentElement.lang = language;
      button.textContent = language === "es" ? "EN" : "ES";

      button.setAttribute(
        "aria-label",
        language === "es"
          ? "Switch to English"
          : "Cambiar a español"
      );

      try {
        localStorage.setItem(languageKey, language);
      } catch (_) {}
    };

    button.addEventListener("click", () => {
      apply(language === "es" ? "en" : "es");
    });

    apply(language);
  }

  // MENÚ RESPONSIVE
  function setupMobileMenu() {
    const button = $("#menuToggle");
    const nav = $("#nav");

    if (!button || !nav) return;

    const close = () => {
      nav.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Abrir menú");
      button.textContent = "☰";
    };

    button.setAttribute("aria-controls", "nav");

    button.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");

      button.setAttribute("aria-expanded", String(opened));
      button.setAttribute(
        "aria-label",
        opened ? "Cerrar menú" : "Abrir menú"
      );

      button.textContent = opened ? "✕" : "☰";
    });

    $$('a[href^="#"]', nav).forEach((link) => {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !button.contains(event.target)
      ) {
        close();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780) close();
    }, { passive: true });
  }

  // ANIMACIONES AL DESPLAZARSE
  function setupReveal() {
    const targets = $$(
      ".section-block, .skill-card, .project-feature, " +
      ".concept-card, .timeline-item, .education-card, " +
      ".cert-card, .contact-panel"
    );

    if (
      reducedMotion ||
      !("IntersectionObserver" in window)
    ) {
      targets.forEach((element) => {
        element.classList.add("visible");
      });
      return;
    }

    targets.forEach((element) => {
      element.classList.add("reveal");
    });

    const observer = new IntersectionObserver(
      (entries, current) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            current.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    targets.forEach((element) => {
      observer.observe(element);
    });
  }

  // NAVEGACIÓN ACTIVA
  function setupActiveNavigation() {
    const links = $$("#nav a[href^='#']");

    const sections = links
      .map((link) => $(link.getAttribute("href")))
      .filter(Boolean);

    if (
      !("IntersectionObserver" in window) ||
      !sections.length
    ) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          links.forEach((link) => {
            if (
              link.getAttribute("href") ===
              `#${entry.target.id}`
            ) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-28% 0px -62% 0px"
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  // FONDO DIGITAL: PARTÍCULAS Y CONEXIONES
  function setupParticles() {
    const canvas = $("#cyberCanvas");

    if (
      !canvas ||
      reducedMotion ||
      window.innerWidth < 650
    ) return;

    const context = canvas.getContext("2d", {
      alpha: true
    });

    if (!context) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let last = 0;

    const ratio = Math.min(
      window.devicePixelRatio || 1,
      1.5
    );

    const pointer = {
      x: -1000,
      y: -1000
    };

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(
        65,
        Math.max(22, Math.floor(width * height * 0.000045))
      );

      particles = Array.from(
        { length: count },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          r: Math.random() * 1.2 + 0.5
        })
      );
    }

    function render(time) {
      if (document.hidden) {
        frame = 0;
        return;
      }

      if (time - last < 34) {
        frame = requestAnimationFrame(render);
        return;
      }

      last = time;
      context.clearRect(0, 0, width, height);

      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        context.beginPath();
        context.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        context.fillStyle = "rgba(65,205,255,.55)";
        context.fill();

        for (let j = index + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distance = Math.hypot(dx, dy);

          if (distance < 115) {
            context.beginPath();
            context.moveTo(p.x, p.y);
            context.lineTo(q.x, q.y);

            context.strokeStyle =
              `rgba(35,170,255,${(1 - distance / 115) * 0.13})`;

            context.lineWidth = 0.6;
            context.stroke();
          }
        }

        const d = Math.hypot(
          p.x - pointer.x,
          p.y - pointer.y
        );

        if (d < 130) {
          context.beginPath();
          context.moveTo(p.x, p.y);
          context.lineTo(pointer.x, pointer.y);

          context.strokeStyle =
            `rgba(34,230,255,${(1 - d / 130) * 0.2})`;

          context.stroke();
        }
      });

      frame = requestAnimationFrame(render);
    }

    window.addEventListener("resize", resize, {
      passive: true
    });

    window.addEventListener("pointermove", (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !frame) {
        last = 0;
        frame = requestAnimationFrame(render);
      }
    });

    resize();
    frame = requestAnimationFrame(render);
  }

  // INICIALIZACIÓN
  function initialize() {
    setupLanguage();
    setupMobileMenu();
    setupReveal();
    setupActiveNavigation();
    setupParticles();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }
})();
