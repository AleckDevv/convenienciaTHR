/**
 * View responsável por exibir mensagens de sucesso/erro (toasts).
 */
(function () {
  class ToastView {
    constructor(containerId = 'toast-container') {
      this.container = document.getElementById(containerId);
    }

    show(message, type = 'success', duration = 3500) {
      if (!this.container) return;

      const toast = document.createElement('div');
      toast.className = `toast toast--${type}`;
      toast.setAttribute('role', 'alert');
      toast.textContent = message;

      this.container.appendChild(toast);

      requestAnimationFrame(() => toast.classList.add('toast--visible'));

      setTimeout(() => {
        toast.classList.remove('toast--visible');
        toast.addEventListener('transitionend', () => toast.remove(), { once: true });
      }, duration);
    }

    success(message) {
      this.show(message, 'success');
    }

    error(message) {
      this.show(message, 'error');
    }
  }

  window.ToastView = ToastView;
})();
