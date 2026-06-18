/**
 * Camada de serviço responsável pelo histórico de movimentações
 * de estoque (entradas e saídas). Depende do ProductService para
 * efetivamente atualizar a quantidade do produto envolvido.
 */
(function () {
  const STORAGE_KEY = "thr_movements";
  const LEGACY_STORAGE_KEYS = ["posto-thr:movimentacoes"];

  class MovementService {
    constructor(productService) {
      this.storage = new StorageService(STORAGE_KEY, LEGACY_STORAGE_KEYS);
      this.productService = productService;
    }

    getAll() {
      return this.storage
        .getAll()
        .map((item) => new Movement(item))
        .sort((a, b) => new Date(b.data) - new Date(a.data));
    }

    getByProduct(produtoId) {
      return this.getAll().filter((movement) => movement.produtoId === produtoId);
    }

    register({ produtoId, tipo, quantidade, observacao = "" }) {
      const product = this.productService.getById(produtoId);
      if (!product) {
        throw new Error("Produto não encontrado.");
      }

      const delta = tipo === "entrada" ? Number(quantidade) : -Number(quantidade);
      this.productService.adjustQuantity(produtoId, delta);

      const movements = this.storage.getAll();
      const movement = new Movement({
        id: generateId("mov"),
        produtoId,
        produtoNome: product.nome,
        tipo,
        quantidade: Number(quantidade),
        data: new Date().toISOString(),
        observacao,
      });
      movements.push(movement);
      this.storage.saveAll(movements);
      return movement;
    }

    getRecent(limit = 5) {
      return this.getAll().slice(0, limit);
    }

    /**
     * Substitui integralmente as movimentações armazenadas. Usado pela
     * restauração de backup.
     */
    replaceAll(items) {
      const movements = items.map((item) => new Movement(item));
      this.storage.saveAll(movements);
      return movements;
    }
  }

  window.MovementService = MovementService;
})();
