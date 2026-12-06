```javascript
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const languageKey = "gianfrancoPortfolioLanguage";
  const mobileBreakpoint = 820;

  // ==========================================
  // 1. AÑO AUTOMÁTICO DEL FOOTER
  // ==========================================

  function updateYear() {
    const year = $("#year");

    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  // ==========================================
  // 2. SELECTOR DE IDIOMA ESPAÑOL / INGLÉS
  // ==========================================

  function setDirectText(element, value) {
    const textNode = [...element.childNodes].find(
      node => node.nodeType === Node.TEXT_NODE
    );

    if (textNode) {
      textNode.nodeValue = value;
    } else {
      element.insertBefore(
        document.createTextNode(value),
        element.firstChild
      );
    }
  }

  function setupLanguage() {
    const button = $("#languageToggle");

    if (!button) return;

    let language = "es";

    try {
      const stored = localStorage.getItem(languageKey);

      if (stored === "es" || stored === "en") {
        language = stored;
      }
    } catch (_) {}

    const applyLanguage = nextLanguage => {
      language = nextLanguage === "en" ? "en" : "es";

      $$("[data-es][data-en]").forEach(element => {
        setDirectText(
          element,
          element.dataset[language]
        );
      });

      document.documentElement.lang = language;

      button.textContent = language === "es" ? "EN" : "ES";

      button.setAttribute(
        "aria-label",
        language === "es"
          ? "Switch to English"
          : "Cambiar a español"
      );

      const menuButton = $("#menuToggle");

      if (
        menuButton &&
        !$("#nav")?.classList.contains("open")
      ) {
        menuButton.setAttribute(
          "aria-label",
          language === "es" ? "Abrir menú" : "Open menu"
        );
      }

      try {
        localStorage.setItem(languageKey, language);
      } catch (_) {}
    };

    button.addEventListener("click", () => {
      applyLanguage(language === "es" ? "en" : "es");
    });

    applyLanguage(language);
  }

  // ==========================================
  // 3. MENÚ RESPONSIVE PARA MÓVILES
  // ==========================================

  function setupMobileMenu() {
    const button = $("#menuToggle");
    const nav = $("#nav");

    if (!button || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("open");

      button.setAttribute("aria-expanded", "false");

      button.setAttribute(
        "aria-label",
        document.documentElement.lang === "en"
          ? "Open menu"
          : "Abrir menú"
      );

      button.textContent = "☰";
    };

    const openMenu = () => {
      nav.classList.add("open");

      button.setAttribute("aria-expanded", "true");

      button.setAttribute(
        "aria-label",
        document.documentElement.lang === "en"
          ? "Close menu"
          : "Cerrar menú"
      );

      button.textContent = "✕";
    };

    button.setAttribute("aria-controls", "nav");

    button.addEventListener("click", () => {
      if (nav.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    $$('a[href^="#"]', nav).forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    document.addEventListener("click", event => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !button.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth > mobileBreakpoint) {
          closeMenu();
        }
      },
      { passive: true }
    );
  }

  // ==========================================
  // 4. ANIMACIONES AL DESPLAZARSE
  // ==========================================

  function setupReveal() {
    const targets = $$(
      ".section-block, " +
      ".skill-card, " +
      ".project-feature, " +
      ".concept-card, " +
      ".timeline-item, " +
      ".education-card, " +
      ".cert-card, " +
      ".contact-panel"
    );

    if (
      reducedMotion ||
      !("IntersectionObserver" in window)
    ) {
      targets.forEach(element => {
        element.classList.add("visible");
      });

      return;
    }

    targets.forEach((element, index) => {
      element.classList.add("reveal");

      if (
        element.matches(
          ".skill-card, .concept-card, .cert-card"
        )
      ) {
        element.style.transitionDelay =
          `${Math.min(index % 4, 3) * 65}ms`;
      }
    });

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("visible");

          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -28px 0px"
      }
    );

    targets.forEach(element => {
      observer.observe(element);
    });
  }

  // ==========================================
  // 5. NAVEGACIÓN ACTIVA
  // ==========================================

  function setupActiveNavigation() {
    const links = $$("#nav a[href^='#']");

    const sections = links
      .map(link => $(link.getAttribute("href")))
      .filter(Boolean);

    if (
      !("IntersectionObserver" in window) ||
      !sections.length
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          links.forEach(link => {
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
        rootMargin: "-32% 0px -58% 0px",
        threshold: 0
      }
    );

    sections.forEach(section => {
      observer.observe(section);
    });
  }

  // ==========================================
  // 6. BOTÓN VOLVER ARRIBA
  // ==========================================

  function setupBackToTop() {
    const button = $(".back-top");

    if (!button) return;

    const update = () => {
      button.classList.toggle(
        "is-visible",
        window.scrollY > 500
      );
    };

    window.addEventListener(
      "scroll",
      update,
      { passive: true }
    );

    update();
  }

  // ==========================================
  // 7. PARTÍCULAS Y CONEXIONES DIGITALES
  // ==========================================

  function setupParticles() {
    const canvas = $("#cyberCanvas");

    if (
      !canvas ||
      reducedMotion ||
      window.innerWidth < 700
    ) {
      return;
    }

    const context = canvas.getContext("2d", {
      alpha: true
    });

    if (!context) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let lastFrame = 0;

    let pixelRatio = Math.min(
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

      pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
      );

      const count = Math.min(
        58,
        Math.max(
          20,
          Math.floor(width * height * 0.000035)
        )
      );

      particles = Array.from(
        { length: count },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          radius: Math.random() * 1.1 + 0.45
        })
      );
    }

    function draw(time) {
      if (document.hidden) {
        frame = 0;
        return;
      }

      if (time - lastFrame < 38) {
        frame = requestAnimationFrame(draw);
        return;
      }

      lastFrame = time;

      context.clearRect(
        0,
        0,
        width,
        height
      );

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (
          particle.x < 0 ||
          particle.x > width
        ) {
          particle.vx *= -1;
        }

        if (
          particle.y < 0 ||
          particle.y > height
        ) {
          particle.vy *= -1;
        }

        // Dibujar nodo.
        context.beginPath();

        context.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        context.fillStyle = "rgba(65,205,255,.48)";
        context.fill();

        // Conectar nodos cercanos.
        for (
          let next = index + 1;
          next < particles.length;
          next += 1
        ) {
          const other = particles[next];

          const distance = Math.hypot(
            particle.x - other.x,
            particle.y - other.y
          );

          if (distance < 108) {
            context.beginPath();

            context.moveTo(
              particle.x,
              particle.y
            );

            context.lineTo(
              other.x,
              other.y
            );

            context.strokeStyle =
              `rgba(35,170,255,${(1 - distance / 108) * 0.12})`;

            context.lineWidth = 0.6;
            context.stroke();
          }
        }

        // Interacción con el cursor.
        const pointerDistance = Math.hypot(
          particle.x - pointer.x,
          particle.y - pointer.y
        );

        if (pointerDistance < 125) {
          context.beginPath();

          context.moveTo(
            particle.x,
            particle.y
          );

          context.lineTo(
            pointer.x,
            pointer.y
          );

          context.strokeStyle =
            `rgba(34,230,255,${(1 - pointerDistance / 125) * 0.18})`;

          context.stroke();
        }
      });

      frame = requestAnimationFrame(draw);
    }

    window.addEventListener(
      "resize",
      resize,
      { passive: true }
    );

    window.addEventListener(
      "pointermove",
      event => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
    });

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden && !frame) {
          lastFrame = 0;
          frame = requestAnimationFrame(draw);
        }
      }
    );

    resize();

    frame = requestAnimationFrame(draw);
  }

  // ==========================================
  // 8. INICIALIZACIÓN GENERAL
  // ==========================================

  function initialize() {
    updateYear();
    setupLanguage();
    setupMobileMenu();
    setupReveal();
    setupActiveNavigation();
    setupBackToTop();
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
```
