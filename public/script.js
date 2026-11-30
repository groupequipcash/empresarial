const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
menuButton?.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});
menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menu');
}));
document.querySelector('#year').textContent = new Date().getFullYear();

const form = document.querySelector('#interest-form');
const formMessage = document.querySelector('#form-message');
const formButton = form.querySelector('button[type="submit"]');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const payload = {
    nome: String(data.get('nome') || '').trim(),
    empresa: String(data.get('empresa') || '').trim(),
    email: String(data.get('email') || '').trim(),
    telefone: String(data.get('telefone') || '').trim(),
    segmento: String(data.get('segmento') || ''),
    website: String(data.get('website') || ''),
    consentimento: data.get('consentimento') === 'on'
  };
  formButton.disabled = true;
  formMessage.className = 'form-message';
  formMessage.textContent = 'Enviando sua solicitação…';
  try {
    const response = await fetch('/api/interesse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Não foi possível enviar agora. Tente novamente.');
    form.reset();
    formMessage.className = 'form-message success';
    formMessage.textContent = 'Solicitação registrada com sucesso! Obrigado pelo interesse.';
  } catch (error) {
    formMessage.className = 'form-message error';
    formMessage.textContent = error.message || 'Não foi possível enviar agora. Tente novamente.';
  } finally {
    formButton.disabled = false;
  }
});
