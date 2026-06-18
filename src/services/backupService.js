import { downloadFile, timestamp } from "../utils/fileExport";
import { sortMovements } from "./movementService";

const BACKUP_VERSION = 1;

export function exportBackup(products, movements) {
  const payload = {
    app: "posto-thr-estoque",
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      produtos: products,
      movimentacoes: sortMovements(movements),
    },
  };

  const json = JSON.stringify(payload, null, 2);
  downloadFile(
    [json],
    `posto-thr-backup-${timestamp()}.json`,
    "application/json",
  );
}

export async function importBackup(file) {
  const text = await file.text();

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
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

  return { produtos, movimentacoes };
}
