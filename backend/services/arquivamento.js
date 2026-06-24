const fs = require('fs');
const path = require('path');

const ARQUIVO_DIR = path.join(__dirname, '..', 'storage', 'contratos');

function garantirDiretorio() {
  fs.mkdirSync(ARQUIVO_DIR, { recursive: true });
}

// Etapa 7 — arquiva o PDF assinado em repositório eletrônico local com controle de versão por timestamp.
function arquivarPdf({ contratoId, buffer }) {
  garantirDiretorio();
  const nomeArquivo = `contrato-${contratoId}-${Date.now()}.pdf`;
  const caminho = path.join(ARQUIVO_DIR, nomeArquivo);
  fs.writeFileSync(caminho, buffer);
  return caminho;
}

module.exports = { arquivarPdf };
