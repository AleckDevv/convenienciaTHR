/**
 * View responsável pelo modal de registro de movimentação
 * (entrada ou saída) de estoque.
 */
(function () {
  class MovementFormView {
    constructor() {
      this.modal = document.getElementById('movement-modal');
      this.form = document.getElementById('movement-form');
      this.title = document.getElementById('movement-modal-title');
      this.errorsBox = document.getElementById('movement-form-errors');
      this.currentStockLabel = document.getElementById('movement-current-stock');

      this.fields = {
        produtoId: document.getElementById('movement-produto-id'),
        tipo: document.getElementById('movement-tipo'),
        quantidade: document.getElementById('movement-quantidade'),
        observacao: document.getElementById('movement-observacao'),
      };

      document.getElementById('movement-modal-close').addEventListener('click', () => this.close());
      document.getElementById('movement-modal-cancel').addEventListener('click', () => this.close());
      this.modal.addEventListener('click', (event) => {
        if (event.target === this.modal) this.close();
      });
    }

    bindSubmit(handler) {
      this.form.addEventListener('submit', (event) => {
        event.preventDefault();
        handler(this.getData());
      });
    }

    open(product, tipo) {
      this.form.reset();
      this.fields.produtoId.value = product.id;
      this.fields.tipo.value = tipo;
      this.title.textContent = tipo === 'entrada' ? `Entrada de estoque — ${product.nome}` : `Saída de estoque — ${product.nome}`;
      this.currentStockLabel.textContent = `Estoque atual: ${product.quantidade} unidade(s)`;
      this.clearErrors();
      this.modal.hidden = false;
      this.fields.quantidade.focus();
    }

    getData() {
      return {
        produtoId: this.fields.produtoId.value,
        tipo: this.fields.tipo.value,
        quantidade: this.fields.quantidade.value,
        observacao: this.fields.observacao.value.trim(),
      };
    }

    showErrors(errors) {
      this.errorsBox.hidden = errors.length === 0;
      this.errorsBox.innerHTML = errors.map((error) => `<li>${error}</li>`).join('');
    }

    clearErrors() {
      this.errorsBox.hidden = true;
      this.errorsBox.innerHTML = '';
    }

    close() {
      this.modal.hidden = true;
      this.form.reset();
      this.clearErrors();
    }
  }

  window.MovementFormView = MovementFormView;
})();
