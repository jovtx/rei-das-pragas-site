/* Navegação, escolha do contacto e formulários. O país do serviço determina o número. */
(() => {
    "use strict";
    const cleaning = document.body.classList.contains("cleaning-page");
    const locale = () => document.documentElement.lang.toLowerCase().startsWith("es") ? "es" : "pt";
    const phones = {pt:cleaning ? "351926602850" : "351966352014",es:"34610350355"};
    const displayPhones = {pt:cleaning ? "+351 926 602 850" : "+351 966 352 014",es:"+34 610 350 355"};
    const countryNames = {pt:{pt:"Portugal",es:"Espanha"},es:{pt:"Portugal",es:"España"}};
    const btn = document.getElementById("mobile-menu-button");
    const menu = document.getElementById("mobile-menu");
    const form = document.getElementById("contact-form");
    const serviceField = document.getElementById("form-service");
    const country = document.getElementById("form-country");
    const destination = document.getElementById("form-destination");
    const defaultDestination = {
        pt:"Escolha onde necessita do serviço para contactar a equipa certa.",
        es:"Elige dónde necesitas el servicio para contactar con el equipo adecuado."
    };
    const setMenuOpen = (open) => {
        menu.classList.toggle("hidden", !open);
        btn.setAttribute("aria-expanded", String(open));
        btn.setAttribute("aria-label", locale() === "es" ? (open ? "Cerrar menú" : "Abrir menú") : (open ? "Fechar menu" : "Abrir menu"));
    };
    const updateDestination = () => {
        if (!country || !destination) return;
        const c = country.value;
        if (!phones[c]) destination.textContent = defaultDestination[locale()];
        else destination.textContent = (locale() === "es" ? "Destino del mensaje: " : "Destino da mensagem: ") + displayPhones[c] + " (" + countryNames[locale()][c] + ")";
    };
    btn.addEventListener("click", () => setMenuOpen(menu.classList.contains("hidden")));
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !menu.classList.contains("hidden")) {
            setMenuOpen(false); btn.focus();
        }
    });
    window.matchMedia("(min-width: 1100px)").addEventListener("change", () => setMenuOpen(false));
    document.addEventListener("pestlanguagechange", () => {
        setMenuOpen(!menu.classList.contains("hidden"));
        updateDestination();
    });
    if (country) country.addEventListener("change",updateDestination);
    updateDestination();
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
        const region = country && country.value;
        if (!phones[region]) {
            if (country) country.reportValidity();
            return;
        }
        const values = [document.getElementById("form-name").value.trim(),
            document.getElementById("form-phone").value.trim(), serviceField.value.trim(),
            document.getElementById("form-message").value.trim()];
        const lang = locale();
        const opening = cleaning ? (lang === "es" ? "¡Hola, NS Prestadora de Servicios!" : "Olá, NS Prestadora de Serviços!") :
            lang === "es" ? "¡Hola, Rei das Pragas! Quisiera solicitar un presupuesto de control de plagas." :
                "Olá, Rei das Pragas! Gostaria de pedir um orçamento de controlo de pragas.";
        const labels = lang === "es" ? ["Nombre","Teléfono","Servicio","Mensaje"] : ["Nome","Telemóvel","Serviço","Mensagem"];
        const countryLine = "*" + (lang === "es" ? "País del servicio" : "País do serviço") + ":* " + countryNames[lang][region] + "\n";
        const text = opening + "\n\n" + countryLine + labels.map((label,i) => `*${label}:* ${values[i]}`).join("\n");
        // Mede a intenção de envio; não confirma a entrega no WhatsApp.
        try {
            if (window._paq && typeof window._paq.push === "function") {
                window._paq.push(["trackEvent", "Formulario", "CliqueEnviar", cleaning ? "limpeza" : "controle_pragas"]);
            }
        } catch {
            // Uma falha nas estatísticas nunca impede a abertura do WhatsApp.
        }
        window.open(`https://wa.me/${phones[region]}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });
    const chooser = document.getElementById("contact-chooser");
    if (chooser) {
        document.querySelectorAll("[data-choose-contact]").forEach(link => link.addEventListener("click", event => {
            if (typeof chooser.showModal !== "function") return;
            event.preventDefault();
            chooser.showModal();
        }));
        document.getElementById("close-contact-chooser").addEventListener("click", () => chooser.close());
        chooser.querySelectorAll("a").forEach(link => link.addEventListener("click", () => chooser.close()));
    }
    const privacy = document.getElementById("privacidade");
    document.getElementById("privacy-link").addEventListener("click", event => {
        if (typeof privacy.showModal !== "function") return;
        event.preventDefault(); privacy.showModal();
    });
    document.getElementById("close-privacy").addEventListener("click", () => privacy.close());
})();
