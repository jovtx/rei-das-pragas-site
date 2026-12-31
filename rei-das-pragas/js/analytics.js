/* Matomo: acessos e cliques de envio, sem conteúdo dos formulários. */
(() => {
    "use strict";

    // Quando o túnel temporário mudar, atualizar apenas este endereço.
    const MATOMO_URL = "https://managed-cottages-dog-reload.trycloudflare.com/";
    const MATOMO_SITE_ID = "1";

    if (!/^https?:$/.test(window.location.protocol)) return;
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
    if (window.__serviceMatomoLoaded) return;
    window.__serviceMatomoLoaded = true;

    const queue = window._paq = window._paq || [];
    const cleaning = document.body.classList.contains("cleaning-page");

    // URLs sem parâmetros nem fragmentos evitam recolher dados escritos na URL.
    const pageUrl = window.location.origin + window.location.pathname;
    let referrerUrl = "";
    if (document.referrer) {
        try {
            const referrer = new URL(document.referrer);
            if (/^https?:$/.test(referrer.protocol)) {
                referrerUrl = referrer.origin + referrer.pathname;
            }
        } catch {
            // Referências inválidas não são incluídas nas estatísticas.
        }
    }

    queue.push(["disableCookies"]);
    queue.push(["setDoNotTrack", true]);
    queue.push(["disableBrowserFeatureDetection"]);
    queue.push(["setTrackerUrl", MATOMO_URL + "matomo.php"]);
    queue.push(["setSiteId", MATOMO_SITE_ID]);
    queue.push(["setCustomUrl", pageUrl]);
    queue.push(["setReferrerUrl", referrerUrl]);
    queue.push(["trackPageView", cleaning ? "Limpeza residencial" : "Controlo de pragas"]);

    // Não ativar enableLinkTracking: URLs do WhatsApp podem conter a mensagem.
    const script = document.createElement("script");
    script.async = true;
    script.src = MATOMO_URL + "matomo.js";
    script.referrerPolicy = "no-referrer";
    document.head.appendChild(script);
})();

