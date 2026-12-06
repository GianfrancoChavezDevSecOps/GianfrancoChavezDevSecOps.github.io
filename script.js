
/* =========================================================
   PORTAFOLIO GIANFRANCO CHAVEZ
   CYBER AI EXPERIENCE — SCRIPT V3
   Sin dependencias externas
   ========================================================= */

(() => {
  "use strict";

  const CONFIG = {
    particleDensity: 0.000075,
    maxParticles: 95,
    connectionDistance: 145,
    particleSpeed: 0.32,
    mouseRadius: 170,
    languageStorageKey: "ximenaPortfolioLanguage"
  };

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isMobile = window.matchMedia("(max-width: 700px)").matches;

  /* ---------------------------------------------------------
     UTILIDADES
  --------------------------------------------------------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  const clamp = (value, min, max) =>
    Math.min(Math.max(value, min), max);

  /* ---------------------------------------------------------
     AÑO AUTOMÁTICO
  --------------------------------------------------------- */

  const yearElement = $("#year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     FONDO DIGITAL: PARTÍCULAS Y CONEXIONES
  --------------------------------------------------------- */

  function createCyberBackground() {
    if (prefersReducedMotion) return;

    let canvas = $("#cyberCanvas");

    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "cyberCanvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
    }

    const ctx = canvas.getContext("2d", { alpha: true });

    if (!ctx) return;

    const pointer = { x: -1000, y: -1000 };
    let particles = [];
    let width = 0;
    let height = 0;
    let animationFrame = null;
    let lastFrame = 0;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.7);

    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(randomPosition = false) {
        this.x = randomPosition ? Math.random() * width : Math.random() * width;
        this.y = randomPosition ? Math.random() * height : Math.random() * height;
        this.vx = (Math.random() - 0.5) * CONFIG.particleSpeed;
        this.vy = (Math.random() - 0.5) * CONFIG.particleSpeed;
        this.radius = Math.random() * 1.5 + 0.5;
        this.alpha = Math.random() * 0.48 + 0.2;
        this.phase = Math.random() * Math.PI * 2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.phase += 0.018;

        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < CONFIG.mouseRadius && distance > 0) {
          const force = (CONFIG.mouseRadius - distance) / CONFIG.mouseRadius;
          this.x += (dx / distance) * force * 0.65;
          this.y += (dy / distance) * force * 0.65;
        }

        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
        if (this.y < -10) this.y = height + 10;
        if (this.y > height + 10) this.y = -10;
      }

      draw() {
        const glow = 0.65 + Math.sin(this.phase) * 0.25;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(91, 220, 255, ${this.alpha * glow})`;
        ctx.fill();
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const desiredCount = clamp(
        Math.floor(width * height * CONFIG.particleDensity),
        24,
        CONFIG.maxParticles
      );

      particles = Array.from(
        { length: desiredCount },
        () => new Particle()
      );
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < CONFIG.connectionDistance) {
            const opacity = (1 - distance / CONFIG.connectionDistance) * 0.2;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(54, 180, 255, ${opacity})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        const p = particles[i];
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < CONFIG.mouseRadius) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(54, 229, 255, ${
            (1 - distance / CONFIG.mouseRadius) * 0.28
          })`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    function render(timestamp = 0) {
      if (document.hidden) {
        animationFrame = null;
        return;
      }

      if (timestamp - lastFrame < 30) {
        animationFrame = requestAnimationFrame(render);
        return;
      }

      lastFrame = timestamp;

      ctx.clearRect(0, 0, width, height);

      for (const particle of particles) {
        particle.update();
        particle.draw();
      }

      drawConnections();
      animationFrame = requestAnimationFrame(render);
    }

    window.addEventListener("resize", resize, { passive: true });

    window.addEventListener("pointermove", (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && animationFrame === null) {
        lastFrame = 0;
        animationFrame = requestAnimationFrame(render);
      }
    });

    resize();
    animationFrame = requestAnimationFrame(render);
  }

  /* ---------------------------------------------------------
     LUCES AMBIENTALES
  --------------------------------------------------------- */

  function createAmbientLights() {
    if (prefersReducedMotion) return;

    if (!$(".cyber-grid-glow")) {
      const glowOne = document.createElement("div");
      glowOne.className = "cyber-grid-glow";
      glowOne.setAttribute("aria-hidden", "true");

      const glowTwo = document.createElement("div");
      glowTwo.className = "cyber-grid-glow glow-two";
      glowTwo.setAttribute("aria-hidden", "true");

      document.body.append(glowOne, glowTwo);
    }
  }

  /* ---------------------------------------------------------
     MENÚ RESPONSIVE
  --------------------------------------------------------- */

  function setupMobileMenu() {
    const menuButton = $("#menuToggle");
    const nav = $("#nav");

    if (!menuButton || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
      menuButton.textContent = "☰";
    };

    const openMenu = () => {
      nav.classList.add("open");
      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", "Cerrar menú");
      menuButton.textContent = "✕";
    };

    menuButton.setAttribute("aria-controls", "nav");
    menuButton.setAttribute("aria-expanded", "false");

    menuButton.addEventListener("click", () => {
      if (nav.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    $$("a", nav).forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     SISTEMA BILINGÜE ESPAÑOL / INGLÉS
     Utiliza data-es y data-en en el HTML.
  --------------------------------------------------------- */

  function setupLanguage() {
    const languageButton = $("#languageToggle");

    if (!languageButton) return;

    const supportedLanguages = ["es", "en"];

    let currentLanguage = "es";

    try {
      const savedLanguage = localStorage.getItem(
        CONFIG.languageStorageKey
      );

      if (supportedLanguages.includes(savedLanguage)) {
        currentLanguage = savedLanguage;
      }
    } catch {
      currentLanguage = "es";
    }

    function applyLanguage(language) {
      currentLanguage = supportedLanguages.includes(language)
        ? language
        : "es";

      $$("[data-es][data-en]").forEach((element) => {
        const value = element.dataset[currentLanguage];

        if (value !== undefined) {
          element.textContent = value;
        }
      });

      $$("[data-es-placeholder][data-en-placeholder]").forEach((element) => {
        const attribute = `${currentLanguage}Placeholder`;
        const value = element.dataset[attribute];

        if (value !== undefined) {
          element.setAttribute("placeholder", value);
        }
      });

      document.documentElement.lang = currentLanguage;
      languageButton.textContent = currentLanguage === "es" ? "EN" : "ES";
      languageButton.setAttribute(
        "aria-label",
        currentLanguage === "es"
          ? "Switch to English"
          : "Cambiar a español"
      );

      try {
        localStorage.setItem(
          CONFIG.languageStorageKey,
          currentLanguage
        );
      } catch {
        // El sitio sigue funcionando aunque el almacenamiento esté bloqueado.
      }
    }

    languageButton.addEventListener("click", () => {
      applyLanguage(currentLanguage === "es" ? "en" : "es");
    });

    applyLanguage(currentLanguage);
  }

  /* ---------------------------------------------------------
     ANIMACIONES AL DESPLAZARSE
  --------------------------------------------------------- */

  function setupScrollReveal() {
    const revealTargets = [
      "section",
      ".card",
      ".skill-card",
      ".project-card",
      ".cert-card",
      ".approach-card",
      ".education-card",
      ".timeline-item",
      ".contact-card"
    ].join(",");

    const elements = $$(revealTargets);

    elements.forEach((element) => {
      if (
        element.closest("header") ||
        element.classList.contains("no-reveal") ||
        element.classList.contains("reveal")
      ) {
        return;
      }

      element.classList.add("reveal");
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      $$(".reveal").forEach((element) => {
        element.classList.add("visible");
      });
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    $$(".reveal").forEach((element) => observer.observe(element));
  }

  /* ---------------------------------------------------------
     EFECTO DE ILUMINACIÓN Y PROFUNDIDAD EN TARJETAS
  --------------------------------------------------------- */

  function setupCardEffects() {
    if (prefersReducedMotion || isMobile) return;

    const cards = $$(".skill-card, .project-card, .cert-card, .approach-card, .contact-card, .education-card");

    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();

        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        card.style.setProperty("--pointer-x", `${x}%`);
        card.style.setProperty("--pointer-y", `${y}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--pointer-x");
        card.style.removeProperty("--pointer-y");
      });
    });
  }

  /* ---------------------------------------------------------
     EFECTO DE ESCRITURA PARA ELEMENTOS OPCIONALES
     Añade data-typewriter a un elemento si deseas activarlo.
  --------------------------------------------------------- */

  function setupTypewriter() {
    const elements = $$("[data-typewriter]");

    if (!elements.length || prefersReducedMotion) return;

    elements.forEach((element) => {
      const originalText = element.textContent.trim();

      if (!originalText) return;

      element.textContent = "";
      element.setAttribute("aria-label", originalText);

      let index = 0;

      const cursor = document.createElement("span");
      cursor.className = "typewriter-cursor";
      cursor.setAttribute("aria-hidden", "true");
      cursor.textContent = "|";

      element.append(cursor);

      const interval = window.setInterval(() => {
        if (index < originalText.length) {
          cursor.before(document.createTextNode(originalText[index]));
          index++;
        } else {
          window.clearInterval(interval);
          cursor.remove();
        }
      }, 48);
    });
  }

  /* ---------------------------------------------------------
     BARRAS DE PROGRESO
     Admite elementos con data-progress="75".
  --------------------------------------------------------- */

  function setupProgressBars() {
    const bars = $$("[data-progress]");

    if (!bars.length) return;

    bars.forEach((bar) => {
      const value = clamp(
        Number(bar.dataset.progress) || 0,
        0,
        100
      );

      bar.style.setProperty("--progress", `${value}%`);
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      bar.setAttribute("aria-valuenow", String(value));
    });
  }

  /* ---------------------------------------------------------
     NAVEGACIÓN: MARCAR SECCIÓN ACTIVA
  --------------------------------------------------------- */

  function setupActiveNavigation() {
    const navLinks = $$("#nav a[href^='#']");

    if (!navLinks.length || !("IntersectionObserver" in window)) return;

    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href");
        return id ? $(id) : null;
      })
      .filter(Boolean);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;

          if (active) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, {
      rootMargin: "-25% 0px -65% 0px"
    });

    sections.forEach((section) => observer.observe(section));
  }

  /* ---------------------------------------------------------
     INICIALIZACIÓN
  --------------------------------------------------------- */

  function initializePortfolio() {
    createAmbientLights();
    createCyberBackground();
    setupMobileMenu();
    setupLanguage();
    setupScrollReveal();
    setupCardEffects();
    setupTypewriter();
    setupProgressBars();
    setupActiveNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePortfolio, {
      once: true
    });
  } else {
    initializePortfolio();
  }
})();
