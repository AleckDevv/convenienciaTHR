/**
 * View responsável por renderizar os cartões-resumo do dashboard,
 * a lista de alertas de estoque baixo e as movimentações recentes.
 */
(function () {
  class DashboardView {
    constructor() {
      this.totalProducts = document.getElementById('stat-total-produtos');
      this.totalValue = document.getElementById('stat-valor-estoque');
      this.totalLowStock = document.getElementById('stat-baixo-estoque');
      this.alertList = document.getElementById('low-stock-list');
      this.alertEmpty = document.getElementById('low-stock-empty');
      this.recentList = document.getElementById('recent-movements-list');
      this.recentEmpty = document.getElementById('recent-movements-empty');
    }

    renderStats({ totalProdutos, valorEstoque, baixoEstoque }) {
      this.totalProducts.textContent = totalProdutos;
      this.totalValue.textContent = formatCurrency(valorEstoque);
      this.totalLowStock.textContent = baixoEstoque;
    }

    renderLowStock(products) {
      this.alertList.innerHTML = '';

      if (products.length === 0) {
        this.alertEmpty.hidden = false;
        return;
      }
      this.alertEmpty.hidden = true;

      products.forEach((product) => {
        const item = document.createElement('li');
        item.className = 'alert-item';
        item.innerHTML = `
          <span class="alert-item__name">${escapeHtml(product.nome)}</span>
          <span class="alert-item__qty">${product.quantidade} / mín. ${product.quantidadeMinima}</span>
        `;
        this.alertList.appendChild(item);
      });
    }

    renderRecentMovements(movements) {
      this.recentList.innerHTML = '';

      if (movements.length === 0) {
        this.recentEmpty.hidden = false;
        return;
      }
      this.recentEmpty.hidden = true;

      movements.forEach((movement) => {
        const item = document.createElement('li');
        item.className = `movement-item movement-item--${movement.tipo}`;
        const sign = movement.tipo === 'entrada' ? '+' : '-';
        item.innerHTML = `
          <div class="movement-item__row">
            <span class="movement-item__name">${escapeHtml(movement.produtoNome)}</span>
            <span class="movement-item__qty">${sign}${movement.quantidade}</span>
            <span class="movement-item__date">${formatDateTime(movement.data)}</span>
          </div>
          ${movement.observacao ? `<span class="movement-item__obs">${escapeHtml(movement.observacao)}</span>` : ''}
        `;
        this.recentList.appendChild(item);
      });
    }
  }

  window.DashboardView = DashboardView;
})();
