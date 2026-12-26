/* Contact Form Validation, Package Pre-selection, and Clipboard Export */
import { I18N } from './i18n.js';

export function initContact() {
  const form = document.getElementById('f');
  const fn = document.getElementById('fn');
  const fc = document.getElementById('fc');
  const fs = document.getElementById('fs');
  const fb = document.getElementById('fb');
  const out = document.getElementById('out');
  const pre = document.getElementById('pre');
  const waSend = document.getElementById('waSend');
  const copyBtn = document.getElementById('copy');
  const statusEl = document.getElementById('formStatus');
  const WA_NUMBER = '201024235205';

  function getMsg(key, fallback) {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    return (I18N[lang] && I18N[lang][key]) || fallback;
  }

  document.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (fs) fs.selectedIndex = Number(btn.dataset.pick) || 0;
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = [fn, fc, fb];
      let valid = true;

      fields.forEach((field) => {
        const ok = Boolean(field && field.value.trim());
        if (field) field.setAttribute('aria-invalid', String(!ok));
        if (!ok) valid = false;
      });

      if (!valid) {
        if (statusEl) {
          statusEl.className = 'form-status';
          statusEl.textContent = getMsg('formErr', 'Please enter your name, contact info, and a short project brief.');
        }
        const firstBad = fields.find((f) => f && f.getAttribute('aria-invalid') === 'true');
        if (firstBad) firstBad.focus();
        return;
      }

      if (statusEl) {
        statusEl.className = 'form-status ok';
        statusEl.textContent = getMsg('formOk', 'Your inquiry summary is ready below — copy and send it.');
      }

      if (pre && out) {
        const msg =
          `SMH Inquiry\n` +
          `Name: ${fn.value.trim()}\n` +
          `Contact: ${fc.value.trim()}\n` +
          `Service: ${fs ? fs.options[fs.selectedIndex].text : ''}\n` +
          `Brief: ${fb.value.trim()}`;
        pre.textContent = msg;
        if (waSend) waSend.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
        out.classList.add('on');
      }
    });
  }

  if (copyBtn && pre) {
    copyBtn.addEventListener('click', () => {
      const text = pre.textContent;
      const onSuccess = () => {
        if (statusEl) {
          statusEl.className = 'form-status ok';
          statusEl.textContent = getMsg('copied', 'Summary copied to clipboard.');
        }
      };

      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(() => {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          onSuccess();
        });
      }
    });
  }
}
