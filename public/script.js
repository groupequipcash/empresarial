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
const phoneInput = form.querySelector('input[name="telefone"]');

function formatPhone(digits) {
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function caretAfterDigits(value, count) {
  if (!count) return value ? 1 : 0;
  let seen = 0;
  for (let i = 0; i < value.length; i++) {
    if (/\d/.test(value[i]) && ++seen === count) {
      if (count === 2 && value[i + 1] === ')') return i + 3;
      if (count === 7 && value[i + 1] === '-') return i + 2;
      return i + 1;
    }
  }
  return value.length;
}

let previousPhoneDigits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
phoneInput.value = formatPhone(previousPhoneDigits);
phoneInput.addEventListener('input', event => {
  const raw = phoneInput.value;
  let digitsBeforeCaret = raw.slice(0, phoneInput.selectionStart ?? raw.length).replace(/\D/g, '').length;
  let digits = raw.replace(/\D/g, '').slice(0, 11);

  // If Backspace/Delete removed only mask punctuation, remove the adjacent digit too.
  if (event.inputType?.startsWith('delete') && digits === previousPhoneDigits && digits.length) {
    const position = event.inputType === 'deleteContentForward' ? digitsBeforeCaret : digitsBeforeCaret - 1;
    if (position >= 0 && position < digits.length) {
      digits = digits.slice(0, position) + digits.slice(position + 1);
      digitsBeforeCaret = position;
    }
  }

  previousPhoneDigits = digits;
  phoneInput.value = formatPhone(digits);
  phoneInput.setSelectionRange(caretAfterDigits(phoneInput.value, digitsBeforeCaret), caretAfterDigits(phoneInput.value, digitsBeforeCaret));
});
form.addEventListener('reset', () => { previousPhoneDigits = ''; });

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

