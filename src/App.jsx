import { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { ToastProvider, useToast } from "./context/ToastContext";
import Header from "./components/Header";
import DashboardTab from "./components/DashboardTab";
import ProductsTab from "./components/ProductsTab";
import ProductModal from "./components/ProductModal";
import MovementModal from "./components/MovementModal";
import ToastContainer from "./components/ToastContainer";
import { validateProduct, validateMovement } from "./utils/validators";
import { exportToExcel } from "./services/exportService";
import { exportBackup, importBackup } from "./services/backupService";

function AppShell() {
  const {
    products,
    movements,
    lowStock,
    getById,
    createProduct,
    updateProduct,
    deleteProduct,
    registerMovement,
    replaceAll,
  } = useApp();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [productModalState, setProductModalState] = useState(null);
  const [productErrors, setProductErrors] = useState([]);
  const [movementModalState, setMovementModalState] = useState(null);
  const [movementErrors, setMovementErrors] = useState([]);

  function openCreateProduct() {
    setProductErrors([]);
    setProductModalState({ mode: "create" });
  }

  function openEditProduct(id) {
    const product = getById(id);
    if (!product) {
      toast.error("Produto não encontrado.");
      return;
    }
    setProductErrors([]);
    setProductModalState({ mode: "edit", product });
  }

  function closeProductModal() {
    setProductModalState(null);
    setProductErrors([]);
  }

  function handleProductSubmit(data) {
    const { valid, errors } = validateProduct(data);
    if (!valid) {
      setProductErrors(errors);
      return;
    }

    try {
      if (data.id) {
        updateProduct(data.id, data);
        toast.success("Produto atualizado com sucesso.");
      } else {
        createProduct(data);
        toast.success("Produto cadastrado com sucesso.");
      }
      closeProductModal();
    } catch (error) {
      setProductErrors([error.message]);
    }
  }

  function handleDeleteProduct(id) {
    const product = getById(id);
    if (!product) return;

    const confirmed = window.confirm(
      `Deseja realmente excluir o produto "${product.nome}"?`,
    );
    if (!confirmed) return;

    deleteProduct(id);
    toast.success("Produto excluído com sucesso.");
  }

  function openMovement(id, tipo) {
    const product = getById(id);
    if (!product) {
      toast.error("Produto não encontrado.");
      return;
    }
    setMovementErrors([]);
    setMovementModalState({ product, tipo });
  }

  function closeMovementModal() {
    setMovementModalState(null);
    setMovementErrors([]);
  }

  function handleMovementSubmit(data) {
    const { valid, errors } = validateMovement(data);
    if (!valid) {
      setMovementErrors(errors);
      return;
    }

    try {
      registerMovement(data);
      const label =
        data.tipo === "entrada"
          ? "Entrada registrada com sucesso."
          : "Saída registrada com sucesso.";
      toast.success(label);
      closeMovementModal();
    } catch (error) {
      setMovementErrors([error.message]);
    }
  }

  function handleExportExcel() {
    try {
      exportToExcel(products, movements);
      toast.success("Relatório exportado com sucesso.");
    } catch {
      toast.error("Não foi possível exportar o relatório.");
    }
  }

  function handleExportBackup() {
    try {
      exportBackup(products, movements);
      toast.success("Backup exportado com sucesso.");
    } catch {
      toast.error("Não foi possível exportar o backup.");
    }
  }

  async function handleImportBackup(file) {
    const confirmed = window.confirm(
      "Importar este backup irá substituir todos os produtos e movimentações atualmente salvos neste navegador. Deseja continuar?",
    );
    if (!confirmed) return;

    try {
      const { produtos, movimentacoes } = await importBackup(file);
      replaceAll(produtos, movimentacoes);
      toast.success(
        `Backup restaurado: ${produtos.length} produto(s) e ${movimentacoes.length} movimentação(ões).`,
      );
    } catch (error) {
      toast.error(error.message || "Não foi possível importar o backup.");
    }
  }

  return (
    <>
      <ToastContainer />
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />
      <main className="app-main">
        {activeTab === "dashboard" ? (
          <DashboardTab
            products={products}
            movements={movements}
            lowStock={lowStock}
          />
        ) : (
          <ProductsTab
            products={products}
            onExportExcel={handleExportExcel}
            onNewProduct={openCreateProduct}
            onEdit={openEditProduct}
            onDelete={handleDeleteProduct}
            onEntrada={(id) => openMovement(id, "entrada")}
            onSaida={(id) => openMovement(id, "saida")}
          />
        )}
      </main>

      <ProductModal
        state={productModalState}
        errors={productErrors}
        onClose={closeProductModal}
        onSubmit={handleProductSubmit}
      />
      <MovementModal
        state={movementModalState}
        errors={movementErrors}
        onClose={closeMovementModal}
        onSubmit={handleMovementSubmit}
      />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ToastProvider>
  );
}
