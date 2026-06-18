/**
 * Ponto de entrada da aplicação: instancia services, views e
 * controllers, e conecta a navegação entre as abas (telas).
 */
(function () {
  function setupNavigation() {
    const tabs = document.querySelectorAll("[data-tab-target]");
    const panels = document.querySelectorAll("[data-tab-panel]");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tabTarget;

        tabs.forEach((t) => t.classList.toggle("tab--active", t === tab));
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.tabPanel !== target;
        });
      });
    });
  }

  function bootstrap() {
    const productService = new ProductService();
    const movementService = new MovementService(productService);
    const exportService = new ExportService(productService, movementService);
    const backupService = new BackupService(productService, movementService);

    const toastView = new ToastView();
    const productTableView = new ProductTableView();
    const productFormView = new ProductFormView();
    const movementFormView = new MovementFormView();
    const dashboardView = new DashboardView();

    const productController = new ProductController({
      productService,
      tableView: productTableView,
      formView: productFormView,
      toastView,
      eventBus,
    });

    const movementController = new MovementController({
      productService,
      movementService,
      formView: movementFormView,
      toastView,
      eventBus,
    });

    const dashboardController = new DashboardController({
      productService,
      movementService,
      dashboardView,
      eventBus,
    });

    const exportController = new ExportController({ exportService, toastView });
    const backupController = new BackupController({
      backupService,
      toastView,
      eventBus,
    });

    productController.init();
    dashboardController.init();
    void movementController;
    void exportController;
    void backupController;

    setupNavigation();
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
