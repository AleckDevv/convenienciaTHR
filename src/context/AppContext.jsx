import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  PRODUCTS_KEY,
  PRODUCTS_LEGACY_KEYS,
  MOVEMENTS_KEY,
  MOVEMENTS_LEGACY_KEYS,
  loadFromStorage,
  saveToStorage,
} from "../services/storage";
import {
  createProduct as createProductInList,
  updateProduct as updateProductInList,
  deleteProduct as deleteProductInList,
  adjustQuantity,
} from "../services/productService";
import { createMovement } from "../services/movementService";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [products, setProducts] = useState(() =>
    loadFromStorage(PRODUCTS_KEY, PRODUCTS_LEGACY_KEYS),
  );
  const [movements, setMovements] = useState(() =>
    loadFromStorage(MOVEMENTS_KEY, MOVEMENTS_LEGACY_KEYS),
  );

  useEffect(() => {
    saveToStorage(PRODUCTS_KEY, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(MOVEMENTS_KEY, movements);
  }, [movements]);

  const createProduct = useCallback((data) => {
    let created;
    setProducts((current) => {
      const { products: next, product } = createProductInList(current, data);
      created = product;
      return next;
    });
    return created;
  }, []);

  const updateProduct = useCallback((id, data) => {
    let updated;
    setProducts((current) => {
      const { products: next, product } = updateProductInList(
        current,
        id,
        data,
      );
      updated = product;
      return next;
    });
    return updated;
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((current) => deleteProductInList(current, id));
  }, []);

  const getById = useCallback(
    (id) => products.find((product) => product.id === id) || null,
    [products],
  );

  /**
   * Registra uma movimentação e ajusta o estoque do produto na mesma
   * operação. Lança erro (sem alterar nenhum dos dois estados) se a
   * saída deixaria a quantidade negativa.
   */
  const registerMovement = useCallback(
    ({ produtoId, tipo, quantidade, observacao = "" }) => {
      const product = products.find((item) => item.id === produtoId);
      if (!product) {
        throw new Error("Produto não encontrado.");
      }

      const delta =
        tipo === "entrada" ? Number(quantidade) : -Number(quantidade);
      const { products: nextProducts } = adjustQuantity(
        products,
        produtoId,
        delta,
      );

      const { movements: nextMovements, movement } = createMovement(movements, {
        produtoId,
        produtoNome: product.nome,
        tipo,
        quantidade,
        observacao,
      });

      setProducts(nextProducts);
      setMovements(nextMovements);
      return movement;
    },
    [products, movements],
  );

  const replaceAll = useCallback((nextProducts, nextMovements) => {
    setProducts(nextProducts);
    setMovements(nextMovements);
  }, []);

  const lowStock = useMemo(
    () =>
      products.filter(
        (product) => product.quantidade <= product.quantidadeMinima,
      ),
    [products],
  );

  const value = useMemo(
    () => ({
      products,
      movements,
      lowStock,
      getById,
      createProduct,
      updateProduct,
      deleteProduct,
      registerMovement,
      replaceAll,
    }),
    [
      products,
      movements,
      lowStock,
      getById,
      createProduct,
      updateProduct,
      deleteProduct,
      registerMovement,
      replaceAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp deve ser usado dentro de AppProvider");
  return context;
}
