/* Rei das Pragas — menu responsivo, identificação de pragas e formulário WhatsApp.
   O formulário não precisa de backend; prepara uma mensagem para o número da empresa. */
(() => {
    "use strict";

    const phoneNumber = "351966352014";
    const btn = document.getElementById("mobile-menu-button");
    const menu = document.getElementById("mobile-menu");
    const form = document.getElementById("contact-form");
    const serviceField = document.getElementById("form-service");

    const setMenuOpen = (open) => {
        menu.classList.toggle("hidden", !open);
        btn.setAttribute("aria-expanded", String(open));
        btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };
    btn.addEventListener("click", () => setMenuOpen(menu.classList.contains("hidden")));
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !menu.classList.contains("hidden")) {
            setMenuOpen(false);
            btn.focus();
        }
    });
    window.matchMedia("(min-width: 820px)").addEventListener("change", () => setMenuOpen(false));

    document.querySelectorAll("[data-pest]").forEach(button => {
        button.addEventListener("click", () => {
            serviceField.value = button.dataset.pest;
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("contactos").scrollIntoView({behavior: reducedMotion ? "instant" : "smooth"});
            // Evita que o teclado virtual se abra imediatamente ao selecionar uma praga.
            // O campo fica preenchido e disponível para edição.
            if (window.matchMedia("(pointer: fine)").matches) serviceField.focus({preventScroll:true});
        });
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        const name = document.getElementById("form-name").value.trim();
        const phone = document.getElementById("form-phone").value.trim();
        const service = serviceField.value.trim();
        const message = document.getElementById("form-message").value.trim();
        const text = `Olá Rei das Pragas Lisboa!\n\n*Nome:* ${name}\n*Telemóvel:* ${phone}\n*Serviço:* ${service}\n*Detalhes:* ${message}`;
        // O visitante confirma o envio no WhatsApp.
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });

    const privacy = document.getElementById("privacidade");
    document.getElementById("privacy-link").addEventListener("click", event => {
        if (typeof privacy.showModal !== "function") return;
        event.preventDefault();
        privacy.showModal();
    });
    document.getElementById("close-privacy").addEventListener("click", () => privacy.close());
})();
