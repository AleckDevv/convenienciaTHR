/**
 * Controller responsável pelas ações de backup: exportar todo o
 * estoque para JSON e restaurar a partir de um arquivo JSON.
 */
(function () {
  class BackupController {
    constructor({ backupService, toastView, eventBus }) {
      this.backupService = backupService;
      this.toastView = toastView;
      this.eventBus = eventBus;

      this.exportButton = document.getElementById("btn-export-backup");
      this.importButton = document.getElementById("btn-import-backup");
      this.importInput = document.getElementById("import-backup-input");

      this.exportButton.addEventListener("click", () => this.handleExport());
      this.importButton.addEventListener("click", () => this.importInput.click());
      this.importInput.addEventListener("change", (event) =>
        this.handleImport(event),
      );
    }

    handleExport() {
      try {
        this.backupService.exportBackup();
        this.toastView.success("Backup exportado com sucesso.");
      } catch (error) {
        this.toastView.error("Não foi possível exportar o backup.");
      }
    }

    async handleImport(event) {
      const [file] = event.target.files;
      event.target.value = "";
      if (!file) return;

      const confirmed = window.confirm(
        "Importar este backup irá substituir todos os produtos e movimentações atualmente salvos neste navegador. Deseja continuar?",
      );
      if (!confirmed) return;

      try {
        const result = await this.backupService.importBackup(file);
        this.toastView.success(
          `Backup restaurado: ${result.produtos} produto(s) e ${result.movimentacoes} movimentação(ões).`,
        );
        this.eventBus.emit("data:changed");
      } catch (error) {
        this.toastView.error(
          error.message || "Não foi possível importar o backup.",
        );
      }
    }
  }

  window.BackupController = BackupController;
})();
