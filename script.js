
"use strict";

/* =========================================================
   GIANFRANCO CHAVEZ — PORTFOLIO
   JavaScript principal
   Sin ilustraciones, canvas ni partículas.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    initYear();
    initLanguage();
    initMobileMenu();
    initRevealAnimations();
    initActiveNavigation();
    initBackToTop();
});

/* =========================================================
   1. AÑO AUTOMÁTICO
========================================================= */

function initYear() {
    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

/* =========================================================
   2. CAMBIO DE IDIOMA
========================================================= */

function initLanguage() {
    const languageButton = document.getElementById("languageToggle");

    if (!languageButton) return;

    const supportedLanguages = ["es", "en"];
    let currentLanguage = "es";

    try {
        const savedLanguage = localStorage.getItem(
            "gianfrancoPortfolioLanguage"
        );

        if (supportedLanguages.includes(savedLanguage)) {
            currentLanguage = savedLanguage;
        }
    } catch (error) {
        console.warn("No se pudo recuperar el idioma guardado.");
    }

    function updateLanguage(language) {
        if (!supportedLanguages.includes(language)) return;

        currentLanguage = language;
        document.documentElement.lang = language;

        document.querySelectorAll("[data-es][data-en]").forEach(element => {
            const translatedText = element.getAttribute(
                `data-${language}`
            );

            if (translatedText === null) return;

            // Actualiza únicamente el texto directo para conservar iconos
            // y otros elementos HTML internos.
            const textNode = Array.from(element.childNodes).find(
                node => node.nodeType === Node.TEXT_NODE &&
                    node.textContent.trim() !== ""
            );

            if (textNode) {
                const leadingSpace = textNode.textContent.match(/^\s*/)?.[0] || "";
                const trailingSpace = textNode.textContent.match(/\s*$/)?.[0] || "";

                textNode.textContent =
                    leadingSpace + translatedText + trailingSpace;
            } else if (element.children.length === 0) {
                element.textContent = translatedText;
            }
        });

        languageButton.textContent =
            language === "es" ? "EN" : "ES";

        languageButton.setAttribute(
            "aria-label",
            language === "es"
                ? "Cambiar idioma a inglés"
                : "Change language to Spanish"
        );

        try {
            localStorage.setItem(
                "gianfrancoPortfolioLanguage",
                language
            );
        } catch (error) {
            console.warn("No se pudo guardar la preferencia de idioma.");
        }
    }

    languageButton.addEventListener("click", () => {
        const nextLanguage = currentLanguage === "es" ? "en" : "es";
        updateLanguage(nextLanguage);
    });

    updateLanguage(currentLanguage);
}

/* =========================================================
   3. MENÚ MÓVIL
========================================================= */

function initMobileMenu() {
    const menuButton = document.getElementById("menuToggle");
    const navigation = document.getElementById("nav");

    if (!menuButton || !navigation) return;

    function closeMenu() {
        navigation.classList.remove("active");
        menuButton.classList.remove("active");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");

        document.body.classList.remove("menu-open");
    }

    function openMenu() {
        navigation.classList.add("active");
        menuButton.classList.add("active");

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Cerrar menú");

        document.body.classList.add("menu-open");
    }

    menuButton.setAttribute("aria-expanded", "false");

    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.contains("active");

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    document.addEventListener("click", event => {
        const clickedInsideMenu = navigation.contains(event.target);
        const clickedButton = menuButton.contains(event.target);

        if (!clickedInsideMenu && !clickedButton) {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            closeMenu();
        }
    });
}

/* =========================================================
   4. ANIMACIONES DE APARICIÓN
========================================================= */

function initRevealAnimations() {
    const elements = document.querySelectorAll(
        ".section-block, " +
        ".skill-card, " +
        ".project-feature, " +
        ".concept-card, " +
        ".timeline-item, " +
        ".education-card, " +
        ".cert-card, " +
        ".contact-panel"
    );

    if (!elements.length) return;

    // Evita animaciones si el usuario las ha desactivado.
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
        elements.forEach(element => {
            element.classList.add("is-visible");
        });

        return;
    }

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    elements.forEach(element => {
        observer.observe(element);
    });
}

/* =========================================================
   5. NAVEGACIÓN ACTIVA
========================================================= */

function initActiveNavigation() {
    const navigationLinks = document.querySelectorAll(
        "#nav a[href^='#']"
    );

    if (!navigationLinks.length) return;

    const sections = Array.from(navigationLinks)
        .map(link => {
            const id = link.getAttribute("href");

            if (!id || id === "#") return null;

            return document.querySelector(id);
        })
        .filter(Boolean);

    if (!sections.length) return;

    function updateActiveLink(sectionId) {
        navigationLinks.forEach(link => {
            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        entries => {
            const visibleSections = entries
                .filter(entry => entry.isIntersecting)
                .sort(
                    (a, b) =>
                        b.intersectionRatio - a.intersectionRatio
                );

            if (visibleSections.length) {
                updateActiveLink(visibleSections[0].target.id);
            }
        },
        {
            rootMargin: "-20% 0px -65% 0px",
            threshold: [0, 0.15, 0.3, 0.5]
        }
    );

    sections.forEach(section => observer.observe(section));
}

/* =========================================================
   6. BOTÓN VOLVER ARRIBA
========================================================= */

function initBackToTop() {
    const backButton = document.querySelector(".back-top");

    if (!backButton) return;

    function updateButton() {
        const shouldShow = window.scrollY > 450;

        backButton.classList.toggle("is-visible", shouldShow);
        backButton.setAttribute(
            "aria-hidden",
            String(!shouldShow)
        );

        backButton.tabIndex = shouldShow ? 0 : -1;
    }

    window.addEventListener("scroll", updateButton, {
        passive: true
    });

    backButton.addEventListener("click", event => {
        event.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "auto" : "smooth"
        });
    });

    updateButton();
});
