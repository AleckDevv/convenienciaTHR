/**
 * View responsável pelo modal de cadastro/edição de produto.
 * Apenas lê/escreve no DOM; toda regra de negócio fica no controller.
 */
(function () {
  class ProductFormView {
    constructor() {
      this.modal = document.getElementById('product-modal');
      this.form = document.getElementById('product-form');
      this.title = document.getElementById('product-modal-title');
      this.errorsBox = document.getElementById('product-form-errors');

      this.fields = {
        id: document.getElementById('product-id'),
        nome: document.getElementById('product-nome'),
        preco: document.getElementById('product-preco'),
        quantidade: document.getElementById('product-quantidade'),
        quantidadeMinima: document.getElementById('product-quantidade-minima'),
      };

      document.getElementById('btn-new-product').addEventListener('click', () => this.openForCreate());
      document.getElementById('product-modal-close').addEventListener('click', () => this.close());
      document.getElementById('product-modal-cancel').addEventListener('click', () => this.close());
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

    openForCreate() {
      this.form.reset();
      this.fields.id.value = '';
      this.title.textContent = 'Novo Produto';
      this.clearErrors();
      this.open();
    }

    openForEdit(product) {
      this.fields.id.value = product.id;
      this.fields.nome.value = product.nome;
      this.fields.preco.value = product.preco;
      this.fields.quantidade.value = product.quantidade;
      this.fields.quantidadeMinima.value = product.quantidadeMinima;
      this.title.textContent = 'Editar Produto';
      this.clearErrors();
      this.open();
    }

    getData() {
      return {
        id: this.fields.id.value || null,
        nome: this.fields.nome.value.trim(),
        preco: this.fields.preco.value,
        quantidade: this.fields.quantidade.value,
        quantidadeMinima: this.fields.quantidadeMinima.value,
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

    open() {
      this.modal.hidden = false;
      this.fields.nome.focus();
    }

    close() {
      this.modal.hidden = true;
      this.form.reset();
      this.clearErrors();
    }
  }

  window.ProductFormView = ProductFormView;
})();
