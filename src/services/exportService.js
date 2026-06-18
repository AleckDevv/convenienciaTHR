import { downloadFile, timestamp } from "../utils/fileExport";
import { isLowStock, totalValue } from "../utils/helpers";
import { sortMovements } from "./movementService";

/**
 * Gera e baixa o relatório de estoque em formato compatível com o Excel.
 *
 * Não usamos nenhuma biblioteca externa: o arquivo é um documento
 * HTML (tabelas) servido com extensão/MIME do Excel, técnica
 * nativamente suportada pelo Microsoft Excel para importar dados
 * sem a necessidade de gerar um .xlsx binário real.
 */
const HEADER_STYLE =
  "background:#1d6f42;color:#ffffff;font-weight:bold;text-align:center;border:1px solid #0f4023;";

const CELL_FORMATS = {
  text: 'mso-number-format:"\\@";',
  int: 'mso-number-format:"0";text-align:right;',
  currency: 'mso-number-format:"#\\,##0\\.00";text-align:right;',
  date: 'mso-number-format:"dd\\/mm\\/yyyy";text-align:center;',
  datetime: 'mso-number-format:"dd\\/mm\\/yyyy\\ hh\\:mm";text-align:center;',
};

function escapeHtml(value) {
  const text = String(value ?? "");
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

function cell(value, format = "text") {
  const style = CELL_FORMATS[format] || CELL_FORMATS.text;
  return `<td style="${style}">${escapeHtml(value)}</td>`;
}

function header(label) {
  return `<th style="${HEADER_STYLE}">${escapeHtml(label)}</th>`;
}

function buildProductsSheet(products) {
  const rows = products
    .map((product) => {
      const status = isLowStock(product) ? "Estoque baixo" : "Normal";
      return `
        <tr>
          ${cell(product.id, "text")}
          ${cell(product.nome, "text")}
          ${cell(product.preco.toFixed(2), "currency")}
          ${cell(product.quantidade, "int")}
          ${cell(product.quantidadeMinima, "int")}
          ${cell(status, "text")}
          ${cell(totalValue(product).toFixed(2), "currency")}
          ${cell(product.dataCadastro.slice(0, 10), "date")}
        </tr>
      `;
    })
    .join("");

  return {
    name: "Produtos",
    table: `
      <table border="1" style="border-collapse:collapse;">
        <colgroup>
          <col style="width:140pt" />
          <col style="width:160pt" />
          <col style="width:90pt" />
          <col style="width:90pt" />
          <col style="width:90pt" />
          <col style="width:90pt" />
          <col style="width:110pt" />
          <col style="width:90pt" />
        </colgroup>
        <tr>
          ${header("ID")}
          ${header("Nome")}
          ${header("Preço de Venda (R$)")}
          ${header("Quantidade em Estoque")}
          ${header("Quantidade Mínima")}
          ${header("Status")}
          ${header("Valor Total em Estoque (R$)")}
          ${header("Data de Cadastro")}
        </tr>
        ${rows}
      </table>
    `,
  };
}

function buildMovementsSheet(movements) {
  const rows = sortMovements(movements)
    .map(
      (movement) => `
        <tr>
          ${cell(movement.data.slice(0, 16).replace("T", " "), "datetime")}
          ${cell(movement.produtoNome, "text")}
          ${cell(movement.tipo === "entrada" ? "Entrada" : "Saída", "text")}
          ${cell(movement.quantidade, "int")}
          ${cell(movement.observacao, "text")}
        </tr>
      `,
    )
    .join("");

  return {
    name: "Movimentações",
    table: `
      <table border="1" style="border-collapse:collapse;">
        <colgroup>
          <col style="width:110pt" />
          <col style="width:160pt" />
          <col style="width:80pt" />
          <col style="width:90pt" />
          <col style="width:220pt" />
        </colgroup>
        <tr>
          ${header("Data/Hora")}
          ${header("Produto")}
          ${header("Tipo")}
          ${header("Quantidade")}
          ${header("Observação")}
        </tr>
        ${rows}
      </table>
    `,
  };
}

function buildWorkbookHtml(...sheets) {
  const worksheetsXml = sheets
    .map(
      (sheet) => `
        <x:ExcelWorksheet>
          <x:Name>${escapeHtml(sheet.name)}</x:Name>
          <x:WorksheetOptions>
            <x:DisplayGridlines/>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      `,
    )
    .join("");

  const tablesHtml = sheets
    .map((sheet) => `<h3>${escapeHtml(sheet.name)}</h3>${sheet.table}`)
    .join("<br/>");

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            ${worksheetsXml}
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
    </head>
    <body>${tablesHtml}</body>
    </html>
  `;
}

export function exportToExcel(products, movements) {
  const html = buildWorkbookHtml(
    buildProductsSheet(products),
    buildMovementsSheet(movements),
  );

  downloadFile(
    ["﻿", html],
    `posto-thr-estoque-${timestamp()}.xls`,
    "application/vnd.ms-excel",
  );
}
