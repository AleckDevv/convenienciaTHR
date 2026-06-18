import { useEffect, useRef, useState } from "react";

const EMPTY_FORM = {
  nome: "",
  preco: "",
  quantidade: "",
  quantidadeMinima: "",
};

export default function ProductModal({ state, errors, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const nomeRef = useRef(null);

  useEffect(() => {
    if (!state) return;
    if (state.mode === "edit") {
      const { product } = state;
      setForm({
        nome: product.nome,
        preco: product.preco,
        quantidade: product.quantidade,
        quantidadeMinima: product.quantidadeMinima,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setTimeout(() => nomeRef.current?.focus(), 0);
  }, [state]);

  if (!state) return null;

  const isEdit = state.mode === "edit";

  function handleChange(field) {
    return (event) =>
      setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      id: isEdit ? state.product.id : null,
      nome: form.nome.trim(),
      preco: form.preco,
      quantidade: form.quantidade,
      quantidadeMinima: form.quantidadeMinima,
    });
  }

  return (
    <div
      className="modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal__content">
        <div className="modal__header">
          <h2>{isEdit ? "Editar Produto" : "Novo Produto"}</h2>
          <button
            className="modal__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            &times;
          </button>
        </div>
        <form className="modal__body" onSubmit={handleSubmit}>
          {errors.length > 0 && (
            <ul className="form-errors">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}

          <div className="form-group">
            <label htmlFor="product-nome">Nome do produto *</label>
            <input
              ref={nomeRef}
              id="product-nome"
              type="text"
              className="input"
              required
              value={form.nome}
              onChange={handleChange("nome")}
            />
          </div>

          <div className="form-group">
            <label htmlFor="product-preco">Preço de venda (R$) *</label>
            <input
              id="product-preco"
              type="number"
              className="input"
              min="0"
              step="0.01"
              required
              value={form.preco}
              onChange={handleChange("preco")}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="product-quantidade">
                Quantidade em estoque *
              </label>
              <input
                id="product-quantidade"
                type="number"
                className="input"
                min="0"
                step="1"
                required
                value={form.quantidade}
                onChange={handleChange("quantidade")}
              />
            </div>
            <div className="form-group">
              <label htmlFor="product-quantidade-minima">
                Quantidade mínima (alerta) *
              </label>
              <input
                id="product-quantidade-minima"
                type="number"
                className="input"
                min="0"
                step="1"
                required
                value={form.quantidadeMinima}
                onChange={handleChange("quantidadeMinima")}
              />
            </div>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
