/**
 * View responsável por renderizar a tabela de produtos e o
 * painel de pesquisa/filtro. Não conhece os serviços; apenas
 * recebe dados prontos e emite eventos de interação via callbacks.
 *
 * O render() faz reconciliação por linha (keyed by product.id) em vez
 * de recriar o tbody inteiro a cada chamada: linhas existentes têm
 * apenas os campos alterados atualizados, linhas novas são criadas,
 * linhas removidas/filtradas são descartadas e a ordem é ajustada
 * somente quando necessário. Isso evita manipulação excessiva do DOM
 * em listas com centenas de produtos.
 */
(function () {
  const SEARCH_DEBOUNCE_MS = 250;

  class ProductTableView {
    constructor() {
      this.tbody = document.getElementById('product-table-body');
      this.emptyState = document.getElementById('product-empty-state');
      this.searchInput = document.getElementById('search-input');
      this.lowStockFilter = document.getElementById('low-stock-filter');

      this.onEdit = null;
      this.onDelete = null;
      this.onEntrada = null;
      this.onSaida = null;

      this.rows = new Map();
    }

    bindSearch(handler) {
      const debouncedHandler = debounce(() => handler(this.getFilters()), SEARCH_DEBOUNCE_MS);
      this.searchInput.addEventListener('input', debouncedHandler);
    }

    bindLowStockFilter(handler) {
      this.lowStockFilter.addEventListener('change', () => handler(this.getFilters()));
    }

    getFilters() {
      return {
        term: this.searchInput.value,
        somenteBaixoEstoque: this.lowStockFilter.checked,
      };
    }

    render(products) {
      if (products.length === 0) {
        this.tbody.innerHTML = '';
        this.rows.clear();
        this.emptyState.hidden = false;
        return;
      }
      this.emptyState.hidden = true;

      const seen = new Set();
      let previousRow = null;

      products.forEach((product) => {
        seen.add(product.id);

        let entry = this.rows.get(product.id);
        if (!entry) {
          entry = this.createRow(product);
          this.rows.set(product.id, entry);
        } else {
          this.applyData(entry, product);
        }

        const expectedNext = previousRow ? previousRow.nextSibling : this.tbody.firstChild;
        if (entry.tr !== expectedNext) {
          this.tbody.insertBefore(entry.tr, expectedNext);
        }
        previousRow = entry.tr;
      });

      this.rows.forEach((entry, id) => {
        if (!seen.has(id)) {
          entry.tr.remove();
          this.rows.delete(id);
        }
      });
    }

    createRow(product) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td data-cell="nome"></td>
        <td data-cell="preco"></td>
        <td>
          <span class="qty-badge" data-cell="qtyBadge"></span>
          <span class="badge badge--alert" data-cell="lowBadge" hidden>Estoque baixo</span>
        </td>
        <td data-cell="quantidadeMinima"></td>
        <td data-cell="dataCadastro"></td>
        <td class="actions-cell">
          <button class="btn btn--icon" data-action="entrada" title="Registrar entrada">+</button>
          <button class="btn btn--icon" data-action="saida" title="Registrar saída">-</button>
          <button class="btn btn--icon" data-action="edit" title="Editar">✎</button>
          <button class="btn btn--icon btn--danger" data-action="delete" title="Excluir">🗑</button>
        </td>
      `;

      const refs = {
        nome: tr.querySelector('[data-cell="nome"]'),
        preco: tr.querySelector('[data-cell="preco"]'),
        qtyBadge: tr.querySelector('[data-cell="qtyBadge"]'),
        lowBadge: tr.querySelector('[data-cell="lowBadge"]'),
        quantidadeMinima: tr.querySelector('[data-cell="quantidadeMinima"]'),
        dataCadastro: tr.querySelector('[data-cell="dataCadastro"]'),
      };

      tr.querySelector('[data-action="edit"]').addEventListener('click', () => this.onEdit?.(product.id));
      tr.querySelector('[data-action="delete"]').addEventListener('click', () => this.onDelete?.(product.id));
      tr.querySelector('[data-action="entrada"]').addEventListener('click', () => this.onEntrada?.(product.id));
      tr.querySelector('[data-action="saida"]').addEventListener('click', () => this.onSaida?.(product.id));

      const entry = { tr, refs, signature: null };
      this.applyData(entry, product);
      return entry;
    }

    applyData(entry, product) {
      const lowStock = product.isLowStock();
      const signature = [
        product.nome,
        product.preco,
        product.quantidade,
        product.quantidadeMinima,
        product.dataCadastro,
        lowStock,
      ].join('|');

      if (entry.signature === signature) return;
      entry.signature = signature;

      entry.tr.classList.toggle('row--low-stock', lowStock);
      entry.refs.nome.textContent = product.nome;
      entry.refs.preco.textContent = formatCurrency(product.preco);
      entry.refs.qtyBadge.textContent = product.quantidade;
      entry.refs.qtyBadge.classList.toggle('qty-badge--low', lowStock);
      entry.refs.lowBadge.hidden = !lowStock;
      entry.refs.quantidadeMinima.textContent = product.quantidadeMinima;
      entry.refs.dataCadastro.textContent = formatDate(product.dataCadastro);
    }
  }

  window.ProductTableView = ProductTableView;
})();
