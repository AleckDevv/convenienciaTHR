import { generateId } from "../utils/helpers";

export function sortMovements(movements) {
  return [...movements].sort((a, b) => new Date(b.data) - new Date(a.data));
}

export function createMovement(
  movements,
  { produtoId, produtoNome, tipo, quantidade, observacao = "" },
) {
  const movement = {
    id: generateId("mov"),
    produtoId,
    produtoNome,
    tipo,
    quantidade: Number(quantidade),
    data: new Date().toISOString(),
    observacao,
  };
  return { movements: [...movements, movement], movement };
}

export function getRecent(movements, limit = 5) {
  return sortMovements(movements).slice(0, limit);
}
