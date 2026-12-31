/* Seletor manual PT-PT / ES-ES. O idioma não é usado para encaminhar o pedido. */
(() => {
    'use strict';
    const controls = [...document.querySelectorAll('[data-lang]')];
    if (!controls.length) return;
    const attrNames = ['aria-label','alt','title','placeholder','data-pest','data-service','content'];
    let saved;
    try { saved = localStorage.getItem('rei-das-pragas-language'); } catch (_) {}
    const query = new URLSearchParams(location.search).get('lang');
    const defaultLanguage = document.body.classList.contains('cleaning-page') ? 'es-ES' : 'pt-PT';
    const initial = query === 'es' ? 'es-ES' : query === 'pt' ? 'pt-PT' : ['pt-PT','es-ES'].includes(saved) ? saved : defaultLanguage;
    function selectLanguage(language, save = true) {
        const es = language === 'es-ES';
        const field = document.getElementById('form-service');
        const chosen = field && [...document.querySelectorAll('[data-pest], [data-service]')].find(c => (c.dataset.service || c.dataset.pest) === field.value);
        document.documentElement.lang = es ? 'es-ES' : 'pt-PT';
        document.querySelectorAll('[data-pt][data-es]').forEach(el => {
            el.textContent = el.getAttribute(es ? 'data-es' : 'data-pt');
        });
        for (const attr of attrNames) {
            document.querySelectorAll('[data-pt-' + attr + '][data-es-' + attr + ']').forEach(el => {
                el.setAttribute(attr,el.getAttribute((es ? 'data-es-' : 'data-pt-') + attr));
            });
        }
        if (chosen && field) field.value = chosen.dataset.service || chosen.dataset.pest;
        document.querySelectorAll('.nav-switch').forEach(link => {
            const url = new URL(link.href);
            url.searchParams.set('lang', es ? 'es' : 'pt');
            link.setAttribute('href', url.href);
        });
        controls.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === language)));
        if (save) {
            try { localStorage.setItem('rei-das-pragas-language',language); } catch (_) {}
            try {
                const url = new URL(location.href);
                url.searchParams.set('lang',es ? 'es' : 'pt');
                history.replaceState(null,'',url);
            } catch (_) {}
        }
        document.dispatchEvent(new Event('pestlanguagechange'));
    }
    controls.forEach(btn => btn.addEventListener('click',() => selectLanguage(btn.dataset.lang)));
    selectLanguage(initial,false);
})();
