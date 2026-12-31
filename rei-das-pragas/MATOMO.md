# Matomo: visitas e intenção de envio

As páginas `home.html` (controlo de pragas) e `limpieza.html` (limpeza residencial) usam o mesmo site do Matomo, ID **1**.

## Configuração

O endereço do servidor está centralizado em `js/analytics.js`, na constante `MATOMO_URL`. Atualmente é um túnel temporário do Cloudflare. Se o túnel mudar de endereço, atualizar essa constante, aumentar a versão de `analytics.js` nos dois HTMLs e publicar novamente. Para uso contínuo, substituir pelo endereço HTTPS fixo do Matomo. O Cron no servidor também tem o endereço atual e precisa de ser atualizado quando esse endereço mudar.

Não colocar senhas ou tokens de administração do Matomo no JavaScript público. O ID do site e o endereço do rastreador são públicos.

## O que é registado

- Uma visualização de página por carregamento.
- Um evento no envio válido do formulário: categoria `Formulario`, ação `CliqueEnviar`, nome `controle_pragas` ou `limpeza`.
- O Matomo pode usar o IP recebido pelo servidor para estimar a região. O encaminhamento do IP e a base de geolocalização são configurações do servidor.

O evento mede **intenção de envio**, não uma mensagem entregue nem uma venda. O visitante continua a precisar de confirmar o envio na aplicação WhatsApp. Cliques repetidos podem gerar vários eventos e não representam necessariamente pessoas diferentes.

Nome, telefone, serviço escrito e mensagem do formulário não são enviados ao Matomo. A integração não ativa rastreamento automático de links, remove parâmetros e fragmentos das URLs registadas, desativa cookies analíticos e deteção de recursos do navegador, e respeita Do Not Track e Global Privacy Control. O servidor de análise continua a receber informações técnicas de acesso, incluindo o IP usado na estimativa de localização.

Se o rastreador não carregar ou falhar, o formulário continua a abrir o WhatsApp. Bloqueadores, preferências de privacidade, indisponibilidade do servidor ou do túnel podem impedir a contagem.

## Conferir no Matomo

1. Abrir cada página publicada e consultar o registo de visitas em tempo real no Matomo, no site ID 1.
2. Preencher o formulário com dados de teste e clicar em enviar. Não é necessário enviar a mensagem na aplicação WhatsApp para testar o evento.
3. Em **Comportamento → Eventos**, procurar `Formulario` / `CliqueEnviar` e separar os nomes `limpeza` e `controle_pragas`. Os relatórios agregados podem aguardar o próximo Cron; o registo de visitas permite conferir os eventos mais cedo.
4. Testar os dois países e a troca entre português e espanhol. O idioma não muda o identificador do serviço.

Os testes automáticos usam apenas Node.js, sem rede ou envio de mensagens:

```bash
node --test tests/matomo.test.cjs
```

Eles executam os scripts com uma simulação das APIs do navegador para verificar os eventos, a privacidade dos campos e a preservação do encaminhamento para o WhatsApp. Não substituem a confirmação de receção no Matomo real.
