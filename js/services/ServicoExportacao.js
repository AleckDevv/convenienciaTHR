/**
 * Camada de serviço responsável por gerar e disparar o download
 * do relatório de estoque em formato compatível com o Excel.
 *
 * Não usamos nenhuma biblioteca externa: o arquivo é um documento
 * HTML (tabelas) servido com extensão/MIME do Excel, técnica
 * nativamente suportada pelo Microsoft Excel para importar dados
 * sem a necessidade de gerar um .xlsx binário real.
 *
 * Cada célula recebe um "mso-number-format" (diretiva proprietária
 * do Excel) para que os valores cheguem já tipados/formatados —
 * números com 2 casas decimais, datas no padrão dd/mm/aaaa e
 * textos preservados como texto — em vez de tudo virar string solta.
 */
(function () {
  const HEADER_STYLE =
    "background:#1d6f42;color:#ffffff;font-weight:bold;text-align:center;border:1px solid #0f4023;";

  const CELL_FORMATS = {
    text: 'mso-number-format:"\\@";',
    int: 'mso-number-format:"0";text-align:right;',
    currency: 'mso-number-format:"#\\,##0\\.00";text-align:right;',
    date: 'mso-number-format:"dd\\/mm\\/yyyy";text-align:center;',
    datetime: 'mso-number-format:"dd\\/mm\\/yyyy\\ hh\\:mm";text-align:center;',
  };

  class ExportService {
    constructor(productService, movementService) {
      this.productService = productService;
      this.movementService = movementService;
    }

    exportToExcel() {
      const products = this.productService.getAll();
      const movements = this.movementService.getAll();

      const html = this.buildWorkbookHtml(
        this.buildProductsSheet(products),
        this.buildMovementsSheet(movements),
      );

      downloadFile(
        ["﻿", html],
        `posto-thr-estoque-${timestamp()}.xls`,
        "application/vnd.ms-excel",
      );
    }

    cell(value, format = "text") {
      const style = CELL_FORMATS[format] || CELL_FORMATS.text;
      return `<td style="${style}">${escapeHtml(value)}</td>`;
    }

    header(label) {
      return `<th style="${HEADER_STYLE}">${escapeHtml(label)}</th>`;
    }

    buildProductsSheet(products) {
      const rows = products
        .map((product) => {
          const status = product.isLowStock() ? "Estoque baixo" : "Normal";
          return `
            <tr>
              ${this.cell(product.id, "text")}
              ${this.cell(product.nome, "text")}
              ${this.cell(product.preco.toFixed(2), "currency")}
              ${this.cell(product.quantidade, "int")}
              ${this.cell(product.quantidadeMinima, "int")}
              ${this.cell(status, "text")}
              ${this.cell(product.totalValue().toFixed(2), "currency")}
              ${this.cell(product.dataCadastro.slice(0, 10), "date")}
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
              ${this.header("ID")}
              ${this.header("Nome")}
              ${this.header("Preço de Venda (R$)")}
              ${this.header("Quantidade em Estoque")}
              ${this.header("Quantidade Mínima")}
              ${this.header("Status")}
              ${this.header("Valor Total em Estoque (R$)")}
              ${this.header("Data de Cadastro")}
            </tr>
            ${rows}
          </table>
        `,
      };
    }

    buildMovementsSheet(movements) {
      const rows = movements
        .map(
          (movement) => `
            <tr>
              ${this.cell(movement.data.slice(0, 16).replace("T", " "), "datetime")}
              ${this.cell(movement.produtoNome, "text")}
              ${this.cell(movement.tipo === "entrada" ? "Entrada" : "Saída", "text")}
              ${this.cell(movement.quantidade, "int")}
              ${this.cell(movement.observacao, "text")}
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
              ${this.header("Data/Hora")}
              ${this.header("Produto")}
              ${this.header("Tipo")}
              ${this.header("Quantidade")}
              ${this.header("Observação")}
            </tr>
            ${rows}
          </table>
        `,
      };
    }

    buildWorkbookHtml(...sheets) {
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
  }

  window.ExportService = ExportService;
})();
