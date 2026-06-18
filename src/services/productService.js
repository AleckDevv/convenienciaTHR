import { generateId } from "../utils/helpers";

export function createProduct(products, data) {
  const product = {
    id: generateId("prod"),
    nome: data.nome,
    preco: Number(data.preco),
    quantidade: Number(data.quantidade),
    quantidadeMinima: Number(data.quantidadeMinima),
    dataCadastro: new Date().toISOString(),
  };
  return { products: [...products, product], product };
}

export function updateProduct(products, id, data) {
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) return { products, product: null };

  const updated = {
    ...products[index],
    nome: data.nome,
    preco: Number(data.preco),
    quantidade: Number(data.quantidade),
    quantidadeMinima: Number(data.quantidadeMinima),
  };

  const next = [...products];
  next[index] = updated;
  return { products: next, product: updated };
}

export function deleteProduct(products, id) {
  return products.filter((product) => product.id !== id);
}

/**
 * Ajusta a quantidade em estoque de um produto somando um delta
 * (positivo para entrada, negativo para saída). Lança erro se o
 * resultado ficar negativo.
 */
export function adjustQuantity(products, id, delta) {
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) return { products, product: null };

  const newQuantity = products[index].quantidade + delta;
  if (newQuantity < 0) {
    throw new Error("Quantidade insuficiente em estoque para esta saída.");
  }

  const next = [...products];
  next[index] = { ...next[index], quantidade: newQuantity };
  return { products: next, product: next[index] };
}

export function searchProducts(
  products,
  { term = "", somenteBaixoEstoque = false } = {},
) {
  const normalizedTerm = term.trim().toLowerCase();
  return products.filter((product) => {
    const matchesTerm =
      !normalizedTerm || product.nome.toLowerCase().includes(normalizedTerm);
    const matchesEstoque =
      !somenteBaixoEstoque || product.quantidade <= product.quantidadeMinima;
    return matchesTerm && matchesEstoque;
  });
}
