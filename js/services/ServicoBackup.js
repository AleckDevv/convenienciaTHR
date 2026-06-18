/**
 * Camada de serviço responsável por exportar todo o estado do
 * localStorage (produtos + movimentações) para um arquivo JSON e
 * por restaurá-lo posteriormente. É a rede de segurança contra
 * perda de dados caso o navegador seja limpo ou trocado.
 */
(function () {
  const BACKUP_VERSION = 1;

  class BackupService {
    constructor(productService, movementService) {
      this.productService = productService;
      this.movementService = movementService;
    }

    exportBackup() {
      const payload = {
        app: "posto-thr-estoque",
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: {
          produtos: this.productService.getAll(),
          movimentacoes: this.movementService.getAll(),
        },
      };

      const json = JSON.stringify(payload, null, 2);
      downloadFile(
        [json],
        `posto-thr-backup-${timestamp()}.json`,
        "application/json",
      );
    }

    async importBackup(file) {
      const text = await file.text();

      let payload;
      try {
        payload = JSON.parse(text);
      } catch (error) {
        throw new Error("Arquivo inválido: não é um JSON válido.");
      }

      const produtos = payload?.data?.produtos;
      const movimentacoes = payload?.data?.movimentacoes;

      if (!Array.isArray(produtos) || !Array.isArray(movimentacoes)) {
        throw new Error("Arquivo de backup com estrutura inesperada.");
      }

      const produtosValidos = produtos.every(
        (item) => item && item.id && item.nome,
      );
      const movimentacoesValidas = movimentacoes.every(
        (item) => item && item.id && item.produtoId && item.tipo,
      );

      if (!produtosValidos || !movimentacoesValidas) {
        throw new Error("Arquivo de backup contém registros incompletos.");
      }

      this.productService.replaceAll(produtos);
      this.movementService.replaceAll(movimentacoes);

      return { produtos: produtos.length, movimentacoes: movimentacoes.length };
    }
  }

  window.BackupService = BackupService;
})();
