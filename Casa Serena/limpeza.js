'use strict';

// Menu móvel
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.site-nav');
const desktop = window.matchMedia('(min-width: 851px)');

function setMenuOpen(open) {
  menu.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenuOpen(false);
});
desktop.addEventListener('change', () => setMenuOpen(false));

// Animações de entrada quando os elementos chegam à área visível.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  revealItems.forEach((item) => {
    item.classList.add('will-reveal');
    observer.observe(item);
    // O conteúdo permanece visível quando um elemento recebe foco pelo teclado.
    item.addEventListener('focusin', () => {
      item.classList.add('is-visible');
      observer.unobserve(item);
    });
  });
}

// Barra de progresso de leitura e botão para voltar ao topo.
const progress = document.querySelector('.reading-progress');
const backToTop = document.querySelector('.back-to-top');
let scrollFrame = 0;

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  progress.style.transform = `scaleX(${ratio})`;
  backToTop.classList.toggle('is-visible', window.scrollY > 650);
  scrollFrame = 0;
}

function requestScrollUpdate() {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);
window.addEventListener('load', requestScrollUpdate);
updateScroll();

backToTop.addEventListener('click', (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

// Formulário de orçamento: prepara a mensagem e abre a conversa no WhatsApp.
const whatsappNumber = '5521998870597';
const form = document.querySelector('#quote-form');
const serviceField = document.querySelector('#service-field');
const lisbonCheck = document.querySelector('#lisbon-check');
const confirmation = lisbonCheck.querySelector('input');
const preview = document.querySelector('#request-preview');
const requestText = document.querySelector('#request-text');
const whatsappLink = document.querySelector('#whatsapp-request');
const formStatus = document.querySelector('#form-status');
let preparedRequest = '';

function updateLisbonConfirmation() {
  const needsLisbon = serviceField.value === 'Desinfestação em Lisboa' || serviceField.value === 'Ambos os serviços';
  lisbonCheck.hidden = !needsLisbon;
  confirmation.required = needsLisbon;
  if (!needsLisbon) confirmation.checked = false;
}

if (form.dataset.defaultService) serviceField.value = form.dataset.defaultService;
serviceField.addEventListener('change', updateLisbonConfirmation);
updateLisbonConfirmation();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('nome')).trim();
  const contact = String(data.get('contacto')).trim();
  const address = String(data.get('localidade')).trim();
  const message = String(data.get('mensagem')).trim();

  const fields = [
    [form.elements.nome, name],
    [form.elements.contacto, contact],
    [form.elements.localidade, address],
    [form.elements.mensagem, message],
  ];

  for (const [field, value] of fields) {
    if (!value) {
      field.setCustomValidity('Preencha este campo.');
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
      return;
    }
  }

  const requestLines = [
    'Pedido de orçamento — Rei das Pragas Lisboa Controlo',
    '',
    `Nome: ${name}`,
    `Contacto: ${contact}`,
    `Serviço: ${data.get('servico')}`,
    `Localidade: ${address}`,
  ];
  if (confirmation.required) requestLines.push('Local de desinfestação: concelho de Lisboa (confirmado).');
  requestLines.push('', 'Descrição:', message);
  preparedRequest = requestLines.join('\n');
  whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(preparedRequest)}`;
  requestText.textContent = preparedRequest;
  formStatus.textContent = '';
  form.hidden = true;
  preview.hidden = false;
  document.querySelector('#preview-title').focus();
  requestScrollUpdate();
  window.open(whatsappLink.href, '_blank', 'noopener,noreferrer');
});

document.querySelector('#edit-request').addEventListener('click', () => {
  preview.hidden = true;
  form.hidden = false;
  form.elements.nome.focus();
  requestScrollUpdate();
});

document.querySelector('#download-request').addEventListener('click', () => {
  const file = new Blob(['\uFEFF', preparedRequest], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pedido-orcamento-rei-das-pragas-lisboa-controlo.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  formStatus.textContent = 'O ficheiro está pronto a descarregar.';
});

document.querySelector('#copy-request').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(preparedRequest);
    formStatus.textContent = 'Pedido copiado.';
  } catch {
    // Alternativa quando a área de transferência não está disponível em ficheiros locais.
    const range = document.createRange();
    range.selectNodeContents(requestText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    formStatus.textContent = 'Texto selecionado. Prima Ctrl+C para o copiar.';
  }
});

// Ano apresentado no rodapé.
document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});
