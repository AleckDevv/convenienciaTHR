/**
 * Camada de serviço responsável EXCLUSIVAMENTE pela manipulação
 * dos dados armazenados no localStorage.
 *
 * Nenhuma outra parte da aplicação deve chamar localStorage diretamente.
 * Isso isola o ponto de persistência, facilitando uma futura migração
 * para uma API REST ou banco de dados: basta reescrever esta classe
 * mantendo a mesma interface pública.
 *
 * Os dados são lidos do localStorage apenas uma vez (na construção) e
 * mantidos em um cache em memória. Toda leitura subsequente (getAll)
 * é resolvida em memória; o localStorage só é tocado novamente quando
 * há uma escrita explícita (saveAll/clear), mantendo-o como mecanismo
 * de persistência e não como fonte de leitura recorrente.
 */
(function () {
  class StorageService {
    constructor(key, legacyKeys = []) {
      this.key = key;
      this.cache = this.load(legacyKeys);
    }

    load(legacyKeys) {
      try {
        let raw = localStorage.getItem(this.key);

        // Migra dados de uma chave antiga (versão anterior) na primeira leitura,
        // preservando o histórico do usuário ao adotar a nova convenção de nomes.
        if (raw === null) {
          for (const legacyKey of legacyKeys) {
            const legacyRaw = localStorage.getItem(legacyKey);
            if (legacyRaw !== null) {
              raw = legacyRaw;
              localStorage.setItem(this.key, legacyRaw);
              localStorage.removeItem(legacyKey);
              break;
            }
          }
        }

        return raw ? JSON.parse(raw) : [];
      } catch (error) {
        console.error(`Erro ao ler "${this.key}" do localStorage:`, error);
        return [];
      }
    }

    getAll() {
      return [...this.cache];
    }

    saveAll(items) {
      this.cache = items;
      try {
        localStorage.setItem(this.key, JSON.stringify(items));
        return true;
      } catch (error) {
        console.error(`Erro ao salvar "${this.key}" no localStorage:`, error);
        return false;
      }
    }

    clear() {
      this.cache = [];
      localStorage.removeItem(this.key);
    }
  }

  window.StorageService = StorageService;
})();
