/**
 * Controller responsável por calcular e exibir os indicadores
 * resumidos do estoque no dashboard.
 */
(function () {
  class DashboardController {
    constructor({ productService, movementService, dashboardView, eventBus }) {
      this.productService = productService;
      this.movementService = movementService;
      this.dashboardView = dashboardView;
      this.eventBus = eventBus;

      this.eventBus.on("data:changed", () => this.refresh());
    }

    init() {
      this.refresh();
    }

    refresh() {
      const products = this.productService.getAll();
      const lowStock = products.filter((product) => product.isLowStock());
      const valorEstoque = products.reduce(
        (sum, product) => sum + product.totalValue(),
        0,
      );

      this.dashboardView.renderStats({
        totalProdutos: products.length,
        valorEstoque,
        baixoEstoque: lowStock.length,
      });

      this.dashboardView.renderLowStock(lowStock);
      this.dashboardView.renderRecentMovements(this.movementService.getRecent(6));
    }
  }

  window.DashboardController = DashboardController;
})();
