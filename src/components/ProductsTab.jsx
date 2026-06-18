import { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import { searchProducts } from "../services/productService";

const SEARCH_DEBOUNCE_MS = 250;

export default function ProductsTab({
  products,
  onExportExcel,
  onNewProduct,
  onEdit,
  onDelete,
  onEntrada,
  onSaida,
}) {
  const [termInput, setTermInput] = useState("");
  const [term, setTerm] = useState("");
  const [somenteBaixoEstoque, setSomenteBaixoEstoque] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => setTerm(termInput), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeoutId);
  }, [termInput]);

  const filtered = searchProducts(products, { term, somenteBaixoEstoque });

  return (
    <section className="tab-panel">
      <div className="toolbar">
        <input
          type="search"
          placeholder="Pesquisar por nome..."
          className="input input--search"
          value={termInput}
          onChange={(event) => setTermInput(event.target.value)}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={somenteBaixoEstoque}
            onChange={(event) => setSomenteBaixoEstoque(event.target.checked)}
          />
          Somente estoque baixo
        </label>
        <button className="btn" onClick={onExportExcel}>
          ⬇ Exportar para Excel
        </button>
        <button className="btn btn--primary" onClick={onNewProduct}>
          + Novo Produto
        </button>
      </div>

      <ProductTable
        products={filtered}
        onEdit={onEdit}
        onDelete={onDelete}
        onEntrada={onEntrada}
        onSaida={onSaida}
      />
    </section>
  );
}
