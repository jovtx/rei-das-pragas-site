const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const base = path.join(__dirname, '../rei-das-pragas');
const analytics = fs.readFileSync(path.join(base,'js/analytics.js'),'utf8');
const site = fs.readFileSync(path.join(base,'js/site.js'),'utf8');
const plain = value => JSON.parse(JSON.stringify(value));

function fixture({cleaning=false, lang='pt-PT', dnt=null, gpc=false, protocol='https:'}={}) {
    const elements = new Map();
    function element(id) {
        if (!elements.has(id)) elements.set(id, {
            value:'', textContent:'', listeners:{}, validityChecks:0,
            addEventListener(type,callback){this.listeners[type]=callback;},
            reportValidity(){this.validityChecks++;return false;},
            setAttribute(){},focus(){},showModal(){},close(){},
            querySelectorAll(){return [];},
            classList:{contains(){return true;},toggle(){}},
        });
        return elements.get(id);
    }
    const appended = [];
    const opened = [];
    const pathname = '/rei-das-pragas/'+(cleaning?'limpieza.html':'home.html');
    const document = {
        body:{classList:{contains: name => name==='cleaning-page' && cleaning}},
        documentElement:{lang},
        referrer:'https://search.test/busca?nome=ReferenciaPrivada#mensagem',
        getElementById:element,
        querySelectorAll(){return [];},
        addEventListener(){},
        createElement(){return {};},
        head:{appendChild(script){appended.push(script);}},
    };
    const window = {
        location:{protocol,origin:'https://site.test',pathname,search:'?nome=NomePrivado',hash:'#MensagemPrivada'},
        matchMedia(){return {matches:false,addEventListener(){}};},
        open(...args){opened.push(args);},
    };
    const context = vm.createContext({window,document,navigator:{doNotTrack:dnt,globalPrivacyControl:gpc},URL});
    vm.runInContext(analytics,context);
    vm.runInContext(site,context);
    function submit(country='pt') {
        element('form-country').value=country;
        element('form-name').value='Nome privado 123';
        element('form-phone').value='+351 912 345 678';
        element('form-service').value='Serviço privado 456';
        element('form-message').value='Mensagem privada 789';
        element('contact-form').listeners.submit({preventDefault(){}});
    }
    return {context,window,document,element,appended,opened,submit,pathname};
}

for (const cleaning of [false,true]) {
    const service=cleaning?'limpeza':'controle_pragas';
    test(service+': página vista uma vez, sem cookies e sem parâmetros privados',()=>{
        const f=fixture({cleaning});
        const commands=plain(f.window._paq);
        assert.equal(commands.filter(c=>c[0]==='trackPageView').length,1);
        assert.equal(commands.find(c=>c[0]==='setSiteId')[1],'1');
        assert.equal(commands.find(c=>c[0]==='setTrackerUrl')[1],'https://managed-cottages-dog-reload.trycloudflare.com/matomo.php');
        assert.equal(commands.find(c=>c[0]==='setCustomUrl')[1],'https://site.test'+f.pathname);
        assert.equal(commands.find(c=>c[0]==='setReferrerUrl')[1],'https://search.test/busca');
        assert(commands.some(c=>c[0]==='disableCookies'));
        assert(commands.some(c=>c[0]==='disableBrowserFeatureDetection'));
        assert(!commands.some(c=>c[0]==='enableLinkTracking'));
        assert(!JSON.stringify(commands).includes('Privad'));
        assert.equal(f.appended.length,1);
        assert.equal(f.appended[0].referrerPolicy,'no-referrer');
        vm.runInContext(analytics,f.context);
        assert.equal(f.appended.length,1);
        assert.equal(f.window._paq.filter(c=>c[0]==='trackPageView').length,1);
    });
    test(service+': um evento por envio válido; mensagens mantidas fora do Matomo',()=>{
        const f=fixture({cleaning});
        for (const lang of ['pt-PT','es-ES']) {
            f.document.documentElement.lang=lang;
            for (const country of ['pt','es']) {
                f.submit(country);
                const events=plain(f.window._paq).filter(c=>c[0]==='trackEvent');
                assert.equal(events.length,f.opened.length);
                assert.deepEqual(events.at(-1),['trackEvent','Formulario','CliqueEnviar',service]);
                const whatsapp=new URL(f.opened.at(-1)[0]);
                assert.equal(whatsapp.hostname,'wa.me');
                assert.equal(whatsapp.pathname,'/'+(country==='es'?'34610350355':cleaning?'351926602850':'351966352014'));
                assert(whatsapp.searchParams.get('text').includes('Nome privado 123'));
                assert(whatsapp.searchParams.get('text').includes('Mensagem privada 789'));
                assert(!JSON.stringify(f.window._paq).includes('privado'));
                assert(!JSON.stringify(f.window._paq).includes('+351 912'));
            }
        }
    });
    test(service+': país inválido não abre WhatsApp nem gera evento',()=>{
        const f=fixture({cleaning});
        f.submit('');
        assert.equal(f.opened.length,0);
        assert.equal(f.window._paq.filter(c=>c[0]==='trackEvent').length,0);
        assert.equal(f.element('form-country').validityChecks,1);
    });
    test(service+': falha do rastreador não impede o WhatsApp',()=>{
        const f=fixture({cleaning});
        f.window._paq={push(){throw new Error('Rastreador indisponível');}};
        assert.doesNotThrow(()=>f.submit());
        assert.equal(f.opened.length,1);
    });
    for (const options of [{dnt:'1'},{gpc:true},{protocol:'file:'}]) {
        test(service+': respeita privacidade ou arquivo local '+JSON.stringify(options),()=>{
            const f=fixture({cleaning,...options});
            assert.equal(f.window._paq,undefined);
            assert.equal(f.appended.length,0);
            f.submit();
            assert.equal(f.opened.length,1);
        });
    }
    test(service+': integração presente no HTML correto e validação nativa preservada',()=>{
        const html=fs.readFileSync(path.join(base,cleaning?'limpieza.html':'home.html'),'utf8');
        assert.equal((html.match(/src="js\/analytics\.js\?v=16"/g)||[]).length,1);
        assert(html.indexOf('js/analytics.js')<html.indexOf('js/site.js'));
        assert(html.includes('src="js/site.js?v=16" defer'));
        assert(html.includes('name="'+(cleaning?'nombre':'nome')+'"'));
        assert(!html.includes('novalidate'));
        assert(html.includes('type="submit"'));
        assert(html.includes('sin cookies analíticas'));
        assert(html.includes('sem cookies analíticos'));
    });
}
