/**
 * Funções utilitárias genéricas reutilizadas pelo restante da aplicação.
 */
(function () {
  function generateId(prefix = "id") {
    const random = Math.random().toString(36).slice(2, 9);
    return `${prefix}-${Date.now()}-${random}`;
  }

  function formatCurrency(value) {
    const number = Number(value) || 0;
    return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function formatDate(isoString) {
    if (!isoString) return "-";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  function formatDateTime(isoString) {
    if (!isoString) return "-";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function debounce(fn, delay = 300) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }

  function escapeHtml(value) {
    const text = String(value ?? "");
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return text.replace(/[&<>"']/g, (char) => map[char]);
  }

  window.generateId = generateId;
  window.formatCurrency = formatCurrency;
  window.formatDate = formatDate;
  window.formatDateTime = formatDateTime;
  window.debounce = debounce;
  window.escapeHtml = escapeHtml;
})();
