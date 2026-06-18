/**
 * Modelo de domínio Movimentação de estoque (entrada ou saída).
 */
(function () {
  class Movement {
    constructor({
      id,
      produtoId,
      produtoNome,
      tipo,
      quantidade,
      data,
      observacao = "",
    }) {
      this.id = id;
      this.produtoId = produtoId;
      this.produtoNome = produtoNome;
      this.tipo = tipo; // 'entrada' | 'saida'
      this.quantidade = Number(quantidade);
      this.data = data || new Date().toISOString();
      this.observacao = observacao;
    }
  }

  window.Movement = Movement;
})();
