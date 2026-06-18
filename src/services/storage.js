export function loadFromStorage(key, legacyKeys = []) {
  try {
    let raw = localStorage.getItem(key);

    if (raw === null) {
      for (const legacyKey of legacyKeys) {
        const legacyRaw = localStorage.getItem(legacyKey);
        if (legacyRaw !== null) {
          raw = legacyRaw;
          localStorage.setItem(key, legacyRaw);
          localStorage.removeItem(legacyKey);
          break;
        }
      }
    }

    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error(`Erro ao ler "${key}" do localStorage:`, error);
    return [];
  }
}

export function saveToStorage(key, items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error(`Erro ao salvar "${key}" no localStorage:`, error);
    return false;
  }
}

export const PRODUCTS_KEY = "thr_products";
export const PRODUCTS_LEGACY_KEYS = ["posto-thr:produtos"];
export const MOVEMENTS_KEY = "thr_movements";
export const MOVEMENTS_LEGACY_KEYS = ["posto-thr:movimentacoes"];
