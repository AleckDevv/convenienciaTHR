/**
 * Utilitário compartilhado para download de arquivos gerados no
 * navegador (backup JSON, relatório Excel etc.) e geração do sufixo
 * de data/hora usado nos nomes desses arquivos.
 *
 * Centralizado aqui para evitar duplicação entre serviços de exportação.
 */
(function () {
  function downloadFile(blobParts, filename, mimeType) {
    const blob = new Blob(blobParts, { type: mimeType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function timestamp() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  }

  window.downloadFile = downloadFile;
  window.timestamp = timestamp;
})();
