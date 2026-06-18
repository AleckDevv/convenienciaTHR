/**
 * Modelo de domínio Produto.
 * Mantém apenas a forma dos dados e regras intrínsecas ao produto,
 * sem conhecimento sobre como é persistido ou exibido.
 */
(function () {
  class Product {
    constructor({ id, nome, preco, quantidade, quantidadeMinima, dataCadastro }) {
      this.id = id;
      this.nome = nome;
      this.preco = Number(preco);
      this.quantidade = Number(quantidade);
      this.quantidadeMinima = Number(quantidadeMinima);
      this.dataCadastro = dataCadastro || new Date().toISOString();
    }

    isLowStock() {
      return this.quantidade <= this.quantidadeMinima;
    }

    totalValue() {
      return this.preco * this.quantidade;
    }
  }

  window.Product = Product;
})();
