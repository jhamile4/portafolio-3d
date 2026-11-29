/**
 * Micro-interacción: clic en el correo = se copia al portapapeles y aparece un aviso.
 * Si el navegador no permite copiar, abre el cliente de correo.
 */
export function initCopyEmail() {
  const toast = document.querySelector('.toast');
  let timer;

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(email);
        toast.textContent = 'Correo copiado ✓';
        toast.classList.add('is-visible');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });
}
