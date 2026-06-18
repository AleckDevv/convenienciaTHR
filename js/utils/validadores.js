/**
 * Validações da camada de formulário. Centralizadas aqui para que
 * regras de negócio do produto não fiquem espalhadas pelas views.
 */
(function () {
  function validateProduct(data) {
    const errors = [];

    if (!data.nome || data.nome.trim().length < 2) {
      errors.push("O nome do produto deve ter ao menos 2 caracteres.");
    }

    if (
      data.preco === "" ||
      data.preco === null ||
      Number.isNaN(Number(data.preco)) ||
      Number(data.preco) < 0
    ) {
      errors.push(
        "O preço de venda deve ser um número válido maior ou igual a zero.",
      );
    }

    if (
      data.quantidade === "" ||
      data.quantidade === null ||
      Number.isNaN(Number(data.quantidade)) ||
      Number(data.quantidade) < 0
    ) {
      errors.push(
        "A quantidade em estoque deve ser um número válido maior ou igual a zero.",
      );
    }

    if (
      data.quantidadeMinima === "" ||
      data.quantidadeMinima === null ||
      Number.isNaN(Number(data.quantidadeMinima)) ||
      Number(data.quantidadeMinima) < 0
    ) {
      errors.push(
        "A quantidade mínima deve ser um número válido maior ou igual a zero.",
      );
    }

    return { valid: errors.length === 0, errors };
  }

  function validateMovement(data) {
    const errors = [];

    if (!data.produtoId) {
      errors.push("Selecione um produto.");
    }

    if (
      !data.quantidade ||
      Number.isNaN(Number(data.quantidade)) ||
      Number(data.quantidade) <= 0
    ) {
      errors.push("A quantidade deve ser um número maior que zero.");
    }

    if (!data.tipo || !["entrada", "saida"].includes(data.tipo)) {
      errors.push("Tipo de movimentação inválido.");
    }

    return { valid: errors.length === 0, errors };
  }

  window.validateProduct = validateProduct;
  window.validateMovement = validateMovement;
})();
