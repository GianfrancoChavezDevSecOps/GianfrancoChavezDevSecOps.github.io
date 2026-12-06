
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const languageToggle = document.getElementById("languageToggle");
  const year = document.getElementById("year");

  // Año automático
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Menú móvil
  function closeMenu() {
    if (!nav || !menuToggle) return;

    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    menuToggle.textContent = "☰";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú" : "Abrir menú"
    );
    menuToggle.textContent = isOpen ? "×" : "☰";
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  // Idioma español / inglés
  const translations = document.querySelectorAll("[data-es][data-en]");

  let currentLanguage = "es";

  function applyLanguage(language) {
    if (language !== "es" && language !== "en") return;

    currentLanguage = language;

    translations.forEach((element) => {
      element.textContent = element.dataset[language];
    });

    document.documentElement.lang = language;

    if (languageToggle) {
      languageToggle.textContent = language === "es" ? "EN" : "ES";

      languageToggle.setAttribute(
        "aria-label",
        language === "es"
          ? "Cambiar idioma a inglés"
          : "Change language to Spanish"
      );
    }

    if (menuToggle) {
      menuToggle.setAttribute(
        "aria-label",
        nav?.classList.contains("open")
          ? language === "es" ? "Cerrar menú" : "Close menu"
          : language === "es" ? "Abrir menú" : "Open menu"
      );
    }

    document.title =
      language === "es"
        ? "Gianfranco Chavez | Cybersecurity & Technology"
        : "Gianfranco Chavez | Cybersecurity & Technology";

    try {
      localStorage.setItem("ximenaPortfolioLanguage", language);
    } catch {
      // El sitio sigue funcionando si el almacenamiento está bloqueado.
    }
  }

  languageToggle?.addEventListener("click", () => {
    applyLanguage(currentLanguage === "es" ? "en" : "es");
  });

  // Recuperar idioma seleccionado
  try {
    const savedLanguage = localStorage.getItem(
      "ximenaPortfolioLanguage"
    );

    if (savedLanguage === "en" || savedLanguage === "es") {
      applyLanguage(savedLanguage);
    }
  } catch {
    applyLanguage("es");
  }
});
