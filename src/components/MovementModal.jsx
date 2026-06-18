import { useEffect, useRef, useState } from "react";

export default function MovementModal({ state, errors, onClose, onSubmit }) {
  const [quantidade, setQuantidade] = useState("");
  const [observacao, setObservacao] = useState("");
  const quantidadeRef = useRef(null);

  useEffect(() => {
    if (!state) return;
    setQuantidade("");
    setObservacao("");
    setTimeout(() => quantidadeRef.current?.focus(), 0);
  }, [state]);

  if (!state) return null;

  const { product, tipo } = state;
  const title =
    tipo === "entrada"
      ? `Entrada de estoque — ${product.nome}`
      : `Saída de estoque — ${product.nome}`;

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      produtoId: product.id,
      tipo,
      quantidade,
      observacao: observacao.trim(),
    });
  }

  return (
    <div
      className="modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal__content modal__content--small">
        <div className="modal__header">
          <h2>{title}</h2>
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

          <p className="current-stock">
            Estoque atual: {product.quantidade} unidade(s)
          </p>

          <div className="form-group">
            <label htmlFor="movement-quantidade">Quantidade *</label>
            <input
              ref={quantidadeRef}
              id="movement-quantidade"
              type="number"
              className="input"
              min="1"
              step="1"
              required
              value={quantidade}
              onChange={(event) => setQuantidade(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="movement-observacao">Observação</label>
            <input
              id="movement-observacao"
              type="text"
              className="input"
              placeholder="Opcional"
              value={observacao}
              onChange={(event) => setObservacao(event.target.value)}
            />
          </div>

          <div className="modal__footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary">
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
