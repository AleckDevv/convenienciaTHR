import { formatCurrency, formatDateTime, totalValue } from "../utils/helpers";
import { getRecent } from "../services/movementService";

export default function DashboardTab({ products, movements, lowStock }) {
  const valorEstoque = products.reduce(
    (sum, product) => sum + totalValue(product),
    0,
  );
  const recentMovements = getRecent(movements, 6);

  return (
    <section className="tab-panel">
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card__label">Produtos cadastrados</span>
          <span className="stat-card__value">{products.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Valor total em estoque</span>
          <span className="stat-card__value">
            {formatCurrency(valorEstoque)}
          </span>
        </div>
        <div className="stat-card stat-card--alert">
          <span className="stat-card__label">Itens com estoque baixo</span>
          <span className="stat-card__value">{lowStock.length}</span>
        </div>
      </div>

      <div className="dashboard-columns">
        <div className="panel">
          <h2>Alertas de estoque baixo</h2>
          {lowStock.length === 0 ? (
            <p className="empty-state">Nenhum produto com estoque baixo. 🎉</p>
          ) : (
            <ul className="alert-list">
              {lowStock.map((product) => (
                <li key={product.id} className="alert-item">
                  <span className="alert-item__name">{product.nome}</span>
                  <span className="alert-item__qty">
                    {product.quantidade} / mín. {product.quantidadeMinima}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <h2>Movimentações recentes</h2>
          {recentMovements.length === 0 ? (
            <p className="empty-state">
              Nenhuma movimentação registrada ainda.
            </p>
          ) : (
            <ul className="movement-list">
              {recentMovements.map((movement) => (
                <li
                  key={movement.id}
                  className={`movement-item movement-item--${movement.tipo}`}
                >
                  <div className="movement-item__row">
                    <span className="movement-item__name">
                      {movement.produtoNome}
                    </span>
                    <span className="movement-item__qty">
                      {movement.tipo === "entrada" ? "+" : "-"}
                      {movement.quantidade}
                    </span>
                    <span className="movement-item__date">
                      {formatDateTime(movement.data)}
                    </span>
                  </div>
                  {movement.observacao && (
                    <span className="movement-item__obs">
                      {movement.observacao}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
