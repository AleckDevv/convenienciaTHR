/**
 * Controller responsável por disparar a exportação do relatório
 * de estoque (produtos + movimentações) para Excel.
 */
(function () {
  class ExportController {
    constructor({ exportService, toastView }) {
      this.exportService = exportService;
      this.toastView = toastView;

      document
        .getElementById("btn-export-excel")
        .addEventListener("click", () => this.handleExport());
    }

    handleExport() {
      try {
        this.exportService.exportToExcel();
        this.toastView.success("Relatório exportado com sucesso.");
      } catch (error) {
        this.toastView.error("Não foi possível exportar o relatório.");
      }
    }
  }

  window.ExportController = ExportController;
})();
