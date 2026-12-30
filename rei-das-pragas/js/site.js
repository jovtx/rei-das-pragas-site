/* Navegação e formulário partilhados, com configuração isolada por página. */
(() => {
    "use strict";
    const isSpanish = document.documentElement.lang.toLowerCase().startsWith("es");
    const business = isSpanish ? {
        phone: "34610350355",
        opening: "¡Hola, NS Prestadora de Servicios!",
        labels: ["Nombre", "Teléfono", "Servicio", "Detalles"],
        openMenu: "Abrir menú", closeMenu: "Cerrar menú"
    } : {
        phone: "351966352014",
        opening: "Olá Rei das Pragas Lisboa!",
        labels: ["Nome", "Telemóvel", "Serviço", "Detalhes"],
        openMenu: "Abrir menu", closeMenu: "Fechar menu"
    };

    const btn = document.getElementById("mobile-menu-button");
    const menu = document.getElementById("mobile-menu");
    const form = document.getElementById("contact-form");
    const serviceField = document.getElementById("form-service");
    const setMenuOpen = (open) => {
        menu.classList.toggle("hidden", !open);
        btn.setAttribute("aria-expanded", String(open));
        btn.setAttribute("aria-label", open ? business.closeMenu : business.openMenu);
    };
    btn.addEventListener("click", () => setMenuOpen(menu.classList.contains("hidden")));
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !menu.classList.contains("hidden")) {
            setMenuOpen(false);
            btn.focus();
        }
    });
    window.matchMedia("(min-width: 1100px)").addEventListener("change", () => setMenuOpen(false));

    document.querySelectorAll("[data-pest], [data-service]").forEach(control => {
        control.addEventListener("click", event => {
            event.preventDefault();
            serviceField.value = control.dataset.service || control.dataset.pest;
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            form.closest("section").scrollIntoView({behavior: reducedMotion ? "instant" : "smooth"});
            if (window.matchMedia("(pointer: fine)").matches) serviceField.focus({preventScroll:true});
        });
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        const values = [document.getElementById("form-name").value.trim(),
            document.getElementById("form-phone").value.trim(), serviceField.value.trim(),
            document.getElementById("form-message").value.trim()];
        const text = business.opening + "\n\n" + business.labels.map((label,i) => `*${label}:* ${values[i]}`).join("\n");
        window.open(`https://wa.me/${business.phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });

    const privacy = document.getElementById("privacidade");
    document.getElementById("privacy-link").addEventListener("click", event => {
        if (typeof privacy.showModal !== "function") return;
        event.preventDefault();
        privacy.showModal();
    });
    document.getElementById("close-privacy").addEventListener("click", () => privacy.close());
})();
