/**
 * Camada de serviço responsável pelas regras de acesso e manipulação
 * dos produtos. Controllers nunca falam diretamente com o StorageService;
 * passam sempre por aqui.
 */
(function () {
  const STORAGE_KEY = "thr_products";
  const LEGACY_STORAGE_KEYS = ["posto-thr:produtos"];

  class ProductService {
    constructor() {
      this.storage = new StorageService(STORAGE_KEY, LEGACY_STORAGE_KEYS);
    }

    getAll() {
      return this.storage.getAll().map((item) => new Product(item));
    }

    getById(id) {
      return this.getAll().find((product) => product.id === id) || null;
    }

    create(data) {
      const products = this.getAll();
      const product = new Product({
        ...data,
        id: generateId("prod"),
        dataCadastro: new Date().toISOString(),
      });
      products.push(product);
      this.storage.saveAll(products);
      return product;
    }

    update(id, data) {
      const products = this.getAll();
      const index = products.findIndex((product) => product.id === id);
      if (index === -1) return null;

      const updated = new Product({
        ...products[index],
        ...data,
        id,
        dataCadastro: products[index].dataCadastro,
      });
      products[index] = updated;
      this.storage.saveAll(products);
      return updated;
    }

    delete(id) {
      const products = this.getAll().filter((product) => product.id !== id);
      return this.storage.saveAll(products);
    }

    /**
     * Ajusta a quantidade em estoque de um produto somando um delta
     * (positivo para entrada, negativo para saída).
     */
    adjustQuantity(id, delta) {
      const products = this.getAll();
      const index = products.findIndex((product) => product.id === id);
      if (index === -1) return null;

      const newQuantity = products[index].quantidade + delta;
      if (newQuantity < 0) {
        throw new Error("Quantidade insuficiente em estoque para esta saída.");
      }

      products[index].quantidade = newQuantity;
      this.storage.saveAll(products);
      return products[index];
    }

    search({ term = "", somenteBaixoEstoque = false } = {}) {
      const normalizedTerm = term.trim().toLowerCase();
      return this.getAll().filter((product) => {
        const matchesTerm =
          !normalizedTerm || product.nome.toLowerCase().includes(normalizedTerm);
        const matchesEstoque = !somenteBaixoEstoque || product.isLowStock();
        return matchesTerm && matchesEstoque;
      });
    }

    getLowStock() {
      return this.getAll().filter((product) => product.isLowStock());
    }

    /**
     * Substitui integralmente os produtos armazenados. Usado pela
     * restauração de backup.
     */
    replaceAll(items) {
      const products = items.map((item) => new Product(item));
      this.storage.saveAll(products);
      return products;
    }
  }

  window.ProductService = ProductService;
})();
