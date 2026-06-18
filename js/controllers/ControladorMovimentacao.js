/**
 * Controller responsável pelo registro de entradas e saídas de
 * estoque. Abre o modal quando solicitado via evento 'movement:open'
 * e notifica o restante da aplicação ao concluir uma movimentação.
 */
(function () {
  class MovementController {
    constructor({
      productService,
      movementService,
      formView,
      toastView,
      eventBus,
    }) {
      this.productService = productService;
      this.movementService = movementService;
      this.formView = formView;
      this.toastView = toastView;
      this.eventBus = eventBus;

      this.formView.bindSubmit((data) => this.handleSubmit(data));
      this.eventBus.on("movement:open", ({ productId, tipo }) =>
        this.open(productId, tipo),
      );
    }

    open(productId, tipo) {
      const product = this.productService.getById(productId);
      if (!product) {
        this.toastView.error("Produto não encontrado.");
        return;
      }
      this.formView.open(product, tipo);
    }

    handleSubmit(data) {
      const { valid, errors } = validateMovement(data);
      if (!valid) {
        this.formView.showErrors(errors);
        return;
      }

      try {
        this.movementService.register(data);
        const label =
          data.tipo === "entrada"
            ? "Entrada registrada com sucesso."
            : "Saída registrada com sucesso.";
        this.toastView.success(label);
        this.formView.close();
        this.eventBus.emit("data:changed");
      } catch (error) {
        this.formView.showErrors([error.message]);
      }
    }
  }

  window.MovementController = MovementController;
})();
