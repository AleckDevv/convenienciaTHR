import { useRef } from "react";

export default function Header({
  activeTab,
  onTabChange,
  onExportBackup,
  onImportBackup,
}) {
  const fileInputRef = useRef(null);

  function handleFileChange(event) {
    const [file] = event.target.files;
    event.target.value = "";
    if (file) onImportBackup(file);
  }

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <span className="app-header__logo">⛽</span>
        <div>
          <h1>Posto THR</h1>
          <p>Gerenciamento de Estoque da Conveniência</p>
        </div>
      </div>

      <nav className="tabs">
        <button
          className={`tab ${activeTab === "dashboard" ? "tab--active" : ""}`}
          onClick={() => onTabChange("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={`tab ${activeTab === "produtos" ? "tab--active" : ""}`}
          onClick={() => onTabChange("produtos")}
        >
          Produtos
        </button>
      </nav>

      <div className="header-actions">
        <button
          className="btn btn--header"
          title="Baixar um arquivo JSON com todos os dados"
          onClick={onExportBackup}
        >
          ⬇ Exportar Backup
        </button>
        <button
          className="btn btn--header"
          title="Restaurar dados a partir de um arquivo JSON"
          onClick={() => fileInputRef.current?.click()}
        >
          ⬆ Importar Backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={handleFileChange}
        />
      </div>
    </header>
  );
}
