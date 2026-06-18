import { formatCurrency, formatDate, isLowStock } from "../utils/helpers";

export default function ProductTable({
  products,
  onEdit,
  onDelete,
  onEntrada,
  onSaida,
}) {
  if (products.length === 0) {
    return (
      <div className="table-wrapper panel">
        <table className="product-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Preço</th>
              <th>Quantidade</th>
              <th>Qtd. mínima</th>
              <th>Cadastro</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
        <p className="empty-state">Nenhum produto encontrado.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper panel">
      <table className="product-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Preço</th>
            <th>Quantidade</th>
            <th>Qtd. mínima</th>
            <th>Cadastro</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const lowStock = isLowStock(product);
            return (
              <tr key={product.id} className={lowStock ? "row--low-stock" : ""}>
                <td>{product.nome}</td>
                <td>{formatCurrency(product.preco)}</td>
                <td>
                  <span
                    className={`qty-badge ${lowStock ? "qty-badge--low" : ""}`}
                  >
                    {product.quantidade}
                  </span>
                  {lowStock && (
                    <span className="badge badge--alert">Estoque baixo</span>
                  )}
                </td>
                <td>{product.quantidadeMinima}</td>
                <td>{formatDate(product.dataCadastro)}</td>
                <td className="actions-cell">
                  <button
                    className="btn btn--icon"
                    title="Registrar entrada"
                    onClick={() => onEntrada(product.id)}
                  >
                    +
                  </button>
                  <button
                    className="btn btn--icon"
                    title="Registrar saída"
                    onClick={() => onSaida(product.id)}
                  >
                    -
                  </button>
                  <button
                    className="btn btn--icon"
                    title="Editar"
                    onClick={() => onEdit(product.id)}
                  >
                    ✎
                  </button>
                  <button
                    className="btn btn--icon btn--danger"
                    title="Excluir"
                    onClick={() => onDelete(product.id)}
                  >
                    🗑
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
