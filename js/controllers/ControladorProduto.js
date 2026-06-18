/**
 * Controller responsável pelo CRUD de produtos, pesquisa/filtro
 * e disparo das ações de entrada/saída (delegadas ao MovementController
 * via barramento de eventos).
 */
(function () {
  class ProductController {
    constructor({ productService, tableView, formView, toastView, eventBus }) {
      this.productService = productService;
      this.tableView = tableView;
      this.formView = formView;
      this.toastView = toastView;
      this.eventBus = eventBus;

      this.tableView.onEdit = (id) => this.handleEdit(id);
      this.tableView.onDelete = (id) => this.handleDelete(id);
      this.tableView.onEntrada = (id) =>
        this.eventBus.emit("movement:open", { productId: id, tipo: "entrada" });
      this.tableView.onSaida = (id) =>
        this.eventBus.emit("movement:open", { productId: id, tipo: "saida" });

      this.tableView.bindSearch((filters) => this.refresh(filters));
      this.tableView.bindLowStockFilter((filters) => this.refresh(filters));
      this.formView.bindSubmit((data) => this.handleSubmit(data));

      this.eventBus.on("data:changed", () => this.refresh());
    }

    init() {
      this.refresh();
    }

    refresh(filters = this.tableView.getFilters()) {
      const products = this.productService.search(filters);
      this.tableView.render(products);
    }

    handleSubmit(data) {
      const { valid, errors } = validateProduct(data);
      if (!valid) {
        this.formView.showErrors(errors);
        return;
      }

      try {
        if (data.id) {
          this.productService.update(data.id, data);
          this.toastView.success("Produto atualizado com sucesso.");
        } else {
          this.productService.create(data);
          this.toastView.success("Produto cadastrado com sucesso.");
        }
        this.formView.close();
        this.refresh();
        this.eventBus.emit("data:changed");
      } catch (error) {
        this.formView.showErrors([error.message]);
      }
    }

    handleEdit(id) {
      const product = this.productService.getById(id);
      if (!product) {
        this.toastView.error("Produto não encontrado.");
        return;
      }
      this.formView.openForEdit(product);
    }

    handleDelete(id) {
      const product = this.productService.getById(id);
      if (!product) return;

      const confirmed = window.confirm(
        `Deseja realmente excluir o produto "${product.nome}"?`,
      );
      if (!confirmed) return;

      this.productService.delete(id);
      this.toastView.success("Produto excluído com sucesso.");
      this.refresh();
      this.eventBus.emit("data:changed");
    }
  }

  window.ProductController = ProductController;
})();
